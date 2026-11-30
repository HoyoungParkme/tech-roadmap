/* II-2-2 Jaeger UI 구조 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, cross, check, clock } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG, HL } = C;

  // 위쪽 메뉴 막대 (실제 UI 의 탭 이름)
  function nav(on) { el('rect', { x: 10, y: 8, width: 940, height: 38, rx: 8, fill: INK });
    tx(28, 33, 'JAEGER UI', { 'font-size': 15, 'font-weight': 800, fill: PANEL });
    [['Search', 150], ['Compare', 240], ['System Architecture', 345]].forEach(([s, x]) => {
      tx(x, 33, s, { 'font-size': 14.5, 'font-weight': s === on ? 800 : 500, fill: s === on ? PANEL : OFF });
      if (s === on) el('rect', { x: x - 4, y: 40, width: tw(s, 14.5) + 8, height: 4, rx: 2, fill: ACC }); }); }
  // 입력칸: 이름 위, 칸 아래. v 는 보이는 값(타이핑), a 는 칸이 채워진 정도
  function field(x, y, w, name, v, o) { o = o || {};
    tx(x, y, name, { 'font-size': 13.5, 'font-weight': 700, fill: MUT });
    el('rect', { x, y: y + 6, width: w, height: 30, rx: 5, fill: PANEL, stroke: o.on ? ACC : GRID, 'stroke-width': o.on ? 2.2 : 1.5 });
    if (v) mono(x + 8, y + 26, v, { 'font-size': 13.5, 'font-weight': 700, fill: o.col || INK });
    if (o.n) { el('circle', { cx: x + w + 16, cy: y + 21, r: 12, fill: ACC, opacity: o.nop ?? 1 }); tx(x + w + 16, y + 26, String(o.n), { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: PANEL, opacity: o.nop ?? 1 }); } }
  const typed = (s, u, a, b) => s.slice(0, Math.round(s.length * clamp((u - a) / (b - a))));

  // ---------- 1. Search 폼 ----------
  function s1(t, c) { const { k, u } = c;
    nav('Search');
    el('rect', { x: 14, y: 56, width: 338, height: 360, rx: 10, fill: SOFT });
    const V = { svc: 'api-gateway', op: 'POST /checkout', tags: 'error=true http.status_code=500', min: '500ms', lb: k === 4 ? 'Last 24 Hours' : 'Last Hour', lim: '20' };
    const sh = (key, at, kk) => (k > kk ? V[key] : k === kk ? typed(V[key], u, at, at + 0.8) : '');
    field(30, 76, 300, 'Service', sh('svc', 0.2, 0), { on: k === 0, n: k === 3 ? 1 : 0, nop: pop(u, 0.3) });
    field(30, 126, 300, 'Operation', sh('op', 0.2, 1), { on: k === 1 });
    field(30, 176, 300, 'Tags', sh('tags', 0.9, 1), { on: k === 1, n: k === 3 ? 2 : 0, nop: pop(u, 0.8) });
    field(30, 226, 300, 'Lookback', k >= 2 ? (k === 4 ? typed('Last 24 Hours', u, 0.2, 0.9) || 'Last Hour' : V.lb) : '', { on: k === 2 || k === 4, col: k === 4 ? BAD : INK });
    field(30, 276, 140, 'Max Duration', '', {}); field(190, 276, 140, 'Min Duration', sh('min', 0.2, 2), { on: k === 2, n: k === 3 ? 3 : 0, nop: pop(u, 1.3) });
    field(30, 326, 140, 'Limit Results', k >= 2 ? '20' : '', { on: k === 2 });
    el('rect', { x: 30, y: 376, width: 300, height: 30, rx: 6, fill: ACC }); tx(180, 396, 'Find Traces', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: PANEL });
    if (k <= 2) { // 오른쪽: 만들어지는 요청
      el('rect', { x: 380, y: 70, width: 560, height: 300, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
      mono(398, 100, 'GET /api/traces', { 'font-size': 15, 'font-weight': 800, fill: ACC });
      const L = [['service=api-gateway', 0, 0.6], ['operation=POST /checkout', 1, 0.6], ['tags={"error":"true","http.status_code":"500"}', 1, 1.4],
        ['minDuration=500ms', 2, 0.6], ['start = (지금 − 3600초) × 1000000', 2, 1.2], ['limit=20', 2, 1.8]];
      L.forEach(([s, kk, at], i) => { if (k < kk) return; mono(410, 136 + i * 36, (i ? '&' : '?') + s, { 'font-size': 14, 'font-weight': 700, fill: i === 4 ? WARN : INK, opacity: k === kk ? fade(u, at) : 1 }); });
      if (k === 0) tx(660, 350, 'service가 없으면 오류: 필수 인자', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.4) });
      if (k === 2) tx(660, 350, 'Lookback은 start(마이크로초)로 바뀌어 간다', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.0) }); }
    if (k === 3) { // 거르는 순서: 깔때기
      [['service', 520, 0.3], ['낮은 카디널리티 tag', 400, 0.8], ['minDuration', 280, 1.3]].forEach(([s, w, a], i) => { const y = 100 + i * 80, sc = pop(u, a);
        const g = R.G(660, y, sc); el('path', { d: `M${-w / 2},-28 H${w / 2} L${w / 2 - 50},28 H${-w / 2 + 50} Z`, fill: ACCBG, stroke: ACC, 'stroke-width': 2 }, g);
        tx(0, 6, `${i + 1}. ${s}`, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: ACC }, g); });
      tx(660, 360, '앞에서 많이 거를수록 뒤가 빨라진다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) }); }
    if (k === 4) { // 시간창 길이 비교
      tx(400, 110, '조회 창', { 'font-size': 15, 'font-weight': 800 });
      mono(400, 160, '1h', { 'font-size': 15, 'font-weight': 800, fill: GOOD }); el('rect', { x: 450, y: 145, width: 440 / 24, height: 22, rx: 3, fill: GOOD });
      mono(400, 220, '24h', { 'font-size': 15, 'font-weight': 800, fill: BAD }); el('rect', { x: 450, y: 205, width: 440 * E(u, 0.6, 1.8), height: 22, rx: 3, fill: BAD });
      tx(660, 290, '창이 24배 → storage가 뒤지는 양도 는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.9) }); } }

  // ---------- 2. 결과 목록과 산점도 ----------
  const TR = [{ id: 'a1b2c3d4', ms: 1840, spans: 44, err: true, px: 0.68 }, { id: 'f0e1d2c3', ms: 210, spans: 39, err: false, px: 0.32 }];
  function s2(t, c) { const { k, u } = c;
    nav('Search');
    const ax = R.axes(110, 74, 780, 120, { x: [0, 1], y: [0, 2000], yt: [0, 1000, 2000], grid: true, yl: 'duration (ms)' });
    tx(890, 214, '시작 시각 →', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    TR.forEach((r, i) => { const shown = i === 0 ? true : k >= 2; if (!shown) return; const a = (i === 0 && k === 0) || (i === 1 && k === 2) ? pop(u, 0.5) : 1;
      const rr = 4 + r.spans / 5, cx = ax.X(r.px), cy = ax.Y(r.ms);
      el('circle', { cx, cy, r: rr * a, fill: r.err ? BAD : INFO, opacity: 0.75 });
      if (k === 3 && i === 0) el('circle', { cx, cy, r: rr + 8 + 4 * Math.sin(t * 6), fill: 'none', stroke: INK, 'stroke-width': 2.5 }); });
    // 목록 행
    TR.forEach((r, i) => { if (i === 1 && k < 2) return; const y = 250 + i * 76, a = (i === 0 && k === 0) || (i === 1 && k === 2) ? fade(u, 0.2, 0.6) : 1, sel = k === 3 && i === 0;
      el('rect', { x: 30, y, width: 900, height: 64, rx: 8, fill: sel ? ACCBG : PANEL, stroke: sel ? ACC : GRID, 'stroke-width': sel ? 2.5 : 1.5, opacity: a });
      tx(46, y + 26, 'api-gateway: POST /checkout', { 'font-size': 15, 'font-weight': 800, opacity: a });
      mono(46, y + 50, r.id + '…', { 'font-size': 13.5, fill: MUT, opacity: a });
      mono(330, y + 50, `${r.spans} Spans`, { 'font-size': 14, 'font-weight': 700, opacity: a });
      if (k >= 1) { const bw = 300 * r.ms / 1840 * ((i === 0 && k === 1) || (i === 1 && k === 2) ? E(u, 0.4, 1.4) : 1);
        el('rect', { x: 470, y: y + 18, width: Math.max(3, bw), height: 16, rx: 3, fill: r.err ? BAD : INFO, opacity: a * 0.8 });
        mono(920, y + 32, `${r.ms}ms`, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: r.err ? BAD : INK, opacity: a }); }
      if (k >= 1 && r.err) pill(500, y + 50, '에러', BAD, i === 0 && k === 1 ? pop(u, 1.2) : 1, { fs: 13.5 }); });
    if (k === 2) tx(480, 410, '같은 POST /checkout 인데 1840ms와 210ms', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
    if (k === 3) tx(480, 410, '위로 튄 점, 에러 있는 행부터 연다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.0) });
    if (k === 0) tx(480, 340, '행 하나 = trace 하나 · 점 크기 = span 수', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) }); }

  // ---------- 3. 폭포수 ----------
  // 시작 위치는 예시, 길이는 페이지 값 (1840 / 820 / 640ms)
  const SP = [{ name: 'api-gateway POST /checkout', d: 0, s: 0, ms: 1840 }, { name: 'payment payment.charge', d: 1, s: 900, ms: 820, err: true }, { name: 'payment pg.authorize', d: 2, s: 1000, ms: 640 }];
  function s3(t, c) { const { k, u } = c;
    nav('Search');
    el('rect', { x: 20, y: 56, width: 920, height: 34, rx: 6, fill: SOFT, stroke: k === 1 ? ACC : GRID, 'stroke-width': k === 1 ? 2.2 : 1.2 });
    const url = '/trace/a1b2c3d4e5f60718' + (k === 2 ? typed('?uiFind=payment.charge', u, 0.2, 1.0) : k > 2 ? '' : '');
    mono(34, 78, url, { 'font-size': 14.5, 'font-weight': 700, fill: k === 1 || k === 2 ? ACC : INK });
    const n = k === 0 ? Math.round(lerp(0, 44, E(u, 0.2, 1.6))) : 44;
    tx(40, 120, 'api-gateway: POST /checkout', { 'font-size': 15, 'font-weight': 800 }); mono(560, 120, `1840ms · ${n} spans`, { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    const X = (ms) => 340 + 520 * ms / 1840;
    [0, 460, 920, 1380, 1840].forEach((v) => mono(X(v), 146, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    SP.forEach((s, i) => { const y = 168 + i * 44, a = k === 0 ? fade(u, 0.4 + i * 0.4) : 1, hi = k === 2 && i === 1 && u > 1.0;
      if (hi) el('rect', { x: 24, y: y - 6, width: 912, height: 36, rx: 6, fill: HL, opacity: 0.9 });
      tx(36 + s.d * 22, y + 17, s.name, { 'font-size': 14, 'font-weight': 700, fill: s.err && k >= 3 ? BAD : INK, opacity: a });
      if (s.d) el('path', { d: `M${36 + (s.d - 1) * 22 + 6},${y - 14} V${y + 12} H${36 + s.d * 22 - 4}`, fill: 'none', stroke: GRID, 'stroke-width': 1.5, opacity: a });
      const split = k === 4 && i === 1;
      el('rect', { x: X(s.s), y, width: 520 * s.ms / 1840 * (k === 0 ? E(u, 0.5 + i * 0.4, 1.2 + i * 0.4) : 1), height: 24, rx: 4, fill: s.err && k >= 3 ? BAD : INFO, opacity: (split ? 0.35 : 0.85) * a });
      mono(X(s.s + s.ms) + 8, y + 18, s.ms + 'ms', { 'font-size': 14, 'font-weight': 800, opacity: a }); });
    tx(40, 312, '… 나머지 41 spans', { 'font-size': 14, fill: MUT, opacity: k === 0 ? fade(u, 1.8) : 1 });
    sub(X(1840) - 60, 312, '막대 시작 위치는 예시', 1);
    if (k === 1) { const s = pop(u, 0.8); card(760, 360, 300, 60, { rx: 10, stroke: ACC, sw: 2, s }); tx(760, 356, '주소만 보내면', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: s }); tx(760, 378, '같은 폭포수가 열린다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: s });
      R.person(470, 360, null, { s: pop(u, 0.4) * 0.8 }); R.person(560, 360, null, { s: pop(u, 1.2) * 0.8 }); grow(492, 352, 538, 352, E(u, 0.6, 1.2), ACC); }
    if (k === 2) tx(480, 372, '열자마자 그 span이 강조된다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
    if (k === 3) { const a = pop(u, 0.4); el('rect', { x: 120, y: 330, width: 720, height: 80, rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: a });
      ['Tags', 'Logs', 'Process'].forEach((s, i) => pill(200 + i * 110, 352, s, i === 0 ? ACC : MUT, pop(u, 0.7 + i * 0.2), { fs: 13.5 }));
      mono(150, 394, 'http.url · db.statement …', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.4) });
      tx(830, 394, '빨강 = error 태그 (예시)', { 'text-anchor': 'end', 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.6) }); }
    if (k === 4) { const y = 168 + 44, sx = X(1000), a = E(u, 0.4, 1.4);
      el('rect', { x: sx, y: y + 4, width: 520 * 640 / 1840 * a, height: 16, rx: 3, fill: INFO });
      el('rect', { x: X(900), y: y + 4, width: (sx - X(900)) * a, height: 16, rx: 3, fill: WARN });
      el('rect', { x: X(1640), y: y + 4, width: (X(1720) - X(1640)) * a, height: 16, rx: 3, fill: WARN });
      tx(480, 360, '820ms 중 640ms는 자식 pg.authorize', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.2) });
      mono(480, 388, '자기 시간 = 820 − 640 = 180ms', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.8) }); } }

  // ---------- 4. System Architecture ----------
  const NODE = { gw: [170, 230, 'api-gateway'], cart: [520, 110, 'cart'], pay: [520, 300, 'payment'], led: [820, 300, 'ledger'] };
  const EDGE = [['gw', 'cart', 5120], ['gw', 'pay', 4980], ['pay', 'led', 4975]];
  function graph(u, o) { o = o || {}; const at = o.at ?? 0;
    EDGE.forEach(([a, b, n], i) => { const [x1, y1] = NODE[a], [x2, y2] = NODE[b], g = o.grow ? E(u, at + i * 0.35, at + 0.6 + i * 0.35) : 1, hot = o.hot && (a === 'pay' || b === 'pay');
      el('line', { x1, y1, x2: lerp(x1, x2, g), y2: lerp(y1, y2, g), stroke: hot ? BAD : ACC, 'stroke-width': n / 700, opacity: 0.75 * (o.op ?? 1) });
      if (g > 0.95) mono((x1 + x2) / 2, (y1 + y2) / 2 - 14, n.toLocaleString('en-US'), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: hot ? BAD : ACC, opacity: o.op ?? 1 }); });
    Object.values(NODE).forEach(([x, y, n]) => card(x, y, tw(n, 15) + 34, 44, { rx: 22, text: n, fs: 15, mono: true, fw: 800, stroke: INK, op: o.op ?? 1 })); }
  function s4(t, c) { const { k, u } = c;
    nav('System Architecture');
    if (k === 0) { pill(480, 90, 'GET /api/dependencies?endTs=1699999999999&lookback=86400000', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
      el('line', { x1: 120, y1: 200, x2: 840, y2: 200, stroke: MUT, 'stroke-width': 2 });
      el('rect', { x: 840 - 720 * E(u, 0.6, 1.6), y: 186, width: 720 * E(u, 0.6, 1.6), height: 28, rx: 4, fill: ACC, opacity: 0.3 });
      mono(840, 236, 'endTs (ms)', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700 });
      mono(480, 236, '← lookback 86400000ms = 24h', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.2) });
      tx(480, 320, '이 구간의 trace를 모아 서비스 간 호출을 센다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      return; }
    if (k === 3) { // storage 마다 다르다
      zone(20, 60, 450, 350, 'memory (all-in-one)', { fill: SOFT, color: INK }); zone(490, 60, 450, 350, 'Cassandra · Elasticsearch', { fill: SOFT, color: INK });
      const sc = 0.45; const g1 = R.G(30, 90, sc); const g2 = R.G(500, 90, sc);
      [[g1, 1], [g2, E(u, 1.4, 2.2)]].forEach(([g, op], j) => { EDGE.forEach(([a, b]) => { const [x1, y1] = NODE[a], [x2, y2] = NODE[b]; el('line', { x1, y1, x2, y2, stroke: ACC, 'stroke-width': 5, opacity: op }, g); });
        Object.values(NODE).forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 18, fill: PANEL, stroke: INK, 'stroke-width': 3, opacity: j === 0 ? 1 : 0.4 + 0.6 * op }, g)); });
      tx(245, 300, '들고 있는 trace로 바로 계산', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.4) });
      tx(715, 300, u < 1.4 ? '잡이 없으면 빈 화면' : 'spark-dependencies 잡이 채운다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: u < 1.4 ? BAD : GOOD, opacity: fade(u, 0.6) });
      pill(715, 350, 'spark-dependencies', INFO, pop(u, 1.0), { mono: true, fs: 13.5 });
      return; }
    graph(u, { grow: k === 1, at: 0.2, hot: k === 2 });
    if (k === 1) tx(480, 400, 'parent → child 쌍과 callCount가 그대로 선이 된다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
    if (k === 2) { for (let i = 0; i < 2; i++) dot([NODE.gw.slice(0, 2), NODE.pay.slice(0, 2), NODE.led.slice(0, 2)], (t * 0.4 + i / 2) % 1, BAD, 7);
      tx(480, 400, '굵은 선 = 호출이 많은 길 = 장애가 번질 후보', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0) }); } }

  // ---------- 5. Compare 와 링크 ----------
  function mini(x, y, n, col, o) { o = o || {}; for (let i = 0; i < n; i++) el('rect', { x: x + (i % 3) * 10, y: y + i * 5.4, width: 110 - (i % 3) * 10 - (o.short ? 50 : 0) * (i % 2), height: 4, rx: 1.5, fill: o.extra && i >= n - o.extra ? WARN : col, opacity: o.op ?? 1 }); }
  function s5(t, c) { const { k, u } = c;
    nav(k === 0 ? 'Compare' : 'Search');
    if (k === 0) { pill(480, 76, '/trace/f0e1d2c3b4a59687...a1b2c3d4e5f60718', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
      [[150, 'f0e1d2c3 · 기준', '210ms · 39 spans', 39, INFO], [570, 'a1b2c3d4 · 비교', '1840ms · 44 spans', 44, BAD]].forEach(([x, a, b, n, col], i) => { const op = fade(u, 0.4 + i * 0.4);
        tx(x, 122, a, { 'font-size': 15, 'font-weight': 800, opacity: op, class: 'mono' }); tx(x, 144, b, { 'font-size': 14, fill: MUT, opacity: op });
        mini(x, 160, n, col, { op, extra: i === 1 ? 5 : 0 }); });
      pill(820, 340, '+5 spans', WARN, pop(u, 1.6), { mono: true, fs: 14 });
      tx(820, 376, '44 − 39', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, class: 'mono', opacity: fade(u, 1.8) });
      return; }
    if (k === 1) { const url = '/search?service=api-gateway&operation=POST%20%2Fcheckout&tags=%7B%22error%22%3A%22true%22%7D&minDuration=500ms&lookback=1h';
      el('rect', { x: 20, y: 60, width: 920, height: 64, rx: 6, fill: SOFT, stroke: ACC, 'stroke-width': 2 });
      mono(34, 86, typed(url.slice(0, 58), u, 0.2, 1.0), { 'font-size': 13.5, 'font-weight': 700, fill: ACC });
      mono(34, 110, typed(url.slice(58), u, 1.0, 1.6), { 'font-size': 13.5, 'font-weight': 700, fill: ACC });
      [['service', 'api-gateway'], ['operation', 'POST /checkout'], ['tags', 'error=true'], ['minDuration', '500ms'], ['lookback', '1h']].forEach(([a, b], i) => { const y = 170 + i * 44, op = fade(u, 1.4 + i * 0.15);
        mono(260, y, a, { 'font-size': 15, 'font-weight': 700, fill: MUT, 'text-anchor': 'end', opacity: op }); grow(276, y - 5, 340, y - 5, op, MUT); mono(350, y, b, { 'font-size': 15, 'font-weight': 800, opacity: op }); });
      tx(720, 260, '조건이 주소에 다 들어 있다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      return; }
    if (k === 2) { // 리포트: 링크 vs 스크린샷
      [[250, '딥링크', true], [710, '스크린샷만', false]].forEach(([x, name, ok], i) => { const s = pop(u, 0.3 + i * 0.5);
        card(x, 210, 360, 230, { rx: 12, stroke: ok ? GOOD : BAD, sw: 2.5, s });
        tx(x, 126, name, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: ok ? GOOD : BAD, opacity: s });
        mini(x - 140, 150, 12, ok ? INFO : OFF, { op: s });
        if (ok) { mono(x - 160, 290, '/trace/a1b2c3d4e5f60718', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.8) }); tx(x - 160, 312, 'span을 펼쳐 Tags·Logs까지 본다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.0) }); check(x + 140, 150, 14, pop(u, 1.4)); }
        else { tx(x - 160, 300, '펼쳐 볼 수 없는 그림 한 장', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.3) }); cross(x + 140, 150, 14, pop(u, 1.6)); } });
      tx(480, 380, '인시던트 리포트에는 링크를 붙인다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      return; }
    // k === 3: 보존 기간
    const x0 = 100, x1 = 860;
    el('line', { x1: x0, y1: 200, x2: x1, y2: 200, stroke: MUT, 'stroke-width': 2.5 });
    el('rect', { x: 480, y: 180, width: (x1 - 480) * E(u, 0.2, 1.0), height: 40, rx: 6, fill: GOODBG, stroke: GOOD, 'stroke-width': 2 });
    tx(670, 170, '보존 기간 (retention)', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: GOOD, opacity: fade(u, 0.6) });
    mono(x1, 246, '지금', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT });
    [[700, true], [260, false]].forEach(([x, ok], i) => { const a = pop(u, 0.9 + i * 0.5); el('circle', { cx: x, cy: 200, r: 9 * a, fill: ok ? GOOD : BAD });
      mono(x, 288, ok ? '/trace/… → 열린다' : '/trace/… → 404', { 'font-size': 14.5, 'font-weight': 800, 'text-anchor': 'middle', fill: ok ? GOOD : BAD, opacity: fade(u, 1.0 + i * 0.5) }); });
    tx(480, 370, '중요한 trace는 기간 안에 따로 보관한다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); }

  // ---------- 문제 ----------
  const quiz = [
    { q: 'UI의 Lookback "Last Hour" 는 /api/traces에 어떤 모양으로 전달되는가?',
      o: ['lookback=1h 인자 그대로', 'start(지금에서 1시간 전, 마이크로초)로 바뀌어', 'limit=60으로 바뀌어'], a: 1,
      why: 'v1 query의 /api/traces는 lookback 인자를 받지 않는다. UI가 시간창을 start/end 마이크로초로 바꿔 보낸다.' },
    { q: '결과 산점도에서 위쪽에 크게 찍힌 점은 무엇을 뜻하는가?',
      o: ['duration이 길고 span이 많은 trace', '가장 최근에 시작한 trace', '에러가 없는 trace'], a: 0,
      why: '세로가 duration, 점 크기가 span 수다. 1840ms·44 spans인 a1b2c3d4가 위로 튄 점이다.' },
    { q: 'payment.charge 820ms 가운데 자식 pg.authorize가 640ms다. payment.charge 자신이 쓴 시간은 얼마인가?',
      o: ['820ms', '640ms', '180ms'], a: 2,
      why: '부모 막대에는 자식 시간이 들어 있다. 820 − 640 = 180ms만 payment.charge 자신의 몫이다.' },
    { q: 'Cassandra를 쓰는 Jaeger에서 System Architecture 화면이 비어 있다. 이유로 맞는 것은 무엇인가?',
      o: ['spark-dependencies 같은 집계 잡을 돌리지 않았다', 'lookback이 24h라서', '메모리 저장소가 아니면 이 화면은 지원하지 않는다'], a: 0,
      why: '메모리 저장소는 그 자리에서 계산하지만 Cassandra·ES는 외부 집계 잡이 링크를 써 넣어야 그래프가 생긴다.' },
    { q: '정상 210ms와 느린 1840ms trace를 나란히 보는 주소는 무엇인가?',
      o: ['/search?traceID=…', '/trace/f0e1d2c3b4a59687...a1b2c3d4e5f60718', '/api/dependencies?…'], a: 1,
      why: '두 traceID를 ... 로 이으면 Compare 화면이 열린다. 앞이 기준, 뒤가 비교 대상이고 span은 39개와 44개다.' },
  ];

  const summary = [
    'Search 폼의 Service는 필수이고 Lookback은 API로 갈 때 start/end로 바뀐다.',
    '산점도는 세로가 duration, 점 크기가 span 수라 위로 튄 점부터 열어 본다.',
    '폭포수의 부모 막대에는 자식 시간이 들어 있어, 820ms 중 자기 몫은 180ms였다.',
    '의존성 그래프는 집계 잡이, 링크는 보존 기간이 있어야 보인다.',
  ];
  const review = [
    { q: '동료가 보낸 /trace/… 링크가 404다. 먼저 의심할 것은?',
      o: ['보존 기간이 지나 storage에서 지워졌다', 'uiFind 인자가 빠졌다', '브라우저 캐시가 오래됐다'], a: 0,
      why: '딥링크는 storage에 trace가 남아 있을 때만 열린다. 보존 기간이 지나면 같은 주소도 404가 된다.' },
    { q: '느린 요청을 찾아 원인 span을 짚기까지 순서로 맞는 것은?',
      o: ['Compare부터 열고 나중에 검색한다', 'Search로 좁혀 튄 점을 열고 자식까지 편다', 'System Architecture 화면을 캡처한다'], a: 1,
      why: '조건으로 후보를 줄이고, 긴 trace를 연 뒤 부모 막대에 속지 않게 자식까지 펼친다. 이 장의 예에서는 pg.authorize 640ms 였다.' },
    { q: 'Lookback을 24h로 바꿨더니 검색이 느려졌다. 가장 그럴듯한 설명은?',
      o: ['UI가 limit을 24배로 바꾼다', '조회 창이 24배라 storage가 뒤지는 양이 는다', 'service 조건이 사라진다'], a: 1,
      why: 'Lookback은 start로 바뀌어 시간창을 정한다. 1h에서 24h면 창이 24배라 읽는 범위도 그만큼 넓어진다.' },
  ];

  R.page({ title: 'Jaeger UI 둘러보기', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
