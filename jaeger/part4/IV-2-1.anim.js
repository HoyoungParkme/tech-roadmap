/* IV-2-1 Trace Comparison — 장면 5개 (../../anim/engine.js 규칙을 따른다)
   두 trace는 opentelemetry-sdk로 만들어 python으로 경로별 span 개수(Jaeger 비교 화면의 a/b), duration Δ, self time을 계산했다.
   구조 비교 색은 jaeger-ui TraceDiff의 규칙을 따른다: B에만 있음 = 진한 초록(+1, 100%), A에만 있음 = 빨강. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, dot, zone,
    cross, check, lock, hbar, axes } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const BASE = [['GET /product', 0, 200, 0], ['auth.verify', 10, 20, 1], ['product-api.load', 40, 150, 1], ['db.query orders', 60, 60, 2]];
  const CAND = [['GET /product', 0, 1200, 0, 'slower'], ['auth.verify', 10, 20, 1, 'same'], ['product-api.load', 40, 1110, 1, 'slower'], ['db.query orders', 60, 440, 2, 'slower'], ['cache.retry (miss)', 520, 580, 2, 'added']];
  const TAGC = { same: INFO, slower: WARN, added: GOOD };
  const X = (v) => 250 + (v / 1200) * 650;

  // 폭포수 하나: rows [[name, start, dur, depth, tag]], o = { y0, rh, grow(i), col(row,i), op(i), title }
  function fall(rows, o) { const y0 = o.y0, rh = o.rh || 30;
    if (o.title) tx(24, y0 - 24, o.title, { 'font-size': 14, 'font-weight': 800, fill: o.tcol || MUT, opacity: o.top ?? 1 });
    rows.forEach((r, i) => { const [n, st, d, dep] = r, y = y0 + i * rh, op = o.op ? o.op(i) : 1; if (op <= 0) return;
      const g = o.grow ? o.grow(i) : 1;
      mono(30 + dep * 16, y + 5, (r[4] === 'added' && o.plus ? '+ ' : '') + n, { 'font-size': 14, 'font-weight': 600, opacity: op });
      if (g > 0) { el('rect', { x: X(st), y: y - 9, width: Math.max(3, (X(st + d) - X(st)) * g), height: 18, rx: 4, fill: o.col ? o.col(r, i) : INFO, opacity: op });
        if (g > 0.98) mono(Math.min(X(st + d) + 7, 905), y + 5, d + 'ms', { 'font-size': 13.5, 'font-weight': 700, fill: MUT, opacity: op, 'text-anchor': X(st + d) + 60 > 960 ? 'end' : 'start' }); } }); }
  function ruler(y, u) { el('line', { x1: X(0), y1: y, x2: lerp(X(0), X(1200), u ?? 1), y2: y, stroke: MUT, 'stroke-width': 1.5 });
    [0, 200, 400, 600, 800, 1000, 1200].forEach((v) => { if (X(v) > lerp(X(0), X(1200), u ?? 1) + 1) return; el('line', { x1: X(v), y1: y - 4, x2: X(v), y2: y + 4, stroke: MUT }); mono(X(v), y - 9, String(v), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); }

  // =========================================================
  // 1. 왜 비교하나 — 같은 스케일 위에 두 trace
  // =========================================================
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { ruler(40, E(u, 0.1, 0.8)); mono(X(1200), 60, 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      const v = lerp(200000, 200, E(u, 1.0, 1.9));
      mono(480, 190, Math.round(v).toLocaleString('en-US'), { 'font-size': 46, 'font-weight': 800, 'text-anchor': 'middle', fill: u < 1.9 ? INK : INFO });
      mono(480, 240, u < 1.0 ? 'duration (us)' : '÷ 1000  →  ms', { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT });
      tx(480, 320, 'Query API의 duration은 마이크로초, 화면은 ms', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); return; }
    ruler(40);
    const shown = k === 1 ? -1 : k === 2 ? 0 : k === 3 ? 2 : 3;
    fall(BASE, { y0: 98, title: 'baseline · traceID a1f3c9e2b7d40001', top: k === 1 ? fade(u, 0.2) : 1, tcol: INFO,
      op: (i) => (k === 1 ? fade(u, 0.5 + i * 0.25) : 1), grow: (i) => (i > shown ? 0 : (k === 2 && i === 0) ? E(u, 0.3, 1.3) : (k === 3 && i > 0) ? E(u, 0.3 + i * 0.4, 1.0 + i * 0.4) : (k === 4 && i === 3) ? E(u, 0.2, 0.9) : 1) });
    if (k === 2) { el('rect', { x: X(0), y: 268, width: X(1200) - X(0), height: 18, rx: 4, fill: 'none', stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: fade(u, 1.4) });
      mono(X(1200), 306, 'candidate root 1200ms (아래에 놓일 자리)', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.6) });
      mono(X(200) + 60, 98 + 5, '← 기준선', { 'font-size': 13.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.4) }); }
    if (k === 3) mono(480, 330, '20 + 150 = 정상 200ms의 대부분', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
    if (k === 4) { fall(CAND, { y0: 262, title: 'candidate · 느린 trace', tcol: BAD, top: fade(u, 1.0), op: (i) => fade(u, 1.0 + i * 0.12), grow: (i) => E(u, 1.1 + i * 0.12, 1.9 + i * 0.12), col: () => OFF });
      pill(840, 228, '1200 / 200 = 6배', BAD, pop(u, 2.0), { fs: 14 }); } }

  // =========================================================
  // 2. 기준 trace 고르기 — 검색 조건과 duration 창
  // =========================================================
  const PTS = [[5, 190], [10, 210], [15, 180], [20, 230], [25, 120], [30, 205], [35, 195], [40, 90], [45, 240], [50, 215], [55, 185], [60, 860], [65, 200], [70, 1200], [75, 225], [80, 170], [85, 950], [90, 200], [95, 110]];
  function s2(t, c) { const { k, u } = c;
    const ax = axes(110, 60, 470, 290, { x: [0, 100], y: [0, 1300], yt: [0, 150, 250, 800, 1200], yl: 'duration (ms)' });
    tx(580, 52, '예시 분포', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    const inBand = (v) => v >= 150 && v <= 250, slow = (v) => v >= 800;
    if (k >= 1) el('rect', { x: ax.x, y: ax.Y(250), width: ax.w * (k === 1 ? E(u, 0.2, 0.9) : 1), height: ax.Y(150) - ax.Y(250), fill: INFO, opacity: 0.18 });
    if (k >= 3) { el('line', { x1: ax.x, y1: ax.Y(800), x2: ax.x + ax.w * (k === 3 ? E(u, 0.2, 0.9) : 1), y2: ax.Y(800), stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 5' });
      if (k === 3) grow(ax.x + 40, ax.Y(800) - 6, ax.x + 40, ax.Y(1290), E(u, 1.6, 2.2), BAD); }
    PTS.forEach(([x, v], i) => { const s = k === 0 ? clamp(E(u, 0.2, 1.4) * PTS.length - i) : 1; if (s <= 0) return;
      let col = MUT, r = 6; if (k >= 1 && inBand(v)) col = INFO; if (k >= 1 && v < 150) col = OFF; if (k >= 3 && slow(v)) col = BAD;
      const picked = (k === 2 && x === 90) || (k === 3 && x === 70);
      if (picked && u > 0.6) return;
      el('circle', { cx: ax.X(x), cy: ax.Y(v), r: r * s, fill: col });
      if (k === 1 && v < 150) cross(ax.X(x), ax.Y(v), 7, pop(u, 1.2)); });
    // 오른쪽: 조회 조건과 파일
    const fx = 790;
    [['service', 'product-api'], ['operation', 'GET /product']].forEach(([a, b], i) => { const y = 74 + i * 44;
      card(fx, y, 300, 36, { rx: 8, stroke: INK, sw: 1.8, s: k === 0 ? pop(u, 0.3 + i * 0.3) : 1 }); mono(fx - 138, y + 5, a, { 'font-size': 13.5, fill: MUT, opacity: k === 0 ? fade(u, 0.4 + i * 0.3) : 1 });
      mono(fx - 40, y + 5, b, { 'font-size': 14, 'font-weight': 700, opacity: k === 0 ? fade(u, 0.4 + i * 0.3) : 1 }); lock(fx + 128, y + 2, true, INK, k === 0 ? pop(u, 1.0 + i * 0.2) : 1); });
    if (k === 1) { pill(fx, 180, 'minDuration=150ms  maxDuration=250ms', INFO, pop(u, 0.5), { fs: 13.5, mono: true });
      tx(fx, 230, '데워진 캐시로 우연히 빠른 trace는 뺀다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.4) }); }
    const file = (y, name, col, s, ms) => { card(fx, y, 240, 54, { rx: 10, stroke: col, sw: 2.2, s }); mono(fx, y - 4, name, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: col, opacity: s > 0.5 ? 1 : 0 });
      mono(fx, y + 16, ms, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: s > 0.5 ? 1 : 0 }); };
    if (k >= 2) { if (k === 2) { el('circle', { cx: lerp(ax.X(90), fx - 120, E(u, 0.6, 1.4)), cy: lerp(ax.Y(200), 210, E(u, 0.6, 1.4)), r: 8, fill: INFO, opacity: u > 0.6 && u < 1.5 ? 1 : 0 }); pill(fx, 150, 'limit=1', INFO, pop(u, 0.2), { fs: 14, mono: true }); }
      file(210, 'baseline.json', INFO, k === 2 ? pop(u, 1.4) : 1, '200ms · 대표 한 건'); }
    if (k >= 3) { if (k === 3) { el('circle', { cx: lerp(ax.X(70), fx - 120, E(u, 0.6, 1.4)), cy: lerp(ax.Y(1200), 290, E(u, 0.6, 1.4)), r: 8, fill: BAD, opacity: u > 0.6 && u < 1.5 ? 1 : 0 });
        mono(ax.x + 52, ax.Y(1100), '상한 없음', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) }); }
      file(290, 'candidate.json', BAD, k === 3 ? pop(u, 1.4) : 1, 'minDuration=800ms'); }
    if (k === 4) { ['service', 'operation', '배포 버전', '시간대'].forEach((n, i) => { const x = 140 + i * 140, s = pop(u, 0.3 + i * 0.3);
        card(x, 395, 120, 32, { rx: 16, text: n, fs: 14, stroke: GOOD, color: GOOD, s }); });
      tx(790, 400, '넷이 같아야 비교가 뜻을 갖는다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.7) }); } }

  // =========================================================
  // 3. 구조 비교 — 경로별 span 개수 (Jaeger Compare)
  // =========================================================
  const DN = { root: ['GET /product', 150, 200], auth: ['auth.verify', 410, 105], prod: ['product-api.load', 410, 295], db: ['db.query orders', 700, 220], cache: ['cache.retry (miss)', 700, 360] };
  const DE = [['root', 'auth'], ['root', 'prod'], ['prod', 'db'], ['prod', 'cache']];
  function dnode(id, o) { o = o || {}; const [n, x, y] = DN[id], w = 210;
    const g = card(x, y, w, 56, { rx: 8, stroke: o.stroke || GRID, sw: o.sw || 1.8, fill: o.fill, s: o.s ?? 1, op: o.op });
    mono(x, y - 5, n, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: o.color || INK, opacity: (o.s ?? 1) > 0.5 ? (o.op ?? 1) : 0 });
    mono(x, y + 17, o.metric || '1', { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', fill: o.color || MUT, opacity: (o.s ?? 1) > 0.5 ? (o.op ?? 1) : 0 }); }
  function dedge(a, b, col, sw) { const [, x1, y1] = DN[a], [, x2, y2] = DN[b]; el('path', { d: `M${x1 + 105},${y1} C${x1 + 150},${y1} ${x2 - 150},${y2} ${x2 - 105},${y2}`, fill: 'none', stroke: col || GRID, 'stroke-width': sw || 2 }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { const m = E(u, 1.1, 2.0);
      // 두 trace를 작은 나무로, 그다음 하나의 비교 그림으로 합친다
      [['A  baseline', 200, ['root', 'auth', 'prod', 'db']], ['B  candidate', 700, ['root', 'auth', 'prod', 'db', 'cache']]].forEach(([nm, cx, ids], j) => {
        tx(cx, 70, nm, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: j ? BAD : INFO, opacity: (1 - m) * fade(u, 0.1) });
        ids.forEach((id, i) => { const [, nx, ny] = DN[id], sx = cx + (nx - 410) * 0.35, sy = 220 + (ny - 230) * 0.6;
          el('circle', { cx: lerp(sx, nx, m), cy: lerp(sy, ny, m), r: lerp(9, 0, m), fill: j ? BAD : INFO, opacity: fade(u, 0.2 + i * 0.1) }); }); });
      if (m > 0.6) { DE.forEach(([a, b]) => dedge(a, b)); Object.keys(DN).forEach((id) => dnode(id, { s: m, metric: id === 'cache' ? '' : '1' })); }
      tx(480, 400, '경로(service · operation)마다 A와 B의 span 개수를 센다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); return; }
    const addU = k === 1 ? E(u, 0.3, 1.0) : 1;
    DE.forEach(([a, b]) => dedge(a, b, b === 'cache' && k >= 2 ? GOOD : GRID, b === 'cache' && k >= 2 ? 4 : 2));
    Object.keys(DN).forEach((id) => { if (id === 'cache') dnode(id, { fill: addU > 0.5 ? GOOD : PANEL, stroke: GOOD, color: addU > 0.5 ? PANEL : GOOD, metric: '+1 · 100%', s: k === 1 ? pop(u, 0.2) : 1 });
      else dnode(id, { op: k === 4 ? 1 : 0.85, stroke: id === 'prod' && k === 2 ? GOOD : GRID, sw: id === 'prod' && k === 2 ? 3 : 1.8 }); });
    if (k === 1) { mono(700, 60, `span ${u > 1.2 ? 5 : 4}개`, { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: u > 1.2 ? GOOD : INK });
      tx(700, 86, 'B에만 있는 경로 = 원인 후보', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 1.4) }); return; }
    if (k === 2) { pill(700, 60, 'parent = product-api.load', GOOD, pop(u, 0.3), { fs: 14, mono: true });
      pill(700, 100, '580000us = 580ms', GOOD, pop(u, 0.8), { fs: 14, mono: true });
      tx(410, 400, '부모 product-api.load 아래에 혼자 580ms', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.3) }); return; }
    if (k === 3) { pill(870, 318, 'cache.hit = false', BAD, pop(u, 0.3), { fs: 13.5, mono: true }); pill(870, 404, 'retry = 1', BAD, pop(u, 0.8), { fs: 13.5, mono: true });
      tx(410, 400, '캐시 미스로 재조회가 붙었다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.4) }); return; }
    // k === 4: 범례
    [['B에만 (추가)', GOOD, '1개'], ['A에만 (삭제)', BAD, '0개 · removed: []'], ['같음', MUT, '4개']].forEach(([a, col, b], i) => { const y = 340 + i * 28, s = pop(u, 0.2 + i * 0.3);
      el('rect', { x: 24, y: y - 9, width: 18, height: 18, rx: 4, fill: i === 2 ? PANEL : col, stroke: col, 'stroke-width': 2, opacity: s > 0 ? 1 : 0 });
      tx(50, y + 5, a, { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.3) }); mono(150, y + 5, b, { 'font-size': 13.5, fill: col, opacity: fade(u, 0.3 + i * 0.3) }); });
    pill(700, 60, '경로 변경 없음, 하나가 더 붙었다', INK, pop(u, 1.5), { fs: 14 }); }

  // =========================================================
  // 4. duration 비교 — 같은 이름끼리 빼고, self time으로 다시 본다
  // =========================================================
  const DIFF = [['GET /product', 200, 1200], ['auth.verify', 20, 20], ['product-api.load', 150, 1110], ['db.query orders', 60, 440], ['cache.retry (miss)', 0, 580]];
  function s4(t, c) { const { k, u } = c;
    if (k <= 1) { tx(150, 52, 'baseline', { 'font-size': 15, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle' }); tx(690, 52, 'candidate', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' });
      DIFF.forEach(([n, b, cd], i) => { const y = 92 + i * 56, has = b > 0 || n !== 'cache.retry (miss)';
        if (has) { card(150, y, 250, 38, { rx: 8, stroke: INFO, sw: 1.8 }); mono(150, y + 5, `${n} ${b}`, { 'font-size': 14, 'text-anchor': 'middle' }); }
        else if (k === 1) { card(150, y, 250, 38, { rx: 8, stroke: MUT, dash: '6 5', s: pop(u, 0.3) }); mono(150, y + 5, `${n} 0`, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.5) }); }
        card(690, y, 250, 38, { rx: 8, stroke: BAD, sw: 1.8 }); mono(690, y + 5, `${n} ${cd}`, { 'font-size': 14, 'text-anchor': 'middle' });
        if (has || k === 1) el('line', { x1: 278, y1: y, x2: lerp(278, 562, k === 0 ? E(u, 0.3 + i * 0.25, 0.9 + i * 0.25) : E(u, 0.6, 1.1)), y2: y, stroke: has ? MUT : WARN, 'stroke-width': 2, opacity: k === 1 && has ? 0.5 : 1 });
        if (k === 1 && !has) mono(420, y - 8, 'join -e 0', { 'font-size': 13.5, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); });
      if (k === 0) tx(420, 395, 'operationName이 같아야 짝이 된다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      else mono(420, 395, 'Δ = cand − base', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.4) }); return; }
    if (k <= 3) { const DX = 470, SC = 0.4;
      tx(40, 52, 'span', { 'font-size': 14, fill: MUT, 'font-weight': 700 }); tx(330, 52, 'base', { 'font-size': 14, fill: MUT, 'font-weight': 700, 'text-anchor': 'end' }); tx(420, 52, 'cand', { 'font-size': 14, fill: MUT, 'font-weight': 700, 'text-anchor': 'end' }); tx(DX, 52, 'Δ (ms)', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      DIFF.forEach(([n, b, cd], i) => { const y = 90 + i * 58, d = cd - b, hot = k === 3 && i >= 2, dim = k === 3 && i < 2, op = dim ? 0.4 : 1;
        mono(40, y + 5, n, { 'font-size': 14.5, 'font-weight': 700, opacity: op }); mono(330, y + 5, String(b), { 'font-size': 14.5, 'text-anchor': 'end', opacity: op }); mono(420, y + 5, String(cd), { 'font-size': 14.5, 'text-anchor': 'end', opacity: op });
        const g = k === 2 ? E(u, 0.2 + i * 0.15, 1.0 + i * 0.15) : 1, col = i === 4 ? GOOD : d === 0 ? MUT : WARN;
        if (d > 0) el('rect', { x: DX, y: y - 10, width: d * SC * g, height: 20, rx: 4, fill: col, opacity: op });
        mono(DX + d * SC * g + 8, y + 5, (d >= 0 ? '+' : '') + Math.round(d * g) + (i === 4 ? '  신규' : ''), { 'font-size': 14.5, 'font-weight': 800, fill: col, opacity: op });
        if (k === 2 && i === 1) { cross(DX + 70, y, 10, pop(u, 1.4)); mono(DX + 92, y + 5, '결백', { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.5) }); }
        if (hot) el('rect', { x: 30, y: y - 20, width: 900, height: 40, rx: 8, fill: 'none', stroke: col, 'stroke-width': 2, opacity: fade(u, 0.2 + (i - 2) * 0.3) }); });
      if (k === 3) tx(480, 400, '숫자로는 product-api.load +960이 가장 커 보인다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); return; }
    // k === 4: 부모 막대를 자식과 self로 쪼갠다
    const BX = 230, SC = 0.5, split = E(u, 0.3, 1.2);
    const bar = (y, parts, label) => { tx(BX - 14, y + 5, label, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' }); let x = BX;
      parts.forEach(([v, col, txt], i) => { const w = v * SC; el('rect', { x: x + i * 3 * split, y: y - 12, width: w, height: 24, rx: 3, fill: col });
        if (w > 40) mono(x + i * 3 * split + w / 2, y + 5, txt, { 'font-size': 13.5, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); x += w; }); };
    bar(80, [[60, INFO, 'db 60'], [90, BAD, '']], 'base load 150'); mono(BX + 150 * SC + 14, 85, 'self 90', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0) });
    bar(130, [[440, WARN, 'db 440'], [580, GOOD, 'cache 580'], [90, BAD, '']], 'cand load 1110'); mono(BX + 1110 * SC + 16, 135, 'self 90', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0), 'text-anchor': 'start' });
    mono(480, 186, 'self 90 → 90 : 부모 자신은 그대로', { 'font-size': 16, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
    tx(60, 232, 'self time의 증가분 (합 = +1000)', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.5) });
    [['cache.retry', 580, GOOD], ['db.query', 380, WARN], ['GET /product', 40, INFO], ['product-api.load', 0, MUT], ['auth.verify', 0, MUT]].forEach(([n, v, col], i) => { const y = 256 + i * 30, g = E(u, 1.6 + i * 0.1, 2.4 + i * 0.1);
      mono(270, y + 12, n, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.6) }); hbar(290, y, 480, v, 580, { h: 18, col, u: g, text: '+' + v, label: g > 0.95 }); }); }

  // =========================================================
  // 5. 실무 함정 — 비교 전 네 관문
  // =========================================================
  const GATES = ['배포 버전', '샘플링 편향', '구조 vs 지연', '카디널리티'];
  function gates(k, u) { GATES.forEach((n, i) => { const x = 150 + i * 220, done = i < k || (k === 4), cur = i === k;
    el('circle', { cx: x, cy: 50, r: 17, fill: done ? GOOD : cur ? WARN : PANEL, stroke: done ? GOOD : cur ? WARN : GRID, 'stroke-width': 2.5 });
    mono(x, 55, done ? '✓' : String(i + 1), { 'font-size': 15, 'font-weight': 800, fill: done || cur ? PANEL : MUT, 'text-anchor': 'middle' });
    tx(x + 26, 55, n, { 'font-size': 14.5, 'font-weight': 700, fill: cur ? WARN : done ? GOOD : MUT });
    if (i < 3) el('line', { x1: x + 26 + tw(n, 14.5) + 8, y1: 50, x2: x + 220 - 22, y2: 50, stroke: GRID, 'stroke-width': 2 }); }); }
  function s5(t, c) { const { k, u } = c; gates(k, u);
    if (k === 0) { [['baseline.json', 250, INFO, '버전 A'], ['candidate.json', 710, BAD, '버전 B']].forEach(([f, x, col, v], i) => {
        card(x, 200, 320, 140, { rx: 12, stroke: col, sw: 2, s: pop(u, 0.2 + i * 0.3) }); mono(x, 160, f, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: col, opacity: fade(u, 0.3 + i * 0.3) });
        mono(x, 205, 'deploy.version', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.5 + i * 0.3) }); mono(x, 240, v, { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.9 + i * 0.3) }); });
      mono(480, 210, '≠', { 'font-size': 40, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      tx(480, 360, '버전이 다르면 구조가 다른 게 당연하다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      tx(480, 388, '(예시 값)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); return; }
    if (k === 1) { // 예시: 요청 40건 중 느린 4건, tail-based는 느린 것을 모두 남긴다
      const slow = (i) => i % 10 === 7;
      zone(60, 100, 380, 230, '실제 요청 (예시 40건)', { fill: SOFT }); zone(520, 100, 380, 230, '저장된 trace (tail-based)', { fill: SOFT });
      for (let i = 0; i < 40; i++) { const x = 100 + (i % 10) * 32, y = 160 + Math.floor(i / 10) * 40, s = clamp(E(u, 0.2, 1.0) * 40 - i);
        el('circle', { cx: x, cy: y, r: 9 * s, fill: slow(i) ? BAD : INFO }); }
      const kept = [7, 17, 27, 37, 0, 20]; kept.forEach((i, j) => { const x = 600 + (j % 3) * 60, y = 180 + Math.floor(j / 3) * 60, s = pop(u, 1.2 + j * 0.12);
        el('circle', { cx: x, cy: y, r: 11 * s, fill: slow(i) ? BAD : INFO }); });
      tx(480, 370, '느린 것만 더 잡히면 "느린 게 흔하다"는 착시', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      tx(480, 396, 'sampler.type을 먼저 확인한다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); return; }
    if (k === 2) { [['추가된 span 1개', 'cache.retry (miss)', '없애는 처방: 캐시 미스 원인 제거', GOOD], ['느려진 span 3개', 'GET /product · product-api.load · db.query', '빠르게 하는 처방: 쿼리·인덱스 개선', WARN]].forEach(([a, b, d, col], i) => {
        const x = 250 + i * 460, s = pop(u, 0.2 + i * 0.5); card(x, 220, 400, 210, { rx: 14, stroke: col, sw: 2.5, s });
        tx(x, 150, a, { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: col, opacity: fade(u, 0.3 + i * 0.5) });
        mono(x, 205, b, { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 0.5 + i * 0.5) });
        tx(x, 270, d, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.8 + i * 0.5) }); });
      tx(480, 380, '추가와 지연은 따로 센다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); return; }
    if (k === 3) { const m = E(u, 1.3, 2.0);
      [['GET /product/8f2a-…', 'GET /product/:id'], ['GET /product/(다른 id)', 'GET /product/:id']].forEach(([bad, good], i) => {
        const y = 150 + i * 120, nm = (s) => (m > 0.5 ? good : s), col = m > 0.5 ? GOOD : BAD;
        card(230, y, 300, 44, { rx: 10, stroke: i ? BAD : INFO, sw: 2 }); mono(230, y + 5, i ? nm(bad) : nm(bad), { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
        tx(110, y - 32, i ? 'candidate' : 'baseline', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
        if (i === 0) { const y2 = y + 120; el('line', { x1: 390, y1: y, x2: 560, y2: y, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': m > 0.5 ? null : '6 6' });
          el('line', { x1: 390, y1: y2, x2: 560, y2: y, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': m > 0.5 ? null : '6 6' });
          card(720, y + 60, 280, 60, { rx: 12, text: m > 0.5 ? '짝이 맞는다' : '짝이 안 맞는다', fs: 16, stroke: col, color: col }); } });
      tx(480, 395, 'op 이름은 라우트 템플릿으로 고정한다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); return; }
    // k === 4: 마지막 hex 검사 후 통과
    mono(480, 150, "grep -E '[0-9a-f]{8}'", { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.2) });
    ['GET /product', 'auth.verify', 'product-api.load', 'db.query orders', 'cache.retry (miss)'].forEach((n, i) => { const x = 120 + i * 180, s = pop(u, 0.5 + i * 0.12);
      card(x, 220, 165, 36, { rx: 18, text: n, fs: 13.5, mono: true, stroke: GOOD, s }); });
    tx(480, 280, 'id가 박힌 이름 없음', { 'font-size': 15, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
    banner(480, 360, '네 관문을 통과한 뒤에야 "원인은 X"', pop(u, 1.9)); }

  const quiz = [
    { q: '느린 trace 하나만 열어 볼 때보다 정상 trace와 겹쳐 볼 때 새로 알 수 있는 것은 무엇인가?',
      o: ['어느 span이 정상 대비 얼마나 늘었는지', '요청이 느렸다는 사실', 'trace의 총 span 개수'], a: 0,
      why: '하나만 보면 1200ms가 느리다는 것까지다. 같은 1200ms 스케일 위에 200ms 기준을 놓아야 어디가 부풀었는지 보인다.' },
    { q: '기준(baseline) trace를 고를 때 minDuration=150ms, maxDuration=250ms를 거는 이유는?',
      o: ['느린 trace만 남기려고', 'p50 근처의 보통 trace를 고르고 우연히 빠른 outlier를 빼려고', 'API 응답 크기를 줄이려고'], a: 1,
      why: '캐시가 데워진 초고속 trace를 기준으로 삼으면 모든 것이 느려 보인다. 같은 service·operation·버전·시간대도 맞춘다.' },
    { q: 'Jaeger 비교 화면에서 진한 초록 노드에 "+1 · 100%" 가 붙었다. 무슨 뜻인가?',
      o: ['A에만 있던 경로가 B에서 사라졌다', '두 trace에서 그 span이 똑같이 1번 나왔다', 'B에만 있는 경로가 하나 생겼다'], a: 2,
      why: 'B(candidate)에만 있는 경로는 진한 초록, A에만 있으면 빨강이다. 여기서는 cache.retry (miss)가 새로 붙었다.' },
    { q: 'product-api.load가 +960ms로 가장 크게 늘었는데도 병목이 아닌 이유는?',
      o: ['self time이 기준 90ms, 느린 쪽도 90ms로 그대로라서', 'auth.verify보다 짧아서', '구조 비교에서 초록이 아니라서'], a: 0,
      why: '1110 − 440 − 580 = 90ms다. 늘어난 시간은 자식 db.query(+380)와 cache.retry(+580)가 썼다.' },
    { q: 'operationName에 "GET /product/8f2a-…" 처럼 id가 들어가면 비교에서 생기는 문제는?',
      o: ['duration 단위가 바뀐다', '같은 작업이 trace마다 다른 이름이 되어 짝이 맞지 않는다', '샘플링이 꺼진다'], a: 1,
      why: '비교는 이름으로 짝을 짓는다. "GET /product/:id" 같은 라우트 템플릿으로 고정해야 매칭된다.' },
  ];

  const summary = [
    '느린 trace 하나로는 어디가 늘었는지 모르니 정상 trace와 같은 스케일에 겹친다.',
    '기준은 같은 조건의 150~250ms trace 한 건으로 고르고 빠른 outlier는 뺀다.',
    '구조부터 보면 느린 쪽에만 cache.retry 580ms가 새로 붙어 있었다.',
    'product-api.load의 self time은 90ms 그대로라 늘어난 1000ms는 db 조회와 캐시 재시도 몫이다.',
  ];
  const review = [
    { q: '배포 뒤 p95가 올라 전후 trace를 비교했더니 span이 여러 개 새로 생기고 사라졌다. 먼저 확인할 것은?',
      o: ['두 trace의 deploy.version과 operation이 비교 조건에 맞는지', '가장 많이 늘어난 span의 SQL', '샘플러를 끄고 다시 수집하기'], a: 0,
      why: '버전이나 endpoint가 다르면 구조 차이는 당연하다. 조건이 맞을 때만 추가된 span이 원인 후보가 된다.' },
    { q: '비교 결과 부모 span이 +960ms, 자식 둘이 +380ms·+580ms 늘었다. 어디부터 손대야 하나?',
      o: ['가장 큰 부모 span의 코드', 'self time이 늘어난 자식 db 조회와 캐시 재시도', '변화가 없는 auth.verify'], a: 1,
      why: '부모의 Δ에는 자식 시간이 들어 있다. self time으로 나누면 부모는 0, 자식 둘이 960ms를 차지한다.' },
    { q: 'tail-based 샘플링 환경에서 느린 trace가 많이 보여 "요즘 느린 요청이 흔하다"고 보고하려 한다. 먼저 의심할 것은?',
      o: ['operationName 카디널리티', 'duration 단위 환산', '느린 요청만 더 많이 저장되는 샘플링 편향'], a: 2,
      why: 'tail-based는 느린 요청을 골라 남길 수 있어 저장된 분포가 실제와 다르다. 빈도 해석은 sampler.type을 본 뒤에 한다.' },
  ];

  R.page({ title: 'Trace Comparison', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
