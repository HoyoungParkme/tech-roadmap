/**
 * 모듈: scripts/shoot_thumbs.cjs — 주제 카드 그림(anim/thumbs/<주제>.webp)을 실제 레슨 장면에서 찍는다.
 * 실행: python -m http.server 8766 을 띄운 뒤
 *   node scripts/shoot_thumbs.cjs                    # scripts/thumbs.json 의 { 주제: [장, 단계] } 대로 모두
 *   node scripts/shoot_thumbs.cjs redis kafka        # 고른 주제만
 *   node scripts/shoot_thumbs.cjs --cand <폴더> <주제…>  # 후보 6장씩 (고를 때)
 * 꼬리표·설명 카드·글자는 빼고 물건만 남겨, 보이는 물건을 감싸는 16:10 틀로 찍는다.
 * 환경 변수: PW_PATH(playwright-core 폴더), CHROME(chrome.exe)
 */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PW_PATH);
const ROOT = path.resolve(__dirname, '..'), BASE = process.env.BASE || 'http://localhost:8766/';
const args = process.argv.slice(2), ci = args.indexOf('--cand'), cand = ci >= 0 ? args.splice(ci, 2)[1] : null;
const picks = fs.existsSync(path.join(__dirname, 'thumbs.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'thumbs.json'), 'utf8')) : {};
const chapters = (t) => fs.readdirSync(path.join(ROOT, t, 'iso')).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const jobs = [];
if (cand) for (const t of args) { const c = chapters(t), n = Math.min(6, c.length); for (let i = 0; i < n; i++) jobs.push([t, c[Math.floor((i + 0.5) * c.length / n)], null, path.join(cand, `${t}__${i}.webp`)]); }
else for (const t of args.length ? args : Object.keys(picks)) jobs.push([t, picks[t][0], picks[t][1], path.join(ROOT, 'anim/thumbs', t + '.webp')]);

/** 페이지 안: 물건만 남기고, 보이는 물건을 감싸는 16:10 틀로 맞춘다. step 이 없으면 물건이 가장 알맞게 많은 단계를 고른다 */
async function frame(step) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), X = window.__iso, svg = document.getElementById('svg');
  const st = document.createElement('style');
  st.textContent = `.tag,.board,.tools,.spot,.burst,.stage-t{display:none!important}
    #stage{position:fixed!important;inset:0;z-index:999;width:640px;height:400px;border:0!important;border-radius:0!important;background:#fbfbf9!important}
    #svg{width:640px!important;height:400px!important;aspect-ratio:auto!important} .iso-top{display:none!important}`;
  document.head.appendChild(st);
  if (step == null) { let best = -1; X.steps.forEach((s, i) => { const n = (s.show || []).length, sc = -Math.abs(n - 6) + (s.flows || []).length * 0.5 - (s.view ? 1 : 0) + (i > 1 ? 0.3 : 0); if (best < 0 || sc > best) { best = sc; step = i; } if (best < sc) best = sc; }); }
  X.go(step, { instant: true, force: true });
  await wait(1500);
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  const m = svg.getScreenCTM().inverse();
  for (const f of svg.querySelectorAll('.face, .link, .arrow-head')) {
    if (f.closest('.off')) continue;
    const r = f.getBoundingClientRect(); if (r.width < 1 && r.height < 1) continue;
    const p = new DOMPoint(r.left, r.top).matrixTransform(m), q = new DOMPoint(r.right, r.bottom).matrixTransform(m);
    a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, q.x); d = Math.max(d, q.y);
  }
  let w = (c - a) * 1.14, h = (d - b) * 1.18; if (w / h > 1.6) h = w / 1.6; else w = h * 1.6;
  svg.setAttribute('viewBox', [(a + c) / 2 - w / 2, (b + d) / 2 - h / 2, w, h].map((v) => v.toFixed(1)).join(' '));
  await wait(250);
  return step;
}
(async () => {
  const br = await chromium.launch({ executablePath: process.env.CHROME }), log = {};
  let i = 0;
  await Promise.all(Array.from({ length: 5 }, async () => {
    const cx = await br.newContext({ viewport: { width: 1360, height: 800 }, deviceScaleFactor: cand ? 0.5 : 1 });
    while (i < jobs.length) {
      const [t, id, step, out] = jobs[i++];
      for (let k = 0; k < 3; k++) {
        const p = await cx.newPage();
        try {
          await p.goto(`${BASE}${t}/iso/${id}.html`, { waitUntil: 'load', timeout: 45000 });
          await p.waitForFunction(() => window.__iso, null, { timeout: 20000 });
          const s = await p.evaluate(frame, step);
          const png = await p.screenshot({ clip: { x: 0, y: 0, width: 640, height: 400 }, type: 'png' });
          // webp 로: 페이지 안 canvas 를 쓴다 (새 라이브러리 없이)
          const b64 = await p.evaluate(async (src) => { const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', 0.82).split(',')[1]; }, png.toString('base64'));
          fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(b64, 'base64'));
          log[path.basename(out, '.webp')] = [id, s]; await p.close(); break;
        } catch (e) { await p.close(); if (k === 2) console.log('실패', t, id, e.message.split('\n')[0]); }
      }
    }
  }));
  await br.close();
  if (cand) fs.writeFileSync(path.join(cand, 'cand.json'), JSON.stringify({ ...(fs.existsSync(path.join(cand, 'cand.json')) ? JSON.parse(fs.readFileSync(path.join(cand, 'cand.json'))) : {}), ...log }, null, 0));
  console.log('끝', Object.keys(log).length, '/', jobs.length);
})();
