/* I-1-3 Context 전파 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, card, mono, sub, lbl, pill, banner, grow, fly, dot, cross, check, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const TID = '5b8aa5a2d2c872e8321cf37308d69df2', SID = '051581bf3cb55c13', BID = 'a14fe0091b7724cc90d2e51a0c8b7711';
  function typed(x, y, s, f, a) { const n = Math.round(s.length * clamp(f)); if (n > 0) mono(x, y, s.slice(0, n), a); }
  function cwOf(fs) { const pr = mono(0, -200, '0000000000', { 'font-size': fs, opacity: 0 }), m = pr.getComputedTextLength ? pr.getComputedTextLength() / 10 : 0; return m > 0 ? m : fs * 0.6; }
  function svc(cx, cy, name, o) { o = o || {}; card(cx, cy, o.w || 200, 50, { rx: 10, text: name, fs: 15, fw: 800, stroke: o.stroke || INK, fill: o.fill, s: o.s, op: o.op, color: o.color }); }
  // 봉투(요청) 모양
  function envelope(cx, cy, s, col) { const g = el('g', { transform: `translate(${cx} ${cy}) scale(${s ?? 1})` });
    el('rect', { x: -26, y: -17, width: 52, height: 34, rx: 4, fill: PANEL, stroke: col || INK, 'stroke-width': 2.5 }, g);
    el('path', { d: 'M-26,-17 L0,4 L26,-17', fill: 'none', stroke: col || INK, 'stroke-width': 2.5 }, g); }

  // 1. 헤더가 없으면 trace 가 둘로 쪼개진다
  function s1(t, c) { const { k, u } = c;
    svc(150, 70, 'service A', {}); svc(810, 70, 'service B (order)', { stroke: k >= 2 ? WARN : INK, w: 210 });
    el('line', { x1: 250, y1: 70, x2: 705, y2: 70, stroke: GRID, 'stroke-width': 2.5 });
    if (k === 0) { const f = E(u, 0.2, 1.4); if (f < 1) envelope(lerp(280, 680, f), 70, 1); }
    if (k >= 4) cross(478, 70, 12, k === 4 ? pop(u, 1.4) : 1);
    // 요청 패널
    el('rect', { x: 270, y: 112, width: 420, height: 172, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    const L = ['POST /orders HTTP/1.1', 'Host: order-service', 'Content-Type: application/json'];
    L.forEach((s, i) => typed(290, 142 + i * 26, s, k === 0 ? seg(u, 1.0 + i * 0.4, 1.6 + i * 0.4) : 1, { 'font-size': 14.5, fill: i ? INK : ACC, 'font-weight': i ? 400 : 700 }));
    if (k >= 1) { const f = k === 1 ? fade(u, 0.3) : 1;
      el('rect', { x: 284, y: 202, width: 392, height: 26, rx: 5, fill: BADBG, stroke: BAD, 'stroke-dasharray': '5 4', 'stroke-width': 1.8, opacity: f });
      mono(296, 220, 'traceparent: (없음)', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: f });
      if (k === 1) sub(480, 320, '이 한 줄의 부재가 아래 모든 결과를 만든다', fade(u, 1.2), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
    if (k >= 2) { typed(290, 262, '{ "userId": "u123", "itemId": "i2" }', k === 2 ? seg(u, 0.2, 1.0) : 1, { 'font-size': 14, fill: MUT });
      if (k === 2) { tx(810, 128, '부모 context?', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.0) });
        pill(810, 170, '새 root span · 새 trace_id', WARN, pop(u, 1.6), { fs: 14 }); } }
    // 아래: Jaeger 에 남는 trace 두 줄
    const rows = [[3, 'trace ' + TID.slice(0, 8) + '…' + TID.slice(-4), 'checkout · 142ms', ACC, 330], [4, 'trace ' + BID.slice(0, 8) + '…' + BID.slice(-4), 'create_order · 10ms', WARN, 376]];
    rows.forEach(([at, id, nm, col, y]) => { if (k < at) return; const f = k === at ? E(u, 0.2, 1.2) : 1;
      if (k === 5) mono(30, y + 5, at === 3 ? 'Trace #1' : 'Trace #2', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      el('rect', { x: 110, y: y - 13, width: (at === 3 ? 330 : 120) * f, height: 26, rx: 5, fill: col });
      mono(470, y + 5, id, { 'font-size': 14, fill: col, 'font-weight': 700, opacity: fade(f, 0.6, 0.3) });
      mono(790, y + 5, nm, { 'font-size': 14, fill: INK, opacity: fade(f, 0.7, 0.3) }); });
    if (k === 4) sub(810, 128, '같은 요청인데 전혀 다른 trace_id', fade(u, 1.0), { 'font-size': 14.5, fill: WARN, 'font-weight': 700 });
    if (k === 5) { el('rect', { x: 20, y: 302, width: 920, height: 104, rx: 10, fill: 'none', stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: fade(u, 0.3) });
      banner(480, 24, '한 요청이 trace 2개로 갈라졌다', pop(u, 1.0)); } }

  // 2. traceparent 헤더 해부
  const SEGS = [['00', 'version', '2 hex', MUT], [TID, 'trace-id', '32 hex', ACC], [SID, 'parent-id', '16 hex · A의 현재 span', WARN], ['01', 'flags', '2 hex', GOOD]];
  function s2(t, c) { const { k, u } = c, fs = 14, cw = cwOf(fs);
    el('rect', { x: 60, y: 22, width: 840, height: k >= 4 ? 172 : 146, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    ['POST http://order-service/orders HTTP/1.1', 'Host: order-service', 'Content-Type: application/json'].forEach((s, i) =>
      typed(80, 50 + i * 26, s, k === 0 ? seg(u, 0.2 + i * 0.5, 0.9 + i * 0.5) : 1, { 'font-size': fs, fill: i ? INK : ACC, 'font-weight': i ? 400 : 700 }));
    if (k === 0) sub(480, 250, '메서드·URL·기본 헤더는 앞 장면과 똑같다', fade(u, 1.8), { 'font-size': 15, fill: INK });
    if (k >= 1) { const f = k === 1 ? E(u, 0.2, 0.8) : 1;
      el('rect', { x: 70, y: 112, width: 820 * f, height: 26, rx: 5, fill: ACCBG });
      typed(80, 130, 'traceparent: ' + SEGS.map((s) => s[0]).join('-'), k === 1 ? seg(u, 0.6, 1.8) : 1, { 'font-size': fs, fill: INK, 'font-weight': 700, opacity: k === 2 ? 1 - 0.9 * E(u, 0.05, 0.35) : k === 3 ? 0.1 : 1 });
      if (k === 1) sub(480, 250, '경계를 넘는 유일한 연결고리, B가 부모를 찾을 수 있다', fade(u, 2.0), { 'font-size': 15, fill: ACC, 'font-weight': 700 }); }
    if (k >= 4) { const f = k === 4 ? E(u, 0.2, 0.8) : 1; el('rect', { x: 70, y: 140, width: 820 * f, height: 26, rx: 5, fill: INFOBG });
      typed(80, 158, 'tracestate: rojo=00f067aa0ba902b7,congo=t61rcWkgMzE', k === 4 ? seg(u, 0.5, 1.5) : 1, { 'font-size': fs, fill: INFO, 'font-weight': 700 }); }
    // 네 조각으로 쪼개기
    if (k >= 2 && k <= 3) { const gap = 22, tot = SEGS.reduce((a, s) => a + s[0].length * cw + 20, 0) + gap * 3; let x = 480 - tot / 2;
      SEGS.forEach(([s, n, len, col], i) => { const w = s.length * cw + 20, f = k === 2 ? E(u, 0.2 + i * 0.15, 1.0 + i * 0.15) : 1, y = lerp(130, 236, f), xx = lerp(80 + 13 * cw + SEGS.slice(0, i).reduce((a, q) => a + (q[0].length + 1) * cw, 0) - 10, x, f);
        card(xx + w / 2, y, w, 34, { rx: 6, text: s, fs, mono: true, stroke: col, color: col, fw: 700 });
        if (k === 2 || i === 3) { tx(x + w / 2, 278, n, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: col, opacity: k === 2 ? fade(u, 1.4 + i * 0.15) : 1 });
          tx(x + w / 2, 300, len, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: k === 2 ? fade(u, 1.5 + i * 0.15) : 1 }); }
        x += w + gap; }); }
    if (k === 3) { // flags 한 바이트
      const bits = ['0', '0', '0', '0', '0', '0', '0', '1'];
      cells(300, 320, bits, { w: 40, h: 40, gap: 4, style: (i) => (i === 7 ? { stroke: GOOD, fill: GOODBG, color: GOOD } : i === 6 ? { stroke: MUT, dash: '4 3', color: MUT } : { stroke: GRID, color: MUT }), s: 1 });
      tx(300 + 7 * 44 + 20, 384, 'sampled', { 'text-anchor': 'middle', 'font-size': 14.5, fill: GOOD, 'font-weight': 800, opacity: fade(u, 0.6) });
      tx(280, 346, '01 =', { 'text-anchor': 'end', 'font-size': 16, 'font-weight': 800, class: 'mono', fill: GOOD });
      tx(670, 334, '01이면 수집 대상, B도 따른다', { 'font-size': 14.5, fill: INK, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(670, 358, '00이면 B의 span은 기록 안 됨', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) });
      tx(670, 382, 'SDK 1.45.2 실제 inject는 …-03', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }
    if (k === 4) { // tracestate 리스트 멤버
      [['rojo', '00f067aa0ba902b7'], ['congo', 't61rcWkgMzE']].forEach(([key, v], i) => { const x = 300 + i * 340, s = pop(u, 1.4 + i * 0.3);
        card(x, 262, 300, 52, { rx: 10, stroke: INFO, s }); mono(x, 256, key, { 'font-size': 15, 'text-anchor': 'middle', fill: INFO, 'font-weight': 800, opacity: fade(u, 1.5 + i * 0.3) });
        mono(x, 276, v, { 'font-size': 13.5, 'text-anchor': 'middle', fill: INK, opacity: fade(u, 1.5 + i * 0.3) }); });
      sub(480, 340, '벤더별 부가 정보를 나르는 짝 헤더, 없어도 전파는 된다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); } }

  // 3. inject 로 넣고 extract 로 꺼낸다
  const SH = '00-5b8a…9df2-0515…5c13-01';
  function ctxCard(cx, cy, rows, o) { o = o || {}; card(cx, cy, 250, 30 + rows.length * 24, { rx: 10, stroke: o.stroke || INK, fill: o.fill || PANEL, s: o.s });
    tx(cx - 112, cy - (rows.length * 24) / 2 - 2, o.title || 'context', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: o.s ?? 1 });
    rows.forEach(([k2, v, col], i) => { const y = cy - (rows.length * 24) / 2 + 20 + i * 24; mono(cx - 112, y, k2, { 'font-size': 13.5, fill: MUT, opacity: o.s ?? 1 }); mono(cx + 112, y, v, { 'font-size': 14, fill: col || INK, 'font-weight': 700, 'text-anchor': 'end', opacity: o.s ?? 1 }); }); }
  function s3(t, c) { const { k, u } = c;
    el('rect', { x: 20, y: 20, width: 300, height: 390, rx: 12, fill: SOFT }); tx(36, 44, 'service A · 보내는 쪽', { 'font-size': 14, 'font-weight': 800, fill: MUT });
    el('rect', { x: 640, y: 20, width: 300, height: 390, rx: 12, fill: SOFT }); tx(656, 44, 'service B · 받는 쪽', { 'font-size': 14, 'font-weight': 800, fill: MUT });
    const chip = (x, y, s, col, sc) => pill(x, y, s, col, sc, { mono: true, fs: 14 });
    if (k === 0) { chip(480, 150, 'inject(headers)', ACC, pop(u, 0.3)); sub(480, 186, 'context → 헤더 문자열', fade(u, 0.7));
      chip(480, 250, 'extract(headers)', WARN, pop(u, 0.9)); sub(480, 286, '헤더 문자열 → context', fade(u, 1.3));
      sub(480, 360, '자동 계측이 안에서 부르는 것도 이 둘', fade(u, 1.9), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // A 의 활성 span 과 context
    el('rect', { x: 40, y: 64, width: 260, height: 22, rx: 4, fill: ACC, opacity: k === 1 ? fade(u, 0.2) : 1 }); mono(48, 80, 'checkout', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
    ctxCard(170, 150, [['trace_id', '5b8a…9df2', ACC], ['span_id', '0515…5c13', WARN]], { s: k === 1 ? pop(u, 0.6) : 1 });
    const filled = k > 2 || (k === 2 && u > 1.4);
    card(170, 270, 250, 70, { rx: 10, stroke: filled ? ACC : INK, fill: filled ? ACCBG : PANEL, s: k === 1 ? pop(u, 1.2) : 1 });
    mono(60, 258, filled ? 'headers = {' : 'headers = { }', { 'font-size': 14, fill: INK, 'font-weight': 700 });
    if (filled) { mono(72, 280, 'traceparent:', { 'font-size': 13.5, fill: MUT }); mono(72, 298, SH, { 'font-size': 13.5, fill: ACC, 'font-weight': 700 }); }
    if (k === 2) { fly(250, 142, 120, 280, seg(u, 0.2, 1.2), '5b8a…9df2', { mono: true }); fly(250, 166, 200, 280, seg(u, 0.5, 1.4), '0515…5c13', { mono: true, fill: WARN });
      sub(170, 340, 'inject: context를 문자열로', fade(u, 1.6), { 'font-size': 14.5, fill: ACC, 'font-weight': 700 }); }
    // 네트워크를 건너는 문자열
    if (k >= 3) { el('line', { x1: 320, y1: 270, x2: 640, y2: 270, stroke: GRID, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });
      if (k === 3) { fly(300, 270, 660, 270, seg(u, 0.2, 1.8), 'traceparent', { mono: true, stay: true });
        sub(480, 236, '네트워크를 건너는 것은 문자열 한 줄', fade(u, 1.2), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); } }
    if (k >= 4) { card(790, 270, 250, 50, { rx: 10, stroke: WARN, fill: WARNBG }); mono(790, 276, SH, { 'font-size': 13.5, fill: WARN, 'font-weight': 700, 'text-anchor': 'middle' });
      const f = k === 4 ? 1 : 1, sc = k === 4 ? pop(u, 1.2) : 1;
      if (k === 4) { fly(760, 260, 780, 150, seg(u, 0.3, 1.1), '5b8a…9df2', { mono: true }); fly(830, 260, 820, 170, seg(u, 0.6, 1.4), '0515…5c13', { mono: true, fill: WARN }); }
      ctxCard(790, 150, [['trace_id', '5b8a…9df2', ACC], ['parent', '0515…5c13', WARN]], { s: sc, title: 'ctx (부모 context)', stroke: WARN });
      if (k === 4) sub(790, 340, '헤더가 없으면 빈 context', fade(u, 1.8), { 'font-size': 14.5, fill: MUT }); }
    if (k >= 5) { const f = k === 5 ? E(u, 0.3, 1.2) : 1;
      el('rect', { x: 680, y: 362, width: 200 * f, height: 22, rx: 4, fill: ACC }); if (f >= 1) mono(688, 378, 'create_order', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
      const g = k === 5 ? E(u, 1.0, 1.9) : 1; if (g > 0) el('path', { d: `M300,75 C520,75 480,${lerp(75, 373, g)} ${lerp(300, 676, g)},${lerp(75, 373, g)}`, fill: 'none', stroke: ACC, 'stroke-width': 2.5 });
      if (k === 5) sub(480, 400, '부모 = A의 checkout, trace_id 같음', fade(u, 1.9), { 'font-size': 15, fill: ACC, 'font-weight': 700 }); }
    if (k === 6) { card(170, 360, 270, 40, { rx: 8, text: 'HTTPXClientInstrumentor', fs: 14, stroke: GOOD, color: GOOD, fill: GOODBG, s: pop(u, 0.3) });
      card(790, 220, 250, 40, { rx: 8, text: 'FastAPIInstrumentor', fs: 14, stroke: GOOD, color: GOOD, fill: GOODBG, s: pop(u, 0.7) });
      sub(480, 400, 'inject·extract를 라이브러리가 대신 부르니 수동 코드는 불필요', fade(u, 1.2), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); } }

  // 4. baggage — trace 를 따라 흐르는 key-value
  const BX = [150, 480, 810];
  function s4(t, c) { const { k, u } = c;
    ['gateway (A)', 'order (B)', 'payment (C)'].forEach((n, i) => svc(BX[i], 50, n, { w: 190 }));
    // 두 갈래 전파 통로
    [['traceparent', 104, ACC], ['baggage', 136, WARN]].forEach(([n, y, col]) => { const f = k === 0 ? E(u, 0.4, 1.4) : 1;
      grow(60, y, lerp(60, 900, f), y, f, col, { plain: true, sw: 3, dash: '2 6' }); mono(60, y - 8, n, { 'font-size': 13.5, fill: col, 'font-weight': 700, opacity: fade(f, 0.3, 0.3) }); });
    if (k === 0) { pill(330, 250, 'from opentelemetry import baggage, context', ACC, pop(u, 1.2), { mono: true, fs: 14 });
      sub(480, 320, 'trace와 나란히 가는 별개의 전파 통로', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    const kv = (o) => Object.entries(o).map(([a, b]) => [a, b]);
    if (k <= 2) { // 불변 ctx 사슬
      const CH = [['ctx0', {}], ['ctx1', { 'user.tier': 'gold' }], ['ctx2', { 'user.tier': 'gold', experiment: 'new_checkout' }]];
      CH.forEach(([n, o], i) => { if (i > k) return; const x = 140 + i * 270, now = i === k, sc = now && i ? pop(u, 0.8) : 1, rows = kv(o);
        card(x, 270, 236, 92, { rx: 10, stroke: now ? WARN : GRID, fill: now ? WARNBG : PANEL, s: sc });
        mono(x - 104, 244, n, { 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: sc });
        if (!rows.length) mono(x, 278, '{ }', { 'font-size': 15, fill: MUT, 'text-anchor': 'middle' });
        rows.forEach(([a, b], j) => mono(x - 104, 272 + j * 22, a + '=' + b, { 'font-size': 14, fill: INK, 'font-weight': 700, opacity: sc }));
        if (i > 0) { const f = now ? E(u, 0.2, 0.8) : 1; grow(x - 268 + 118, 270, lerp(x - 150, x - 120, f), 270, f, WARN, { sw: 2.5 }); } });
      if (k === 1) sub(400, 360, 'set_baggage는 새 ctx를 돌려준다, ctx0은 그대로', fade(u, 1.6), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      if (k === 2) { const f = E(u, 1.2, 1.8); grow(680, 316, 760, 360, f, ACC, { sw: 2.5 }); pill(840, 372, 'attach → 현재 문맥', ACC, pop(u, 1.7), { fs: 14 }); }
      return; }
    // k ≥ 3: 헤더에 실려 하위로
    if (k === 3) { dot([[60, 104], [900, 104]], seg(u, 0.2, 1.6), ACC, 7); dot([[60, 136], [900, 136]], seg(u, 0.3, 1.7), WARN, 7); }
    el('rect', { x: 110, y: 188, width: 740, height: 62, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5, opacity: k === 3 ? fade(u, 0.6) : 1 });
    mono(128, 212, 'traceparent: 00-5b8a…9df2-0515…5c13-01', { 'font-size': 14, fill: ACC, opacity: k === 3 ? fade(u, 0.8) : 1 });
    typed(128, 238, 'baggage: user.tier=gold,experiment=new_checkout', k === 3 ? seg(u, 1.0, 2.0) : 1, { 'font-size': 14, fill: WARN, 'font-weight': 700 });
    if (k >= 4) [1, 2].forEach((i) => { const s = k === 4 ? pop(u, 0.3 + (i - 1) * 0.4) : 1;
      pill(BX[i], 300, 'get_baggage → "gold"', WARN, s, { mono: true, fs: 13.5, fill: WARNBG }); });
    if (k === 4) sub(645, 346, '사용자 등급을 DB에서 다시 읽지 않는다', fade(u, 1.4), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
    if (k === 5) { const f = E(u, 0.4, 1.2); el('rect', { x: 120, y: 340, width: 300 * f, height: 22, rx: 4, fill: ACC }); if (f >= 1) mono(128, 356, 'order span', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
      fly(BX[1], 300, 520, 352, seg(u, 0.8, 1.6), 'user.tier=gold', { mono: true, stay: true, fill: ACC });
      sub(480, 400, 'span attribute로 옮겨야 검색 축이 된다, 자동 기록은 없다', fade(u, 1.8), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
    if (k === 6) { const n = Math.round(lerp(2, 6, E(u, 0.2, 1.4)));
      for (let i = 0; i < n; i++) el('rect', { x: 120 + i * 120, y: 345, width: 112, height: 30, rx: 5, fill: i < 2 ? WARNBG : BADBG, stroke: i < 2 ? WARN : BAD, 'stroke-width': 1.5 });
      mono(176, 365, 'user.tier', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN }); mono(296, 365, 'experiment', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN });
      if (n >= 3) { mono(416, 365, '주민번호', { 'font-size': 13.5, 'text-anchor': 'middle', fill: BAD }); cross(416, 360, 9, pop(u, 1.5)); }
      if (n >= 4) { mono(536, 365, '카드번호', { 'font-size': 13.5, 'text-anchor': 'middle', fill: BAD }); cross(536, 360, 9, pop(u, 1.7)); }
      sub(480, 400, '모든 하위 요청에 실리는 평문 헤더, 민감정보 금지·키는 소수만', fade(u, 1.9), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); } }

  // 5. 전파가 조용히 끊기는 곳
  function s5(t, c) { const { k, u } = c;
    if (k <= 1) {
      svc(150, 80, 'service A', { w: 180 }); svc(810, 80, 'service B', { w: 180 });
      const ok = k === 1;
      mono(150, 128, ok ? 'traceparent · baggage' : 'B3 propagator', { 'font-size': 14, 'text-anchor': 'middle', fill: ok ? GOOD : BAD, 'font-weight': 700 });
      mono(810, 128, ok ? 'traceparent · baggage' : 'W3C propagator', { 'font-size': 14, 'text-anchor': 'middle', fill: ok ? GOOD : INK, 'font-weight': 700 });
      el('line', { x1: 240, y1: 80, x2: 720, y2: 80, stroke: ok ? GOOD : GRID, 'stroke-width': 2.5 });
      if (!ok) { fly(250, 80, 620, 80, seg(u, 0.2, 1.2), 'X-B3-TraceId', { mono: true, stay: true, fill: BAD });
        if (u > 1.3) { cross(810, 160, 10, pop(u, 1.3)); mono(810, 196, 'traceparent 없음 → extract 실패', { 'font-size': 13.5, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700, opacity: fade(u, 1.4) }); } }
      else { fly(250, 80, 620, 80, seg(u, 1.4, 2.2), 'traceparent', { mono: true, stay: true }); if (u > 2.2) check(810, 160, 11, pop(u, 2.2)); }
      // 부품 두 개 (+ 묶기)
      const parts = ['TraceContextTextMapPropagator', 'W3CBaggagePropagator'];
      if (ok) { const f = E(u, 0.2, 0.9); el('rect', { x: 160, y: 236, width: 640 * f, height: 130, rx: 14, fill: 'none', stroke: ACC, 'stroke-width': 2.5 });
        tx(180, 260, 'CompositePropagator → set_global_textmap', { 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.7) });
        mono(480, 390, "fields = {'traceparent', 'tracestate', 'baggage'}", { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.6) }); }
      parts.forEach((p, i) => pill(330 + i * 320, 310, p, INK, k === 0 ? pop(u, 1.6 + i * 0.3) : 1, { mono: true, fs: 13.5 }));
      if (k === 0) sub(480, 380, '함정 2: 헤더 형식이 다르면 문맥을 못 꺼낸다', fade(u, 2.1), { 'font-size': 15, fill: BAD, 'font-weight': 700 });
      return; }
    if (k <= 5) { // 스레드 두 줄
      tx(30, 90, 'main', { 'font-size': 15, 'font-weight': 800 }); tx(30, 270, 'worker', { 'font-size': 15, 'font-weight': 800 });
      el('line', { x1: 110, y1: 85, x2: 930, y2: 85, stroke: GRID, 'stroke-width': 2 }); el('line', { x1: 110, y1: 265, x2: 930, y2: 265, stroke: GRID, 'stroke-width': 2 });
      el('rect', { x: 130, y: 72, width: 360, height: 26, rx: 5, fill: ACC }); mono(140, 90, 'checkout', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
      if (k === 2) { const f = E(u, 0.3, 1.2); card(lerp(300, 620, f), lerp(85, 265, f), 120, 34, { rx: 6, text: 'worker()', mono: true, fs: 14, stroke: INK });
        if (u > 1.3) { el('rect', { x: 560, y: 300, width: 200, height: 24, rx: 5, fill: BADBG, stroke: BAD, 'stroke-width': 1.5 }); mono(568, 317, 'worker_plain', { 'font-size': 14, fill: BAD, 'font-weight': 700 });
          mono(560, 350, 'parent = None · 새 trace (실행 결과)', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.6) }); }
        sub(480, 170, '함정 3: 스레드풀로 넘어가면 문맥이 따라가지 않는다', fade(u, 1.9), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
      if (k >= 3) { const cap = (x, y, sc) => card(x, y, 96, 30, { rx: 15, text: 'ctx', mono: true, fs: 14, stroke: WARN, fill: WARNBG, color: WARN, s: sc });
        if (k === 3) { cap(lerp(330, 445, E(u, 0.8, 1.6)), 130, pop(u, 0.3)); mono(330, 180, 'context.get_current()', { 'font-size': 14, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 0.4) });
          card(560, 130, 120, 34, { rx: 6, text: 'worker()', mono: true, fs: 14, stroke: INK, s: pop(u, 1.2) }); sub(560, 190, '클로저로 물고 간다', fade(u, 1.8), { 'font-size': 14.5 }); }
        if (k === 4) { cap(560, 230, 1); card(680, 230, 120, 34, { rx: 6, text: 'worker()', mono: true, fs: 14, stroke: INK });
          mono(620, 200, 'token = attach(ctx)', { 'font-size': 14, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 0.3) });
          const f = E(u, 0.6, 1.3); el('rect', { x: 560, y: 300, width: 200 * f, height: 24, rx: 5, fill: GOOD }); if (f >= 1) mono(568, 317, 'worker_ctx', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
          const g = E(u, 1.3, 2.0); if (g > 0) el('path', { d: `M490,92 C540,${lerp(92, 300, g)} 520,${lerp(92, 312, g)} ${lerp(490, 556, g)},${lerp(92, 312, g)}`, fill: 'none', stroke: GOOD, 'stroke-width': 2.5 });
          mono(560, 356, 'parent = checkout (실행 결과)', { 'font-size': 14, fill: GOOD, 'font-weight': 700, opacity: fade(u, 2.0) }); }
        if (k === 5) { el('rect', { x: 560, y: 300, width: 200, height: 24, rx: 5, fill: GOOD }); mono(568, 317, 'worker_ctx', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
          const f = E(u, 0.2, 0.9); cap(lerp(560, 560, f), lerp(230, 160, f), 1 - f * 0.99);
          mono(400, 236, 'detach(token)', { 'font-size': 14, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 0.3) });
          card(840, 230, 140, 34, { rx: 6, text: '다음 작업', fs: 14, stroke: GOOD, s: pop(u, 1.2) }); mono(840, 200, '깨끗한 문맥', { 'font-size': 14, 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.5) });
          sub(480, 395, 'detach를 빼면 재사용된 스레드에 남은 문맥이 다음 작업에 섞인다', fade(u, 1.9), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); } }
      return; }
    // k6: 함정 네 가지
    [['1 헤더 주입 누락', '커스텀 클라이언트는 inject() 직접', WARN], ['2 propagator 불일치', '전역 textmap으로 고정', GOOD], ['3 비동기 경계 유실', 'get_current · attach · detach', GOOD], ['4 baggage 남용', '비민감 키 몇 개만', WARN]].forEach(([a, b, col], i) => {
      const x = 260 + (i % 2) * 440, y = 120 + Math.floor(i / 2) * 150, s = pop(u, 0.2 + i * 0.3);
      card(x, y, 400, 110, { rx: 12, stroke: col, sw: 2.2, s }); tx(x - 180, y - 14, a, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.3) });
      tx(x - 180, y + 20, b, { 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.4 + i * 0.3) }); if (col === GOOD) check(x + 165, y - 18, 10, s); });
    sub(480, 400, '1·4는 남은 숙제, 2·3은 위 코드로 막았다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }

  const quiz = [
    { q: 'A가 B를 부를 때 traceparent 헤더가 빠지면 B의 SDK는 어떻게 하는가?',
      o: ['A의 trace_id를 짐작해 이어 붙인다', '새 root span과 새 trace_id로 별개의 trace를 시작한다', '요청을 거부한다'], a: 1,
      why: 'B는 부모 문맥을 못 찾으면 자기가 시작점이라고 본다. 그래서 5b8a…9df2와 a14f…7711처럼 한 요청이 trace 두 개로 갈린다.' },
    { q: 'traceparent의 마지막 조각 flags가 01일 때 뜻하는 것은 무엇인가?',
      o: ['이 trace는 수집 대상(sampled)이다', '형식 버전이 1이다', 'B가 첫 번째 자식이다'], a: 0,
      why: 'flags 한 바이트의 맨 끝 비트가 sampled다. 01이면 수집 대상이고 B도 이 결정을 따른다.' },
    { q: 'propagator의 extract가 하는 일은 무엇인가?',
      o: ['현재 context를 헤더 문자열로 바꾼다', 'span을 백엔드로 내보낸다', '받은 헤더를 파싱해 부모 context를 복원한다'], a: 2,
      why: 'inject가 context를 문자열로 만들고, extract가 그 문자열을 다시 context로 돌린다. 그 ctx로 span을 열면 A의 자식이 된다.' },
    { q: 'baggage에 넣은 user.tier를 Jaeger에서 검색 축으로 쓰려면 무엇이 필요한가?',
      o: ['아무것도 필요 없다, span에 자동으로 기록된다', '읽은 값을 span attribute로 직접 옮긴다', 'tracestate 헤더에 다시 넣는다'], a: 1,
      why: 'baggage는 span에 저절로 기록되지 않는다. 실제로 baggage를 붙인 채 만든 span의 attributes는 비어 있었다.' },
    { q: '스레드풀에 넘긴 작업의 span이 부모와 끊기지 않게 하는 방법은 무엇인가?',
      o: ['작업 안에서 tracer를 새로 만든다', '워커의 span 이름을 부모와 같게 짓는다', 'get_current로 잡은 context를 워커에서 attach하고 끝나면 detach한다'], a: 2,
      why: '그냥 넘기면 워커 span은 parent가 None인 새 trace가 된다. attach로 문맥을 심으면 checkout 아래로 이어지고, detach로 원래대로 돌린다.' },
  ];

  const summary = [
    'traceparent 헤더가 없으면 B는 새 trace_id로 시작해 한 요청이 trace 두 개로 갈라진다.',
    'traceparent는 version, 32 hex trace_id, 16 hex 부모 span_id, flags를 하이픈으로 잇는다.',
    '보내는 쪽은 inject로 context를 헤더에 넣고, 받는 쪽은 extract로 꺼내 부모로 삼는다.',
    'baggage는 key-value를 하위 서비스까지 나르는 평문 헤더라 민감하지 않은 키 몇 개만 쓴다.',
  ];
  const review = [
    { q: 'A 팀은 B3, B 팀은 W3C propagator를 쓴다. A가 B를 호출하면 Jaeger에서 어떻게 보이고 무엇을 고쳐야 하나?',
      o: ['한 trace로 잘 보이니 고칠 것이 없다', 'trace가 둘로 갈라지니 전역 propagator를 하나로 맞춘다', 'B의 span만 사라지니 B의 tracer 이름을 바꾼다'], a: 1,
      why: 'B는 traceparent를 찾는데 A는 X-B3 헤더를 보내 extract가 실패한다. 조직 전체가 같은 textmap을 쓰면 형식 차이가 사라진다.' },
    { q: 'B에서 trace_id는 이어졌는데 B의 span이 하나도 수집되지 않았다. 받은 traceparent 끝 조각이 00이었다. 까닭은?',
      o: ['A가 수집하지 않기로 정했고 B가 그 결정을 따랐다', 'trace_id 길이가 잘못됐다', 'baggage 헤더가 없었다'], a: 0,
      why: 'flags 00은 sampled가 아니라는 뜻이다. 이 값으로 extract한 뒤 연 span은 실제로 is_recording이 False로 나왔다.' },
    { q: '큐로 넘긴 작업에서 baggage의 user.tier가 None으로 나온다. 먼저 의심할 것은?',
      o: ['user.tier 키 이름의 대소문자', '헤더 크기 제한에 걸렸다', '작업을 넘길 때 context가 함께 넘어가지 않았다'], a: 2,
      why: 'baggage도 context 안에 들어 있다. 비동기 경계에서 문맥을 넘기지 않으면 trace도 baggage도 함께 끊긴다.' },
  ];

  R.page({ title: '경계를 넘는 문맥', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
