import '../load-env';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { CourseLessonKind, OwnerCourseDetail } from '../../lib/courses/contracts';
import {
  validateCourseId,
  validateEstimatedMinutes,
  validateHtmlContent,
  validateHttpsUrl,
  validateLessonKind,
} from '../../lib/courses/validation';
import { parseConceptTagsInput } from '../../lib/review/validation';
import { requestAgentJson, type AgentHttpMethod } from './http-transport';

interface ParsedArgs {
  origin: string;
  courseId: string;
  moduleTitle: string;
  lessonTitle: string;
  lessonSummary: string | null;
  lessonKind: CourseLessonKind;
  estimatedMinutes: number;
  htmlFile: string | null;
  videoUrl: string | null;
  infographicUrl: string | null;
  conceptTags?: string[];
  publish: boolean;
  dryRun: boolean;
  viaVercel: boolean;
}

function parseFlags(argv: string[]): ParsedArgs {
  const values = new Map<string, string>();
  let publish = false;
  let dryRun = false;
  let viaVercel = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: npm run agent:push-lesson -- --origin https://... --module-title "..." --lesson-title "..." [--course id] [--html-file file.html] [--concept-tags a,b] [--publish] [--dry-run] [--via-vercel]'
      );
      process.exit(0);
    }
    if (arg === '--publish') {
      publish = true;
      continue;
    }
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }
    if (arg === '--via-vercel') {
      viaVercel = true;
      continue;
    }
    if (arg.startsWith('--')) {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error(`Missing value for flag ${arg}.`);
      }
      if (arg === '--key' || arg === '--api-key' || arg === '--token' || arg === '--secret') {
        throw new Error('Do not pass the agent key as a CLI flag. Set SOLVMATE_AGENT_KEY in env instead.');
      }
      values.set(arg, next);
      i += 1;
    } else {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }
  }

  const rawOrigin = values.get('--origin') ?? process.env.SOLVMATE_API_ORIGIN ?? '';
  if (!rawOrigin) {
    throw new Error('Provide --origin https://... or set SOLVMATE_API_ORIGIN.');
  }
  const parsedOrigin = validateHttpsUrl(rawOrigin, 'Origin URL');
  if (!parsedOrigin.ok || !parsedOrigin.value) {
    throw new Error(parsedOrigin.ok ? 'Origin URL is required.' : parsedOrigin.message);
  }
  const origin = parsedOrigin.value.replace(/\/+$/, '');

  const rawCourse = values.get('--course') ?? 'how_to_learn_v1';
  const course = validateCourseId(rawCourse);
  if (!course.ok) throw new Error(course.message);

  const moduleTitle = (values.get('--module-title') ?? '').trim();
  if (!moduleTitle) throw new Error('--module-title is required.');

  const lessonTitle = (values.get('--lesson-title') ?? '').trim();
  if (!lessonTitle) throw new Error('--lesson-title is required.');

  const lessonSummary = (values.get('--lesson-summary') ?? '').trim() || null;

  const rawKind = values.get('--lesson-kind') ?? 'interactive_html';
  const kind = validateLessonKind(rawKind);
  if (!kind.ok) throw new Error(kind.message);

  const rawMinutes = Number(values.get('--minutes') ?? '5');
  const minutes = validateEstimatedMinutes(rawMinutes);
  if (!minutes.ok) throw new Error(minutes.message);

  const videoCheck = validateHttpsUrl(values.get('--video-url'), 'Video URL');
  if (!videoCheck.ok) throw new Error(videoCheck.message);

  const infographicCheck = validateHttpsUrl(values.get('--infographic-url'), 'Infographic URL');
  if (!infographicCheck.ok) throw new Error(infographicCheck.message);

  const rawConceptTags = values.get('--concept-tags');
  const conceptTags =
    rawConceptTags !== undefined
      ? parseConceptTagsInput(rawConceptTags, 'Lesson concept tags')
      : undefined;

  return {
    origin,
    courseId: course.value,
    moduleTitle,
    lessonTitle,
    lessonSummary,
    lessonKind: kind.value,
    estimatedMinutes: minutes.value,
    htmlFile: values.get('--html-file') ?? null,
    videoUrl: videoCheck.value ?? null,
    infographicUrl: infographicCheck.value ?? null,
    ...(conceptTags !== undefined ? { conceptTags } : {}),
    publish,
    dryRun,
    viaVercel,
  };
}

