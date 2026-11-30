/* I-1-2 Span 구조와 부모-자식 트리 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, card, mono, sub, lbl, pill, banner, grow, dot, person, dbIcon, cross, check, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  function typed(x, y, s, f, a) { const n = Math.round(s.length * clamp(f)); if (n > 0) mono(x, y, s.slice(0, n), a); }

  // 1. span 한 개의 해부 — 왼쪽은 데이터, 오른쪽은 그 데이터가 그리는 모양
  const FIELDS = [
    ['name', '"POST /checkout"', 0], ['trace_id', '5b8aa5a2..d69df2', 0], ['span_id', '051581bf3cb55c13', 0], ['parent_span_id', 'null', 0],
    ['start_time', '…14:02:01.000Z', 1], ['end_time', '…14:02:01.142Z', 1],
    ['attributes', '{ 5개 }', 2], ['status.code', 'STATUS_CODE_OK', 3], ['events', '[ 2개 ]', 4], ['kind', 'SPAN_KIND_SERVER', 5]];
  const BX0 = 470, BX1 = 910, bX = (ms) => BX0 + (ms / 142) * (BX1 - BX0), BY = 178;
  function s1(t, c) { const { k, u } = c;
    el('rect', { x: 20, y: 28, width: 392, height: 352, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    tx(36, 52, 'span 데이터', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    let row = 0; const order = [0, 0, 0, 0, 1, 1, 2, 3, 4, 5];
    FIELDS.forEach(([key, val, at], i) => { if (at > k) return; const y = 84 + i * 30, f = at === k ? seg(u, 0.2 + (i - order.indexOf(at)) * 0.3, 0.8 + (i - order.indexOf(at)) * 0.3) : 1, now = at === k;
      if (now && f > 0) el('rect', { x: 28, y: y - 19, width: 376, height: 26, rx: 5, fill: ACCBG });
      typed(38, y, key + ':', f * 2, { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      typed(200, y, val, f * 2 - 0.6, { 'font-size': 14, fill: key === 'parent_span_id' ? WARN : now ? ACC : INK, 'font-weight': 700 }); row++; });
    // 오른쪽: ID 세 개
    const idS = k === 0 ? (i) => pop(u, 0.5 + i * 0.4) : () => 1;
    pill(560, 62, 'trace 5b8a..9df2', ACC, idS(0), { mono: true, fs: 13.5 });
    pill(740, 62, 'span 0515..5c13', ACC, idS(1), { mono: true, fs: 13.5 });
    pill(870, 62, 'root', WARN, idS(2), { fs: 14 });
    if (k === 0) sub(690, 120, 'parent_span_id가 null이면 부모 없는 root span', fade(u, 2.0), { 'font-size': 14.5, fill: INK });
    if (k >= 1) { // 시간 막대
      mono(BX0, 112, 'POST /checkout', { 'font-size': 15, 'font-weight': 700 });
      const g = k === 1 ? E(u, 0.4, 1.8) : 1;
      el('rect', { x: BX0, y: BY - 14, width: (BX1 - BX0) * g, height: 28, rx: 5, fill: ACC });
      el('line', { x1: BX0, y1: BY + 26, x2: BX1, y2: BY + 26, stroke: MUT, 'stroke-width': 1.5 });
      mono(BX0, BY + 46, '.000', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); mono(BX1, BY + 46, '.142', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
      if (g >= 1) mono(BX1 - 10, BY + 5, '142ms', { 'font-size': 15, 'font-weight': 800, fill: PANEL, 'text-anchor': 'end' }); }
    if (k >= 2) { // 태그가 막대에 매달린다
      [['http.method=POST', 0, 0], ['http.route=/checkout', 1, 0], ['http.status_code=200', 0, 1], ['user.id=u123', 1, 1], ['order.amount=15000', 0, 2]].forEach(([s, cx, ry], i) => {
        const x = cx ? 800 : 580, y = 262 + ry * 38, sc = k === 2 ? pop(u, 0.3 + i * 0.25) : 1;
        pill(x, y, s, i >= 3 ? ACC : INK, sc, { mono: true, fs: 13.5, fill: i >= 3 ? ACCBG : PANEL }); });
      if (k === 2) sub(800, 338, '나중에 검색·필터할 축', fade(u, 1.8), { 'font-size': 14, fill: ACC, 'font-weight': 700 }); }
    if (k >= 3) { // 상태 램프
      const lamps = [['UNSET', MUT], ['OK', GOOD], ['ERROR', BAD]];
      lamps.forEach(([n, col], i) => { const x = 520 + i * 120, y = 382, on = n === 'OK';
        el('circle', { cx: x - 30, cy: y - 5, r: 9, fill: on ? col : PANEL, stroke: col, 'stroke-width': 2.2, opacity: k === 3 ? fade(u, 0.2 + i * 0.2) : 1 });
        mono(x - 14, y, n, { 'font-size': 14, fill: on ? col : MUT, 'font-weight': 700, opacity: k === 3 ? fade(u, 0.2 + i * 0.2) : 1 }); });
      if (k === 3) sub(840, 350, 'HTTP 200 이어도 ERROR 가능', fade(u, 1.5), { 'font-size': 14, fill: BAD, 'font-weight': 700 }); }
    if (k >= 4) { // 이벤트 핀
      [[5, 'cache.miss'], [90, 'stock.low_warn']].forEach(([ms, n], i) => { const x = bX(ms), f = k === 4 ? E(u, 0.3 + i * 0.6, 0.9 + i * 0.6) : 1; if (f <= 0) return;
        el('line', { x1: x, y1: BY - 14 - 26 * f, x2: x, y2: BY + 14, stroke: WARN, 'stroke-width': 3 }); el('circle', { cx: x, cy: BY - 14 - 26 * f, r: 6, fill: WARN });
        mono(x + 10, BY - 36, n + ' @' + ms + 'ms', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(f, 0.8, 0.2) }); }); }
    if (k === 5) { grow(414, BY, BX0 - 6, BY, E(u, 0.2, 0.9), ACC, { sw: 3 });
      pill(870, 112, 'kind = SERVER', ACC, pop(u, 0.8), { fs: 14 });
      sub(690, 236, '들어온 요청을 처리하는 span', fade(u, 1.4), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); } }

  // 2. parent_span_id 로 트리 만들기 — 왼쪽은 활성 span 스택, 오른쪽은 자라는 트리
  const NODES = [ // [이름, 깊이, 부모 번호, 등장 beat, 부모 이름 표기]
    ['root  POST /checkout', 0, -1, 1, 'parent = null'], ['s1  order.create', 1, 0, 2, 'parent = root'], ['s2  inventory.check', 1, 0, 3, 'parent = root'],
    ['s2a  db.query', 2, 2, 4, 'parent = s2'], ['s3  payment.charge', 1, 0, 5, 'parent = root']];
  const NX = (d) => 360 + d * 44, NY = (i) => 64 + i * 66, NW = 210;
  function stackOf(k, u) { // 이 시점의 활성 span 스택(아래부터)과 각 판의 크기
    const S = { 0: [], 1: ['root'], 2: ['root', 's1'], 3: ['root', 's2'], 4: ['root', 's2', 's2a'], 5: ['root', 's3'], 6: ['root'] }[k];
    return S; }
  const NAME = { root: 'POST /checkout', s1: 'order.create', s2: 'inventory.check', s2a: 'db.query', s3: 'payment.charge' };
  function s2(t, c) { const { k, u } = c;
    tx(40, 44, '활성 span (현재 context)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    pill(150, 78, 'tracer "checkout-api"', ACC, k === 0 ? pop(u, 0.3) : 1, { mono: true, fs: 13.5 });
    el('path', { d: 'M40,140 V372 H262 V140', fill: 'none', stroke: GRID, 'stroke-width': 2.5 });
    let S = stackOf(k, u); if (k === 2 && u >= 2.0) S = ['root'];
    S.forEach((id, i) => { const top = i === S.length - 1, isNew = top && k >= 1 && k <= 5;
      const drop = isNew ? E(u, 0.2, 0.9) : 1, y = lerp(150, 344 - i * 50, drop);
      card(151, y, 206, 40, { rx: 8, text: NAME[id], fs: 14.5, mono: true, stroke: top ? ACC : INK, fill: top ? ACCBG : PANEL, color: top ? ACC : INK }); });
    if (k === 0) sub(151, 260, '비어 있음', fade(u, 0.6), { 'font-size': 15 });
    // 빠져나가는 판 (with 블록이 닫힘)
    const leaving = { 2: ['s1', 1, 1.9], 4: ['s2a', 2, 2.0], 5: [] }[k];
    if (k === 2) { const f = E(u, 2.0, 2.6); if (f > 0) card(151 + 260 * f, 294, 206, 40, { rx: 8, text: NAME.s1, fs: 14.5, mono: true, stroke: MUT, op: 1 - f }); }
    if (k === 5) { ['s2a', 's2'].forEach((id, j) => { const f = E(u, 0, 0.3); if (f < 1) card(151 + 200 * f, 244 - j * 50 + 50, 206, 40, { rx: 8, text: NAME[id], fs: 14.5, mono: true, stroke: MUT, op: 1 - f }); }); }
    // 트리
    NODES.forEach(([n, d, p, at, ptxt], i) => { if (at > k) return; const now = at === k, x = NX(d), y = NY(i);
      if (p >= 0) { const px = NX(NODES[p][1]) + 18, py = NY(p) + 20, f = now ? E(u, 0.6, 1.3) : 1;
        if (f > 0) el('path', { d: `M${px},${py} V${lerp(py, y, f)}` + (f >= 1 ? ` H${x}` : ''), fill: 'none', stroke: now ? ACC : MUT, 'stroke-width': 2.2 }); }
      const sc = now ? pop(u, 1.1) : 1;
      card(x + NW / 2, y, NW, 40, { rx: 8, text: n, fs: 14, mono: true, stroke: d === 2 ? WARN : now ? ACC : INK, color: d === 2 ? WARN : INK, s: sc });
      mono(x + NW + 14, y + 5, ptxt, { 'font-size': 14, fill: p < 0 ? WARN : MUT, 'font-weight': 700, opacity: now ? fade(u, 1.4) : 1 }); });
    if (k === 4) sub(640, 388, 's2가 활성인 안쪽에서 열어 depth 2 손자가 된다', fade(u, 1.8), { 'font-size': 15, fill: WARN, 'font-weight': 700 });
    if (k === 5) sub(640, 388, '들여쓰기가 그대로 트리 깊이가 된다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 6) { banner(640, 382, 'root 1 · 자식 3 · 손자 1 = span 5개', pop(u, 0.3));
      sub(640, 414, '실행하면 끝나는 순서: order.create → db.query → inventory.check → payment.charge → root', fade(u, 1.2), { 'font-size': 13.5, fill: MUT }); } }

  // 3. SpanKind — 서비스 경계에서의 역할
  const KINDS = ['SERVER', 'INTERNAL', 'CLIENT', 'PRODUCER', 'CONSUMER'];
  function gear(cx, cy, r, col, rot) { const g = el('g', { transform: `translate(${cx} ${cy}) rotate(${rot || 0})` });
    for (let i = 0; i < 8; i++) el('rect', { x: -4, y: -r - 7, width: 8, height: 10, rx: 2, fill: col, transform: `rotate(${i * 45})` }, g);
    el('circle', { cx: 0, cy: 0, r, fill: PANEL, stroke: col, 'stroke-width': 3 }, g); el('circle', { cx: 0, cy: 0, r: r * 0.35, fill: col }, g); }
  function s3(t, c) { const { k, u } = c, lit = (n) => KINDS.indexOf(n) + 1 <= k;
    // 아래: SpanKind 칩 5개
    if (k < 6) KINDS.forEach((n, i) => { const on = k === i + 1; pill(136 + i * 172, 396, n, on ? ACC : lit(n) ? INK : MUT, k === 0 ? pop(u, 0.2 + i * 0.2) : 1, { mono: true, fs: 14, fill: on ? ACCBG : null }); });
    if (k === 0) { lbl(480, 200, 'from opentelemetry.trace import SpanKind', fade(u, 0.4), { class: 'mono', 'font-size': 16, fill: ACC });
      sub(480, 250, 'span을 만들 때마다 kind로 역할을 정할 수 있다', fade(u, 1.4), { 'font-size': 15, fill: INK }); return; }
    // 서비스 경계
    el('rect', { x: 140, y: 56, width: 370, height: 290, rx: 14, fill: SOFT, stroke: INK, 'stroke-width': 2.5 });
    tx(156, 80, 'checkout-api', { 'font-size': 15, 'font-weight': 800 });
    person(60, 200, '사용자', {});
    const on = (n) => (k === KINDS.indexOf(n) + 1 ? ACC : INK);
    // SERVER
    if (lit('SERVER')) { const f = k === 1 ? E(u, 0.2, 0.9) : 1; grow(90, 200, lerp(90, 160, f), 200, f, on('SERVER'), { sw: 3 });
      card(280, 128, 210, 40, { rx: 8, text: 'POST /checkout', mono: true, fs: 14, stroke: on('SERVER'), fill: k === 1 ? ACCBG : PANEL, s: k === 1 ? pop(u, 0.6) : 1 });
      mono(280, 162, 'SERVER · root', { 'font-size': 13.5, 'text-anchor': 'middle', fill: on('SERVER'), 'font-weight': 700 });
      if (k === 1) pill(280, 300, 'RED 메트릭 집계 대상', ACC, pop(u, 1.4), { fs: 14 }); }
    if (lit('INTERNAL')) { gear(210, 246, 16, on('INTERNAL'), t * 60);
      mono(244, 242, 'validate_request', { 'font-size': 14, fill: INK, 'font-weight': 700 }); mono(244, 264, 'INTERNAL · 기본값', { 'font-size': 13.5, fill: on('INTERNAL'), 'font-weight': 700 });
      if (k === 2) sub(330, 318, '네트워크를 넘지 않는 단계', fade(u, 1.2), { 'font-size': 14, fill: MUT }); }
    if (lit('CLIENT')) { const f = k === 3 ? E(u, 0.2, 1.0) : 1; grow(510, 118, lerp(510, 640, f), 118, f, on('CLIENT'), { sw: 3 });
      dbIcon(712, 118, 'PostgreSQL', { s: k === 3 ? pop(u, 0.6) : 1, stroke: on('CLIENT') });
      mono(575, 104, 'CLIENT', { 'font-size': 14, 'text-anchor': 'middle', fill: on('CLIENT'), 'font-weight': 700 });
      if (k === 3) pill(712, 222, 'db.system = postgresql', ACC, pop(u, 1.3), { mono: true, fs: 13.5 }); }
    if (lit('PRODUCER')) { const f = k === 4 ? E(u, 0.2, 0.9) : 1; grow(510, 290, lerp(510, 590, f), 290, f, on('PRODUCER'), { sw: 3 });
      mono(550, 276, 'PRODUCER', { 'font-size': 14, 'text-anchor': 'middle', fill: on('PRODUCER'), 'font-weight': 700 });
      tx(596, 258, '큐 order.created', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
      const msg = k === 4 ? (u > 1.0 ? 1 : 0) : k >= 5 ? (k === 5 && u > 1.4 ? 0 : 1) : 0;
      cells(596, 270, ['', '', ''], { w: 44, h: 40, style: (i) => (i === 2 && msg ? { fill: ACCBG, stroke: ACC } : {}) });
      if (k === 4 && u <= 1.0) dot([[510, 290], [700, 290]], seg(u, 0.3, 1.0), ACC, 8);
      if (k === 4) sub(660, 340, '응답을 기다리지 않는다', fade(u, 1.4), { 'font-size': 14, fill: MUT }); }
    if (lit('CONSUMER')) { const f = k === 5 ? E(u, 0.3, 1.0) : 1;
      card(870, 290, 140, 52, { rx: 10, text: '다른 프로세스', fs: 14, stroke: on('CONSUMER'), s: k === 5 ? pop(u, 0.2) : 1 });
      grow(740, 290, lerp(740, 798, f), 290, f, on('CONSUMER'), { sw: 3 });
      mono(870, 336, 'CONSUMER', { 'font-size': 14, 'text-anchor': 'middle', fill: on('CONSUMER'), 'font-weight': 700 });
      if (k === 5) { dot([[700, 290], [800, 290]], seg(u, 1.0, 1.6), ACC, 8); sub(720, 36, 'PRODUCER와 짝을 이뤄 비동기 경계를 잇는다', fade(u, 1.8), { 'font-size': 14, fill: INK, 'font-weight': 700 }); } }
    if (k === 6) { // 백엔드가 kind 로 나누는 두 갈래
      card(250, 392, 290, 40, { rx: 10, text: 'SERVER span → RED 메트릭', fs: 14.5, stroke: GOOD, color: GOOD, s: pop(u, 0.3) });
      card(690, 392, 340, 40, { rx: 10, text: 'CLIENT span → 의존성 간선', fs: 14.5, stroke: INFO, color: INFO, s: pop(u, 0.8) });
      if (u > 1.2) el('rect', { x: 166, y: 104, width: 228, height: 66, rx: 8, fill: 'none', stroke: GOOD, 'stroke-width': 3, opacity: fade(u, 1.2) });
      if (u > 1.5) el('line', { x1: 510, y1: 118, x2: 650, y2: 118, stroke: INFO, 'stroke-width': 5, opacity: fade(u, 1.5) }); } }

  // 4. 트리 + 시간축 — Jaeger trace 화면
  // 막대 시작 위치는 그림용(길이만 페이지 값)
  const TROWS = [ // [이름, 깊이, 시작, 길이, kind, attrs, 기호]
    ['POST /checkout', 0, 0, 142, 'SERVER', 'user.id=u123 · status 200', '●'], ['order.create', 1, 5, 10, 'INTERNAL', 'order.id=o9 · items 2', '├─'],
    ['inventory.check', 1, 20, 45, 'INTERNAL', 'item.count 2', '├─'], ['db.query', 2, 25, 38, 'CLIENT', 'db.system=postgresql · rows 2', '│ └─'],
    ['payment.charge', 1, 70, 10, 'CLIENT', 'amount 15000 · card 4242', '└─']];
  const TX0 = 470, TX1 = 920, tX = (ms) => TX0 + (ms / 142) * (TX1 - TX0), TY = (i) => 54 + i * 58;
  function s4(t, c) { const { k, u } = c;
    el('line', { x1: TX0, y1: 340, x2: TX1, y2: 340, stroke: MUT, 'stroke-width': 1.6 });
    [0, 50, 100, 142].forEach((v) => { el('line', { x1: tX(v), y1: 340, x2: tX(v), y2: 346, stroke: MUT }); mono(tX(v), 362, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    TROWS.forEach(([n, d, st, dur, kind, attrs, sym], i) => { if (i > k) return; const now = i === k && k <= 4, y = TY(i), hot = i === 3;
      const g = now ? E(u, 0.3, 1.3) : 1;
      mono(24 + d * 22, y + 5, sym, { 'font-size': 14, fill: MUT }); mono(24 + d * 22 + (d ? 34 + (d - 1) * 20 : 18), y + 5, n, { 'font-size': 14.5, 'font-weight': 700, fill: hot ? BAD : INK });
      typed(24 + d * 22 + (d ? 34 + (d - 1) * 20 : 18), y + 25, attrs, now ? seg(u, 0.8, 1.8) : 1, { 'font-size': 13.5, fill: MUT });
      mono(400, y + 5, kind, { 'font-size': 13.5, 'text-anchor': 'middle', fill: kind === 'SERVER' ? GOOD : kind === 'CLIENT' ? INFO : MUT, 'font-weight': 700, opacity: now ? fade(u, 0.6) : 1 });
      el('rect', { x: tX(st), y: y - 10, width: Math.max(3, (tX(st + dur) - tX(st)) * g), height: 20, rx: 4, fill: i === 0 ? INK : hot ? BAD : ACC, opacity: i === 0 ? 0.85 : 1 });
      if (g >= 1) mono(i === 0 ? tX(st + dur) - 8 : tX(st + dur) + 8, y + 5, dur + 'ms', { 'font-size': 14, 'font-weight': 700, fill: i === 0 ? PANEL : hot ? BAD : INK, 'text-anchor': i === 0 ? 'end' : 'start' }); });
    if (k === 2) sub(695, 392, '형제인데 막대가 길다, 안에 무언가 더 있다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k >= 3) { const x = tX(30), y = TY(3), f = k === 3 ? E(u, 1.4, 2.0) : 1; // cache.miss 이벤트
      if (f > 0) { el('line', { x1: x, y1: y - 10, x2: x, y2: y - 10 - 18 * f, stroke: WARN, 'stroke-width': 3 }); el('circle', { cx: x, cy: y - 10 - 18 * f, r: 5, fill: WARN }); } }
    if (k === 3) sub(695, 392, '45ms 중 38ms가 이 쿼리, events에 cache.miss @t+5ms', fade(u, 1.8), { 'font-size': 15, fill: BAD, 'font-weight': 700 });
    if (k === 4) sub(695, 392, '└─ 로 형제가 끝났음을 보인다', fade(u, 1.6), { 'font-size': 15, fill: INK });
    if (k === 5) { grow(TX0, 392, TX1, 392, E(u, 0.2, 1.0), ACC, { sw: 2.5 }); tx(695, 384, '가로 = 시간 (start_time + duration)', { 'text-anchor': 'middle', 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.8) });
      grow(10, 44, 10, 300, E(u, 1.0, 1.8), WARN, { sw: 2.5 }); tx(200, 392, '세로 들여쓰기 = parent-child', { 'text-anchor': 'middle', 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.6) }); } }

  const quiz = [
    { q: 'span의 duration은 어떤 값에서 나오는가?',
      o: ['events에 남긴 시각 가운데 마지막 값', 'attributes의 http.status_code', 'start_time과 end_time의 차이'], a: 2,
      why: 'end_time 01.142Z에서 start_time 01.000Z를 빼면 142ms다. Gantt 막대의 위치와 길이도 이 두 값으로 정해진다.' },
    { q: 'tree.py에서 db.query span의 부모가 root가 아니라 inventory.check인 이유는 무엇인가?',
      o: ['inventory.check의 with 블록 안에서 열려 그때 활성 span이 inventory.check였기 때문', '이름이 db로 시작해서', 'kind를 CLIENT로 줘서'], a: 0,
      why: 'start_as_current_span은 여는 순간 활성인 span을 부모로 삼는다. 그래서 들여쓰기가 트리 깊이가 되고 db.query는 depth 2 손자가 된다.' },
    { q: 'kind를 지정하지 않고 span을 열면 어떤 kind가 붙는가?',
      o: ['SERVER', 'INTERNAL', 'CLIENT'], a: 1,
      why: '기본값은 INTERNAL이다. opentelemetry-sdk 1.45.2에서 kind 없이 만든 span도 SpanKind.INTERNAL로 나온다.' },
    { q: 'inventory.check 막대는 45ms이고 그 아래 db.query가 38ms다. 이 화면에서 읽을 수 있는 것은 무엇인가?',
      o: ['inventory.check와 db.query는 서로 다른 trace다', 'payment.charge가 가장 오래 걸렸다', 'inventory.check 시간의 대부분을 자식 db.query가 썼다'], a: 2,
      why: '한 칸 더 들여쓰인 손자 db.query가 45ms 중 38ms를 차지한다. events의 cache.miss가 느린 까닭의 단서가 된다.' },
  ];

  const summary = [
    'span은 이름, trace_id, span_id, parent_span_id, 시작·끝 시각을 가진 작업 한 단위다.',
    'attributes는 검색할 태그, status는 성공 여부, events는 span 안에서 생긴 사건과 그 시각이다.',
    'with 블록 안에서 연 span은 그때 활성인 span을 부모로 삼아 들여쓰기가 트리 깊이가 된다.',
    'kind를 빼면 INTERNAL이고, 백엔드는 SERVER로 요청 지표를, CLIENT로 의존성 간선을 만든다.',
  ];
  const review = [
    { q: 'HTTP 200으로 응답했지만 재고가 없어 주문은 실패했다. 이 요청을 실패로 세려면 무엇을 해야 하나?',
      o: ['http.status_code 속성을 500으로 바꾼다', 'span status를 ERROR로 기록한다', 'events에 cache.miss를 넣는다'], a: 1,
      why: 'status는 비즈니스 성공 여부를 HTTP 코드와 따로 적는 칸이다. 200이어도 ERROR로 찍을 수 있다.' },
    { q: 'Kafka로 주문 이벤트를 보내는 span을 CLIENT로 찍었더니 응답을 기다리는 호출처럼 보인다. 알맞은 kind는?',
      o: ['PRODUCER', 'SERVER', 'INTERNAL'], a: 0,
      why: '큐에 넣고 응답을 기다리지 않는 지점은 PRODUCER다. 꺼내 처리하는 CONSUMER와 짝을 이뤄 비동기 경계를 잇는다.' },
    { q: 'Jaeger에서 db.query가 inventory.check 아래가 아니라 root 바로 아래에 붙어 있다. 코드에서 먼저 볼 곳은?',
      o: ['db.query span의 이름', 'root span의 attributes', 'db.query를 여는 with 문이 inventory.check 블록 밖에 있는지'], a: 2,
      why: '부모는 span을 여는 순간의 활성 span이다. inventory.check 블록을 벗어난 뒤에 열면 root가 부모가 된다.' },
  ];

  R.page({ title: 'span 해부와 트리', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
