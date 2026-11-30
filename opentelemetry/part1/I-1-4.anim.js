/* I-1-4 3 Signals: Trace · Metric · Log — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cross, check, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const TS = '5b8a…9df2';
  function typed(x, y, s, f, a) { const n = Math.round(s.length * clamp(f)); if (n > 0) mono(x, y, s.slice(0, n), a); }
  const SIG = { T: ACC, M: INFO, L: WARN };

  // 1. 한 요청에서 세 신호가 함께 나온다
  const LY = { T: 100, M: 236, L: 360 };
  const HB = [50, 75, 100, 250, 500, 750];   // 기본 버킷 위 경계 일부 (실행 확인)
  function s1(t, c) { const { k, u } = c;
    // 왼쪽: 진입점
    card(110, 120, 190, 74, { rx: 10, stroke: INK, s: k === 0 ? pop(u, 0.2) : 1 });
    tx(110, 114, 'opentelemetry', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, class: 'mono' }); mono(110, 138, 'trace · metrics', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
    card(110, 300, 190, 74, { rx: 10, stroke: SIG.L, s: k === 0 ? pop(u, 0.7) : 1 });
    tx(110, 294, 'logging (표준)', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800 }); mono(110, 318, 'LoggingHandler', { 'font-size': 13.5, 'text-anchor': 'middle', fill: SIG.L });
    // 세 갈래
    [['T', 'Trace · 여정'], ['M', 'Metric · 집계'], ['L', 'Log · 이벤트']].forEach(([key, n], i) => { const f = k === 0 ? E(u, 1.0 + i * 0.3, 1.8 + i * 0.3) : 1, y = LY[key];
      grow(230, y, lerp(230, 940, f), y, f, SIG[key], { plain: true, sw: 2, dash: '3 6' }); tx(250, y - 12, n, { 'font-size': 14.5, 'font-weight': 800, fill: SIG[key], opacity: fade(f, 0.2, 0.3) }); });
    if (k === 0) return;
    // 세 진입점
    [['T', 'tracer'], ['M', 'meter'], ['L', 'logger']].forEach(([key, n], i) => pill(300, LY[key] + 22, n, SIG[key], k === 1 ? pop(u, 0.3 + i * 0.4) : 1, { mono: true, fs: 14, fill: PANEL }));
    if (k === 1) sub(620, 300, '같은 이름 "checkout" 으로 세 진입점을 만든다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k >= 2) { // counter 와 histogram
      const cnt = k < 4 ? 0 : k === 4 ? Math.round(tween(0, 1, u)) : 1, sc = k === 2 ? pop(u, 0.3) : 1;
      card(470, LY.M + 26, 150, 52, { rx: 8, stroke: SIG.M, s: sc }); mono(470, LY.M + 20, 'checkout.requests', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: sc });
      mono(470, LY.M + 42, String(cnt), { 'font-size': 18, 'text-anchor': 'middle', fill: SIG.M, 'font-weight': 800, opacity: sc });
      HB.forEach((b, i) => { const x = 580 + i * 58, h = k >= 4 && b === 250 ? (k === 4 ? 30 * E(u, 1.3, 1.6) : 30) : 0, s2 = k === 2 ? fade(u, 0.8 + i * 0.1) : 1;
        el('rect', { x, y: LY.M + 4, width: 50, height: 46, rx: 4, fill: 'none', stroke: GRID, 'stroke-width': 1.5, opacity: s2 });
        if (h) el('rect', { x: x + 2, y: LY.M + 48 - h, width: 46, height: h, rx: 3, fill: SIG.M });
        mono(x + 25, LY.M + 68, '≤' + b, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: s2 }); });
      tx(580, LY.M - 12, 'checkout.latency (ms)', { 'font-size': 13.5, fill: MUT, opacity: k === 2 ? fade(u, 1.0) : 1 }); }
    if (k >= 3) { const f = k === 3 ? E(u, 0.3, 1.4) : 1;
      el('rect', { x: 400, y: LY.T + 8, width: 520 * f, height: 24, rx: 5, fill: SIG.T }); if (f >= 1) mono(410, LY.T + 25, 'POST /checkout', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
      pill(800, LY.T + 54, 'user.id=u123', SIG.T, k === 3 ? pop(u, 1.5) : 1, { mono: true, fs: 13.5 }); }
    if (k === 4) { const x = 580 + 3 * 58 + 25; fly(x, LY.T + 40, x, LY.M + 20, seg(u, 0.4, 1.3), '142', { mono: true, fill: SIG.M });
      sub(470, LY.M + 92, 'counter +1, 142ms는 (100,250] 버킷으로', fade(u, 1.6), { 'font-size': 14.5, fill: SIG.M, 'font-weight': 700 }); }
    if (k >= 5) { typed(400, LY.L + 28, 'INFO checkout done  amount=15000', k === 5 ? seg(u, 0.2, 1.0) : 1, { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      pill(800, LY.L + 22, 'trace ' + TS, SIG.T, k === 5 ? pop(u, 1.1) : 1, { mono: true, fs: 13.5, fill: ACCBG });
      const f = k === 5 ? E(u, 1.4, 2.2) : 1, x = 580 + 3 * 58 + 25;
      el('circle', { cx: x, cy: LY.M + 30, r: 6, fill: SIG.T, opacity: fade(f, 0, 0.2) });
      if (f > 0) el('path', { d: `M930,${LY.T + 32} V${lerp(LY.T + 32, LY.L + 8, f)}`, fill: 'none', stroke: SIG.T, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      sub(480, 412, '로그·exemplar가 span과 같은 trace_id를 단다 (실행 결과)', fade(u, 2.0), { 'font-size': 14.5, fill: SIG.T, 'font-weight': 700 }); } }

  // 2. Trace — 플레임 그래프처럼 쌓인 span
  const FX0 = 120, FX1 = 900, fX = (ms) => FX0 + (ms / 142) * (FX1 - FX0);
  const KIDS = [['order.create', 0, 10], ['inventory.check', 22, 38], ['payment.charge', 72, 10]];   // 시작 위치는 그림용, 길이는 페이지 값
  function s2(t, c) { const { k, u } = c;
    const rf = k === 0 ? E(u, 0.3, 1.4) : 1;
    el('rect', { x: FX0, y: 70, width: (FX1 - FX0) * rf, height: 44, rx: 6, fill: INK, opacity: 0.85 });
    if (rf >= 1) { mono(FX0 + 12, 98, 'POST /checkout', { 'font-size': 15, fill: PANEL, 'font-weight': 700 }); mono(FX1 - 12, 98, '142ms', { 'font-size': 15, fill: PANEL, 'font-weight': 800, 'text-anchor': 'end' }); }
    tx(FX0 - 12, 98, 'root', { 'font-size': 14, fill: MUT, 'text-anchor': 'end', 'font-weight': 700 });
    if (k === 0) sub(510, 170, '이 안에서 열리는 span은 모두 이 아래로 붙는다', fade(u, 1.6), { 'font-size': 15, fill: INK });
    KIDS.forEach(([n, st, d], i) => { if (k < i + 1) return; const now = k === i + 1, g = now ? E(u, 0.2, 1.0) : 1, hot = i === 1 && k >= 2;
      el('line', { x1: fX(st), y1: 114, x2: fX(st), y2: 132, stroke: GRID, 'stroke-width': 1.5 });
      el('rect', { x: fX(st), y: 132, width: (fX(st + d) - fX(st)) * g, height: 44, rx: 6, fill: hot ? BAD : ACC });
      const lx = fX(st) + 4, ly = 200 + (i % 2) * 24;
      mono(lx, ly, n, { 'font-size': 14, fill: hot ? BAD : INK, 'font-weight': 700, opacity: now ? fade(u, 0.8) : 1 });
      mono(fX(st + d) + 6, 160, d + 'ms', { 'font-size': 14, fill: hot ? BAD : INK, 'font-weight': 800, opacity: now ? fade(u, 1.0) : 1 }); });
    tx(FX0 - 12, 160, '자식', { 'font-size': 14, fill: MUT, 'text-anchor': 'end', 'font-weight': 700, opacity: k >= 1 ? 1 : 0 });
    if (k === 2) sub(510, 300, '형제 span보다 눈에 띄게 길다, 병목의 근거', fade(u, 1.6), { 'font-size': 15, fill: BAD, 'font-weight': 700 });
    if (k === 3) sub(510, 300, '세 자식이 root 아래 형제로 나란히 놓인다', fade(u, 1.6), { 'font-size': 15, fill: INK });
    if (k === 4) { const a = fX(22), b = fX(60), f = E(u, 0.3, 1.0);
      el('path', { d: `M${a},${250} V${262} H${lerp(a, b, f)}` + (f >= 1 ? ` V${250}` : ''), fill: 'none', stroke: BAD, 'stroke-width': 2.2 });
      mono((a + b) / 2, 290, '38 / 142 = 27%', { 'font-size': 16, 'text-anchor': 'middle', fill: BAD, 'font-weight': 800, opacity: fade(u, 1.0) });
      sub(510, 340, '같은 trace_id의 네 span, 막대 길이가 곧 duration', fade(u, 1.6), { 'font-size': 15, fill: INK }); }
    if (k === 5) [['무엇이 느린가?', 'inventory.check', true], ['몇 건이나?', 'Metric으로', false], ['왜?', 'Log로', false]].forEach(([q, a, ok], i) => {
      const x = 200 + i * 280, s = pop(u, 0.3 + i * 0.4); card(x, 320, 250, 76, { rx: 10, stroke: ok ? GOOD : GRID, sw: 2, s });
      tx(x - 104, 312, q, { 'font-size': 15.5, 'font-weight': 800, opacity: fade(u, 0.4 + i * 0.4) }); mono(x - 104, 338, a, { 'font-size': 14, fill: ok ? GOOD : MUT, 'font-weight': 700, opacity: fade(u, 0.5 + i * 0.4) });
      if (ok) check(x + 100, 306, 9, s); else cross(x + 100, 306, 8, s); }); }

  // 3. Metric — 세고, 버킷에 담고, 순간값을 읽는다
  const BK = [['(0,50]', 1200], ['(50,100]', 430], ['(100,250]', 88], ['(250,+∞)', 5]];
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { // counter
      tx(80, 70, 'checkout.requests (Counter, 단조 증가)', { 'font-size': 15, 'font-weight': 800, fill: SIG.M });
      card(330, 150, 500, 58, { rx: 10, stroke: SIG.M, sw: 2.2 }); mono(110, 156, 'route="/checkout", status="200"', { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      pill(520, 150, '+1', SIG.M, pop(u, 0.8), { fs: 16, fill: INFOBG });
      card(330, 236, 500, 58, { rx: 10, stroke: GRID, sw: 1.5, dash: '5 4', s: pop(u, 1.4) }); mono(110, 242, '라벨 조합이 다르면 다른 줄', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.5) });
      sub(330, 320, 'RPS는 이 값이 늘어나는 속도에서 얻는다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    if (k <= 2) { // histogram
      const x0 = 120, bw = 150, gap = 26, base = 300, maxH = 200;
      BK.forEach(([n, v], i) => { const x = x0 + i * (bw + gap), h = k === 2 ? maxH * (v / 1200) * E(u, 0.2 + i * 0.15, 1.1 + i * 0.15) : i === 2 ? 14 : 0;
        el('rect', { x, y: base - maxH, width: bw, height: maxH, rx: 6, fill: 'none', stroke: GRID, 'stroke-width': 1.5 });
        if (h > 0) el('rect', { x: x + 3, y: base - Math.max(h, 3), width: bw - 6, height: Math.max(h, 3), rx: 4, fill: i === 2 ? SIG.M : SOFT, stroke: SIG.M, 'stroke-width': i === 2 ? 0 : 1.5 });
        mono(x + bw / 2, base + 22, n, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700 });
        if (k === 2) mono(x + bw / 2, base - Math.max(h, 3) - 8, String(v), { 'font-size': 15, 'text-anchor': 'middle', fill: INK, 'font-weight': 800, opacity: fade(u, 1.2 + i * 0.15) }); });
      if (k === 1) { const x = x0 + 2 * (bw + gap) + bw / 2, f = seg(u, 0.3, 1.3);
        if (f < 1) fly(x, 60, x, base - 10, f, '142ms', { mono: true, fill: SIG.M }); else mono(x, base - 24, 'count 1', { 'font-size': 14, 'text-anchor': 'middle', fill: SIG.M, 'font-weight': 800 });
        sub(480, 380, '카운트만 오르고 142라는 값과 그 요청은 남지 않는다', fade(u, 1.6), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
      if (k === 2) { // 백분위
        [['p95 ≈ 112ms', 0.25], ['p99 ≈ 229ms', 1]].forEach(([s, at], i) => pill(x0 + 2 * (bw + gap) + bw / 2 + (i ? 70 : -70), 60, s, i ? BAD : WARN, pop(u, 1.6 + i * 0.3), { mono: true, fs: 14 }));
        sub(480, 380, '1723건의 버킷 카운트만으로 백분위를 계산한다 (버킷 안 선형 보간)', fade(u, 2.1), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
      return; }
    if (k === 3) { // gauge: 큐 길이를 수집 시점에 읽는다
      tx(80, 70, 'order.queue.depth (ObservableGauge)', { 'font-size': 15, 'font-weight': 800, fill: SIG.M });
      el('rect', { x: 120, y: 150, width: 380, height: 70, rx: 10, fill: SOFT, stroke: INK, 'stroke-width': 2 });
      for (let i = 0; i < 3; i++) card(170 + i * 70, 185, 52, 44, { rx: 6, text: 'o' + (i + 1), mono: true, fs: 14, stroke: INK, s: pop(u, 0.2 + i * 0.2) });
      const f = E(u, 1.0, 1.6); grow(520, 185, lerp(520, 640, f), 185, f, SIG.M, { sw: 2.5 });
      card(740, 185, 180, 70, { rx: 10, stroke: SIG.M, s: pop(u, 1.4) }); mono(740, 178, 'len(order_queue)', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.5) });
      mono(740, 204, '3', { 'font-size': 20, 'text-anchor': 'middle', fill: SIG.M, 'font-weight': 800, opacity: fade(u, 1.7) });
      sub(480, 300, '콜백은 수집하는 순간에만 불려 그때의 현재값을 보고한다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    // k4: 대시보드
    [['RPS', '12/s'], ['p99', '229ms'], ['큐 깊이', '3']].forEach(([n, v], i) => { const x = 200 + i * 280, s = pop(u, 0.2 + i * 0.3);
      card(x, 130, 240, 100, { rx: 12, stroke: SIG.M, sw: 2, s }); tx(x - 100, 108, n, { 'font-size': 15, fill: MUT, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.3) });
      mono(x - 100, 150, v, { 'font-size': 28, fill: SIG.M, 'font-weight': 800, opacity: fade(u, 0.4 + i * 0.3) }); });
    tx(940, 200, '값은 예시', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    card(480, 290, 400, 56, { rx: 10, stroke: BAD, sw: 2, dash: '6 4', s: pop(u, 1.4) });
    tx(480, 296, '"어느 요청이었나?" 는 집계하며 버렸다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.5) });
    grow(480, 322, 480, 380, E(u, 1.9, 2.4), ACC, { sw: 2.5 }); tx(500, 372, 'Trace로 내려간다', { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 2.3) }); }

  // 4. Log — 로그 한 줄마다 trace_id
  const FMT0 = '%(asctime)s %(levelname)s [%(name)s] [%(filename)s:%(lineno)d]';
  const FMT1 = '[trace_id=%(otelTraceID)s span_id=%(otelSpanID)s';
  const FMT2 = ' resource.service.name=%(otelServiceName)s trace_sampled=%(otelTraceSampled)s]';
  function s4(t, c) { const { k, u } = c;
    if (k <= 1) {
      pill(200, 50, 'import logging', INK, k === 0 ? pop(u, 0.2) : 1, { mono: true, fs: 14 });
      pill(520, 50, 'LoggingInstrumentor', SIG.L, k === 0 ? pop(u, 0.6) : 1, { mono: true, fs: 14 });
      tx(60, 120, '로그 포맷', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      el('rect', { x: 50, y: 132, width: 860, height: k === 1 ? 128 : 60, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
      mono(70, 166, FMT0, { 'font-size': 14, fill: INK });
      if (k === 0) { mono(70 + 0, 186, ' - %(message)s', { 'font-size': 14, fill: INK, opacity: 0 }); sub(480, 300, '로깅 코드는 그대로 두는 것이 목표', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
      if (k === 1) { const f = E(u, 0.3, 1.0);
        el('rect', { x: 62, y: 178, width: 836 * f, height: 54, rx: 5, fill: WARNBG });
        typed(70, 198, FMT1, seg(u, 0.6, 1.4), { 'font-size': 14, fill: SIG.L, 'font-weight': 700 });
        typed(70, 222, FMT2 + ' - %(message)s', seg(u, 1.2, 2.0), { 'font-size': 14, fill: SIG.L, 'font-weight': 700 });
        sub(480, 310, 'instrument(set_logging_format=True) 한 줄이 포맷을 바꾼다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
      return; }
    // 코드 카드 + span
    card(250, 90, 400, 96, { rx: 10, stroke: INK, s: k === 2 ? pop(u, 0.2) : 1 });
    mono(70, 76, 'log = logging.getLogger("checkout")', { 'font-size': 14, fill: INK, opacity: k === 2 ? fade(u, 0.3) : 1 });
    mono(70, 104, 'log.warning("insufficient stock ...")', { 'font-size': 14, fill: SIG.L, 'font-weight': 700, opacity: k === 2 ? fade(u, 0.6) : 1 });
    if (k === 2) { pill(700, 90, '표준 Logger, OTel 전용 API 아님', GOOD, pop(u, 1.2), { fs: 14 }); sub(480, 250, '애플리케이션 코드는 손대지 않는다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    el('rect', { x: 520, y: 60, width: 400, height: 26, rx: 5, fill: ACC }); mono(530, 78, 'inventory.check  (현재 span)', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
    if (k === 3) { const f = E(u, 0.3, 1.2);
      card(lerp(250, 700, f), lerp(140, 170, f), 220, 50, { rx: 8, stroke: SIG.L, fill: WARNBG, text: 'WARNING 레코드', fs: 14 });
      fly(720, 86, 700, 216, seg(u, 1.3, 2.1), 'trace ' + TS + ' · span 0515…5c13', { mono: true, stay: true });
      sub(480, 300, '로그를 찍는 순간의 현재 span이 자동으로 따라붙는다', fade(u, 2.1), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 4) { const L = [['2026-05-20 14:02:01,090 WARNING [checkout] [log_view.py:13]', null],
        ['[trace_id=5b8aa5a2d2c872e8321cf37308d69df2', '#fbbf24'], [' span_id=051581bf3cb55c13 resource.service.name=checkout', '#fbbf24'], [' trace_sampled=True] - insufficient stock item=i2 have=0 need=2', null]];
      terminal(40, 150, 880, 150, L, lerp(0, 4, E(u, 0.2, 1.8)), { title: 'stderr', fs: 14 });
      sub(480, 340, '실제 출력 형식 (instrumentation-logging 0.66b2, ID는 이 페이지 값)', fade(u, 2.0), { 'font-size': 14.5, fill: MUT }); return; }
    // k5: trace_id 로 검색
    const LOGS = [['5b8a…9df2', 'INFO checkout done amount=15000'], [null, 'orderId=o9 created'], ['5b8a…9df2', 'WARNING insufficient stock item=i2'], [null, 'email queued user=u123'], [null, 'charge 15000 OK']];
    el('rect', { x: 120, y: 146, width: 720, height: 40, rx: 20, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    typed(146, 172, 'trace_id = 5b8aa5a2d2c872e8321cf37308d69df2', seg(u, 0.2, 1.0), { 'font-size': 14.5, fill: ACC, 'font-weight': 700 });
    LOGS.forEach(([id, m], i) => { const y = 222 + i * 34, hit = !!id, f = E(u, 1.2, 1.8), op = hit ? 1 : 1 - 0.75 * f;
      if (hit && f > 0) el('rect', { x: 116, y: y - 21, width: 728, height: 30, rx: 5, fill: ACCBG, opacity: f });
      mono(130, y, id ? '[trace_id=' + id + ']' : '[trace_id 없음]', { 'font-size': 14, fill: id ? ACC : MUT, 'font-weight': 700, opacity: op });
      mono(400, y, m, { 'font-size': 14, fill: INK, opacity: op }); });
    pill(840, 400, 'trace_id 없는 로그는 고립된다', MUT, pop(u, 2.0), { fs: 13.5 }); }

  // 5. 상관 — 하나의 키로 세 신호를 건넌다
  const PX = [170, 480, 790];
  function panel(i, title, col, hot) { el('rect', { x: PX[i] - 145, y: 40, width: 290, height: 320, rx: 12, fill: SOFT, stroke: hot ? col : GRID, 'stroke-width': hot ? 2.5 : 1.5 });
    tx(PX[i] - 128, 66, title, { 'font-size': 15, 'font-weight': 800, fill: col }); }
  function s5(t, c) { const { k, u } = c;
    panel(0, '① Metric', SIG.M, k === 1 || k === 2); panel(1, '② Trace', SIG.T, k === 3); panel(2, '③ Log', SIG.L, k === 4);
    [0, 1].forEach((i) => { const f = k === 0 ? E(u, 0.4 + i * 0.6, 1.0 + i * 0.6) : 1; grow(PX[i] + 147, 200, lerp(PX[i] + 147, PX[i + 1] - 149, f), 200, f, ACC, { sw: 3 }); });
    if (k === 0) { sub(480, 400, '디버깅은 늘 한 방향: Metric 알림에서 Trace로, 그리고 Log로', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // ① 히스토그램
    BK.forEach(([n, v], i) => { const x = PX[0] - 120 + i * 62, h = 8 + 110 * Math.sqrt(v / 1200), hot = i === 2, g = k === 1 && hot ? 1 + 0.25 * E(u, 0.3, 1.0) : 1;
      el('rect', { x, y: 300 - h * g, width: 52, height: h * g, rx: 4, fill: hot ? BAD : SOFT, stroke: hot ? BAD : SIG.M, 'stroke-width': 1.5 });
      mono(x + 26, 322, n.replace('(', '').replace(']', '').replace(')', ''), { 'font-size': 13.5, 'text-anchor': 'middle', fill: hot ? BAD : MUT }); });
    mono(PX[0] - 128, 92, 'checkout.latency', { 'font-size': 14, fill: INK, 'font-weight': 700 });
    if (k === 1) sub(PX[0], 120, '어느 요청인지는 아직 모른다', fade(u, 1.4), { 'font-size': 14, fill: BAD, 'font-weight': 700 });
    if (k >= 2) { const x = PX[0] - 120 + 2 * 62 + 26, s = k === 2 ? pop(u, 0.3) : 1;
      el('circle', { cx: x, cy: 222, r: 9 * s, fill: ACC, stroke: PANEL, 'stroke-width': 2 });
      card(PX[0], 136, 250, 52, { rx: 8, stroke: ACC, fill: ACCBG, s: k === 2 ? pop(u, 0.8) : 1 });
      mono(PX[0], 130, 'exemplar value=142', { 'font-size': 14, 'text-anchor': 'middle', fill: INK, 'font-weight': 700, opacity: k === 2 ? fade(u, 0.9) : 1 });
      mono(PX[0], 150, 'trace_id ' + TS, { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 800, opacity: k === 2 ? fade(u, 1.1) : 1 });
      if (k === 2) sub(PX[0], 396, '집계에서 개별 요청으로 건너가는 다리', fade(u, 1.6), { 'font-size': 14.5, fill: ACC, 'font-weight': 700 }); }
    if (k >= 3) { const g = (ms) => PX[1] - 125 + (ms / 142) * 250, f = k === 3 ? E(u, 0.3, 1.3) : 1;
      if (k === 3) fly(PX[0] + 120, 150, PX[1], 120, seg(u, 0.1, 0.8), TS, { mono: true });
      mono(PX[1] - 128, 92, 'trace ' + TS, { 'font-size': 14, fill: ACC, 'font-weight': 800 });
      [['POST /checkout', 0, 142], ['order.create', 5, 10], ['inventory.check', 20, 38], ['payment.charge', 65, 10]].forEach(([n, st, d], i) => { const y = 140 + i * 52, hot = i === 2;
        el('rect', { x: g(st), y: y - 10, width: (g(st + d) - g(st)) * f, height: 18, rx: 3, fill: i === 0 ? INK : hot ? BAD : ACC, opacity: i === 0 ? 0.8 : 1 });
        mono(PX[1] - 125, y + 26, n + (hot || i === 0 ? '  ' + d + 'ms' : ''), { 'font-size': 13.5, fill: hot ? BAD : INK, 'font-weight': hot ? 800 : 400, opacity: fade(f, 0.5, 0.3) }); });
      if (k === 3) sub(PX[1], 396, '가장 느린 span이 바로 드러난다', fade(u, 1.6), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); }
    if (k >= 4) { if (k === 4) fly(PX[1] + 120, 92, PX[2], 100, seg(u, 0.1, 0.8), TS, { mono: true });
      mono(PX[2] - 128, 100, '[trace_id=' + TS + ']', { 'font-size': 14, fill: ACC, 'font-weight': 800, opacity: fade(u, 0.8) });
      mono(PX[2] - 128, 126, 'WARNING', { 'font-size': 14.5, fill: SIG.L, 'font-weight': 800, opacity: fade(u, 1.0) });
      ['insufficient stock', 'item=i2 have=0 need=2'].forEach((s, i) => mono(PX[2] - 128, 152 + i * 24, s, { 'font-size': 14, fill: INK, opacity: fade(u, 1.1 + i * 0.2) }));
      pill(PX[2], 260, '"왜" 의 근거', SIG.L, pop(u, 1.5), { fs: 14 });
      banner(480, 400, '공통 키 = trace_id', pop(u, 2.0)); } }

  const quiz = [
    { q: 'app.py를 실행했을 때 span, 로그, histogram exemplar가 같은 요청에서 나왔다는 것을 보여 주는 값은 무엇인가?',
      o: ['route="/checkout" 라벨', '셋 모두에 붙은 같은 trace_id', 'logger 이름 "checkout"'], a: 1,
      why: '실제로 돌려 보면 로그 레코드와 exemplar의 trace_id가 span의 trace_id와 같다. 이름이나 라벨은 요청 하나를 가리키지 못한다.' },
    { q: 'Trace가 답하는 질문은 무엇인가?',
      o: ['어느 구간이 느린가', '초당 요청이 몇 건인가', '재고가 왜 모자랐나'], a: 0,
      why: 'span 트리의 막대 길이로 inventory.check 38ms가 병목임을 짚는다. 몇 건인지는 Metric, 왜인지는 Log가 맡는다.' },
    { q: 'Histogram에 142ms를 기록하면 무엇이 저장되는가?',
      o: ['142라는 값과 그 요청의 trace_id 목록', '요청 전체의 span 트리', '(100,250] 버킷의 카운트 +1'], a: 2,
      why: '원래 값은 남기지 않고 버킷 카운트만 올린다. 그래서 싸게 오래 보관하지만 어느 요청인지는 알 수 없다.' },
    { q: 'LoggingInstrumentor().instrument(set_logging_format=True) 한 줄이 바꾸는 것은 무엇인가?',
      o: ['표준 logging을 OTel 전용 로거로 바꾼다', '로그 포맷에 trace_id·span_id 자리를 넣는다', '로그를 span events로 옮긴다'], a: 1,
      why: '포맷에 [trace_id=… span_id=…] 칸이 생겨, 로그를 찍는 순간의 현재 span 값이 자동으로 들어간다. 로거는 표준 getLogger 그대로다.' },
    { q: 'p99 알림에서 느린 요청 하나의 trace로 건너가게 해 주는 것은 무엇인가?',
      o: ['로그 레벨 WARNING', 'route 라벨', '버킷에 붙은 exemplar의 trace_id'], a: 2,
      why: 'exemplar는 버킷에 대표 요청 하나의 trace_id를 붙여 둔 표본이다. 그 trace_id로 trace를 열고, 같은 값으로 로그를 찾는다.' },
  ];

  const summary = [
    'Trace는 어느 구간이 느린지, Metric은 얼마나 자주·빠른지, Log는 왜 그랬는지에 답한다.',
    'Metric은 값을 버킷 카운트로만 남겨 싸지만, 그 숫자가 어느 요청인지는 알 수 없다.',
    '로그 포맷에 trace_id를 넣어 두면 느린 trace의 로그만 골라 볼 수 있다.',
    '알림이 오면 exemplar의 trace_id로 trace를 열고, 같은 trace_id로 로그를 찾는다.',
  ];
  const review = [
    { q: 'checkout.latency p99가 229ms로 올랐다는 알림을 받았다. 가장 먼저 할 일은?',
      o: ['로그 파일 전체를 grep 한다', '버킷의 exemplar trace_id로 느린 trace를 연다', '히스토그램 버킷 경계를 바꾼다'], a: 1,
      why: '알림은 숫자일 뿐 어느 요청인지 모른다. exemplar가 붙여 둔 trace_id가 개별 요청으로 가는 가장 짧은 길이다.' },
    { q: 'trace에서 inventory.check 38ms가 병목인 것은 찾았지만 까닭을 모르겠다. 다음으로 볼 것은?',
      o: ['같은 trace_id로 검색한 로그', 'checkout.requests counter', '어제의 p95 값'], a: 0,
      why: '왜는 로그에 남는다. 같은 trace_id로 찾으면 insufficient stock item=i2 같은 원인 문장이 나온다.' },
    { q: '로그를 trace_id로 검색했는데 아무것도 나오지 않는다. 로그는 분명히 찍혔다. 먼저 의심할 것은?',
      o: ['trace 샘플링 비율', 'exemplar 개수', '로그 포맷에 trace_id가 들어가지 않았다'], a: 2,
      why: 'trace_id가 없는 로그는 어느 요청과도 이어지지 않는다. instrument 설정이 빠졌는지부터 본다.' },
  ];

  R.page({ title: '세 신호와 상관', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
