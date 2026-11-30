/* I-1-1 Trace란 무엇인가 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, card, mono, sub, lbl, pill, banner, grow, fly, dot, server, person, cross, check, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, WARN, INFO } = C;

  const TID = '5b8aa5a2d2c872e8321cf37308d69df2', SID = '051581bf3cb55c13';
  // 다섯 서비스와 각자의 로그 (페이지 로그 그대로, 시각은 14:02:01 이후 밀리초)
  const X = [104, 292, 480, 668, 856];
  const SV = [
    { n: 'gateway', lines: ['.000 POST /checkout', '     user=u123'], at: 1 },
    { n: 'order', lines: ['.010 orderId=o9', '     created'], at: 2 },
    { n: 'inventory', lines: ['.050 i1 ok', '.090 i2 SLOW 38ms'], at: 2, bad: 1 },
    { n: 'payment', lines: ['.100 charge 15000', '     OK'], at: 3 },
    { n: 'notification', lines: ['.135 email queued', '     user=u123'], at: 3 },
  ];
  const PW = 176;
  function paper(x, y, w, h, o) { o = o || {};
    el('path', { d: `M${x},${y} H${x + w - 14} L${x + w},${y + 14} V${y + h} H${x} Z`, fill: PANEL, stroke: o.stroke || GRID, 'stroke-width': o.sw || 1.8, opacity: o.op ?? 1 });
    el('path', { d: `M${x + w - 14},${y} V${y + 14} H${x + w}`, fill: 'none', stroke: o.stroke || GRID, 'stroke-width': 1.5, opacity: o.op ?? 1 }); }
  // 글자를 f(0→1) 만큼 타이핑
  function typed(x, y, s, f, a) { const n = Math.round(s.length * clamp(f)); if (n > 0) mono(x, y, s.slice(0, n), a); }
  function svcCard(cx, cy, name, o) { o = o || {};
    card(cx, cy, PW, 38, { rx: 8, text: name, fs: 15, fw: 700, stroke: o.stroke || INK, fill: o.fill, s: o.s, op: o.op, color: o.color }); }
  // 서비스 다섯 개와 로그 종이. show(i) → 그 서비스 로그를 얼마나 보일지(0→1)
  function logs(y, show, o) { o = o || {};
    SV.forEach((s, i) => { const x = X[i] - PW / 2;
      svcCard(X[i], y, s.n, { stroke: o.cardStroke ? o.cardStroke(i) : INK });
      paper(x, y + 30, PW, 92, { stroke: o.paperStroke ? o.paperStroke(i) : GRID });
      const f = show(i);
      s.lines.forEach((ln, j) => typed(x + 10, y + 62 + j * 24, ln, f * 2 - j, { 'font-size': 13.5, fill: s.bad && j === s.bad ? BAD : INK, 'font-weight': s.bad && j === s.bad ? 700 : 400 })); }); }

  // 1. 모놀리스 로그 → 다섯 서비스로 흩어진 로그
  function s1(t, c) { const { k, u } = c;
    if (k === 0) {
      server(170, 170, '모놀리스 서버 1대', { lamp: ACC, s: pop(u, 0.1) });
      paper(330, 110, 600, 120, { stroke: INK });
      mono(350, 140, 'app.log', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.3) });
      const gx = lerp(350, 860, E(u, 1.6, 2.5));
      if (u > 1.6) el('rect', { x: 344, y: 164, width: gx - 344, height: 50, rx: 4, fill: ACCBG });
      typed(350, 180, '[14:02:01] POST /checkout user=u123', seg(u, 0.4, 1.3), { 'font-size': 15 });
      typed(350, 206, '  → DB query → 200 OK (142ms)', seg(u, 1.0, 1.8), { 'font-size': 15 });
      if (u > 1.6) {
        el('circle', { cx: gx, cy: 189, r: 16, fill: 'none', stroke: ACC, 'stroke-width': 3 }); el('line', { x1: gx + 11, y1: 200, x2: gx + 24, y2: 213, stroke: ACC, 'stroke-width': 4, 'stroke-linecap': 'round' }); }
      pill(480, 300, 'grep "POST /checkout" app.log', ACC, pop(u, 1.4), { mono: true, fs: 14 });
      sub(480, 346, '한 파일에 142ms 전 과정이 시간순으로 있다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    // k ≥ 1: 서비스 다섯 개로 쪼개진다
    const split = k === 1 ? E(u, 0.1, 1.0) : 1;
    SV.forEach((s, i) => { if (split < 1) svcCard(lerp(480, X[i], split), 70, s.n, { s: 0.6 + 0.4 * split }); });
    if (split >= 1) logs(70, (i) => (SV[i].at < k ? 1 : SV[i].at === k ? seg(u, 0.4 + (i % 2) * 0.5, 1.6 + (i % 2) * 0.5) : 0),
      { paperStroke: (i) => (k >= 2 && SV[i].bad ? BAD : GRID) });
    if (k === 1) sub(480, 250, '로그 파일 1개 → 5개, gateway는 142ms 총합만 안다', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    // 각 종이 아래: 이 줄이 어느 요청인가?
    if (k >= 2) SV.forEach((s, i) => mono(X[i], 218, 'trace = ?', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700, opacity: k === 2 ? fade(u, 1.2 + i * 0.1) : 1 }));
    if (k === 2) { el('rect', { x: X[2] - PW / 2 + 4, y: 140, width: PW - 8, height: 24, rx: 5, fill: 'none', stroke: BAD, 'stroke-width': 2, opacity: fade(u, 1.6) });
      mono(X[2], 164 + 120, 'i2가 38ms로 느리다', { 'font-size': 14, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700, opacity: fade(u, 1.9) }); }
    if (k === 3) { // 같은 user=u123 이 두 곳에 — 사용자일 뿐 요청이 아니다
      [0, 4].forEach((i) => el('rect', { x: X[i] - PW / 2 + 45, y: 141, width: 82, height: 22, rx: 5, fill: 'none', stroke: WARN, 'stroke-width': 2.5, opacity: fade(u, 1.5) }));
      const f = E(u, 1.7, 2.5);
      if (f > 0) el('path', { d: `M${X[0] + 10},${163} Q480,${163 + 150 * f} ${lerp(X[0] + 10, X[4] - 10, f)},${163}`, fill: 'none', stroke: WARN, 'stroke-width': 2.2, 'stroke-dasharray': '6 6' });
      sub(480, 300, 'user=u123은 사람을 가리킬 뿐, 요청 하나를 가리키지 않는다', fade(u, 2.0), { 'font-size': 15, fill: WARN, 'font-weight': 700 }); }
    if (k === 4) { // 종이 사이를 이으려 해도 열쇠가 없다
      for (let i = 0; i < 4; i++) { const a = X[i] + PW / 2, b = X[i + 1] - PW / 2, f = E(u, 0.2 + i * 0.25, 0.7 + i * 0.25);
        grow(a, 150, lerp(a, b, 0.5), 150, f, BAD, { plain: true, dash: '4 4' }); if (f >= 1) cross((a + b) / 2, 150, 7, pop(u, 0.7 + i * 0.25)); }
      banner(480, 300, '142ms 중 38ms는 어디서 쓰였나?', pop(u, 1.5));
      sub(480, 350, '줄들을 한 요청으로 묶을 ID, 곧 trace가 없다', fade(u, 2.0), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); } }

  // 2. traceId 하나가 모든 줄을 꿴다
  function hexBar(y, f, o) { o = o || {}; const w = 24, g = 3, x0 = 480 - (32 * (w + g) - g) / 2;
    [...TID].forEach((ch, i) => { const on = clamp(f * 32 - i); if (on <= 0) return;
      card(x0 + i * (w + g) + w / 2, y, w, 34, { rx: 4, text: ch, fs: 15, mono: true, fw: 700, stroke: ACC, fill: ACCBG, color: ACC, s: 0.6 + 0.4 * on }); });
    return x0; }
  const STAMP = 'trace=5b8a..9df2';
  function s2(t, c) { const { k, u } = c;
    if (k === 0) {
      lbl(480, 44, '진입점이 만드는 trace_id', fade(u, 0.1), { 'font-size': 16 });
      const x0 = hexBar(100, seg(u, 0.2, 1.6));
      // 2칸 = 1 byte 눈금
      for (let b = 0; b < 16; b++) { const f = fade(u, 1.6 + b * 0.03); const bx = x0 + b * 54; el('path', { d: `M${bx + 2},126 V132 H${bx + 49} V126`, fill: 'none', stroke: MUT, 'stroke-width': 1.5, opacity: f }); }
      lbl(480, 168, '16 byte = 32 hex, 길이 고정', fade(u, 1.9), { fill: ACC });
      sub(480, 214, '이 난수 하나가 요청 하나의 이름이 된다', fade(u, 2.2), { 'font-size': 15, fill: INK });
      pill(480, 300, 'UUID와 비슷한 크기, trace 전용 식별자', MUT, pop(u, 2.3), { fs: 14 });
      return; }
    pill(480, 26, 'trace_id ' + TID, ACC, 1, { mono: true, fs: 13.5 });
    // 도장 찍힘 시점: gateway k1, order·inventory k2, payment·notification k3
    const stampAt = (i) => SV[i].at;
    logs(96, () => 1, { paperStroke: (i) => (stampAt(i) < k || (stampAt(i) === k && u > 1.2) ? ACC : GRID), cardStroke: (i) => (stampAt(i) <= k ? ACC : INK) });
    if (k >= 3) { const f = k === 3 ? E(u, 1.5, 2.5) : 1; grow(X[0] + 80, 244, lerp(X[0] + 80, X[4] - 80, f), 244, f, ACC, { plain: true, sw: 3 }); }
    SV.forEach((s, i) => { const st = stampAt(i); if (st > k) { mono(X[i], 244, 'trace = ?', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700 }); return; }
      const sc = st === k ? pop(u, 1.0 + (i % 2) * 0.3) : 1; pill(X[i], 244, STAMP, ACC, sc, { mono: true, fs: 13.5, fill: ACCBG }); });
    // 값이 서비스 사이를 흐른다
    if (k === 1) fly(480, 26, X[0], 244, seg(u, 0.2, 1.0), STAMP, { mono: true });
    if (k === 2) { dot([[X[0], 96], [X[1], 96], [X[2], 96]], seg(u, 0.1, 1.0), ACC, 7);
      el('rect', { x: X[2] - PW / 2 + 4, y: 166, width: PW - 8, height: 24, rx: 5, fill: 'none', stroke: BAD, 'stroke-width': 2, opacity: fade(u, 1.7) }); }
    if (k === 3) dot([[X[2], 96], [X[3], 96], [X[4], 96]], seg(u, 0.1, 1.0), ACC, 7);
    if (k === 3) sub(480, 300, '묶인 서비스 3개 → 5개, 한 줄기로 이어졌다', fade(u, 2.2), { 'font-size': 15, fill: ACC, 'font-weight': 700 });
    if (k === 4) { // 검색창 하나로 요청 전체 조회
      el('rect', { x: 170, y: 286, width: 620, height: 44, rx: 22, fill: PANEL, stroke: INK, 'stroke-width': 2 });
      tx(196, 314, 'Jaeger 검색', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      typed(290, 314, TID, seg(u, 0.2, 1.2), { 'font-size': 15, fill: ACC, 'font-weight': 700 });
      pill(480, 372, '5개 서비스 · 6줄이 한 묶음 · 병목 inventory itemId=i2', BAD, pop(u, 1.6), { fs: 14 }); } }

  // 3. traceparent 헤더로 다음 서비스에 이어 붙인다
  const DS = [['order-service', 92], ['inventory-service', 196], ['payment-service', 300]];
  const HDR = [['00', 'version', 2], [TID, 'trace-id (32 hex)', 32], [SID, 'parent-id (16 hex)', 16], ['01', 'flags', 2]];
  function header(y, f, o) { o = o || {}; const fs = 14, pr = mono(0, -200, '0000000000', { 'font-size': fs, opacity: 0 }), m = pr.getComputedTextLength ? pr.getComputedTextLength() / 10 : 0, cw = m > 0 ? m : fs * 0.6, str = HDR.map((h) => h[0]).join('-'), x0 = 480 - (str.length * cw) / 2 - 56;
    mono(x0, y, 'traceparent:', { 'font-size': fs, fill: MUT, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(f, 0) });
    let x = x0 + 8; HDR.forEach(([s, name], i) => { const g = seg(f, i * 0.2, i * 0.2 + 0.35), col = [MUT, ACC, WARN, GOOD][i];
      if (g > 0) { mono(x, y + (1 - g) * -30, s, { 'font-size': fs, fill: col, 'font-weight': 700, opacity: g });
        if (o.labels) { const cx = x + (s.length * cw) / 2; el('line', { x1: x, y1: y + 8, x2: x + s.length * cw, y2: y + 8, stroke: col, 'stroke-width': 2.5, opacity: g }); tx(cx, y + 28, name, { 'text-anchor': 'middle', 'font-size': 13.5, fill: col, 'font-weight': 700, opacity: g }); } }
      x += s.length * cw; if (i < 3) { if (g > 0) mono(x, y, '-', { 'font-size': fs, fill: INK, opacity: g }); x += cw; } }); }
  function s3(t, c) { const { k, u } = c, gx = 340, gy = 196;
    person(70, gy, '사용자', {});
    card(gx, gy, 280, 176, { rx: 12, stroke: ACC, sw: 2.5, s: k === 0 ? pop(u, 0.1) : 1 });
    lbl(gx, gy - 66, 'gateway (FastAPI)', k === 0 ? fade(u, 0.3) : 1, { 'font-size': 16 });
    const on = k >= 1, chipCol = on ? GOOD : INK;
    card(gx, gy - 30, 250, 30, { rx: 15, text: '수신 · FastAPIInstrumentor', fs: 13.5, stroke: chipCol, color: chipCol, s: k === 0 ? pop(u, 0.6) : 1 });
    card(gx, gy + 8, 250, 30, { rx: 15, text: '송신 · HTTPXClientInstrumentor', fs: 13.5, stroke: chipCol, color: chipCol, s: k === 0 ? pop(u, 1.0) : 1 });
    if (k === 0) sub(gx, gy + 110, '서버 쪽·클라이언트 쪽 두 방향이 다 필요하다', fade(u, 1.6), { 'font-size': 14.5, fill: INK });
    if (on) { [gy - 30, gy + 8].forEach((y, i) => check(gx - 108, y, 7, k === 1 ? pop(u, 0.3 + i * 0.3) : 1));
      mono(gx, gy + 56, 'tracer "checkout-gateway"', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: k === 1 ? fade(u, 1.2) : 1 }); }
    if (k === 1) sub(gx, gy + 110, 'instrument 두 줄이 헤더 추출·주입을 모두 맡는다', fade(u, 1.6), { 'font-size': 14.5, fill: INK });
    // 들어온 요청 → root span
    if (k >= 2) { if (k === 2) { dot([[100, gy], [gx - 140, gy]], seg(u, 0.1, 0.8), ACC, 7); pill(150, gy - 60, 'POST /checkout', ACC, pop(u, 0.2), { mono: true, fs: 13.5 }); }
      const f = k === 2 ? E(u, 0.8, 1.8) : 1; el('rect', { x: gx - 120, y: gy + 72, width: 240 * f, height: 14, rx: 4, fill: ACC });
      if (k === 2) { mono(gx, gy + 112, 'root span · parent 없음', { 'font-size': 14, 'text-anchor': 'middle', fill: INK, 'font-weight': 700, opacity: fade(u, 1.6) });
        pill(480, 380, 'trace_id ' + TID + ' 발급', ACC, pop(u, 2.0), { mono: true, fs: 13.5 }); } }
    // 헤더 조립
    if (k >= 3) header(372, k === 3 ? seg(u, 0.2, 1.9) : 1, { labels: k === 3 });
    // 다운스트림 세 서비스
    DS.forEach(([n, y], i) => { const vis = k >= 4 ? 1 : 0.35;
      card(820, y, 196, 58, { rx: 10, stroke: k >= 5 ? ACC : INK, sw: 2, op: vis });
      lbl(820, y - 4, n, vis, { 'font-size': 15 });
      if (k >= 5) { mono(820, y + 18, 'parent ' + SID.slice(0, 4) + '…' + SID.slice(-4), { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: k === 5 ? fade(u, 0.4 + i * 0.25) : 1 }); }
      if (k === 4) fly(gx + 140, gy, 640, y,seg(u, 0.2 + i * 0.35, 1.2 + i * 0.35), 'traceparent', { mono: true, stay: true }); });
    if (k === 4) sub(480, 40, '애플리케이션 코드는 헤더를 한 줄도 다루지 않는다', fade(u, 2.0), { 'font-size': 14.5, fill: INK });
    if (k === 5) { DS.forEach(([n, y], i) => { const f = E(u, 1.0 + i * 0.2, 1.8 + i * 0.2); if (f > 0) el('path', { d: `M${gx + 120},${gy + 79} C620,${gy + 79} 640,${y} ${lerp(gx + 120, 722, f)},${lerp(gy + 79, y, f)}`, fill: 'none', stroke: ACC, 'stroke-width': 2.2, 'stroke-dasharray': f < 1 ? '5 5' : null }); });
      sub(480, 30, '받는 쪽 SDK는 헤더의 parent-id를 부모로 삼는다, 헤더가 끊기면 trace도 끊긴다', fade(u, 2.0), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); } }

  // 4. Gantt 차트 — 막대 길이가 duration
  // 시작 시각은 페이지 로그 시각(작업이 끝날 때 찍힌 줄)에서 거꾸로 잡았다. 길이는 페이지 값 그대로
  const ROWS = [['POST /checkout', 0, 142], ['order:create', 0, 10], ['inventory:check[i1]', 45, 5], ['inventory:check[i2]', 52, 38], ['payment:charge', 90, 10], ['notification:email', 127, 8]];
  const GX = 300, GW = 590, gX = (ms) => GX + (ms / 142) * GW;
  function s4(t, c) { const { k, u } = c;
    if (k === 4) { // 도구가 만드는 차이
      lbl(480, 60, '같은 결론(병목 = inventory i2)에 이르는 비용', fade(u, 0.1), { 'font-size': 17 });
      tx(110, 152, '로그 대조', { 'font-size': 16, 'font-weight': 700 }); tx(110, 176, 'Slack 5명', { 'font-size': 13.5, fill: MUT });
      hbar(260, 142, 560, 3600, 3600, { u: E(u, 0.3, 1.3), col: BAD, text: '1시간', h: 26 });
      tx(110, 252, 'trace 검색', { 'font-size': 16, 'font-weight': 700 }); tx(110, 276, '혼자', { 'font-size': 13.5, fill: MUT });
      hbar(260, 242, 560, 30, 3600, { u: E(u, 1.0, 1.6), col: GOOD, text: '30초', h: 26 });
      sub(480, 352, 'trace_id 검색 한 번이 사람 다섯의 대조 작업을 대신한다', fade(u, 1.9), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    // 시간축
    el('line', { x1: GX, y1: 330, x2: GX + GW, y2: 330, stroke: MUT, 'stroke-width': 1.8 });
    [0, 50, 100, 142].forEach((v) => { el('line', { x1: gX(v), y1: 330, x2: gX(v), y2: 336, stroke: MUT }); mono(gX(v), 354, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    ROWS.forEach(([n, st, d], i) => { const y = 48 + i * 46, vis = i === 0 || k >= 1;
      const g = i === 0 ? (k === 0 ? E(u, 0.3, 1.5) : 1) : k === 1 ? E(u, 0.2 + (i - 1) * 0.35, 0.7 + (i - 1) * 0.35) : k >= 1 ? 1 : 0;
      if (!vis) return;
      if (i > 0) { el('path', { d: `M50,${y - 30} V${y} H62`, fill: 'none', stroke: GRID, 'stroke-width': 1.5, opacity: g > 0 ? 1 : 0 }); }
      mono(i === 0 ? 40 : 70, y + 5, n, { 'font-size': 14, fill: INK, 'font-weight': i === 0 ? 700 : 400, opacity: i === 0 ? 1 : fade(g, 0, 0.2) });
      const hot = i === 3 && k >= 2, col = i === 0 ? INK : hot ? BAD : ACC;
      if (g > 0) el('rect', { x: gX(st), y: y - 11, width: Math.max(3, (gX(st + d) - gX(st)) * g), height: 22, rx: 4, fill: col, opacity: i === 0 ? 0.85 : 1 });
      if (g >= 1) mono(i === 0 ? gX(st + d) - 8 : gX(st + d) + 8, y + 5, d + 'ms', { 'font-size': 14, 'font-weight': 700, fill: i === 0 ? PANEL : hot ? BAD : INK, 'text-anchor': i === 0 ? 'end' : 'start' }); });
    if (k === 0) sub(GX + GW / 2, 400, 'root span이 전체 폭(100%)을 차지한다', fade(u, 1.6), { 'font-size': 15, fill: INK });
    if (k === 1) sub(GX + GW / 2, 400, '자식 span 5개, 막대 길이가 곧 duration', fade(u, 2.2), { 'font-size': 15, fill: INK });
    if (k === 2) { const y = 48 + 3 * 46, a = gX(52), b = gX(90);
      el('path', { d: `M${a},${y - 18} V${y - 24} H${b} V${y - 18}`, fill: 'none', stroke: BAD, 'stroke-width': 2, opacity: fade(u, 0.6) });
      el('rect', { x: gX(45) - 3, y: 48 + 2 * 46 - 14, width: gX(50) - gX(45) + 6, height: 28, rx: 5, fill: 'none', stroke: WARN, 'stroke-width': 2.2, opacity: fade(u, 1.2) });
      sub(GX + GW / 2, 400, '같은 inventory 인데 i1은 5ms, i2는 38ms · 38 / 142 = 27%', fade(u, 1.5), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
    if (k === 3) { const y = 48 + 3 * 46; grow(gX(90) + 52, y, 752, y, E(u, 0.2, 0.8), BAD, { plain: true });
      card(845, y, 180, 66, { rx: 10, stroke: BAD, sw: 2, s: pop(u, 0.7) });
      tx(845, y - 6, '원인: i2 조회', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.9) });
      tx(845, y + 18, '쿼리·캐시 점검', { 'text-anchor': 'middle', 'font-size': 14, fill: INK, opacity: fade(u, 1.1) });
      sub(GX + GW / 2, 400, '병목이 정해지면 다음 할 일도 바로 정해진다', fade(u, 1.6), { 'font-size': 15, fill: INK }); } }

  const quiz = [
    { q: 'MSA로 쪼갠 뒤 inventory의 "i2 SLOW 38ms" 줄이 gateway의 /checkout 요청과 같은 요청인지 알 수 없는 이유는 무엇인가?',
      o: ['inventory 로그에 시각이 찍히지 않아서', '줄들을 한 요청으로 묶을 공통 ID가 없어서', 'user=u123이 서비스마다 다르게 찍혀서'], a: 1,
      why: '서비스 다섯이 각자 자기 줄만 남기고, user=u123은 사람을 가리킬 뿐이다. 요청 하나를 가리키는 ID가 없으면 142ms 중 38ms가 어디서 왔는지 이을 수 없다.' },
    { q: 'trace_id는 어디서 만들어지고 어떤 모양인가?',
      o: ['서비스마다 각자 만드는 8 byte 값', 'Jaeger가 검색할 때 붙이는 번호', '진입점이 한 번 만드는 16 byte(32 hex) 값'], a: 2,
      why: '진입점이 32 hex 난수를 하나 만들고, 다운스트림은 전달받은 같은 값을 자기 로그에 그대로 찍는다.' },
    { q: 'traceparent 00-5b8a…9df2-051581bf3cb55c13-01에서 세 번째 조각 051581bf3cb55c13은 무엇인가?',
      o: ['보낸 쪽의 현재 span ID로, 받는 쪽 span의 부모가 된다', '받는 쪽이 새로 쓸 trace_id', '수집 여부를 알리는 플래그'], a: 0,
      why: '네 조각은 version-trace-id-parent-id-flags 순서다. 세 번째 16 hex가 보낸 쪽 span이고, 받는 SDK는 이것을 부모로 삼는다.' },
    { q: 'Gantt 차트에서 병목을 바로 알아볼 수 있는 근거는 무엇인가?',
      o: ['span 이름이 시작 시각 순으로 정렬돼서', '막대 길이가 그 span의 duration이라서', '서비스마다 막대 색이 달라서'], a: 1,
      why: '막대 길이가 곧 걸린 시간이다. i2 막대가 38ms로 전체 142ms의 27%를 차지해 다른 막대보다 눈에 띄게 길다.' },
  ];

  const summary = [
    'MSA에서는 한 요청의 로그가 5개 서비스에 흩어져, 어느 줄이 같은 요청인지 알 수 없다.',
    '진입점이 32 hex의 trace_id를 하나 만들고, 모든 서비스가 그 값을 자기 로그에 찍는다.',
    'trace_id는 traceparent 헤더에 실려 다음 서비스로 가고, 받는 쪽은 보낸 span을 부모로 삼는다.',
    'Gantt 차트는 막대 길이가 duration이라 142ms 중 i2 조회 38ms가 병목임이 바로 보인다.',
  ];
  const review = [
    { q: 'httpx 대신 직접 만든 소켓 클라이언트로 inventory를 불렀더니 Jaeger에서 inventory span만 따로 떨어져 보인다. 먼저 의심할 것은?',
      o: ['그 호출에 traceparent 헤더가 실리지 않았다', 'inventory 서버의 시계가 어긋났다', 'trace_id가 32자라 너무 길다'], a: 0,
      why: 'HTTPXClientInstrumentor는 httpx 호출에만 헤더를 넣는다. 헤더가 없으면 받는 쪽은 부모를 못 찾고 새 trace를 시작한다.' },
    { q: '같은 사용자 u123이 결제를 동시에 두 번 눌렀다. 두 요청의 로그를 정확히 나누려면 무엇으로 검색해야 하나?',
      o: ['user=u123', 'orderId=o9', '요청마다 진입점이 새로 만든 trace_id'], a: 2,
      why: 'user=u123은 두 요청에 똑같이 찍힌다. 진입점이 요청마다 새로 만드는 trace_id만 두 흐름을 갈라 준다.' },
    { q: 'Gantt 차트에서 root는 142ms이고 자식 가운데 i2 막대만 38ms다. 다음 행동으로 알맞은 것은?',
      o: ['gateway 서버 대수를 늘린다', 'inventory의 i2 조회 쿼리와 캐시를 살핀다', '다섯 서비스 로그를 시간순으로 다시 맞춘다'], a: 1,
      why: '막대 하나가 전체의 27%를 쓰고 있으니 그 경로만 보면 된다. 로그 대조는 trace가 이미 대신해 줬다.' },
  ];

  R.page({ title: 'trace로 묶이는 요청', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
