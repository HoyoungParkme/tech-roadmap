/* IV-2-2 분산 시스템 디버깅 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 메트릭 이상 → 범위 좁히기 → 로그 → trace 로 내려가는 흐름. 수치는 페이지의 사고 시나리오(INC-9921) 값이다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    person, cross, check, clock, hbar, axes, line, meters, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;

  // 위쪽 진행 표시: 지금 단계까지 채운다
  const PH = ['Alert', 'Isolate', 'Logs', 'Root'];
  function stepper(cur) { PH.forEach((s, i) => { const x = 250 + i * 150, on = i <= cur;
      if (i < 3) el('line', { x1: x + 26 + tw(s, 13.5), y1: 22, x2: x + 136, y2: 22, stroke: i < cur ? BAD : GRID, 'stroke-width': 2.5 });
      el('circle', { cx: x, cy: 22, r: 11, fill: on ? (i === cur ? BAD : C.BADBG) : SOFT, stroke: on ? BAD : GRID, 'stroke-width': 2 });
      tx(x + 18, 27, s, { 'font-size': 13.5, 'font-weight': 700, fill: on ? BAD : MUT }); }); }

  // 1. Alert — 규칙이 발화하기까지
  const RATIO = [[0, 0.9], [1, 1.0], [2, 0.8], [3, 1.1], [4, 1.0], [5, 2.5], [6, 7], [7, 12], [8, 16], [9, 18.4], [10, 18.4]];
  function s1(t, c) { const { k, u } = c; stepper(0);
    const ax = axes(80, 70, 500, 220, { x: [0, 10], y: [0, 20], yt: [0, 5, 10, 15, 20], grid: true, yl: '5xx 비율 (%)', xl: '시간 →' });
    if (k === 0) { for (let i = 0; i <= 20; i++) { const s = fade(u, 0.2 + i * 0.06); el('line', { x1: ax.X(i / 2), y1: 290, x2: ax.X(i / 2), y2: 300, stroke: INFO, 'stroke-width': 2.5, opacity: s }); }
      tx(330, 330, '평가 주기 30s — checkout_slo 그룹', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.0) }); }
    // 오른쪽 알람 카드
    const state = k <= 3 ? 'inactive' : k === 4 ? (u < 1.4 ? 'pending' : 'firing') : 'firing', sc = state === 'firing' ? BAD : state === 'pending' ? WARN : MUT;
    if (k >= 1) { card(775, 112, 300, 84, { rx: 12, stroke: sc, sw: 2.5, s: k === 1 ? pop(u, 0.2) : 1 });
      mono(640, 100, 'CheckoutErrorBudgetBurn', { 'font-size': 15, 'font-weight': 800, opacity: k === 1 ? fade(u, 0.4) : 1 });
      pill(690, 134, state, sc, 1, { mono: true, fs: 14 }); }
    if (k === 2) { [[1, 12], [9, 187]].forEach(([x, v], i) => { const h = v / 187 * 150 * E(u, 0.3 + i * 0.6, 1.0 + i * 0.6);
        el('rect', { x: ax.X(x) - 18, y: 290 - h, width: 36, height: h, rx: 4, fill: i ? BAD : OFF });
        mono(ax.X(x), 282 - h, v + '/분', { 'font-size': 14, 'font-weight': 800, fill: i ? BAD : INK, 'text-anchor': 'middle', opacity: fade(u, 0.6 + i * 0.6) }); });
      mono(640, 250, 'status=~"5.."', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) }); sub(700, 276, '분자 = 5xx 초당 건수 (5분 창)', fade(u, 1.4)); }
    if (k >= 3) { el('line', { x1: 80, y1: ax.Y(5), x2: 580, y2: ax.Y(5), stroke: WARN, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }); mono(586, ax.Y(5) + 5, '5%', { 'font-size': 14, 'font-weight': 800, fill: WARN });
      line(ax, RATIO, k === 3 ? E(u, 0.2, 1.8) : 1, BAD, { sw: 3 }); if (k >= 3) mono(ax.X(10) - 4, ax.Y(18.4) - 10, '18.4%', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: k === 3 ? fade(u, 1.8) : 1 }); }
    if (k === 4) { const w = E(u, 0.2, 1.3); el('rect', { x: ax.X(6), y: 70, width: (ax.X(10) - ax.X(6)) * w, height: 220, fill: BAD, opacity: 0.1 });
      mono(ax.X(8), 86, 'for: 2m', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      pill(700, 200, 'severity=critical', BAD, pop(u, 1.6), { mono: true, fs: 13.5 }); pill(720, 240, 'team=payments-oncall', INK, pop(u, 1.9), { mono: true, fs: 13.5 }); }
    if (k === 5) { card(775, 250, 300, 100, { rx: 10, stroke: GRID, s: pop(u, 0.3) });
      tx(640, 226, 'summary', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: fade(u, 0.5) }); mono(640, 248, '5xx error rate > 5% for 2m', { 'font-size': 13.5, opacity: fade(u, 0.6) });
      tx(640, 274, 'runbook', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: fade(u, 1.0) }); mono(640, 294, 'wiki/runbook/checkout-5xx', { 'font-size': 13.5, fill: INFO, opacity: fade(u, 1.1) }); }
    if (k === 6) { const hop = [[775, 154], [775, 196]];
      card(700, 230, 150, 40, { rx: 8, text: 'Alertmanager', fs: 14, s: pop(u, 0.2) }); grow(700, 250, 700, 280, E(u, 0.5, 0.8), BAD);
      card(700, 300, 150, 40, { rx: 8, text: 'PagerDuty', fs: 14, stroke: BAD, color: BAD, s: pop(u, 0.7) }); grow(775, 300, 830, 300, E(u, 1.0, 1.3), BAD);
      person(875, 300, 'oncall', { s: 1 + Math.sin(u * 30) * 0.04 * (u < 1.8 ? 1 : 0) });
      mono(320, 340, '03:14 KST  INC-9921 fired', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      if (u > 1.8) { check(915, 262, 12, pop(u, 1.8)); tx(840, 380, 'ack — 조사 시작', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); } } }

  // 2. Isolate — 하나의 선을 서비스별로 쪼갠다
  const SV = [['gateway', 0.02], ['cart-service', 18.4], ['product-svc', 0.05], ['payment-svc', 0.08], ['user-service', 0.01]];
  function s2(t, c) { const { k, u } = c; stepper(1);
    zone(30, 46, 900, 40, 'Grafana · Explore · Prometheus', { fill: SOFT, color: INK });
    ['R', 'E', 'D'].forEach((s, i) => { const on = i === 1; card(700 + i * 50, 66, 38, 28, { rx: 6, text: s, fs: 15, fw: 800, stroke: on ? BAD : GRID, color: on ? BAD : MUT, s: k === 0 ? pop(u, 0.3 + i * 0.2) : 1 }); });
    if (k === 0) { el('rect', { x: 210, y: 130, width: 560, height: 30, rx: 6, fill: INK, opacity: fade(u, 0.6) }); mono(220, 151, 'http_requests_total{cluster="prod-asia"}', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.8) });
      tx(480, 210, 'RED 중 Errors 축만 본다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.2) }); return; }
    const split = k === 1 ? E(u, 0.3, 1.5) : 1;
    SV.forEach(([n, v], i) => { const isCart = n === 'cart-service'; if (k === 5 && !isCart) return; const y = k === 5 ? 120 : lerp(145, 120 + i * 56, split);
      const judged = (k >= 3 && !isCart) || (k >= 4 && isCart), col = !judged ? INK : isCart ? BAD : GOOD;
      mono(60, y + 20, n, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: k === 1 ? fade(u, 0.6 + i * 0.1) : 1 });
      el('rect', { x: 230, y: y + 6, width: 520, height: 22, rx: 5, fill: SOFT });
      if (k >= 2) { const g = k === 2 ? E(u, 0.4 + i * 0.12, 1.4 + i * 0.12) : 1;
        el('rect', { x: 230, y: y + 6, width: Math.max(4, 520 * (v / 20) * g), height: 22, rx: 5, fill: !judged ? MUT : col, opacity: 0.85 });
        mono(764, y + 22, (v >= 1 ? v.toFixed(1) : v.toFixed(2)) + '%', { 'font-size': 15, 'font-weight': 800, fill: col, opacity: k === 2 ? fade(u, 1.2) : 1 }); }
      if (judged) { if (isCart) cross(870, y + 17, 11, k === 4 ? pop(u, 0.3) : 1); else check(870, y + 17, 11, k === 3 ? pop(u, 0.3 + i * 0.12) : 1); } });
    if (k === 1) tx(480, 410, 'sum by (service) — 한 줄이 서비스 다섯 줄로', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.4) });
    if (k === 2) tx(480, 410, '÷ 서비스별 전체 요청 — 건수가 아니라 비율로', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.6) });
    if (k === 3) tx(480, 410, '네 곳은 0.1% 미만 — 클러스터 전체 장애가 아니다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.0) });
    if (k === 4) banner(480, 404, '용의 서비스 1개: cart-service', pop(u, 1.0));
    if (k === 5) {
      mono(60, 220, '$ kubectl top pods -n prod -l app=cart-service', { 'font-size': 14, fill: INK, opacity: fade(u, 0.2) });
      meters(60, 240, 480, [{ name: 'CPU', val: '정상', good: true }, { name: 'MEM', val: '정상', good: true }], { h: 54 });
      tx(580, 280, '자원은 멀쩡 → 코드나 의존성 쪽', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.2) }); } }

  // 3. Logs — 거르고, 펼치고, trace_id 를 꺼낸다
  const STREAM = [['gateway', 'GET /health 200'], ['cart-service', 'GET /cart/{user_id} 500'], ['product-svc', 'GET /p/9 200'], ['cart-service', 'GET /cart/{user_id} 500'], ['user-service', 'GET /me 200'], ['cart-service', 'POST /cart 200'], ['cart-service', 'GET /cart/{user_id} 500']];
  const FILT = ['{app="cart-service", cluster="prod-asia"}', '|~ `5\\d\\d`', '| json', '| level="ERROR"'];
  const TID = 'a3f1c8e2d9b04f7a8e1c2d3b4f5a6c7d', SID = '9b04f7a8e1c2d3b4';
  function chips(k, u) { let x = 40; FILT.forEach((s, i) => { const on = (k === 0 && i < 2) || (k === 1 && i >= 2) || k >= 2, w = tw(s, 13.5) + 22;
      card(x + w / 2, 62, w, 30, { rx: 6, text: s, fs: 13.5, mono: true, stroke: on ? ACC : GRID, color: on ? ACC : MUT, s: (k === 0 && i < 2) || (k === 1 && i >= 2) ? pop(u, 0.2 + i * 0.2) : 1 }); x += w + 10; }); }
  function s3(t, c) { const { k, u } = c; stepper(2); chips(k, u);
    if (k === 0) { STREAM.forEach(([app, msg], i) => { const keep = app === 'cart-service' && msg.endsWith('500'), y = 112 + i * 34, out = keep ? 0 : E(u, 1.2, 2.0);
        mono(60, y + out * 12, app.padEnd(13) + msg, { 'font-size': 14, fill: keep ? BAD : INK, opacity: fade(u, 0.1 + i * 0.1) * (1 - out * 0.8) }); });
      pill(820, 140, 'hit: 187/min', BAD, pop(u, 1.8), { mono: true, fs: 14 }); return; }
    if (k === 1) { mono(60, 130, '{"level":"ERROR","service":"cart-service","status":500, …}', { 'font-size': 14, fill: MUT, opacity: 1 - E(u, 0.6, 1.2) });
      [['level', 'ERROR', BAD], ['service', 'cart-service', INK], ['status', '500', BAD]].forEach(([a, v, col], i) => { const s = pop(u, 1.0 + i * 0.25);
        card(160 + i * 260, 180, 230, 54, { rx: 10, text: a + '\n' + v, fs: 14.5, mono: true, stroke: col, color: col, s }); });
      tx(480, 270, 'JSON을 필드로 펼치고 level="ERROR" 만 남긴다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    // k ≥ 2: 한 줄을 펼친 모습
    const rows = [['ts', '2026-05-06T03:13:42.187Z'], ['endpoint', 'GET /cart/{user_id}'], ['status', '500'], ['trace_id', TID], ['span_id', SID], ['error', 'DB connection timeout (waited 5000ms for pool)'], ['pool', 'size 20 · in_use 20 · waiters 47']];
    rows.forEach(([a, v], i) => { const y = 110 + i * 30, hot = (k === 2 && i < 3) || (k === 3 && (i === 3 || i === 4)) || (k >= 4 && (i === 5 || i === 6));
      mono(60, y, a.padEnd(9), { 'font-size': 14, fill: MUT, opacity: k === 2 ? fade(u, 0.1 + i * 0.1) : 1 });
      mono(150, y, v, { 'font-size': 14, 'font-weight': hot ? 800 : 400, fill: hot ? (i >= 5 ? BAD : ACC) : INK, opacity: k === 2 ? fade(u, 0.1 + i * 0.1) : 1 }); });
    if (k === 2) { const X = (m) => 560 + (m - 13) * 300; el('line', { x1: 560, y1: 360, x2: 860, y2: 360, stroke: MUT, 'stroke-width': 2 });
      [['03:13:42 로그', 13 + 42 / 60, ACC], ['03:14 알람', 14, BAD]].forEach(([s, m, col], i) => { const x = X(m); el('circle', { cx: x, cy: 360, r: 7 * pop(u, 0.8 + i * 0.4), fill: col });
        tx(x, 390 - i * 0, s, { 'text-anchor': i ? 'start' : 'end', 'font-size': 14, 'font-weight': 700, fill: col, opacity: fade(u, 1.0 + i * 0.4) }); }); }
    if (k === 3) { const s = pop(u, 0.4); pill(560, 340, 'trace_id 32자 · span_id 16자', ACC, s, { fs: 14 }); sub(560, 380, '로그와 trace를 잇는 열쇠', fade(u, 1.0), { 'font-size': 14.5, 'font-weight': 700, fill: INK }); }
    if (k >= 4) { const w0 = k === 4 ? 47 : tween(47, 81, u), n = Math.round(w0);
      for (let i = 0; i < 20; i++) el('rect', { x: 470 + (i % 10) * 34, y: 330 + Math.floor(i / 10) * 30, width: 28, height: 24, rx: 4, fill: BAD, opacity: k === 4 ? fade(u, 0.2 + i * 0.04) : 0.85 });
      tx(470, 318, 'pool 20/20 사용 중', { 'font-size': 14, 'font-weight': 800, fill: BAD });
      for (let i = 0; i < Math.min(16, Math.round(n / 6)); i++) el('circle', { cx: 920 - i * 12, cy: 404, r: 4.5, fill: WARN });
      mono(920, 386, 'waiters ' + n, { 'font-size': 14.5, 'font-weight': 800, fill: WARN, 'text-anchor': 'end' }); }
    if (k === 5) { pill(240, 340 + 0 * 0, '분당 150줄 반복', BAD, pop(u, 0.3), { fs: 14 }); pill(240, 390, '가설: connection pool 고갈', INK, pop(u, 1.6), { fs: 14 }); }
    if (k === 6) { const s = pop(u, 0.3); card(250, 360, 220, 48, { rx: 24, text: 'Tempo에서 열기', fs: 15, fw: 800, fill: ACC, stroke: 'none', color: PANEL, s });
      fly(150, 200, 250, 340, seg(u, 0.8, 1.8), 'trace_id a3f1…6c7d', { mono: true }); } }

  // 4. Root — trace 트리에서 범인을 찾고 고친다
  function s4(t, c) { const { k, u } = c; stepper(3);
    const X = (ms) => 330 + ms / 5012 * 560;
    [['cart-service GET /cart/123', 5012, 0], ['db.acquire_connection', 5000, 1]].forEach(([n, d, dep], i) => { const y = 70 + i * 40, g = k === 0 ? E(u, 0.2 + i * 0.5, 1.2 + i * 0.5) : 1;
      if (dep) el('path', { d: `M50,${y - 22} V${y} H66`, fill: 'none', stroke: MUT, 'stroke-width': 1.6 });
      mono(50 + dep * 20, y + 5, n, { 'font-size': 14, 'font-weight': 700, fill: i ? BAD : INK });
      el('rect', { x: X(0) + (i ? X(12) - X(0) : 0), y: y - 12, width: (X(d) - X(0)) * g, height: 24, rx: 5, fill: i ? BAD : ACC, opacity: 0.85 });
      mono(X(0) + 10, y + 5, Math.round(d * g) + 'ms', { 'font-size': 14, 'font-weight': 800, fill: PANEL }); });
    if (k === 0) tx(480, 170, '요청 5012ms 중 5000ms가 커넥션 획득 대기', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.8) });
    if (k === 1) { [['pool.size', '20'], ['pool.in_use', '20'], ['pool.waiters', '47'], ['timeout_ms', '5000'], ['outcome', '"timeout"']].forEach(([a, v], i) => { const y = 170 + i * 34;
        mono(300, y, a.padEnd(14) + '= ' + v, { 'font-size': 15, fill: i === 4 ? BAD : INK, 'font-weight': i === 4 ? 800 : 400, opacity: fade(u, 0.2 + i * 0.25) }); });
      pill(760, 240, '로그 수치와 같다', GOOD, pop(u, 1.8), { fs: 14 }); }
    if (k === 2) { terminal(60, 160, 840, 120, ['$ git log --oneline cart/repository.py | head -3', ['b7c2f1a refactor: inline db queries (transaction 누락)', BAD], '3d9e4a2 feat: add cart bulk update'], seg(u, 0.2, 1.4) * 3, { fs: 14 });
      tx(480, 320, '어제 배포된 b7c2f1a가 유일한 변경점', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 800, opacity: fade(u, 1.8) }); }
    // 커넥션 풀 20칸
    const pool = (fill, lbl_) => { for (let i = 0; i < 20; i++) el('rect', { x: 300 + (i % 10) * 38, y: 300 + Math.floor(i / 10) * 34, width: 32, height: 28, rx: 4, fill: fill(i) });
      tx(300, 286, lbl_, { 'font-size': 14.5, 'font-weight': 800 }); };
    if (k === 3) { R.snippet(40, 150, ['conn = pool.acquire()', 'rows = conn.execute("SELECT * FROM cart WHERE ...")', 'return rows  # conn 반환 누락 → leak'], { fs: 14 });
      const n = Math.floor(E(u, 0.3, 2.2) * 20); pool((i) => (i < n ? BAD : SOFT), '요청마다 하나씩 새고 돌아오지 않는다'); }
    if (k === 4) { R.snippet(40, 150, ['with pool.acquire() as conn:        # 자동 release', '    rows = conn.execute("...")', '    return rows'], { fs: 14 });
      const n = Math.floor(E(u, 0.4, 2.0) * 20); pool((i) => (i < n ? GOOD : BAD), 'with 블록을 벗어나면 반환된다'); }
    if (k === 5) { const v = Math.round(tween(20, 4, u, 1.6)); pool((i) => (i < v ? WARN : SOFT), 'pool.in_use');
      mono(700, 330, v + ' / 20', { 'font-size': 28, 'font-weight': 800, fill: v <= 4 ? GOOD : WARN });
      sub(480, 200, '배포 5분 후', fade(u, 0.2), { 'font-size': 15, 'font-weight': 700, fill: INK });
      if (u > 1.8) { pill(480, 240, 'INC-9921 resolved', GOOD, pop(u, 1.8), { mono: true, fs: 14.5 }); } }
    if (k === 6) { const parts = [['Alert', 1, BAD], ['Isolate', 5, WARN], ['Logs', 8, INFO], ['Root', 9, GOOD]]; let x = 80;
      tx(80, 190, 'MTTR', { 'font-size': 16, 'font-weight': 800 });
      parts.forEach(([n, m, col], i) => { const w = m / 23 * 800 * E(u, 0.2 + i * 0.35, 0.7 + i * 0.35);
        el('rect', { x, y: 210, width: w, height: 44, fill: col, opacity: 0.85 });
        if (w > 30) mono(x + w / 2, 238, m + 'm', { 'font-size': 15, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle' });
        tx(x + (m / 23 * 800) / 2, 280, n, { 'font-size': 14, 'font-weight': 700, fill: col, 'text-anchor': 'middle', opacity: fade(u, 0.5 + i * 0.35) }); x += m / 23 * 800; });
      mono(880, 190, '23분', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'end', opacity: fade(u, 1.8) });
      tx(480, 340, '메트릭 → 범위 → 로그 → trace, 다음 사고의 기준선', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 2.0) }); } }

  const quiz = [
    { q: '이 알람 규칙에서 for: 2m이 하는 일은 무엇인가?',
      o: ['2분마다 규칙을 평가한다', '조건이 2분 동안 이어져야 발화시킨다', '발화 뒤 2분 지나면 저절로 해제한다'], a: 1,
      why: '평가는 30초마다 하지만, 5%를 넘는 상태가 2분 이어져야 pending에서 firing이 된다. 순간 스파이크는 걸러진다.' },
    { q: '서비스별 에러를 비교할 때 5xx 건수 대신 비율을 쓰는 까닭은 무엇인가?',
      o: ['트래픽 규모가 달라도 나란히 비교하려고', 'PromQL이 건수를 계산하지 못해서', '비율이 저장 공간을 덜 써서'], a: 0,
      why: '요청이 많은 서비스는 5xx 건수도 많아 보인다. 전체 요청으로 나누면 cart-service 18.4%가 다른 넷의 0.1% 미만과 바로 구별된다.' },
    { q: 'cart-service 로그에서 Tempo로 넘어갈 때 쓰는 값은 무엇인가?',
      o: ['pool.waiters 47', 'endpoint GET /cart/{user_id}', '로그 줄에 심어 둔 trace_id'], a: 2,
      why: 'trace_id a3f1…6c7d가 로그와 trace를 잇는다. 그 값으로 Tempo 링크를 만들어 같은 요청의 trace 트리를 연다.' },
    { q: 'trace에서 db.acquire_connection이 5000ms를 차지했다. 이것이 알려 주는 것은 무엇인가?',
      o: ['SELECT 쿼리 실행 자체가 느렸다', '커넥션을 얻으려고 기다리다 timeout이 났다', '네트워크 왕복이 5초 걸렸다'], a: 1,
      why: 'span 속성이 pool 20/20, waiters 47, outcome timeout이다. 쿼리가 아니라 빈 커넥션을 기다리는 데 시간을 썼다.' },
  ];

  const summary = [
    '5xx 비율이 5%를 2분 넘게 웃돌자 알람이 울렸고, ack 뒤 큰 그림부터 본다.',
    '서비스별 에러율을 한 화면에 놓자 cart-service만 18.4%여서 범위가 한 곳으로 좁혀졌다.',
    'cart 로그에는 pool 20/20 사용 중과 대기 47건이 반복됐고, 줄마다 trace_id가 있었다.',
    'trace에서 커넥션 대기 5000ms를 찾고 with 블록으로 반환을 고쳐 23분 만에 닫았다.',
  ];
  const review = [
    { q: '에러율 알람이 울렸는데 다섯 서비스의 에러율이 함께 올랐다. 먼저 의심할 것은?',
      o: ['한 서비스의 코드 버그', '공통 의존성이나 클러스터 전체 문제', '로그 수집기의 파싱 설정'], a: 1,
      why: '이 장에서는 cart만 18.4%라 한 서비스로 좁혔다. 모두 함께 오르면 여럿이 같이 쓰는 쪽을 먼저 본다.' },
    { q: '로그에 pool.in_use 20/20과 늘어나는 waiters가 보인다. 원인을 확정하려면 다음에 무엇을 보나?',
      o: ['같은 trace_id로 Tempo에서 어느 span이 시간을 쓰는지', 'Grafana 패널의 색과 범례', 'Alertmanager 규칙의 for 값'], a: 0,
      why: '로그는 증상을 보여 주고, trace는 요청 안에서 시간이 어디로 갔는지 보여 준다. 여기서는 db.acquire_connection 5000ms였다.' },
    { q: 'fix 배포 뒤 pool.in_use가 20에서 4로 내려갔다. 알람은 어떻게 되나?',
      o: ['다음 날 자정에 초기화된다', 'oncall이 손으로 지워야만 사라진다', '조건이 풀려 resolved 알림이 나간다'], a: 2,
      why: '5xx 비율이 5% 아래로 내려오면 규칙이 더는 참이 아니고 Alertmanager가 INC-9921을 자동으로 해제한다.' },
  ];

  R.page({ title: '분산 시스템 디버깅 흐름', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
