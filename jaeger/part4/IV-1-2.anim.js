/* IV-1-2 Dependencies 그래프 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
   호출 수 세는 규칙은 Jaeger memory store의 GetDependencies와 같게 python으로 옮겨, opentelemetry-sdk로 만든 trace 3개에 돌린 값이다.
   (부모 span과 자식 span의 서비스가 다를 때만 (parent, child)를 span 하나당 1씩 센다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, dot, zone,
    cross, check, clock, terminal, dbIcon, browser, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 서비스맵 ----------
  const N = { frontend: [100, 210], 'checkout-api': [320, 210], 'payment-api': [575, 95], 'notify-api': [575, 210], 'cart-api': [575, 325],
    'ledger-db': [840, 95], 'redis-cache': [840, 325], 'inventory-api': [320, 360] };
  const LINKS = [['frontend', 'checkout-api', 84210], ['checkout-api', 'payment-api', 41880], ['checkout-api', 'cart-api', 79950],
    ['payment-api', 'ledger-db', 41210], ['cart-api', 'redis-cache', 158400], ['checkout-api', 'notify-api', 3120]];
  const MAXC = 158400, fmt = (v) => Math.round(v).toLocaleString('en-US');
  const nw = (n) => tw(n, 14.5) + 28;
  function node(n, o) { o = o || {}; const [x, y] = N[n];
    return card(x, y, nw(n), 36, { rx: 18, text: n, fs: 14.5, mono: true, fw: 700, stroke: o.stroke || INK, color: o.color || INK, fill: o.fill, sw: o.sw || 2, s: o.s ?? 1, op: o.op, dash: o.dash }); }
  // 노드 상자 가장자리에서 가장자리로 (lat: 옆으로 비킴)
  function ends(a, b, lat) { const [x1, y1] = N[a], [x2, y2] = N[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const cut = (n, sx, sy) => { const hw = nw(n) / 2 + 4, hh = 22; return Math.min(hw / Math.abs(sx || 1e-6), hh / Math.abs(sy || 1e-6)); };
    const ta = cut(a, dx, dy), tb = cut(b, dx, dy), o = lat || 0;
    return [x1 + dx * ta + nx * o, y1 + dy * ta + ny * o, x2 - dx * tb + nx * o, y2 - dy * tb + ny * o]; }
  function arrow(a, b, w, col, u, o) { o = o || {}; if (u <= 0) return; const [x1, y1, x2, y2] = ends(a, b, o.lat), xe = lerp(x1, x2, u), ye = lerp(y1, y2, u);
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, hl = 10 + w * 0.6, hw = 6 + w * 0.55;
    el('line', { x1, y1, x2: xe - ux * hl * 0.8, y2: ye - uy * hl * 0.8, stroke: col || MUT, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': o.dash, opacity: o.op ?? 1 });
    el('polygon', { points: `${xe},${ye} ${xe - ux * hl - uy * hw},${ye - uy * hl + ux * hw} ${xe - ux * hl + uy * hw},${ye - uy * hl - ux * hw}`, fill: col || MUT, opacity: o.op ?? 1 });
    if (o.label && u > 0.98) { const mx = (x1 + x2) / 2 + (o.lx || 0), my = (y1 + y2) / 2 + (o.ly ?? -14);
      el('rect', { x: mx - tw(o.label, 13.5) / 2 - 5, y: my - 13, width: tw(o.label, 13.5) + 10, height: 19, rx: 5, fill: PANEL, opacity: 0.92 * (o.op ?? 1) });
      mono(mx, my + 1, o.label, { 'font-size': 13.5, 'font-weight': 700, fill: o.lcol || INK, 'text-anchor': 'middle', opacity: o.op ?? 1 }); } }
  const wOf = (c) => 2 + 12 * c / MAXC;
  const LBL = { 'frontend>checkout-api': { ly: -14 }, 'checkout-api>payment-api': { lx: -18, ly: -10 }, 'checkout-api>cart-api': { lx: -18, ly: 22 },
    'payment-api>ledger-db': { ly: -14 }, 'cart-api>redis-cache': { ly: -16 }, 'checkout-api>notify-api': { ly: -12 } };
  function graph(links, o) { o = o || {};
    links.forEach(([a, b, cnt], i) => { const st = (o.edge && o.edge(a, b, i)) || {};
      arrow(a, b, st.w ?? (o.thin ? 2.5 : wOf(cnt)), st.col || MUT, st.u ?? 1, { label: o.labels === false || st.nolabel ? null : fmt(cnt), op: st.op, dash: st.dash, lcol: st.lcol, ...LBL[a + '>' + b] }); });
    const names = [...new Set(links.flatMap(([a, b]) => [a, b]))].concat(o.extra || []);
    names.forEach((n, i) => node(n, (o.node && o.node(n, i)) || {})); }

  // =========================================================
  // 1. 집계 — 저장된 trace의 (parent → child)를 센다
  // =========================================================
  // trace 1개 (opentelemetry-sdk로 만든 t1): [서비스, 깊이, 부모 서비스]
  const T1 = [['frontend', 0, null], ['checkout-api', 1, 'frontend'], ['checkout-api', 2, 'checkout-api'], ['cart-api', 2, 'checkout-api'],
    ['redis-cache', 3, 'cart-api'], ['redis-cache', 3, 'cart-api'], ['payment-api', 2, 'checkout-api'], ['ledger-db', 3, 'payment-api']];
  // trace 3개 합 (python 실행 결과)과 1시간 전체 (페이지 집계)
  const TALLY = [['frontend → checkout-api', 3, 84210], ['checkout-api → cart-api', 3, 79950], ['cart-api → redis-cache', 6, 158400],
    ['checkout-api → payment-api', 2, 41880], ['payment-api → ledger-db', 2, 41210]];
  function traceCard(u) {
    [[18, 18], [9, 9]].forEach(([dx, dy], i) => el('rect', { x: 26 + dx, y: 50 + dy, width: 270, height: 300, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: fade(u, 0.1 + i * 0.15) }));
    el('rect', { x: 26, y: 50, width: 270, height: 300, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: fade(u, 0.4) });
    tx(40, 74, 'trace 1 / 3 (span 8개)', { 'font-size': 13.5, 'font-weight': 700, fill: MUT, opacity: fade(u, 0.4) });
    T1.forEach(([svc, d], i) => mono(44 + d * 18, 106 + i * 31, svc, { 'font-size': 14, 'font-weight': 600, opacity: fade(u, 0.5 + i * 0.08) })); }
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { traceCard(u);
      card(620, 150, 380, 120, { rx: 12, stroke: INFO, sw: 2, s: pop(u, 1.2) });
      tx(620, 118, 'DependencyLink', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 1.4) });
      mono(620, 150, '{ parent, child, callCount }', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      mono(620, 180, '"frontend" → "checkout-api"', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.7) });
      tx(620, 280, '새로 수집하지 않는다', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      tx(620, 308, '저장된 span의 부모·자식을 다시 센다', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 1) { traceCard(3);
      tx(560, 72, '(parent, child)', { 'font-size': 14, 'font-weight': 700, fill: MUT }); tx(800, 72, 'trace 3개', { 'font-size': 14, 'font-weight': 700, fill: MUT, 'text-anchor': 'end' }); tx(930, 72, '1시간 전체', { 'font-size': 14, 'font-weight': 700, fill: MUT, 'text-anchor': 'end' });
      T1.forEach(([svc, d, par], i) => { if (!par) return; const y = 106 + i * 31;
        if (par === svc) { el('line', { x1: 40 + d * 18, y1: y - 5, x2: 150 + d * 18, y2: y - 5, stroke: BAD, 'stroke-width': 2, opacity: fade(u, 0.3) });
          mono(150 + d * 18, y, '같은 서비스', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.3) }); return; }
        const row = TALLY.findIndex(([p]) => p === `${par} → ${svc}`); dot([[200, y - 5], [540, 104 + row * 44]], seg(u, 0.2 + i * 0.1, 0.8 + i * 0.1), ACC, 6); });
      TALLY.forEach(([p, n3, all], i) => { const y = 110 + i * 44;
        mono(370, y, p, { 'font-size': 14, 'font-weight': 600, opacity: fade(u, 0.3) });
        mono(800, y, String(Math.round(n3 * E(u, 0.4, 1.4))), { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'end' });
        if (i < 2) mono(930, y, fmt(all * E(u, 1.6, 2.5)), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', opacity: fade(u, 1.6) }); });
      tx(650, 370, 'cart → redis는 trace 하나에 2번: span마다 1씩 센다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.9) }); return; }
    if (k === 2) { const rows = LINKS.slice().sort((a, b) => b[2] - a[2]);
      tx(60, 52, '1시간 동안 관찰된 호출 수 (callCount)', { 'font-size': 16, 'font-weight': 800 });
      rows.forEach(([a, b, n], i) => { const y = 80 + i * 50, g = E(u, 0.2 + i * 0.15, 1.1 + i * 0.15), top = i === 0, low = i === rows.length - 1;
        mono(350, y + 15, `${a} → ${b}`, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', fill: top ? BAD : INK });
        hbar(370, y, 440, n, MAXC, { h: 22, u: g, col: top ? BAD : low ? MUT : ACC, text: fmt(n), label: g > 0.95 }); });
      tx(480, 398, '가장 굵은 쌍 cart → redis, 가장 얇은 쌍 notify', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    if (k === 3) { const A = [180, 200], B = [780, 200], g = E(u, 1.4, 2.3);
      card(480, 70, 600, 46, { rx: 10, stroke: GRID, s: pop(u, 0.1) });
      mono(480, 75, '{ "parent": "cart-api", "child": "redis-cache", "callCount": 158400 }', { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 0.2) });
      card(A[0], A[1], 150, 40, { rx: 20, text: 'cart-api', fs: 15, mono: true, s: pop(u, 0.5) }); sub(A[0], A[1] + 44, 'parent = 호출한 쪽', fade(u, 0.7), { 'font-size': 14 });
      card(B[0], B[1], 170, 40, { rx: 20, text: 'redis-cache', fs: 15, mono: true, s: pop(u, 0.9) }); sub(B[0], B[1] + 44, 'child = 호출받은 쪽', fade(u, 1.1), { 'font-size': 14 });
      el('line', { x1: A[0] + 80, y1: A[1], x2: lerp(A[0] + 80, B[0] - 100, g), y2: B[1], stroke: BAD, 'stroke-width': 14, 'stroke-linecap': 'round' });
      if (g > 0.98) el('polygon', { points: `${B[0] - 88},${B[1]} ${B[0] - 112},${B[1] - 15} ${B[0] - 112},${B[1] + 15}`, fill: BAD });
      mono(480, 182, 'callCount 158,400 = 엣지 굵기', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      [3120, 41210, 84210, 158400].forEach((v, i) => { const x = 240 + i * 160; el('line', { x1: x, y1: 330, x2: x + 90, y2: 330, stroke: MUT, 'stroke-width': wOf(v), 'stroke-linecap': 'round', opacity: fade(u, 2.0 + i * 0.1) });
        mono(x + 45, 370, fmt(v), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.0 + i * 0.1) }); });
      return; }
    // k === 4: 없는 서비스
    graph(LINKS, { thin: false, labels: false });
    const gx = 100, gy = 95, s = pop(u, 0.4);
    card(gx, gy, 110, 36, { rx: 18, text: '?', fs: 15, stroke: MUT, color: MUT, dash: '6 5', s });
    tx(gx + 70, gy + 5, 'trace 0건 → 안 그려짐', { 'font-size': 14.5, 'font-weight': 700, fill: MUT, opacity: fade(u, 0.8) });
    banner(480, 395, '그래프 = 이 기간에 관찰된 호출', pop(u, 1.6)); }

  // =========================================================
  // 2. 그래프 읽기 — 노드 = 서비스, 엣지 = 호출, 굵기 = 호출량
  // =========================================================
  const API = ['frontend>checkout-api', 'checkout-api>cart-api', 'cart-api>redis-cache', 'checkout-api>payment-api'].map((key) => LINKS.find(([a, b]) => a + '>' + b === key));
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { terminal(90, 50, 780, 250, ['$ curl "/api/dependencies?endTs=1699999999000&lookback=3600000"', '{ "data": [',
      '  { "parent": "frontend", "child": "checkout-api", "callCount": 84210 },', '  { "parent": "checkout-api", "child": "cart-api", "callCount": 79950 },',
      '  { "parent": "cart-api", "child": "redis-cache", "callCount": 158400 },', '  { "parent": "checkout-api", "child": "payment-api", "callCount": 41880 }', '] }'],
      lerp(0.3, 7, E(u, 0.1, 1.6)), { title: 'System Architecture 탭이 부르는 API', fs: 13.5 });
      pill(320, 345, 'endTs = 창의 끝 (ms)', INFO, pop(u, 1.8), { fs: 14, mono: true }); pill(640, 345, 'lookback = 창의 길이 (ms)', INFO, pop(u, 2.1), { fs: 14, mono: true }); return; }
    const showN = (n) => k === 1 ? ['frontend', 'checkout-api', 'cart-api'].includes(n) : true;
    const links = k === 1 ? API.slice(0, 2) : API;
    const pulse = 0.5 + 0.5 * Math.sin(t * 6);
    if (k === 2) el('circle', { cx: N['redis-cache'][0], cy: N['redis-cache'][1], r: 70 + 6 * pulse, fill: BADBG, opacity: fade(u, 1.0) });
    graph(links, { labels: k >= 2, edge: (a, b, i) => ({ u: k === 1 ? E(u, 0.8 + i * 0.4, 1.4 + i * 0.4) : 1, col: a === 'cart-api' && k >= 2 ? BAD : MUT, w: k === 1 ? 3 : undefined, lcol: a === 'cart-api' ? BAD : INK }),
      node: (n, i) => ({ s: k === 1 ? pop(u, 0.2 + i * 0.25) : 1, stroke: n === 'redis-cache' && k >= 2 ? BAD : INK, color: n === 'redis-cache' && k >= 2 ? BAD : INK, sw: n === 'redis-cache' && k >= 2 ? 3 : 2 }) });
    if (k === 1) { tx(480, 395, 'parent·child에 나온 이름이 그대로 노드가 된다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 2) { pill(840, 395, '핫스팟 = redis-cache', BAD, pop(u, 1.4), { fs: 14 }); tx(60, 395, '선 굵기 ∝ callCount', { 'font-size': 14.5, 'font-weight': 700, fill: MUT, opacity: fade(u, 0.4) }); return; }
    // k 3·4: 조회 창 띠
    const y = 392, x0 = 120, x1 = 860, win = k === 3 ? 1 : lerp(1, 0.25, E(u, 0.3, 1.4)), wx = lerp(x1, x0 + 120, win);
    el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: MUT, 'stroke-width': 2 });
    el('rect', { x: k === 3 ? lerp(x1, x0 + 120, E(u, 0.3, 1.3)) : wx, y: y - 14, width: x1 - (k === 3 ? lerp(x1, x0 + 120, E(u, 0.3, 1.3)) : wx), height: 28, rx: 6, fill: INFO, opacity: 0.25 });
    mono(x1, y - 20, 'endTs', { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'end', fill: INFO });
    mono(x0 + 112, y - 20, k === 3 ? 'lookback 3600000 = 1시간' : '', { 'font-size': 13.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.2) });
    if (k === 4) { const xr = 300; el('circle', { cx: xr, cy: y, r: 6, fill: WARN }); mono(xr, y + 22, '드문 호출', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'middle' });
      arrow('checkout-api', 'notify-api', 2.5, WARN, 1, { dash: '6 5', op: 1 - E(u, 1.0, 1.8) }); node('notify-api', { stroke: WARN, color: WARN, dash: '6 5', op: 1 - E(u, 1.0, 1.8) });
      tx(770, 210, '창이 짧으면 사라진다', { 'font-size': 14.5, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); } }

  // =========================================================
  // 3. 생성 방식 — all-in-one은 즉시, 운영은 spark 배치
  // =========================================================
  function s3(t, c) { const { k, u } = c;
    if (k === 5) { tx(480, 56, '그래프가 비거나 틀리는 흔한 이유', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800 });
      [['잡 미등록', 'UI 의존성 탭이 계속 빈 화면'], ['시간대 어긋남 (UTC / KST)', '오늘 날짜 인덱스를 못 찾는다'], ['trace가 아직 없음', '링크 0건이 정상 출력']].forEach(([a, b], i) => {
        const y = 120 + i * 88, s = pop(u, 0.2 + i * 0.4); card(480, y, 560, 70, { rx: 12, stroke: i === 2 ? MUT : BAD, sw: 2, s }); (i === 2 ? check : cross)(240, y, 12, pop(u, 0.5 + i * 0.4));
        tx(272, y - 4, a, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.4) }); tx(272, y + 20, b, { 'font-size': 14, fill: MUT, opacity: fade(u, 0.3 + i * 0.4) }); });
      return; }
    // 위: all-in-one
    if (k !== 4) {
    zone(20, 30, 920, 112, 'all-in-one (개발용, 메모리 저장)', { fill: SOFT, op: k === 0 ? fade(u, 0.1) : 0.6 });
    [['collector', 130], ['memory', 330], ['query', 530]].forEach(([n, x], i) => card(x, 92, 130, 40, { rx: 10, text: n, fs: 14.5, mono: true, s: k === 0 ? pop(u, 0.2 + i * 0.2) : 1, op: k === 0 ? 1 : 0.6 }));
    [[195, 265], [395, 465]].forEach(([a, b], i) => grow(a, 92, b, 92, k === 0 ? E(u, 0.4 + i * 0.2, 0.8 + i * 0.2) : 1, MUT));
    tx(620, 98, '조회할 때 바로 계산 · 재시작하면 사라짐', { 'font-size': 14, fill: MUT, 'font-weight': 600, opacity: k === 0 ? fade(u, 0.9) : 0.6 }); }
    // 아래: 운영
    zone(20, 160, 920, 250, '운영 (Elasticsearch / Cassandra)', { fill: SOFT });
    dbIcon(110, 300, 'jaeger-span-*', { s: 0.85 });
    const sx = 420, sy = 300, run = k === 2 ? E(u, 0.2, 2.2) : k > 2 ? 1 : 0;
    card(sx, sy, 250, 120, { rx: 12, stroke: k >= 1 ? ACC : MUT, dash: k === 0 ? '6 5' : null, sw: 2 });
    tx(sx, sy - 40, 'spark-dependencies', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: k >= 1 ? ACC : MUT });
    ['scan', 'reduce', 'write'].forEach((n, i) => { const on = run > i / 3 + 0.05; card(sx - 80 + i * 80, sy + 8, 70, 32, { rx: 8, text: n, fs: 14, mono: true, fill: on ? ACC : PANEL, color: on ? PANEL : MUT, stroke: on ? ACC : GRID }); });
    if (k >= 2) { dbIcon(700, 300, null, { s: 0.85, stroke: GOOD }); mono(700, 368, 'jaeger-dependencies-YYYY-MM-DD', { 'font-size': 13.5, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: k === 2 ? fade(u, 1.8) : 1 }); }
    if (k === 2) { for (let i = 0; i < 5; i++) dot([[150, 300], [sx - 125, sy]], ((u * 0.9 + i / 5) % 1) * (u < 2.2 ? 1 : 0), INK, 5); dot([[sx + 125, sy], [655, 300]], seg(u, 1.6, 2.4), GOOD, 7); }
    // UI
    const ux = 880, uy = 250; browser(ux, uy, 100, 80, 'UI', {});
    if (k <= 1) tx(ux, uy + 10, '빈 화면', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD });
    else { const g = k === 2 ? fade(u, 2.3) : 1; [[858, 252], [884, 238], [906, 262]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 6, fill: INFO, opacity: g }));
      el('polyline', { points: '858,252 884,238 906,262', fill: 'none', stroke: INFO, 'stroke-width': 2, opacity: g }); }
    if (k === 0) { tx(sx, 230, '이 잡이 없으면 아무도 계산하지 않는다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.5) }); return; }
    if (k === 1) { pill(sx, 200, 'STORAGE=elasticsearch', ACC, pop(u, 0.3), { fs: 13.5, mono: true });
      pill(sx + 270, 200, 'ES_NODES=http://es:9200', ACC, pop(u, 0.8), { fs: 13.5, mono: true }); grow(150, 255, sx - 130, 260, E(u, 1.3, 2.0), ACC); return; }
    if (k === 3) { clock(sx + 160, 210, 22, (t % 3) / 3, WARN, null); mono(sx + 192, 216, '0 * * * *  매시 정각', { 'font-size': 14, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.4) });
      tx(sx - 200, 214, '그래프 = 마지막 실행 시점까지', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.2) }); return; }
    if (k === 4) { el('rect', { x: 30, y: 36, width: 900, height: 104, rx: 10, fill: INK, opacity: fade(u, 0.1) });
      mono(48, 70, '$ curl -s "$ES_NODES/_cat/indices/jaeger-dependencies-*?v"', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.3) });
      mono(48, 104, '… open  jaeger-dependencies-YYYY-MM-DD …', { 'font-size': 14, fill: 'var(--term)', opacity: fade(u, 1.0) });
      check(880, 300, 14, pop(u, 1.6)); tx(700, 398, '인덱스가 있으면 잡 성공', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); } }

  // =========================================================
  // 4. 분석 — 순환 의존 · 장애 전파 · 핫스팟
  // =========================================================
  const ALL = LINKS.concat([['checkout-api', 'inventory-api', 0], ['inventory-api', 'checkout-api', 0]]);
  function s4(t, c) { const { k, u } = c;
    if (k === 3) { const inb = [['redis-cache', 158400], ['checkout-api', 84210], ['cart-api', 79950], ['payment-api', 41880], ['ledger-db', 41210], ['notify-api', 3120]];
      tx(60, 52, '노드별 들어오는 호출 수 (inbound)', { 'font-size': 16, 'font-weight': 800 });
      inb.forEach(([n, v], i) => { const y = 78 + i * 50, g = E(u, 0.2 + i * 0.15, 1.1 + i * 0.15);
        mono(300, y + 15, n, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end', fill: i === 0 ? BAD : INK }); hbar(320, y, 480, v, MAXC, { h: 22, u: g, col: i === 0 ? BAD : i === 1 ? WARN : ACC, text: fmt(v), label: g > 0.95 }); });
      tx(480, 398, '1위 redis-cache, 2위 checkout-api: 캐시·큐를 넣을 1순위', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    if (k === 4) { [['순환 의존', 'checkout ↔ inventory', '우선 제거', BAD], ['영향 반경', 'redis 장애 → 4개 서비스', '인시던트 때 즉답', WARN], ['핫스팟', 'redis-cache 158,400', '부하 분산 1순위', ACC]].forEach(([a, b, d, col], i) => {
        const x = 170 + i * 310, s = pop(u, 0.2 + i * 0.4); card(x, 200, 270, 170, { rx: 14, stroke: col, sw: 2.5, s });
        tx(x, 160, a, { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: col, opacity: fade(u, 0.3 + i * 0.4) });
        mono(x, 200, b, { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 0.4 + i * 0.4) });
        tx(x, 248, d, { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6 + i * 0.4) }); }); return; }
    const down = k === 2 ? ['redis-cache', 'cart-api', 'checkout-api', 'frontend', 'inventory-api'] : [];
    const wave = [0.2, 0.7, 1.2, 1.7, 1.7], hit = (n) => k === 2 && down.includes(n) && u > wave[down.indexOf(n)];
    const cyc = k === 1, onCyc = (a, b) => (a === 'checkout-api' && b === 'inventory-api') || (a === 'inventory-api' && b === 'checkout-api');
    ALL.forEach(([a, b, n]) => { const isC = onCyc(a, b), back = k === 2 && down.includes(a) && down.includes(b) && hit(a);
      arrow(a, b, isC ? 2.5 : wOf(n), (cyc && isC) || back ? BAD : MUT, 1, { lat: isC ? (a === 'checkout-api' ? -9 : -9) : 0, op: k === 2 && !back && !isC ? 0.35 : 1 }); });
    Object.keys(N).forEach((n) => node(n, { stroke: hit(n) || (cyc && (n === 'checkout-api' || n === 'inventory-api')) ? BAD : INK, color: hit(n) ? PANEL : INK, fill: hit(n) ? BAD : undefined, sw: hit(n) ? 2.5 : 2 }));
    if (k === 0) { pill(330, 40, 'cycles ?', BAD, pop(u, 0.5), { fs: 15, mono: true }); pill(560, 40, 'blastRadius ?', WARN, pop(u, 0.9), { fs: 15, mono: true }); return; }
    if (k === 1) { const p = [N['checkout-api'], N['inventory-api'], N['checkout-api']]; dot([[p[0][0] - 9, p[0][1] + 22], [p[1][0] - 9, p[1][1] - 22], [p[1][0] + 9, p[1][1] - 22], [p[2][0] + 9, p[2][1] + 22]], seg(u, 0.2, 1.8), BAD, 7);
      tx(130, 360, '출발점으로 돌아온다', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(130, 384, '= 순환 의존', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); return; }
    cross(N['redis-cache'][0] + 82, N['redis-cache'][1] - 18, 10, pop(u, 0.2));
    tx(700, 398, `영향받는 서비스 ${[1, 2, 3, 4].filter((i) => hit(down[i])).length}개 (역방향으로 따라간다)`, { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.6) }); }

  // =========================================================
  // 5. 실무 함정 — 빈 그래프 · 노드 폭발 · 누락 엣지 · 방향
  // =========================================================
  function s5(t, c) { const { k, u } = c;
    if (k === 0 || k === 1) { browser(250, 210, 380, 260, 'System Architecture', {});
      tx(250, 220, '빈 화면', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: MUT });
      if (k === 0) { terminal(470, 80, 460, 200, ['$ curl es:9200/_cat/indices/', '    jaeger-dependencies-*?v', 'health status index …', '(dependency 인덱스 없음)'], lerp(0.3, 4, E(u, 0.3, 1.8)), { title: '1번 점검', fs: 14 });
        tx(700, 330, '관계가 없는 게 아니라 링크가 계산되지 않았다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.0) }); return; }
      const lb = E(u, 0.3, 1.3); tx(500, 100, 'lookback', { 'font-size': 15, 'font-weight': 700 });
      el('line', { x1: 500, y1: 130, x2: 910, y2: 130, stroke: GRID, 'stroke-width': 6, 'stroke-linecap': 'round' });
      el('line', { x1: 500, y1: 130, x2: lerp(520, 910, lb), y2: 130, stroke: INFO, 'stroke-width': 6, 'stroke-linecap': 'round' });
      el('circle', { cx: lerp(520, 910, lb), cy: 130, r: 10, fill: PANEL, stroke: INFO, 'stroke-width': 3 });
      mono(705, 170, lb < 0.5 ? '3600000 (1h)' : '86400000 (24h)', { 'font-size': 15, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle' });
      mono(705, 240, '{ "data": [] }', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      tx(705, 290, '24시간으로 늘려도 비면 잡이 안 돈 것', { 'font-size': 15, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); return; }
    if (k === 2 || k === 3) { const m = k === 3 ? E(u, 0.3, 1.5) : 0, cx = 560, cy = 220;
      node('frontend');
      for (let i = 0; i < 18; i++) { const col = i % 6, row = Math.floor(i / 6), x = lerp(430 + col * 88, cx, m), y = lerp(110 + row * 110, cy, m), s = k === 2 ? pop(u, 0.2 + i * 0.06) : 1 - m * 0.999;
        el('line', { x1: 160, y1: 210, x2: x - 30, y2: y, stroke: GRID, 'stroke-width': 1.2, opacity: s });
        card(x, y, 78, 28, { rx: 14, text: m > 0.1 ? '' : 'checkout…', fs: 13.5, mono: true, stroke: WARN, color: WARN, sw: 1.5, s }); }
      if (k === 2) { pill(560, 395, '/api/services | wc -l  →  수백 개', BAD, pop(u, 1.6), { fs: 14, mono: true });
        mono(560, 62, 'service.name = checkout-api-7f9c-xk2 …', { 'font-size': 14, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.2) }); return; }
      if (m > 0.95) { el('line', { x1: 160, y1: 210, x2: cx - 80, y2: cy, stroke: MUT, 'stroke-width': 4 }); card(cx, cy, 150, 40, { rx: 20, text: 'checkout-api', fs: 15, mono: true, stroke: GOOD, color: GOOD, sw: 2.5, s: pop(u, 1.5) }); }
      tx(560, 395, '계측에서 service.name을 논리명으로 고정', { 'font-size': 15, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    if (k === 4) { const x0 = 90, y0 = 80, keep = 37;
      tx(x0, 60, '하루 호출 100건 · 1% 샘플링', { 'font-size': 15, 'font-weight': 800 });
      for (let i = 0; i < 100; i++) { const x = x0 + (i % 10) * 26, y = y0 + 20 + Math.floor(i / 10) * 26, s = clamp(E(u, 0.2, 1.2) * 100 - i);
        el('circle', { cx: x, cy: y, r: 8 * s, fill: i === keep && u > 1.4 ? ACC : OFF, opacity: i === keep || u < 1.4 ? 1 : lerp(1, 0.25, E(u, 1.4, 1.9)) }); }
      mono(620, 150, '기대 저장 수 = 1건', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      mono(620, 195, '0건일 확률 0.99¹⁰⁰ = 37%', { 'font-size': 16, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      tx(620, 260, '얇은 엣지는 통째로 빠질 수 있다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      tx(620, 290, 'lookback을 늘리거나 tail-based 샘플링을 함께 쓴다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    // k === 5: 방향
    const A = [250, 200], B = [710, 200];
    card(A[0], A[1], 170, 44, { rx: 22, text: 'checkout-api', fs: 15, mono: true }); card(B[0], B[1], 150, 44, { rx: 22, text: 'cart-api', fs: 15, mono: true });
    el('line', { x1: A[0] + 90, y1: A[1] - 12, x2: B[0] - 90, y2: B[1] - 12, stroke: ACC, 'stroke-width': 3 }); el('polygon', { points: `${B[0] - 80},${B[1] - 12} ${B[0] - 94},${B[1] - 20} ${B[0] - 94},${B[1] - 4}`, fill: ACC });
    tx(480, 170, '화살표 = 호출 방향 (요청)', { 'font-size': 15, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle' });
    dot([[A[0] + 90, A[1] - 12], [B[0] - 90, B[1] - 12]], seg(u, 0.2, 1.1), ACC, 8);
    el('line', { x1: B[0] - 90, y1: B[1] + 14, x2: A[0] + 90, y2: A[1] + 14, stroke: MUT, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', opacity: fade(u, 1.2) });
    dot([[B[0] - 90, B[1] + 14], [A[0] + 90, A[1] + 14]], seg(u, 1.3, 2.2), MUT, 8);
    tx(480, 250, '응답 데이터는 반대로 흐른다', { 'font-size': 15, 'font-weight': 700, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
    banner(480, 350, '그래프는 관찰된 것, 존재하는 전부가 아니다', pop(u, 2.0)); }

  const quiz = [
    { q: 'Dependencies 그래프의 callCount는 어떻게 만들어지는가?',
      o: ['서비스가 따로 보내는 호출 통계를 모은다', '저장된 span에서 부모와 자식의 서비스가 다를 때마다 (parent, child) 쌍을 1씩 센다', '아키텍처 문서에 적힌 호출 관계를 읽는다'], a: 1,
      why: '새로 수집하지 않고 저장된 trace를 다시 센다. 그래서 cart → redis는 한 요청에 2번 불려 158,400처럼 커질 수 있다.' },
    { q: '서비스맵에서 엣지의 굵기는 무엇을 뜻하는가?',
      o: ['그 방향으로 관찰된 호출 수(callCount)', '응답 시간의 평균', '두 서비스 사이 네트워크 대역폭'], a: 0,
      why: '굵기는 callCount에 비례한다. 가장 굵은 cart-api → redis-cache(158,400)가 몰리는 redis-cache가 핫스팟이다.' },
    { q: 'Elasticsearch를 쓰는 운영 Jaeger에서 의존성 탭이 계속 비어 있다. 먼저 확인할 것은?',
      o: ['UI 브라우저 캐시', 'all-in-one을 재시작했는지', 'spark-dependencies 잡이 돌아 jaeger-dependencies 인덱스가 생겼는지'], a: 2,
      why: '메모리 저장소만 조회할 때 바로 계산한다. ES·Cassandra는 배치 잡이 링크를 계산해 별도 인덱스에 써야 그래프가 나온다.' },
    { q: 'redis-cache가 죽었을 때 영향 반경은 어떻게 구하는가?',
      o: ['redis-cache에서 엣지를 역방향으로 따라가며 호출하는 쪽을 모은다', 'redis-cache에서 화살표 방향으로 따라간다', 'callCount가 큰 엣지만 남긴다'], a: 0,
      why: '호출하는 쪽이 아프다. cart-api, checkout-api, frontend에 checkout을 되부르는 inventory-api까지 4개가 영향을 받는다.' },
    { q: '노드가 수백 개로 폭발한 서비스맵에서 가장 먼저 의심할 것은?',
      o: ['서비스가 정말 수백 개로 쪼개졌다', 'service.name에 pod-id나 uuid가 섞였다', 'lookback이 너무 길다'], a: 1,
      why: 'checkout-api-7f9c-xk2처럼 인스턴스 이름이 들어가면 같은 서비스가 여러 노드가 된다. 계측에서 논리명으로 고정한다.' },
  ];

  const summary = [
    '의존성 그래프는 저장된 span의 부모 자식 서비스 쌍을 센 파생 뷰다.',
    '엣지 굵기는 callCount이고 cart-api에서 redis-cache로 158,400회가 가장 굵다.',
    '운영 저장소는 spark-dependencies 잡이 돌아야 그래프가 생기고 안 돌면 빈 화면이다.',
    '엣지를 거꾸로 따라가면 장애 반경이 나오고, 그래프는 관찰된 호출만 보여 준다.',
  ];
  const review = [
    { q: '배포 직후 새로 붙은 호출이 서비스맵에 안 보인다. lookback은 1시간, 저장소는 Elasticsearch다. 먼저 의심할 것은?',
      o: ['새 호출이 실제로 없었다', '배치 잡이 배포 뒤에 아직 다시 돌지 않았다', 'callCount가 너무 커서 그려지지 않았다'], a: 1,
      why: '운영 그래프는 spark 잡이 계산한 결과라 실행 주기만큼 과거를 본다. 잡이 다시 돌아야 새 엣지가 나온다.' },
    { q: '1% 샘플링을 쓰는데 하루 수십 번 불리는 관리용 API 엣지가 그래프에 없다. 가장 알맞은 판단은?',
      o: ['샘플링에 잘려 관찰되지 않았을 수 있다', '그 API는 쓰이지 않으니 지워도 된다', 'service.name 카디널리티가 폭발했다'], a: 0,
      why: '그래프는 저장된 span만 센다. 하루 100건이라도 1%면 0건으로 남을 확률이 37%다.' },
    { q: 'checkout-api와 inventory-api가 서로를 부르는 것이 그래프에 보인다. 이 구조를 먼저 고쳐야 하는 이유는?',
      o: ['엣지가 두 개라 그림이 복잡해서', 'callCount가 두 배로 세어져서', '배포·롤백 순서를 꼬고 장애를 서로 키우는 순환 의존이라서'], a: 2,
      why: '화살표를 따라가 출발점으로 돌아오면 순환이다. 한쪽 장애가 다른 쪽으로 다시 돌아와 커진다.' },
  ];

  R.page({ title: 'Dependencies 그래프', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