function apiJson<T>(
  origin: string,
  path: string,
  agentKey: string,
  viaVercel: boolean,
  init: { method: AgentHttpMethod; body?: unknown }
): Promise<T> {
  return requestAgentJson<T>(
    {
      origin,
      apiKey: agentKey,
      viaVercel,
      bypassSecret: process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() || undefined,
    },
    { method: init.method, path, body: init.body }
  );
}

async function main(): Promise<void> {
  const args = parseFlags(process.argv.slice(2));

  let htmlContent: string | null = null;
  let htmlBytes = 0;
  if (args.htmlFile) {
    const absPath = resolve(args.htmlFile);
    htmlContent = await readFile(absPath, 'utf8');
    const htmlCheck = validateHtmlContent(htmlContent);
    if (!htmlCheck.ok) throw new Error(htmlCheck.message);
    htmlContent = htmlCheck.value ?? null;
    htmlBytes = htmlContent ? Buffer.byteLength(htmlContent, 'utf8') : 0;
  }

  if (args.dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          origin: args.origin,
          courseId: args.courseId,
          moduleTitle: args.moduleTitle,
          lessonTitle: args.lessonTitle,
          lessonKind: args.lessonKind,
          estimatedMinutes: args.estimatedMinutes,
          htmlBytes,
          hasVideoUrl: Boolean(args.videoUrl),
          hasInfographicUrl: Boolean(args.infographicUrl),
          publish: args.publish,
          viaVercel: args.viaVercel,
          plannedSteps: [
            `GET ${args.origin}/api/agent/courses/${args.courseId}`,
            `POST ${args.origin}/api/agent/courses/${args.courseId}/modules (if "${args.moduleTitle}" missing)`,
            `POST ${args.origin}/api/agent/courses/${args.courseId}/lessons`,
            ...(args.publish
              ? [`PATCH ${args.origin}/api/agent/courses/${args.courseId} { published: true }`]
              : []),
          ],
        },
        null,
        2
      )
    );
    return;
  }

  const agentKey = process.env.SOLVMATE_AGENT_KEY?.trim() ?? '';
  if (!agentKey.startsWith('sk_solv_')) {
    throw new Error('Set a valid SOLVMATE_AGENT_KEY (starting with sk_solv_) in your environment or .env.local.');
  }

  const detail = await apiJson<OwnerCourseDetail>(
    args.origin,
    `/api/agent/courses/${encodeURIComponent(args.courseId)}`,
    agentKey,
    args.viaVercel,
    { method: 'GET' }
  );

  let moduleId = detail.modules.find(
    (mod) => mod.title.toLowerCase() === args.moduleTitle.toLowerCase()
  )?.id;
  if (!moduleId) {
    const createdMod = await apiJson<{ module: { id: string } }>(
      args.origin,
      `/api/agent/courses/${encodeURIComponent(args.courseId)}/modules`,
      agentKey,
      args.viaVercel,
      {
        method: 'POST',
        body: { title: args.moduleTitle, sortOrder: detail.modules.length },
      }
    );
    moduleId = createdMod.module.id;
  }

  const saved = await apiJson<{ lesson: { id: string; publishedAt: string | null } }>(
    args.origin,
    `/api/agent/courses/${encodeURIComponent(args.courseId)}/lessons`,
    agentKey,
    args.viaVercel,
    {
      method: 'POST',
      body: {
        moduleId,
        title: args.lessonTitle,
        summary: args.lessonSummary,
        lessonKind: args.lessonKind,
        estimatedMinutes: args.estimatedMinutes,
        htmlContent,
        videoUrl: args.videoUrl,
        infographicUrl: args.infographicUrl,
        ...(args.conceptTags !== undefined ? { conceptTags: args.conceptTags } : {}),
        published: args.publish,
      },
    }
  );

  if (args.publish && !detail.course.publishedAt) {
    await apiJson(
      args.origin,
      `/api/agent/courses/${encodeURIComponent(args.courseId)}`,
      agentKey,
      args.viaVercel,
      { method: 'PATCH', body: { published: true } }
    );
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        courseId: args.courseId,
        moduleId,
        lessonId: saved.lesson.id,
        htmlBytes,
        published: Boolean(saved.lesson.publishedAt),
      },
      null,
      2
    )
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
