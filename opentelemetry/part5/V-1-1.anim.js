/* V-1-1 분산 추적 디버깅 워크플로우 — 장면 6개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, terminal, axes } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 페이지의 트레이스 (GET /api/orders/{id}, 총 1240ms). s/d 는 ms
  const SP = [
    { n: 'GET /api/orders/{id}', svc: 'api-gateway', s: 0, d: 1240, dep: 0, col: MUT },
    { n: 'orders.get_order', svc: 'order-service', s: 30, d: 1180, dep: 1, col: INFO },
    { n: 'SELECT orders', svc: 'postgres', s: 60, d: 50, dep: 2, col: ACC },
    { n: 'SELECT product x15', svc: 'postgres', s: 150, d: 900, dep: 2, col: ACC },
    { n: 'GET /payment/verify', svc: 'payment-service', s: 1060, d: 145, dep: 2, col: WARN, err: true },
  ];
  // 고친 뒤: product 조회가 60ms 한 번 → 뒤 구간이 840ms 당겨져 전체 400ms
  const FIX = [{ s: 0, d: 400 }, { s: 30, d: 340 }, { s: 60, d: 50 }, { s: 150, d: 60 }, { s: 220, d: 145 }];

  // 워터폴: 왼쪽 이름 칸 + 시간축 막대. o.f(i) → 막대 자라기 0~1, o.st(i) → { stroke, op, w, hot }, o.T 축 끝(ms), o.data 위치 덮어쓰기
  function wf(x, y, w, rh, o) { o = o || {}; const LW = o.lw || 250, T = o.T || 1240, bx = x + LW, bw = w - LW, X = (ms) => bx + (ms / T) * bw, data = o.data || SP;
    if (o.axis !== false) { el('line', { x1: bx, y1: y - 8, x2: bx + bw, y2: y - 8, stroke: GRID, 'stroke-width': 1.5 });
      (o.ticks || [0, 400, 800, 1200]).forEach((v) => { el('line', { x1: X(v), y1: y - 12, x2: X(v), y2: y + rh * SP.length, stroke: GRID, 'stroke-width': 1, 'stroke-dasharray': '3 5' });
        mono(X(v), y - 16, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); }
    (o.rows || [0, 1, 2, 3, 4]).forEach((i) => { const sp = SP[i], pos = data[i] || sp, yy = y + i * rh, f = o.f ? o.f(i) : 1, st = (o.st && o.st(i)) || {};
      if (f <= 0) return; const op = st.op ?? 1;
      mono(x + 6 + sp.dep * 14, yy + 17, sp.n, { 'font-size': 14, 'font-weight': st.hot ? 800 : 600, fill: st.hot ? BAD : INK, opacity: op });
      tx(x + 6 + sp.dep * 14, yy + 35, sp.svc, { 'font-size': 13.5, fill: MUT, opacity: op });
      const len = Math.max(3, (pos.d / T) * bw * f), bh = rh - 18;
      el('rect', { x: X(pos.s), y: yy + 5, width: len, height: bh, rx: 4, fill: st.fill || sp.col, opacity: 0.85 * op, stroke: st.stroke || (sp.err ? BAD : 'none'), 'stroke-width': st.sw || (sp.err ? 3 : 0) });
      if (f > 0.95 && o.label !== false) { const s = Math.round(pos.d) + 'ms', inside = len > tw(s, 14) + 16;
        mono(inside ? X(pos.s) + 8 : X(pos.s) + len + 8, yy + 5 + bh / 2 + 5, s, { 'font-size': 14, 'font-weight': 700, fill: inside ? PANEL : (st.hot ? BAD : INK), opacity: op }); } });
    return { X, y, rh, bx, bw }; }

  const cap = (c) => (c.beat.beat || {});

  // 1. 증상 포착 — p95 그래프 → trace_id → 링크 → 알림
  const P95 = [180, 210, 195, 220, 205, 240, 620, 980, 1180, 1240];
  function s1(t, c) { const { k, u } = c;
    const ax = axes(80, 70, 360, 250, { x: [0, 10], y: [0, 1400], yt: [0, 400, 800, 1200], yl: 'p95 지연 (ms) · 최근 10분' });
    P95.forEach((v, i) => { const g = k === 0 ? E(u, 0.1 + i * 0.07, 0.6 + i * 0.07) : 1, x0 = ax.X(i) + 5, hot = v >= 800 && (k > 0 || u > 1.3);
      el('rect', { x: x0, y: ax.Y(v * g), width: 26, height: ax.Y(0) - ax.Y(v * g), rx: 3, fill: hot ? BAD : OFF, opacity: hot ? 0.9 : 0.8 }); });
    const th = k === 0 ? E(u, 1.0, 1.8) : 1;
    el('line', { x1: ax.X(0), y1: ax.Y(800), x2: lerp(ax.X(0), ax.X(10), th), y2: ax.Y(800), stroke: BAD, 'stroke-width': 2.2, 'stroke-dasharray': '7 5' });
    if (th > 0.9) mono(ax.X(0) + 6, ax.Y(800) - 8, '임계 800ms', { 'font-size': 13.5, 'font-weight': 700, fill: BAD });
    if (k === 0) { sub(260, 372, '800ms 미만은 그대로 통과, 넘은 요청만 훅이 잡는다', fade(u, 1.8), { 'font-size': 14 }); return; }
    // 마지막 막대(1240ms) 요청에서 span 컨텍스트를 연다
    const lastX = ax.X(9) + 18, lastY = ax.Y(1240);
    el('circle', { cx: lastX, cy: lastY - 10, r: 9, fill: 'none', stroke: BAD, 'stroke-width': 2.5 });
    const chain = [['trace.get_current_span()', INK], ['span.get_span_context()', INK], ["format(ctx.trace_id, '032x')", INFO]];
    chain.forEach(([s, col], i) => { const y = 74 + i * 52, sc = k === 1 ? pop(u, 0.2 + i * 0.45) : 1;
      card(700, y, 330, 38, { rx: 8, text: s, fs: 14, mono: true, stroke: col, sw: 1.8, s: sc });
      if (i > 0) grow(700, y - 33, 700, y - 21, k === 1 ? seg(u, 0.1 + i * 0.45, 0.4 + i * 0.45) : 1, MUT); });
    if (k === 1) grow(lastX + 12, lastY - 14, 530, 74, seg(u, 0.1, 0.5), MUT, { dash: '4 4' });
    const idOn = k === 1 ? seg(u, 1.6, 2.4) : 1, hex = '4c1f…a9';
    card(700, 236, 250, 44, { rx: 22, fill: INFOBG, stroke: INFO, sw: 2, text: 'trace_id = ' + hex.slice(0, Math.max(1, Math.round(hex.length * idOn))), fs: 15, mono: true, color: INFO, op: k === 1 ? fade(u, 1.5) : 1 });
    if (k === 1) { sub(700, 280, '32자리 16진수 문자열', fade(u, 2.2)); return; }
    // 2. 링크로
    const urlOn = k === 2 ? E(u, 0.3, 1.4) : 1;
    if (k === 2) fly(880, 236, 700, 318, seg(u, 0.2, 1.2), hex, { fill: INFO, mono: true });
    card(700, 318, 400, 40, { rx: 8, fill: PANEL, stroke: INFO, sw: 2, text: 'https://tempo.internal/trace/' + (urlOn > 0.95 ? hex : ''), fs: 14, mono: true, color: INFO, op: k === 2 ? fade(u, 0.1) : 1 });
    if (k === 2) { sub(700, 362, '값이 아니라 클릭 한 번으로 들어갈 입구', fade(u, 1.6)); return; }
    // 3. 알림에 실어 보낸다
    zone(500, 352, 420, 62, null, { fill: WARNBG, stroke: WARN, sw: 2, op: fade(u, 0.2) });
    tx(516, 376, 'slow /api/orders p95=1.2s', { 'font-size': 15, 'font-weight': 800, class: 'mono', opacity: fade(u, 0.3) });
    tx(516, 400, 'severity: warning · trace_url 첨부', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.5) });
    pill(862, 383, '트레이스 열기', INFO, pop(u, 1.0), { fs: 13.5 });
    // 로그 grep 길은 지운다
    const gOp = fade(u, 1.4);
    tx(80, 400, '$ grep "orders" *.log', { 'font-size': 14, class: 'mono', fill: MUT, opacity: gOp, 'text-decoration': 'line-through' });
    if (u > 1.6) cross(276, 395, 9, pop(u, 1.6)); }

  // 2. 트레이스 검색 — 점 하나 = 트레이스 1건 (위치는 그림용)
  const rnd = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const DOTS = Array.from({ length: 64 }, (_, i) => ({ x: 0.3 + rnd(i) * 9.4, y: 0.06 + Math.pow(rnd(i + 99), 2.6) * 0.82 }));
  const NAMED = [{ id: '4c1f…a9', x: 7.6, y: 1.24, err: true, pay: true }, { id: 'd902…5c', x: 3.2, y: 1.05, err: true }, { id: '77ab…02', x: 5.4, y: 0.31, err: true }];
  function s2(t, c) { const { k, u } = c;
    const ax = axes(70, 80, 470, 270, { x: [0, 10], y: [0, 1.4], yt: [0, 0.5, 1.0], yl: 'duration (s)', xl: '시각 → (점 하나 = trace 1건)' });
    const tline = k === 0 ? E(u, 0.9, 1.7) : 1;
    // 필터에 걸러진 정도: k0 duration, k1 error, k2 payment, k3 후보
    DOTS.forEach((d, i) => { const s = k === 0 ? clamp(u * 3 - i / 40) : 1, dim = (k === 0 && u > 1.7) || k > 0;
      el('circle', { cx: ax.X(d.x), cy: ax.Y(d.y), r: 5 * s, fill: OFF, opacity: dim ? 0.35 : 0.85 }); });
    NAMED.forEach((d, i) => { const s = k === 0 ? clamp(u * 3 - 1.2) : 1, keep = k === 0 ? d.y > 1 && u > 1.7 : k === 1 ? d.err : k === 2 ? d.pay : true;
      const fill = keep ? (d.err && k > 0 ? BAD : ACC) : OFF;
      el('circle', { cx: ax.X(d.x), cy: ax.Y(d.y), r: 7 * s, fill, opacity: keep ? 1 : 0.35 });
      if (keep && (k > 0 || u > 1.9)) mono(ax.X(d.x) + 11, ax.Y(d.y) + 5, d.id, { 'font-size': 13.5, 'font-weight': 700, fill: d.err && k > 0 ? BAD : ACC, opacity: k === 0 ? fade(u, 1.9) : 1 }); });
    el('line', { x1: ax.X(0), y1: ax.Y(1), x2: lerp(ax.X(0), ax.X(10), tline), y2: ax.Y(1), stroke: ACC, 'stroke-width': 2.2, 'stroke-dasharray': '6 5', opacity: k === 1 || k === 2 ? 0.35 : 1 });
    // 오른쪽: 이 beat 의 TraceQL
    const Q = [['{ name = "GET /api/orders/{id}"', '  && duration > 1s }'], ['{ span.http.route = "/api/orders/{id}"', '  && status = error }'], ['{ resource.service.name = "payment-service"', '  && span.http.status_code >= 500 }']];
    if (k < 3) { const q = Q[k], g = fade(u, 0.15);
      el('rect', { x: 572, y: 74, width: 370, height: 74, rx: 8, fill: SOFT, stroke: k === 1 ? BAD : ACC, 'stroke-width': 2, opacity: g });
      q.forEach((s, i) => mono(586, 104 + i * 24, s, { 'font-size': 13.5, fill: INK, opacity: fade(u, 0.3 + i * 0.3) }));
      const res = [['느린 꼬리 2건만 남는다', '평균이 아니라 1초 넘는 꼬리'], ['에러 3건 · 0.31s도 잡힌다', '느리지 않아도 실패한 요청'], ['결제 5xx를 낸 1건', '원인 가설이 있을 때 쓰는 검색']][k];
      tx(590, 194, res[0], { 'font-size': 16, 'font-weight': 800, fill: k === 1 ? BAD : ACC, opacity: fade(u, 1.4) });
      tx(590, 220, res[1], { 'font-size': 14, fill: MUT, opacity: fade(u, 1.7) });
      return; }
    // 3. 후보 3건 → 1건
    tx(580, 92, '후보 3건 (min-duration 순)', { 'font-size': 15, 'font-weight': 800 });
    [['4c1f…a9', '1.24s', 'duration · error'], ['d902…5c', '1.05s', 'duration · error'], ['77ab…02', '0.31s', 'error']].forEach(([id, d, tag], i) => {
      const y = 112 + i * 52, sc = pop(u, 0.2 + i * 0.25), win = i === 0 && u > 1.6;
      card(760, y + 20, 360, 42, { rx: 8, stroke: win ? ACC : GRID, sw: win ? 3 : 1.5, fill: win ? ACCBG : PANEL, s: sc });
      mono(596, y + 26, id, { 'font-size': 14.5, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.25) });
      mono(700, y + 26, d, { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.3 + i * 0.25) });
      tx(926, y + 26, tag, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 0.4 + i * 0.25) }); });
    if (u > 1.6) banner(760, 300, '조사 대상: trace 4c1f…a9 · 1.24s · error', pop(u, 1.7)); }

  // 3. 워터폴에서 병목 찾기
  function s3(t, c) { const { k, u } = c;
    const f = (i) => k === 0 ? (i === 0 ? E(u, 0.3, 1.5) : 0) : k === 1 && i > 0 ? E(u, 0.1 + i * 0.2, 0.7 + i * 0.2) : 1;
    const st = (i) => { if (k === 0) return {}; if (k === 1) return i >= 2 ? (i === 3 && u > 1.6 ? { hot: true, stroke: BAD, sw: 3 } : {}) : { op: 0.45 };
      if (k === 2) return i <= 1 ? {} : { op: 0.45 }; if (k === 3) return i >= 2 ? (i === 3 ? { hot: true } : {}) : { op: 0.45 }; return i === 3 ? { hot: true, stroke: BAD, sw: 3 } : { op: 0.5 }; };
    const W = wf(30, 66, 900, 52, { f, st });
    if (k === 0) { tx(480, 370, 'root = max(spans, key=dur)  →  맨 위 막대', { 'text-anchor': 'middle', 'font-size': 15, class: 'mono', opacity: fade(u, 1.4) }); return; }
    if (k === 1) { if (u > 1.6) { const yy = W.y + 3 * W.rh; tx(W.X(150), 350, '▲ 자식 없는 리프 중 가장 넓은 막대 = 병목 후보', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.7) }); } return; }
    if (k === 2) { // gap = 부모 − 자식 합
      const rows = [[0, 1240, [1180], '1240 − 1180'], [1, 1180, [50, 900, 145], '1180 − (50+900+145)']];
      rows.forEach(([i, pd, kids, expr], j) => { const yy = W.y + i * W.rh, g = seg(u, 0.3 + j * 0.8, 1.0 + j * 0.8), gap = pd - kids.reduce((a, b) => a + b, 0);
        if (g <= 0) return; const x0 = 40, y0 = 340 + j * 34;
        mono(x0, y0, expr + ' = ', { 'font-size': 15, opacity: g });
        mono(x0 + tw(expr + ' = ', 15), y0, Math.round(gap * g) + 'ms', { 'font-size': 15, 'font-weight': 800, fill: GOOD, opacity: g });
        tx(x0 + tw(expr + ' = ', 15) + 70, y0, '< 100ms  경고 없음', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.8 + j * 0.8) });
        el('rect', { x: W.bx - 6, y: yy + 2, width: 4, height: W.rh - 12, fill: GOOD, opacity: g }); });
      tx(930, 374, '100ms를 넘으면 직렬 대기·계측 공백을 의심', { 'font-size': 14, fill: WARN, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 2.2) });
      return; }
    if (k === 3) { // 형제가 겹치지 않는다 = 직렬
      [[2, 3], [3, 4]].forEach(([a, b], j) => { const ya = W.y + a * W.rh + 18, yb = W.y + b * W.rh + 18, xa = W.X(SP[a].s + SP[a].d), xb = W.X(SP[b].s), g = seg(u, 0.3 + j * 0.6, 0.9 + j * 0.6);
        if (g <= 0) return; el('path', { d: `M${xa},${ya} C${xa + 30},${ya} ${xb - 30},${yb} ${xb},${yb}`, fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-dasharray': '5 4', opacity: g }); });
      tx(480, 350, '끝나야 다음이 시작한다 → 세 호출은 직렬', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.5) });
      tx(480, 378, '겹치지 않는 형제 = 병렬화 여지', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 1.9) });
      return; }
    // 4. 900 / 1240
    const share = tween(0, 900 / 1240, u, 1.4); const cx = 820, cy = 362, r = 42;
    el('circle', { cx, cy, r, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    const a = -Math.PI / 2 + share * 2 * Math.PI;
    if (share > 0.01) el('path', { d: `M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 ${share > 0.5 ? 1 : 0} 1 ${cx + r * Math.cos(a)},${cy + r * Math.sin(a)} Z`, fill: BAD, opacity: 0.85 });
    mono(cx - 60, cy + 6, Math.round(share * 100) + '%', { 'font-size': 22, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' });
    tx(40, 352, '병목: SELECT product x15', { 'font-size': 17, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.3) });
    mono(40, 380, '900ms / 1240ms', { 'font-size': 15, opacity: fade(u, 0.6) });
    tx(40, 404, '다음 단계는 이 막대를 연다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.6) }); }

  // 4. 드릴다운 — 병목 span 의 속성·이벤트·로그
  function s4(t, c) { const { k, u } = c; const T = 1240, X = (ms) => 80 + ms / T * 840;
    // 위: 병목 막대 하나를 시간축에 크게
    el('line', { x1: X(0), y1: 52, x2: X(1240), y2: 52, stroke: GRID, 'stroke-width': 1.5 });
    [0, 400, 800, 1200].forEach((v) => mono(X(v), 44, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    el('rect', { x: X(150), y: 62, width: X(1050) - X(150), height: 34, rx: 5, fill: ACC, opacity: k === 2 ? 0.25 : 0.85, stroke: BAD, 'stroke-width': 3 });
    if (k !== 2) mono(X(150) + 12, 84, 'SELECT product x15 · 900ms', { 'font-size': 14.5, 'font-weight': 700, fill: PANEL });
    if (k === 2) { // 쿼리 15번이 차례로
      for (let i = 0; i < 15; i++) { const g = seg(u, 0.2 + i * 0.1, 0.35 + i * 0.1);
        if (g > 0) el('rect', { x: X(150 + i * 60) + 1, y: 64, width: (X(210) - X(150) - 2) * g, height: 30, rx: 3, fill: ACC, opacity: 0.9 }); }
      [[0, '#1 150ms'], [1, '#2 210ms'], [14, '#15 990ms']].forEach(([i, s], j) => { const x = X(150 + i * 60);
        el('line', { x1: x, y1: 98, x2: x, y2: 112, stroke: INK, 'stroke-width': 2, opacity: fade(u, 0.3 + j * 0.6) });
        mono(x + (j === 1 ? 6 : j === 2 ? 0 : -6), 128, s, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': j === 0 ? 'end' : j === 2 ? 'middle' : 'start', opacity: fade(u, 0.3 + j * 0.6) }); });
      tx(480, 168, '시작 시각이 60ms 간격으로 줄줄이 → 겹치지 않으니 직렬 왕복 15회', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    // 속성 패널
    const rows = [['name', 'SELECT product x15', 0], ['db.system', 'postgresql', 0], ['db.statement', 'SELECT * FROM product WHERE id = $1', 1], ['db.rows', '1', 1], ['db.repeat_count', '15', 1], ['net.peer.name', 'postgres-primary', 1]];
    const py = k === 2 ? 200 : 128, list = k === 0 ? rows.slice(0, 2) : k === 2 ? rows.slice(2, 5) : rows, show = list.length;
    el('rect', { x: 40, y: py, width: k === 3 ? 470 : 880, height: 30 + show * 32, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: k === 0 ? fade(u, 0.1) : 1 });
    tx(54, py + 21, 'attributes', { 'font-size': 13.5, 'font-weight': 700, fill: MUT });
    list.forEach(([kk, v, grp], i) => { const yy = py + 48 + i * 32, op = k === 0 ? fade(u, 0.4 + i * 0.4) : k === 1 && grp ? fade(u, 0.2 + (i - 2) * 0.3) : 1,
        hot = (k === 1 || k === 2) && (kk === 'db.rows' || kk === 'db.repeat_count' || kk === 'db.statement');
      if (hot) el('rect', { x: 46, y: yy - 20, width: (k === 3 ? 470 : 880) - 12, height: 28, rx: 5, fill: BADBG, opacity: op });
      mono(56, yy, kk, { 'font-size': 14, 'font-weight': 700, fill: hot ? BAD : INK, opacity: op });
      mono(220, yy, k === 3 && v.length > 26 ? v.slice(0, 24) + '…' : v, { 'font-size': 14, fill: hot ? BAD : INK, opacity: op }); });
    if (k === 0) { tx(480, 260, '상대는 PostgreSQL', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.4) }); return; }
    if (k === 1) { banner(700, 400, '같은 문장 15번 · 매번 1행 = N+1', pop(u, 1.4)); return; }
    if (k === 3) { const L = ['$ {service="order-service"}', '    | trace_id="4c1f…a9"', ['loading products in loop,', 'var(--warn)'], ['cache_miss=15', 'var(--warn)']];
      terminal(530, 128, 400, 200, L, lerp(0, 4, E(u, 0.2, 1.8)), { title: 'LogQL · 같은 trace_id' });
      tx(730, 360, '앱 쪽 정황: 루프 안 캐시 미스 15번', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2) }); } }

  // 5. 근본 원인 수정 — 15번 직렬을 1번으로
  function s5(t, c) { const { k, u } = c;
    if (k === 2) { // 외부 API 라면 병렬로
      tx(40, 56, '외부 API라 묶을 수 없으면', { 'font-size': 17, 'font-weight': 800 });
      [['직렬 (지금)', 0], ['asyncio.gather (병렬)', 1]].forEach(([name, j]) => { const y0 = 100 + j * 150; lbl(130, y0 + 10, name, 1, { 'text-anchor': 'start', fill: j ? GOOD : BAD });
        for (let i = 0; i < 6; i++) { const g = seg(u, 0.2 + j * 0.9 + i * 0.08, 0.5 + j * 0.9 + i * 0.08), x = j ? 330 : 330 + i * 84, y = j ? y0 - 30 + i * 13 : y0;
          if (g > 0) el('rect', { x, y: j ? y : y - 6, width: (j ? 70 + (i % 3) * 8 : 80) * g, height: j ? 10 : 30, rx: 3, fill: j ? GOOD : BAD, opacity: 0.85 }); }
        mono(j ? 440 : 842, y0 + 12, j ? '← 가장 느린 하나' : '← 합', { 'font-size': 15, 'font-weight': 700, fill: j ? GOOD : BAD, opacity: fade(u, 0.9 + j * 0.9) }); });
      mono(40, 390, 'rows = await asyncio.gather(*[fetch(i) for i in ids])', { 'font-size': 14.5, fill: INFO, opacity: fade(u, 2) });
      return; }
    const fixAll = k === 4 ? E(u, 0.3, 1.6) : 0;
    const data = SP.map((sp, i) => { const fx = FIX[i]; let s = sp.s, d = sp.d;
      if (i === 3 && k >= 1) { const g = k === 1 ? E(u, 0.6, 1.6) : 1; d = lerp(900, 60, g); }
      if (k === 4) { s = lerp(i === 3 ? 150 : sp.s, fx.s, fixAll); d = lerp(i === 3 ? 60 : sp.d, fx.d, fixAll); }
      return { s, d }; });
    const W = wf(30, 66, 900, 52, { data, label: true, st: (i) => (i === 3 && k <= 1 ? { hot: true, op: 1, fill: k === 0 ? 'none' : null, stroke: BAD, sw: 2.5 } : i === 4 && k === 3 ? { stroke: BAD, sw: 4 } : { op: k === 3 ? 0.5 : 1 }) });
    const y3 = W.y + 3 * W.rh;
    if (k === 0) { for (let i = 0; i < 15; i++) { const x = W.X(150 + i * 60), g = seg(u, 0.2 + i * 0.09, 0.4 + i * 0.09);
        if (g > 0) el('rect', { x: x + 1.5, y: y3 + 8, width: (W.X(210) - W.X(150) - 3) * g, height: W.rh - 24, rx: 3, fill: ACC, opacity: 0.9 }); }
      tx(W.X(150), 350, 'id 하나씩 15회 왕복 = 900ms', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.7) }); }
    if (k === 1) { el('rect', { x: W.X(150), y: y3 + 5, width: W.X(1050) - W.X(150), height: W.rh - 18, rx: 4, fill: 'none', stroke: OFF, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
      mono(W.X(150), 350, 'WHERE id = ANY($1::int[])  · 왕복 1회', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4) }); }
    if (k === 3) { const yy = W.y + 4 * W.rh, x = W.X(1060 + 120);
      el('path', { d: `M${x},${yy + 4} l9,12 l-9,12 l-9,-12 z`, fill: BAD, opacity: fade(u, 0.4) });
      [['span.record_exception(err)', 0.7], ['status = ERROR', 1.2]].forEach(([s, a], j) => mono(560, 330 + j * 30, s, { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, a) }));
      tx(560, 395, '다음번엔 status = error 검색으로 바로 잡힌다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8) }); }
    if (k === 4) { const d = tween(1.24, 0.40, u, 1.4);
      mono(40, 350, 'duration ' + d.toFixed(2) + 's', { 'font-size': 22, 'font-weight': 800, fill: d < 0.5 ? GOOD : BAD });
      tx(40, 384, '같은 TraceQL(duration > 1s)에 더는 걸리지 않는다', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.8) });
      if (u > 1.8) check(560, 360, 13, pop(u, 1.8)); } }

  // 6. 실무 함정 — head 1% 가 버린 사건을 tail 정책으로 건진다
  const ERR = [17, 63], SLOW = [8, 41, 88], KEEP_HEAD = 52, REST = [5, 29, 47, 70, 94];
  function grid100(x, y, cs, st) { for (let i = 0; i < 100; i++) { const s = st(i); if (!s) continue; const cx = x + (i % 20) * cs, cy = y + Math.floor(i / 20) * cs;
    el('rect', { x: cx, y: cy, width: cs - 4, height: cs - 4, rx: 3, fill: s.fill, stroke: s.stroke || 'none', 'stroke-width': 2, opacity: s.op ?? 1 }); } }
  function s6(t, c) { const { k, u } = c;
    if (k === 4) { // 남은 세 함정
      [['계측 공백', 'gap으로만 보이는 맹점', 'auto-instrument + 수동 span'], ['시계 어긋남', '자식이 부모보다 먼저 끝난 듯', 'NTP 동기화'], ['속성 부족', '병목을 봐도 원인을 못 짚음', 'db.statement · rows · peer']].forEach(([a, b, fix], i) => {
        const x = 40 + i * 300, sc = pop(u, 0.2 + i * 0.4), op = fade(u, 0.3 + i * 0.4);
        card(x + 135, 200, 270, 300, { rx: 12, stroke: WARN, sw: 2, s: sc });
        tx(x + 20, 82, a, { 'font-size': 17, 'font-weight': 800, opacity: op });
        tx(x + 20, 108, b, { 'font-size': 13.5, fill: MUT, opacity: op });
        // 작은 그림
        if (i === 0) { el('rect', { x: x + 20, y: 140, width: 230, height: 18, rx: 3, fill: OFF, opacity: op }); el('rect', { x: x + 20, y: 168, width: 60, height: 18, rx: 3, fill: ACC, opacity: op });
          el('rect', { x: x + 84, y: 168, width: 120, height: 18, rx: 3, fill: 'none', stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '4 3', opacity: op }); tx(x + 144, 214, '?', { 'font-size': 18, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: op }); }
        if (i === 1) { el('rect', { x: x + 60, y: 140, width: 180, height: 18, rx: 3, fill: OFF, opacity: op }); el('rect', { x: x + 20, y: 168, width: 120, height: 18, rx: 3, fill: ACC, opacity: op });
          el('line', { x1: x + 60, y1: 132, x2: x + 60, y2: 196, stroke: WARN, 'stroke-width': 2, opacity: op }); }
        if (i === 2) { [0, 1, 2].forEach((r) => { el('rect', { x: x + 20, y: 136 + r * 26, width: 90, height: 18, rx: 3, fill: SOFT, opacity: op }); el('rect', { x: x + 120, y: 136 + r * 26, width: 130, height: 18, rx: 3, fill: 'none', stroke: WARN, 'stroke-dasharray': '4 3', 'stroke-width': 1.5, opacity: op }); }); }
        el('line', { x1: x + 20, y1: 258, x2: x + 250, y2: 258, stroke: GRID, 'stroke-width': 1.5, opacity: op });
        check(x + 30, 286, 8, pop(u, 1.2 + i * 0.3)); tx(x + 46, 291, fix, { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.3 + i * 0.3) }); });
      return; }
    const X0 = 40, Y0 = 92, CS = 25;
    tx(X0, 62, k === 0 ? 'head 1% · 시작 때 결정' : 'tail 정책 · 끝난 뒤 결정', { 'font-size': 16, 'font-weight': 800, fill: k === 0 ? BAD : GOOD });
    const kept = (i) => (k >= 1 && ERR.includes(i)) || (k >= 2 && SLOW.includes(i)) || (k >= 3 && REST.includes(i));
    grid100(X0, Y0, CS, (i) => { const isE = ERR.includes(i), isS = SLOW.includes(i), app = k === 0 ? clamp(u * 2.5 - i / 60) : 1;
      if (app <= 0) return null;
      if (k === 0) { const done = u > 1.5; return { fill: done && i === KEEP_HEAD ? ACC : done ? SOFT : OFF, stroke: done && (isE || isS) ? (isE ? BAD : WARN) : null, op: app }; }
      const now = kept(i), moving = (k === 1 && isE) || (k === 2 && isS) || (k === 3 && REST.includes(i));
      return { fill: now ? (isE ? BAD : isS ? WARN : ACC) : SOFT, stroke: isE ? BAD : isS ? WARN : null, op: moving ? 0.3 + 0.7 * fade(u, 0.4) : 1 }; });
    if (k === 0) { tx(X0, 250, '100건 중 1건만 남는다. 에러 2건 · 느린 3건은 결과를 보기 전에 버려졌다', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.8) });
      tx(X0, 280, '"재현이 안 된다" 의 흔한 원인', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) }); return; }
    // 오른쪽: 보존 정책 목록
    const POL = [['keep-errors', 'status_code = ERROR', '2건', BAD], ['keep-slow', 'latency > 800ms', '3건', WARN], ['sample-rest', 'probabilistic 5%', '약 5건', ACC]];
    POL.forEach(([n, rule, cnt, col], i) => { if (i > k - 1) return; const y = 96 + i * 66, sc = i === k - 1 ? pop(u, 0.2) : 1;
      card(745, y + 22, 370, 54, { rx: 10, stroke: col, sw: 2, s: sc });
      mono(574, y + 18, n, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: i === k - 1 ? fade(u, 0.3) : 1 });
      mono(574, y + 38, rule, { 'font-size': 13.5, fill: MUT, opacity: i === k - 1 ? fade(u, 0.4) : 1 });
      mono(916, y + 28, cnt, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: col, opacity: i === k - 1 ? fade(u, 1.0) : 1 }); });
    const msg = ['', '에러는 확률과 무관하게 100% 남는다', '800ms 넘은 꼬리도 전부 남는다', '나머지 95건만 5%로 줄인다 · 95 × 0.05 ≈ 5'][k];
    tx(X0, 250, msg, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
    if (k === 3) tx(X0, 280, '신호는 지키고 비용은 낮춘다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8) }); }

  const quiz = [
    { q: 'p95 지연 알림을 받았을 때 이 장이 권하는 첫 행동은 무엇인가?',
      o: ['모든 서비스의 로그를 grep 한다', '알림에 실린 trace_url로 트레이스부터 연다', '서버를 늘려 지연이 줄어드는지 본다'], a: 1,
      why: '알림에 trace_id 링크를 실어 두면 어느 서비스가 느린지 모른 채 로그를 뒤질 필요가 없다. 클릭 한 번으로 조사 대상 트레이스에 들어간다.' },
    { q: 'status = error 조건이 duration > 1s 조건과 달리 잡아내는 트레이스는 무엇인가?',
      o: ['느리지 않은데 실패한 요청', '1초 넘게 걸린 정상 요청', '헬스체크 요청'], a: 0,
      why: '0.31s 짜리 77ab…02처럼 빠르게 끝났지만 실패한 요청은 지연 필터로는 안 보이고 에러 필터로 잡힌다.' },
    { q: '워터폴에서 형제 span 세 개가 시간축에서 겹치지 않고 이어져 있다. 이것이 뜻하는 것은 무엇인가?',
      o: ['세 호출이 병렬로 실행됐다', '계측이 빠진 구간이 있다', '세 호출이 직렬로 실행돼 병렬화 여지가 있다'], a: 2,
      why: '하나가 끝나야 다음이 시작하면 직렬 호출이다. 계측 공백은 부모와 자식 합의 차이(gap)로 본다.' },
    { q: '병목 span의 속성에서 N+1 쿼리를 확정해 주는 조합은 무엇인가?',
      o: ['db.system과 net.peer.name', '같은 db.statement · db.rows 1 · repeat_count 15', 'span 이름과 서비스 이름'], a: 1,
      why: '같은 문장이 15번 반복되고 매번 1행만 돌아왔다면 항목마다 따로 조회한 N+1이다. 이벤트 시각 150ms·210ms…990ms가 직렬도 보여 준다.' },
    { q: 'product 조회를 ANY 배열로 묶어 900ms가 60ms가 됐다. 같은 트레이스의 전체 길이는 얼마가 되나?',
      o: ['약 1.18s', '약 0.06s', '약 0.40s'], a: 2,
      why: '줄어든 840ms만큼 뒤 구간이 당겨져 1240ms가 400ms가 된다. 처음 쓴 duration > 1s 검색에도 더는 걸리지 않는다.' },
    { q: 'head 샘플링 1%만 쓸 때 "문제가 재현되지 않는" 가장 흔한 이유는 무엇인가?',
      o: ['에러·느린 트레이스도 결과를 보기 전에 확률로 버려져서', 'Collector가 에러 트레이스를 먼저 지워서', '느린 요청은 trace_id가 없어서'], a: 0,
      why: 'head는 시작 때 결정하므로 에러인지 모른다. tail 정책의 keep-errors·keep-slow로 그런 트레이스는 항상 남긴다.' },
  ];

  const summary = [
    '메트릭은 무엇이 나빠졌는지 알려 주고, 트레이스는 어디서 왜 나빠졌는지 보여 준다.',
    '알림에 trace_id 링크를 실어 두면 로그를 뒤지지 않고 바로 트레이스로 들어간다.',
    '워터폴에서 가장 넓은 리프 막대가 병목이고, 그 속성과 이벤트가 원인을 말해 준다.',
    'N+1을 한 번의 조회로 묶자 1240ms가 400ms가 됐고, 같은 검색으로 다시 확인했다.',
  ];
  const review = [
    { q: '느린 요청 트레이스를 열었더니 부모 span이 자식 합보다 훨씬 넓었다. 먼저 의심할 것은?',
      o: ['계측되지 않은 구간이나 직렬 대기', '가장 넓은 리프 span의 SQL', '샘플링 비율이 너무 낮은 것'], a: 0,
      why: '부모에서 자식 합을 뺀 gap이 100ms를 넘으면 계측 공백이나 직렬 대기를 의심한다. 이 장의 트레이스는 60ms·85ms라 경고가 없었다.' },
    { q: '수정 배포 뒤 "이제 빨라졌겠지" 하고 끝내려 한다. 이 장의 흐름에서 빠진 단계는?',
      o: ['서버 수를 두 배로 늘리기', '로그 보존 기간 늘리기', '처음 쓴 TraceQL로 다시 검색하기'], a: 2,
      why: '같은 검색을 다시 돌리면 1.24s 였던 트레이스가 0.40s로 바뀌어 duration > 1s에 더는 걸리지 않는 것을 확인할 수 있다.' },
    { q: '결제 호출이 실패했는데 트레이스 검색에 안 잡혔다. 코드에 더할 것은?',
      o: ['head 샘플링 비율 1%', 'record_exception과 set_status(ERROR)', '로그 레벨을 DEBUG로'], a: 1,
      why: '실패를 span 상태로 남겨야 status = error 검색과 tail의 keep-errors 정책이 그 트레이스를 알아본다.' },
  ];

  RA.page({ title: '트레이스 디버깅 — 느린 GET /api/orders', scenes: [s1, s2, s3, s4, s5, s6], quiz, summary, review });
})();
