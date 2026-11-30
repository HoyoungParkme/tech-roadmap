/* III-1-1 Probabilistic / Rate-Limiting 샘플링 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 숫자 출처: 페이지 코드 주석(10k RPS, 20KB), python 재현(trace_id 하위 64비트 규칙, 토큰 버킷 Go 코드를 그대로 옮김)
 *   - random.Random(42) 로 만든 trace_id 100,000개: 1% → 1,068개, 0.5% → 526개, 5% → 5,043개, 처음 200개 중 1% 통과 3개
 *   - 토큰 버킷 10/s: 1,000 rps 와 100,000 rps 모두 초당 통과 [19, 10, 10]
 */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, server, dbIcon, cross, check, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, WARN, WARNBG, INFO } = C;

  const stream = (route, n, t, sp, col, r) => { for (let i = 0; i < n; i++) dot(route, (t * sp + i / n) % 1, col, r); };
  const fmt = (v) => Math.round(v).toLocaleString('en-US');

  // ───────── 1. AlwaysOn ─────────
  const Y = 100;
  function s1(t, c) { const { k, u } = c;
    server(80, Y, '서비스 SDK', { lamp: ACC });
    el('rect', { x: 230, y: Y - 44, width: 18, height: 88, rx: 4, fill: k === 0 ? ACCBG : SOFT, stroke: INK, 'stroke-width': 2 });
    lbl(239, Y - 54, 'sampler');
    pill(239, Y + 66, 'param 1.0', BAD, k === 0 ? pop(u, 0.3) : 1, { mono: true, fs: 14 });
    const full = k === 4 ? 8 : 3 + (k >= 1 ? 2 : 0);
    tx(360, Y - 34, 'collector 큐', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    cells(360, Y - 22, new Array(8).fill(''), { w: 22, h: 44, gap: 4, style: (i) => ({ fill: i < full ? (k === 4 ? BAD : ACC) : PANEL, stroke: k === 4 ? BAD : GRID, op: i < full ? 0.85 : 1 }) });
    dbIcon(820, Y, 'Elasticsearch', { op: k === 0 ? 0.35 : 1, stroke: k >= 3 ? BAD : INK });
    stream([[130, Y], [770, Y]], 14, t, 0.45, ACC, 5);
    if (k === 4) for (let i = 0; i < 6; i++) { const f = (t * 0.6 + i / 6) % 1; el('circle', { cx: 560 + f * 30, cy: Y + 26 + f * 90, r: 5, fill: BAD, opacity: 1 - f }); }

    if (k === 0) {
      tx(80, 238, 'trace 100개가 들어오면', { 'font-size': 15, 'font-weight': 700 });
      const n = Math.round(lerp(0, 20, E(u, 0.3, 1.8)));
      cells(80, 256, new Array(20).fill(''), { w: 26, h: 30, gap: 5, style: (i) => ({ fill: i < n ? ACC : PANEL, stroke: i < n ? ACC : GRID }) });
      sub(390, 316, '한 칸 = trace 5개', fade(u, 0.6));
      mono(845, 262, '통과 ' + Math.round(lerp(0, 100, E(u, 0.3, 1.8))) + '%', { 'font-size': 24, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      mono(845, 300, '드롭 0', { 'font-size': 18, 'font-weight': 700, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      tx(480, 380, '걸러지는 trace가 하나도 없다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: BAD, opacity: fade(u, 2) });
    }
    if (k === 1) {
      for (let i = 0; i < 3; i++) fly(600, Y - 70, 800, Y - 40, seg(u, 0.2 + i * 0.6, 1.0 + i * 0.6), 'jaeger-span-…', { mono: true });
      pill(820, Y + 100, 'index-prefix: jaeger', INFO, pop(u, 0.4), { mono: true, fs: 13.5 });
      tx(80, 268, '색인되는 span', { 'font-size': 15, 'font-weight': 700 });
      hbar(80, 282, 640, 100, 100, { h: 26, u: E(u, 0.4, 1.8), text: '100%', col: ACC });
      sub(400, 340, 'sampler를 지난 span은 전부 역색인에 들어간다', fade(u, 1.6), { 'font-size': 14 });
    }
    if (k === 2) {
      const row = [['10,000 RPS', 140], ['×', 255], ['86,400 s', 360], ['=', 470], ['8.64억 req/day', 610]];
      row.forEach(([s, x], i) => (s.length < 2 ? mono(x, 280, s, { 'font-size': 22, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.2 + i * 0.25) })
        : card(x, 272, s.length * 9.6 + 34, 46, { text: s, fs: 16, mono: true, stroke: i === 4 ? ACC : INK, color: i === 4 ? ACC : INK, s: pop(u, 0.2 + i * 0.25) })));
      card(330, 350, 230, 46, { text: '× 20 span × 1 KB', fs: 16, mono: true, s: pop(u, 1.4) });
      mono(495, 358, '=', { 'font-size': 22, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.6) });
      const tb = tween(0, 17.28, seg(u, 1.6, 2.6), 0.9);
      card(650, 350, 220, 50, { text: '≈ ' + tb.toFixed(2) + ' TB/day', fs: 18, mono: true, stroke: BAD, color: BAD, s: pop(u, 1.7) });
    }
    if (k === 3) {
      const x0 = 130, base = 400, h = 150 / 170;
      tx(80, 222, '누적 디스크 (주 샤드 17 TB + 복제본 17 TB /일)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      for (let d = 0; d < 5; d++) { const g = E(u, 0.2 + d * 0.32, 0.7 + d * 0.32), x = x0 + d * 150, tot = 34 * (d + 1);
        const hp = 17 * (d + 1) * h * g, hr = 17 * (d + 1) * h * g;
        el('rect', { x, y: base - hp, width: 70, height: hp, fill: ACC, opacity: 0.85 });
        el('rect', { x, y: base - hp - hr, width: 70, height: hr, fill: WARN, opacity: 0.85 });
        mono(x + 35, base - hp - hr - 8, tot + ' TB', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: g > 0.95 ? 1 : 0 });
        tx(x + 35, base + 18, (d + 1) + '일', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }
      tx(860, 300, '주 샤드', { 'font-size': 14, fill: ACC, 'font-weight': 700, 'text-anchor': 'middle' });
      tx(860, 324, '복제본', { 'font-size': 14, fill: WARN, 'font-weight': 700, 'text-anchor': 'middle' });
    }
    if (k === 4) {
      [['① 큐 overflow', 'queue.size를 넘친다'], ['② span drop 급증', 'spans_dropped_total ↑'], ['③ ES bulk 429', '쓰기 거부 → 손실 불규칙']].forEach(([a, b], i) => {
        const x = 170 + i * 310, s = pop(u, 0.3 + i * 0.6);
        card(x, 300, 270, 74, { stroke: BAD, sw: 2.2, s });
        tx(x, 292, a, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.4 + i * 0.6) });
        mono(x, 318, b, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.4 + i * 0.6) });
        if (i < 2) grow(x + 138, 300, x + 172, 300, seg(u, 0.7 + i * 0.6, 1.0 + i * 0.6), BAD); });
      tx(480, 390, '드롭 0으로 시작했는데, 결국 trace가 무작위로 사라진다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INK, opacity: fade(u, 2.1) });
    }
  }

  // ───────── 2. Probabilistic ─────────
  // python: random.Random(42) 의 trace_id 처음 60개, 하위 64비트 / 2^64
  const P60 = [0.111, 0.245, 0.102, 0.545, 0.032, 0.233, 0.561, 0.701, 0.449, 0.869, 0.16, 0.278, 0.763, 0.38, 0.344, 0.043, 0.125, 0.079, 0.629, 0.362, 0.07, 0.773, 0.855, 0.38, 0.834, 0.355, 0.702, 0.071, 0.534, 0.462, 0.925, 0.22, 0.768, 0.822, 0.401, 0.913, 0.718, 0.499, 0.643, 0.14, 0.539, 0.428, 0.362, 0.138, 0.756, 0.153, 0.68, 0.385, 0.468, 0.553, 0.68, 0.885, 0.769, 0.294, 0.003, 0.72, 0.762, 0.106, 0.842, 0.199];
  // 처음 200개 중 위치가 0.1 아래인 24개 (python)
  const P24 = [0.0318, 0.0435, 0.0788, 0.0696, 0.0714, 0.0032, 0.021, 0.0674, 0.0542, 0.0979, 0.0933, 0.0022, 0.0585, 0.061, 0.0501, 0.0569, 0.068, 0.0397, 0.0093, 0.0688, 0.0508, 0.0387, 0.0276, 0.0444];
  function numberLine(x, y, w, max, ticks) {
    el('line', { x1: x, y1: y, x2: x + w, y2: y, stroke: INK, 'stroke-width': 2 });
    ticks.forEach((v) => { const X = x + (v / max) * w; el('line', { x1: X, y1: y, x2: X, y2: y + 6, stroke: MUT }); mono(X, y + 24, String(v), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    return (v) => x + (v / max) * w; }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) {
      tx(60, 60, 'trace_id 60개의 위치 = 하위 64비트 ÷ 2^64', { 'font-size': 15, 'font-weight': 700 });
      const X = numberLine(80, 220, 800, 1, [0, 0.25, 0.5, 0.75, 1]);
      const p = lerp(1, 0.01, E(u, 0.5, 2.0));
      P60.forEach((v, i) => { const keep = v < p, cy = 196 - (i % 5) * 22;
        el('circle', { cx: X(v), cy, r: 6, fill: keep ? ACC : OFF, opacity: fade(u, 0.05 + i * 0.006) }); });
      el('line', { x1: X(p), y1: 80, x2: X(p), y2: 232, stroke: BAD, 'stroke-width': 3 });
      mono(X(p) + (p > 0.5 ? -8 : 8), 96, 'param ' + p.toFixed(2), { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': p > 0.5 ? 'end' : 'start' });
      const kept = P60.filter((v) => v < p).length;
      card(480, 320, 360, 64, { stroke: ACC, sw: 2 });
      mono(480, 328, '60개 중 ' + kept + '개 통과', { 'font-size': 20, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      sub(480, 380, '경계선 왼쪽에 떨어진 trace만 남는다', fade(u, 1.8), { 'font-size': 14 });
      return;
    }
    if (k === 1 || k === 2) {
      tx(60, 60, '서비스마다 다른 경계 (trace_id 100,000개로 python 재현)', { 'font-size': 15, 'font-weight': 700 });
      const rows = [['default', 0.01, 1068, INK], ['checkout-api', 0.005, 526, WARN], ['payment-api', 0.05, 5043, GOOD]];
      rows.forEach(([n, p, cnt, col], i) => { if (i === 2 && k === 1) return;
        const y = 120 + i * 90, a = (k === 1 && i === 1) || (k === 2 && i === 2) ? E(u, 0.3, 1.5) : 1, w = 560 * (p / 0.06) * a;
        lbl(150, y + 14, n, 1, { fill: col, 'text-anchor': 'end', opacity: (k === 1 && i === 1) || (k === 2 && i === 2) ? fade(u, 0.2) : 1 });
        el('rect', { x: 170, y, width: 560, height: 26, rx: 4, fill: SOFT });
        el('rect', { x: 170, y, width: w, height: 26, rx: 4, fill: col, opacity: 0.85 });
        mono(170 + w + 10, y + 19, (p * 100) + '%', { 'font-size': 15, 'font-weight': 800, fill: col });
        mono(900, y + 19, fmt(cnt * a) + '개', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end' }); });
      sub(450, 400, '막대 끝 = 경계 (0 ~ 0.06 구간 확대)', 1, { 'font-size': 14 });
      if (k === 2) tx(480, 372, '결제는 5배 더 많이 남긴다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.6) });
      return;
    }
    if (k === 3) {
      tx(60, 52, 'trace_id (128비트, 16진수)', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      card(255, 88, 230, 42, { text: 'b8db0672f42d47cc', fs: 16, mono: true, stroke: GRID, color: MUT });
      card(495, 88, 230, 42, { text: '00d4af5974273ca3', fs: 16, mono: true, stroke: ACC, color: ACC, sw: 2.5, s: pop(u, 0.3) });
      sub(255, 128, '상위 64비트 (안 씀)', 1); sub(495, 128, '하위 64비트', fade(u, 0.4), { fill: ACC, 'font-weight': 700 });
      mono(760, 96, '÷ 2^64 = 0.0032', { 'font-size': 17, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
      const X = numberLine(80, 290, 800, 0.1, [0, 0.01, 0.025, 0.05, 0.075, 0.1]);
      el('line', { x1: X(0.01), y1: 180, x2: X(0.01), y2: 300, stroke: BAD, 'stroke-width': 3, opacity: fade(u, 1.0) });
      mono(X(0.01) + 8, 196, 'param 0.01', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0) });
      P24.forEach((v, i) => { const keep = v < 0.01; el('circle', { cx: X(v), cy: 270 - (i % 3) * 22, r: keep ? 8 : 6, fill: keep ? ACC : OFF, opacity: fade(u, 1.1 + i * 0.03) }); });
      grow(760, 112, X(0.0032) + 6, 256, seg(u, 0.9, 1.4), ACC);
      tx(480, 360, '처음 200개 중 3개 통과 · 100,000개 중 1,068개 (1.07%)', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
      sub(480, 388, '0 ~ 0.1 구간 확대 · 해시 없이 id 값을 그대로 쓴다', fade(u, 2.1), { 'font-size': 14 });
      return;
    }
    if (k === 4) {
      const hops = [['api-gateway', 140], ['checkout-api', 480], ['payment-api', 820]];
      hops.forEach(([n, x], i) => { server(x, 150, n, { lamp: GOOD, s: pop(u, 0.1 + i * 0.5) }); if (i < 2) el('line', { x1: x + 60, y1: 150, x2: hops[i + 1][1] - 60, y2: 150, stroke: GRID, 'stroke-width': 2.5 }); });
      card(140, 270, 170, 40, { text: '여기서 한 번 판정', fs: 14, stroke: ACC, color: ACC, s: pop(u, 0.4) });
      for (let i = 0; i < 2; i++) fly(hops[i][1] + 60, 84, hops[i + 1][1] - 60, 84, seg(u, 0.7 + i * 0.7, 1.3 + i * 0.7), 'sampled = 01', { mono: true });
      [480, 820].forEach((x, i) => { check(x, 76, 11, pop(u, 1.4 + i * 0.7)); });
      R.spans(480, 340, [['traceparent: 00-b8db0672…3ca3-<span-id>-', {}], ['01', { fill: ACC, 'font-weight': 800, 'text-decoration': 'underline' }]], { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      sub(480, 380, '끝의 01 = sampled 플래그. 하위 hop은 다시 던지지 않고 이 값을 따른다', fade(u, 1.8), { 'font-size': 14 });
      return;
    }
    // k5 한계
    tx(60, 54, '비율은 고정 · 절대량은 트래픽을 따라간다', { 'font-size': 15, 'font-weight': 700 });
    [['10,000 RPS', 100], ['100,000 RPS', 1000]].forEach(([n, v], i) => { const y = 92 + i * 64;
      lbl(160, y + 18, n, 1, { 'text-anchor': 'end', 'font-size': 15 });
      hbar(180, y, 520, v, 1000, { h: 26, u: E(u, 0.2 + i * 0.4, 1.2 + i * 0.4), text: fmt(v) + ' trace/s', col: i ? BAD : ACC }); });
    tx(60, 262, '희소 에러 trace 하나', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.3) });
    const X = numberLine(80, 340, 800, 1, [0, 0.5, 1]);
    el('line', { x1: X(0.01), y1: 290, x2: X(0.01), y2: 350, stroke: ACC, 'stroke-width': 3 });
    const ex = X(0.38); el('circle', { cx: ex, cy: 318, r: 9, fill: BAD, opacity: fade(u, 1.5) });
    if (u > 2.0) cross(ex, 290, 9, pop(u, 2.0));
    tx(ex + 18, 300, '에러지만 위치가 경계 밖 → 버려진다', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.0) });
  }

  // ───────── 3. Rate-Limiting (토큰 버킷) ─────────
  const BX = 250, BTOP = 120, BBOT = 330;
  function bucket(n, o) { o = o || {};
    el('path', { d: `M${BX - 90},${BTOP} L${BX - 90},${BBOT} Q${BX - 90},${BBOT + 14} ${BX - 76},${BBOT + 14} L${BX + 76},${BBOT + 14} Q${BX + 90},${BBOT + 14} ${BX + 90},${BBOT} L${BX + 90},${BTOP}`, fill: 'none', stroke: INK, 'stroke-width': 3, opacity: o.op ?? 1 });
    el('line', { x1: BX - 100, y1: BTOP + 6, x2: BX + 100, y2: BTOP + 6, stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: o.rim ?? 0 });
    const full = Math.floor(n), part = n - full;
    for (let i = 0; i < 10; i++) { const col = i % 2, row = Math.floor(i / 2), x = BX - 70 + col * 72, y = BBOT - 30 - row * 40;
      const a = i < full ? 1 : i === full ? part : 0;
      if (a > 0.02) el('rect', { x, y: y + 34 * (1 - a), width: 66, height: 34 * a, rx: 6, fill: ACC, opacity: 0.85 }); }
    mono(BX, BBOT + 42, 'balance ' + n.toFixed(n % 1 ? 2 : 0) + ' / 10', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: n < 1 ? BAD : INK }); }
  // python: 1,000 rps 에서 요청마다 남는 잔고
  const BAL = [9.0, 8.01, 7.02, 6.03, 5.04, 4.05, 3.06, 2.07, 1.08, 0.09, 0.1, 0.11];
  function s3(t, c) { const { k, u } = c;
    if (k === 0) {
      bucket(0, { op: E(u, 0.2, 1.0) });
      pill(BX, 70, 'RateLimitingSampler', INK, pop(u, 0.3), { mono: true, fs: 15 });
      card(680, 200, 380, 110, { stroke: ACC, sw: 2.2, s: pop(u, 0.8) });
      mono(680, 190, 'maxTracesPerSecond', { 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      mono(680, 232, '= 10', { 'font-size': 30, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      sub(680, 300, '트래픽과 상관없는 절대 기준 하나', fade(u, 1.6), { 'font-size': 14.5 });
      return;
    }
    if (k === 1) {
      bucket(4, { rim: fade(u, 1.0) });
      // 수도꼭지
      el('path', { d: `M${BX - 20},40 L${BX + 40},40 L${BX + 40},58 L${BX + 6},58 L${BX + 6},76 L${BX - 6},76 L${BX - 6},58 L${BX - 20},58 Z`, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: fade(u, 0.2) });
      for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; el('circle', { cx: BX, cy: 82 + f * 60, r: 4, fill: ACC, opacity: fade(u, 0.3) * (1 - f * 0.6) }); }
      [['creditsPerSecond', '충전 속도 10 / 초', 70, 0.3], ['maxBalance', '쌓을 수 있는 상한 10', 126, 1.0], ['balance', '지금 남은 표', 260, 1.7]].forEach(([n, d, y, a]) => {
        grow(560, y, BX + 110, y, seg(u, a, a + 0.4), MUT, { plain: true });
        mono(580, y + 2, n, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, a) });
        tx(580, y + 24, d, { 'font-size': 14, fill: MUT, opacity: fade(u, a + 0.1) }); });
      return;
    }
    if (k === 2) {
      bucket(lerp(0, 10, E(u, 0.2, 1.8)), { rim: 1 });
      mono(680, 190, 'creditsPerSecond = 10', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      mono(680, 222, 'maxBalance       = 10', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
      mono(680, 254, 'balance          = 10', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.1) });
      tx(680, 310, '시작부터 1초치 버스트(10장)를 쥐고 있다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      return;
    }
    if (k === 3) {
      bucket(0, { rim: 1 });
      const ax = 470, aw = 420, y = 230;
      el('line', { x1: ax, y1: y, x2: ax + aw, y2: y, stroke: INK, 'stroke-width': 2 });
      [[0, 'lastTick'], [1, 'now']].forEach(([f, n], i) => { const x = ax + 40 + f * 300; el('circle', { cx: x, cy: y, r: 7, fill: i ? ACC : INK, opacity: fade(u, 0.2 + i * 0.6) });
        mono(x, y - 18, n, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.2 + i * 0.6) }); });
      grow(ax + 40, y + 30, ax + 340, y + 30, seg(u, 0.9, 1.7), ACC);
      mono(ax + 190, y + 62, 'elapsed = 0.5 s', { 'font-size': 18, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(ax + 190, y + 100, 'lastTick을 now로 옮겨 다음 호출을 준비한다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      tx(BX, 90, '방금 10장을 다 썼다', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.2) });
      return;
    }
    if (k === 4) {
      const n = u < 1.5 ? lerp(0, 5, E(u, 0.2, 1.2)) : lerp(5, 10, E(u, 1.5, 2.3));
      bucket(n, { rim: 1 });
      if (u > 1.9) for (let i = 0; i < 3; i++) { const f = (t * 0.8 + i / 3) % 1; el('circle', { cx: BX + 96 + f * 20, cy: BTOP + 8 + f * 140, r: 4, fill: WARN, opacity: 1 - f }); }
      mono(680, 170, '0.5 s × 10 = +5', { 'font-size': 19, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      mono(680, 250, '5 s × 10 = +50 → 10에서 자름', { 'font-size': 19, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      tx(680, 310, '오래 쉬어도 1초치보다 많이 모이지 않는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) });
      return;
    }
    if (k === 5) {
      const i = Math.min(11, Math.floor(seg(u, 0.2, 2.4) * 12));
      bucket(u < 0.2 ? 10 : BAL[i], { rim: 1 });
      tx(680, 60, '1,000 rps: 1 ms마다 요청 하나 (python 재현)', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 });
      for (let j = 0; j <= i && u >= 0.2; j++) { const ok = j < 10, x = 500 + (j % 6) * 64, y = 110 + Math.floor(j / 6) * 64;
        card(x + 28, y + 22, 56, 44, { text: '#' + (j + 1), fs: 14, mono: true, stroke: ok ? GOOD : GRID, color: ok ? GOOD : OFF, fill: ok ? PANEL : SOFT }); }
      if (i >= 10) { cross(560, 250, 9, 1); tx(580, 256, '11번째부터 balance < 1 → false (drop)', { 'font-size': 14.5, 'font-weight': 700, fill: BAD }); }
      tx(680, 310, '표가 있으면 1장 빼고 true, 없으면 그 trace는 버린다', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.0) });
      return;
    }
    // k6 결과
    tx(60, 54, '초당 통과한 trace 수 (python 재현, 3초)', { 'font-size': 15, 'font-weight': 700 });
    [['1,000 rps', 110], ['100,000 rps', 530]].forEach(([n, x0], gi) => { const vals = [19, 10, 10];
      lbl(x0 + 150, 96, n, fade(u, 0.2 + gi * 0.5));
      vals.forEach((v, i) => { const g = E(u, 0.3 + gi * 0.5 + i * 0.15, 1.1 + gi * 0.5 + i * 0.15), h = v * 9 * g, x = x0 + 30 + i * 90;
        el('rect', { x, y: 300 - h, width: 60, height: h, rx: 4, fill: i ? ACC : WARN, opacity: 0.85 });
        mono(x + 30, 292 - h, String(v), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: g > 0.9 ? 1 : 0 });
        tx(x + 30, 320, (i + 1) + '초', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); });
    sub(480, 352, '첫 1초 = 시작 잔고 10 + 충전 9 · 그 뒤로는 초당 10', fade(u, 1.6), { 'font-size': 14 });
    tx(480, 392, '비용은 묶이지만, 표를 먼저 집는 인기 endpoint 쪽으로 표본이 쏠린다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.0) });
  }

  // ───────── 4. 조합 (전략 파일 결정 트리) ─────────
  const ROOT = [100, 210];
  const NODES = [
    { name: '기본 (default)', x: 330, y: 64, from: ROOT, leaf: ['1%', 100] },
    { name: 'checkout-api', x: 330, y: 200, from: ROOT, leaf: ['2%', 200, '그 외 op'] },
    { name: 'GET /healthz', x: 590, y: 130, from: [330, 200], leaf: ['0.01%', 1] },
    { name: 'POST /checkout', x: 590, y: 200, from: [330, 200], leaf: ['10%', 1000] },
    { name: 'log-shipper', x: 330, y: 340, from: ROOT, leaf: ['5 / 초', null] },
  ];
  function treeNode(nd, s, hot) {
    grow(nd.from[0] + 66, nd.from[1], nd.x - 76, nd.y, s, hot ? ACC : MUT, { plain: true });
    card(nd.x, nd.y, 150, 38, { text: nd.name, fs: 14, mono: true, stroke: hot ? ACC : INK, color: hot ? ACC : INK, s: pop(s, 0.4, 0.5) });
  }
  function leaf(nd, s, hot, col) { const [rate, kept] = nd.leaf, lx = nd.x + 100;
    pill(lx + 30, nd.y, rate, col || ACC, s, { mono: true, fs: 14 });
    if (kept != null) { hbar(lx + 74, nd.y - 9, 120, Math.log10(kept + 1), 3.01, { h: 18, u: s, label: false, col: col || ACC });
      mono(lx + 202, nd.y + 5, fmt(kept), { 'font-size': 14, 'font-weight': 700, opacity: s }); }
    else mono(lx + 74, nd.y + 5, '절대 상한', { 'font-size': 14, 'font-weight': 700, fill: WARN, opacity: s }); }
  function s4(t, c) { const { k, u } = c;
    if (k <= 4) {
      card(ROOT[0], ROOT[1], 132, 46, { text: '요청 도착\n(entry)', fs: 14, stroke: INK });
      tx(940, 28, '막대·숫자 = 요청 1만 건 중 남는 수 (로그 눈금)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', 'font-weight': 700 });
      const at = [0, 1, 2, 3, 4];
      NODES.forEach((nd, i) => { const show = k >= at[i]; if (!show) return; const s = k === at[i] ? E(u, 0.2, 1.0) : 1, hot = k === at[i];
        if (i === 2 || i === 3) { treeNode(nd, s, hot); leaf(nd, k === at[i] ? fade(u, 1.0) : 1, hot); }
        else { treeNode(nd, s, hot); if (i !== 1 || k >= 1) leaf(i === 1 ? { ...nd, x: 590, y: 270 } : nd, k === at[i] ? fade(u, 1.0) : 1, hot, i === 4 ? WARN : null); } });
      if (k >= 1) { const s = k === 1 ? E(u, 0.6, 1.2) : 1; grow(396, 200, 514, 270, s, MUT, { plain: true }); card(590, 270, 150, 38, { text: '그 외 op', fs: 14, stroke: GRID, color: MUT, s: pop(s, 0.4, 0.5) }); }
      if (k === 4) sub(330, 386, 'ratelimiting은 서비스 단위에만 (operation에는 못 쓴다)', fade(u, 1.4), { 'font-size': 14, fill: WARN });
      return;
    }
    if (k === 5) {
      const hop = [['checkout-api', 'POST /checkout', 160], ['payment-api', '하위 hop', 480], ['ledger-db', '하위 hop', 800]];
      hop.forEach(([n, d, x], i) => { server(x, 170, n, { lamp: GOOD, s: pop(u, 0.2 + i * 0.5) });
        mono(x, 266, d, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.3 + i * 0.5) });
        if (i < 2) { el('line', { x1: x + 60, y1: 170, x2: hop[i + 1][2] - 60, y2: 170, stroke: GRID, 'stroke-width': 2.5 });
          fly(x + 60, 128, hop[i + 1][2] - 60, 128, seg(u, 0.8 + i * 0.6, 1.4 + i * 0.6), '…-01', { mono: true }); } });
      card(160, 60, 250, 56, { text: '정책 10% · 위치 0.0032\n0.0032 < 0.1 → sampled', fs: 14, mono: true, stroke: ACC, color: ACC, s: pop(u, 0.4) });
      [480, 800].forEach((x, i) => { tx(x, 76, '주사위를 다시 던지지 않는다', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4 + i * 0.6) }); });
      tx(480, 330, 'traceparent의 sampled 비트(01)를 모든 hop이 그대로 따른다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(480, 370, 'head-based: 결정은 입구에서 한 번', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.3) });
      return;
    }
    if (k === 6) {
      const rows = [['균일성', '◎', '✕'], ['비용 상한', '✕', '◎'], ['서비스 간 일관', '◎', '△'], ['희소 에러', '△', '✕'], ['구현 단순', '◎', '◎']];
      lbl(470, 56, 'probabilistic', 1, { fill: ACC }); lbl(700, 56, 'ratelimiting', 1, { fill: WARN });
      rows.forEach(([n, a, b], i) => { const y = 92 + i * 60, sc = (s) => (s === '◎' ? GOOD : s === '△' ? WARN : BAD);
        tx(200, y + 6, n, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.1 + i * 0.25) });
        [[a, 470], [b, 700]].forEach(([s, x], j) => { const p = pop(u, 0.3 + i * 0.25 + j * 0.12);
          card(x, y, 120, 44, { stroke: sc(s), fill: PANEL, s: p }); tx(x, y + 9, s, { 'font-size': 24, 'font-weight': 800, fill: sc(s), 'text-anchor': 'middle', opacity: p > 0.5 ? 1 : 0 }); }); });
      tx(480, 400, '강점이 서로 반대라 섞어 쓴다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
      return;
    }
    // k7 한 줄 정리
    [['기본', 'probabilistic', '서비스·op마다 비율', ACC], ['양 많은 서비스', 'ratelimiting', '초당 N개 상한', WARN], ['희소 에러', 'tail-based', 'III-1-2에서', BAD]].forEach(([a, b, d, col], i) => {
      const y = 90 + i * 100, w = lerp(0, 620, E(u, 0.2 + i * 0.5, 0.9 + i * 0.5));
      el('rect', { x: 170, y: y - 34, width: w, height: 68, rx: 12, fill: col, opacity: 0.14 });
      el('rect', { x: 170, y: y - 34, width: 6, height: 68, fill: col, opacity: w > 5 ? 1 : 0 });
      tx(196, y - 4, a, { 'font-size': 15, fill: MUT, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.5) });
      mono(196, y + 20, b, { 'font-size': 19, 'font-weight': 800, fill: col, opacity: fade(u, 0.5 + i * 0.5) });
      tx(770, y + 6, d, { 'font-size': 15, 'text-anchor': 'end', 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.5) }); });
  }

  const quiz = [
    { q: '10k RPS에 trace당 20KB를 always_on으로 저장할 때 하루 span 원본 크기는 얼마인가?',
      o: ['약 1.7 TB', '약 170 TB', '약 17 TB'], a: 2,
      why: '10,000 × 86,400 = 8.64억 요청이고, 여기에 20KB를 곱하면 약 17.28TB다. 복제본까지 치면 34TB가 된다.' },
    { q: 'probabilistic 샘플러가 sampled 여부를 정할 때 쓰는 값은 무엇인가?',
      o: ['trace_id 하위 64비트 값', 'span마다 새로 뽑는 난수', '요청이 도착한 시각'], a: 0,
      why: 'trace_id 하위 64비트가 전체 범위의 앞쪽 param 비율 안에 들면 sampled다. 같은 id면 어느 hop에서 재도 같은 답이 나온다.' },
    { q: 'ratelimiting param 10인 서비스에 1,000 rps와 100,000 rps가 올 때, 2초째부터 초당 통과 수는 어떻게 되는가?',
      o: ['둘 다 10', '100과 10,000', '1,000 rps 쪽만 10'], a: 0,
      why: '표는 초당 10장씩만 채워진다. python 재현에서도 두 경우 모두 첫 1초 19개, 그 뒤 초당 10개였다.' },
    { q: '전략 파일에서 operation_strategies에 쓸 수 없는 샘플러 종류는 무엇인가?',
      o: ['probabilistic', 'ratelimiting', '둘 다 쓸 수 있다'], a: 1,
      why: 'Jaeger 문서는 ratelimiting이 operation_strategies에서 지원되지 않는다고 적는다. 그래서 log-shipper처럼 서비스 단위로 건다.' },
  ];

  const summary = [
    '모든 trace를 저장하면 10k RPS에서 하루 17TB가 쌓이고, 복제본까지 34TB가 된다.',
    'probabilistic은 trace_id 하위 64비트로 판정해서 같은 trace는 모든 hop에서 같은 답을 낸다.',
    'ratelimiting은 초당 표를 N장만 채우는 버킷이라 트래픽이 100배여도 통과 수가 같다.',
    '기본은 비율로 깔고, 양 많은 서비스에만 상한을 걸고, 희소 에러는 tail-based로 넘긴다.',
  ];
  const review = [
    { q: '트래픽이 평소의 10배로 늘자 probabilistic 1%인 서비스의 저장량도 10배가 됐다. 상한을 걸려면 먼저 무엇을 바꾸는가?',
      o: ['param을 1.0으로 올린다', '그 서비스 전략을 ratelimiting으로 바꾼다', 'traceparent 전파를 끈다'], a: 1,
      why: '비율 방식은 절대량 상한이 없다. ratelimiting은 트래픽과 무관하게 초당 N개로 묶는다.' },
    { q: 'checkout-api를 2%로 올렸는데 GET /healthz trace가 너무 많이 남는다. 어디를 고치는가?',
      o: ['default_strategy를 0.0001로 낮춘다', 'log-shipper에 ratelimiting을 건다', 'GET /healthz에 operation_strategies 0.0001을 둔다'], a: 2,
      why: 'operation_strategies는 같은 서비스 안에서 오퍼레이션마다 비율을 덮어쓴다. 기본값을 낮추면 다른 서비스까지 같이 줄어든다.' },
    { q: '결제 서비스의 희소한 에러 trace가 1% 샘플링에서 자꾸 빠진다. 이 장의 head-based 방식만으로 해결이 안 되는 이유는?',
      o: ['결과를 보기 전, 요청 시작 시점에 판정하기 때문', 'ratelimiting이 에러를 먼저 버리기 때문', 'trace_id가 에러 trace에서는 바뀌기 때문'], a: 0,
      why: 'head-based는 결과를 보기 전에 결정한다. 에러를 보고 남기려면 완료 뒤에 판정하는 tail-based가 필요하다.' },
  ];

  R.page({ title: 'Head-based 샘플링', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
