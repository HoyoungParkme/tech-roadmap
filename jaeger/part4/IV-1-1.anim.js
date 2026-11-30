/* IV-1-1 Timeline 폭포수 읽기 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
   막대 좌표·self time·직렬 판정·gap은 opentelemetry-sdk로 같은 span 9개를 만들어 python으로 계산한 값과 맞췄다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, dot, zone,
    cross, check, lock, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- span 데이터 (페이지 SPANS와 같다, ms) ----------
  const SP = [
    { id: 'gw', name: 'GET /checkout', svc: 'gateway', depth: 0, start: 0, dur: 400, parent: null },
    { id: 'auth', name: 'authorize()', svc: 'auth', depth: 1, start: 5, dur: 40, parent: 'gw' },
    { id: 'cat', name: 'catalog.list', svc: 'catalog', depth: 1, start: 50, dur: 210, parent: 'gw' },
    { id: 'q1', name: 'SELECT item #1', svc: 'db', depth: 2, start: 55, dur: 40, parent: 'cat' },
    { id: 'q2', name: 'SELECT item #2', svc: 'db', depth: 2, start: 100, dur: 40, parent: 'cat' },
    { id: 'q3', name: 'SELECT item #3', svc: 'db', depth: 2, start: 145, dur: 40, parent: 'cat' },
    { id: 'q4', name: 'SELECT item #4', svc: 'db', depth: 2, start: 190, dur: 40, parent: 'cat' },
    { id: 'pay', name: 'charge()', svc: 'payment', depth: 1, start: 270, dur: 115, parent: 'gw' },
    { id: 'stripe', name: 'POST api.stripe', svc: 'stripe', depth: 2, start: 275, dur: 105, parent: 'pay' },
  ];
  const S = {}; SP.forEach((s) => { S[s.id] = s; });
  const SV = { gateway: INFO, auth: MUT, catalog: WARN, db: GOOD, payment: ACC, stripe: INK };
  const end = (s) => s.start + s.dur;

  // 폭포수: o = { ids, range, x0, W, y0, rh, nx, indent(0~1), ticks, color(0~1 또는 fn), st(s,i) → {op, grow, ring, fill, lab, name} }
  function wf(o) {
    const ids = o.ids || SP.map((s) => s.id), [t0, t1] = o.range || [0, 400], x0 = o.x0 ?? 240, W = o.W ?? 680, y0 = o.y0 ?? 80, rh = o.rh ?? 34, nx = o.nx ?? 22;
    const X = (v) => x0 + ((v - t0) / (t1 - t0)) * W, Y = (i) => y0 + i * rh, yb = Y(ids.length - 1) + 16;
    if (o.ticks) { const ru = o.ruler ?? 1;
      el('line', { x1: x0, y1: y0 - 26, x2: lerp(x0, x0 + W, ru), y2: y0 - 26, stroke: MUT, 'stroke-width': 1.5 });
      o.ticks.forEach((v) => { if (X(v) > lerp(x0, x0 + W, ru) + 1) return;
        el('line', { x1: X(v), y1: y0 - 30, x2: X(v), y2: yb, stroke: GRID, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
        mono(X(v), y0 - 36, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); }
    ids.forEach((id, i) => { const s = S[id], y = Y(i), st = (o.st && o.st(s, i)) || {}, op = st.op ?? 1; if (op <= 0) return;
      const ind = (o.indent ?? 1) * s.depth * 20;
      mono(nx + ind, y + 5, s.name, { 'font-size': 14.5, 'font-weight': 600, fill: st.name || INK, opacity: op });
      const g = st.grow ?? 1; if (g <= 0) return;
      const bx = X(s.start), bw = Math.max(3, (X(end(s)) - bx) * g), col = typeof o.color === 'function' ? o.color(s, i) : (o.color ?? 1) >= 1 ? SV[s.svc] : OFF;
      el('rect', { x: bx, y: y - 10, width: bw, height: 20, rx: 4, fill: st.fill || col, opacity: op });
      if (st.ring) el('rect', { x: bx - 4, y: y - 14, width: bw + 8, height: 28, rx: 7, fill: 'none', stroke: st.ringCol || INK, 'stroke-width': 2.5, opacity: st.ring });
      if (st.lab !== false && g > 0.98) { const lt = s.dur + 'ms';
        if (X(end(s)) + tw(lt, 13.5) + 10 > x0 + W + 30) mono(X(end(s)) - 8, y + 5, lt, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL, 'text-anchor': 'end', opacity: op });
        else mono(X(end(s)) + 7, y + 5, lt, { 'font-size': 13.5, 'font-weight': 700, fill: st.labCol || MUT, opacity: op }); } });
    return { X, Y, rowOf: (id) => ids.indexOf(id), yb };
  }
  // 아래쪽 치수선: a~b 구간에 선을 u 만큼 긋고 가운데에 글
  function dim(x1, x2, y, text, u, col) { if (u <= 0) return; col = col || INK;
    [x1, x2].forEach((x) => el('line', { x1: x, y1: y - 7, x2: x, y2: y + 7, stroke: col, 'stroke-width': 2, opacity: x === x2 ? (u > 0.98 ? 1 : 0) : 1 }));
    el('line', { x1, y1: y, x2: lerp(x1, x2, u), y2: y, stroke: col, 'stroke-width': 2 });
    if (u > 0.6) mono((x1 + x2) / 2, y + 24, text, { 'font-size': 14, 'font-weight': 700, fill: col, 'text-anchor': 'middle', opacity: fade(u, 0.6, 0.4) }); }

  // =========================================================
  // 1. 폭포수 뷰 — 시간축 · 들여쓰기 · 막대 길이 · 색
  // =========================================================
  function s1(t, c) { const { k, u } = c;
    const indent = k < 2 ? 0 : k === 2 ? E(u, 0.3, 1.3) : 1;
    const colorAt = (s, i) => (k < 3 ? OFF : u > 0.3 + i * 0.18 || k > 3 ? SV[s.svc] : OFF);
    const w = wf({ ticks: [0, 100, 200, 300, 400], ruler: k === 0 ? E(u, 0.1, 0.8) : 1, indent, color: (s, i) => (s.id === 'gw' && k < 3 ? INFO : s.id === 'cat' && k >= 1 && k < 3 ? WARN : colorAt(s, i)),
      st: (s) => k === 0 ? (s.id === 'gw' ? { grow: E(u, 0.5, 1.6) } : { op: 0.3, grow: 0 }) : {} });
    if (k === 0) { dim(w.X(0), w.X(400), 392, 'duration 400000us = 400ms = 폭 100%', E(u, 1.6, 2.4), INFO); return; }
    if (k === 1) { const yc = w.Y(w.rowOf('cat'));
      [50, 260].forEach((v) => el('line', { x1: w.X(v), y1: yc + 12, x2: w.X(v), y2: 384, stroke: WARN, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', opacity: fade(u, 0.2) }));
      dim(w.X(0), w.X(50), 392, 'startTime 50', E(u, 0.3, 1.0), INK);
      dim(w.X(50), w.X(260), 392, 'duration 210ms = 막대 길이', E(u, 1.1, 2.1), WARN); return; }
    if (k === 2) { // 트리 연결선: 부모 이름 아래에서 자식 이름 앞으로
      const tu = E(u, 1.0, 2.0);
      SP.forEach((s, i) => { if (!s.parent) return; const pi = w.rowOf(s.parent), px = 22 + S[s.parent].depth * 20 + 6;
        const yy = lerp(w.Y(pi) + 10, w.Y(i), tu); el('line', { x1: px, y1: w.Y(pi) + 9, x2: px, y2: yy, stroke: MUT, 'stroke-width': 1.5 });
        if (tu > 0.98) el('line', { x1: px, y1: w.Y(i), x2: 22 + s.depth * 20 - 4, y2: w.Y(i), stroke: MUT, 'stroke-width': 1.5 }); });
      pill(480, 395, 'references: CHILD_OF gw01  →  한 칸 안쪽 (depth 1)', INK, pop(u, 1.6), { fs: 14, mono: true }); return; }
    // k === 3: 색 = 서비스
    const names = ['gateway', 'auth', 'catalog', 'db', 'payment', 'stripe'];
    names.forEach((n, i) => { const x = 105 + i * 150, s = pop(u, 1.0 + i * 0.15);
      el('circle', { cx: x - 40, cy: 392, r: 7 * s, fill: SV[n] }); mono(x - 28, 397, n, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.0 + i * 0.15) }); }); }

  // =========================================================
  // 2. 병목 찾기 — 가장 넓은 막대, self-time vs total
  // =========================================================
  const ZR = [40, 270];   // catalog 아래만 크게 본다
  function zoom(o) { o = o || {}; const X = (v) => 250 + ((v - ZR[0]) / (ZR[1] - ZR[0])) * 650;
    const rows = [['cat', 96], ['q1', 166], ['q2', 206], ['q3', 246], ['q4', 286]];
    [50, 100, 150, 200, 250].forEach((v) => { el('line', { x1: X(v), y1: 64, x2: X(v), y2: 304, stroke: GRID, 'stroke-dasharray': '3 4' }); mono(X(v), 56, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    rows.forEach(([id, y]) => { const s = S[id], st = (o.st && o.st(s)) || {}, op = st.op ?? 1;
      mono(id === 'cat' ? 30 : 60, y + 5, s.name, { 'font-size': 14.5, 'font-weight': 600, opacity: op });
      if (st.hide) return; const x = X(st.start ?? s.start), w = X(end(s)) - X(s.start);
      el('rect', { x, y: y - (id === 'cat' ? 14 : 10), width: w, height: id === 'cat' ? 28 : 20, rx: 4, fill: st.fill || SV[s.svc], opacity: op }); });
    return { X, Y: (id) => rows.find((r) => r[0] === id)[1] }; }

  function s2(t, c) { const { k, u } = c;
    if (k === 0) { const pulse = 0.55 + 0.45 * Math.sin(t * 6);
      const w = wf({ ticks: [0, 100, 200, 300, 400], st: (s) => s.id === 'cat' ? { ring: fade(u, 0.3) * pulse } : { op: lerp(1, 0.35, E(u, 0.2, 0.9)) } });
      pill(w.X(260) + 130, w.Y(2), '최장 210ms', BAD, pop(u, 0.8), { fs: 14 });
      tx(480, 398, '넓다고 느린 것은 아니다. 자기 코드 시간(self-time)을 잰다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INK, opacity: fade(u, 1.6) }); return; }
    if (k === 4) { const rows = [['SELECT item ×4 (합)', 160, GOOD], ['POST api.stripe', 105, INK], ['catalog.list', 50, WARN], ['authorize()', 40, MUT], ['GET /checkout', 35, INFO], ['charge()', 10, ACC]];
      tx(60, 52, 'self-time 순위 (ms)', { 'font-size': 16, 'font-weight': 800 });
      rows.forEach(([n, v, col], i) => { const y = 82 + i * 48, g = E(u, 0.2 + i * 0.18, 1.0 + i * 0.18);
        mono(300, y + 14, n, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 0.1 + i * 0.18) });
        hbar(320, y, 480, v, 160, { h: 20, col, u: g, text: String(v), label: g > 0.95 }); });
      el('rect', { x: 312, y: 74, width: 560, height: 36, rx: 8, fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: fade(u, 1.6) });
      tx(480, 400, '고칠 곳은 catalog가 아니라 그 안의 DB 호출이다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) }); return; }
    // k 1~3: catalog 아래를 크게
    const busyU = k === 2 ? E(u, 0.3, 1.8) : k > 2 ? 1 : 0;
    const z = zoom({ st: (s) => (s.id !== 'cat' && k >= 3 ? { op: 0.35 } : {}) });
    const cy = z.Y('cat');
    if (k === 1) { const gu = E(u, 0.3, 1.5);
      ['q1', 'q2', 'q3', 'q4'].forEach((id, i) => { const g = clamp(gu * 4 - i); if (g <= 0) return;
        el('line', { x1: 40, y1: cy + 10, x2: 40, y2: lerp(cy + 10, z.Y(id), g), stroke: MUT, 'stroke-width': 1.8 });
        if (g > 0.98) el('line', { x1: 40, y1: z.Y(id), x2: 54, y2: z.Y(id), stroke: MUT, 'stroke-width': 1.8 }); });
      pill(480, 350, "children['cat01'] = [q1, q2, q3, q4]", INK, pop(u, 1.6), { fs: 14.5, mono: true }); return; }
    // busy: 자식 구간이 catalog 막대 위로 올라와 칠해진다
    ['q1', 'q2', 'q3', 'q4'].forEach((id, i) => { const s = S[id], g = clamp(busyU * 4 - i), x = z.X(s.start), w = z.X(end(s)) - x;
      if (g <= 0) return; const y = lerp(z.Y(id), cy, E(g, 0, 1));
      el('rect', { x, y: cy - 14, width: w, height: 28, rx: 4, fill: GOOD, opacity: g > 0.95 ? 1 : 0 });
      if (g < 0.98) el('rect', { x, y: y - 10, width: w, height: 20, rx: 4, fill: GOOD, opacity: 0.8 });
      if (g > 0.95) mono(x + w / 2, cy + 5, '40', { 'font-size': 14, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle' }); });
    const nb = Math.min(4, Math.floor(busyU * 4 + 0.05));
    if (k === 2) { mono(480, 352, `busy(catalog) = 40 × ${nb} = ${40 * nb}ms`, { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD });
      sub(480, 384, '자식이 쓴 시간 = catalog가 DB를 기다린 시간', fade(u, 1.9), { 'font-size': 14.5 }); return; }
    // k === 3: 남은 구멍이 self
    const holes = [[50, 55], [95, 100], [140, 145], [185, 190], [230, 260]];
    holes.forEach(([a, b], i) => { const s = pop(u, 0.3 + i * 0.2), x = z.X(a), w = z.X(b) - x;
      el('rect', { x: x - 1, y: cy - 18, width: w + 2, height: 36, rx: 3, fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: s > 0 ? 1 : 0 });
      mono(x + w / 2, cy - 26, String(b - a), { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.3 + i * 0.2) }); });
    mono(480, 350, 'self = 210 − 160 = 50ms', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.4) });
    sub(480, 384, '빨간 틈 5 + 5 + 5 + 5 + 30 = 50ms만 catalog 자기 코드', fade(u, 1.9), { 'font-size': 14.5 }); }

  // =========================================================
  // 3. 직렬 vs 병렬 — 계단이면 직렬, 겹치면 병렬
  // =========================================================
  function s3(t, c) { const { k, u } = c;
    const X = (v) => 250 + ((v - ZR[0]) / (ZR[1] - ZR[0])) * 650, ys = [116, 166, 216, 266], ids = ['q1', 'q2', 'q3', 'q4'];
    const shuffled = ['q3', 'q1', 'q4', 'q2'], so = k === 0 ? E(u, 0.5, 1.7) : 1, par = k === 4 ? E(u, 0.3, 1.4) : 0;
    [50, 100, 150, 200, 250].forEach((v) => { el('line', { x1: X(v), y1: 82, x2: X(v), y2: 290, stroke: GRID, 'stroke-dasharray': '3 4' }); mono(X(v), 72, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    ids.forEach((id, i) => { const s = S[id], y = lerp(ys[shuffled.indexOf(id)], ys[i], so), st = lerp(s.start, 55, par), x = X(st), w = X(st + 40) - x;
      mono(40, y + 5, s.name, { 'font-size': 14.5, 'font-weight': 600 });
      el('rect', { x, y: y - 11, width: w, height: 22, rx: 4, fill: GOOD });
      mono(x + 8, y + 5, 'start ' + Math.round(st), { 'font-size': 13.5, 'font-weight': 700, fill: PANEL }); });
    if (k === 0) { pill(760, 360, 'sorted(siblings, key=start)', INK, pop(u, 1.8), { fs: 14, mono: true }); return; }
    if (k === 1 || k === 2) { const xe = X(95), lu = E(u, 0.2, 0.9);
      el('line', { x1: xe, y1: ys[0] - 16, x2: xe, y2: lerp(ys[0] - 16, k === 2 ? ys[1] + 16 : ys[0] + 16, k === 2 ? E(u, 0.2, 0.9) : lu), stroke: BAD, 'stroke-width': 2.5 });
      mono(X(95) + 10, ys[0] + 5, '끝 = 55 + 40 = 95', { 'font-size': 14.5, 'font-weight': 800, fill: BAD, opacity: k === 1 ? fade(u, 0.8) : 1 });
      if (k === 2) { el('rect', { x: X(95), y: ys[1] - 11, width: X(100) - X(95), height: 22, fill: WARN, opacity: fade(u, 0.9) });
        mono(X(140) + 10, ys[1] + 5, '100 > 95 → 겹침 없음', { 'font-size': 14.5, 'font-weight': 800, fill: INK, opacity: fade(u, 1.1) });
        pill(480, 360, '판정: 직렬', GOOD, pop(u, 1.8), { fs: 15 }); } return; }
    if (k === 3) { [[95, 100, 0], [140, 145, 1], [185, 190, 2]].forEach(([a, b, i]) => el('rect', { x: X(a), y: ys[i + 1] - 11, width: X(b) - X(a), height: 22, fill: WARN, opacity: fade(u, 0.2 + i * 0.2) }));
      dim(X(55), X(230), 316, '55 → 230ms : 40 × 4 = 160ms가 차례로 쌓인다', E(u, 0.6, 1.8), BAD);
      sub(480, 392, '하나가 끝나야 다음이 시작한다 = 계단', fade(u, 2.1), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // k === 4: 병렬로 던지면 겹친다
    dim(X(55), X(95), 316, '병렬 ~40ms', E(u, 1.3, 1.9), GOOD);
    card(735, 150, 330, 62, { rx: 12, text: '배치: WHERE id IN (1,2,3,4)\nDB 왕복 한 번', fs: 14.5, stroke: INFO, s: pop(u, 1.6) });
    card(735, 240, 330, 62, { rx: 12, text: '캐시: 반복 조회를\nRedis 등이 흡수', fs: 14.5, stroke: ACC, s: pop(u, 2.0) }); }

  // =========================================================
  // 4. span 드릴다운 — 태그 · 로그 · 에러
  // =========================================================
  function s4(t, c) { const { k, u } = c;
    const X = (v) => 150 + ((v - ZR[0]) / (ZR[1] - ZR[0])) * 320, rows = [['cat', 90], ['q1', 140], ['q2', 180], ['q3', 220], ['q4', 260]];
    rows.forEach(([id, y]) => { const s = S[id], hot = id === 'q1';
      mono(id === 'cat' ? 16 : 26, y + 5, id === 'cat' ? 'catalog' : id.toUpperCase(), { 'font-size': 14.5, 'font-weight': 700, fill: hot ? INK : MUT });
      el('rect', { x: X(s.start), y: y - 10, width: X(end(s)) - X(s.start), height: 20, rx: 4, fill: SV[s.svc], opacity: hot || id === 'cat' ? 1 : 0.55 });
      if (hot && k >= 0) el('rect', { x: X(s.start) - 4, y: y - 14, width: X(end(s)) - X(s.start) + 8, height: 28, rx: 6, fill: 'none', stroke: INK, 'stroke-width': 2.5, opacity: k === 0 ? fade(u, 0.9) : 1 }); });
    if (k === 0) { dot([[120, 360], [X(75), 140]], seg(u, 0.1, 0.9), ACC, 8); if (u > 0.9) el('circle', { cx: X(75), cy: 140, r: lerp(8, 30, E(u, 0.9, 1.5)), fill: 'none', stroke: ACC, 'stroke-width': 2, opacity: 1 - E(u, 0.9, 1.5) }); }
    if (k >= 1) ['q2', 'q3', 'q4'].forEach((id, i) => mono(X(end(S[id])) + 8, rows[i + 2][1] + 5, 'id = ' + (i + 2), { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: k === 1 ? fade(u, 1.2 + i * 0.2) : 1 }));
    if (k >= 3) { [55, 95].forEach((v, i) => { const x = X(v), s = pop(u, 0.3 + i * 0.3) * (k === 3 ? 1 : 1);
      el('line', { x1: x, y1: 124, x2: x, y2: 156, stroke: INK, 'stroke-width': 3, opacity: k === 3 ? (s > 0 ? 1 : 0) : 1 }); }); }
    // 오른쪽: span 상세 패널
    const open = k === 0 ? E(u, 0.9, 1.7) : 1, px = 520, pw = 420, ph = lerp(40, 340, open);
    el('rect', { x: px, y: 40, width: pw, height: ph, rx: 12, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    el('rect', { x: px, y: 40, width: pw, height: 40, rx: 12, fill: INK });
    mono(px + 16, 66, 'SELECT item #1', { 'font-size': 15, 'font-weight': 800, fill: PANEL });
    mono(px + pw - 16, 66, '40ms', { 'font-size': 15, 'font-weight': 800, fill: PANEL, 'text-anchor': 'end' });
    if (open < 0.95) return;
    tx(px + 16, 104, 'Service: db · Start: 55ms · Duration: 40000us', { 'font-size': 13.5, fill: MUT, opacity: k === 0 ? fade(u, 1.8) : 1 });
    const tag = (i, key, val, col, op) => { const y = 136 + i * 30; mono(px + 28, y, key, { 'font-size': 13.5, fill: MUT, opacity: op }); mono(px + 150, y, val, { 'font-size': 13.5, 'font-weight': 700, fill: col || INK, opacity: op }); };
    if (k >= 1) { el('line', { x1: px + 12, y1: 114, x2: px + pw - 12, y2: 114, stroke: GRID });
      tag(0, 'db.system', 'postgresql', null, k === 1 ? fade(u, 0.2) : 1);
      const sql = 'SELECT * FROM item WHERE id = 1', n = k === 1 ? Math.round(sql.length * E(u, 0.5, 1.4)) : sql.length;
      tag(1, 'db.statement', sql.slice(0, n), k === 1 ? ACC : INK, 1); }
    if (k >= 2) { tag(2, 'db.rows', '1', null, k === 2 ? fade(u, 0.2) : 1); tag(3, 'error', 'false', GOOD, k === 2 ? fade(u, 0.5) : 1);
      if (k === 2) { [['실패?', 150], ['재시도?', 300]].forEach(([s, x], i) => { pill(x, 340, s, MUT, pop(u, 1.0 + i * 0.3), { fs: 15 }); cross(x + 62, 340, 10, pop(u, 1.5 + i * 0.3)); });
        tx(240, 392, '느린 이유는 호출 횟수다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); } }
    if (k >= 3) { el('line', { x1: px + 12, y1: 262, x2: px + pw - 12, y2: 262, stroke: GRID });
      tx(px + 16, 284, 'Logs (2)', { 'font-size': 14, 'font-weight': 800, opacity: k === 3 ? fade(u, 0.2) : 1 });
      mono(px + 28, 310, '1055000  event = query.start', { 'font-size': 13.5, opacity: k === 3 ? fade(u, 0.3) : 1 });
      mono(px + 28, 334, '1095000  event = query.end', { 'font-size': 13.5, opacity: k === 3 ? fade(u, 0.6) : 1 });
      mono(px + 28, 362, '차이 40000us = 40ms = 막대 길이', { 'font-size': 14, 'font-weight': 800, fill: GOOD, opacity: k === 3 ? fade(u, 1.3) : 1 }); }
    if (k === 3) tx(240, 340, '막대 위 눈금 = 로그 두 줄', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.0) });
    if (k === 4) { card(150, 330, 200, 54, { rx: 10, text: '모양: 계단 (의심)', fs: 14.5, stroke: WARN, s: pop(u, 0.2) });
      card(370, 330, 220, 54, { rx: 10, text: '태그: 같은 SQL ×4 (증거)', fs: 14.5, stroke: ACC, s: pop(u, 0.6) });
      banner(260, 395, '둘이 맞아떨어지면 N+1 확정', pop(u, 1.3)); } }

  // =========================================================
  // 5. 실무 함정 — gap · clock skew · 넓은 span 편향
  // =========================================================
  function s5(t, c) { const { k, u } = c;
    if (k === 4) { tx(480, 56, '원인을 단정하기 전 네 줄 점검', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800 });
      [['self-time 큰 span까지 봤나', 'catalog total 210 · self 50'], ['gap이 대기인지 계측 공백인지', '로그로 구분'], ['음수·이상 시각(clock skew)', '부모보다 먼저 시작한 자식'], ['error 태그 · exception 로그', '실패·재시도 여부']].forEach(([a, b], i) => {
        const y = 108 + i * 72, s = pop(u, 0.2 + i * 0.35); card(480, y, 560, 58, { rx: 10, stroke: GOOD, sw: 2, s }); check(232, y, 12, pop(u, 0.5 + i * 0.35));
        tx(262, y - 3, a, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.35) }); tx(262, y + 19, b, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.3 + i * 0.35) }); });
      return; }
    const w = wf({ ids: ['gw', 'auth', 'cat', 'pay'], ticks: [0, 100, 200, 300, 400], y0: 86, rh: 38, st: (s) => (k >= 2 ? { op: 0.45 } : {}) });
    const yc = w.Y(2), yp = w.Y(3);
    if (k <= 1) { [260, 270].forEach((v) => el('line', { x1: w.X(v), y1: yc + 12, x2: w.X(v), y2: yp + 30, stroke: BAD, 'stroke-width': 2, opacity: fade(u, 0.2) }));
      if (k === 0) { dim(w.X(260), w.X(270), yp + 30, '', E(u, 0.4, 0.9), BAD);
        mono(w.X(265), yp + 58, 'gap 10ms', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
        mono(480, 360, 'gap = 다음 시작 − 앞 끝 = 270 − 260', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
        sub(480, 392, 'catalog 끝(260)과 charge 시작(270) 사이의 빈칸', fade(u, 1.9), { 'font-size': 14.5 }); return; }
      pill(w.X(265), yp + 46, '20ms를 넘으면 의심', BAD, pop(u, 0.2), { fs: 13.5 });
      card(300, 340, 330, 74, { rx: 12, stroke: WARN, s: pop(u, 0.7) }); lock(170, 340, true, WARN, pop(u, 0.9));
      tx(200, 334, '실제 대기 (락 · 큐)', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 0.9) }); tx(200, 357, '기다림을 줄인다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.9) });
      card(680, 340, 330, 74, { rx: 12, stroke: MUT, dash: '6 5', s: pop(u, 1.2) });
      tx(540, 334, '계측 공백 (SDK 없는 코드)', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.4) }); tx(540, 357, 'span을 먼저 붙인다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.4) });
      return; }
    if (k === 2) { const X = (v) => 250 + v * 2.6, y1 = 290, y2 = 336;
      zone(150, 250, 660, 150, '예시 · 서버 시계가 8ms 어긋난 두 형제', { fill: SOFT });
      el('rect', { x: X(0), y: y1 - 11, width: X(100) - X(0), height: 22, rx: 4, fill: WARN });
      const x2 = lerp(X(110), X(92), E(u, 0.3, 1.3)); el('rect', { x: x2, y: y2 - 11, width: X(80) - X(0), height: 22, rx: 4, fill: ACC });
      mono(240, y1 + 5, 'A', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end' }); mono(240, y2 + 5, 'B', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end' });
      if (u > 1.3) { el('rect', { x: X(92), y: y1 - 15, width: X(100) - X(92), height: y2 - y1 + 30, fill: BAD, opacity: 0.35 });
        mono(X(100) + 14, y1 + 5, 'gap −8ms', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.4) }); }
      tx(480, 388, '겹쳐 보여도 병렬이 아니라 시계 오차일 수 있다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.9) }); return; }
    // k === 3: 자식이 부모보다 먼저
    const X = w.X, py = 300, cyy = 346;
    zone(150, 258, 660, 150, '예시 · 자식 q1이 부모보다 8ms 먼저 찍힘', { fill: SOFT });
    el('rect', { x: X(50), y: py - 11, width: X(260) - X(50), height: 22, rx: 4, fill: WARN }); mono(X(260) + 8, py + 5, 'catalog.list', { 'font-size': 13.5, fill: MUT });
    const cx = lerp(X(55), X(42), E(u, 0.3, 1.2)); el('rect', { x: cx, y: cyy - 10, width: X(95) - X(55), height: 20, rx: 4, fill: GOOD });
    mono(cx + X(95) - X(55) + 8, cyy + 5, 'q1 start 42', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0) });
    el('line', { x1: X(50), y1: 270, x2: X(50), y2: 396, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: fade(u, 1.2) });
    mono(X(50) - 8, 396, 'parent.start 50', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.4) });
    pill(700, 380, 'child.start < parent.start', BAD, pop(u, 1.9), { fs: 14, mono: true }); }

  const quiz = [
    { q: 'Timeline에서 span 막대의 왼쪽 끝과 길이는 각각 무엇을 뜻하는가?',
      o: ['왼쪽 끝은 서비스, 길이는 호출 깊이', '왼쪽 끝은 startTime, 길이는 duration', '왼쪽 끝은 duration, 길이는 self-time'], a: 1,
      why: 'catalog.list는 50ms 지점에서 시작해 210ms 동안 이어진다. 들여쓰기는 CHILD_OF 깊이, 색은 serviceName이 맡는다.' },
    { q: 'catalog.list가 210ms로 가장 넓은데도 범인이 아닌 이유는 무엇인가?',
      o: ['자식 SELECT 4개가 160ms를 써서 자기 코드 시간은 50ms 뿐이라서', 'catalog 서비스는 색이 주황이라서', 'root보다 짧아서'], a: 0,
      why: 'self-time = 210 − 160 = 50ms다. self-time이 가장 큰 것은 SELECT 4개 합(160ms)이고 그다음이 stripe 호출(105ms)이다.' },
    { q: 'SELECT 4개가 직렬이라고 판정한 근거는 무엇인가?',
      o: ['네 쿼리의 이름이 비슷해서', '네 막대의 길이가 모두 40ms라서', '다음 막대의 시작(100)이 앞 막대의 끝(95)보다 늦어 겹치는 곳이 없어서'], a: 2,
      why: '겹침이 하나도 없으면 하나가 끝나야 다음이 시작한 것이다. 병렬로 던지면 네 막대가 겹쳐 약 40ms로 줄어든다.' },
    { q: '폭포수의 계단 모양을 N+1이라고 확정하려면 무엇을 더 봐야 하는가?',
      o: ['막대 색이 모두 같은지', '각 span의 db.statement 태그가 id만 다른 같은 SQL 인지', 'root span의 길이가 400ms 인지'], a: 1,
      why: '계단은 의심이고 태그는 증거다. q1은 WHERE id = 1, 형제들은 id만 2·3·4로 바뀐다. error=false라 실패·재시도도 아니다.' },
    { q: '자식 span이 부모보다 먼저 시작한 것처럼 보이면 먼저 의심할 것은 무엇인가?',
      o: ['서버 간 시계 차이(clock skew)', '진짜 병렬 실행', '계측이 빠진 코드 구간'], a: 0,
      why: '부모보다 먼저 시작한 자식은 실제로 있을 수 없다. 음수 gap도 병렬이 아니라 시계 오차일 수 있다.' },
  ];

  const summary = [
    '막대의 왼쪽 끝은 startTime, 길이는 duration이고 들여쓰기는 부모 자식 관계를 뜻한다.',
    '가장 넓은 catalog.list는 210ms 지만 자식 DB 시간을 빼면 self-time은 50ms다.',
    'SELECT 4개가 겹침 없이 계단으로 이어져 40ms씩 차례로 쌓였다.',
    '계단 모양에 같은 SQL 태그가 더해져야 N+1로 확정하고, gap과 시계 오차도 함께 확인한다.',
  ];
  const review = [
    { q: '어떤 트레이스에서 가장 넓은 span을 최적화했는데 전체 시간이 거의 줄지 않았다. 먼저 의심할 것은?',
      o: ['그 span의 self-time이 작고 자식들이 시간을 쓰고 있었다', 'Jaeger UI가 막대 길이를 잘못 그렸다', '트레이스의 root가 두 개였다'], a: 0,
      why: '넓은 막대의 시간은 자식 호출이 차지할 수 있다. catalog.list도 210ms 중 160ms가 자식 SELECT 시간이었다.' },
    { q: '같은 부모 아래 형제 span 들이 계단처럼 이어지고 db.statement가 id만 다르다. 가장 알맞은 처방은?',
      o: ['부모 서비스의 CPU를 늘린다', 'gap을 줄이려고 로그를 지운다', 'WHERE id IN (...) 배치나 병렬 호출로 바꾼다'], a: 2,
      why: '직렬 N+1 이므로 쿼리를 묶거나 동시에 던지면 계단이 사라진다. 병렬이면 160ms가 약 40ms로 준다.' },
    { q: '두 형제 막대가 8ms 겹쳐 보여 병렬이라고 판단하려 한다. 결론 전에 할 일은?',
      o: ['겹친 막대 중 긴 쪽을 지운다', '두 span이 다른 서버에서 왔는지, 시계 차이(clock skew)가 아닌지 본다', '겹친 시간만큼 self-time에 더한다'], a: 1,
      why: '음수 gap은 서비스마다 시계가 어긋나서 생길 수 있다. 부모 자식 관계와 태그로 실제 실행 순서를 확인한다.' },
  ];

  R.page({ title: 'Timeline 폭포수', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
