// 사용: node dump_steps.js <page.html>  — STEPS 를 단계/beat 별로 요약해 보여 준다 (코드 본문은 줄 수만)
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const m = src.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
let js = m[1];
const end = js.search(/\n    const TONE\b|\n    function [A-Z]/);
js = js.slice(0, end).replace(/const \{[^}]*\} = React;/, '');
const STEPS = new Function(js + '\n;return STEPS;')();
// 코드 한 줄 요약: 한 파일(lines) 또는 여러 파일(code.files / code.tabs 가 객체 배열이나 {이름: {lang, lines}} 맵)
const files = (c) => { if (!c) return [];
  const src = [c.files, c.tabs].find((a) => Array.isArray(a) && a.length && a.every((f) => f && typeof f === 'object'))
    || (c.tabs && typeof c.tabs === 'object' && !Array.isArray(c.tabs) ? Object.entries(c.tabs).map(([k, v]) => ({ filename: k, ...v })) : null);
  return (src || []).filter((f) => Array.isArray(f.lines)); };
const codeSum = (c) => !c ? '(코드 없음)' : Array.isArray(c.lines) ? `${c.filename} [${c.lang}] ${c.lines.length}줄`
  : files(c).map((f) => `${f.filename} [${f.lang || c.lang}] ${f.lines.length}줄`).join(' · ') || '(코드 모양을 모름)';
const hlOf = (c) => !c ? null : c.highlight || Object.fromEntries(files(c).map((f) => [f.filename, f.highlight || []]));
let last = null, g = -1;
STEPS.forEach((s, i) => {
  if (s.title !== last) { g++; last = s.title;
    console.log(`\n## 그룹 ${g} (${s.title})\n   desc: ${s.desc}\n   code: ${codeSum(s.code)}`); }
  const { title, desc, code, beat, ...rest } = s;
  console.log(`  [${i}] ${beat ? beat.label + ' | ' + beat.at : '(beat 없음)'}`);
  if (beat) { console.log(`      cap: ${beat.caption}`); if (beat.changes) console.log('      changes: ' + beat.changes.map(c => c.mark + ':' + c.text).join(' / ')); }
  console.log(`      hl: ${JSON.stringify(hlOf(code))}  data: ${JSON.stringify(rest)}`);
});
