/* I-1-2 Trace와 Span 모델 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: traceID 로 묶인 span 트리 → span 한 개의 필드 → CHILD_OF 와 Link(FOLLOWS_FROM) → tag 와 event → 네 가지 함정.
 * 숫자는 페이지 JSON(startTime·duration·log) 과 python opentelemetry-sdk 1.45.2 실행 결과(ID, 내보낸 span 수)에서만 읽는다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const TID = 'abc1234567890def0123456789abc7c3';

  // =========================================================
  // 1. trace = traceID 하나로 묶인 span 트리
  // =========================================================
  const N = { a1: [480, 158], b2: [290, 280], c3: [670, 280] };
  function node(id, name, ms, s, o) { o = o || {}; if (s <= 0.02) return; const [x, y] = N[id];
    card(x, y, id === 'a1' ? 320 : 270, 52, { rx: 12, stroke: o.stroke || INK, fill: o.fill || PANEL, sw: 2.5, s, text: id + ' · ' + name, fs: 15.5, fw: 800, mono: true });
    if (o.tag) pill(x - (id === 'a1' ? 100 : 80), y - 34, 'abc…7c3', ACC, o.tag, { mono: true, fs: 13.5, fill: ACCBG });
    mono(x + (id === 'a1' ? 170 : 145), y + 5, ms, { 'font-size': 13.5, fill: MUT, opacity: s }); }
  function edge(to, f, col) { if (f <= 0) return; const [x0, y0] = N.a1, [x1, y1] = N[to];
    el('line', { x1: x0 + (x1 > x0 ? 60 : -60), y1: y0 + 26, x2: lerp(x0 + (x1 > x0 ? 60 : -60), x1, f), y2: lerp(y0 + 26, y1 - 26, f), stroke: col || INK, 'stroke-width': 2.5 });
    if (f > 0.9) tx((x0 + x1) / 2 + (x1 > x0 ? 34 : -34), (y0 + y1) / 2 + 4, 'CHILD_OF a1', { 'font-size': 13.5, class: 'mono', 'font-weight': 700, fill: col || MUT, 'text-anchor': x1 > x0 ? 'start' : 'end' }); }
  function s1(t, c) { const { k, u } = c;
    const tag = k === 4 ? fade(u, 0.3) : 0;
    card(480, 42, 520, 40, { rx: 20, fill: ACC, stroke: 'none', text: 'traceID  ' + TID, fs: 15, fw: 700, color: PANEL, mono: true, s: k === 0 ? pop(u, 0.2) : 1 });
    const zf = k === 0 ? E(u, 0.8, 1.8) : 1;
    if (zf > 0) el('rect', { x: 480 - 440 * zf, y: 74, width: 880 * zf, height: 270, rx: 16, fill: 'none', stroke: ACC, 'stroke-width': 2, 'stroke-dasharray': '7 6' });
    if (k === 0) { tx(56, 98, 'spans: [ … ]', { 'font-size': 14.5, class: 'mono', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.6) });
      sub(480, 210, '아래에 오는 span은 전부 이 traceID 소속', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    tx(56, 98, 'spans: [ … ]', { 'font-size': 14.5, class: 'mono', fill: ACC, 'font-weight': 700 });
    node('a1', 'api: POST /checkout', '1200ms', k === 1 ? pop(u, 0.2) : 1, { tag, stroke: k >= 4 ? INFO : INK });
    if (k === 1) { pill(760, 110, 'references: []', WARN, pop(u, 1.0), { mono: true, fs: 14 });
      sub(760, 140, '부모 없음 = 트리의 뿌리', fade(u, 1.4), { 'font-weight': 700, fill: WARN }); }
    if (k >= 2) { edge('b2', k === 2 ? E(u, 0.3, 1.1) : 1, k === 4 ? INFO : INK); node('b2', 'cart.fetch', '90ms', k === 2 ? pop(u, 1.0) : 1, { tag }); }
    if (k >= 3) { edge('c3', k === 3 ? E(u, 0.3, 1.1) : 1, k === 4 ? INFO : INK); node('c3', 'payment.charge', '820ms', k === 3 ? pop(u, 1.0) : 1, { tag });
      if (k === 3) { const f = E(u, 1.5, 2.2); el('path', { d: `M${N.b2[0]},${N.b2[1] + 60} V${N.b2[1] + 70} H${lerp(N.b2[0], N.c3[0], f)}`, fill: 'none', stroke: WARN, 'stroke-width': 2.2 });
        sub(480, N.b2[1] + 94, '같은 부모를 가리키면 형제', fade(u, 2.0), { fill: WARN, 'font-weight': 700 }); } }
    if (k === 4) { pill(300, 388, 'traceID = 묶는 키', ACC, pop(u, 1.0), { fs: 15 }); pill(660, 388, 'references = 모양을 정하는 키', INFO, pop(u, 1.4), { fs: 15 }); } }

  // =========================================================
  // 2. span 하나 해부 — 필드가 하나씩 채워진다
  // =========================================================
  const TX0 = 130, TW = 740, TX = (ms) => TX0 + (ms / 1200) * TW;
  function slot(x, y, w, head, val, f, col) { tx(x, y - 8, head, { 'font-size': 13.5, fill: MUT, 'font-weight': 600 });
    el('rect', { x, y, width: w, height: 38, rx: 8, fill: f > 0.99 ? PANEL : SOFT, stroke: f > 0 ? (col || INK) : GRID, 'stroke-width': 2 });
    if (f > 0) mono(x + 12, y + 25, val.slice(0, Math.round(val.length * f)), { 'font-size': 15, 'font-weight': 700, fill: col || INK }); }
  function kvBox(x, y, w, head, rows, f, col, o) { o = o || {};
    el('rect', { x, y, width: w, height: 30 + rows.length * 30, rx: 10, fill: PANEL, stroke: col, 'stroke-width': 2, opacity: o.op ?? 1 });
    tx(x + 14, y + 22, head, { 'font-size': 14, 'font-weight': 800, fill: col, opacity: o.op ?? 1 });
    rows.forEach((r, i) => { const s = clamp(f * rows.length - i); if (s <= 0) return; mono(x + 16 + (1 - s) * -30, y + 50 + i * 30, r, { 'font-size': 14.5, opacity: s * (o.op ?? 1) }); }); }
  function s2(t, c) { const { k, u } = c;
    const f0 = k === 0 ? E(u, 0.2, 2.0) * 3 : 3;
    slot(40, 34, 360, 'traceID (소속)', 'abc1234567890def…abc7c3', clamp(f0), MUT);
    slot(420, 34, 120, 'spanID (이름)', 'c3', clamp(f0 - 1), ACC);
    slot(560, 34, 360, 'operationName (작업)', 'payment.charge', clamp(f0 - 2), INK);
    if (k < 1) return;
    // 시간 줄: trace 시작 기준 0~1200ms
    const ty = 146;
    el('line', { x1: TX0, y1: ty + 22, x2: TX0 + TW, y2: ty + 22, stroke: MUT, 'stroke-width': 1.5 });
    [0, 400, 800, 1200].forEach((v) => mono(TX(v), ty + 40, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    tx(TX0 - 12, ty + 5, '시간', { 'font-size': 14, fill: MUT, 'text-anchor': 'end', 'font-weight': 700 });
    const df = k === 1 ? E(u, 0.8, 2.0) : 1, dur = Math.round(820000 * df);
    el('line', { x1: TX(12), y1: ty - 22, x2: TX(12), y2: ty + 22, stroke: INK, 'stroke-width': 2.5, opacity: k === 1 ? fade(u, 0.2) : 1 });
    mono(TX(12) + 6, ty - 26, 'startTime 1700000000012000', { 'font-size': 13.5, opacity: k === 1 ? fade(u, 0.3) : 1 });
    el('rect', { x: TX(12), y: ty - 12, width: (820 / 1200) * TW * df, height: 24, rx: 4, fill: k >= 4 ? ACC : INFO, opacity: 0.85 });
    mono(TX(12) + 10, ty + 5, `duration ${dur.toLocaleString('en-US')} µs = ${Math.round(dur / 1000)}ms`, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL });
    if (k >= 2) kvBox(40, 210, 400, 'tags · span 전체 속성 (검색)', ['http.method = "POST"', 'user.id     = "42"', 'amount      = 1000'], k === 2 ? E(u, 0.3, 1.6) : 1, INFO, { op: k >= 4 ? 0.55 : 1 });
    if (k >= 3) { const lf = k === 3 ? E(u, 0.3, 0.9) : 1, xm = TX(800);
      el('path', { d: `M${xm},${ty - 20} l9,9 l-9,9 l-9,-9 z`, fill: WARN, opacity: lf });
      if (lf > 0.5) el('path', { d: `M${xm},${ty + 2} V${ty + 52} H${700} V210`, fill: 'none', stroke: WARN, 'stroke-width': 1.8, 'stroke-dasharray': '4 4', opacity: lf });
      kvBox(480, 210, 440, 'logs · 시점 이벤트', ['timestamp 1700000000800000', 'event   = "gateway_timeout"', 'attempt = 2'], k === 3 ? E(u, 0.9, 2.0) : 1, WARN, { op: k >= 4 ? 0.55 : 1 }); }
    if (k >= 4) { const s = k === 4 ? pop(u, 0.3) : 1;
      card(90, 372, 70, 40, { rx: 10, text: 'a1', fs: 16, fw: 800, mono: true, s });
      grow(300, 372, 128, 372, k === 4 ? E(u, 0.8, 1.4) : 1, ACC);
      card(380, 372, 170, 36, { rx: 18, stroke: ACC, fill: ACCBG, text: 'CHILD_OF a1', fs: 15, mono: true, color: ACC, s });
      if (k === 4) sub(640, 378, '이 한 줄로 트리 위 제자리에 앉는다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 5) { const xe = TX(832);
      el('line', { x1: xe, y1: ty - 22, x2: xe, y2: ty + 22, stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '4 3', opacity: fade(u, 0.3) });
      mono(520, 366, 'endTime = 1700000000012000 + 820000', { 'font-size': 14.5, opacity: fade(u, 0.5) });
      mono(520, 392, '        = 1700000000832000  (저장 안 함)', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.3) }); } }

  // =========================================================
  // 3. 관계 — CHILD_OF 는 부모가 기다리고, Link 는 기다리지 않는다
  // =========================================================
  const LX0 = 70, LX1 = 560;
  function lane(y, x0, x1, f, name, col, o) { o = o || {}; if (f <= 0) return;
    tx(x0, y - 20, name, { 'font-size': 14.5, 'font-weight': 700, class: 'mono', fill: col, opacity: o.op ?? 1 });
    el('rect', { x: x0, y: y - 12, width: Math.max(3, (x1 - x0) * f), height: 24, rx: 4, fill: col, opacity: 0.85 * (o.op ?? 1) }); }
  function hatch(x0, x1, y, op) { for (let x = x0; x < x1; x += 10) el('line', { x1: x, y1: y + 12, x2: x + 10, y2: y - 12, stroke: PANEL, 'stroke-width': 2, opacity: op }); }
  function result(lines, u, at) { // 오른쪽 실행 결과 판
    el('rect', { x: 620, y: 52, width: 310, height: 26 + lines.length * 26, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    tx(636, 72, '실행 결과 · otel-sdk 1.45.2', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
    lines.forEach(([s0, col], i) => mono(636, 100 + i * 26, s0, { 'font-size': 14, fill: col || INK, 'font-weight': col ? 700 : 400, opacity: fade(u, at + i * 0.3) })); }
  function s3(t, c) { const { k, u } = c, dim = k === 5 ? 0.3 : 1;
    lane(96, LX0, LX1, k === 0 ? E(u, 0.2, 1.2) : 1, 'api: /checkout (root)', INK, { op: dim });
    if (k === 0) { pill(320, 150, 'references: [] · 부모 없음', WARN, pop(u, 1.3), { mono: true, fs: 14 });
      result([['root span 하나'], ['parent = None', WARN]], u, 1.6); return; }
    // CHILD_OF: 부모 구간 안에서 끝나고, 그동안 부모는 기다린다
    const cf = k === 1 ? E(u, 0.3, 1.2) : 1;
    lane(188, 140, 360, cf, 'payment.charge', ACC, { op: dim });
    if (cf > 0.9 && k < 5) { hatch(140, 360, 96, k === 1 ? fade(u, 1.3) : 1); if (k <= 3) sub(250, 130, '부모가 기다리는 구간', k === 1 ? fade(u, 1.4) : 1, { 'font-weight': 700 }); }
    if (k < 5) { grow(350, 174, 350, 112, k === 1 ? E(u, 1.2, 1.6) : 1, ACC);
      if (k === 1 || k === 3) pill(470, 188, 'CHILD_OF', ACC, k === 1 ? pop(u, 1.6) : 1, { mono: true, fs: 14 }); }
    if (k >= 2) { const rf = k === 2 ? E(u, 0.3, 0.8) : 1, ry = k >= 4 ? 300 : 240;
      lane(ry, 400, 452, rf, 'receipt.publish (PRODUCER)', WARN, { op: dim });
      if (k === 2) { const qf = E(u, 0.9, 1.9); el('line', { x1: 452, y1: 240, x2: lerp(452, 600, qf), y2: 240, stroke: WARN, 'stroke-width': 2.5, 'stroke-dasharray': '4 5' });
        sub(520, 278, '큐 → 소비자는 나중에', fade(u, 1.6), { fill: WARN, 'font-weight': 700 });
        pill(310, 330, '부모는 기다리지 않는다', WARN, pop(u, 1.9), { fs: 14.5 }); }
      if (k === 3) result([['payment.charge'], ['parent = 6bf589f86f06c5e1', ACC], ['root span_id = 6bf589f86f06c5e1'], ['→ 현재 컨텍스트에서 상속']], u, 0.4);
      if (k === 4) { const lf = E(u, 0.5, 1.3);
        el('path', { d: `M452,${ry - 4} C 500,${ry - 60} 480,${lerp(ry - 80, 150, lf)} ${lerp(470, 440, lf)},${lerp(ry - 100, 110, lf)}`, fill: 'none', stroke: WARN, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' });
        pill(220, 250, 'Link → Jaeger에서 FOLLOWS_FROM', WARN, pop(u, 1.4), { fs: 13.5, mono: true });
        result([['receipt.publish'], ['parent = None', WARN], ['links = [6bf589f86f06c5e1]', WARN], ['trace = af51341a… (새 trace)']], u, 0.4); } }
    if (k === 5) { // span context = 세 조각
      card(480, 330, 520, 74, { rx: 14, stroke: ACC, sw: 2.5, fill: ACCBG });
      tx(236, 312, 'span context', { 'font-size': 15, 'font-weight': 800, fill: ACC });
      [['trace_id · 32 hex', 300], ['span_id · 16 hex', 490], ['flags', 640]].forEach(([s0, x], i) => {
        fly(x, 160, x, 344, seg(u, 0.3 + i * 0.35, 1.1 + i * 0.35), s0, { mono: true, stay: true, fill: INFO }); });
      card(850, 330, 150, 60, { rx: 12, stroke: MUT, dash: '6 5', text: 'baggage\n따로 전파', fs: 14, color: MUT, s: pop(u, 1.8) });
      sub(480, 400, '이 묶음이 부모 참조를 하위 서비스로 옮긴다', fade(u, 2.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); } }

  // =========================================================
  // 4. tag 와 log — 속성은 tag, 시점은 event, 실패는 status
  // =========================================================
  const BX0 = 120, BX1 = 840, BY = 96;
  function s4(t, c) { const { k, u } = c, err = k >= 4, op5 = k === 5 ? 0.35 : 1;
    const bf = k === 0 ? E(u, 0.2, 1.0) : 1;
    el('rect', { x: BX0, y: BY - 16, width: (BX1 - BX0) * bf, height: 32, rx: 6, fill: err ? BAD : ACC, opacity: 0.88 * op5 });
    card(BX0 + 110, BY - 44, 200, 34, { rx: 17, text: 'payment.charge', fs: 15, mono: true, stroke: err ? BAD : ACC, color: err ? BAD : ACC, s: k === 0 ? pop(u, 0.6) : 1, op: op5 });
    if (k === 0) { [['GET /users/:id', true], ['GET /users/42', false]].forEach(([s0, ok], i) => { const y = 200 + i * 60, s = pop(u, 1.2 + i * 0.4);
        card(480, y, 240, 44, { rx: 10, text: s0, fs: 15.5, mono: true, stroke: ok ? GOOD : BAD, color: ok ? INK : MUT, s });
        (ok ? check : cross)(330, y, 11, s); });
      sub(480, 330, '이름에는 값이 아니라 패턴을 쓴다', fade(u, 2.1), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k >= 1) kvBox(40, 160, 400, 'tag · attribute (검색·필터)', ['http.method = "POST"', 'user.id     = user_id', 'amount      = amount'], k === 1 ? E(u, 0.3, 1.5) : 1, INFO, { op: op5 });
    if (k >= 2) { const gf = k === 2 ? E(u, 0.3, 1.4) : 1, x0 = 300, x1 = 760;
      tx(x0, BY + 38, 'call_gateway()', { 'font-size': 13.5, class: 'mono', fill: MUT, opacity: op5 });
      el('rect', { x: x0, y: BY + 46, width: (x1 - x0) * gf, height: 18, rx: 3, fill: OFF, opacity: op5 });
      if (k === 2) { const s = pop(u, 1.5); const g = R.G(x1, BY + 55, s);
        el('path', { d: 'M0,-16 L5,-5 L16,-6 L8,3 L12,15 L0,8 L-12,15 L-8,3 L-16,-6 L-5,-5 Z', fill: BAD }, g);
        mono(x1 + 24, BY + 60, 'TimeoutError', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.6) }); } }
    if (k >= 3) { const xm = 760, ef = k === 3 ? E(u, 0.2, 0.7) : 1;
      el('path', { d: `M${xm},${BY - 26} l9,9 l-9,9 l-9,-9 z`, fill: WARN, opacity: ef * op5 });
      kvBox(480, 160, 440, 'event · 시점 기록 (timestamp 자동)', ['gateway_timeout', '  attempt   = 2', '  waited_ms = 800'], k === 3 ? E(u, 0.6, 1.8) : 1, WARN, { op: op5 }); }
    if (k === 4) { const xe = 800;
      el('path', { d: `M${xe},${BY - 26} l9,9 l-9,9 l-9,-9 z`, fill: BAD, opacity: fade(u, 0.8) });
      mono(xe + 14, BY - 24, 'exception', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 0.9) });
      pill(300, 330, 'set_status(ERROR)', BAD, pop(u, 0.3), { mono: true, fs: 14.5 });
      pill(640, 330, 'record_exception(e) → event', WARN, pop(u, 1.0), { mono: true, fs: 14.5 });
      sub(480, 376, 'Jaeger는 status=ERROR를 error=true tag로 바꿔 빨갛게 칠한다', fade(u, 1.7), { 'font-size': 15, fill: INK });
      sub(480, 404, '실행 결과: raise로 with 블록을 나가면 exception event가 한 번 더 붙어 2개가 된다', fade(u, 2.2), { 'font-size': 13.5 }); }
    if (k === 5) { const n = Math.floor(lerp(1, 12, E(u, 0.2, 1.8)));
      tx(40, 300, '이름에 값을 넣으면', { 'font-size': 14.5, 'font-weight': 700, fill: BAD });
      for (let i = 0; i < n; i++) { const col = i % 6, row = Math.floor(i / 6);
        card(96 + col * 98, 334 + row * 40, 90, 32, { rx: 6, text: 'charge ' + (i + 1), fs: 13.5, mono: true, stroke: BAD, color: BAD, s: pop(u, 0.2 + i * 0.13, 0.4) }); }
      mono(560, 418, '… 유저 수만큼', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.9) });
      tx(690, 300, '패턴 이름 + tag', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.2) });
      card(780, 340, 220, 34, { rx: 8, text: 'payment.charge', fs: 14.5, mono: true, stroke: GOOD, s: pop(u, 1.3) });
      pill(780, 388, 'user.id = 42', INFO, pop(u, 1.6), { mono: true, fs: 13.5 }); } }

  // =========================================================
  // 5. 실무 함정 네 가지
  // =========================================================
  function badge(s0, col, op) { card(110, 36, 190, 36, { rx: 18, fill: col, stroke: 'none', text: s0, fs: 15, fw: 800, color: PANEL, op }); }
  function exporter(n, u0, col) { card(820, 210, 190, 96, { rx: 12, stroke: col, sw: 2.5 });
    tx(820, 190, '내보낸 span', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', 'font-weight': 600 });
    mono(820, 232, String(n), { 'font-size': 34, 'font-weight': 800, fill: col, 'text-anchor': 'middle' });
    sub(820, 290, 'SDK 실행 결과', 1); }
  function s5(t, c) { const { k, u } = c;
    if (k <= 1) { badge(k === 0 ? '① end() 누락' : '① 해결: with', k === 0 ? BAD : GOOD);
      tx(120, 168, 'work', { 'font-size': 15, class: 'mono', 'font-weight': 700 });
      if (k === 0) { const w = lerp(20, 520, E(u, 0.2, 2.4));
        el('rect', { x: 120, y: 180, width: w, height: 28, rx: 4, fill: OFF });
        mono(130 + w, 200, '…?', { 'font-size': 16, 'font-weight': 800, fill: BAD });
        const s = pop(u, 1.1); const g = R.G(330, 260, s); el('path', { d: 'M4,-22 L-10,2 L0,2 L-6,22 L12,-4 L2,-4 Z', fill: BAD }, g);
        tx(352, 266, 'do_work()에서 예외', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) });
        exporter(0, u, BAD); sub(480, 370, '끝나지 않은 span은 Jaeger에 아예 없다', fade(u, 1.8), { 'font-size': 15.5, fill: INK, 'font-weight': 700 }); return; }
      const bf = E(u, 0.2, 1.0);
      el('path', { d: `M110,166 h-14 v66 h14 M${lerp(120, 560, bf) + 10},166 h14 v66 h-14`, fill: 'none', stroke: GOOD, 'stroke-width': 3 });
      el('rect', { x: 120, y: 180, width: 440 * bf, height: 28, rx: 4, fill: GOOD, opacity: 0.85 });
      if (bf > 0.95) mono(570, 250, 'End', { 'font-size': 14.5, 'font-weight': 800, fill: GOOD });
      tx(96, 256, 'with 블록', { 'font-size': 14, fill: GOOD, 'font-weight': 700 });
      exporter(u > 1.2 ? 1 : 0, u, GOOD); sub(480, 370, '예외 경로에서도 블록을 나가면 end()가 불린다', fade(u, 1.6), { 'font-size': 15.5, fill: INK, 'font-weight': 700 }); return; }
    if (k <= 3) { badge(k === 2 ? '② 이름에 값' : '② 해결: tag', k === 2 ? BAD : GOOD);
      if (k === 2) { const n = Math.floor(lerp(1, 24, E(u, 0.2, 2.2)));
        for (let i = 0; i < n; i++) card(120 + (i % 6) * 128, 110 + Math.floor(i / 6) * 50, 116, 38, { rx: 6, text: 'charge-' + (i + 1), fs: 14, mono: true, stroke: BAD, color: BAD, s: pop(u, 0.2 + i * 0.08, 0.4) });
        sub(480, 340, 'operation이 유저 수만큼 생긴다 · 인덱스와 집계가 무너진다', fade(u, 2.0), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); return; }
      const f = E(u, 0.2, 1.0);
      for (let i = 0; i < 24; i++) { const x = lerp(120 + (i % 6) * 128, 440, f), y = lerp(110 + Math.floor(i / 6) * 50, 170, f);
        if (f < 0.98) card(x, y, 116, 38, { rx: 6, text: 'charge-' + (i + 1), fs: 14, mono: true, stroke: BAD, color: BAD, op: 1 - f }); }
      card(440, 170, 200, 46, { rx: 8, text: 'charge', fs: 17, mono: true, stroke: GOOD, s: pop(u, 0.9) });
      pill(440, 236, 'user.id = user_id', INFO, pop(u, 1.4), { mono: true, fs: 14.5 });
      sub(480, 330, '이름은 하나로 고정 · 값으로 찾는 검색은 tag가 맡는다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 4) { badge('③ 고아 span', BAD);
      const cut = E(u, 0.8, 1.4), drift = E(u, 1.2, 2.2);
      card(300, 130, 220, 46, { rx: 10, text: 'checkout', fs: 16, mono: true, fw: 800 });
      mono(300, 172, 'trace 0af3cdd7…', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
      el('line', { x1: 300, y1: 184, x2: lerp(300, 300, 0), y2: 250, stroke: INK, 'stroke-width': 2.5, opacity: 1 - cut });
      if (cut > 0) cross(300, 218, 12, pop(u, 0.8));
      const cx = lerp(300, 640, drift), cy = lerp(280, 250, drift);
      card(cx, cy, 200, 46, { rx: 10, text: 'child', fs: 16, mono: true, fw: 800, stroke: drift > 0.5 ? BAD : INK, color: drift > 0.5 ? BAD : INK });
      mono(cx, cy + 42, 'trace be656515…', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      sub(480, 370, '부모 컨텍스트가 없으면 새 trace의 루트로 따로 뜬다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      mono(930, 405, 'ID: SDK 실행 결과', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 2.0) }); return; }
    // k === 5 : 시계 오차
    badge('④ clock skew', WARN);
    tx(60, 140, '서비스 A 시계', { 'font-size': 14.5, 'font-weight': 700 }); tx(60, 230, '서비스 B 시계', { 'font-size': 14.5, 'font-weight': 700 });
    el('line', { x1: 200, y1: 150, x2: 880, y2: 150, stroke: GRID, 'stroke-width': 2 }); el('line', { x1: 200, y1: 240, x2: 880, y2: 240, stroke: GRID, 'stroke-width': 2 });
    el('rect', { x: 360, y: 124, width: 420 * E(u, 0.2, 0.9), height: 24, rx: 4, fill: INK, opacity: 0.8 });
    mono(362, 116, '부모 span', { 'font-size': 13.5, fill: INK, 'font-weight': 700 });
    const sh = 120 * E(u, 1.0, 1.8), cx = 420 - sh;
    el('rect', { x: cx, y: 214, width: 200, height: 24, rx: 4, fill: WARN, opacity: fade(u, 0.9) });
    mono(cx + 110, 262, '자식 span', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 0.9) });
    if (sh > 10) { el('line', { x1: 360, y1: 170, x2: 360, y2: 270, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
      sub(360 - sh / 2, 300, '시계 오차', 1, { fill: BAD, 'font-weight': 700 }); }
    sub(480, 350, '자식이 부모보다 먼저 시작한 것처럼 보인다', fade(u, 1.9), { 'font-size': 15.5, fill: INK, 'font-weight': 700 });
    pill(480, 392, 'NTP로 시계를 맞춘다', GOOD, pop(u, 2.2), { fs: 14.5 }); }

  const quiz = [
    { q: 'trace 안의 span을 트리로 엮는 정보는 무엇인가?',
      o: ['spans 배열에 적힌 순서', '각 span의 references가 가리키는 부모 spanID', 'operationName의 앞부분'], a: 1,
      why: 'traceID는 소속만 정한다. references의 CHILD_OF a1 한 줄이 b2와 c3를 a1 아래에 매단다.' },
    { q: 'span.json에 endTime 필드가 없는 이유는 무엇인가?',
      o: ['Jaeger가 끝 시각을 모르기 때문이다', 'duration이 곧 끝 시각을 뜻하기 때문이다', 'startTime + duration으로 계산되기 때문이다'], a: 2,
      why: 'startTime 1700000000012000에 duration 820000µs를 더하면 끝 시각이 나온다. 둘 다 마이크로초 정수라 따로 둘 필요가 없다.' },
    { q: 'OpenTelemetry로 큐에 던지고 바로 리턴하는 작업을 원래 요청과 이을 때 쓰는 것은 무엇인가?',
      o: ['Link (Jaeger에서는 FOLLOWS_FROM)', '현재 컨텍스트에서 그냥 자식 span 열기', '부모와 같은 span_id 다시 쓰기'], a: 0,
      why: 'OpenTelemetry에는 refType이 없다. 기다리지 않는 관계는 Link로 적고, Jaeger는 이를 FOLLOWS_FROM으로 보여 준다.' },
    { q: 'Jaeger UI에서 span을 빨갛게 만드는 것은 무엇인가?',
      o: ['add_event("gateway_timeout")', 'set_status(ERROR)', 'set_attribute("amount", 1000)'], a: 1,
      why: 'event는 시점 기록일 뿐이다. Jaeger는 status=ERROR를 error=true tag로 바꿔 빨간 표시를 한다.' },
    { q: 'start_span만 부르고 end()를 빼먹은 span은 Jaeger에서 어떻게 보이는가?',
      o: ['길이가 끝없이 늘어난 막대로 보인다', '길이 0인 막대로 보인다', '아예 보이지 않는다'], a: 2,
      why: 'SDK는 끝난 span만 내보낸다. 실행해 보면 end() 전에는 내보낸 span이 0개, end() 뒤에는 1개였다.' },
  ];

  const summary = [
    'trace는 같은 traceID를 가진 span들이고, references가 부모를 가리켜 트리가 된다.',
    'span은 이름, 시작 시각, 길이, tag, log, 부모 참조로 이루어진다. 끝 시각은 계산한다.',
    '기다리는 호출은 CHILD_OF로, 기다리지 않는 관계는 OpenTelemetry의 Link로 적는다.',
    'span 이름은 패턴으로 짓고 값은 tag로 붙인다. end()를 빼먹은 span은 내보내지지 않는다.',
  ];
  const review = [
    { q: 'payment.charge가 UI에서 루트로 따로 뜨고 trace_id도 api와 다르다. 먼저 의심할 것은?',
      o: ['tag를 너무 많이 붙였다', 'payment 쪽에서 부모 컨텍스트를 이어받지 못했다', 'duration을 밀리초로 적었다'], a: 1,
      why: '부모 참조가 빠지면 새 trace의 루트로 시작한다. references가 없으니 트리에 매달릴 곳이 없다.' },
    { q: 'operation 목록에 charge-{user_id} 꼴 이름이 유저 수만큼 쌓인다. 어떻게 고치는가?',
      o: ['span을 아예 만들지 않는다', '이름은 그대로 두고 인덱스를 늘린다', '이름은 charge로 고정하고 user_id는 tag로 붙인다'], a: 2,
      why: '이름이 하나로 고정되면 집계가 다시 된다. 특정 유저를 찾는 일은 user.id tag 검색이 맡는다.' },
    { q: '결제 실패 trace에서 몇 번째 재시도가 timeout 났는지와 실패 여부를 함께 보이려면?',
      o: ['add_event로 시점 기록을 남기고 set_status(ERROR)를 건다', 'user.id tag 값에 timeout을 적는다', 'operation 이름을 payment.timeout으로 바꾼다'], a: 0,
      why: '재시도 같은 사건은 timestamp가 붙는 event가 맞고, 실패 표시는 status가 맡는다. 이름이나 tag에 섞으면 검색과 집계가 흐려진다.' },
  ];

  R.page({ title: 'Trace / Span 모델', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
