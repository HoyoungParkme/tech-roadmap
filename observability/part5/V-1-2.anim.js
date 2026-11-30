/* V-1-2 Incident Response — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cells,
    server, person, cross, check, clock, axes, line, hbar, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 위: 사고 타임라인 (감지 → 분류 → 완화 → 해결 → 회고) ----------
  const EV = [['14:01', '감지', 70, BAD], ['14:04', 'ack · IC', 200, BAD], ['14:06', '완화', 330, WARN], ['14:31', '해결 시작', 500, INFO], ['15:48', '종료', 690, INFO], ['+1일 09:00', '회고', 880, GOOD]];
  function timeline(lit, u, grew) {
    el('line', { x1: 50, y1: 34, x2: 900, y2: 34, stroke: GRID, 'stroke-width': 3 });
    const last = EV[Math.max(0, lit - 1)][2];
    if (lit > 0) el('line', { x1: 50, y1: 34, x2: grew ? lerp(EV[Math.max(0, lit - 2)][2], last, E(u, 0.2, 1.0)) : last, y2: 34, stroke: INK, 'stroke-width': 3 });
    EV.forEach(([tm, name, x, col], i) => { const on = i < lit;
      el('circle', { cx: x, cy: 34, r: on ? 8 : 6, fill: on ? col : PANEL, stroke: on ? col : GRID, 'stroke-width': 2.5 });
      mono(x, 20, tm, { 'font-size': 13.5, 'text-anchor': 'middle', fill: on ? INK : MUT, 'font-weight': on ? 700 : 400 });
      tx(x, 62, name, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: on ? col : MUT }); }); }
  function rate(c, x, y, w) { const v = tween(c.prev && c.prev.errorRate, c.beat.errorRate, c.u), col = v > 10 ? BAD : v > 2 ? WARN : GOOD;
    tx(x, y - 8, 'error rate', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    hbar(x, y, w, v, 15, { col, text: v.toFixed(v < 1 ? 2 : 1) + '%', h: 16 });
    const xs = x + w * (1 / 15); el('line', { x1: xs, y1: y - 4, x2: xs, y2: y + 20, stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }); mono(xs, y + 36, 'SLO 1%', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }

  // ---------- 장면 1: 감지 · 분류 · 호출 · IC ----------
  function s1(t, c) { const { k, u } = c;
    timeline(k === 0 ? 0 : k >= 4 ? 2 : 1, u, (k === 1 || k === 4) );
    rate(c, 60, 380, 260);
    if (k === 6) { // 역할 나누기 (Google SRE 책 Managing Incidents)
      const roles = [['IC · hong', '전체 상황을 쥐고 지시한다', BAD], ['Ops', '시스템을 바꾸는 유일한 손', WARN], ['Comms', '바깥에 상황을 알린다', INFO], ['Planning', '버그 등록 · 교대 준비', GOOD]];
      roles.forEach(([n, d, col], i) => { const x = 140 + i * 228, s = pop(u, 0.2 + i * 0.4);
        person(x, 160, null, { s, stroke: col }); tx(x, 222, n, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: col, opacity: clamp(s) });
        tx(x, 248, d, { 'text-anchor': 'middle', 'font-size': 14, fill: INK, opacity: fade(u, 0.5 + i * 0.4) }); });
      el('rect', { x: 34, y: 116, width: 212, height: 150, rx: 12, fill: 'none', stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: fade(u, 2.0) });
      tx(560, 310, '#incident-1042에서 IC가 역할을 나눠 맡긴다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.2) });
      return; }
    // 공통 무대: Prometheus → handler → (PagerDuty, Incident.io)
    server(110, 190, 'Prometheus', { lamp: k >= 1 ? BAD : OFF });
    card(400, 190, 190, 56, { rx: 10, text: 'alert_handler.py', fs: 15, mono: true, stroke: INK, sw: 2.2 });
    const cl = [['PagerDutyClient', 720, 130], ['IncidentClient', 720, 250]];
    cl.forEach(([n, x, y], i) => { const s = k === 0 ? pop(u, 0.4 + i * 0.4) : 1;
      grow(495, 190, x - 95, y, k === 0 ? E(u, 0.9 + i * 0.4, 1.5 + i * 0.4) : 1, k >= 3 && i === 0 ? BAD : MUT, { plain: true });
      card(x, y, 190, 50, { rx: 10, text: n, fs: 14.5, mono: true, stroke: k >= 3 && i === 0 ? BAD : k >= 5 && i === 1 ? INFO : INK, s }); });
    if (k === 0) { sub(400, 236, '평시 · 호출 경로만 준비', fade(u, 1.8)); return; }
    if (k === 1) { fly(170, 150, 320, 160, seg(u, 0.3, 1.4), 'HighErrorRate', { mono: true, fill: BAD });
      if (u > 1.4) mono(400, 238, 'on_prometheus_alert()', { 'text-anchor': 'middle', 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.4) }); return; }
    if (k === 2) { // 등급 사다리
      const x0 = 380, y0 = 320, w = 400, X = (v) => x0 + (w * v) / 15;
      [[0, 2, 'Sev3', GOOD], [2, 10, 'Sev2', WARN], [10, 15, 'Sev1', BAD]].forEach(([a, b, n, col], i) => {
        el('rect', { x: X(a), y: y0, width: X(b) - X(a) - 2, height: 30, rx: 4, fill: col, opacity: 0.18 + E(u, 0.2 + i * 0.2, 0.6 + i * 0.2) * 0.3 });
        tx((X(a) + X(b)) / 2, y0 + 21, n, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: col }); });
      [0, 2, 10, 15].forEach((v) => mono(X(v), y0 + 50, v + '%', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      const p = X(lerp(0, 12.4, E(u, 0.8, 1.9))); el('path', { d: `M${p},${y0 - 4} l-8,-14 h16 z`, fill: BAD });
      mono(p, y0 - 24, '12.4%', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: BAD });
      if (u > 2.0) banner(580, 395, 'severity = Sev1', pop(u, 2.0)); return; }
    // 3~5: 사람 쪽
    person(880, 130, 'on-call hong', { stroke: k >= 5 ? BAD : INK });
    if (k === 3) { dot([[495, 190], [625, 130], [815, 130], [850, 130]], seg(u, 0.2, 1.4), BAD, 7);
      [0, 1].forEach((i) => el('path', { d: `M${905 + i * 9},${108} q8,14 0,28`, fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: fade(u, 1.4) * (0.6 + 0.4 * Math.sin(t * 9)) }));
      tx(720, 340, 'urgency=high · PagerDuty incident 생성', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) }); }
    if (k === 4) { clock(420, 330, 32, E(u, 0.2, 2.4), WARN, null); mono(420, 335, '5분', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800 });
      tx(466, 320, 'ack가 없으면', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(466, 344, 'escalation_policy가 secondary 호출', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.4) });
      person(880, 300, 'secondary', { op: 0.3 + 0.7 * fade(u, 1.6), stroke: WARN }); }
    if (k === 5) { const s = pop(u, 0.3); card(560, 330, 210, 48, { rx: 10, text: '#incident-1042', fs: 16, mono: true, stroke: INFO, color: INFO, s });
      grow(720, 275, 640, 306, E(u, 0.1, 0.4), INFO);
      const b = pop(u, 1.2); card(880, 88, 50, 26, { rx: 13, fill: BAD, stroke: 'none', text: 'IC', fs: 14, color: PANEL, s: b });
      tx(720, 395, 'commander 한 명을 못박는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); } }

  // ---------- 장면 2: 완화 (롤백 · breaker) ----------
  const MIT = [12.4, 4.8, 1.2, 0.5, 0.3];
  function mitChart(k, u) { const ax = axes(640, 110, 270, 200, { x: [0, 4], y: [0, 14], yt: [0, 1, 7, 14], yl: 'error rate %' });
    el('line', { x1: ax.X(0), y1: ax.Y(1), x2: ax.X(4), y2: ax.Y(1), stroke: GOOD, 'stroke-dasharray': '4 4', 'stroke-width': 1.5 });
    const pts = MIT.slice(0, k + 1).map((v, i) => [i, v]); if (k > 0) line(ax, pts, k === 0 ? 1 : lerp((k - 1) / k, 1, E(u, 0.2, 1.4)), BAD, { sw: 3 });
    pts.forEach(([i, v], j) => { if (j === k && u < 1.3 && k > 0) return; el('circle', { cx: ax.X(i), cy: ax.Y(v), r: 5, fill: BAD });
      mono(ax.X(i) + (i === 0 ? 10 : 0), ax.Y(v) - 12, v + '%', { 'font-size': 13.5, 'text-anchor': i === 0 ? 'start' : 'middle', 'font-weight': 700 }); }); }
  function pods(y, n, col, label, op) { tx(60, y + 26, label, { 'font-size': 15, 'font-weight': 700, fill: col, class: 'mono' });
    for (let i = 0; i < 4; i++) { const on = i < n; el('rect', { x: 260 + i * 66, y: y + 4, width: 56, height: 36, rx: 8, fill: on ? col : PANEL, stroke: on ? col : GRID, 'stroke-width': 2, opacity: on ? (op ?? 0.85) : 1 }); } }
  function s2(t, c) { const { k, u } = c;
    timeline(3, u, k === 0); mitChart(k, u);
    if (k <= 1) { const g = k === 1 ? E(u, 0.8, 2.2) : 0, nNew = k === 1 ? Math.round(lerp(0, 4, g)) : 0;
      pods(110, 4 - nNew, BAD, 'v2.4.1 canary'); pods(170, nNew, GOOD, 'v2.4.0 직전');
      if (k === 0) { tx(330, 270, 'canary 직후 사고면 롤백이 먼저', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, opacity: fade(u, 0.6) });
        sub(330, 300, '원인 분석은 영향을 멈춘 뒤에', fade(u, 1.2)); }
      if (k === 1) terminal(40, 250, 560, 120, ['$ kubectl rollout undo deployment/checkout -n prod', ['deployment.apps/checkout rolled back', 'var(--term)']], lerp(0, 2, E(u, 0.1, 1.2)), { title: 'mitigate.sh', fs: 13.5 });
      return; }
    // breaker: checkout → [breaker] → Stripe
    card(110, 200, 140, 52, { rx: 10, text: 'checkout', fs: 15, mono: true });
    card(520, 200, 120, 52, { rx: 10, text: 'Stripe', fs: 15, stroke: k >= 3 ? MUT : INK });
    const open = k >= 3, bx = 315;
    el('line', { x1: 180, y1: 200, x2: bx - 40, y2: 200, stroke: INK, 'stroke-width': 3 }); el('line', { x1: bx + 40, y1: 200, x2: 460, y2: 200, stroke: INK, 'stroke-width': 3 });
    const ang = open ? -32 * E(u, k === 3 ? 0.2 : 0, k === 3 ? 0.9 : 0.01) : 0;
    el('line', { x1: bx - 40, y1: 200, x2: bx - 40 + 80 * Math.cos(ang * Math.PI / 180), y2: 200 + 80 * Math.sin(ang * Math.PI / 180), stroke: open ? BAD : GOOD, 'stroke-width': 5, 'stroke-linecap': 'round' });
    el('circle', { cx: bx - 40, cy: 200, r: 6, fill: INK }); el('circle', { cx: bx + 40, cy: 200, r: 6, fill: INK });
    tx(bx, 150, open ? 'OPEN' : 'CLOSED', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: open ? BAD : GOOD });
    if (k === 2) { tx(60, 290, 'fail_max=5', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
      for (let i = 0; i < 5; i++) { const on = u > 0.4 + i * 0.35; el('rect', { x: 200 + i * 40, y: 272, width: 32, height: 26, rx: 5, fill: on ? BAD : PANEL, stroke: on ? BAD : GRID, 'stroke-width': 2 }); }
      clock(500, 290, 22, E(u, 1.0, 2.6), WARN, null); mono(540, 296, 'reset 60s', { 'font-size': 15, 'font-weight': 700 }); }
    if (k === 3) { for (let i = 0; i < 4; i++) { const p = ((t * 0.9 + i / 4) % 1); dot([[180, 200], [bx - 46, 200], [180, 200]], p, WARN, 6); }
      tx(330, 290, '기다리지 않고 바로 CircuitBreakerError', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0) });
      sub(330, 318, 'worker가 Stripe 응답에 묶이지 않는다', fade(u, 1.6)); }
    if (k === 4) { const s = pop(u, 0.3); card(330, 320, 520, 64, { rx: 12, stroke: GOOD, sw: 2.4, s });
      mono(330, 316, 'MITIGATED — error rate 12.4% → 0.3%', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: GOOD, opacity: fade(u, 0.6) });
      sub(330, 340, '#incident-1042 · 포스트모템 타임라인에 남는다', fade(u, 1.0));
      tx(330, 390, '영향은 멈췄고 원인은 아직 남아 있다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.8) }); } }

  // ---------- 장면 3: 해결 (timeout · 재시도 · canary) ----------
  function workers(y, cap, u, t) { // 8개 worker, 각자 Stripe 대기 시간 막대
    for (let i = 0; i < 8; i++) { const x = 70 + i * 104, raw = (t * 30 + i * 9) % 80, w = cap ? Math.min(raw % 7, 5) : Math.min(80, 20 + raw), hot = !cap;
      el('rect', { x, y, width: 90, height: 64, rx: 8, fill: PANEL, stroke: hot ? BAD : GOOD, 'stroke-width': 2 });
      mono(x + 45, y + 24, 'w' + (i + 1), { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700 });
      el('rect', { x: x + 8, y: y + 38, width: 74, height: 12, rx: 3, fill: SOFT });
      el('rect', { x: x + 8, y: y + 38, width: 74 * (w / 80) * clamp(u * 2), height: 12, rx: 3, fill: hot ? BAD : GOOD }); } }
  function s3(t, c) { const { k, u } = c;
    timeline(4, u, k === 0);
    mono(900, 104, 'error ' + tween(c.prev && c.prev.errorRate, c.beat.errorRate, u).toFixed(2) + '%', { 'text-anchor': 'end', 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    if (k === 0) { workers(130, false, u, t);
      tx(480, 250, '모든 worker가 Stripe 응답을 기다린다', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.8) });
      mono(480, 290, 'stripe.Charge.create(amount=..., source=...)', { 'text-anchor': 'middle', 'font-size': 15, opacity: fade(u, 1.2) });
      tx(480, 330, 'timeout을 정하지 않으면 SDK 기본값 80초까지 묶인다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.8) });
      sub(480, 360, '풀이 마르면 새 결제 요청은 5xx', fade(u, 2.2)); return; }
    if (k === 1) { const ax = 120, y = 220, sc = 110; // 초 단위 가로축
      el('line', { x1: ax, y1: y + 40, x2: ax + sc * 6.2, y2: y + 40, stroke: MUT, 'stroke-width': 1.8 });
      [[0, '시도 1'], [1.4, '시도 2'], [3.8, '시도 3']].forEach(([s, n], i) => { const x = ax + s * sc, op = fade(u, 0.2 + i * 0.6);
        card(x + 45, y, 90, 44, { rx: 8, text: n, fs: 14.5, stroke: i < 2 ? BAD : WARN, op });
        if (i < 2) cross(x + 45, y - 40, 9, pop(u, 0.4 + i * 0.6)); });
      [[0.9, 1.4, '대기 1초'], [2.3, 3.8, '대기 2초']].forEach(([a, b, n], i) => { const g = E(u, 0.5 + i * 0.6, 0.9 + i * 0.6);
        el('rect', { x: ax + a * sc, y: y - 6, width: (b - a) * sc * g, height: 12, rx: 6, fill: WARN, opacity: 0.5 });
        tx(ax + (a + b) / 2 * sc, y + 66, n, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.8 + i * 0.6) }); });
      mono(480, 120, 'stop_after_attempt(3) · wait_exponential(min=1, max=4)', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 });
      tx(480, 360, 'reraise=True면 셋 다 실패했을 때 원래 예외가 올라온다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.9) }); return; }
    if (k === 2) { workers(130, true, u, t); pill(480, 250, 'stripe.RequestsClient(timeout=5)', GOOD, pop(u, 0.3), { mono: true, fs: 15 });
      tx(480, 300, '한 호출이 5초를 넘으면 끊고 worker를 돌려준다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.9) });
      mono(480, 340, 'Charge.create(timeout=5)는 API 파라미터로 실려 간다', { 'text-anchor': 'middle', 'font-size': 14.5, fill: BAD, opacity: fade(u, 1.6) }); return; }
    if (k === 3) { card(170, 220, 200, 60, { rx: 10, text: 'mock_create\nAPIConnectionError', fs: 14, mono: true, stroke: BAD, s: pop(u, 0.2) });
      card(480, 220, 170, 60, { rx: 10, text: 'charge(1000)', fs: 15, mono: true, s: pop(u, 0.6) });
      card(790, 220, 220, 60, { rx: 10, text: 'pytest.raises(\nAPIConnectionError)', fs: 14, mono: true, stroke: INFO, s: pop(u, 1.0) });
      dot([[270, 220], [395, 220]], seg(u, 1.2, 1.7), BAD, 7); dot([[565, 220], [680, 220]], seg(u, 1.8, 2.3), BAD, 7);
      tx(480, 330, '같은 사고가 다시 나면 테스트가 먼저 막는다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    // k4: 테스트 통과 + canary
    pill(170, 120, '1 passed', GOOD, pop(u, 0.2), { mono: true });
    [5, 25, 50, 100].forEach((p, i) => { const y = 170 + i * 52, g = E(u, 0.5 + i * 0.45, 0.9 + i * 0.45);
      mono(140, y + 20, 'v2.4.2', { 'font-size': 14.5, 'text-anchor': 'end', 'font-weight': 700 });
      el('rect', { x: 160, y: y + 4, width: 600, height: 24, rx: 5, fill: SOFT }); el('rect', { x: 160, y: y + 4, width: 6 * p * g, height: 24, rx: 5, fill: INFO });
      mono(770, y + 22, p + '%', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.6 + i * 0.45) });
      if (i < 3) tx(830, y + 22, '10분 지켜봄', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.7 + i * 0.45) }); }); }

  // ---------- 장면 4: 회고 (blameless postmortem) ----------
  function doc(k, u) { el('rect', { x: 40, y: 90, width: 330, height: 318, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    mono(58, 116, 'postmortem-INC-1042', { 'font-size': 14.5, 'font-weight': 800 });
    const rows = [[0, 'severity: Sev1 · status: closed'], [1, 'impact: 1h 47m · 3,200명'], [2, 'five_whys: 1 → 2'], [3, 'five_whys: 3 → 5 (root)'], [4, 'action_items: @hong'], [5, '+ @sumi · @joon'], [6, 'blameless_note']];
    rows.forEach(([kk, s], i) => { if (kk > k) return; const y = 150 + i * 36, op = kk === k ? fade(u, 0.1) : 1;
      el('rect', { x: 52, y: y - 20, width: 306, height: 30, rx: 5, fill: kk === k ? ACCBG : SOFT, opacity: op }); mono(62, y, s, { 'font-size': 13.5, opacity: op, fill: kk === k ? ACC : INK }); }); }
  const WHY = ['5xx 급증', 'checkout worker 풀 고갈', 'Stripe 호출이 응답 없이 묶임', 'SDK timeout 미설정 (기본 80초)', 'timeout 강제 lint 룰 없음', '외부 호출 표준 미문서화'];
  function s4(t, c) { const { k, u } = c;
    timeline(k >= 6 ? 6 : 5, u, k === 0 || k === 6); doc(k, u);
    const X = 420;
    if (k === 0) { [['INC-1042', 'incident'], ['Sev1', 'severity'], ['closed', 'status']].forEach(([a, b], i) => { const s = pop(u, 0.4 + i * 0.4);
        card(X + 90 + i * 170, 200, 150, 70, { rx: 10, stroke: i === 1 ? BAD : INK, s }); mono(X + 90 + i * 170, 200, a, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, opacity: clamp(s) }); sub(X + 90 + i * 170, 224, b, clamp(s)); });
      tx(X + 260, 300, '문서가 사고의 공식 기록이 된다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 1) { const g = E(u, 0.2, 1.8), items = [['지속', Math.round(107 * g), (v) => Math.floor(v / 60) + 'h ' + (v % 60) + 'm'], ['영향 사용자', Math.round(3200 * g), (v) => v.toLocaleString('en-US') + '명'], ['실패 결제', Math.round(4180 * g), (v) => v.toLocaleString('en-US') + '건'], ['매출 손실', Math.round(28400 * g), (v) => '$' + v.toLocaleString('en-US')]];
      items.forEach(([n, v, f], i) => { const x = X + 20 + (i % 2) * 250, y = 120 + Math.floor(i / 2) * 110;
        card(x + 110, y + 40, 230, 90, { rx: 10, stroke: GRID, sw: 1.5 }); tx(x + 10, y + 20, n, { 'font-size': 14, fill: MUT, 'font-weight': 600 }); mono(x + 10, y + 60, f(v), { 'font-size': 24, 'font-weight': 800, fill: i === 3 ? BAD : INK }); });
      sub(X + 250, 380, '14:01 ~ 15:48 · 수치는 사고 시나리오 예시', fade(u, 1.6)); return; }
    if (k === 2 || k === 3) { const n = k === 2 ? 3 : 6;
      WHY.slice(0, n).forEach((s, i) => { const y = 100 + i * 52, fresh = (k === 2 && i >= 1) || (k === 3 && i >= 3), sc = fresh ? pop(u, 0.3 + (i - (k === 2 ? 1 : 3)) * 0.5) : 1, root = i === 5;
        card(X + 250, y + 14, 420, 40, { rx: 8, text: s, fs: 15, stroke: root ? BAD : i === 0 ? INK : WARN, sw: root ? 2.8 : 2, color: root ? BAD : INK, s: sc });
        if (i > 0) mono(X + 22, y + 19, 'why' + i, { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: clamp(sc) }); });
      if (k === 3) tx(X + 250, 412, '사람이 아니라 표준이 없던 자리까지 내려간다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
      return; }
    if (k === 4 || k === 5) { const AI = [['@hong', '외부 API timeout 강제 lint 룰', '2026-05-13'], ['@sumi', 'stripe_timeout_count 메트릭 + 알람', '2026-05-10'], ['@joon', '외부 API 호출 표준 wiki', '2026-05-20']];
      AI.slice(0, k === 4 ? 1 : 3).forEach(([o, s, d], i) => { const y = 120 + i * 90, sc = k === 4 || i > 0 ? pop(u, 0.3 + Math.max(0, i - 1) * 0.5) : 1;
        card(X + 250, y + 30, 460, 72, { rx: 10, stroke: ACC, sw: 2, s: sc }); person(X + 60, y + 30, null, { s: 0.6 * sc });
        mono(X + 100, y + 22, o, { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: clamp(sc) }); tx(X + 100, y + 48, s, { 'font-size': 14.5, opacity: clamp(sc) });
        mono(X + 470, y + 22, 'due ' + d, { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT, opacity: clamp(sc) }); });
      tx(X + 250, 400, k === 4 ? 'owner와 기한이 없으면 액션이 아니다' : '예방 · 탐지 · 문서화로 나눠 붙인다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
    // k6 blameless
    const a = fade(u, 0.2), b = fade(u, 1.2);
    tx(X + 250, 150, '"누가 실수했나"', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: MUT, opacity: a });
    if (u > 0.9) el('line', { x1: X + 120, y1: 143, x2: lerp(X + 120, X + 380, E(u, 0.9, 1.3)), y2: 143, stroke: BAD, 'stroke-width': 3.5 });
    tx(X + 250, 230, '"어떤 시스템이 그걸 가능하게 했나"', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: GOOD, opacity: b });
    tx(X + 250, 300, '사람을 고치지 않고 시스템을 고친다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.9) }); }

  const quiz = [
    { q: 'error_rate가 12.4%인 알람이 들어오면 classify()는 어떤 등급을 돌려주는가?',
      o: ['Sev2', 'Sev1', 'Sev3'], a: 1,
      why: 'classify()는 10%를 넘으면 Sev1, 2%를 넘으면 Sev2다. 12.4%는 10%를 넘어 Sev1 가지로 들어가 on-call을 부른다.' },
    { q: '14:06 롤백 뒤 오류율이 0.3%로 내려간 시점의 상태로 맞는 것은 무엇인가?',
      o: ['사용자 영향만 멈췄고 원인은 아직 남아 있다', '원인을 고쳐서 사고가 끝났다', 'v2.4.2가 100%까지 배포됐다'], a: 0,
      why: '완화는 출혈을 멈추는 일이다. 원인인 timeout 문제는 14:31부터 해결 단계에서 고친다.' },
    { q: '고친 코드가 5초 상한을 Charge.create(timeout=5)가 아니라 HTTP 클라이언트에 거는 이유는 무엇인가?',
      o: ['클라이언트에 걸면 재시도가 꺼져서', 'create에 넘기면 상한이 80초로 늘어나서', 'create에 넘긴 timeout은 API 파라미터로 실려 가서 상한이 되지 않아서'], a: 2,
      why: 'stripe-python은 create의 낯선 인자를 요청 본문에 싣는다. 실제로 돌려 보니 본문에 timeout=5가 들어갔고, 상한은 RequestsClient(timeout=5)로 정해졌다.' },
    { q: 'blameless 포스트모템이 why를 이어 가며 찾으려는 것은 무엇인가?',
      o: ['실수한 사람', '그 실수를 가능하게 한 시스템의 빈틈', '매출 손실액'], a: 1,
      why: 'five whys는 timeout 미설정에서 멈추지 않고 lint 룰 부재, 표준 미문서화까지 내려간다. 고칠 대상은 사람이 아니라 그 빈틈이다.' },
  ];

  const summary = [
    '14:01 알람이 오면 오류율로 등급을 매기고, Sev1이면 on-call을 부르고 IC 한 명을 정한다.',
    'IC는 전체 상황을 쥐고, 시스템을 바꾸는 일은 Ops가, 바깥 공지는 Comms 담당이 맡는다.',
    '완화는 원인 분석보다 롤백이 먼저다. 14:06 롤백 뒤 오류율이 12.4%에서 0.3%로 내려갔다.',
    '해결은 timeout 5초를 넣은 v2.4.2를 canary로 올리고, 회고는 사람 대신 시스템의 빈틈을 찾는다.',
  ];
  const review = [
    { q: 'Sev1 호출을 보냈는데 5분이 지나도 ack가 없다. 다음에 일어나야 할 일은?',
      o: ['알람 등급을 Sev2로 내린다', 'escalation 정책이 secondary를 부른다', 'IC가 자동으로 롤백한다'], a: 1,
      why: 'urgency=high 호출에는 5분 ack 룰이 걸려 있다. 응답이 없으면 escalation 정책이 다음 사람을 깨운다.' },
    { q: 'canary 배포 직후 오류율이 12%를 넘었고 원인은 아직 모른다. 가장 먼저 할 일은?',
      o: ['로그에서 원인을 끝까지 찾는다', '재시도 횟수를 늘려 다시 배포한다', '직전 ReplicaSet으로 롤백해 영향부터 멈춘다'], a: 2,
      why: 'kubectl rollout undo는 30초~2분이면 트래픽을 직전 버전으로 돌린다. 원인 분석은 영향을 멈춘 뒤에 해도 늦지 않다.' },
    { q: '포스트모템 action item에 "타임아웃 신경 쓰기" 한 줄만 적혔다. 빠진 것은?',
      o: ['owner와 기한', '매출 손실액', 'five whys 질문 수'], a: 0,
      why: '이 문서의 action item은 @hong 2026-05-13처럼 담당자와 기한을 꼭 단다. 둘이 없으면 아무도 끝내지 않는다.' },
  ];

  R.page({ title: 'Incident 타임라인', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
