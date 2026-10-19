import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

interface RubricCriterionInput {
  criterionId?: string;
  conceptId: string | null;
  conceptTag: string;
  criterionText: string;
  maxPoints: number;
}

interface EvaluateAnswerRequest {
  questionId: string;
  evaluationMode: 'long_answer_rubric' | 'mistake_reasoning_diagnosis';
  promptText: string;
  expectedAnswer: string;
  studentResponseText: string;
  selectedWrongOptionText?: string;
  isClarificationFollowup?: boolean;
  rubricCriteria: RubricCriterionInput[];
}

interface ConceptBreakdownItem {
  conceptId: string | null;
  conceptTag: string;
  scorePct: number | null;
  status: 'correct' | 'partial' | 'incorrect' | 'insufficient_evidence';
  evidence: string;
}

interface EvaluateAnswerResponse {
  confidenceState: 'sufficient_evidence' | 'needs_clarification';
  isOverallCorrect: boolean;
  overallScorePct: number | null;
  earliestErrorStep: string | null;
  misconceptionSummary: string;
  briefCorrection: string;
  clarificationQuestion: string | null;
  conceptBreakdown: ConceptBreakdownItem[];
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  // 1. Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');

    // 2. Verify caller Authorization JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing Authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace(/^Bearer\s+/i, '');
    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired authorization token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Parse request payload
    let body: EvaluateAnswerRequest;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON request body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. Bound & validate studentResponseText
    const rawStudentResponse = body.studentResponseText ?? '';
    if (rawStudentResponse.trim().length < 5) {
      return new Response(
        JSON.stringify({ error: 'studentResponseText must be at least 5 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const cleanStudentResponse = rawStudentResponse.trim().slice(0, 2000);

    // 5. Per-Student Daily Cap (15 evaluations/day)
    const now = new Date();
    const startOfTodayUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    ).toISOString();

    const { count, error: countError } = await supabaseClient
      .from('diagnostic_evaluations')
      .select('*', { count: 'exact', head: true })
      .eq('student_id', user.id)
      .gte('created_at', startOfTodayUTC);

    if (!countError && count !== null && count >= 15) {
      return new Response(
        JSON.stringify({
          error:
            'Daily AI diagnostic limit (15/day) reached. Use the deterministic concept links below to review weak concepts.',
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 6. Check GEMINI_API_KEY
    if (!geminiApiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured on server' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 7. Configure Gemini Flash Call with 22,000 ms timeout
    const isClarificationFollowup = Boolean(body.isClarificationFollowup);

    const systemInstruction = `You are the Solvmate Senior Pedagogical AI Evaluator for NEET/JEE Physics, Chemistry, and Biology.
Your task is to evaluate student working against rubric criteria and diagnose misconceptions.

EVALUATION RULES:
1. Compare studentResponseText against promptText, expectedAnswer, and rubricCriteria.
2. Identify the earliest incorrect reasoning step (earliestErrorStep). If all steps are correct, earliestErrorStep MUST be null.
3. Summarize the misconception concisely in misconceptionSummary.
4. Provide a constructive 1-2 sentence correction in briefCorrection.
5. STRICT CLARIFICATION TURN RULES:
   ${
     isClarificationFollowup
       ? `CRITICAL: This is the FINAL turn (isClarificationFollowup = true).
   - You MUST set confidenceState to "sufficient_evidence".
   - You MUST set clarificationQuestion to null.
   - Do NOT ask another clarification question under any circumstances.
   - Provide your final best-effort conceptBreakdown. Mark any still-unproven concept as "insufficient_evidence" or "incorrect".`
       : `CRITICAL: This is the first turn (isClarificationFollowup = false).
   - If the student's working is too brief, vague, or only states a guess without showing formulas or derivation steps (e.g., "I guessed B", "not sure", "forgot formula"), you MUST set confidenceState to "needs_clarification", set clarificationQuestion to ONE short, targeted question asking for their specific formula, sign convention, or reasoning step, and mark unproven concepts as "insufficient_evidence".
   - Otherwise, set confidenceState to "sufficient_evidence" and clarificationQuestion to null.`
   }
6. Provide conceptBreakdown for each rubric criterion matching its conceptTag and conceptId.
7. Return strictly valid JSON conforming to the schema.`;

    const userPrompt = JSON.stringify({
      evaluationMode: body.evaluationMode,
      promptText: body.promptText,
      expectedAnswer: body.expectedAnswer,
      studentResponseText: cleanStudentResponse,
      selectedWrongOptionText: body.selectedWrongOptionText ?? null,
      isClarificationFollowup,
      rubricCriteria: body.rubricCriteria ?? [],
    });

    const geminiPayload = {
      system_instruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            confidenceState: {
              type: 'STRING',
              enum: ['sufficient_evidence', 'needs_clarification'],
            },
            isOverallCorrect: { type: 'BOOLEAN' },
            overallScorePct: { type: 'NUMBER' },
            earliestErrorStep: { type: 'STRING' },
            misconceptionSummary: { type: 'STRING' },
            briefCorrection: { type: 'STRING' },
            clarificationQuestion: { type: 'STRING' },
            conceptBreakdown: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  conceptId: { type: 'STRING' },
                  conceptTag: { type: 'STRING' },
                  scorePct: { type: 'NUMBER' },
                  status: {
                    type: 'STRING',
                    enum: ['correct', 'partial', 'incorrect', 'insufficient_evidence'],
                  },
                  evidence: { type: 'STRING' },
                },
                required: ['conceptTag', 'status', 'evidence'],
              },
            },
          },
          required: [
            'confidenceState',
            'isOverallCorrect',
            'misconceptionSummary',
            'briefCorrection',
            'conceptBreakdown',
          ],
        },
      },
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 22000);

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

    let geminiRes: Response;
    try {
      geminiRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(geminiPayload),
        signal: controller.signal,
      });
    } catch (fetchErr) {
      clearTimeout(timeoutId);
      const isTimeout = fetchErr instanceof Error && fetchErr.name === 'AbortError';
      return new Response(
        JSON.stringify({
          error: isTimeout
            ? 'Gemini evaluation timed out after 22 seconds'
            : 'Failed to contact Gemini API',
        }),
        { status: 504, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return new Response(
        JSON.stringify({ error: `Gemini API returned error: ${errText}` }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const geminiData = await geminiRes.json();
    const rawOutputText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawOutputText) {
      return new Response(
        JSON.stringify({ error: 'No output generated from Gemini' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const parsedOutput = JSON.parse(rawOutputText);

    // 8. Defensively normalize response
    const confidenceState: 'sufficient_evidence' | 'needs_clarification' =
      isClarificationFollowup || parsedOutput.confidenceState === 'sufficient_evidence'
        ? 'sufficient_evidence'
        : 'needs_clarification';

    const clarificationQuestion: string | null =
      confidenceState === 'needs_clarification'
        ? (parsedOutput.clarificationQuestion ??
          'Which formula or force relationship did you apply in Step 1, and what sign (+ or -) did you assign to each term?')
        : null;

    // Harmonize rubric criteria with conceptBreakdown
    const rubricMap = new Map((body.rubricCriteria ?? []).map((rc) => [rc.conceptTag, rc]));
    const conceptBreakdown: ConceptBreakdownItem[] = Array.isArray(parsedOutput.conceptBreakdown)
      ? parsedOutput.conceptBreakdown.map((item: Partial<ConceptBreakdownItem>) => {
          const matchedRubric = item.conceptTag ? rubricMap.get(item.conceptTag) : undefined;
          return {
            conceptId: item.conceptId ?? matchedRubric?.conceptId ?? null,
            conceptTag: item.conceptTag ?? matchedRubric?.conceptTag ?? 'Unknown Concept',
            scorePct: typeof item.scorePct === 'number' ? item.scorePct : null,
            status: item.status ?? (confidenceState === 'needs_clarification' ? 'insufficient_evidence' : 'partial'),
            evidence: item.evidence ?? '',
          };
        })
      : (body.rubricCriteria ?? []).map((rc) => ({
          conceptId: rc.conceptId,
          conceptTag: rc.conceptTag,
          scorePct: null,
          status: 'insufficient_evidence',
          evidence: 'No breakdown provided for this criterion.',
        }));

    const responsePayload: EvaluateAnswerResponse = {
      confidenceState,
      isOverallCorrect: Boolean(parsedOutput.isOverallCorrect),
      overallScorePct:
        typeof parsedOutput.overallScorePct === 'number' ? parsedOutput.overallScorePct : null,
      earliestErrorStep: parsedOutput.earliestErrorStep ?? null,
      misconceptionSummary:
        parsedOutput.misconceptionSummary ?? 'Unable to determine specific misconception.',
      briefCorrection: parsedOutput.briefCorrection ?? '',
      clarificationQuestion,
      conceptBreakdown,
    };

    // 9. Insert resulting log row into public.diagnostic_evaluations
    const { error: insertError } = await supabaseClient
      .from('diagnostic_evaluations')
      .insert({
        student_id: user.id,
        question_id: body.questionId,
        evaluation_mode: body.evaluationMode,
        student_reasoning_text: cleanStudentResponse,
        earliest_error_step: responsePayload.earliestErrorStep,
        misconception_summary: responsePayload.misconceptionSummary,
        confidence_state: responsePayload.confidenceState,
        clarification_question: responsePayload.clarificationQuestion,
        concept_breakdown_json: responsePayload.conceptBreakdown,
      });

    if (insertError) {
      console.warn('Warning: Failed to insert row into diagnostic_evaluations:', insertError);
    }

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
