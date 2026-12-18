// 아이소 레슨 점검: 단계마다 1440×900 화면을 찍고, 꼬리표 겹침·무대 밖·설명 카드 겹침·콘솔 오류·모바일 가로 넘침을 센다.
// 사용: node anim/iso/tools/check.cjs <페이지 경로 예: redis/iso/II-1-1> [찍을 폴더]
// 필요: 8766 포트로 tech-roadmap 을 띄운 서버 (python -m http.server 8766 --directory <tech-roadmap>)
// 시작 실패(부하로 인한 시간 초과·연결 거부)는 한 번 더 돌린다. 본 검사는 자식 프로세스에서 한다
if (!process.env.ISO_CHECK_CHILD) {
  const { spawnSync } = require('child_process');
  for (let i = 0; i < 2; i++) {
    const r = spawnSync(process.execPath, [__filename, ...process.argv.slice(2)], { env: { ...process.env, ISO_CHECK_CHILD: '1' }, encoding: 'utf8', maxBuffer: 64e6 });
    const o = (r.stdout || '') + (r.stderr || '');
    const flaky = !/문제 합계: \d/.test(o) || /시작하지 못함|시간 초과\(페이지|TimeoutError|ERR_CONNECTION_REFUSED/.test(o);
    if (!flaky || i === 1) { process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || ''); process.exit(r.status == null ? 1 : r.status); }
    console.log('(검사를 시작하지 못해 한 번 더 돌린다)');
  }
}
const path = require('path');
const fs = require('fs');
const PW = process.env.PW_PATH || 'C:\\Users\\edgar\\AppData\\Local\\npm-cache\\_npx\\9833c18b2d85bc59\\node_modules\\playwright-core';
const CHROME = process.env.CHROME || 'C:\\Users\\edgar\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';
const { chromium } = require(PW);
const name = process.argv[2];
const out = process.argv[3] || path.join(__dirname, '..', 'shots', name.replace(/\//g, '-'));
fs.mkdirSync(out, { recursive: true });
const URL = `http://localhost:8766/${name}.html`;

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await page.goto(URL + '#s=0', { waitUntil: 'networkidle', timeout: 60000 });
  try { await page.waitForFunction(() => window.__iso && window.__iso.steps, null, { timeout: 30000 }); } // 부하가 크면 늦게 뜬다
  catch (e) { console.log(errs.length ? '페이지 오류로 시작하지 못함: ' + JSON.stringify(errs) : '시간 초과(페이지 오류 없음, 부하 탓이면 다시 돌린다)'); console.log('문제 합계: 1'); await browser.close(); return; }
  // 메인 스레드가 풀려 프레임이 실제로 도는지 확인(rAF 두 번)한 뒤 잰다. 오래 멈추면 그 자체가 문제다
  const t0 = Date.now();
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const stall = Date.now() - t0;
  if (stall > 15000) console.log(`첫 프레임까지 ${(stall / 1000).toFixed(1)}초 멈춤 (참고: 동시 부하 탓일 수 있음. 혼자 다시 돌려도 길면 무거운 계산을 줄인다)`);
  await page.waitForTimeout(1500);
  const n = await page.evaluate(() => window.__iso.steps.length);
  let total = 0;
  for (let i = 0; i < n; i++) {
    const hasRun = await page.evaluate((i) => { window.__iso.go(i); return !!window.__iso.steps[i].run; }, i);
    await page.waitForTimeout(hasRun ? 10000 : 2800);
    await page.screenshot({ path: path.join(out, `step-${String(i + 1).padStart(2, '0')}.png`) });
    const issues = await page.evaluate(() => {
      const vis = [...document.querySelectorAll('.tag:not(.off)')].map((t) => ({ t: t.textContent.trim(), r: (t.querySelector('rect') || t.querySelector('text')).getBoundingClientRect(), all: t.getBoundingClientRect() }));
      const b = document.getElementById('board');
      const br = b.classList.contains('off') ? null : b.getBoundingClientRect();
      const st = document.getElementById('stage').getBoundingClientRect();
      const ov = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
      const res = [];
      for (let x = 0; x < vis.length; x++) {
        for (let y = x + 1; y < vis.length; y++) if (ov(vis[x].r, vis[y].r)) res.push('꼬리표 겹침: ' + vis[x].t + ' | ' + vis[y].t);
        if (br && ov(vis[x].all, br)) res.push('설명 카드에 가림: ' + vis[x].t);
        const tb = document.querySelector('.stage .tools'); if (tb && ov(vis[x].r, tb.getBoundingClientRect())) res.push('다시보기·멈춤 단추에 가림: ' + vis[x].t);
        const r = vis[x].all;
        if (r.left < st.left || r.right > st.right || r.top < st.top || r.bottom > st.bottom) { const o = [['왼', st.left - r.left], ['오른', r.right - st.right], ['위', st.top - r.top], ['아래', r.bottom - st.bottom]].filter(([, v]) => v > 0).map(([k, v]) => k + ' ' + Math.ceil(v) + 'px').join(', '); res.push('무대 밖(' + o + '): ' + vis[x].t); }
      }
      // 설명 카드가 보이는 노드를 가리는지 (노드 bbox 와 카드가 30% 넘게 겹치면)
      if (br) for (const g of document.querySelectorAll('#svg .n:not(.off)')) {
        if (g.closest('.n.off')) continue;
        const r = g.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const w = Math.max(0, Math.min(r.right, br.right) - Math.max(r.left, br.left)), h = Math.max(0, Math.min(r.bottom, br.bottom) - Math.max(r.top, br.top));
        if ((w * h) / (r.width * r.height) > 0.3 && r.width * r.height < 200000) { const nm = (Object.entries((window.__iso && window.__iso.N) || {}).find(([, v]) => v === g) || [])[0] || (g.textContent || '').trim().slice(0, 16) || '이름 없는 노드'; res.push('설명 카드가 장면을 가림(' + nm + ', ' + Math.round(100 * w * h / (r.width * r.height)) + '%)'); }
      }
      if (vis.length > 6) res.push('꼬리표가 6개를 넘음(' + vis.length + ')');
      if (br && (b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 2)) res.push('설명 카드 안 글·표가 카드 밖으로 넘침');
      if (document.querySelectorAll('.tag.hand:not(.off)').length > 1) res.push('손글씨 꼬리표가 2개 이상');
      if (document.querySelectorAll('.nr-body b').length > 3) res.push('본문 굵은 글씨가 3곳을 넘음');
      const narr = document.getElementById('narr').getBoundingClientRect();
      if (narr.bottom > innerHeight + 2) res.push('설명 패널이 화면 아래로 넘침(' + Math.round(narr.bottom) + 'px)');
      return [...new Set(res)];
    });
    // 주의(합계에 넣지 않음): 화면에서 8px 보다 작게 찍히는 면 글자, 무대 밖으로 나간 무대 글자(label)
    const warns = await page.evaluate(() => {
      const st = document.getElementById('stage').getBoundingClientRect();
      const shown = (t) => { if (t.closest('.off') || !t.textContent.trim()) return false; for (let e = t; e && e.id !== 'svg'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.opacity === '0' || cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
      const w = [];
      for (const t of document.querySelectorAll('#svg .face-t')) {
        if (!shown(t)) continue;
        const m = t.getScreenCTM(); if (!m) continue;
        const px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.c, m.d); // 글자 높이 방향(y축)이 화면에서 늘거나 준 만큼
        if (px < 8) w.push('면 글자가 작음(' + px.toFixed(1) + 'px): ' + t.textContent.trim().slice(0, 20));
      }
      for (const t of document.querySelectorAll('#svg .stage-t')) {
        if (!shown(t)) continue;
        const r = t.getBoundingClientRect();
        if (r.width && (r.left < st.left - 1 || r.right > st.right + 1 || r.top < st.top - 1 || r.bottom > st.bottom + 1)) w.push('무대 글자가 무대 밖: ' + t.textContent.trim().slice(0, 20));
      }
      for (const v of document.querySelectorAll('.hc .v')) if (v.scrollWidth > v.clientWidth + 2) w.push('계기판 값이 칸을 넘침: ' + v.textContent.trim().slice(0, 20));
      return [...new Set(w)];
    });
    total += issues.length;
    console.log(String(i + 1).padStart(2) + ' ' + (issues.length ? issues.join(' ; ') : 'ok') + (warns.length ? '  · 주의: ' + warns.join(' ; ') : ''));
  }
  const m = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
  await m.goto(URL + '#s=1', { waitUntil: 'networkidle', timeout: 60000 });
  await m.waitForFunction(() => window.__iso, null, { timeout: 30000 });
  await m.waitForTimeout(2500);
  await m.screenshot({ path: path.join(out, 'mobile.png'), fullPage: true });
  const sw = await m.evaluate(() => document.documentElement.scrollWidth);
  if (sw > 376) { total++; console.log('모바일 가로 넘침', sw); }
  if (errs.length) { total += errs.length; console.log('오류', JSON.stringify(errs)); }
  console.log(`문제 합계: ${total}  (화면: ${out})`);
  await browser.close();
})();
