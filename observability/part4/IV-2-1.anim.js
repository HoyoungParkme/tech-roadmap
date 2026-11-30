/* IV-2-1 Jaeger vs Tempo — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * Jaeger 는 v2(OTel Collector 기반), Tempo 는 3.x(ingester 대신 live-store) 설정을 기준으로 그린다. 비용은 1TB 어림 가정. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, browser, cross, check, clock, hbar, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;

  const TR = [['a3f2…b7c1', 'POST /checkout', '1.4s', 28, 500], ['b8e1…d402', 'POST /checkout', '1.1s', 24, 500], ['c9d2…e103', 'GET /cart/{id}', '320ms', 9, 200], ['d1a4…f205', 'GET /p/{id}', '180ms', 6, 200]];

  // 1. Jaeger v2 + Elasticsearch
  const SLOT = [['receivers: otlp', 90], ['jaeger_storage → ES', 170], ['jaeger_query :16686', 250], ['jaeger_storage_exporter', 330]];
  function jbox(k, u, hot) { zone(28, 30, 300, 360, 'jaeger (v2) · OTel Collector 기반', { fill: SOFT, color: INK });
    SLOT.forEach(([s, y], i) => { const on = hot.includes(i), seen = i === 0 || k >= [0, 1, 3, 3][i];
      card(178, y + 10, 260, 46, { rx: 8, text: s, fs: 14, mono: true, stroke: on ? ACC : seen ? INK : GRID, color: on ? ACC : seen ? INK : OFF, sw: on ? 2.5 : 1.8, dash: seen ? null : '6 5' }); }); }
  function s1(t, c) { const { k, u } = c;
    if (k !== 4) jbox(k, u, [[0], [1], [1], [2, 3], [], [2], [1]][k]);
    if (k === 0) { const s = pop(u, 0.3); pill(520, 90, 'jaeger-agent (v1)', MUT, s, { mono: true, fs: 14 }); cross(520 + tw('jaeger-agent (v1)', 14) / 2 + 28, 90, 11, s);
      tx(420, 140, 'v1은 2025-12-31 지원 종료', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8) });
      tx(420, 166, 'agent 자리는 OpenTelemetry Collector가 맡는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.1) });
      pill(620, 250, 'OTLP  gRPC :4317 · HTTP :4318', ACC, pop(u, 1.4), { mono: true, fs: 14 });
      for (let i = 0; i < 5; i++) dot([[470, 250], [345, 250], [345, 100], [310, 100]], ((t * 0.5 + i / 5) % 1), ACC, 5); }
    if (k === 1) { dbIcon(440, 190, 'Elasticsearch', { s: pop(u, 0.2) }); grow(310, 180, 390, 190, E(u, 0.3, 0.8), ACC);
      tx(530, 70, '역색인: 값 → trace 목록', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.5) });
      [['service=checkout-api', ['a3f2', 'b8e1']], ['http.status_code=500', ['a3f2', 'b8e1']], ['operation=GET /cart/{id}', ['c9d2']], ['operation=GET /p/{id}', ['d1a4']]].forEach(([key, ids], i) => {
        const y = 112 + i * 56, s = fade(u, 0.7 + i * 0.35); mono(530, y, key, { 'font-size': 14, 'font-weight': 700, fill: INK, opacity: s });
        ids.forEach((id, j) => pill(560 + j * 80, y + 22, id, ACC, pop(u, 0.9 + i * 0.35 + j * 0.1), { mono: true, fs: 13.5 })); }); }
    if (k === 2) { tx(380, 70, '날마다 새 인덱스 · 샤드 5 · 복제 1', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.2) });
      cells(380, 96, ['P', 'P', 'P', 'P', 'P'], { w: 48, h: 40, style: () => ({ stroke: ACC, color: ACC, s: pop(u, 0.4) }) });
      cells(380, 150, ['R', 'R', 'R', 'R', 'R'], { w: 48, h: 40, style: () => ({ stroke: INFO, color: INFO, s: pop(u, 0.9) }) });
      mono(660, 122, 'shards: 5', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.5) }); mono(660, 176, 'replicas: 1', { 'font-size': 14, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.0) });
      [['원본', OFF], ['인덱스', WARN], ['복제', INFO]].forEach(([s, col], i) => { const g = E(u, 1.2 + i * 0.4, 1.7 + i * 0.4);
        el('rect', { x: 380 + i * 170, y: 250, width: 166 * g, height: 34, fill: col, opacity: 0.85 });
        tx(380 + i * 170 + 83, 306, s, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, opacity: g }); });
      tx(380, 340, '디스크 = 원본 + 인덱스 + 복제', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 3) { dbIcon(560, 260, 'ES', {}); browser(800, 120, 200, 110, 'Jaeger UI :16686', { s: pop(u, 1.0) });
      grow(310, 340, 510, 270, E(u, 0.2, 0.8), ACC); for (let i = 0; i < 4; i++) dot([[310, 340], [510, 270]], seg(u, 0.8 + i * 0.2, 1.6 + i * 0.2), ACC, 5);
      grow(310, 260, 690, 130, E(u, 0.9, 1.5), INFO); sub(560, 360, 'span을 쓰고, 같은 저장소에서 읽는다', fade(u, 1.8), { 'font-size': 14 }); }
    if (k === 4) { const R3 = [['collector', 130, ACC], ['ingester', 470, WARN], ['query', 790, INFO]];
      tx(480, 50, '같은 jaeger 바이너리를 역할별 설정으로', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.2) });
      R3.forEach(([n, x, col], i) => { const s = pop(u, 0.3 + i * 0.3); card(x, 140, 170, 60, { rx: 10, text: 'jaeger\n' + n, fs: 14.5, mono: true, stroke: col, color: col, s }); });
      card(300, 250, 130, 44, { rx: 22, text: 'Kafka', fs: 15, fw: 800, stroke: INK, s: pop(u, 1.1) }); dbIcon(630, 290, 'ES', { s: pop(u, 1.3) });
      grow(160, 172, 250, 236, E(u, 1.2, 1.6), MUT); grow(350, 236, 450, 172, E(u, 1.4, 1.8), MUT); grow(500, 172, 600, 258, E(u, 1.6, 2.0), MUT); grow(760, 172, 676, 258, E(u, 1.8, 2.2), INFO);
      sub(480, 390, '검색이 몰리면 query와 ES를 함께 늘린다', fade(u, 2.2), { 'font-size': 14.5, 'font-weight': 700, fill: INK }); }
    if (k === 5) { browser(640, 215, 560, 370, null, {}); tx(420, 48, 'Jaeger Search', { 'font-size': 14, 'font-weight': 800, fill: MUT });
      [['Service', 'checkout-api'], ['Operation', 'POST /checkout'], ['Tags', 'http.status_code=500'], ['Min Duration', '1s']].forEach(([a, v], i) => {
        const x = 380 + (i % 2) * 270, y = 76 + Math.floor(i / 2) * 50; tx(x, y, a, { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
        el('rect', { x, y: y + 6, width: 250, height: 26, rx: 5, fill: PANEL, stroke: i >= 2 ? ACC : GRID, 'stroke-width': 1.6 }); mono(x + 8, y + 24, v, { 'font-size': 13.5, fill: i === 2 ? BAD : INK, opacity: fade(u, 0.2 + i * 0.25) }); });
      mono(380, 196, '2 traces matched', { 'font-size': 14, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.3) });
      TR.forEach(([id, op, d, n, st], i) => { const hit = st === 500, y = 222 + i * 40, op_ = hit ? fade(u, 1.4 + i * 0.2) : fade(u, 1.4) * 0.5;
        el('rect', { x: 380, y, width: 520, height: 32, rx: 6, fill: hit ? C.BADBG : SOFT, opacity: op_ });
        mono(392, y + 21, id + '  ' + op, { 'font-size': 13.5, fill: hit ? INK : OFF, opacity: op_, 'text-decoration': hit ? null : 'line-through' });
        mono(890, y + 21, st + ' · ' + d + ' · ' + n + ' spans', { 'font-size': 13.5, fill: hit ? BAD : OFF, 'text-anchor': 'end', opacity: op_ }); }); }
    if (k === 6) { tx(380, 80, '디스크', { 'font-size': 15, 'font-weight': 800 });
      [['원본', OFF], ['인덱스', WARN], ['복제', INFO]].forEach(([s, col], i) => { el('rect', { x: 380 + i * 170, y: 96, width: 166, height: 34, fill: col, opacity: 0.85 }); tx(380 + i * 170 + 83, 152, s, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }); });
      mono(900, 92, '≈ 원본의 3배', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 0.4) });
      [['JVM 힙', 450], ['샤딩', 640], ['롤오버', 820]].forEach(([s, x], i) => card(x, 250, 160, 56, { rx: 10, text: s, fs: 16, fw: 800, stroke: BAD, color: BAD, s: pop(u, 0.8 + i * 0.3) }));
      tx(640, 330, 'Elasticsearch 운영 부담이 따라온다', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 1.8) }); } }

  // 2. Tempo — 인덱스 없이 블록으로
  const FX = { col: 80, dist: 280, live: 470, s3: 800, y: 110 };
  function tflow(k, u, t) { const hot = [-1, 0, 1, 2, 3, -1, -1][k];
    zone(190, 40, 380, 230, 'tempo :3200 (Go 바이너리 하나)', { fill: SOFT, color: k === 0 ? ACC : INK, stroke: k === 0 ? ACC : 'none', op: k === 0 ? fade(u, 0.2) : 1 });
    card(FX.col, FX.y, 110, 48, { rx: 10, text: 'Collector', fs: 14.5, fw: 800, stroke: MUT, color: MUT });
    card(FX.dist, FX.y, 140, 48, { rx: 10, text: 'distributor', fs: 14.5, mono: true, stroke: hot === 0 ? ACC : INK, color: hot === 0 ? ACC : INK, sw: hot === 0 ? 2.5 : 2 });
    card(FX.live, FX.y, 140, 48, { rx: 10, text: 'live-store', fs: 14.5, mono: true, stroke: hot === 1 ? ACC : INK, color: hot === 1 ? ACC : INK, sw: hot === 1 ? 2.5 : 2 });
    dbIcon(FX.s3, FX.y, 'S3 · tempo-traces', { stroke: hot === 2 ? ACC : INK });
    card(FX.live, 210, 120, 40, { rx: 8, text: 'WAL', fs: 14.5, mono: true, stroke: hot === 3 ? ACC : GRID, color: hot === 3 ? ACC : MUT, sw: hot === 3 ? 2.5 : 1.6 });
    el('line', { x1: FX.live, y1: FX.y + 24, x2: FX.live, y2: 190, stroke: GRID, 'stroke-width': 2 });
    grow(FX.col + 55, FX.y, FX.dist - 72, FX.y, 1, MUT); grow(FX.dist + 70, FX.y, FX.live - 72, FX.y, 1, MUT); grow(FX.live + 70, FX.y, FX.s3 - 50, FX.y, 1, MUT);
    if (k >= 1 && k <= 4) for (let i = 0; i < 6; i++) dot([[FX.col + 55, FX.y], [FX.dist - 70, FX.y], [FX.live + 70, FX.y], [FX.s3 - 48, FX.y]], ((t * 0.4 + i / 6) % 1), ACC, 4.5); }
  function s2(t, c) { const { k, u } = c;
    if (k <= 4) tflow(k, u, t);
    if (k === 0) { [['JVM', 330], ['샤딩 설정', 480]].forEach(([s, x], i) => { const sc = pop(u, 0.6 + i * 0.3); pill(x, 330, s, MUT, sc, { fs: 14 }); cross(x + tw(s, 14) / 2 + 26, 330, 10, sc); });
      tx(480, 390, 'http_listen_port: 3200 — API와 Grafana 연결 입구', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) }); }
    if (k === 1) { const s = pop(u, 0.4); pill(280, 320, 'localhost:4317', MUT, s, { mono: true, fs: 14 }); cross(280 + tw('localhost:4317', 14) / 2 + 26, 320, 10, s);
      pill(560, 320, '0.0.0.0:4317 · :4318', ACC, pop(u, 1.0), { mono: true, fs: 14 });
      tx(480, 386, '기본은 localhost에만 열린다 — 밖에서 받으려면 0.0.0.0', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.4) }); }
    if (k === 2) { clock(140, 350, 32, E(u, 0.2, 1.6), WARN, 'max_trace_idle 5s');
      tx(250, 330, '5초 조용한 trace는 닫아 WAL로', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.6) });
      for (let i = 0; i < 4; i++) { const f = E(u, 1.0 + i * 0.3, 1.4 + i * 0.3); el('rect', { x: 620 + i * 66, y: 316, width: 58, height: 52 * f, rx: 5, fill: ACC, opacity: 0.25 + 0.6 * f });
        mono(649 + i * 66, 386, '30s', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: f }); }
      tx(620, 300, 'max_block_duration 30s마다 블록', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.0) });
      const s = pop(u, 1.8); pill(470, 176, 'ingester (3.0에서 제거)', MUT, s, { fs: 13.5 }); }
    if (k === 3) { tx(640, 300, 'Parquet 블록 — 열마다 따로 압축', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.3) });
      ['trace_id', 'name', 'duration', 'status', 'attrs'].forEach((s, i) => { const f = E(u, 0.5 + i * 0.2, 1.0 + i * 0.2);
        el('rect', { x: 600 + i * 64, y: 314, width: 56, height: 60 * f, rx: 4, fill: [ACC, INFO, WARN, BAD, GOOD][i], opacity: 0.7 });
        mono(628 + i * 64, 392, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: f }); });
      const s = pop(u, 1.6); pill(260, 340, 'inverted index', MUT, s, { mono: true, fs: 14 }); cross(260 + tw('inverted index', 14) / 2 + 26, 340, 10, s); }
    if (k === 4) { tx(480, 330, '로컬 디스크는 /var/tempo/wal뿐', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.3) });
      tx(480, 360, 'S3로 넘어가기 전 구간이 죽어도 사라지지 않게', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.8) }); }
    if (k === 5) { // 세 갈래 입구 → 같은 trace 를 펼친다
      zone(30, 30, 380, 110, '① Prometheus p99 — exemplar', { fill: SOFT });
      el('polyline', { points: '50,120 110,115 170,100 230,104 290,80 350,86 390,70', fill: 'none', stroke: BAD, 'stroke-width': 2.2 });
      [[290, 80], [390, 70]].forEach(([x, y], i) => el('circle', { cx: x, cy: y, r: 6 + 2 * pop(u, 0.3 + i * 0.2), fill: BAD, stroke: PANEL, 'stroke-width': 2 }));
      zone(30, 160, 380, 92, '② Loki — derived field', { fill: SOFT });
      mono(46, 214, 'level=ERROR msg="checkout failed"', { 'font-size': 13.5, opacity: fade(u, 0.4) }); pill(150, 236, 'trace_id=a3f2b7c1', BAD, pop(u, 0.6), { mono: true, fs: 13.5 });
      zone(30, 272, 380, 92, '③ TraceQL', { fill: SOFT });
      mono(46, 330, '{ span.http.status_code = 500', { 'font-size': 13.5, fill: ACC, opacity: fade(u, 0.8) }); mono(46, 352, '  && duration > 1s }', { 'font-size': 13.5, fill: ACC, opacity: fade(u, 0.9) });
      [[420, 85], [420, 205], [420, 318]].forEach(([x, y], i) => grow(x, y, 500, 200, E(u, 1.0 + i * 0.15, 1.5 + i * 0.15), ACC));
      [['checkout-api: POST /checkout', 0.95, ACC], ['└ cart-svc: GET /cart', 0.6, INFO], ['   └ postgres.SELECT', 0.38, GOOD]].forEach(([n, w, col], i) => { const y = 160 + i * 40, g = E(u, 1.6 + i * 0.2, 2.2 + i * 0.2);
        mono(520, y - 6, n, { 'font-size': 13.5, 'font-weight': 700, opacity: g }); el('rect', { x: 520, y, width: 400 * w * g, height: 16, rx: 4, fill: col, opacity: 0.85 }); });
      tx(520, 120, 'Tempo — 같은 화면에서 펼침', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.5) }); }
    if (k === 6) { tx(480, 46, 'TraceQL은 인덱스 대신 블록을 훑는다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
      const N = 24, sx = 60, bw = 34; for (let i = 0; i < N; i++) { el('rect', { x: sx + i * bw, y: 80, width: bw - 4, height: 60, rx: 4, fill: SOFT, stroke: GRID }); }
      const shortR = clamp(E(u, 0.2, 0.9) * 4), longR = E(u, 1.0, 2.4) * N;
      for (let i = 0; i < shortR; i++) el('rect', { x: sx + (N - 1 - i) * bw, y: 80, width: bw - 4, height: 60, rx: 4, fill: GOOD, opacity: 0.75 });
      tx(sx + N * bw, 166, '최근 1시간: 블록 몇 개', { 'font-size': 14, fill: GOOD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 0.6) });
      for (let i = 0; i < N; i++) el('rect', { x: sx + i * bw, y: 200, width: bw - 4, height: 60, rx: 4, fill: i < longR ? WARN : SOFT, stroke: GRID, opacity: i < longR ? 0.8 : 1 });
      tx(sx + N * bw, 286, '긴 기간: 훑을 블록이 기간만큼 늘어난다', { 'font-size': 14, fill: WARN, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.4) });
      [['인덱스 없음 → 싸다', GOOD, 300], ['기간이 길수록 느리다', BAD, 660]].forEach(([s, col, x], i) => card(x, 360, 280, 50, { rx: 25, text: s, fs: 15, stroke: col, color: col, s: pop(u, 1.8 + i * 0.3) })); } }

  // 3. 비용 — 같은 1TB, 다른 저장 방식
  const SC = 200, X0 = 230;   // 1TB = 200px
  function s3(t, c) { const { k, u } = c;
    tx(40, 44, '같은 원본 trace 1.0 TB · 30일 보관 (어림 가정)', { 'font-size': 15, 'font-weight': 800 });
    lbl(120, 128, 'Jaeger (ES)', 1, { 'font-size': 16 }); lbl(120, 236, 'Tempo (S3)', 1, { 'font-size': 16 });
    const raw = (y, w, op) => { el('rect', { x: X0, y, width: w, height: 40, rx: 5, fill: OFF, opacity: op ?? 1 }); };
    const g0 = k === 0 ? E(u, 0.2, 1.0) : 1;
    raw(102, SC * g0); mono(X0 + 10, 128, '원본 1.0', { 'font-size': 14, 'font-weight': 700, fill: INK, opacity: g0 });
    // Jaeger: 인덱스 + 복제
    if (k >= 1) [['인덱스 1.0', WARN], ['복제 1.0', INFO]].forEach(([s, col], i) => { const g = k === 1 ? E(u, 0.3 + i * 0.6, 0.9 + i * 0.6) : 1;
      el('rect', { x: X0 + SC * (1 + i), y: 102, width: SC * g, height: 40, rx: 5, fill: col, opacity: 0.85 }); mono(X0 + SC * (1 + i) + 10, 128, s, { 'font-size': 14, 'font-weight': 700, fill: PANEL, opacity: g }); });
    if (k >= 2) mono(X0 + 3 * SC + 10, 128, '~3.0 TB', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: k === 2 ? fade(u, 0.3) : 1 });
    // Tempo: 압축
    const tw_ = k < 3 ? SC : k === 3 ? lerp(SC, SC * 0.3, E(u, 0.4, 1.6)) : SC * 0.3;
    raw(210, tw_ * g0, 1); el('rect', { x: X0, y: 210, width: tw_ * g0, height: 40, rx: 5, fill: GOOD, opacity: k >= 3 ? 0.8 : 0 });
    mono(X0 + 10, 236, k >= 3 ? '' : '원본 1.0', { 'font-size': 14, 'font-weight': 700, fill: INK, opacity: g0 });
    if (k >= 3) { mono(X0 + tw_ + 12, 236, k === 3 ? 'snappy / zstd 압축' : '~0.3 TB', { 'font-size': 15, 'font-weight': 800, fill: k === 3 ? INK : GOOD });
      const s = k === 3 ? pop(u, 1.8) : 1; pill(660, 236, '인덱스 0', MUT, s, { fs: 14 }); cross(660 + tw('인덱스 0', 14) / 2 + 24, 236, 9, s); }
    // 월 비용
    if (k >= 2 && k < 5) { tx(40, 318, '월 스토리지', { 'font-size': 15, 'font-weight': 800 });
      const jw = k === 2 ? E(u, 0.8, 1.8) : 1; el('rect', { x: X0, y: 300, width: 560 * jw, height: 26, rx: 5, fill: BAD, opacity: 0.85 });
      mono(X0 + 560 * jw + 10, 319, '~$' + Math.round(250 * jw), { 'font-size': 15, 'font-weight': 800, fill: BAD });
      sub(X0 + 280, 344, '3,072 GB × $0.08 (EBS gp3)', k === 2 ? fade(u, 1.8) : 1, { class: 'mono' }); }
    if (k === 4) { const g = E(u, 0.4, 1.2); el('rect', { x: X0, y: 362, width: Math.max(3, 560 * 7 / 250 * g), height: 26, rx: 5, fill: GOOD, opacity: 0.85 });
      mono(X0 + 26, 381, '~$' + Math.round(7 * g) + '   307 GB × $0.023 (S3 Standard)', { 'font-size': 14, 'font-weight': 700, fill: GOOD }); }
    if (k === 5) { // 저울: 검색 자유 ↔ 저장 비용

      const a = lerp(0, -0.12, E(u, 0.3, 1.4)), cx = 480, cy = 300, L = 300;
      el('line', { x1: cx - L * Math.cos(a), y1: cy - L * Math.sin(a), x2: cx + L * Math.cos(a), y2: cy + L * Math.sin(a), stroke: INK, 'stroke-width': 4 });
      el('path', { d: `M${cx - 18},${cy + 40} L${cx},${cy} L${cx + 18},${cy + 40} Z`, fill: INK });
      card(cx - L * Math.cos(a), cy - L * Math.sin(a) + 50, 250, 54, { rx: 10, text: 'Jaeger\n비싸지만 무엇이든 검색', fs: 14, stroke: WARN });
      card(cx + L * Math.cos(a), cy + L * Math.sin(a) + 50, 270, 54, { rx: 10, text: 'Tempo\n싸지만 trace_id·TraceQL로', fs: 14, stroke: GOOD }); } }

  // 4. 고르는 표
  const ROWS = [['검색 풍부성', '◎ 임의 tag·duration', '○ TraceQL 블록 스캔', 'j'], ['월 스토리지 비용', '✕ ~$250 (ES gp3)', '◎ ~$7 (S3)', 't'], ['Grafana 통합', '△ 별도 datasource', '◎ exemplar·derived', 't'],
    ['운영 부담', '✕ ES 샤딩·롤오버', '◎ object storage', 't'], ['보안·감사 검색', '◎ 인덱스로 즉시', '△ 긴 기간은 느림', 'j']];
  const CASE = [['SRE Grafana 스택', 'Prom+Loki+Tempo+Grafana', 'tempo', GOOD], ['보안 감사', '임의 tag 검색이 의무', 'jaeger', WARN], ['대형 플랫폼', 'Collector로 둘 다', 'both', INFO]];
  function s4(t, c) { const { k, u } = c, x0 = 40, cw = [190, 220, 220], y0 = 52, rh = 52;
    ['기준', 'Jaeger', 'Tempo'].forEach((s, i) => { const x = x0 + cw.slice(0, i).reduce((a, b) => a + b, 0); el('rect', { x, y: y0, width: cw[i] - 6, height: 36, rx: 6, fill: i === 1 ? C.WARNBG : i === 2 ? C.GOODBG : SOFT });
      tx(x + 12, y0 + 24, s, { 'font-size': 15, 'font-weight': 800, fill: i === 1 ? WARN : i === 2 ? GOOD : INK }); });
    ROWS.forEach(([a, j, tt, win], r) => { const y = y0 + 44 + r * rh, onJ = win === 'j' && (k === 0 || k >= 3), onT = win === 't' && (k === 1 || k === 2 || k >= 4 && k !== 3);
      const jl = win === 'j' && k >= 0, sj = k === 0 && win === 'j' ? pop(u, 0.3 + r * 0.15) : 1, st = k === 1 && win === 't' ? pop(u, 0.3 + r * 0.15) : 1;
      tx(x0 + 12, y + 28, a, { 'font-size': 14.5, 'font-weight': 700 });
      card(x0 + 190 + 107, y + 22, 214, 42, { rx: 6, text: j, fs: 14, stroke: onJ ? WARN : GRID, color: onJ ? WARN : MUT, sw: onJ ? 2.4 : 1.4, s: sj });
      card(x0 + 410 + 107, y + 22, 214, 42, { rx: 6, text: tt, fs: 14, stroke: onT ? GOOD : GRID, color: onT ? GOOD : MUT, sw: onT ? 2.4 : 1.4, s: st }); });
    if (k >= 2 && k <= 4) { const [n, d, pick, col] = CASE[k - 2], s = pop(u, 0.2);
      card(820, 120, 210, 80, { rx: 12, text: n + '\n' + d, fs: 14, stroke: INK, s });
      grow(820, 166, 820, 214, E(u, 0.6, 1.0), MUT);
      card(820, 250, 160, 58, { rx: 29, text: 'pick: ' + pick, fs: 17, fw: 800, mono: true, stroke: col, color: col, fill: k === 4 ? null : null, s: pop(u, 1.0) });
      if (k === 4) { card(820, 330, 150, 36, { rx: 8, text: 'OTel Collector', fs: 14, s: pop(u, 1.4) });
        grow(780, 350, 720, 392, E(u, 1.6, 2.0), WARN); grow(860, 350, 920, 392, E(u, 1.6, 2.0), GOOD);
        mono(706, 410, 'jaeger', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); mono(916, 410, 'tempo', { 'font-size': 13.5, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); } }
    if (k === 5) { // 지도책 · 여권 도장 (표 오른쪽)
      const s1_ = pop(u, 0.3); el('rect', { x: 696, y: 90, width: 56 * s1_, height: 60, rx: 4, fill: C.WARNBG, stroke: WARN, 'stroke-width': 2.5 }); el('line', { x1: 724, y1: 90, x2: 724, y2: 150, stroke: WARN, 'stroke-width': 2, opacity: s1_ });
      tx(768, 114, 'Jaeger = 지도책', { 'font-size': 16, 'font-weight': 800, fill: WARN, opacity: fade(u, 0.5) }); tx(768, 138, '색인이 두껍고 비싸다', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.6) });
      const s2_ = pop(u, 1.0); el('circle', { cx: 724, cy: 250, r: 28 * s2_, fill: 'none', stroke: GOOD, 'stroke-width': 3 }); mono(724, 255, 'ID', { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: s2_ });
      tx(768, 238, 'Tempo = 여권 도장', { 'font-size': 16, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.2) }); tx(768, 262, 'trace_id로 펼친다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.3) });
      tx(768, 284, '저렴하다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.3) }); } }

  const quiz = [
    { q: 'Jaeger v2 설정에서 Elasticsearch를 저장소로 등록하는 곳은 어디인가?',
      o: ['호스트마다 띄우는 jaeger-agent 설정', 'extensions의 jaeger_storage backends', 'Tempo의 storage.trace 블록'], a: 1,
      why: 'Jaeger v2는 Collector 설정 모양을 따른다. jaeger_storage 확장에 es_main 같은 이름으로 ES를 등록하고 exporter와 query가 그 이름을 가리킨다.' },
    { q: 'Tempo가 status 500이면서 1초 넘는 trace를 찾는 방식은 무엇인가?',
      o: ['TraceQL이 object storage의 블록을 훑는다', '속성마다 만든 역색인을 조회한다', 'Elasticsearch에 질의를 넘긴다'], a: 0,
      why: 'Tempo는 역색인을 만들지 않는다. TraceQL { span.http.status_code = 500 && duration > 1s }가 Parquet 블록을 읽어 맞는 trace를 고른다.' },
    { q: '같은 1TB 원본에서 Jaeger(ES)의 디스크가 약 3TB가 되는 까닭은 무엇인가?',
      o: ['원본을 전혀 압축하지 못해서', 'S3 다중 AZ 복제 때문에', '인덱스와 복제본이 원본 옆에 더 쌓여서'], a: 2,
      why: '이 장의 어림 가정은 원본 1.0 + 인덱스 1.0 + 복제 1.0이다. Tempo는 인덱스 없이 압축해 0.3TB에 담는다.' },
    { q: 'Prometheus·Loki·Grafana를 이미 쓰는 SRE 팀에 가장 자연스러운 선택은 무엇인가?',
      o: ['Jaeger', 'Tempo', '어느 쪽도 맞지 않는다'], a: 1,
      why: 'exemplar와 로그의 trace_id에서 바로 점프하는 운영이라 Tempo가 맞고, 월 비용도 ~$7 대 ~$250으로 차이가 크다.' },
  ];

  const summary = [
    'Jaeger v2는 OTel Collector 위에 만든 바이너리이고, ES에 넣으면 tag와 duration으로 바로 찾는다.',
    'Tempo는 인덱스 없이 trace를 S3 블록에 쌓고, exemplar나 로그의 trace_id로 들어가 펼친다.',
    '1TB 원본 어림으로 ES는 인덱스와 복제까지 약 3TB, Tempo는 압축해 약 0.3TB에 담는다.',
    '임의 검색이 의무면 Jaeger, Grafana 스택과 비용이 중요하면 Tempo를 고르고 둘 다 보낼 수도 있다.',
  ];
  const review = [
    { q: 'Tempo에서 지난 30일 전체를 TraceQL로 검색했더니 무척 느리다. 맞는 설명은?',
      o: ['TraceQL 문법이 틀려 다시 시도하고 있다', '인덱스가 없어 훑어야 할 블록이 기간만큼 늘었다', 'S3가 오래된 trace를 지웠다'], a: 1,
      why: 'Tempo는 역색인 대신 블록을 읽어 조건을 맞춘다. 기간이 길면 읽을 블록이 많아지니 trace_id나 짧은 기간으로 좁히는 편이 빠르다.' },
    { q: '감사팀이 user_id=42가 들어간 요청을 수시로 찾는다. 저장 비용은 둘째다. 알맞은 쪽은?',
      o: ['ES 백엔드를 쓰는 Jaeger', 'S3 백엔드의 Tempo 하나만', 'trace는 끄고 로그만 남기기'], a: 0,
      why: '임의 tag 조건을 바로 찾아야 하면 역색인이 있는 ES가 맞다. 원본의 약 3배 디스크는 감수한다.' },
    { q: 'Jaeger v1 시절처럼 호스트마다 jaeger-agent를 두려 한다. 지금 권하는 구성은?',
      o: ['jaeger-agent를 다시 설치한다', 'Tempo distributor를 호스트마다 띄운다', '호스트 쪽에 OTel Collector를 두고 OTLP로 보낸다'], a: 2,
      why: 'Jaeger v1은 2025-12-31로 지원이 끝났다. v2는 OTLP를 직접 받고, 호스트 에이전트 자리는 OpenTelemetry Collector를 권한다.' },
  ];

  R.page({ title: 'Jaeger vs Tempo', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
