/* III-1-1 Collector 개론 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 신호 색: trace = ACC, metric = INFO, log = WARN. 설정 값은 페이지 코드에서, 재시도 시각·debug 찍힘 수는 규칙을 파이썬으로 다시 계산한 값이다.
 * 예시 값: span 속성(u-1042, Bearer …), pod·노드 이름. */
(function () {
  const R = window.RA, { C, el, tx, G, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, dbIcon, cross, check, terminal } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const SIG = { trace: ACC, metric: INFO, log: WARN };

  // ---------- 지역 도우미 ----------
  // 요소가 처음 나오는 beat i 기준: 지난 beat 면 1, 지금 beat 면 a초부터 튀어나옴
  const ap = (k, u, i, a) => (k > i ? 1 : k === i ? pop(u, a ?? 0.2) : 0);
  const fo = (k, u, i, a) => (k > i ? 1 : k === i ? fade(u, a ?? 0.2) : 0);
  const chip = (cx, cy, s, col, sc, o) => pill(cx, cy, s, col, sc, Object.assign({ mono: true, fs: 13.5 }, o || {}));
  function stream(route, t, n, col, r, sp) { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.45) + i / n) % 1), col, r || 5); }
  function frame(x, y, w, h, title, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 14, fill: o.fill || SOFT, stroke: o.stroke || INK, 'stroke-width': o.sw || 2, opacity: o.op ?? 1, 'stroke-dasharray': o.dash });
    if (title) tx(x + 16, y + 24, title, { 'font-size': 15, 'font-weight': 800, fill: o.color || INK, opacity: o.op ?? 1, class: 'mono' }); }
  function fileIcon(cx, cy, name, o) { o = o || {}; const g = G(cx, cy, o.s, o.op), c = o.stroke || INK;
    el('path', { d: 'M-22,-28 L10,-28 L22,-16 L22,28 L-22,28 Z', fill: PANEL, stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, g);
    [-12, -2, 8, 18].forEach((y, i) => el('line', { x1: -14, y1: y, x2: i === 3 ? 4 : 14, y2: y, stroke: o.lineCol && o.lineCol(i) || OFF, 'stroke-width': 3, 'stroke-linecap': 'round' }, g));
    if (name) mono(0, 48, name, { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700 }, g); return g; }
  // 공정(processor) 한 칸
  function station(cx, cy, name, sub2, o) { o = o || {}; const g = card(cx, cy, o.w || 150, 58, { rx: 10, stroke: o.stroke || INFO, sw: 2.4, fill: o.fill || PANEL, s: o.s, op: o.op });
    mono(0, -4, name, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 800, fill: o.stroke || INFO }, g);
    tx(0, 17, sub2, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }, g); return g; }

  // ---------- 1. receivers: 여러 입구 ----------
  const RX = [
    { name: 'otlp', y: 92, h: 66, sig: ['trace', 'metric', 'log'], mode: 'push', at: 0 },
    { name: 'prometheus', y: 178, h: 44, sig: ['metric'], mode: 'pull · 30s', at: 2 },
    { name: 'filelog', y: 244, h: 44, sig: ['log'], mode: 'tail', at: 3 },
    { name: 'jaeger', y: 310, h: 44, sig: ['trace'], mode: 'push', at: 4 },
    { name: 'hostmetrics', y: 370, h: 40, sig: ['metric'], mode: 'scrape · 10s', at: 5 },
  ];
  const GX = 500;   // 입구가 붙는 Collector 왼쪽 벽
  function s1(t, c) { const { k, u } = c;
    frame(GX - 20, 26, 470, 376, 'otel-collector');
    tx(GX + 300, 50, '수집 방식', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, 'text-anchor': 'middle' });
    tx(GX + 410, 50, '신호', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, 'text-anchor': 'middle' });
    RX.forEach((r) => { const s = ap(k, u, r.at, 0.2); if (s <= 0) return; const hot = k === r.at || (r.at === 0 && k === 1);
      card(GX + 60, r.y, 150, r.h, { rx: 8, stroke: hot ? ACC : INK, sw: hot ? 3 : 2, fill: PANEL, s });
      mono(GX + 60, r.name === 'otlp' ? r.y - 14 : r.y + 5, r.name, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: s });
      const op = fo(k, u, r.at, 0.6) * (k === 6 ? 1 - fade(u, 0.9, 0.5) : 1);
      mono(GX + 300, r.y + 5, r.mode, { 'font-size': 14, 'text-anchor': 'middle', fill: r.mode.startsWith('pull') ? WARN : INK, 'font-weight': 700, opacity: op });
      r.sig.forEach((sg, i) => el('circle', { cx: GX + 386 + i * 22, cy: r.y, r: 7, fill: SIG[sg], opacity: op })); });
    // 범례
    if (k >= 1) [['trace', 'trace'], ['metric', 'metric'], ['log', 'log']].forEach(([sg, s], i) => { el('circle', { cx: 40 + i * 92, cy: 404, r: 6, fill: SIG[sg] }); tx(52 + i * 92, 409, s, { 'font-size': 13.5, fill: MUT }); });
    const blocked = k === 6;   // 마지막 beat: 입구에서 멈춘다
    const end = blocked ? GX - 2 : GX - 6;
    // otlp: SDK gRPC / 브라우저 HTTP
    if (k >= 0) { const s = ap(k, u, 0, 0.5); card(200, 70, 190, 34, { rx: 8, text: '앱 + OTel SDK', fs: 14, s });
      if (k >= 1) { const s2 = ap(k, u, 1, 0.2); card(200, 114, 190, 34, { rx: 8, text: '브라우저 SDK', fs: 14, s: s2 });
        mono(GX + 60, r2y(0), ':4317 gRPC', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fo(k, u, 1, 0.5) });
        mono(GX + 60, r2y(1), ':4318 HTTP', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fo(k, u, 1, 0.8) });
        if (k === 1) sub(330, 150, 'HTTP에는 CORS 허용 origin', fade(u, 1.4), { fill: INK, 'font-weight': 700 }); }
      if (k >= 1) { stream([[296, 70], [end, 80]], t, 3, ACC, 5); stream([[296, 114], [end, 106]], t + 0.3, 3, INFO, 5); } }
    // prometheus: Collector 가 긁어 온다(pull)
    if (k >= 2) { const s = ap(k, u, 2, 0.3);
      card(200, 162, 190, 30, { rx: 8, text: 'api:9090/metrics', fs: 13.5, mono: true, s }); card(200, 196, 190, 30, { rx: 8, text: 'worker:9090/metrics', fs: 13.5, mono: true, s });
      const g1 = k === 2 ? E(u, 0.6, 1.2) : 1;
      grow(GX - 6, 172, 300, 164, g1, WARN, { dash: '6 5' }); grow(GX - 6, 184, 300, 196, g1, WARN, { dash: '6 5' });
      if (k === 2) { mono(400, 150, 'GET /metrics', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.0), 'text-anchor': 'middle' }); dot([[300, 164], [end, 172]], seg(u, 1.4, 2.4), INFO, 6); dot([[300, 196], [end, 184]], seg(u, 1.6, 2.6), INFO, 6); }
      else if (!blocked) stream([[300, 180], [end, 178]], t, 2, INFO, 5); }
    // filelog: 파일을 처음부터 tail
    if (k >= 3) { const s = ap(k, u, 3, 0.2), rd = k === 3 ? Math.floor(lerp(0, 4.99, E(u, 0.5, 2.2))) : 4;
      fileIcon(150, 240, null, { s, lineCol: (i) => (i < rd ? WARN : OFF) });
      mono(262, 236, '/var/log/app/*.log', { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: s });
      mono(262, 258, 'json_parser · ts', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fo(k, u, 3, 1.2) });
      if (k === 3) { const y = 240 - 12 + Math.min(rd, 3) * 10; el('path', { d: `M126,${y} l-10,-6 v12 z`, fill: WARN }); sub(150, 296, 'start_at: beginning', fade(u, 0.4), { fill: WARN, 'font-weight': 700 }); }
      if (!blocked) stream([[352, 244], [end, 244]], t + 0.5, 2, WARN, 5); }
    // jaeger: 레거시 앱
    if (k >= 4) { const s = ap(k, u, 4, 0.2); card(200, 310, 190, 34, { rx: 8, text: 'legacy 앱 (Jaeger)', fs: 14, s });
      mono(400, 296, ':14268 · :14250', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fo(k, u, 4, 0.7) });
      if (!blocked) stream([[296, 310], [end, 310]], t + 0.2, 2, ACC, 5); }
    // hostmetrics: 이 머신을 잰다
    if (k >= 5) { const s = ap(k, u, 5, 0.2);
      ['cpu', 'mem', 'disk', 'fs', 'net'].forEach((m, i) => { const sc = k === 5 ? pop(u, 0.5 + i * 0.2) : 1; card(90 + i * 62, 370, 54, 30, { rx: 6, text: m, fs: 13.5, mono: true, stroke: INFO, color: INFO, s: sc * s }); });
      if (!blocked) stream([[400, 370], [end, 370]], t + 0.7, 2, INFO, 5); }
    if (blocked) { const w = E(u, 0.3, 1.0); el('line', { x1: GX + 150, y1: 70, x2: GX + 150, y2: lerp(70, 392, w), stroke: BAD, 'stroke-width': 3, 'stroke-dasharray': '7 6' });
      [92, 178, 244, 310, 370].forEach((y, i) => cross(GX + 164, y, 7, pop(u, 0.8 + i * 0.12)));
      banner(GX + 320, 200, '아직 흐르지 않는다', pop(u, 1.4));
      sub(GX + 320, 244, 'service.pipelines에서', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 });
      sub(GX + 320, 266, '골라 써야 열린다', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 }); } }
  const r2y = (i) => (i === 0 ? 98 : 116);

  // ---------- 2. processors: 가공 라인 ----------
  const PX = [110, 290, 470, 650, 830], LY = 92;
  const ST = [
    { n: 'memory_limiter', s: '512 / 128 MiB', col: BAD },
    { n: 'resource', s: 'cluster · env', col: INFO },
    { n: 'attributes', s: 'delete · hash', col: INFO },
    { n: 'filter', s: '/health · /metrics', col: WARN },
    { n: 'batch', s: '5s · 512건', col: GOOD },
  ];
  function s2(t, c) { const { k, u } = c;
    // 컨베이어
    el('line', { x1: 20, y1: LY + 40, x2: 940, y2: LY + 40, stroke: GRID, 'stroke-width': 5 });
    for (let x = 20 + ((t * 40) % 30); x < 940; x += 30) el('line', { x1: x, y1: LY + 36, x2: x - 8, y2: LY + 44, stroke: OFF, 'stroke-width': 2 });
    // k=5: filter 와 attributes 가 자리를 바꾼다
    const sw = k === 5 ? E(u, 0.4, 1.4) : 0;
    const pos = (i) => (i === 2 ? lerp(PX[2], PX[3], sw) : i === 3 ? lerp(PX[3], PX[2], sw) : PX[i]);
    ST.forEach((st, i) => { const s = ap(k, u, i, 0.2); if (s <= 0) return; const lift = i === 3 && k === 5 ? -Math.sin(sw * Math.PI) * 34 : i === 2 && k === 5 ? Math.sin(sw * Math.PI) * 34 : 0;
      station(pos(i), LY + lift, st.n, st.s, { stroke: st.col, s, w: 160 }); });
    if (k === 5) { ['1', '2', '3', '4', '5'].forEach((n, i) => mono(PX[i], LY - 44, n, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.5) }));
      banner(480, 250, 'memory_limiter → resource → filter → attributes → batch', pop(u, 1.7));
      sub(480, 300, '보호 먼저 · 버릴 것은 일찍 · 묶음은 마지막', fade(u, 2.1), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    const BY = 200;   // 아래 설명 판
    if (k === 0) { // 힙 막대
      const x0 = 160, w = 640, X = (v) => x0 + (v / 640) * w, h = E(u, 0.4, 2.0) * 420;
      tx(x0, BY, 'Collector 힙', { 'font-size': 15, 'font-weight': 700 });
      el('rect', { x: x0, y: BY + 16, width: w, height: 34, rx: 6, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      el('rect', { x: x0, y: BY + 16, width: X(h) - x0, height: 34, rx: 6, fill: h > 384 ? BAD : INFO, opacity: 0.75 });
      [[384, '소프트 384', WARN], [512, '하드 512', BAD]].forEach(([v, s, col]) => { el('line', { x1: X(v), y1: BY + 8, x2: X(v), y2: BY + 60, stroke: col, 'stroke-width': 3 }); mono(X(v), BY + 82, s, { 'font-size': 14, 'text-anchor': 'middle', fill: col, 'font-weight': 700 }); });
      mono(x0, BY + 82, '0 MiB', { 'font-size': 13.5, fill: MUT });
      if (h > 384) { chip(180, BY + 130, '새 span', INK, pop(u, 1.8)); cross(240, BY + 130, 11, pop(u, 2.0));
        tx(260, BY + 136, '384MiB를 넘으면 새 데이터를 거절한다 (점검 주기 1s)', { 'font-size': 15, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.0) }); }
      return; }
    if (k === 1) { // resource: upsert / insert
      const rows = [[{ k: 'service.name', v: 'checkout-api' }], [{ k: 'service.name', v: 'batch-job' }, { k: 'env', v: 'staging' }]];
      rows.forEach((rw, j) => { const x = 140 + j * 400, s = pop(u, 0.2 + j * 0.3);
        card(x + 140, BY + 80, 330, 150, { rx: 10, stroke: GRID, sw: 1.5, s });
        tx(x, BY + 20, j === 0 ? 'env가 없던 span' : 'env가 이미 있던 span', { 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: s });
        const all = rw.concat([{ k: 'cluster', v: 'prod-seoul', add: 'upsert' }]); if (j === 0) all.push({ k: 'env', v: 'production', add: 'insert' });
        all.forEach((a, i) => { const op = a.add ? fade(u, 1.0 + i * 0.25 + j * 0.2) : s;
          mono(x, BY + 50 + i * 30, a.k, { 'font-size': 14.5, 'font-weight': 700, fill: a.add ? GOOD : INK, opacity: op });
          mono(x + 140, BY + 50 + i * 30, a.v, { 'font-size': 14.5, fill: a.add ? GOOD : INK, opacity: op });
          if (a.add) mono(x + 280, BY + 50 + i * 30, a.add, { 'font-size': 13.5, fill: MUT, opacity: op }); });
        if (j === 1) mono(x + 280, BY + 80, 'insert 안 함', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.9) }); });
      return; }
    if (k === 2) { // attributes: delete / hash
      const x = 250; card(480, BY + 70, 520, 130, { rx: 10, stroke: GRID, sw: 1.5, s: pop(u, 0.2) });
      mono(x, BY + 40, 'http.request.header.authorization', { 'font-size': 14.5, 'font-weight': 700 });
      mono(x, BY + 64, 'Bearer eyJ…', { 'font-size': 14.5, fill: MUT });
      const d = E(u, 0.8, 1.3); el('line', { x1: x - 6, y1: BY + 46, x2: lerp(x - 6, x + 320, d), y2: BY + 46 - 10, stroke: BAD, 'stroke-width': 3 });
      mono(x + 470, BY + 52, 'delete', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.0) });
      mono(x, BY + 104, 'user.id', { 'font-size': 14.5, 'font-weight': 700 });
      const hv = E(u, 1.6, 2.2); mono(x + 90, BY + 104, hv < 0.5 ? 'u-1042' : '1fc56e58…', { 'font-size': 14.5, fill: hv < 0.5 ? INK : GOOD, 'font-weight': 700 });
      mono(x + 470, BY + 104, 'hash', { 'font-size': 14, fill: GOOD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.6) });
      sub(480, BY + 170, 'PII가 백엔드로 넘어가지 않는다', fade(u, 2.2), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    if (k === 3) { // filter: 4 span 중 2개 버림
      const spans = [['/orders', 0], ['/health', 1], ['/pay', 0], ['/metrics', 1]], SY = BY + 40;
      mono(60, SY - 6, 'http.target == "/health"', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 0.2) });
      mono(60, SY + 20, 'http.target == "/metrics"', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 0.4) });
      el('rect', { x: 400, y: BY + 140, width: 440, height: 50, rx: 8, fill: WARNBG, stroke: WARN, 'stroke-width': 2 });
      tx(386, BY + 172, '버림', { 'font-size': 15, 'text-anchor': 'end', fill: WARN, 'font-weight': 700 });
      spans.forEach(([s, drop], i) => { const x = 460 + i * 120, sc = pop(u, 0.3 + i * 0.15), fall = drop ? E(u, 1.2 + i * 0.15, 1.9 + i * 0.15) : 0;
        card(x, SY + fall * 125, 100, 30, { rx: 15, text: s, fs: 13.5, mono: true, fill: drop && fall > 0 ? WARNBG : PANEL, stroke: drop && fall > 0 ? WARN : INK, sw: 1.8, s: sc });
        if (!drop) check(x, SY + 34, 8, pop(u, 2.1)); });
      const n = 4 - (u > 1.8 ? 1 : 0) - (u > 2.1 ? 1 : 0); mono(60, BY + 110, `span 4 → ${n}`, { 'font-size': 20, 'font-weight': 800, opacity: fade(u, 1.0) });
      return; }
    // k === 4: batch 상자
    const fill = Math.floor(lerp(0, 24, E(u, 0.2, 2.0)));
    el('rect', { x: 330, y: BY, width: 300, height: 150, rx: 10, fill: GOODBG, stroke: GOOD, 'stroke-width': 2.5 });
    for (let i = 0; i < fill; i++) el('rect', { x: 344 + (i % 8) * 35, y: BY + 14 + Math.floor(i / 8) * 40, width: 28, height: 30, rx: 4, fill: ACC, opacity: 0.8 });
    R.clock(720, BY + 60, 34, E(u, 0.2, 2.4), WARN, 'timeout 5s');
    mono(480, BY + 180, '512건이 차거나 5s가 지나면 한 번에 보낸다', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.6) });
    mono(180, BY + 60, '≤ 1024건', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
    sub(180, BY + 84, 'send_batch_max_size', fade(u, 1.0)); }

  // ---------- 3. exporters: 목적지별 트럭 ----------
  const EXR = [
    { n: 'otlp/tempo', y: 96, to: 'Tempo', at: 0, col: ACC },
    { n: 'prometheus', y: 190, to: 'Prometheus', at: 3, col: INFO },
    { n: 'otlphttp/loki', y: 250, to: 'Loki', at: 4, col: WARN },
    { n: 'debug', y: 310, to: 'stdout', at: 5, col: MUT },
    { n: 'file', y: 370, to: 'audit.json', at: 6, col: MUT },
  ];
  const EG = 250, DX = 860;   // exporter 문 · 목적지 x
  const RETRY300 = [5, 12.5, 23.75, 40.62, 65.94, 95.94, 125.94, 155.94, 185.94, 215.94, 245.94, 275.94];
  function s3(t, c) { const { k, u } = c;
    frame(20, 26, EG + 20, 376, 'exporters:');
    const slow = k === 7;
    EXR.forEach((e) => { const s = ap(k, u, e.at, 0.2); if (s <= 0) return; const hot = k === e.at;
      card(EG - 70, e.y, 150, 38, { rx: 8, stroke: hot ? e.col : INK, sw: hot ? 3 : 2, text: e.n, fs: 14, mono: true, s, color: e.col === MUT ? INK : e.col });
      const bad = slow && e.at === 0;
      card(DX, e.y, 140, 40, { rx: 8, text: e.to, fs: 15, stroke: bad ? BAD : e.col, color: bad ? BAD : INK, sw: 2.2, s: k === e.at ? pop(u, 0.6) : s, fill: bad ? BADBG : PANEL });
      if (e.at === 3) return;   // prometheus 는 방향이 반대(아래에서 따로)
      const g = k === e.at ? E(u, 0.7, 1.2) : 1; el('line', { x1: EG + 6, y1: e.y, x2: lerp(EG + 6, DX - 72, g), y2: e.y, stroke: GRID, 'stroke-width': 2.5 });
      if (!(e.at === 0 && (k === 2 || slow))) stream([[EG + 6, e.y], [DX - 72, e.y]], t, 3, e.col === MUT ? INK : e.col, 5); });
    if (k >= 0 && k <= 2) mono(DX, 64, 'tls: insecure', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fo(k, u, 0, 1.0) });
    // 1. sending_queue
    if (k >= 1) { const s = k === 1 ? 1 : 1, nq = k === 1 ? Math.round(lerp(0, 6, E(u, 0.4, 1.6))) : slow ? Math.round(lerp(6, 10, E(u, 0.3, 2.2))) : 3;
      for (let i = 0; i < 10; i++) el('rect', { x: 300 + i * 28, y: 82, width: 24, height: 28, rx: 4, fill: i < nq ? (slow && i >= 6 ? BAD : ACC) : PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: s * (i < nq ? 0.85 : 1) });
      mono(440, 72, 'queue 5000 (한 칸 = 500)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fo(k, u, 1, 0.3) });
      for (let i = 0; i < 4; i++) el('circle', { cx: 600 + i * 22, cy: 96, r: 7, fill: slow ? OFF : GOOD, opacity: fo(k, u, 1, 0.8 + i * 0.15) });
      mono(633, 126, 'consumer 4', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fo(k, u, 1, 1.2) }); }
    // 2. retry_on_failure 타임라인 (지터 없이 계산)
    if (k === 2) { cross(DX - 90, 96, 9, pop(u, 0.2));
      const x0 = 300, w = 600, X = (v) => x0 + (v / 300) * w, yy = 150;
      el('line', { x1: x0, y1: yy, x2: x0 + w, y2: yy, stroke: MUT, 'stroke-width': 2 });
      [0, 100, 200, 300].forEach((v) => mono(X(v), yy + 22, v + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      RETRY300.forEach((v, i) => { const s = pop(u, 0.4 + i * 0.13); el('circle', { cx: X(v), cy: yy, r: 5.5 * s, fill: WARN }); });
      el('line', { x1: X(300), y1: yy - 14, x2: X(300), y2: yy + 8, stroke: BAD, 'stroke-width': 3, opacity: fade(u, 2.0) });
      mono(X(300) - 4, yy - 20, '포기', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 2.1) }); }
    if (k === 2) sub(600, 205, '5s에서 1.5배씩 늘려 최대 30s, 300s 안에 12번', fade(u, 1.6), { fill: INK, 'font-weight': 700, 'font-size': 14 });
    // 3. prometheus: 반대 방향
    if (k >= 3) { const e = EXR[1], g = k === 3 ? E(u, 0.7, 1.4) : 1;
      grow(DX - 72, e.y - 8, lerp(DX - 72, EG + 8, g), e.y - 8, 1, WARN, { dash: '6 5' });
      mono(EG + 20, e.y + 22, ':8889 /metrics', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: fo(k, u, 3, 0.4) });
      if (k === 3) { mono(560, e.y - 18, 'Prometheus가 긁어 간다', { 'font-size': 14, fill: WARN, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) }); dot([[EG + 8, e.y + 4], [DX - 72, e.y + 4]], seg(u, 1.5, 2.5), INFO, 6); }
      else stream([[EG + 8, e.y + 4], [DX - 72, e.y + 4]], t, 2, INFO, 5); }
    // 4. loki: 예전 loki exporter 대신 otlphttp
    if (k === 4) { chip(560, 226, 'loki exporter', OFF, pop(u, 0.3)); el('line', { x1: 500, y1: 226, x2: lerp(500, 620, E(u, 0.8, 1.2)), y2: 226, stroke: BAD, 'stroke-width': 3 });
      mono(DX, 284, ':3100/otlp', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 1.3) }); }
    // 5. debug: 1초에 찍히는 줄
    if (k === 5) { const L = ['#1', '#2', '#3', '#4', '#5', '#205', '#405', '#605', '#805'];
      terminal(340, 214, 360, 120, L.map((s) => s + ' span …'), lerp(0, 9, E(u, 0.3, 2.3)), { title: 'stdout · 1초에 1000건', lh: 20, fs: 13.5 });
      sub(520, 350, '처음 5건, 그 뒤로는 200건에 1건', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 }); }
    // 6. file: 100MB 에서 회전
    if (k === 6) { const g = E(u, 0.3, 1.8), w = 260;
      el('rect', { x: 300, y: 332, width: w, height: 16, rx: 4, fill: PANEL, stroke: GRID }); el('rect', { x: 300, y: 332, width: w * g, height: 16, rx: 4, fill: MUT, opacity: 0.7 });
      mono(300 + w + 10, 346, Math.round(g * 100) + ' / 100 MB', { 'font-size': 14, 'font-weight': 700 });
      if (u > 1.9) { chip(420, 396, 'audit-<시각>.json', MUT, pop(u, 1.9)); mono(560, 401, '회전 · 7일 지나면 지운다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.2) }); } }
    // 7. 서로 독립
    if (slow) { sub(560, 150, 'Tempo만 느려져 큐가 찬다', fade(u, 0.6), { fill: BAD, 'font-weight': 700, 'font-size': 15 });
      [190, 250, 310, 370].forEach((y, i) => check(DX + 88, y, 9, pop(u, 1.2 + i * 0.2)));
      banner(560, 400, '나머지 목적지는 그대로 흐른다', pop(u, 1.8)); } }

  // ---------- 4. service.pipelines: 조립 ----------
  const LANES = [
    { n: 'traces', y: 128, rx: ['otlp', 'jaeger'], px: ['memory_limiter', 'resource', 'filter', 'batch'], ex: ['otlp/tempo', 'debug'], col: ACC, at: 2 },
    { n: 'metrics', y: 210, rx: ['otlp', 'prometheus', 'hostmetrics'], px: ['memory_limiter', 'resource', 'batch'], ex: ['prometheus'], col: INFO, at: 3 },
    { n: 'logs', y: 292, rx: ['otlp', 'filelog'], px: ['memory_limiter', 'resource', 'attributes', 'batch'], ex: ['otlphttp/loki', 'file'], col: WARN, at: 4 },
    { n: 'traces/audit', y: 370, rx: ['otlp'], px: ['batch'], ex: ['file'], col: ACC, at: 5 },
  ];
  const SHORT = { memory_limiter: 'mem', resource: 'res', filter: 'filter', attributes: 'attr', batch: 'batch' };
  function s4(t, c) { const { k, u } = c;
    // 위 띠: Collector 자신
    zone(20, 20, 920, 62, null, { fill: SOFT });
    const s0 = ap(k, u, 0, 0.2);
    card(110, 51, 150, 40, { rx: 8, text: 'telemetry', fs: 14.5, mono: true, stroke: INK, s: s0 });
    mono(200, 47, 'logs: info', { 'font-size': 13.5, fill: MUT, opacity: fo(k, u, 0, 0.6) });
    mono(200, 67, 'metrics → :8888', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: fo(k, u, 0, 0.9) });
    if (k === 0) { grow(410, 51, 336, 51, E(u, 1.3, 1.9), WARN, { dash: '6 5' }); mono(420, 56, 'Prometheus가 Collector 자신을 긁는다', { 'font-size': 14, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.6) }); }
    if (k >= 1) { const s = ap(k, u, 1, 0.2);
      card(690, 51, 150, 36, { rx: 18, text: 'health_check', fs: 14, mono: true, stroke: GOOD, color: GOOD, s });
      card(860, 51, 110, 36, { rx: 18, text: 'pprof', fs: 14, mono: true, stroke: GOOD, color: GOOD, s: ap(k, u, 1, 0.5) });
      if (k === 1) { check(612, 51, 9, pop(u, 1.0)); sub(480, 110, 'extensions는 데이터 흐름 밖에 붙는다', fade(u, 1.3), { fill: INK, 'font-weight': 700, 'font-size': 14 }); } }
    if (k < 2) LANES.forEach((L) => el('line', { x1: 60, y1: L.y, x2: 900, y2: L.y, stroke: OFF, 'stroke-width': 2, 'stroke-dasharray': '4 10' }));
    if (k < 2) { tx(480, 252, 'pipelines:', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: OFF, class: 'mono', opacity: k === 1 ? 1 - fade(u, 1.2) * 0.5 : 1 }); return; }
    LANES.forEach((L) => { const s = ap(k, u, L.at, 0.2); if (s <= 0) return; const op = fo(k, u, L.at, 0.1);
      mono(244, L.y - 20, L.n, { 'font-size': 14, 'font-weight': 800, fill: L.col, opacity: op });
      const n = L.rx.length, ry = (i) => L.y + (i - (n - 1) / 2) * 25;
      L.rx.forEach((r, i) => { const shared = k === 6 && r === 'otlp'; chip(110, ry(i), r, shared ? GOOD : INK, s, { fs: 13.5, fill: shared ? GOODBG : undefined });
        el('line', { x1: 110 + tw(r, 13.5) / 2 + 14, y1: ry(i), x2: 236, y2: L.y, stroke: GRID, 'stroke-width': 2, opacity: op }); });
      const g = k === L.at ? E(u, 0.5, 1.4) : 1;
      el('line', { x1: 236, y1: L.y, x2: lerp(236, 760, g), y2: L.y, stroke: L.col, 'stroke-width': 3, opacity: 0.45 });
      L.px.forEach((p, i) => { const x = 290 + i * 104; chip(x, L.y, SHORT[p], INFO, k === L.at ? pop(u, 0.7 + i * 0.15) : s, { fill: PANEL }); });
      const m = L.ex.length, ey = (i) => L.y + (i - (m - 1) / 2) * 25;
      L.ex.forEach((e, i) => { const shared = k === 6 && e === 'file'; el('line', { x1: 760, y1: L.y, x2: 800, y2: ey(i), stroke: GRID, 'stroke-width': 2, opacity: fo(k, u, L.at, 1.3) });
        chip(870, ey(i), e, shared ? GOOD : L.col, k === L.at ? pop(u, 1.4) : s, { fill: shared ? GOODBG : undefined }); });
      if (k === L.at ? u > 1.6 : true) stream([[236, L.y], [760, L.y]], t + L.at * 0.17, 4, L.col, 5); });
    if (k === 2) sub(520, 180, '여기서 처음 데이터가 흐른다', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 });
    if (k === 3) sub(520, 262, '입구 3개 → 출구 1개 · filter 없음', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 });
    if (k === 4) sub(520, 344, '출구 2개로 fan-out', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 });
    if (k === 5) sub(520, 404, '같은 신호를 batch만 거쳐 한 번 더', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 });
    if (k === 6) banner(480, 404, '부품은 함께 쓰고, 흐름은 파이프라인 4개로 따로', pop(u, 1.0)); }

  // ---------- 5. agent 와 gateway ----------
  function node(x, y, name, s, k, u, t) { zone(x, y, 300, 150, name, { fill: SOFT, op: s });
    ['checkout', 'cart'].forEach((p, i) => card(x + 70, y + 60 + i * 50, 100, 34, { rx: 8, text: p, fs: 14, mono: true, s }));
    card(x + 225, y + 85, 110, 54, { rx: 10, stroke: ACC, sw: 2.5, fill: ACCBG, s }); mono(x + 225, y + 81, 'agent', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: s });
    tx(x + 225, y + 101, 'DaemonSet', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: s });
    [0, 1].forEach((i) => { el('line', { x1: x + 120, y1: y + 60 + i * 50, x2: x + 170, y2: y + 85, stroke: GRID, 'stroke-width': 2, opacity: s }); stream([[x + 120, y + 60 + i * 50], [x + 170, y + 85]], t + i * 0.3, 2, ACC, 4.5, 0.6); }); }
  function s5(t, c) { const { k, u } = c;
    node(20, 40, 'node-a', k === 0 ? pop(u, 0.2) : 1, k, u, t); node(20, 230, 'node-b', k === 0 ? pop(u, 0.5) : 1, k, u, t);
    const GXX = 600, GYY = 210;
    if (k === 0) { frame(GXX - 110, GYY - 90, 220, 180, null, { dash: '7 6', stroke: OFF, fill: PANEL }); mono(GXX, GYY + 6, 'otel-gateway:4317', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700, opacity: fade(u, 1.0) });
      sub(GXX, GYY + 40, '모으는 자리', fade(u, 1.0)); }
    [[300, 125], [300, 315]].forEach(([x, y], i) => { const g = k === 0 ? E(u, 1.0 + i * 0.2, 1.6 + i * 0.2) : 1; el('line', { x1: x, y1: y, x2: lerp(x, GXX - 112, g), y2: lerp(y, GYY, g), stroke: ACC, 'stroke-width': 2.5, opacity: 0.6 });
      if (g >= 1) stream([[x, y], [GXX - 112, GYY]], t + i * 0.4, 3, ACC, 5); });
    if (k === 0) { sub(160, 405, 'host.name을 붙이고 묶어서 넘긴다', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 14 }); return; }
    // gateway: LB 뒤 두 대
    const s = pop(u, 0.2); frame(GXX - 112, GYY - 130, 224, 260, 'gateway', { stroke: INFO, color: INFO, fill: INFOBG });
    [0, 1].forEach((i) => { card(GXX, GYY - 50 + i * 100, 180, 70, { rx: 10, stroke: INFO, sw: 2.2, s: pop(u, 0.3 + i * 0.25) });
      mono(GXX, GYY - 58 + i * 100, 'replica ' + (i + 1), { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.25) });
      chip(GXX, GYY - 34 + i * 100, 'tail_sampling', WARN, pop(u, 1.0 + i * 0.2), { fs: 13.5 }); });
    [['Tempo', 120, ACC], ['Prometheus', 300, INFO]].forEach(([n, y, col], i) => { const g = E(u, 1.4 + i * 0.2, 2.0 + i * 0.2);
      el('line', { x1: GXX + 112, y1: GYY, x2: lerp(GXX + 112, 800, g), y2: lerp(GYY, y, g), stroke: col, 'stroke-width': 2.5, opacity: 0.6 });
      card(870, y, 130, 44, { rx: 8, text: n, fs: 15, stroke: col, s: pop(u, 1.6 + i * 0.2) }); if (g >= 1) stream([[GXX + 112, GYY], [800, y]], t + i * 0.3, 2, col, 5); });
    sub(850, 372, '백엔드 주소·인증·샘플링을', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 14 });
    sub(850, 394, '여기 한 곳에서 바꾼다', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 14 }); }

  const quiz = [
    { q: 'receivers 블록에 otlp·prometheus·filelog를 선언만 했을 때 데이터는 어떻게 되나?',
      o: ['선언한 순간부터 모든 입구로 데이터가 들어온다', 'service.pipelines에 넣기 전까지는 흐르지 않는다', 'otlp만 기본으로 흐르고 나머지는 멈춘다'], a: 1,
      why: 'receiver 블록은 부품 선언일 뿐이다. 파이프라인에 이름을 적어야 그 입구가 실제로 열려 데이터가 지나간다.' },
    { q: 'memory_limiter를 limit_mib 512, spike_limit_mib 128로 두면 새 데이터 거절은 언제 시작되나?',
      o: ['힙이 384MiB를 넘을 때', '힙이 512MiB를 넘을 때', '힙이 640MiB를 넘을 때'], a: 0,
      why: '소프트 한계는 limit에서 spike를 뺀 384MiB다. 이 선을 넘으면 거절을 시작하고, 512MiB를 넘으면 GC까지 강제한다.' },
    { q: 'prometheus exporter가 다른 exporter와 다른 점은 무엇인가?',
      o: ['Collector가 :8889에 /metrics를 열고 Prometheus가 긁어 간다', 'Prometheus로 데이터를 push하고 재시도까지 한다', 'trace도 함께 보낼 수 있다'], a: 0,
      why: '대부분의 exporter는 백엔드로 보내지만, prometheus exporter는 Collector가 엔드포인트를 열어 두고 Prometheus가 가져가는 pull 방식이다.' },
    { q: '같은 otlp receiver를 traces·metrics·logs·traces/audit 네 파이프라인이 함께 쓰면 무슨 일이 생기나?',
      o: ['receiver가 네 개 따로 떠서 포트가 충돌한다', '처음 적은 파이프라인만 데이터를 받는다', '입구는 하나이고 신호별로 각 파이프라인으로 나뉘어 흐른다'], a: 2,
      why: '부품은 이름 하나로 여러 파이프라인이 함께 쓴다. 흐름은 파이프라인마다 따로 라우팅된다.' },
    { q: 'tail_sampling을 agent가 아니라 gateway에 두는 이유는 무엇인가?',
      o: ['agent에는 processor를 둘 수 없어서', '여러 노드에서 온 span을 모아야 트레이스 전체를 보고 판단할 수 있어서', 'gateway가 앱과 같은 노드에 떠 있어서'], a: 1,
      why: '한 트레이스의 span은 여러 노드의 agent를 거쳐 온다. 모이는 자리인 gateway 에서야 트레이스 전체를 보고 남길지 정할 수 있다.' },
  ];

  const summary = [
    'Collector는 receiver로 받고 processor로 가공한 뒤 exporter로 보낸다.',
    '부품은 선언만으로는 돌지 않고 service.pipelines에 신호별로 적어야 흐른다.',
    'memory_limiter는 맨 앞, batch는 맨 뒤에 두고, 버릴 데이터는 일찍 걸러 낸다.',
    'agent는 앱 곁에서 받아 넘기고, gateway는 모아서 샘플링과 백엔드 설정을 맡는다.',
  ];
  const review = [
    { q: 'logs 파이프라인의 exporter를 loki로 적었더니 최신 Collector가 unknown type 오류로 뜨지 않았다. 먼저 바꿀 것은?',
      o: ['otlphttp exporter로 Loki의 /otlp 입구에 보내기', 'loki exporter의 라벨 설정을 끄기', 'filelog receiver를 지우기'], a: 0,
      why: '예전 loki exporter는 contrib에서 빠졌다. Loki 3은 OTLP를 직접 받으므로 otlphttp/loki로 loki:3100/otlp에 보낸다.' },
    { q: 'Tempo가 몇 분 동안 응답하지 않는데 Prometheus·Loki 쪽 데이터는 멀쩡했다. 그 이유로 맞는 것은?',
      o: ['Collector가 Tempo로 갈 데이터를 다른 exporter로 돌렸다', 'exporter마다 큐와 재시도를 따로 가져 한 곳의 지연이 번지지 않았다', 'memory_limiter가 Tempo 데이터를 먼저 버렸다'], a: 1,
      why: 'otlp/tempo는 자기 큐 5000건에 쌓으며 5s부터 최대 30s 간격으로 다시 보낸다. 다른 exporter는 자기 큐로 계속 보낸다.' },
    { q: '노드가 20개인 클러스터에서 앱마다 백엔드 주소를 넣어 두었더니 백엔드를 바꿀 때마다 배포가 20번 필요했다. 구조를 어떻게 바꾸면 좋은가?',
      o: ['앱마다 exporter를 하나씩 더 단다', 'Collector를 없애고 앱이 백엔드로 바로 보낸다', '앱은 노드의 agent로 보내고 agent는 gateway로 넘겨 백엔드 주소는 gateway에만 둔다'], a: 2,
      why: 'agent는 가까이에서 받아 넘기기만 한다. 백엔드 주소·인증·샘플링을 gateway 한 곳에 두면 그곳만 바꾸면 된다.' },
  ];

  R.page({ title: 'Collector 파이프라인', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
