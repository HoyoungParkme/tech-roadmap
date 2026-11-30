/* I-1-1 분산 추적이란 무엇인가 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 한 프로세스의 스택 프레임 → 서비스마다 흩어진 로그 → traceparent 헤더로 이어진 4 hop → span 폭포수.
 * 숫자는 페이지 코드와 STEPS 데이터(hops 의 duration·offset, 로그 시각)에서만 읽는다. 폭포수 시간은 예시 값. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, WARN, INFO, INFOBG } = C;

  // =========================================================
  // 1. 모놀리스 — 호출이 스택 프레임으로 쌓인다
  // =========================================================
  const FX = 250, FW = 330, FH = 46, FY = (i) => 318 - i * 58;
  function frame(i, text, o) { o = o || {}; const s = o.s ?? 1; if (s <= 0.02) return;
    card(FX, FY(i), FW, FH, { rx: 8, text, fs: 15, mono: true, fw: 700, stroke: o.stroke || INK, fill: o.fill || PANEL, color: o.color || INK, s, op: o.op }); }
  function depth(n, op) { // 오른쪽 위 계기: 스택 깊이
    card(720, 92, 300, 92, { rx: 12, stroke: GRID, sw: 1.5, op });
    tx(588, 74, '스택 깊이', { 'font-size': 14, fill: MUT, 'font-weight': 600, opacity: op });
    mono(588, 116, String(Math.round(n)), { 'font-size': 34, 'font-weight': 800, fill: ACC, opacity: op });
    for (let i = 0; i < 3; i++) el('rect', { x: 650 + i * 52, y: 92, width: 44, height: 22, rx: 4, fill: i < Math.round(n) ? ACC : SOFT, opacity: op }); }
  function s1(t, c) { const { k, u } = c;
    zone(40, 36, 420, 352, 'checkout 프로세스 하나 (app.go)', { stroke: GRID, fill: SOFT });
    el('line', { x1: FX - FW / 2 - 10, y1: FY(0) + FH / 2 + 10, x2: FX + FW / 2 + 10, y2: FY(0) + FH / 2 + 10, stroke: MUT, 'stroke-width': 3 });
    sub(FX, FY(0) + FH / 2 + 30, '스택 바닥', 1);
    const f0s = k === 0 ? pop(u, 0.2) : 1;
    frame(0, 'handleCheckout("42")', { s: f0s, stroke: k === 2 ? WARN : INK });
    if (k === 0) { // validateCart 가 올라갔다가 nil 을 돌려주고 내려간다
      const up = pop(u, 0.9), gone = fade(u, 2.0, 0.4);
      frame(1, 'validateCart("42")', { s: up * (1 - 0.15 * gone), op: 1 - gone, stroke: INFO });
      if (u > 2.0) fly(FX + 120, FY(1), FX + 120, FY(0) - 6, seg(u, 2.0, 2.6), 'nil', { mono: true, fill: GOOD });
      depth(u < 0.9 ? 1 : u < 2.2 ? 2 : 1, fade(u, 0.4));
      pill(720, 200, '네트워크 hop 0개', ACC, pop(u, 1.4), { fs: 15 });
      sub(720, 240, '함수 호출 = 같은 메모리 안의 점프', fade(u, 1.7), { 'font-size': 14.5 });
      return; }
    // k ≥ 1 : chargePayment 프레임
    const bad = k >= 2;
    frame(1, 'chargePayment("42", 1000)', { s: k === 1 ? pop(u, 0.3) : 1, stroke: bad ? BAD : INK, fill: bad ? BADBG : PANEL, color: bad ? BAD : INK });
    if (k === 1) { depth(lerp(1, 2, E(u, 0.4, 1.0)), 1);
      grow(FX + FW / 2 + 8, FY(0), FX + FW / 2 + 8, FY(1) + 18, E(u, 0.6, 1.3), ACC);
      sub(720, 210, '호출 경로 = 프레임 쌓인 순서', fade(u, 1.4), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      pill(720, 252, 'handleCheckout → chargePayment', INFO, pop(u, 1.8), { fs: 14, mono: true }); return; }
    if (k === 2) { depth(2, 1);
      fly(FX + 60, FY(1) - 30, 690, 236, seg(u, 0.3, 1.2), 'errors.New("card declined")', { mono: true, fill: BAD, stay: true });
      card(720, 300, 300, 52, { rx: 10, stroke: BAD, sw: 2, s: pop(u, 1.4), text: '실패 위치 = checkout.go:23', fs: 15, mono: true, color: BAD });
      sub(720, 352, '실패한 코드가 같은 바이너리 안에 있다', fade(u, 1.9), { 'font-size': 14.5 });
      return; }
    // k === 3 : runtime 이 경로를 찍는다
    const L = [['panic: card declined', '#f87171'], 'goroutine 1 [running]:', 'main.chargePayment(...)', '    /app/checkout.go:23 +0x45', 'main.handleCheckout(...)', '    /app/checkout.go:14 +0x9c'];
    const shown = lerp(0, 6, E(u, 0.2, 2.0));
    terminal(486, 46, 444, 196, L, shown, { title: 'go run · 패닉 출력' });
    if (shown > 3.9) grow(500, 46 + 44 + 3 * 22 - 5, FX + FW / 2 + 6, FY(1), E(u, 1.5, 2.0), BAD, { sw: 2 });
    if (shown > 5.9) grow(500, 46 + 44 + 5 * 22 - 5, FX + FW / 2 + 6, FY(0), E(u, 2.0, 2.4), INFO, { sw: 2 });
    banner(708, 300, 'stack trace 한 장 = 호출 경로 전부', pop(u, 2.2));
    sub(708, 350, '파일:줄 번호까지 붙어 나온다 · trace 불필요', fade(u, 2.4), { 'font-size': 14.5 }); }

  // =========================================================
  // 2. 마이크로서비스 — 로그가 서비스마다 따로 논다
  // =========================================================
  const SV = ['api', 'cart', 'payment', 'ledger'], SX = [130, 360, 590, 820];
  const LOGS = [
    [['12:04:31 INFO', MUT], ['POST /checkout'], ['user_id=42', ACC], ['12:04:32 ERROR 500', BAD]],
    [['12:04:31 INFO', MUT], ['GET /cart/42 items=3'], ['12:04:31 INFO', MUT], ['cart fetched ok']],
    [['12:04:31 INFO', MUT], ['charge() called'], ['12:04:32 ERROR', BAD], ['card declined', BAD]],
    [['12:04:30 INFO', MUT], ['reconcile started'], ['12:04:33 INFO', MUT], ['reconcile done']],
  ];
  const TIMES = [[31, 32], [31, 31.2], [31, 32], [30, 33]];
  function logCard(i, u, fresh) { const x = SX[i] - 110, y = 104;
    const s = fresh ? pop(u, 0.2) : 1;
    card(SX[i], 66, 170, 44, { rx: 10, text: SV[i] + '-service', fs: 15, fw: 800, stroke: i === 2 ? BAD : INK, s });
    if (s < 0.5) return;
    el('rect', { x, y, width: 220, height: 118, rx: 8, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    LOGS[i].forEach(([s0, col], j) => mono(x + 12, y + 24 + j * 25, s0, { 'font-size': 13.5, fill: col || INK, 'font-weight': col && col !== MUT ? 700 : 400, opacity: fresh ? fade(u, 0.5 + j * 0.3) : 1 })); }
  function s2(t, c) { const { k, u } = c;
    for (let i = 0; i <= Math.min(k, 3); i++) logCard(i, u, i === k);
    for (let i = 1; i <= Math.min(k, 3); i++) { const xa = SX[i - 1] + 86, xb = SX[i] - 86, f = i === k ? E(u, 0.4, 1.0) : 1;
      el('line', { x1: xa, y1: 66, x2: lerp(xa, xb, f), y2: 66, stroke: OFF, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });
      if (f > 0.9) { el('circle', { cx: (xa + xb) / 2, cy: 66, r: 13, fill: PANEL, stroke: BAD, 'stroke-width': 2 }); lbl((xa + xb) / 2, 71, '?', 1, { fill: BAD }); } }
    if (k === 0) { pill(SX[0], 262, '누구 요청인지는 안다', ACC, pop(u, 1.6), { fs: 14 });
      sub(480, 330, '단서는 api 로그의 user_id 하나뿐', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 1) { pill(245, 262, '요청을 잇는 공통 ID 없음', BAD, pop(u, 1.3), { fs: 14 });
      sub(480, 330, 'cart의 GET /cart/42가 이 요청이었는지 확인할 키가 없다', fade(u, 1.8), { 'font-size': 15 }); }
    if (k === 2) { card(SX[2], 280, 250, 64, { rx: 12, stroke: BAD, sw: 2, s: pop(u, 1.4), text: '42의 요청인가?\n다른 사람의 요청인가?', fs: 14.5, color: BAD });
      sub(SX[2], 336, '주인 모를 에러 (orphan)', fade(u, 1.9), { 'font-weight': 700, fill: BAD }); }
    if (k === 3) { // 시간대만 겹친다
      const X = (v) => 140 + (v - 30) * 240, y0 = 262;
      el('line', { x1: X(30), y1: y0 + 108, x2: X(33), y2: y0 + 108, stroke: MUT, 'stroke-width': 1.8 });
      [30, 31, 32, 33].forEach((v) => mono(X(v), y0 + 128, '12:04:' + v, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      SV.forEach((n, i) => { const yy = y0 + 10 + i * 24, op = fade(u, 0.3 + i * 0.25);
        tx(X(30) - 14, yy + 5, n, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'end', opacity: op });
        if (i === 3) el('line', { x1: X(30), y1: yy, x2: lerp(X(30), X(33), E(u, 0.9, 1.9)), y2: yy, stroke: WARN, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: op });
        else TIMES[i].forEach((v) => el('circle', { cx: X(v), cy: yy, r: 6 * pop(u, 0.4 + i * 0.25), fill: i === 2 && v === 32 ? BAD : INK })); });
      tx(X(33), y0 - 6, '시간대만 겹친다', { 'font-size': 15, 'font-weight': 700, fill: WARN, 'text-anchor': 'end', opacity: fade(u, 2.0) }); }
    if (k === 4) { ['① 42의 로그 줄은?', '② 이 ERROR의 주인은?', '③ ledger는 관련 있나?'].forEach((q, i) => {
        card(170 + i * 310, 284, 270, 50, { rx: 25, stroke: WARN, sw: 2, text: q, fs: 15, s: pop(u, 0.2 + i * 0.35) }); });
      sub(480, 336, 'grep · timestamp · user_id로 사람이 직접 맞춘다', fade(u, 1.4), { 'font-size': 15, fill: INK });
      banner(480, 380, 'hop이 4개를 넘으면 사실상 추적 포기', pop(u, 1.9)); } }

  // =========================================================
  // 3. trace_id — traceparent 헤더로 4 hop 을 잇는다
  // =========================================================
  const TP = ['00', 'abc1234567890def0123456789abc7c3', '1234abcd5678ef90', '01'];
  function hopRow(c, u, newly) { const hops = c.beat.hops || [], prev = (c.prev && c.prev.hops) || [];
    hops.forEach((h, i) => { const linked = /^linked/.test(h.state), was = prev[i] && /^linked/.test(prev[i].state), err = /err/.test(h.state);
      const f = linked && !was ? E(u, newly || 1.2, (newly || 1.2) + 0.5) : linked ? 1 : 0;
      card(SX[i], 74, 170, 50, { rx: 10, text: h.name, fs: 16, fw: 800, stroke: f > 0.5 ? (err ? BAD : ACC) : OFF, fill: f > 0.5 ? (err ? BADBG : ACCBG) : PANEL, color: f > 0.5 ? (err ? BAD : ACC) : MUT, sw: 2.5 });
      if (f > 0) pill(SX[i], 124, 'trace=abc…7c3', err ? BAD : ACC, f, { fs: 13.5, mono: true }); }); }
  function envelope(cx, cy, title, field, o) { o = o || {}; const s = o.s ?? 1; if (s <= 0.02) return;
    const g = R.G(cx, cy, s); el('rect', { x: -230, y: -56, width: 460, height: 112, rx: 10, fill: PANEL, stroke: o.stroke || INK, 'stroke-width': 2 }, g);
    el('path', { d: 'M-230,-56 L0,-20 L230,-56', fill: 'none', stroke: GRID, 'stroke-width': 1.5 }, g);
    tx(-212, 8, title, { 'font-size': 14, 'font-weight': 700, fill: MUT }, g);
    tx(-212, 38, 'traceparent:', { 'font-size': 14.5, 'font-weight': 700, class: 'mono' }, g);
    mono(-92, 38, field, { 'font-size': 14.5, 'font-weight': 700, fill: o.fcol || OFF }, g); }
  function s3(t, c) { const { k, u } = c;
    hopRow(c, u, k === 3 ? 1.6 : 1.2);
    for (let i = 1; i < 4; i++) el('line', { x1: SX[i - 1] + 86, y1: 74, x2: SX[i] - 86, y2: 74, stroke: GRID, 'stroke-width': 2.5 });
    if (k === 0) { envelope(300, 260, '들어온 요청 r.Header', '(없음)', { s: pop(u, 0.2) });
      grow(250, 204, 214, 100, E(u, 0.7, 1.2), ACC);
      pill(318, 160, 'Extract', ACC, pop(u, 0.8), { mono: true, fs: 14 });
      card(720, 260, 300, 70, { rx: 10, stroke: ACC, sw: 2, s: pop(u, 1.6), text: '헤더가 없으면\n새 trace_id를 만든다', fs: 15 }); return; }
    if (k === 1) { const calls = ['callDownstream(ctx, "http://cart/items")', 'callDownstream(ctx, "http://payment/charge")', 'callDownstream(ctx, "http://ledger/record")'];
      calls.forEach((s0, i) => { const y = 214 + i * 46, op = fade(u, 0.2 + i * 0.3);
        el('rect', { x: 150, y: y - 18, width: 520, height: 34, rx: 6, fill: SOFT, opacity: op });
        mono(166, y + 5, s0, { 'font-size': 14.5, opacity: op });
        el('rect', { x: 166 + 15 * 8.7 + 4, y: y - 14, width: 34, height: 26, rx: 4, fill: 'none', stroke: ACC, 'stroke-width': 2.2, opacity: fade(u, 1.0 + i * 0.2) }); });
      sub(800, 250, '같은 ctx를 3번 그대로', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      sub(800, 276, 'ctx가 trace_id의 운반체', fade(u, 1.7), { 'font-size': 14.5 });
      fly(SX[0], 150, SX[1], 150, seg(u, 0.6, 1.3), 'ctx', { mono: true }); return; }
    if (k === 2) { envelope(420, 262, 'req := http.NewRequestWithContext(ctx, …)', '— 아직 비어 있음', { s: pop(u, 0.3), fcol: WARN });
      sub(420, 350, 'ctx는 req 안에 있지만 헤더에는 아직 안 실렸다', fade(u, 1.4), { 'font-size': 15 }); return; }
    if (k === 3) { const full = '00-abc…7c3-1234abcd…-01', n = Math.round(full.length * E(u, 0.2, 1.1));
      envelope(330, 262, 'Inject(ctx, req.Header)', full.slice(0, n), { fcol: ACC, stroke: ACC });
      fly(330, 200, SX[2], 112, seg(u, 1.2, 1.9), 'traceparent', { mono: true });
      fly(330, 200, SX[3], 112, seg(u, 1.3, 2.0), 'traceparent', { mono: true });
      sub(760, 300, '이 순간 hop이 이어진다', fade(u, 2.1), { 'font-size': 15, 'font-weight': 700, fill: ACC }); return; }
    // k === 4 : 헤더 한 줄 해부 — 네 조각으로 갈라진다
    const lab = ['버전', 'trace_id · 16바이트 (32자리 hex)', 'span_id · 8바이트 (16자리 hex)', 'flags'], cw = 9.0, gap = 34 * E(u, 0.3, 1.2);
    const ws = TP.map((p) => p.length * cw), total = ws.reduce((a, b) => a + b, 0) + gap * 3; let x = 480 - total / 2;
    mono(480 - total / 2, 210, 'traceparent:', { 'font-size': 15, fill: MUT });
    if (gap < 14) { mono(480 - total / 2, 259, TP.join('-'), { 'font-size': 15, 'font-weight': 700 }); return; }
    TP.forEach((p, i) => { const col = [MUT, ACC, INFO, WARN][i];
      if (gap > 4) el('rect', { x: x - 6, y: 236, width: ws[i] + 12, height: 34, rx: 6, fill: PANEL, stroke: col, 'stroke-width': 2 });
      mono(x, 259, p, { 'font-size': 15, 'font-weight': 700, fill: col });
      if (i < 3) mono(x + ws[i] + gap / 2 - 4, 259, '-', { 'font-size': 15, fill: MUT });
      const lx = x + ws[i] / 2; sub(lx, i % 2 ? 300 : 326, lab[i], fade(u, 1.2 + i * 0.25), { fill: col, 'font-weight': 700, 'font-size': i === 0 || i === 3 ? 14 : 14 });
      x += ws[i] + gap; });
    sub(480, 370, 'W3C Trace Context 표준 한 줄 · ID 값은 예시', fade(u, 2.2), { 'font-size': 14.5 }); }

  // =========================================================
  // 4. span — hop 마다 시작·끝·태그를 남긴다 (Jaeger 폭포수)
  // =========================================================
  const WX = 290, WW = 610, WMAX = 1200, RY = (i) => 120 + i * 66;
  const WXp = (ms) => WX + (ms / WMAX) * WW;
  function axisW(op) { [0, 300, 600, 900, 1200].forEach((v) => { el('line', { x1: WXp(v), y1: 96, x2: WXp(v), y2: 360, stroke: GRID, 'stroke-dasharray': '3 5', opacity: op });
      mono(WXp(v), 88, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: op }); }); }
  function bar(i, h, f, o) { o = o || {}; if (f <= 0) return; const y = RY(i), x0 = WXp(h.offset), w = Math.max(3, (h.duration / WMAX) * WW * f), err = o.err;
    tx(WX - 14, y + 5, h.name, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end', class: 'mono', fill: err ? BAD : INK });
    el('rect', { x: x0, y: y - 13, width: w, height: 26, rx: 4, fill: err ? BAD : i === 0 ? INFO : ACC, opacity: 0.9 });
    const lab = Math.round(h.duration * Math.min(1, f)) + 'ms' + (err ? ' · ERROR' : ''), inside = (h.duration / WMAX) * WW > tw(lab, 14) + 20;
    mono(inside ? x0 + w - 8 : x0 + w + 8, y + 5, lab, { 'font-size': 14, 'font-weight': 700, 'text-anchor': inside ? 'end' : 'start', fill: inside ? PANEL : err ? BAD : INK }); }
  function s4(t, c) { const { k, u } = c, hops = c.beat.hops || [], prevN = (c.prev && c.prev.hops || []).length;
    axisW(k === 0 ? fade(u, 0.1) : 1);
    pill(150, 40, 'tracer("payment-service")', ACC, k === 0 ? pop(u, 0.2) : 1, { mono: true, fs: 14 });
    mono(930, 40, '시간 값은 예시', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    hops.forEach((h, i) => { const fresh = i >= prevN, f = fresh ? E(u, 0.4, 1.5) : 1, err = h.state === 'span-err';
      const errNow = err && !(c.prev && c.prev.hops[i] && c.prev.hops[i].state === 'span-err');
      bar(i, h, f, { err: err && (!errNow || u > 0.8) });
      if (i > 0 && f > 0) { el('path', { d: `M${WX - 4},${RY(0) + 13} V${RY(i)}`, stroke: OFF, 'stroke-width': 2, fill: 'none' }); } });
    if (k === 1) { const h = hops[1], x0 = WXp(h.offset), x1 = WXp(h.offset + h.duration);
      [[x0, 'Start', 0.4], [x1, 'End', 1.5]].forEach(([x, s0, a]) => { el('line', { x1: x, y1: RY(1) - 26, x2: x, y2: RY(1) + 26, stroke: INK, 'stroke-width': 2.5, opacity: fade(u, a) });
        mono(x, RY(1) + 44, s0, { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, a) }); });
      sub(620, RY(1) + 44, '부모는 ctx에서 · 끝 시각은 defer End', fade(u, 1.9), { 'font-size': 14.5 }); }
    if (k >= 2) { const at = [['user.id=42', 0], ['amount=1000', 1], ['card.brand=visa', 2]];
      let x = WXp(12) + 4; at.forEach(([s0, j]) => { const w = tw(s0, 13.5) + 22, s = k === 2 ? pop(u, 1.4 + j * 0.25) : 1;
        card(x + w / 2, RY(2) + 34, w, 24, { rx: 12, text: s0, fs: 13.5, mono: true, stroke: INFO, color: INFO, fill: INFOBG, s, op: k === 4 ? 0.5 : 1 }); x += w + 8; }); }
    if (k === 3) { const xe = WXp(12 + 820);
      el('path', { d: `M${xe},${RY(2) - 24} l8,8 l-8,8 l-8,-8 z`, fill: BAD, opacity: fade(u, 1.0) });
      mono(xe + 14, RY(2) - 24, 'event: exception', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.1) });
      pill(160, RY(3) + 24, 'status = Error', BAD, pop(u, 1.4), { mono: true, fs: 14 }); }
    if (k === 4) { const h = hops[2], x0 = WXp(h.offset), x1 = WXp(h.offset + h.duration), y = RY(2) - 30, f = E(u, 1.4, 2.0);
      if (f > 0) { el('path', { d: `M${x0},${y + 8} V${y} H${lerp(x0, x1, f)} V${y + 8}`, fill: 'none', stroke: BAD, 'stroke-width': 2.5 });
        mono((x0 + x1) / 2, y - 8, '가장 긴 hop · 820ms', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
      banner(480, 392, '어느 hop이 느리고 어디서 실패했는지 한눈에', pop(u, 2.1)); } }

  // 장면(Step)마다 확인 문제 하나
  const quiz = [
    { q: '모놀리스에서 결제 실패 위치를 바로 알 수 있는 이유는 무엇인가?',
      o: ['서비스마다 로그를 따로 남기기 때문이다', '모든 호출이 한 프로세스의 스택에 쌓여 stack trace가 경로를 보여 주기 때문이다', 'traceparent 헤더가 호출마다 붙기 때문이다'], a: 1,
      why: 'handleCheckout 위에 chargePayment가 쌓이고, 패닉이 나면 runtime이 checkout.go:23과 :14를 그대로 찍는다. 네트워크 hop이 0개라 경로가 한 장에 다 있다.' },
    { q: '서비스 4개로 나뉜 뒤 payment의 ERROR 로그만으로 알 수 없는 것은 무엇인가?',
      o: ['에러 메시지가 card declined라는 것', '에러가 12:04:32에 났다는 것', '그 에러가 user_id=42의 요청에서 났는지'], a: 2,
      why: 'payment 로그에는 메시지와 시각만 있고 요청을 잇는 공통 키가 없다. 같은 시각에 다른 요청이 있었을 수도 있다.' },
    { q: 'trace_id가 실제로 다음 서비스로 넘어가는 순간은 무엇인가?',
      o: ['Inject가 ctx의 trace_id를 traceparent 헤더에 써 넣을 때', 'NewRequestWithContext로 요청 객체를 만들 때', 'Extract로 들어온 헤더를 읽을 때'], a: 0,
      why: 'ctx를 품은 요청 객체만으로는 헤더가 비어 있다. Inject가 traceparent를 채워야 받는 서비스가 같은 trace_id를 꺼낸다.' },
    { q: '폭포수에서 payment.charge 막대가 820ms로 가장 길고 빨갛다. 이 정보는 어디서 왔는가?',
      o: ['UI가 서비스 로그를 시간순으로 합친 결과', 'payment span의 시작·끝 시각과 SetStatus·RecordError 기록', 'api 서버가 찍은 stack trace'], a: 1,
      why: 'tracer.Start와 defer span.End가 시작과 끝을 남기고, SetStatus(Error)와 RecordError가 그 span에 실패를 새긴다. UI는 그 기록을 막대로 그린다.' },
  ];

  const summary = [
    '모놀리스는 호출이 한 스택에 쌓여서 stack trace 한 장으로 실패한 줄까지 보인다.',
    '서비스가 넷으로 나뉘면 로그마다 키가 달라 한 요청의 줄을 이어 붙일 수 없다.',
    '입구에서 만든 trace_id를 traceparent 헤더로 넘기면 4 hop이 한 요청으로 묶인다.',
    'hop마다 span에 시작·끝 시각과 attribute를 남기면 폭포수에서 병목과 에러가 바로 보인다.',
  ];
  const review = [
    { q: '결제 실패 문의가 왔는데 payment 로그의 ERROR가 누구 요청인지 모른다. 먼저 갖출 것은?',
      o: ['요청 입구에서 trace_id를 만들어 모든 hop에 전파하기', 'payment 로그 레벨을 DEBUG로 올리기', '모든 서버 시계를 1초 단위로 맞추기'], a: 0,
      why: '로그를 더 남겨도 요청을 잇는 공통 키가 없으면 퍼즐은 그대로다. 같은 trace_id가 붙어야 4곳의 줄이 한 요청으로 묶인다.' },
    { q: 'trace_id는 잘 전파되는데 Jaeger에서 hop별 소요 시간이 보이지 않는다. 빠진 것은?',
      o: ['traceparent 헤더의 flags 값', 'hop마다 tracer.Start로 연 span과 End 호출', 'api 서비스의 stack trace'], a: 1,
      why: 'trace_id는 묶는 키일 뿐이다. 시작과 끝 시각은 hop마다 연 span이 End될 때 기록된다.' },
    { q: '폭포수에서 cart.fetch가 api 아래에 붙지 않고 다른 trace로 따로 떴다. 먼저 의심할 것은?',
      o: ['cart span의 duration이 너무 짧다', 'attribute를 너무 많이 붙였다', 'api가 cart를 부를 때 traceparent 헤더를 주입하지 않았다'], a: 2,
      why: '헤더가 없으면 cart는 Extract에서 새 trace_id를 만든다. 그러면 부모를 잃고 다른 trace로 따로 뜬다.' },
  ];

  R.page({ title: '분산 추적의 진화', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
