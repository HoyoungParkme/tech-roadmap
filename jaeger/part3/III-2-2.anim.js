/* III-2-2 Elasticsearch · Badger 스토리지 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 사실 출처: Jaeger ES 읽기 코드(날짜 인덱스 목록·process.serviceName·nested tags·traceID 집계·jaeger-span-read 별칭),
 *   v1 플래그 기본값(num-shards 5, num-replicas 1, badger.ephemeral true, badger.span-store-ttl 72h), Badger 키 구조(0x80 + trace_id + startTime + span_id, 색인 0x81~0x84)
 * ES 노드 3대·샤드 배치·문서 값·태그 예시는 그림용 예시다
 */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, server, dbIcon, cross, check, lock, clock, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const stream = (route, n, t, sp, col, r) => { for (let i = 0; i < n; i++) dot(route, (t * sp + i / n) % 1, col, r); };

  // ───────── 1. ES 백엔드 ─────────
  const NODES = [480, 640, 800];
  const PLACE = [['P0', 'P3', 'R1', 'R4'], ['P1', 'P4', 'R2'], ['P2', 'R0', 'R3']];
  function cluster(o) { o = o || {};
    NODES.forEach((x, i) => { const s = o.pop ? o.pop(i) : 1;
      card(x, 240, 140, 230, { stroke: INK, sw: 2, s, fill: PANEL });
      mono(x, 146, 'es-node-' + (i + 1), { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: s > 0.5 ? 1 : 0 }); }); }
  function s1(t, c) { const { k, u } = c;
    if (k >= 5) return s1x(t, c);
    card(130, 150, 150, 50, { text: 'collector', fs: 15, stroke: INK });
    card(130, 300, 150, 50, { text: 'query', fs: 15, stroke: INK });
    if (k === 0) { card(640, 240, 420, 230, { stroke: GRID, dash: '8 8', text: 'storage.type = ?', fs: 17, color: MUT, s: pop(u, 0.4) });
      [150, 300].forEach((y, i) => grow(206, y, 426, 240, seg(u, 0.9 + i * 0.3, 1.5 + i * 0.3), MUT, { dash: '5 5' })); return; }
    [150, 300].forEach((y) => grow(206, y, 406, 240, 1, MUT, { plain: true }));
    if (k === 1) { cluster({ pop: (i) => pop(u, 0.2 + i * 0.3) }); mono(640, 400, 'elasticsearch (노드 3대는 예시)', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.4) }); return; }
    cluster();
    if (k === 2) {
      pill(640, 50, 'jaeger-span-2026-08-11', ACC, pop(u, 0.3), { mono: true, fs: 15 });
      mono(640, 96, 'prefix를 주면 → prod-jaeger-span-2026-08-11', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      sub(640, 400, '날짜마다 새 인덱스 (rollover-frequency 기본 day)', fade(u, 1.8), { 'font-size': 14 }); return; }
    // 샤드 배치
    const shardOp = (i, j) => (k === 3 ? fade(u, 0.2 + (i * 4 + j) * 0.12) : 1);
    PLACE.forEach((list, i) => list.forEach((s, j) => { const x = NODES[i] - 46 + (j % 2) * 52, y = 170 + Math.floor(j / 2) * 52, p = s[0] === 'P';
      card(x + 20, y + 20, 44, 40, { text: s, fs: 14, mono: true, stroke: p ? ACC : INFO, fill: p ? ACCBG : INFOBG, color: p ? ACC : INFO, op: shardOp(i, j) }); }));
    if (k === 3) { mono(640, 60, 'num-shards 5 × (1 + num-replicas 1) = 10', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      sub(640, 400, '복제본은 자기 주 샤드와 다른 노드에 놓인다', fade(u, 1.8), { 'font-size': 14 }); return; }
    if (k === 4) { lock(306, 196, true, GOOD, pop(u, 0.3)); mono(306, 236, 'TLS', { 'font-size': 14, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      card(130, 60, 220, 70, { stroke: WARN, sw: 2, s: pop(u, 0.9) });
      mono(30, 52, 'ES_USERNAME  ●●●●', { 'font-size': 13.5, opacity: fade(u, 1.0) }); mono(30, 76, 'ES_PASSWORD  ●●●●', { 'font-size': 13.5, opacity: fade(u, 1.1) });
      mono(130, 116, 'secretName', { 'font-size': 14, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      sub(640, 400, 'operator가 Secret 값을 환경 변수로 넣는다', fade(u, 1.8), { 'font-size': 14 }); return; }
  }
  function s1x(t, c) { const { k, u } = c;
    if (k === 5) {
      card(225, 210, 390, 190, { stroke: INK, sw: 2, s: pop(u, 0.1) });
      ['{ "traceID": "9f2a…e1",', '  "operationName": "POST /checkout",', '  "process": { "serviceName":', '              "checkout-api" },', '  "tags": [ { "key": "http.status_code",', '            "value": "500" } ] }'].forEach((s, i) => mono(46, 140 + i * 26, s, { 'font-size': 13.5, opacity: fade(u, 0.3 + i * 0.1) }));
      grow(424, 210, 500, 210, seg(u, 1.0, 1.5), ACC);
      [['checkout-api', 'd1 d2 d7'], ['POST /checkout', 'd1 d7'], ['http.status_code', 'd1 d4 d7'], ['500', 'd1 d9']].forEach(([a, b], i) => { const y = 110 + i * 54, s = pop(u, 1.3 + i * 0.25);
        card(620, y, 210, 42, { text: a, fs: 14, mono: true, stroke: ACC, s }); mono(740, y + 5, '→ ' + b, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4 + i * 0.25) }); });
      sub(680, 360, '역색인: 낱말 → 문서 목록 (문서 번호는 예시)', fade(u, 2.2), { 'font-size': 14 });
      return; }
    // k6 대가
    [['CPU', '색인할 때마다 분석·역색인 갱신'], ['RAM', '힙·필드 데이터·캐시'], ['디스크', '원본 + 역색인 + 복제본']].forEach(([a, b], i) => { const y = 110 + i * 90, w = lerp(0, 520, E(u, 0.2 + i * 0.4, 1.0 + i * 0.4));
      mono(150, y + 6, a, { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'end' });
      el('rect', { x: 170, y: y - 18, width: w, height: 36, rx: 6, fill: WARN, opacity: 0.75 });
      tx(180, y + 6, b, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8 + i * 0.4) }); });
    tx(480, 390, '전수 인덱싱은 곧 인덱스 폭발 · 샘플링으로 양부터 줄인다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
  }

  // ───────── 2. 날짜별 인덱스와 검색 ─────────
  const DAYS = ['08-05', '08-06', '08-07', '08-08', '08-09', '08-10', '08-11'];
  function strip(o) { o = o || {};
    DAYS.forEach((d, i) => { const x = 70 + i * 122, sel = o.sel && o.sel(i), gone = o.gone && o.gone(i);
      card(x + 55, 70, 110, 52, { stroke: sel ? ACC : i === 6 ? GOOD : GRID, fill: sel ? ACCBG : PANEL, sw: sel || i === 6 ? 2.5 : 1.5, op: gone ? o.goneOp : 1 });
      mono(x + 55, 64, 'jaeger-span', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: gone ? o.goneOp : 1 });
      mono(x + 55, 84, '2026-' + d, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: gone ? o.goneOp : 1 }); }); }
  function doc(x, y, svc, op, hot, o) { o = o || {};
    card(x, y, 240, 54, { stroke: hot ? ACC : GRID, fill: hot ? ACCBG : PANEL, op: o.op ?? 1 });
    mono(x - 108, y - 4, svc, { 'font-size': 13.5, 'font-weight': 700, opacity: o.op ?? 1, fill: hot ? INK : OFF });
    mono(x - 108, y + 16, op, { 'font-size': 13.5, opacity: o.op ?? 1, fill: hot ? MUT : OFF }); }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { strip({ sel: (i) => i >= 5 && u > 1.0 });
      el('path', { d: 'M681,104 v14 h244 v-14', fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 1.0) });
      mono(803, 146, '검색 기간에 걸친 인덱스만', { 'font-size': 14, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      mono(480, 230, 'GET jaeger-span-2026-08-10,jaeger-span-2026-08-11/_search', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      sub(480, 270, 'Jaeger query가 날짜 이름을 골라 나열한다 (와일드카드 아님)', fade(u, 2.0), { 'font-size': 14 });
      sub(480, 330, 'rollover 별칭을 쓰면 대신 jaeger-span-read 하나를 읽는다', fade(u, 2.3), { 'font-size': 14 }); return; }
    if (k === 1) {
      const docs = [['checkout-api', 'POST /checkout', true], ['payment-api', 'charge', false], ['checkout-api', 'GET /cart', false], ['checkout-api', 'POST /checkout', true], ['admin-api', 'GET /admin', false], ['checkout-api', 'POST /checkout', true]];
      docs.forEach(([s, o, h], i) => { const x = 200 + (i % 3) * 280, y = 120 + Math.floor(i / 3) * 90, keep = h || u < 1.0; doc(x, y, s, o, h && u > 1.0, { op: keep ? 1 : 1 - E(u, 1.0, 1.6) * 0.75 }); });
      mono(480, 330, 'must: process.serviceName = checkout-api', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      mono(480, 356, '      operationName = POST /checkout', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
      sub(480, 400, '문서 예시 6개 중 3개만 남는다', fade(u, 1.8), { 'font-size': 14 }); return; }
    if (k === 2 || k === 3) {
      const nestedBox = (x, title) => { card(x, 200, 380, 220, { stroke: INK, sw: 2 }); mono(x - 176, 108, title, { 'font-size': 14, 'font-weight': 800 }); };
      if (k === 2) {
        nestedBox(260, 'span 문서 (예시)');
        mono(100, 140, 'tags: [', { 'font-size': 14.5, 'font-weight': 700 });
        [['http.status_code', '200'], ['retry.status', '500']].forEach(([a, b], i) => { const s = pop(u, 0.4 + i * 0.5); card(270, 190 + i * 70, 300, 56, { stroke: INFO, fill: INFOBG, s });
          mono(130, 186 + i * 70, 'key:   ' + a, { 'font-size': 14, opacity: fade(u, 0.5 + i * 0.5) }); mono(130, 206 + i * 70, 'value: ' + b, { 'font-size': 14, opacity: fade(u, 0.5 + i * 0.5) }); });
        tx(700, 170, 'tags는 key/value 쌍의 배열', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.4) });
        tx(700, 200, '쌍마다 숨은 하위 문서(nested)로 색인된다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6) });
        mono(700, 250, '"nested": { "path": "tags" }', { 'font-size': 14.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.9) });
        return; }
      // k3: 짝 맞추기
      tx(480, 50, '찾는 것: key = http.status_code이고 value = 500', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' });
      [['nested로 찾으면', true], ['평범한 object로 펼치면', false]].forEach(([n, nested], i) => { const x = 250 + i * 460;
        lbl(x, 96, n, fade(u, 0.2 + i * 0.6), { fill: nested ? GOOD : BAD });
        if (nested) { [['http.status_code', '200'], ['retry.status', '500']].forEach(([a, b], j) => { card(x, 150 + j * 64, 300, 50, { stroke: INFO, fill: INFOBG, op: fade(u, 0.3) });
            mono(x - 136, 155 + j * 64, a + ' = ' + b, { 'font-size': 14, opacity: fade(u, 0.3) }); });
          if (u > 1.1) cross(x, 290, 11, pop(u, 1.1)); tx(x, 330, '한 쌍 안에서 둘 다 맞는 게 없다 → 안 나옴', { 'font-size': 14, 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.3) }); }
        else { card(x, 182, 340, 114, { stroke: GRID, op: fade(u, 0.8) });
          mono(x - 156, 164, 'tags.key:   [http.status_code,', { 'font-size': 13.5, opacity: fade(u, 0.9) }); mono(x - 156, 184, '             retry.status]', { 'font-size': 13.5, opacity: fade(u, 0.9) });
          mono(x - 156, 208, 'tags.value: [200, 500]', { 'font-size': 13.5, opacity: fade(u, 1.0) });
          if (u > 1.7) check(x, 290, 11, pop(u, 1.7)); tx(x, 330, '짝이 풀려 잘못 걸린다', { 'font-size': 14, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700, opacity: fade(u, 1.9) }); } });
      sub(480, 390, '태그 값은 예시 · Jaeger는 기본으로 tags를 nested로 저장한다', fade(u, 2.2), { 'font-size': 14 });
      return; }
    if (k === 4) {
      tx(60, 60, 'jaeger-span-2026-08-11 하루', { 'font-size': 15, 'font-weight': 700 });
      const x0 = 80, W = 800, X = (h) => x0 + (h / 24) * W, now = 15;
      el('rect', { x: x0, y: 150, width: W, height: 60, rx: 6, fill: SOFT });
      const a = lerp(now, now - 2, E(u, 0.3, 1.4));
      el('rect', { x: X(a), y: 150, width: X(now) - X(a), height: 60, rx: 6, fill: ACC, opacity: 0.6 });
      [0, 6, 12, 18, 24].forEach((h) => mono(X(h), 234, h + ':00', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      el('line', { x1: X(now), y1: 130, x2: X(now), y2: 220, stroke: INK, 'stroke-width': 2.5 }); mono(X(now), 122, 'now', { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle' });
      mono(X(now - 1), 190, 'now-2h', { 'font-size': 14, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      mono(480, 300, 'range: startTimeMillis gte now-2h, lte now', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      sub(480, 340, '기간이 좁을수록 읽을 인덱스와 샤드가 준다 (시각은 예시)', fade(u, 1.9), { 'font-size': 14 }); return; }
    if (k === 5) {
      const rows = ['10:42:07', '10:41:55', '10:40:12', '10:38:30', '10:35:02', '10:31:47'];
      rows.forEach((r, i) => { const y = 80 + i * 44, s = pop(u, 0.2 + i * 0.15); card(330, y, 360, 36, { stroke: i < 5 ? ACC : GRID, s });
        mono(170, y + 5, (i < 5 ? '#' + (i + 1) : '…') + '  ' + r + '  checkout-api', { 'font-size': 13.5, opacity: s > 0.5 ? 1 : 0 }); });
      grow(560, 70, 560, 330, seg(u, 0.4, 1.4), ACC); mono(580, 200, 'startTimeMillis desc', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.0) });
      mono(580, 226, 'size: 50', { 'font-size': 17, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.3) });
      tx(480, 380, '실제 Jaeger: traceID 집계로 후보를 고른 뒤 traceID로 span을 다시 읽는다', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.9) });
      return; }
    // k6 쓰기·조회·삭제
    strip({ sel: (i) => i >= 5, gone: (i) => i === 0, goneOp: 1 - E(u, 1.6, 2.4) });
    stream([[868, 200], [868, 100]], 4, t, 0.8, GOOD, 5);
    mono(868, 230, '쓰기 = 오늘 1개', { 'font-size': 14.5, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
    mono(745, 160, '조회 = 기간의 인덱스들', { 'font-size': 14.5, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
    if (u > 1.6) cross(125, 70, 14, pop(u, 1.6));
    mono(125, 160, '삭제 = 인덱스 drop', { 'font-size': 14.5, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
    sub(480, 300, '인덱스 하나에 샤드 10개 · 7일이면 70개, 30일이면 300개', fade(u, 2.1), { 'font-size': 14.5 });
  }

  // ───────── 3. ILM 과 rollover 별칭 ─────────
  const LANES = [['hot', 0, 2, ACC], ['warm', 2, 7, INFO], ['delete', 7, 9, BAD]];
  const LX = (d) => 80 + (d / 9) * 800;
  function lanes(op) {
    LANES.forEach(([n, a, b, col]) => { el('rect', { x: LX(a), y: 100, width: LX(b) - LX(a) - 4, height: 200, rx: 10, fill: col, opacity: 0.08 * op });
      lbl((LX(a) + LX(b)) / 2, 90, n, op, { fill: col }); mono(LX(a) + 4, 320, a + 'd', { 'font-size': 13.5, fill: MUT, opacity: op }); }); }
  function idx(x, y, name, o) { o = o || {}; card(x, y, 162, 46, { text: name, fs: 13.5, mono: true, stroke: o.col || INK, fill: o.fill || PANEL, op: o.op ?? 1, s: o.s }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { lanes(E(u, 0.2, 1.2)); tx(480, 380, 'PUT _ilm/policy/jaeger-ilm-policy', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, class: 'mono', opacity: fade(u, 1.4) }); return; }
    if (k === 5) {
      tx(60, 50, 'ILM을 빼먹으면 (모양 그림)', { 'font-size': 15, 'font-weight': 700 });
      const v = lerp(10, 95, E(u, 0.2, 2.0)), W = 700;
      el('rect', { x: 120, y: 150, width: W, height: 50, rx: 8, fill: SOFT });
      el('rect', { x: 120, y: 150, width: W * v / 100, height: 50, rx: 8, fill: v > 90 ? BAD : v > 85 ? WARN : ACC, opacity: 0.8 });
      [[85, 'low 85%'], [90, 'high 90%'], [95, 'flood 95%']].forEach(([p, n]) => { el('line', { x1: 120 + W * p / 100, y1: 140, x2: 120 + W * p / 100, y2: 210, stroke: INK, 'stroke-dasharray': '4 3' }); mono(120 + W * p / 100, 232 + (p - 85) * 4, n, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); });
      mono(110, 182, '디스크', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end' });
      if (v >= 94.5) { lock(480, 310, true, BAD, pop(u, 2.1)); tx(510, 316, 'read_only_allow_delete → 쓰기 거부, trace 유실', { 'font-size': 15, 'font-weight': 800, fill: BAD }); }
      sub(480, 390, '워터마크는 ES 기본값', fade(u, 2.3), { 'font-size': 14 }); return; }
    lanes(1);
    if (k === 1) {
      const g = E(u, 0.3, 1.4), r = u > 1.6;
      idx(LX(0.9), 160, 'jaeger-span-000001', { col: ACC, fill: ACCBG });
      el('rect', { x: LX(0.9) - 60, y: 190, width: 120 * g, height: 8, rx: 3, fill: ACC });
      mono(LX(0.9), 218, r ? '1d 또는 30gb 도달' : '쓰는 중', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
      if (r) idx(LX(0.9), 260, 'jaeger-span-000002', { col: ACC, fill: ACCBG, s: pop(u, 1.6) });
      const ay = r ? lerp(160, 260, E(u, 1.8, 2.4)) : 160; grow(LX(2.6), ay, LX(0.9) + 72, ay, 1, ACC); mono(LX(2.7), ay + 5, 'write 별칭', { 'font-size': 14, 'font-weight': 800, fill: ACC });
      return; }
    if (k === 2) {
      const x = lerp(LX(0.9), LX(3.6), E(u, 0.2, 1.0));
      idx(x, 160, 'jaeger-span-000001', { col: INFO, fill: INFOBG });
      idx(LX(0.9), 260, 'jaeger-span-000002', { col: ACC, fill: ACCBG });
      if (u > 1.0) lock(LX(3.6) + 80, 150, true, INFO, pop(u, 1.0));
      const m = E(u, 1.4, 2.4); for (let i = 0; i < 5; i++) el('rect', { x: LX(3.6) - 50 + lerp(i * 22, 0, m), y: 200, width: lerp(16, 100, m * (i === 0 ? 1 : 0)) || 16, height: 30, rx: 3, fill: INFO, opacity: i === 0 ? 0.8 : 0.8 * (1 - m) });
      mono(LX(3.6), 254, 'readonly · forcemerge → 세그먼트 1', { 'font-size': 13.5, 'text-anchor': 'middle', fill: INFO, 'font-weight': 700, opacity: fade(u, 1.6) });
      return; }
    if (k === 3) {
      const g = E(u, 0.2, 1.2), x = lerp(LX(5.5), LX(8), g);
      idx(x, 160, 'jaeger-span-000001', { col: BAD, op: 1 - E(u, 1.6, 2.4) });
      if (u > 1.6) cross(LX(8), 160, 14, pop(u, 1.6));
      idx(LX(3.6), 260, 'jaeger-span-000002', { col: INFO, fill: INFOBG });
      tx(480, 380, '7일 지난 인덱스는 통째로 삭제 · 디스크가 다시 준다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      return; }
    // k4 별칭
    [['000001', 4.9, INFO], ['000002', 2.9, INFO], ['000003', 0.9, ACC]].forEach(([n, d, col], i) => idx(LX(d), 200, 'jaeger-span-' + n, { col, fill: col === ACC ? ACCBG : INFOBG }));
    pill(LX(0.9), 140, 'jaeger-span-write', ACC, pop(u, 0.3), { mono: true, fs: 14 }); grow(LX(0.9), 154, LX(0.9), 174, seg(u, 0.5, 0.8), ACC);
    pill(LX(2.8), 270, 'jaeger-span-read', INFO, pop(u, 0.8), { mono: true, fs: 14 }); [0.9, 2.9, 4.9].forEach((d, i) => grow(LX(2.8), 256, LX(d), 226, seg(u, 1.0 + i * 0.15, 1.3 + i * 0.15), INFO));
    mono(480, 360, 'es-rollover init (ES_USE_ILM=true) · --es.use-ilm --es.use-aliases', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
    sub(480, 392, 'collector는 write 별칭에, query는 read 별칭으로', fade(u, 2.0), { 'font-size': 14 });
  }

  // ───────── 4. Badger ─────────
  function pod(o) { o = o || {}; el('rect', { x: 60, y: 60, width: 520, height: 300, rx: 16, fill: 'none', stroke: o.col || INK, 'stroke-width': 2.5, 'stroke-dasharray': '10 6', opacity: o.op ?? 1 });
    mono(80, 52, 'Pod · jaeger all-in-one (strategy: allInOne)', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: o.op ?? 1 }); }
  function proc(op) { ['collector', 'query', 'UI'].forEach((n, i) => card(150 + i * 120, 110, 104, 40, { text: n, fs: 14.5, stroke: INK, op })); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { pod({ op: fade(u, 0.1) }); ['collector', 'query', 'UI'].forEach((n, i) => card(150 + i * 120, 110, 104, 40, { text: n, fs: 14.5, stroke: INK, s: pop(u, 0.3 + i * 0.3) }));
      tx(320, 220, '한 프로세스 안에 다 들어 있다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.4) });
      tx(780, 200, '외부 DB 클러스터 없음', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.8) }); return; }
    if (k === 1) {
      pod(); proc(1);
      card(320, 196, 440, 60, { stroke: ACC, fill: ACCBG, sw: 2.5, s: pop(u, 0.2) }); mono(320, 202, 'Badger (내장 key-value · LSM)', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      // 키 구조
      tx(80, 262, 'span 키 (33바이트)', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.8) });
      [['0x80', 56, ACC], ['trace_id 16B', 150, INK], ['startTime 8B', 140, INFO], ['span_id 8B', 120, WARN]].reduce((x, [s, w, col], i) => { const sc = pop(u, 0.9 + i * 0.2);
        card(x + w / 2, 300, w - 3, 40, { text: s, fs: 13.5, mono: true, stroke: col, color: col, s: sc }); return x + w; }, 80);
      tx(610, 150, '색인 키', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.7) }); tx(610, 174, '= 접두 바이트 + 값 + startTime + trace_id', { 'font-size': 14, opacity: fade(u, 1.7) });
      [['0x81', '서비스'], ['0x82', 'operation'], ['0x83', '태그'], ['0x84', '지연']].forEach(([b, n], i) => { const x = 640 + i * 78; card(x, 230, 70, 46, { stroke: GRID, s: pop(u, 1.8 + i * 0.15) });
        mono(x, 226, b, { 'font-size': 13.5, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.9 + i * 0.15) }); tx(x, 246, n, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.9 + i * 0.15) }); });
      sub(320, 390, '키는 big-endian이라 같은 trace의 span이 시간 순으로 붙어 있다', fade(u, 2.2), { 'font-size': 14 });
      return; }
    if (k === 2) {
      pod(); proc(1);
      const on = E(u, 0.4, 1.0);
      mono(320, 200, 'ephemeral', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' });
      el('rect', { x: 260, y: 214, width: 120, height: 36, rx: 18, fill: on > 0.5 ? ACCBG : SOFT, stroke: on > 0.5 ? ACC : GRID, 'stroke-width': 2 });
      el('circle', { cx: lerp(362, 278, on), cy: 232, r: 14, fill: on > 0.5 ? ACC : OFF });
      mono(250, 238, 'false', { 'font-size': 14.5, 'text-anchor': 'end', fill: on > 0.5 ? ACC : OFF, 'font-weight': 800 });
      mono(390, 238, 'true (기본)', { 'font-size': 14.5, fill: on > 0.5 ? OFF : INK, 'font-weight': 700 });
      [['/badger/key', '키 (LSM 트리)', 300], ['/badger/data', '값 (value log)', 380]].forEach(([p, d, y], i) => { const s = pop(u, 1.2 + i * 0.4);
        card(780, y - 90, 240, 60, { stroke: ACC, s }); mono(680, y - 94, p, { 'font-size': 14.5, 'font-weight': 800, opacity: fade(u, 1.3 + i * 0.4) }); tx(680, y - 72, d, { 'font-size': 14, fill: MUT, opacity: fade(u, 1.3 + i * 0.4) });
        grow(580, 232, 656, y - 90, seg(u, 1.1 + i * 0.4, 1.5 + i * 0.4), ACC); });
      mono(320, 330, 'span-store-ttl 72h → 지나면 만료', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 2.1) });
      return; }
    if (k === 3 || k === 4) {
      const restart = k === 4, gone = restart ? (u > 0.6 && u < 1.6) : false;
      pod({ op: gone ? 0.15 : 1 }); proc(gone ? 0.15 : 1);
      if (restart) mono(320, 230, gone ? 'Pod 재시작 중…' : 'Pod 다시 떴다', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: gone ? WARN : GOOD });
      card(320, 300, 200, 40, { text: 'mountPath: /badger', fs: 14, mono: true, stroke: ACC, op: gone ? 0.15 : 1, s: k === 3 ? pop(u, 0.3) : 1 });
      dbIcon(800, 300, k === 4 ? 'PVC jaeger-badger-pvc' : 'volume: data', { stroke: ACC, s: k === 3 ? pop(u, 0.8) : 1 });
      if (!gone) grow(420, 300, 750, 300, k === 3 ? seg(u, 1.0, 1.6) : 1, ACC);
      if (k === 3) tx(600, 200, '마운트가 빠지면 ephemeral: false 여도 컨테이너 안에만 남는다', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.0) });
      if (k === 4) { mono(800, 220, 'keys · values', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' }); if (u > 1.6) check(860, 250, 11, pop(u, 1.6));
        tx(600, 400, 'Pod가 바뀌어도 같은 디스크를 다시 잡는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); }
      return; }
    if (k === 5) {
      [['로컬 개발', GOOD], ['데모 · PoC', GOOD], ['소규모 단일 노드', GOOD], ['대규모 프로덕션', BAD]].forEach(([n, col], i) => { const x = 140 + i * 230, s = pop(u, 0.2 + i * 0.4);
        card(x, 200, 200, 90, { stroke: col, sw: 2.5, s }); tx(x, 206, n, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.3 + i * 0.4) });
        if (s > 0.6) (col === GOOD ? check : cross)(x, 140, 11, 1); });
      tx(480, 340, '설치할 DB가 없다는 것이 가장 큰 장점이다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    // k6 장애
    pod({ op: 1 - E(u, 0.8, 1.6) * 0.8 }); proc(1 - E(u, 0.8, 1.6) * 0.8);
    dbIcon(800, 240, '디스크 1벌', { stroke: BAD });
    if (u > 0.8) cross(320, 210, 40, pop(u, 0.8));
    [['복제', '없음'], ['HA', '없음'], ['수평 확장', '없음']].forEach(([a, b], i) => { tx(700 + i * 0, 330 + i * 26, a + ' ' + b, { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.4 + i * 0.3) }); });
    tx(320, 400, '그 노드·디스크가 사라지면 trace도 함께 사라진다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
  }

  // ───────── 5. 선택 기준 ─────────
  const SC = { '◎': 3, '○': 2, '△': 1, '✕': 0 };
  const MAT = [['태그 검색', '△', '◎', '△'], ['집계·분석', '✕', '◎', '✕'], ['쓰기 처리량', '◎', '○', '△'], ['수평 확장·HA', '◎', '◎', '✕'], ['운영 쉬움', '○', '△', '◎']];
  const BK = [['Cassandra', ACC], ['Elasticsearch', WARN], ['Badger', INFO]];
  function s5(t, c) { const { k, u } = c;
    if (k <= 1) {
      BK.forEach(([n, col], j) => lbl(420 + j * 190, 50, n, 1, { fill: col }));
      MAT.forEach(([n, ...v], i) => { const on = i < 2 ? true : k >= 1, y = 100 + i * 60, first = (i < 2 && k === 0) || (i >= 2 && k === 1);
        if (!on) return; tx(80, y + 6, n, { 'font-size': 16, 'font-weight': 700, opacity: first ? fade(u, 0.2 + (i % 3) * 0.3) : 1 });
        v.forEach((s, j) => { const sc = SC[s], col = BK[j][1];
          for (let q = 0; q < 3; q++) { const a = first ? E(u, 0.4 + (i % 3) * 0.3 + j * 0.1 + q * 0.08, 0.7 + (i % 3) * 0.3 + j * 0.1 + q * 0.08) : 1;
            el('circle', { cx: 380 + j * 190 + q * 30, cy: y, r: 10, fill: q < sc ? col : SOFT, stroke: q < sc ? 'none' : GRID, opacity: q < sc ? a : 1 }); }
          mono(380 + j * 190 + 100, y + 5, s, { 'font-size': 15, 'font-weight': 800, fill: sc ? col : BAD, opacity: first ? fade(u, 1.2) : 1 }); }); });
      if (k === 1) tx(480, 400, '축이 바뀌면 승자가 바뀐다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      return; }
    if (k <= 4) {
      card(130, 210, 180, 60, { text: '무엇이 먼저인가?', fs: 15, stroke: INK });
      const br = [['대규모 쓰기·안정성', 'cassandra', ACC, 90], ['임의 태그 검색·집계·ELK', 'elasticsearch', WARN, 210], ['개발·데모·소규모', 'badger', INFO, 330]];
      br.forEach(([q, a, col, y], i) => { const at = i + 2; if (k < at) return; const s = k === at ? E(u, 0.2, 0.9) : 1;
        grow(222, 210, 330, y, s, col, { plain: true });
        card(470, y, 270, 50, { text: q, fs: 14.5, stroke: col, s: k === at ? pop(u, 0.5) : 1 });
        grow(606, y, 680, y, k === at ? seg(u, 0.9, 1.3) : 1, col);
        pill(770, y, a, col, k === at ? pop(u, 1.2) : 1, { mono: true, fs: 15 }); });
      if (k === 3) { ['샘플링으로 인입량 축소', 'ILM / rollover 필수'].forEach((s, i) => pill(560 + i * 230, 262, 'must: ' + s, BAD, pop(u, 1.6 + i * 0.3), { fs: 13.5 })); }
      if (k === 4) sub(770, 380, '설치 비용 0 · 확장 없음', fade(u, 1.6), { 'font-size': 14 });
      return; }
    [['일별 인덱스 × 샤드 10개 = 샤드 폭발', WARN], ['보존 미설정 → disk full → read-only', BAD], ['num-shards를 트래픽과 안 맞게', WARN], ['Badger를 프로덕션에', BAD]].forEach(([s, col], i) => { const y = 80 + i * 74, sc = pop(u, 0.2 + i * 0.4);
      card(480, y, 640, 56, { stroke: col, sw: 2, s: sc });
      el('rect', { x: 190, y: y - 11, width: 22, height: 22, rx: 4, fill: 'none', stroke: col, 'stroke-width': 2.5, opacity: sc > 0.5 ? 1 : 0 });
      tx(230, y + 6, s, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.4) }); });
    tx(480, 395, '먼저 샘플링으로 양을 줄이고, ES에는 보존 정책을 건다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, opacity: fade(u, 2.1) });
  }

  const quiz = [
    { q: 'num-shards 5, num-replicas 1로 날짜별 인덱스를 만들면 하루 인덱스 하나에 샤드는 몇 개인가?',
      o: ['5개', '6개', '10개'], a: 2,
      why: '주 샤드 5개마다 복제본이 1개씩 붙어 10개다. 날마다 인덱스가 생기므로 이 수가 그대로 쌓인다.' },
    { q: 'Jaeger가 tags를 nested로 저장하는 이유는 무엇인가?',
      o: ['같은 쌍 안에서 key와 value가 함께 맞는지 보려고', '색인 속도를 높이려고', '태그를 압축하려고'], a: 0,
      why: '평범한 object 배열로 펼치면 key 목록과 value 목록이 따로 남아, 다른 쌍의 key와 value가 섞여 잘못 걸린다.' },
    { q: 'ILM 정책을 Jaeger와 함께 쓰려면 인덱스를 어떤 형태로 운영해야 하는가?',
      o: ['날짜 이름 인덱스를 그대로 쓴다', 'rollover 별칭 뒤의 번호 인덱스로 쓴다', '인덱스 하나에 계속 쓴다'], a: 1,
      why: 'es-rollover init이 jaeger-span-000001과 별칭을 만들고, collector·query를 --es.use-ilm --es.use-aliases로 띄운다.' },
    { q: 'Jaeger v1에서 badger.ephemeral의 기본값과 그 결과는 무엇인가?',
      o: ['false, 디스크에 남는다', 'true, 72시간 뒤 디스크로 옮긴다', 'true, 재시작하면 데이터가 사라진다'], a: 2,
      why: '기본은 임시 저장이다. false로 바꾸고 /badger 경로에 볼륨을 붙여야 재시작 뒤에도 남는다.' },
    { q: '로그를 이미 ELK로 보고 있고 태그로 trace를 자유롭게 찾아야 하는 팀에 맞는 백엔드는 무엇인가?',
      o: ['Elasticsearch', 'Cassandra', 'Badger'], a: 0,
      why: '임의 태그 검색과 집계는 Elasticsearch만 강하다. 대신 샘플링과 보존 정책이 함께 필요하다.' },
  ];

  const summary = [
    'Elasticsearch는 span을 문서로 역색인해서 태그 검색과 집계가 되지만 CPU와 디스크를 많이 쓴다.',
    '기본은 날짜별 인덱스이고, 하루 인덱스마다 주 샤드 5개와 복제본 5개가 생긴다.',
    '보존은 날짜 인덱스를 지우거나 rollover 별칭에 ILM을 걸어 7일 뒤 지우는 식으로 건다.',
    'Badger는 설치 없이 로컬 디스크에 쓰는 단일 노드 저장소라 개발과 데모에만 맞다.',
  ];
  const review = [
    { q: 'ES 클러스터 디스크가 95%를 넘더니 Jaeger collector 로그에 쓰기 거부가 쏟아진다. 다음 달에 같은 일을 막으려면?',
      o: ['num-replicas를 2로 올린다', '오래된 인덱스를 지우는 보존 정책을 건다', 'Badger로 저장소를 옮긴다'], a: 1,
      why: 'flood_stage 워터마크를 넘으면 인덱스가 read-only로 잠긴다. 인덱스가 계속 쌓이지 않게 보존 기간을 정해 두는 것이 처방이다.' },
    { q: '7일 보존인데 클러스터 샤드 수가 계속 늘어 마스터가 느려졌다. 가장 먼저 의심할 설정은?',
      o: ['날짜별 인덱스마다 num-shards가 너무 크다', 'tags를 nested로 저장했다', 'TLS를 켰다'], a: 0,
      why: '인덱스 하나의 샤드 수 × 인덱스 수가 클러스터 부담이 된다. 하루 양에 맞게 샤드를 줄이거나 rollover로 크기 기준 인덱스를 쓴다.' },
    { q: 'all-in-one에 Badger를 쓰고 ephemeral: false도 줬는데 Pod 재시작 뒤 trace가 사라졌다. 빠진 것은?',
      o: ['span-store-ttl 설정', 'ES 접속 계정', '/badger 경로에 볼륨(PVC) 마운트'], a: 2,
      why: '마운트가 없으면 파일이 컨테이너 안에만 써지고 Pod와 함께 사라진다. 영속 설정과 볼륨은 짝이다.' },
  ];

  R.page({ title: 'Elasticsearch · Badger 저장 구조', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
