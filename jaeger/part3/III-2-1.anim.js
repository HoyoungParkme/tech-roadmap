/* III-2-1 Cassandra 스토리지 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 사실 출처: Jaeger v004 스키마(traces PK, operation_names_v2, tag_index, service_name_index bucket 0~9, duration_index 1시간 버킷),
 *   schema/create.sh(TRACE_TTL 기본 172800, TWCS 창 = (TTL분 + 29) / 30 → 96분), collector 플래그 기본값(connections-per-host 2, consistency LOCAL_ONE, write-cache-ttl 12h)
 * 그림 속 토큰 위치·span 값·시각은 예시다
 */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, server, dbIcon, cross, check, clock, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const stream = (route, n, t, sp, col, r) => { for (let i = 0; i < n; i++) dot(route, (t * sp + i / n) % 1, col, r); };

  // ───────── 공통: 토큰 링 ─────────
  const RC = [640, 215], RR = 140;
  const ang = (i) => -Math.PI / 2 + i * Math.PI / 3;
  const NP = (i) => [RC[0] + Math.cos(ang(i)) * RR, RC[1] + Math.sin(ang(i)) * RR];
  function ring(o) { o = o || {};
    el('circle', { cx: RC[0], cy: RC[1], r: RR, fill: 'none', stroke: GRID, 'stroke-width': 6, 'stroke-dasharray': o.dash ? '8 8' : null });
    if (o.dash) return;
    for (let i = 0; i < 6; i++) { const [x, y] = NP(i), s = o.pop ? o.pop(i) : 1, hot = o.hot && o.hot(i);
      el('circle', { cx: x, cy: y, r: 24 * s, fill: hot ? (o.hotFill || ACCBG) : PANEL, stroke: hot ? (o.hotCol || ACC) : INK, 'stroke-width': 2.5 });
      const lx = x + Math.cos(ang(i)) * 46, ly = y + Math.sin(ang(i)) * 40 + 5;
      mono(lx, ly, 'cass-' + i, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: s > 0.5 ? 1 : 0 }); } }
  // 링 위를 시계 방향으로 a0 → a1 (라디안) 따라가는 점
  function ringDot(a0, a1, u, col) { if (u <= 0 || u >= 1) return; const a = lerp(a0, a1, u); el('circle', { cx: RC[0] + Math.cos(a) * RR, cy: RC[1] + Math.sin(a) * RR, r: 8, fill: col || ACC }); }

  function s1(t, c) { const { k, u } = c;
    card(130, 140, 150, 54, { text: 'collector', fs: 16, stroke: INK, s: k === 0 ? pop(u, 0.2) : 1 });
    card(130, 300, 150, 54, { text: 'query', fs: 16, stroke: INK, s: k === 0 ? pop(u, 0.5) : 1 });
    if (k === 0) { ring({ dash: true }); mono(RC[0], RC[1] + 6, 'storage = ?', { 'font-size': 18, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
      [140, 300].forEach((y, i) => grow(206, y, 490, RC[1], seg(u, 1.0 + i * 0.3, 1.6 + i * 0.3), MUT, { dash: '5 5' }));
      sub(300, 400, '같은 Jaeger CR의 스토리지 설정을 둘이 함께 본다', fade(u, 1.8), { 'font-size': 14.5 }); return; }
    if (k === 1) { ring({ pop: (i) => pop(u, 0.2 + i * 0.2) });
      mono(RC[0], RC[1] + 6, 'cassandra', { 'font-size': 18, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      sub(RC[0], RC[1] + 30, '마스터 없는 링', fade(u, 1.6), { 'font-size': 14 }); return; }
    const seeds = (i) => i <= 2;
    if (k === 2) { ring({ hot: seeds });
      [0, 1, 2].forEach((i, j) => { const [x, y] = NP(i); grow(206, 140, x - 20, y, seg(u, 0.2 + j * 0.2, 0.7 + j * 0.2), MUT, { plain: true }); });
      mono(RC[0] + 210, 80, '시드 = 입구', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.5) });
      fly(130, 210, RC[0], RC[1], seg(u, 0.9, 1.6), 'trace_id 9f2a…e1', { mono: true, fill: INK });
      mono(RC[0], RC[1] + 6, 'Murmur3 → 토큰', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      ringDot(ang(0), ang(4) - 0.3, seg(u, 1.8, 2.6), WARN);
      if (u > 2.6) { const [x, y] = NP(4); el('circle', { cx: x, cy: y, r: 30, fill: 'none', stroke: WARN, 'stroke-width': 3 }); }
      sub(270, 398, '저장 노드는 시드가 아니라 토큰이 정한다 (위치는 예시)', fade(u, 2.2), { 'font-size': 14 }); return; }
    if (k === 3) { const rep = (i) => i === 4 || i === 5 || i === 0;
      ring({ hot: rep, hotCol: GOOD, hotFill: GOODBG });
      const [x4, y4] = NP(4); for (let j = 0; j < 4; j++) grow(206, 128 + j * 8, x4 - 24, y4 - 12 + j * 8, seg(u, 0.2 + j * 0.15, 0.7 + j * 0.15), MUT, { plain: true, sw: 1.5 });
      mono(300, 100, 'connections-per-host: 4', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.6) });
      sub(300, 122, '(기본 2)', fade(u, 0.8));
      [4, 5].forEach((i, j) => { const [x, y] = NP(i); check(x, y, 10, pop(u, 1.3 + j * 0.4)); });
      const [x0, y0] = NP(0); mono(x0 + 40, y0 + 30, '…', { 'font-size': 18, fill: MUT, opacity: fade(u, 1.6) });
      mono(RC[0], RC[1] - 4, 'RF=3', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
      mono(RC[0], RC[1] + 22, 'LOCAL_QUORUM = 2', { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      sub(270, 398, '복제본 3개 중 2개 ack면 성공 (기본 LOCAL_ONE)', fade(u, 1.9), { 'font-size': 14 }); return; }
    // k4
    ring({ hot: (i) => i === 4 || i === 1, hotCol: INK, hotFill: SOFT });
    for (let j = 0; j < 4; j++) { fly(215, 140, NP(4)[0] - 10, NP(4)[1], seg(u, 0.2 + j * 0.3, 0.9 + j * 0.3), 'A', { fill: ACC }); fly(215, 140, NP(1)[0] - 10, NP(1)[1], seg(u, 0.35 + j * 0.3, 1.05 + j * 0.3), 'B', { fill: WARN }); }
    const [x4, y4] = NP(4), [x1, y1] = NP(1);
    cells(x4 - 70, y4 + 40, ['A', 'A', 'A', 'A'], { w: 30, h: 26, gap: 4, fs: 13.5, style: () => ({ fill: ACCBG, stroke: ACC, op: fade(u, 1.5) }) });
    cells(x1 - 20, y1 + 36, ['B', 'B', 'B', 'B'], { w: 30, h: 26, gap: 4, fs: 13.5, style: () => ({ fill: WARNBG, stroke: WARN, op: fade(u, 1.6) }) });
    tx(RC[0], RC[1] + 6, '한 trace = 한 파티션', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 2.0) });
  }

  // ───────── 2. 스키마 ─────────
  // 파티션 하나: 머리줄(파티션 키) + 정렬된 행
  function partition(x, y, w, head, cols, rows, o) { o = o || {}; const rh = 34, op = o.op ?? 1;
    el('rect', { x, y, width: w, height: 40 + rh * rows.length + 8, rx: 10, fill: PANEL, stroke: o.col || INK, 'stroke-width': 2, opacity: op });
    el('rect', { x, y, width: w, height: 40, rx: 10, fill: o.col === WARN ? WARNBG : ACCBG, opacity: op });
    mono(x + 14, y + 26, head, { 'font-size': 14.5, 'font-weight': 800, fill: o.col || ACC, opacity: op });
    rows.forEach((r, i) => { const s = o.rowOp ? o.rowOp(i) : 1, yy = y + 40 + i * rh + 24;
      r.forEach((v, j) => mono(x + 14 + cols[j], yy, v, { 'font-size': 14, opacity: op * s, fill: j === 0 ? INK : MUT, 'font-weight': j === 0 ? 700 : 400 })); }); }
  function tablesBar(k, u) {
    const names = ['traces', 'service_names', 'operation_names_v2', 'tag_index'], upto = [0, 0, 1, 2, 3, 3][k];
    names.forEach((n, i) => { if (i > upto) return; const x = 120 + i * 210; pill(x, 30, n, i === upto ? ACC : MUT, i === upto && [0, 2, 3, 4].includes(k) ? pop(u, 0.1) : 1, { mono: true, fs: 13.5 }); }); }
  function s2(t, c) { const { k, u } = c;
    tablesBar(k, u);
    if (k <= 1) {
      const rows = [['1001', '3a…', 'POST /checkout', '612ms'], ['1002', '7c…', 'charge', '240ms'], ['1003', '0e…', 'SELECT cart', '18ms'], ['1004', 'b1…', 'publish', '9ms']];
      partition(80, 70, 560, '파티션  trace_id = 9f2a…e1', [0, 90, 170, 400], rows, { rowOp: (i) => (k === 0 ? fade(u, 0.4 + i * 0.3) : 1) });
      sub(360, 300, '열: span_id · span_hash · operation_name · duration … (값은 예시)', k === 0 ? fade(u, 1.6) : 1, { 'font-size': 14 });
      if (k === 0) { tx(820, 140, 'PRIMARY KEY', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
        mono(820, 168, '(trace_id,', { 'font-size': 14.5, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.9) }); mono(820, 190, 'span_id, span_hash)', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
        sub(820, 220, '한 번의 조회로 trace 전체', fade(u, 2.2), { 'font-size': 14 }); return; }
      for (let i = 0; i < 4; i++) clock(612, 128 + i * 34, 11, E(u, 0.3, 2.4) * 0.5, WARN, null);
      card(810, 200, 230, 110, { stroke: WARN, sw: 2.2, s: pop(u, 0.4) });
      mono(810, 186, 'default_time_to_live', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      mono(810, 214, '172800 s', { 'font-size': 20, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
      tx(810, 240, '= 2일 뒤 자동 만료', { 'font-size': 14, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      sub(480, 370, '지우는 대신 만료시킨다 (TRACE_TTL 기본값)', fade(u, 1.8), { 'font-size': 14.5 }); return; }
    if (k === 2) {
      ['checkout-api', 'payment-api', 'admin-api'].forEach((n, i) => { const s = pop(u, 0.3 + i * 0.4); card(220 + i * 260, 160, 220, 46, { text: n, fs: 15, mono: true, stroke: ACC, s }); });
      tx(480, 250, 'service_name 하나가 곧 파티션 하나', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
      card(480, 330, 360, 52, { text: 'UI 서비스 드롭다운 ▾', fs: 15, stroke: GRID, s: pop(u, 1.8) });
      return; }
    if (k === 3) {
      partition(120, 70, 520, '파티션  service_name = checkout-api', [0, 120], [['client', 'SELECT cart'], ['server', 'GET /cart'], ['server', 'POST /checkout']], { rowOp: (i) => fade(u, 0.4 + i * 0.35) });
      sub(380, 240, '행은 span_kind → operation_name 순으로 정렬 (값은 예시)', fade(u, 1.5), { 'font-size': 14 });
      card(800, 150, 200, 46, { text: 'checkout-api ▾', fs: 14.5, mono: true, stroke: GRID, s: pop(u, 1.6) });
      card(800, 210, 200, 46, { text: 'operation ▾', fs: 14.5, mono: true, stroke: ACC, s: pop(u, 1.9) });
      sub(800, 260, 'UI 2단 드롭다운 그대로', fade(u, 2.1), { 'font-size': 14 }); return; }
    if (k === 4) {
      partition(80, 70, 600, '파티션  (checkout-api, http.status_code, 500)', [0, 170, 330], [['10:42:07', '9f2a…e1', 'span 1001'], ['10:41:55', '4c10…77', 'span 2203'], ['10:40:12', 'e0b3…05', 'span 0815'], ['10:38:30', '71aa…3d', 'span 4410']], { rowOp: (i) => fade(u, 0.5 + i * 0.3), col: WARN });
      tx(790, 140, 'start_time', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.4) });
      tx(790, 164, '내림차순 정렬', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.5) });
      grow(770, 130, 770, 250, seg(u, 0.5, 1.6), WARN);
      sub(380, 300, '태그 → trace_id 방향의 역인덱스 (시각·id는 예시)', fade(u, 1.8), { 'font-size': 14 }); return; }
    // k5 파티션 수 = 태그 값의 수
    tx(80, 80, 'http.status_code 값마다 파티션 하나', { 'font-size': 15, 'font-weight': 700 });
    ['200', '404', '500'].forEach((v, i) => card(180 + i * 150, 130, 130, 40, { text: v, fs: 15, mono: true, stroke: WARN, s: pop(u, 0.2 + i * 0.2) }));
    tx(80, 210, 'user_id를 태그로 인덱싱하면 사용자마다 파티션 하나', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.9) });
    const n = Math.round(lerp(0, 90, E(u, 1.0, 2.4))); for (let i = 0; i < n; i++) el('rect', { x: 80 + (i % 30) * 26, y: 230 + Math.floor(i / 30) * 22, width: 20, height: 16, rx: 3, fill: BAD, opacity: 0.6 });
    ['service_name_index', 'service_operation_index', 'duration_index'].forEach((s, i) => pill(200 + i * 280, 370, s, INFO, pop(u, 1.8 + i * 0.2), { mono: true, fs: 13.5 }));
    sub(480, 404, '실제 스키마에 함께 있는 조회용 테이블', fade(u, 2.3), { 'font-size': 14 });
  }

  // ───────── 3. 쓰기 경로 ─────────
  const TARGETS = [['traces', 1], ['service_names', 1], ['operation_names_v2', 1], ['tag_index', 3], ['service_name_index', 1], ['service_operation_index', 1], ['duration_index', 1]];
  function spanCard(op) { card(130, 200, 200, 190, { stroke: INK, sw: 2.2, op });
    [['trace 9f2a…e1', 1], ['checkout-api', 1], ['POST /checkout', 1], ['http.status_code=500', 0], ['error=true', 0], ['region=kr', 0]].forEach(([s, b], i) =>
      mono(46, 130 + i * 28, s, { 'font-size': 13.5, 'font-weight': b ? 700 : 400, fill: b ? INK : WARN, opacity: op })); }
  function s3(t, c) { const { k, u } = c;
    if (k <= 3) {
      spanCard(1); sub(130, 318, 'span 하나 (태그 3개, 예시)', 1, { 'font-size': 14 });
      const lit = [1, 2, 3, 7][k];
      let cnt = 0; TARGETS.forEach(([n, m], i) => { const y = 60 + i * 46, on = i < lit, now = (k === 0 && i === 0) || (k === 1 && i === 1) || (k === 2 && i === 2) || (k === 3 && i >= 3);
        const s = now ? E(u, 0.3 + (k === 3 ? (i - 3) * 0.3 : 0), 0.9 + (k === 3 ? (i - 3) * 0.3 : 0)) : 1;
        if (on) cnt += m * (now ? (s > 0.95 ? 1 : 0) : 1);
        card(470, y, 230, 36, { text: n, fs: 14, mono: true, stroke: on ? ACC : GRID, color: on ? INK : OFF, fill: on && s > 0.5 ? ACCBG : PANEL });
        if (m > 1) mono(600, y + 5, '× ' + m, { 'font-size': 14, 'font-weight': 800, fill: WARN, opacity: on ? 1 : 0.3 });
        if (now) grow(232, 200, 352, y, s, ACC); });
      card(800, 120, 200, 90, { stroke: INK, sw: 2 });
      tx(800, 106, '쓰기 횟수', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', 'font-weight': 700 });
      mono(800, 142, String(cnt), { 'font-size': 30, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      if (k === 0) sub(800, 220, 'USING TTL 없음 · 테이블 기본 TTL 2일', fade(u, 1.2), { 'font-size': 14 });
      if (k === 1 || k === 2) { clock(760, 260, 22, 0.6, WARN, null); tx(792, 256, '12h 쓰기 캐시', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.0) });
        tx(792, 278, '같은 이름은 그동안 건너뜀', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.2) }); }
      if (k === 3) sub(800, 230, '태그가 늘수록 쓰기가 늘어난다', fade(u, 2.2), { 'font-size': 14, fill: BAD, 'font-weight': 700 });
      return; }
    // k4, k5 복제
    const reps = [[760, 90], [760, 210], [760, 330]];
    card(450, 210, 150, 54, { text: 'coordinator', fs: 15, mono: true, stroke: INK });
    card(150, 210, 140, 46, { text: 'collector', fs: 15, stroke: INK });
    grow(222, 210, 372, 210, 1, MUT);
    reps.forEach(([x, y], i) => { server(x, y, null, { s: 0.7, lamp: k === 5 && u > 1.2 + i * 0.4 && i < 2 ? GOOD : OFF }); mono(x + 60, y + 5, '복제본 ' + (i + 1), { 'font-size': 14, 'font-weight': 700 }); });
    if (k === 4) {
      mono(450, 100, 'RF = 3', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      mono(450, 330, 'LOCAL_QUORUM = ⌊3 / 2⌋ + 1 = 2', { 'font-size': 17, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
      [0, 1, 2].forEach((i) => { const s = pop(u, 1.4 + i * 0.2); card(600, 150 + i * 60, 60, 34, { text: i < 2 ? 'ack' : '…', fs: 14, mono: true, stroke: i < 2 ? GOOD : GRID, color: i < 2 ? GOOD : OFF, s }); });
      sub(450, 380, 'ALL보다 빠르고 ONE보다 안전하다', fade(u, 2.0), { 'font-size': 14.5 }); return; }
    reps.forEach(([x, y], i) => { dot([[526, 210], [x - 50, y]], seg(u, 0.2, 1.0), ACC, 7);
      if (i < 2) dot([[x - 50, y], [526, 210]], seg(u, 1.2 + i * 0.3, 1.8 + i * 0.3), GOOD, 7);
      el('rect', { x: x + 140, y: y - 20, width: 70 * E(u, 0.9, 1.4), height: 14, rx: 3, fill: INFO, opacity: 0.8 });
      el('rect', { x: x + 140, y: y + 2, width: 50 * E(u, 1.0, 1.5), height: 14, rx: 3, fill: WARN, opacity: 0.8 }); });
    mono(900, 48, 'commitlog', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, 'text-anchor': 'middle' });
    mono(900, 400, 'memtable', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, 'text-anchor': 'middle' });
    if (u > 2.1) { check(450, 150, 12, pop(u, 2.1)); tx(450, 120, '2 ack → 성공 응답', { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle' }); }
    sub(450, 290, '디스크(SSTable)로는 나중에 flush', fade(u, 2.3), { 'font-size': 14 });
  }

  // ───────── 4. 읽기 경로 ─────────
  const TIDX = ['10:42:07  9f2a…e1', '10:41:55  4c10…77', '10:40:12  e0b3…05', '10:38:30  71aa…3d', '10:35:02  23be…90', '10:31:47  c4d8…1f', '09:58:10  aa02…6b', '09:20:33  5f71…c2'];
  function s4(t, c) { const { k, u } = c;
    if (k >= 4) {
      const good = k === 4;
      const items = good ? [['trace_id로 조회', '파티션 하나 → 즉시'], ['tag_index에 있는 (서비스, 태그, 값)', '인덱스 파티션 하나'], ['서비스·operation·시간 범위', 'service_operation_index']]
        : [['WHERE duration > 500 (임의 열)', 'ALLOW FILTERING → 전체 훑기'], ['tag_key만 주고 tag_value 생략', '파티션 키 불완전 → 거절'], ['며칠치 넓은 범위', '후보 trace만큼 traces 조회가 퍼진다']];
      items.forEach(([a, b], i) => { const y = 90 + i * 100, s = pop(u, 0.2 + i * 0.4);
        card(480, y, 760, 74, { stroke: good ? GOOD : BAD, sw: 2, s });
        if (s > 0.5) (good ? check : cross)(140, y, 11, 1);
        mono(170, y - 4, a, { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.4) });
        tx(170, y + 22, b, { 'font-size': 14, fill: MUT, opacity: fade(u, 0.4 + i * 0.4) }); });
      if (!good) for (let i = 0; i < 6; i++) el('circle', { cx: 300 + i * 60, cy: 392, r: 9, fill: BAD, opacity: 0.3 + 0.5 * Math.abs(Math.sin(t * 3 + i)) });
      tx(good ? 480 : 700, 397, good ? '스키마가 곧 쿼리의 한계' : '모든 파티션을 훑는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      return; }
    // 질의 카드
    card(120, 112, 200, 136, { stroke: INK, sw: 2 });
    tx(120, 64, 'UI 검색', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', 'font-weight': 700 });
    ['checkout-api', 'http.status_code', '= 500', '최근 1시간'].forEach((s, i) => mono(36, 82 + i * 24, s, { 'font-size': 13.5, 'font-weight': 700 }));
    // tag_index 파티션
    const px = 300, py = 60;
    el('rect', { x: px, y: py, width: 300, height: 40 + TIDX.length * 30 + 8, rx: 10, fill: PANEL, stroke: WARN, 'stroke-width': 2 });
    mono(px + 12, py + 26, 'tag_index 파티션', { 'font-size': 14, 'font-weight': 800, fill: WARN });
    const inRange = (i) => i < 6;
    TIDX.forEach((s, i) => { const y = py + 40 + i * 30, hot = k >= 2 && inRange(i);
      if (hot) el('rect', { x: px + 6, y: y + 2, width: 288, height: 26, rx: 5, fill: WARNBG, opacity: k === 2 ? fade(u, 0.4 + i * 0.1) : 1 });
      mono(px + 14, y + 20, s, { 'font-size': 13.5, opacity: k === 0 ? fade(u, 0.3 + i * 0.08) : 1, fill: k >= 2 && !inRange(i) ? OFF : INK }); });
    if (k === 0) { grow(222, 100, 296, 100, seg(u, 0.2, 0.7), ACC); sub(450, 380, '본문(traces)이 아니라 인덱스부터 읽는다 (시각·id는 예시)', fade(u, 1.4), { 'font-size': 14 }); return; }
    if (k === 1) {
      [['service_name', true], ['tag_key', true], ['tag_value', true]].forEach(([n, ok], i) => { const s = pop(u, 0.2 + i * 0.3); card(760, 90 + i * 50, 200, 38, { text: n, fs: 14, mono: true, stroke: GOOD, s }); check(880, 90 + i * 50, 9, s); });
      mono(760, 260, '셋 다 → 파티션 찾음', { 'font-size': 14.5, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      card(760, 330, 260, 54, { text: 'tag_value 빠짐 → 거절', fs: 15, stroke: BAD, color: BAD, s: pop(u, 1.7) });
      sub(450, 404, '복합 파티션 키는 전부 줘야 한다', fade(u, 2.2), { 'font-size': 14 }); return; }
    if (k === 2) {
      el('path', { d: `M${px + 310},${py + 42} h12 v${6 * 30 - 4} h-12`, fill: 'none', stroke: WARN, 'stroke-width': 2.5, opacity: fade(u, 0.8) });
      mono(px + 336, py + 120, 'start_time > 1시간 전', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.0) });
      mono(px + 336, py + 146, 'LIMIT 20', { 'font-size': 17, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.4) });
      sub(450, 380, '클러스터링 키(start_time)는 범위 조건이 된다', fade(u, 1.9), { 'font-size': 14 }); return; }
    // k3 traces 파티션으로
    const nodes = [[800, 90, 'cass-4'], [800, 210, 'cass-1'], [800, 330, 'cass-2']];
    nodes.forEach(([x, y, n]) => { server(x, y, null, { s: 0.6 }); mono(x + 50, y + 5, n, { 'font-size': 14, 'font-weight': 700 }); });
    for (let i = 0; i < 3; i++) { const [x, y] = nodes[i]; fly(px + 300, py + 60 + i * 30, x - 50, y, seg(u, 0.2 + i * 0.3, 1.0 + i * 0.3), TIDX[i].slice(10), { mono: true, fill: INK });
      if (u > 1.4 + i * 0.3) cells(x - 30, y + 34, ['s', 's', 's', 's'], { w: 18, h: 18, gap: 3, fs: 13.5, style: () => ({ fill: ACCBG, stroke: ACC }) }); }
    sub(450, 400, 'trace_id 하나 = 파티션 하나 → span 전체가 한 번에', fade(u, 2.0), { 'font-size': 14 });
  }

  // ───────── 5. TTL 과 함정 ─────────
  function s5(t, c) { const { k, u } = c;
    if (k === 0) {
      tx(60, 50, '쓴 지 2일(172800초)이 지나면 만료 · SSTable은 96분 창으로 묶인다', { 'font-size': 15, 'font-weight': 700 });
      const x0 = 80, W = 800, X = (h) => x0 + (h / 48) * W, n = 30;
      el('line', { x1: x0, y1: 200, x2: x0 + W, y2: 200, stroke: MUT, 'stroke-width': 1.8 });
      [0, 12, 24, 36, 48].forEach((h) => mono(X(h), 222, h + 'h', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      const shown = Math.round(lerp(0, n, E(u, 0.2, 1.6)));
      for (let i = 0; i < shown; i++) el('rect', { x: x0 + i * (W / n) + 2, y: 150, width: W / n - 4, height: 40, rx: 3, fill: ACC, opacity: 0.25 + 0.6 * (i / n) });
      sub(480, 250, '창 = (2,880분 + 29) ÷ 30 → 96분 · 2일 = 30개 창 (create.sh 규칙)', fade(u, 1.0), { 'font-size': 14 });
      if (u > 1.8) { const d = E(u, 1.8, 2.6); el('rect', { x: x0 + 2, y: 150 + d * 60, width: W / n - 4, height: 40, rx: 3, fill: OFF, opacity: 1 - d }); tx(x0, 290, '가장 오래된 창은 통째로 버린다 (TWCS)', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD }); }
      el('line', { x1: X(12), y1: 320, x2: X(12), y2: 360, stroke: WARN, 'stroke-width': 2, opacity: fade(u, 2.0) });
      mono(X(12) + 10, 350, 'write-cache-ttl 12h = 이름 재기록 간격 (보존 아님)', { 'font-size': 14, fill: WARN, 'font-weight': 700, opacity: fade(u, 2.0) });
      return; }
    if (k === 1) {
      const A = R.axes(120, 70, 700, 260, { x: [0, 10], y: [0, 10], xl: '일', yl: '디스크 사용량' });
      R.line(A, [[0, 0], [2, 2], [4, 4], [6, 6], [8, 8], [10, 10]], E(u, 0.2, 1.8), BAD);
      R.line(A, [[0, 0], [2, 2], [3, 2], [4, 2], [6, 2], [8, 2], [10, 2]], E(u, 0.6, 2.2), GOOD);
      mono(A.X(7), A.Y(9), 'TTL 없음', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.6) });
      mono(A.X(10), A.Y(2) - 10, 'TTL 2일', { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end', opacity: fade(u, 2.0) });
      sub(480, 400, '눈금 없는 모양 그림 · TTL이 있으면 2일치에서 멈춘다', fade(u, 2.2), { 'font-size': 14 }); return; }
    if (k === 2) {
      [['http.status_code', 3, WARN], ['user_id', 120, BAD]].forEach(([n, m, col], r) => { const y0 = 80 + r * 120;
        mono(80, y0, n, { 'font-size': 16, 'font-weight': 800, fill: col });
        const shown = Math.round(lerp(0, m, E(u, 0.3 + r * 0.6, 1.3 + r * 0.6)));
        for (let i = 0; i < shown; i++) el('rect', { x: 80 + (i % 40) * (r ? 20 : 66), y: y0 + 14 + Math.floor(i / 40) * 18, width: r ? 15 : 60, height: 14, rx: 3, fill: col, opacity: 0.75 });
        if (!r) ['200', '404', '500'].forEach((v, i) => i < shown && mono(110 + i * 66, y0 + 26, v, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL, 'text-anchor': 'middle' })); });
      tx(80, 370, 'tag_index 파티션 수 = 태그 값의 가짓수 · 사용자 수만큼 늘어난다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      mono(80, 398, '--cassandra.index.tag-whitelist로 인덱싱할 태그만 고른다', { 'font-size': 14, fill: GOOD, opacity: fade(u, 2.3) });
      return; }
    if (k === 3) {
      [['버킷 없이', 1, BAD, 250], ['service_name_index (bucket 0~9)', 10, GOOD, 700]].forEach(([n, b, col, cx], r) => {
        lbl(cx, 60, n, 1, { fill: col });
        for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3, x = cx + Math.cos(a) * 110, y = 220 + Math.sin(a) * 110;
          const load = b === 1 ? (i === 2 ? 1 : 0) : (i < 4 ? 2 : 1) / 2, hot = load >= 1 && b === 1;
          el('circle', { cx: x, cy: y, r: 26, fill: hot ? BADBG : PANEL, stroke: hot ? BAD : INK, 'stroke-width': 2.5 });
          if (load > 0) el('circle', { cx: x, cy: y, r: 20 * Math.sqrt(load) * E(u, 0.3 + r * 0.6, 1.3 + r * 0.6), fill: col, opacity: 0.6 }); }
        mono(cx, 225, b === 1 ? '1 파티션' : '10 파티션', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' }); });
      sub(480, 395, 'bucket = span_hash % 10 · 한 서비스의 쓰기를 10갈래로 나눈다', fade(u, 1.8), { 'font-size': 14 });
      return; }
    // k4 duration_index 1시간 버킷
    tx(60, 50, 'duration_index는 (service, operation, 1시간 버킷)이 파티션', { 'font-size': 15, 'font-weight': 700 });
    [['1시간', 1, 90], ['3일', 72, 180]].forEach(([n, m, y], r) => { mono(80, y + 18, n, { 'font-size': 16, 'font-weight': 800 });
      const shown = Math.round(lerp(0, m, E(u, 0.3 + r * 0.5, 1.8 + r * 0.3)));
      for (let i = 0; i < shown; i++) el('rect', { x: 170 + (i % 24) * 30, y: y + Math.floor(i / 24) * 30, width: 24, height: 24, rx: 4, fill: r ? WARN : ACC, opacity: 0.8 });
      mono(900, y + 18, m + '개', { 'font-size': 16, 'font-weight': 800, opacity: shown === m ? 1 : 0 }); });
    tx(480, 360, '24 × 3 = 72개 파티션을 읽는다 · 조회 창을 좁히고 LIMIT을 건다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
  }

  const quiz = [
    { q: 'collector에 cass-0,1,2를 시드로 줬을 때, 어떤 span이 어느 노드에 저장될지는 무엇이 정하는가?',
      o: ['처음 접속한 시드 노드', 'trace_id를 해시한 토큰', 'collector가 고른 아무 노드'], a: 1,
      why: '시드는 링에 들어오는 입구일 뿐이다. 파티션 키 trace_id의 토큰이 담당 노드를 정하므로 같은 trace의 span은 한 파티션에 모인다.' },
    { q: 'Jaeger 스키마에서 span 본문의 보존 기간을 정하는 것은 무엇인가?',
      o: ['테이블의 default_time_to_live', 'INSERT 문의 USING TTL', 'span-store-write-cache-ttl'], a: 0,
      why: 'Jaeger는 USING TTL을 쓰지 않고 테이블 기본 TTL(TRACE_TTL, 기본 172800초)에 맡긴다. write-cache-ttl 12h는 이름 재기록 간격이다.' },
    { q: 'RF=3 keyspace에서 consistency를 LOCAL_QUORUM으로 두면 몇 개의 ack를 기다리는가?',
      o: ['1개', '3개', '2개'], a: 2,
      why: '과반은 ⌊3/2⌋+1 = 2다. 노드 하나가 죽어도 쓰기가 계속된다. Jaeger의 기본값은 LOCAL_ONE이다.' },
    { q: 'tag_index를 조회할 때 반드시 함께 줘야 하는 값은 무엇인가?',
      o: ['service_name, tag_key, tag_value 셋 다', 'tag_value 하나', 'trace_id'], a: 0,
      why: '셋이 묶여 파티션 키다. 하나라도 빠지면 파티션을 찾지 못해 쿼리가 거절된다.' },
    { q: 'duration_index로 3일치를 검색하면 몇 개의 시간 버킷 파티션을 읽는가?',
      o: ['3개', '24개', '72개'], a: 2,
      why: 'duration_index는 1시간 버킷이다. 24 × 3 = 72개 파티션을 읽어야 하므로 조회 창을 좁힌다.' },
  ];

  const summary = [
    'trace_id가 파티션 키라서 같은 trace의 span은 한 노드의 한 파티션에 모인다.',
    '조인이 없으니 서비스 목록, operation 목록, 태그 검색용 테이블을 쓰기 때 같이 채운다.',
    'RF=3에 LOCAL_QUORUM이면 2개 ack로 성공하고, 읽기는 인덱스에서 trace_id를 얻은 뒤 본문을 읽는다.',
    '보존은 테이블 TTL 2일이 맡고, 고유값 태그 인덱싱과 넓은 시간 검색은 피한다.',
  ];
  const review = [
    { q: 'user_id를 태그로 붙이고 나서 Cassandra 디스크가 본문보다 인덱스 쪽에서 빠르게 늘었다. 먼저 손댈 것은?',
      o: ['RF를 1로 낮춘다', 'tag-whitelist로 인덱싱할 태그를 고른다', 'consistency를 ALL로 올린다'], a: 1,
      why: 'tag_index는 (서비스, 태그, 값)마다 파티션을 만든다. 고유값 태그를 빼면 파티션 폭증이 멈춘다.' },
    { q: 'Jaeger UI에서 http.method=PATCH로 검색했더니 결과가 하나도 없다. 그 span들은 저장돼 있었다. 가장 그럴듯한 이유는?',
      o: ['그 태그가 인덱싱 대상이 아니라 tag_index에 row가 없다', 'traces 파티션이 TTL로 이미 지워졌다', 'LOCAL_QUORUM이라 읽기가 거절됐다'], a: 0,
      why: 'Cassandra 백엔드는 미리 만든 인덱스 테이블에 있는 조건만 찾을 수 있다. 본문이 있어도 인덱스 row가 없으면 검색되지 않는다.' },
    { q: 'TRACE_TTL=0으로 스키마를 만들어 TTL 없이 운영했고, 나중에 DELETE로 오래된 데이터를 지웠더니 읽기가 느려졌다. 원인은?',
      o: ['write-cache-ttl이 12h라서', 'trace_id 파티션이 너무 작아서', 'DELETE가 남긴 tombstone이 쌓였다'], a: 2,
      why: 'Cassandra의 삭제는 tombstone을 남긴다. 처음부터 테이블 TTL과 TWCS로 만료시키면 오래된 SSTable을 통째로 버릴 수 있다.' },
  ];

  R.page({ title: 'Cassandra 저장 구조', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
