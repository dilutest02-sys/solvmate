const fs = require('fs');
const path = require('path');

const webDir = 'D:/all-antigravity/projects/REA/scratch/unpacked_web';
const outDir = 'C:/Users/itsad/AppData/Local/Temp/kilo/step3_work';
const files = fs.readdirSync(webDir).filter(f => f.endsWith('.js'));

console.log('Total unpacked_web files:', files.length);

for (const f of files) {
  const raw = fs.readFileSync(path.join(webDir, f), 'utf8');
  if (/AskKoji|ask_koji|yesAnd|correctAfterIncorrect|successSmall|lookUp|VM"|useViewModel|safeTrigger|safeFire/i.test(raw)) {
    const m = [...new Set((raw.match(/AskKoji\w*|ask_koji|\b\w+VM\b|yesAnd|correctAfterIncorrect|successSmall|successBig\w*|lookUp|lookDown|lookLeft|lookRight|useViewModel\w*|useStableVm\w*|safeTrigger|safeFire/g) || []))];
    if (m.length) console.log('[RIVE/VM]', f, raw.length + 'B', m.join(', '));
  }
  if (/LessonProblem|LessonChoice|LessonExplanationAsset|steppableInteractiveExplanation|getPageType|isResolvedState|createProblemPositionMap/.test(raw)) {
    const m = [...new Set((raw.match(/Lesson\w+|steppable\w+|explorableInteractive|getPageType|isResolvedState|createProblemPositionMap|useReducer/g) || []))];
    console.log('[LESSON]', f, raw.length + 'B', m.slice(0, 20).join(', '));
  }
}

// Also check temp kilo dirs for any pre-extracted GQL or AskKoji files
const kiloDir = 'C:/Users/itsad/AppData/Local/Temp/kilo';
for (const entry of fs.readdirSync(kiloDir)) {
  const full = path.join(kiloDir, entry);
  const st = fs.statSync(full);
  if (st.isDirectory()) {
    console.log('[KILO DIR]', entry, fs.readdirSync(full).slice(0, 30).join(', '));
  } else {
    console.log('[KILO FILE]', entry, st.size + 'B');
  }
}
