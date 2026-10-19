/**
 * Smart Auto-Distractor & Option Shuffler Helper for Stage 5 Evidence & Reference Drills.
 * Pure TypeScript, zero UI imports.
 */

export interface EvidenceCardInput {
  id: string;
  prompt: string;
  exact_value: string;
  unit?: string | null;
  options?: string[];
  options_json?: Array<{ id?: string; text: string } | string>;
}

/**
 * Shuffles an array using the Fisher-Yates algorithm.
 * Returns a new shuffled copy without mutating the input.
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates guaranteed 4 distinct MCQ options for an Evidence card:
 * 1. Uses explicit card options if >= 2 available.
 * 2. Pulls distractors from sibling Stage 5 cards in the same chapter.
 * 3. Generates plausible numerical/scientific variations if fewer than 3 distractors exist.
 * 4. Applies Fisher-Yates shuffle to ensure the student memorizes the value, never button order.
 */
export function generateEvidenceMcqOptions<T extends EvidenceCardInput>(
  card: T,
  allCards: T[] = []
): string[] {
  const correct = card.exact_value.trim();

  // 1. If card already has >= 2 options in options or options_json, use them
  if (Array.isArray(card.options) && card.options.length >= 2) {
    const list = Array.from(
      new Set([correct, ...card.options.map((o) => o.trim()).filter(Boolean)])
    );
    if (list.length >= 4) {
      return shuffleArray(list.slice(0, 4));
    }
  }

  if (Array.isArray(card.options_json) && card.options_json.length >= 2) {
    const parsed = card.options_json
      .map((opt) => (typeof opt === 'string' ? opt.trim() : (opt.text || '').trim()))
      .filter(Boolean);
    const list = Array.from(new Set([correct, ...parsed]));
    if (list.length >= 4) {
      return shuffleArray(list.slice(0, 4));
    }
  }

  const distractors = new Set<string>();

  // 2. Pull from sibling Stage 5 cards in the same chapter first
  for (const sibling of allCards) {
    if (sibling.id !== card.id && sibling.exact_value) {
      const val = sibling.exact_value.trim();
      if (val && val.toLowerCase() !== correct.toLowerCase()) {
        distractors.add(val);
        if (distractors.size >= 3) break;
      }
    }
  }

  // 3. If fewer than 3 distractors exist, generate plausible variations
  if (distractors.size < 3) {
    const unitSuffix = card.unit && card.unit.trim() ? ` ${card.unit.trim()}` : '';

    // Check for power of 10 e.g. "10^5 (100,000)" or "10^5"
    if (/10\^(\d+)/.test(correct)) {
      const match = correct.match(/10\^(\d+)/);
      const exp = match ? parseInt(match[1], 10) : 5;
      distractors.add(`10^${exp - 1} (${Math.pow(10, exp - 1).toLocaleString()})`);
      distractors.add(`10^${exp + 1} (${Math.pow(10, exp + 1).toLocaleString()})`);
      distractors.add(`10^${exp + 2} (${Math.pow(10, exp + 2).toLocaleString()})`);
      distractors.add(
        `10^${Math.max(1, exp - 2)} (${Math.pow(10, Math.max(1, exp - 2)).toLocaleString()})`
      );
    }
    // Check for formulas e.g. "tan θ = μ_s"
    else if (correct.includes('tan θ')) {
      distractors.add('sin θ = μ_s');
      distractors.add('cos θ = μ_s');
      distractors.add('cot θ = μ_s');
      distractors.add('tan θ = 1 / μ_s');
    }
    // Check for inequalities e.g. "μ_s > μ_k"
    else if (correct.includes('>')) {
      distractors.add(correct.replace('>', '<'));
      distractors.add(correct.replace('>', '='));
      distractors.add(correct.replace('>', '≥'));
    } else if (correct.includes('<')) {
      distractors.add(correct.replace('<', '>'));
      distractors.add(correct.replace('<', '='));
      distractors.add(correct.replace('<', '≤'));
    }
    // Check for equations e.g. "J = F_avg * Δt = Δp"
    else if (correct.includes('=')) {
      distractors.add(correct.replace(/(\*|·)/g, '/'));
      distractors.add(correct.replace('Δt', '(Δt)²'));
      distractors.add(correct.replace('=', '≈'));
    }
    // Check for blood pressure or fractions e.g. "120/80"
    else if (/^\d+\/\d+/.test(correct)) {
      distractors.add('140/90 mmHg');
      distractors.add('100/60 mmHg');
      distractors.add('110/70 mmHg');
      distractors.add('130/85 mmHg');
    }
    // Check for pure number or decimal e.g. "9.8" or "0.6"
    else if (/^-?\d+(\.\d+)?$/.test(correct)) {
      const num = parseFloat(correct);
      distractors.add(`${Number((num * 2).toFixed(2))}${unitSuffix}`);
      distractors.add(`${Number((num * 0.5).toFixed(2))}${unitSuffix}`);
      distractors.add(`${Number((num * 10).toFixed(2))}${unitSuffix}`);
      distractors.add(`${Number((num / 10).toFixed(2))}${unitSuffix}`);
    } else {
      distractors.add(`2 × ${correct}`);
      distractors.add(`0.5 × ${correct}`);
      distractors.add(`Inversely proportional to ${correct}`);
      distractors.add(`Zero / Undefined`);
    }
  }

  // Pick up to 3 distractors that are distinct from correct
  const chosenDistractors: string[] = [];
  for (const d of distractors) {
    if (d.trim().toLowerCase() !== correct.toLowerCase() && !chosenDistractors.includes(d.trim())) {
      chosenDistractors.push(d.trim());
      if (chosenDistractors.length === 3) break;
    }
  }

  // Fallbacks if still under 3
  let fallbackCount = 1;
  while (chosenDistractors.length < 3) {
    const candidate = `${correct} (Variation ${fallbackCount++})`;
    if (!chosenDistractors.includes(candidate)) {
      chosenDistractors.push(candidate);
    }
  }

  const finalFour = [correct, ...chosenDistractors.slice(0, 3)];
  return shuffleArray(finalFour);
}
