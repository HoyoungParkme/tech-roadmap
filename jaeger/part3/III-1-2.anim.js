/* III-1-2 Adaptive / Tail-based 샘플링 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 숫자 출처: 페이지 코드(5,000 / 3 rps, 1%, target 1/s, decision_wait 10s, num_traces 100000 …)
 *   adaptive 확률 변화는 Jaeger post_aggregator 규칙(올릴 때 최대 2배, 허용 오차 0.3, 하한 1e-5)을 python 으로 재현한 값
 *   tail 장면의 trace 4개(a1f3·b7c2·c9d1·e2a8)와 정책 표의 trace 4개는 예시다
 */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, server, dbIcon, cross, check, clock, hbar, kvTable } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO } = C;
  const stream = (route, n, t, sp, col, r) => { for (let i = 0; i < n; i++) dot(route, (t * sp + i / n) % 1, col, r); };
  const tx2 = (x, y, s, a) => s.split('\n').forEach((r, i) => tx(x, y + i * 22, r, a));

  // ───────── 1. head-based 의 한계 ─────────
  function s1(t, c) { const { k, u } = c;
    if (k <= 1) {
      const lanes = [['checkout-api', '5,000 rps', 130, 18], ['admin-api', '3 rps', 290, 1]];
      el('rect', { x: 452, y: 70, width: 22, height: 290, rx: 5, fill: k === 0 ? ACCBG : SOFT, stroke: ACC, 'stroke-width': 2.5 });
      pill(463, 46, 'default 1%', ACC, k === 0 ? pop(u, 0.3) : 1, { mono: true, fs: 14 });
      lanes.forEach(([n, r, y, d], i) => {
        lbl(90, y - 16, n, 1, { 'text-anchor': 'start' }); mono(90, y + 10, r, { 'font-size': 14, fill: MUT });
        el('line', { x1: 200, y1: y, x2: 452, y2: y, stroke: GRID, 'stroke-width': 2 });
        if (i === 0) stream([[200, y], [452, y]], 16, t, 0.6, INK, 4.5);
        else dot([[200, y], [452, y]], (t * 0.18) % 1, INK, 5);
        el('line', { x1: 474, y1: y, x2: k === 1 ? 620 : 700, y2: y, stroke: GRID, 'stroke-width': 2, 'stroke-dasharray': '5 5' });
        if (i === 0) stream([[474, y], [k === 1 ? 620 : 700, y]], 3, t, 0.5, ACC, 6); });
      if (k === 0) { tx(480, 390, '두 서비스 모두 같은 1% 경계를 지난다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) }); return; }
      // k1 결과
      const sc = (v) => Math.max(0, (Math.log10(v) + 2) / 4.7);   // 0.01 ~ 5,000 로그 눈금
      [[50, 3000, 130, ACC], [0.03, 1.8, 290, BAD]].forEach(([ps, pm, y, col], i) => { const g = E(u, 0.2 + i * 0.5, 1.2 + i * 0.5);
        el('rect', { x: 640, y: y - 14, width: 200, height: 28, rx: 4, fill: SOFT });
        el('rect', { x: 640, y: y - 14, width: Math.max(3, 200 * sc(ps) * g), height: 28, rx: 4, fill: col, opacity: 0.85 });
        mono(850, y + 6, ps + ' /s', { 'font-size': 17, 'font-weight': 800, fill: col, opacity: fade(u, 0.6 + i * 0.5) });
        mono(640, y + 40, '1분 ' + pm.toLocaleString('en-US') + '건', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.8 + i * 0.5) }); });
      mono(940, 372, 'admin-api 하루 = 0.03 × 86,400 = 2,592건', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.8) });
      sub(740, 62, '남는 trace/s (로그 눈금)', 1, { 'font-weight': 700 });
      return;
    }
    if (k === 2) {
      tx(60, 50, '요청 하나의 시간선 (지연·에러 값은 예시)', { 'font-size': 15, 'font-weight': 700 });
      const x0 = 120, W = 700, X = (ms) => x0 + (ms / 700) * W;
      el('line', { x1: x0, y1: 330, x2: x0 + W, y2: 330, stroke: MUT, 'stroke-width': 1.8 });
      [0, 100, 200, 300, 400, 500, 600, 700].forEach((m) => { el('line', { x1: X(m), y1: 330, x2: X(m), y2: 336, stroke: MUT }); mono(X(m), 354, m + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
      // 결정
      el('path', { d: `M${X(0)},86 l18,18 l-18,18 l-18,-18 z`, fill: ACCBG, stroke: ACC, 'stroke-width': 2.5 });
      tx(X(0) + 30, 100, '여기서 판정 (1%)', { 'font-size': 15, 'font-weight': 800, fill: ACC });
      mono(X(0) + 30, 124, '→ drop', { 'font-size': 15, 'font-weight': 800, fill: MUT, opacity: fade(u, 0.5) });
      const spans = [[0, 620, 'POST /checkout'], [40, 300, 'payment-api'], [320, 620, 'ledger-db']];
      spans.forEach(([a, b, n], i) => { const g = E(u, 0.6 + i * 0.3, 2.0 + i * 0.1), end = lerp(a, b, g), y = 170 + i * 46;
        el('rect', { x: X(a), y, width: Math.max(2, X(end) - X(a)), height: 30, rx: 5, fill: OFF, opacity: 0.6 });
        mono(X(a) + 8, y + 20, n, { 'font-size': 13.5, opacity: g > 0.15 ? 1 : 0 }); });
      el('line', { x1: X(500), y1: 150, x2: X(500), y2: 330, stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: fade(u, 1.6) });
      mono(X(500), 146, '500ms', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      if (u > 2.1) { cross(X(620) + 18, 278, 9, pop(u, 2.1)); tx(X(620) - 4, 312, 'ERROR', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' }); }
      tx2(860, 222, '결과가 나왔을 땐\n이미 버린 뒤', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.3) });
      return;
    }
    // k3 두 갈래
    card(480, 70, 260, 50, { text: '고정 비율의 두 맹점', fs: 16, stroke: INK, s: pop(u, 0.1) });
    grow(420, 96, 260, 160, seg(u, 0.4, 0.9), MUT); grow(540, 96, 700, 160, seg(u, 0.4, 0.9), MUT);
    // A adaptive: 다이얼
    const ax = 240, ay = 260, a = lerp(-2.2, -0.6, E(u, 0.9, 2.2));
    el('path', { d: `M${ax - 70},${ay} A70,70 0 0 1 ${ax + 70},${ay}`, fill: 'none', stroke: GRID, 'stroke-width': 10, opacity: fade(u, 0.8) });
    el('line', { x1: ax, y1: ay, x2: ax + Math.cos(a) * 60, y2: ay + Math.sin(a) * 60, stroke: ACC, 'stroke-width': 4, opacity: fade(u, 0.8) });
    lbl(ax, 318, 'A. Adaptive', fade(u, 0.9), { fill: ACC }); sub(ax, 342, '저트래픽 비율↑ · 고트래픽 비율↓', fade(u, 1.0), { 'font-size': 14 });
    // B tail: 버퍼 후 결정
    const bx = 720; for (let i = 0; i < 5; i++) el('rect', { x: bx - 90 + i * 30, y: 230, width: 26, height: 40, rx: 4, fill: i < Math.round(lerp(0, 5, E(u, 1.0, 2.0))) ? INFO : PANEL, stroke: GRID, opacity: fade(u, 0.9) });
    grow(bx + 66, 250, bx + 110, 250, seg(u, 2.0, 2.4), ACC);
    if (u > 2.3) check(bx + 126, 250, 10, pop(u, 2.3));
    lbl(bx, 318, 'B. Tail-based', fade(u, 0.9), { fill: INFO }); sub(bx, 342, '완료까지 모은 뒤 결정', fade(u, 1.0), { 'font-size': 14 });
  }

  // ───────── 2. Adaptive ─────────
  // python 재현: 1분마다 p_new = p_old × target / qps, 올릴 때 최대 2배, |qps-1| < 0.3 이면 유지
  const ADM = [0.001, 0.002, 0.004, 0.008, 0.016, 0.032, 0.064, 0.128, 0.256, 0.256, 0.256];
  const CHK = [0.001, 0.0002, 0.0002, 0.0002, 0.0002, 0.0002, 0.0002, 0.0002, 0.0002, 0.0002, 0.0002];
  const L10 = Math.log10;
  function chartP(u0, show) {
    const ax = R.axes(90, 70, 340, 250, { x: [0, 10], y: [-5, 0], xt: [0, 2, 4, 6, 8, 10], xl: '분', yl: '샘플링 확률 (로그)' });
    [[-5, '0.00001'], [-3, '0.001'], [-1, '0.1'], [0, '1']].forEach(([v, s]) => { el('line', { x1: 85, y1: ax.Y(v), x2: 90, y2: ax.Y(v), stroke: MUT }); mono(82, ax.Y(v) + 5, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); });
    return ax; }
  function chartQ() {
    const ax = R.axes(580, 70, 330, 250, { x: [0, 10], y: [-3, 1], xt: [0, 2, 4, 6, 8, 10], xl: '분', yl: '샘플돼 들어온 trace/s (로그)' });
    [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']].forEach(([v, s]) => { el('line', { x1: 575, y1: ax.Y(v), x2: 580, y2: ax.Y(v), stroke: MUT }); mono(572, ax.Y(v) + 5, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); });
    return ax; }
  function s2(t, c) { const { k, u } = c;
    if (k <= 1) {
      server(130, 200, '서비스 + OTel SDK', { lamp: GOOD });
      server(480, 200, 'jaeger-collector', { lamp: k === 1 ? ACC : OFF, stroke: k === 0 ? ACC : INK, s: k === 0 ? pop(u, 0.2) : 1 });
      dbIcon(820, 200, 'Elasticsearch');
      grow(190, 180, 420, 180, k === 0 ? seg(u, 0.6, 1.2) : 1, MUT); stream([[190, 180], [420, 180]], 4, t, 0.5, INK, 4);
      sub(305, 168, 'span', 1);
      grow(420, 222, 190, 222, k === 0 ? seg(u, 1.2, 1.8) : 1, ACC); sub(305, 250, '원격 샘플링 전략', k === 0 ? fade(u, 1.4) : 1, { fill: ACC, 'font-weight': 700 });
      grow(540, 200, 770, 200, k === 0 ? seg(u, 0.9, 1.4) : 1, MUT);
      if (k === 0) { tx(480, 340, '확률을 계산해 SDK에 내려주는 곳 = collector', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
      // 스위치
      const on = E(u, 0.6, 1.3);
      mono(480, 70, 'SAMPLING_CONFIG_TYPE', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' });
      el('rect', { x: 420, y: 86, width: 120, height: 36, rx: 18, fill: on > 0.5 ? ACCBG : SOFT, stroke: on > 0.5 ? ACC : GRID, 'stroke-width': 2 });
      el('circle', { cx: lerp(438, 522, on), cy: 104, r: 14, fill: on > 0.5 ? ACC : OFF });
      mono(400, 110, 'file', { 'font-size': 14.5, 'text-anchor': 'end', fill: on > 0.5 ? OFF : INK, 'font-weight': 700 });
      mono(560, 110, 'adaptive', { 'font-size': 14.5, fill: on > 0.5 ? ACC : OFF, 'font-weight': 800 });
      card(480, 340, 420, 52, { text: '확률의 주인: 설정 파일 → collector', fs: 15, stroke: ACC, color: ACC, s: pop(u, 1.6) });
      return;
    }
    if (k === 4) {
      server(150, 200, 'jaeger-collector', { lamp: ACC });
      kvTable(430, 80, 470, [['admin-api · GET /admin', 'p 0.001', { hot: true }], ['checkout-api · POST /checkout', 'p 0.001', { hot: true }], ['admin-api 처리량', 'qps 0.003'], ['checkout-api 처리량', 'qps 5']].map((r, i) => [r[0], r[1], { ...(r[2] || {}), op: fade(u, 0.4 + i * 0.3) }]), { title: '전략 저장소 (여기서는 ES)', kw: 330, rh: 40 });
      for (let i = 0; i < 2; i++) fly(220, 180, 420, 120 + i * 60, seg(u, 0.3 + i * 0.6, 1.0 + i * 0.6), '기록', { mono: false });
      tx(480, 330, '재시작해도, collector가 여럿이어도 같은 확률을 이어 쓴다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
      sub(480, 362, '지원: memory · cassandra · badger · elasticsearch · opensearch', fade(u, 2.1), { 'font-size': 14 });
      return;
    }
    if (k === 5) {
      tx(60, 50, '1분째 재계산 (python 재현)', { 'font-size': 15, 'font-weight': 700 });
      const rows = [
        ['admin-api', ['qps = 0.001 × 3 = 0.003', '× target/qps = × 333', '올릴 땐 최대 2배 → 0.002'], ACC],
        ['checkout-api', ['qps = 0.001 × 5,000 = 5', '× target/qps = × 0.2', '내릴 땐 바로 → 0.0002'], WARN],
      ];
      rows.forEach(([n, st, col], r) => { const y = 120 + r * 150;
        lbl(120, y, n, fade(u, 0.1 + r * 1.0), { fill: col });
        st.forEach((s, i) => { const x = 330 + i * 230, sc = pop(u, 0.3 + r * 1.0 + i * 0.3);
          card(x, y, 214, 52, { text: s, fs: 13.5, mono: true, stroke: i === 2 ? col : GRID, color: i === 2 ? col : INK, sw: i === 2 ? 2.5 : 1.8, s: sc });
          if (i < 2) grow(x + 108, y, x + 122, y, seg(u, 0.5 + r * 1.0 + i * 0.3, 0.7 + r * 1.0 + i * 0.3), MUT); }); });
      return;
    }
    // k2, k3, k6: 두 그래프
    const A = chartP(), Q = chartQ();
    if (k >= 2) { // 목표 1/s 와 1분 눈금
      el('line', { x1: Q.X(0), y1: Q.Y(0), x2: Q.X(10), y2: Q.Y(0), stroke: GOOD, 'stroke-width': 2.5, opacity: k === 2 ? fade(u, 0.3) : 1 });
      mono(Q.X(10), Q.Y(0) - 8, 'target 1', { 'font-size': 14, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end', opacity: k === 2 ? fade(u, 0.3) : 1 });
      if (k === 2) for (let m = 1; m <= 10; m++) { const x = A.X(m); el('line', { x1: x, y1: 70, x2: x, y2: 320, stroke: GRID, 'stroke-dasharray': '3 5', opacity: fade(u, 0.8 + m * 0.1) }); }
      if (k === 2) tx(260, 392, '1분마다 다시 계산', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
    }
    if (k >= 3) {
      el('rect', { x: Q.X(0), y: Q.Y(L10(1.3)), width: Q.X(10) - Q.X(0), height: Q.Y(L10(0.7)) - Q.Y(L10(1.3)), fill: GOOD, opacity: 0.12 });
      el('line', { x1: A.X(0), y1: A.Y(-5), x2: A.X(10), y2: A.Y(-5), stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: k === 3 ? fade(u, 0.8) : 1 });
      mono(A.X(10), A.Y(-5) - 8, '하한 0.00001', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'end', opacity: k === 3 ? fade(u, 0.8) : 1 });
      el('circle', { cx: A.X(0), cy: A.Y(-3), r: 7, fill: INK, opacity: k === 3 ? fade(u, 0.3) : 1 });
      if (k === 3) mono(A.X(0) + 12, A.Y(-3) - 10, '시작 0.001', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.3) });
      if (k === 3) tx(745, 392, '±30% 띠 안이면 그대로 둔다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4) });
    }
    if (k === 6) {
      const g = E(u, 0.2, 2.2), pts = (arr, f) => arr.map((v, i) => [i, f(v)]);
      R.line(A, pts(ADM, L10), g, ACC); R.line(A, pts(CHK, L10), g, WARN);
      R.line(Q, pts(ADM, (v) => L10(v * 3)), g, ACC); R.line(Q, pts(CHK, (v) => L10(v * 5000)), g, WARN);
      const op = fade(u, 2.1);
      mono(A.X(8), A.Y(L10(0.256)) - 12, 'admin 0.256', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: op });
      mono(A.X(5), A.Y(L10(0.0002)) + 22, 'checkout 0.0002', { 'font-size': 14, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: op });
      mono(Q.X(10), Q.Y(L10(0.768)) + 22, '0.77/s', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'end', opacity: op });
      mono(Q.X(1.2), Q.Y(L10(5)) - 4, '5/s → 1/s', { 'font-size': 14, 'font-weight': 800, fill: WARN, opacity: op });
      tx(480, 400, '확률은 트래픽에 반비례, 남는 양은 목표 근처로 모인다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) });
    }
  }

  // ───────── 3. Tail-based (버퍼) ─────────
  const TR = [['a1f3', 6, 'ERROR', BAD], ['b7c2', 4, '720ms', WARN], ['c9d1', 5, '정상', MUT], ['e2a8', 3, '정상', MUT]];
  function buffer(k, u, fill, verdict) {
    tx(250, 92, 'trace_id 별 버퍼 (예시 4개)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    TR.forEach(([id, n, tag, col], i) => { const y = 110 + i * 56, got = Math.min(n, Math.round(n * fill));
      mono(250, y + 24, id, { 'font-size': 15, 'font-weight': 800 });
      for (let j = 0; j < n; j++) el('rect', { x: 310 + j * 30, y: y + 6, width: 26, height: 26, rx: 4, fill: j < got ? (tag === '정상' ? INFO : col) : PANEL, stroke: GRID, opacity: j < got ? 0.8 : 1 });
      if (fill >= 1) mono(500, y + 24, tag, { 'font-size': 14, 'font-weight': 700, fill: col });
      const v = verdict && verdict[i]; if (v) { const [txt, ok, a] = v; pill(640, y + 19, txt, ok ? GOOD : OFF, pop(u, a), { fs: 14 }); } }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) {
      card(110, 200, 150, 120, { stroke: INFO, sw: 2.5, s: pop(u, 0.1) });
      mono(110, 170, 'tail_sampling', { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO });
      clock(110, 222, 30, E(u, 0.4, 2.6), INFO, null);
      mono(110, 288, 'decision_wait ' + Math.round(lerp(0, 10, E(u, 0.4, 2.6))) + 's', { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle' });
      buffer(k, u, E(u, 0.4, 2.4));
      tx2(820, 190, '첫 span 이후\n10초 동안 모은다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      return;
    }
    if (k === 1) {
      tx(80, 70, '메모리에 들고 있는 trace', { 'font-size': 15, 'font-weight': 700 });
      const W = 760, cap = 100000, inflight = 20000;
      el('rect', { x: 80, y: 90, width: W, height: 44, rx: 6, fill: SOFT, stroke: GRID });
      el('rect', { x: 80, y: 90, width: W * (inflight / cap) * E(u, 0.4, 1.6), height: 44, rx: 6, fill: INFO, opacity: 0.8 });
      mono(80 + W, 160, 'num_traces 100,000', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end' });
      mono(80 + W * 0.2, 160, '20,000', { 'font-size': 15, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      card(480, 260, 560, 60, { stroke: GRID, s: pop(u, 1.2) });
      mono(480, 266, '2,000 trace/s × decision_wait 10s = 20,000 개', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      sub(480, 330, 'expected_new_traces_per_sec는 자료구조 크기용 예상치다 (상한 아님)', fade(u, 1.9), { 'font-size': 14.5 });
      sub(480, 360, '기본값: decision_wait 30s · num_traces 50,000', fade(u, 2.2), { 'font-size': 14 });
      return;
    }
    if (k >= 2 && k <= 4) {
      const v = [];
      v[0] = ['KEEP · status_code', true, k === 2 ? 0.4 : -1];
      if (k >= 3) v[1] = ['KEEP · latency', true, k === 3 ? 0.4 : -1];
      if (k >= 4) { v[2] = ['drop · 1% 탈락', false, 0.4]; v[3] = ['KEEP · 1% 당첨', true, 1.0]; }
      buffer(k, u, 1, v);
      const pol = [['keep-errors', 'status_codes: [ERROR]'], ['keep-slow', 'threshold_ms: 500'], ['sample-normal', 'sampling_percentage: 1']][k - 2];
      card(130, 200, 210, 70, { stroke: ACC, sw: 2.2, s: pop(u, 0.1) });
      mono(130, 194, pol[0], { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      mono(130, 218, pol[1], { 'font-size': 13.5, 'text-anchor': 'middle' });
      if (k === 3) { const y = 166; el('line', { x1: 310 + 500 / 720 * 120, y1: y - 6, x2: 310 + 500 / 720 * 120, y2: y + 42, stroke: WARN, 'stroke-width': 2.5, 'stroke-dasharray': '4 4' }); }
      if (k === 4) sub(640, 360, '정상 둘의 당락은 예시 (trace_id 해시로 정해진다)', fade(u, 1.4), { 'font-size': 14 });
      return;
    }
    // k5 흐름
    const st = [['span 도착', INK], ['trace_id 별 버퍼', INFO], ['10s 대기', INFO], ['모든 정책 평가', ACC], ['하나라도 sample → KEEP', GOOD]];
    st.forEach(([s, col], i) => { const x = 100 + i * 190, sc = pop(u, 0.2 + i * 0.4);
      card(x, 190, 172, 64, { text: s, fs: 14.5, stroke: col, color: col, s: sc });
      if (i < 4) grow(x + 88, 190, x + 102, 190, seg(u, 0.5 + i * 0.4, 0.8 + i * 0.4), MUT); });
    stream([[20, 300], [940, 300]], 10, t, 0.3, OFF, 4.5);
    tx(480, 360, '결과(에러·지연)를 본 다음에 판정한다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 2.2) });
  }

  // ───────── 4. 정책 결합 표 ─────────
  const ROWS = [['vip · ERROR', true, true], ['free · ERROR', true, false], ['vip · OK', false, true], ['free · OK', false, false]];
  const COLS = [['is-error', 330], ['is-vip', 440], ['A = AND', 550], ['B all-errors', 680], ['C 0.5%', 790], ['OR', 890]];
  function mark(x, y, ok, s) { card(x, y, 70, 40, { stroke: ok ? GOOD : GRID, fill: ok ? GOODBG : PANEL, s }); if (s > 0.5) { if (ok) check(x, y, 10); else mono(x, y + 6, '–', { 'font-size': 18, fill: OFF, 'text-anchor': 'middle' }); } }
  function s4(t, c) { const { k, u } = c;
    if (k === 6) {
      tx(60, 50, '결정 뒤에 늦게 온 span', { 'font-size': 15, 'font-weight': 700 });
      [['trace가 아직 버퍼에 있다', '이미 내린 결정을 따른다', GOOD], ['trace가 버퍼에서 밀려났다', '새 trace처럼 10s 기다려 다시 판정', BAD]].forEach(([a, b, col], i) => {
        const y = 140 + i * 140, x0 = 100, X = (s) => x0 + s * 30;
        el('line', { x1: x0, y1: y, x2: X(14), y2: y, stroke: MUT, 'stroke-width': 1.8 });
        [0, 10, 12].forEach((s) => mono(X(s), y + 22, s + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
        for (let j = 0; j < 4; j++) el('rect', { x: X(j * 1.5) - 8, y: y - 30, width: 16, height: 22, rx: 3, fill: INFO, opacity: 0.8 });
        el('line', { x1: X(10), y1: y - 40, x2: X(10), y2: y + 6, stroke: ACC, 'stroke-width': 3, opacity: fade(u, 0.3) });
        mono(X(10), y - 46, '판정', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
        const g = E(u, 0.6 + i * 0.6, 1.2 + i * 0.6); el('rect', { x: lerp(X(14), X(12), g) - 8, y: y - 30, width: 16, height: 22, rx: 3, fill: col, opacity: g > 0 ? 0.9 : 0 });
        tx(X(14) + 30, y - 16, a, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8 + i * 0.6) });
        tx(X(14) + 30, y + 8, b, { 'font-size': 14, fill: col, 'font-weight': 700, opacity: fade(u, 1.0 + i * 0.6) }); });
      tx(480, 400, '아래 경우는 한 trace가 조각나 저장될 수 있다 · 바깥은 OR, and 안쪽은 AND', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.2) });
      return;
    }
    // 머리글
    const showCol = (i) => (i < 3 ? k >= 1 : i === 3 ? k >= 4 : k >= 5);
    tx(60, 46, 'trace (예시)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    ROWS.forEach(([n], r) => mono(60, 120 + r * 62, n, { 'font-size': 15, 'font-weight': 700, opacity: k === 0 ? fade(u, 0.2 + r * 0.2) : 1 }));
    if (k === 0) { [['A vip-payment-error', 440], ['B all-errors', 680], ['C baseline', 790]].forEach(([s, x], i) => pill(x, 50, s, INK, pop(u, 0.5 + i * 0.3), { fs: 13.5 }));
      tx(600, 380, '정책은 모두 평가한다 · 순서는 결과를 바꾸지 않는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
    el('rect', { x: 280, y: 30, width: 320, height: 300, rx: 10, fill: 'none', stroke: INK, 'stroke-dasharray': '6 5', 'stroke-width': 1.5, opacity: k === 1 ? fade(u, 0.2) : 1 });
    mono(440, 352, 'type: and (안쪽 AND)', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
    COLS.forEach(([n, x], i) => { if (!showCol(i)) return; mono(x, 64, n, { 'font-size': 13.5, 'font-weight': 800, 'text-anchor': 'middle', fill: i === 5 ? ACC : INK, opacity: (k === 1 && i < 3) || (k === 4 && i === 3) || (k === 5 && i > 3) ? fade(u, 0.2) : 1 }); });
    ROWS.forEach(([n, err, vip], r) => { const y = 114 + r * 62, A = err && vip, C0 = false, OR = A || err || C0;
      const cell = (i, ok, beatAt, d) => { if (k < beatAt) return; mark(COLS[i][1], y, ok, k === beatAt ? pop(u, d + r * 0.15) : 1); };
      cell(0, err, 2, 0.3); cell(1, vip, 3, 0.3); cell(2, A, 3, 1.2); cell(3, err, 4, 0.3); cell(4, C0, 5, 0.2);
      if (k >= 5) { const s = pop(u, 1.3 + r * 0.15); pill(COLS[5][1], y, OR ? 'KEEP' : 'drop', OR ? GOOD : OFF, s, { fs: 14 }); } });
    if (k === 5) sub(790, 370, 'C의 당락은 예시', fade(u, 1.8), { 'font-size': 14 });
    if (k === 4) sub(680, 370, 'A와 겹쳐도 된다', fade(u, 1.2), { 'font-size': 14 });
  }

  // ───────── 5. 선택 기준 ─────────
  function s5(t, c) { const { k, u } = c;
    if (k === 0) {
      const x0 = 260, W = 560, X = (f) => x0 + f * W;
      [['head', 0, ACC], ['adaptive', 0, WARN], ['tail', 1.25, INFO]].forEach(([n, f, col], i) => { const y = 110 + i * 90;
        lbl(150, y + 5, n, 1, { fill: col });
        el('line', { x1: X(0), y1: y, x2: X(0.75), y2: y, stroke: OFF, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: fade(u, 0.2) });
        mono(X(0), y + 30, '시작', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); mono(X(0.75), y + 30, '완료', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
        const fx = X(f ? 0.85 : 0), s = pop(u, 0.6 + i * 0.4);
        el('path', { d: `M${fx},${y - 18} l14,14 l-14,14 l-14,-14 z`, fill: col, transform: `translate(${fx * (1 - s)} ${(y - 4) * (1 - s)}) scale(${s})` });
        if (f) mono(fx + 22, y + 5, '+ decision_wait', { 'font-size': 13.5, fill: INFO, opacity: fade(u, 1.6) }); });
      tx(480, 390, '에러 100% 보존은 완료 뒤에 정하는 tail만 가능하다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      return;
    }
    if (k === 1) {
      tx(60, 50, '대가 (코드 비교표)', { 'font-size': 15, 'font-weight': 700 });
      const rows = [['메모리 비용', [1, 1, 3], ['낮음', '낮음', '높음']], ['운영 난이도', [1, 2, 3], ['단순', '중간', '복잡']]];
      ['head', 'adaptive', 'tail'].forEach((n, j) => lbl(330 + j * 210, 96, n, 1, { fill: [ACC, WARN, INFO][j] }));
      rows.forEach(([n, lv, ws], i) => { const y = 160 + i * 110; tx(80, y + 6, n, { 'font-size': 16, 'font-weight': 700 });
        lv.forEach((v, j) => { const x = 270 + j * 210; for (let q = 0; q < 3; q++) el('rect', { x: x + q * 40, y: y - 30 + (2 - q) * 0, width: 32, height: 40, rx: 4, fill: q < v ? (v === 3 ? BAD : [ACC, WARN, INFO][j]) : SOFT, opacity: q < v ? fade(u, 0.3 + i * 0.5 + j * 0.15 + q * 0.1) : 1 });
          tx(x + 56, y + 34, ws[j], { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.6 + i * 0.5 + j * 0.15) }); }); });
      return;
    }
    if (k === 2) {
      [['head probabilistic', '단순·저비용으로 시작', ACC], ['adaptive', '트래픽 편차가 크면', WARN], ['tail', '에러·지연을 꼭 남겨야 하면', INFO]].forEach(([a, b, col], i) => {
        const x = 110 + i * 270, y = 320 - i * 90, h = 420 - y - 40, s = E(u, 0.2 + i * 0.5, 0.8 + i * 0.5);
        el('rect', { x, y: y + h * (1 - s), width: 250, height: h * s, rx: 8, fill: col, opacity: 0.18 });
        el('rect', { x, y: y + h * (1 - s), width: 250, height: 5, fill: col, opacity: s > 0.05 ? 1 : 0 });
        lbl(x + 125, y + 34, a, fade(u, 0.5 + i * 0.5), { fill: col }); sub(x + 125, y + 58, b, fade(u, 0.6 + i * 0.5), { 'font-size': 14 }); });
      tx(110, 60, '대체가 아니라 필요할 때 한 단계씩 올린다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      return;
    }
    // k3, k4: 2단 구성
    const edges = [100, 210, 320];
    edges.forEach((y, i) => { server(110, y, null, { s: 0.6, lamp: GOOD }); mono(170, y + 5, 'edge ' + (i + 1), { 'font-size': 14, 'font-weight': 700 }); });
    el('rect', { x: 250, y: 70, width: 16, height: 280, rx: 4, fill: ACCBG, stroke: ACC, 'stroke-width': 2 });
    pill(258, 40, 'head 10%', ACC, k === 3 ? pop(u, 0.3) : 1, { mono: true, fs: 14 });
    edges.forEach((y) => { stream([[60, y], [250, y]], 6, t, 0.6, OFF, 4); });
    if (k === 3) {
      mono(258, 386, '100 → 10', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      edges.forEach((y) => dot([[266, y], [600, y]], (t * 0.5) % 1, ACC, 5.5));
      tx2(620, 205, '뒤쪽 collector로 가는 양이\n10분의 1로 준다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
      return;
    }
    // k4: trace_id 로드밸런싱 → tail collector 2대
    card(430, 210, 120, 64, { text: 'LB\nby trace_id', fs: 14, stroke: INK, s: pop(u, 0.2) });
    edges.forEach((y) => grow(266, y, 368, 210, 1, GRID, { plain: true }));
    const cols = [[ACC, 120], [WARN, 300]];
    server(700, 120, 'tail collector 1', { s: 0.8, lamp: ACC }); server(700, 300, 'tail collector 2', { s: 0.8, lamp: WARN });
    for (let i = 0; i < 6; i++) { const [col, ty] = cols[i % 2]; dot([[490, 210], [640, ty]], (t * 0.5 + i / 6) % 1, col, 6); }
    sub(560, 400, '같은 trace의 span은 늘 같은 collector로 (색 = trace)', fade(u, 0.6), { 'font-size': 14 });
    tx(780, 210, 'keep: errors · slow>500ms', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
    if (c.k === 4) tx(480, 40, '엣지에서 버린 90% 안의 에러는 되살릴 수 없다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
  }
  function s5b(t, c) { const { k, u } = c;
    if (k < 5) return s5(t, c);
    [['adaptive', '파라미터가 많아 초기 튜닝이 까다롭다', WARN], ['tail', '결과가 decision_wait만큼 늦게 보인다', INFO], ['tail', '메모리·LB 비용 → 전 구간 적용 금물', BAD], ['저트래픽', 'min-sampling-probability로 바닥을 지킨다', ACC]].forEach(([a, b, col], i) => {
      const y = 80 + i * 78, s = pop(u, 0.2 + i * 0.4);
      card(480, y, 700, 60, { stroke: col, sw: 2, s });
      mono(160, y + 6, a, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: fade(u, 0.3 + i * 0.4) });
      tx(300, y + 6, b, { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 0.35 + i * 0.4) }); });
    tx(480, 400, '핵심 경로에만 tail을 붙인다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 2.2) });
  }

  const quiz = [
    { q: '모든 서비스에 1%를 걸었을 때 3 rps인 admin-api에서 하루에 남는 trace는 몇 건인가?',
      o: ['약 26건', '약 2,592건', '약 259,200건'], a: 1,
      why: '3 × 1% = 초당 0.03건이고, 86,400초를 곱하면 2,592건이다. 1분에 2건도 안 된다.' },
    { q: 'adaptive 샘플링에서 확률을 올려야 할 때 collector가 한 번에 바꾸는 폭은 어떻게 되는가?',
      o: ['한 번에 최대 2배까지만 올린다', '목표에 맞는 값으로 한 번에 올린다', '항상 0.001씩 더한다'], a: 0,
      why: '과샘플링을 막으려고 올릴 때는 최대 2배로 묶고, 내릴 때는 바로 내린다. 그래서 admin-api는 0.001에서 0.256까지 8분이 걸렸다.' },
    { q: 'tail_sampling에서 expected_new_traces_per_sec 값은 무엇에 쓰이는가?',
      o: ['초당 유입 trace의 상한', '정책 평가 순서', '자료구조 크기를 잡는 예상치'], a: 2,
      why: '메모리에 들고 있을 trace 수의 상한은 num_traces다. expected_new_traces_per_sec는 크기를 미리 잡는 데 쓰는 예상치다.' },
    { q: 'free 등급 고객의 ERROR trace는 이 장의 조합 정책에서 어떻게 되는가?',
      o: ['A가 거짓이라 drop', 'B가 sample이라 KEEP', 'C의 0.5%에 당첨될 때만 KEEP'], a: 1,
      why: '정책은 모두 평가되고 하나라도 sample이면 보존한다. A(VIP 그리고 에러)는 거짓이지만 B(all-errors)가 잡는다.' },
    { q: '엣지에서 head 10%, 뒤에서 tail로 에러를 건지는 2단 구성의 한계는 무엇인가?',
      o: ['엣지에서 버린 90% 안의 에러는 되살릴 수 없다', 'tail collector가 head 결정을 무시한다', 'trace_id 로드밸런싱이 필요 없어진다'], a: 0,
      why: 'tail은 앞단을 통과한 10% 안에서만 고를 수 있다. 에러를 하나도 놓치지 않으려면 그 경로는 head에서 줄이지 않는다.' },
  ];

  const summary = [
    '같은 1%라도 5,000 rps는 초당 50건이 남고 3 rps는 하루 2,592건뿐이다.',
    'adaptive는 1분마다 샘플 처리량을 재서 서비스마다 초당 1건에 맞게 확률을 고친다.',
    'tail-based는 span을 trace_id별로 모았다가 에러와 지연을 보고 남길지 정한다.',
    '정책은 모두 평가해 하나라도 sample이면 남기고, tail은 메모리가 들어 핵심 경로에만 붙인다.',
  ];
  const review = [
    { q: 'adaptive를 켰는데 3 rps 서비스의 확률이 첫 몇 분 동안 천천히만 오른다. 가장 그럴듯한 이유는?',
      o: ['올릴 때는 한 번에 최대 2배로 묶여 있어서', 'target-samples-per-second가 0이라서', '전략 저장소가 없으면 확률이 내려가기만 해서'], a: 0,
      why: '과샘플링을 막으려고 올리는 폭을 2배로 제한한다. 0.001에서 시작하면 0.256까지 8번의 재계산이 걸린다.' },
    { q: 'tail collector를 3대로 늘렸더니 에러 trace 일부가 KEEP 되지 않고 span이 반쪽만 저장된다. 먼저 의심할 것은?',
      o: ['decision_wait가 너무 길다', 'span이 trace_id 기준으로 같은 collector에 모이지 않는다', 'status_code 정책 순서가 뒤에 있다'], a: 1,
      why: '한 trace의 span이 여러 collector로 흩어지면 어느 쪽도 trace 전체를 보지 못한다. 앞단에 trace_id 로드밸런싱이 필요하다.' },
    { q: 'baseline 0.5% 정책을 policies 맨 앞으로 옮기면 에러 trace 보존은 어떻게 되는가?',
      o: ['에러도 0.5%만 남는다', '정책이 하나도 평가되지 않는다', '그대로 전량 남는다'], a: 2,
      why: '정책은 순서와 상관없이 모두 평가해 OR로 합친다. all-errors가 sample을 내면 결과는 KEEP이다.' },
  ];

  R.page({ title: 'Adaptive · Tail-based 샘플링', scenes: [s1, s2, s3, s4, s5b], quiz, summary, review });
})();
