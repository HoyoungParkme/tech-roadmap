/* IV-1-4 Loki — Log 백엔드 & LGTM 상관 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 로그 레코드가 OTLP 로 Loki(/otlp/v1/logs)에 들어가 라벨(인덱스)·structured_metadata·본문(청크)으로 갈라지고,
 *       LogQL 로 좁혀 찾고, Grafana 에서 trace_id 로 Tempo 와 오가는 모습.
 * 숫자: 페이지 코드(3100·512MiB·1024건·5s·15·trace_id/span_id)만. trace_id·span_id·severity_text 가 structured_metadata 로
 *       자동 저장되는 것은 Loki 소스(pkg/loghttp/push/otlplabels/labels.go)로 확인. lokiexporter 제거는 contrib v0.131.0 CHANGELOG. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, zone, dbIcon, cross, check, clock, browser, spans } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const TSHORT = '4bf92f…4736', SPAN = '00f067aa0ba902b7';
  function note(x, y, s, op, a) { return tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {})); }
  function box(cx, cy, w, h, name, desc, o) { o = o || {}; const g = card(cx, cy, w, h, { rx: 10, stroke: o.stroke || INK, sw: o.sw || 2.2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, desc ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.stroke || INK, class: o.mono === false ? null : 'mono' }, g);
    if (desc) tx(0, 17, desc, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT }, g); return g; }
  function tag(x, y, s, col, sc, o) { o = o || {}; card(x, y, tw(s, 13.5) + 20, 28, { rx: 14, stroke: col, sw: 1.8, fill: o.fill || PANEL, text: s, fs: 13.5, mono: true, fw: 700, color: col, s: sc, op: o.op }); }
  function loki(cx, cy, o) { o = o || {}; dbIcon(cx, cy, 'Loki :3100', { stroke: o.stroke || WARN, s: o.s }); if (o.down) cross(cx, cy, 16, o.down); }

  // ---------- 1. 전송 ----------
  const S = { rx: 250, px: 410, ex: 575, y: 200, lx: 840 };
  function s1(t, c) { const { k, u } = c;
    pill(70, S.y, 'app SDK', MUT, 1, { fs: 14 });
    zone(160, 80, 520, 230, 'OTel Collector · logs', { fill: SOFT, stroke: GRID, sw: 1.5 });
    box(S.rx, S.y, 110, 56, 'otlp', 'receiver', { stroke: ACC });
    loki(S.lx, S.y, { down: k === 1 && u > 0.3 && u < 1.6 ? 1 : 0 });
    // exporter
    box(S.ex, S.y, 150, 56, 'otlphttp/loki', 'exporter', { stroke: WARN, s: k === 0 ? pop(u, 0.2) : 1, fs: 14 });
    if (k === 0) { const f = E(u, 0.6, 1.2);
      spans(170, 360, [['endpoint: ', { fill: MUT }], ['http://loki:3100/otlp', { 'font-weight': 800 }]], { 'font-size': 15, opacity: fade(u, 0.5) });
      if (f > 0.02) { const x0 = 170 + tw('endpoint: http://loki:3100/otlp', 15); card(x0 + 56, 355, 104, 28, { rx: 6, stroke: GOOD, sw: 2, fill: GOODBG, text: '/v1/logs', fs: 14, mono: true, fw: 800, color: GOOD, s: f }); }
      tx(170, 396, '실제 요청 경로는 exporter가 붙인 /otlp/v1/logs', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) });
      tag(S.ex, 120, 'lokiexporter', BAD, pop(u, 1.4), { fill: BADBG }); if (u > 1.9) el('line', { x1: S.ex - 62, y1: 120, x2: S.ex + 62, y2: 120, stroke: BAD, 'stroke-width': 2.5 });
      tx(S.ex + 80, 125, 'v0.131.0에서 제거', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.0) }); }
    grow(S.ex + 77, S.y, S.lx - 50, S.y, 1, WARN);
    if (k === 1) { const down = u > 0.3 && u < 1.6;
      const f = (t * 0.9) % 1; if (u < 1.6) { const back = f > 0.5; dot([[S.ex + 77, S.y - 14], [S.lx - 52, S.y - 14]], back ? 1 - (f - 0.5) * 2 : f * 2, back ? BAD : WARN, 6); }
      else dot([[S.ex + 77, S.y - 14], [S.lx - 52, S.y - 14]], seg(u, 1.7, 2.5), GOOD, 7);
      card(S.ex, 290, 220, 32, { rx: 16, stroke: WARN, sw: 2, fill: WARNBG, text: 'retry_on_failure: enabled', fs: 13.5, mono: true, color: INK, s: pop(u, 0.2) });
      if (down) note(S.lx, 296, 'Loki 잠깐 멈춤', fade(u, 0.5), { 'text-anchor': 'middle', fill: BAD, 'font-size': 14 });
      if (u > 1.7) note(S.lx, 296, '다시 보내 성공', fade(u, 1.8), { 'text-anchor': 'middle', fill: GOOD, 'font-size': 14 }); }
    if (k >= 2) { box(S.px, S.y - 40, 160, 44, 'memory_limiter', null, { stroke: BAD, s: k === 2 ? pop(u, 0.2) : 1, fs: 13.5 });
      box(S.px, S.y + 30, 160, 44, 'batch', null, { stroke: INFO, s: k === 2 ? pop(u, 0.6) : 1 }); }
    if (k === 2) { el('rect', { x: S.px - 80, y: 290, width: 160, height: 16, rx: 4, fill: SOFT, stroke: GRID });
      el('rect', { x: S.px - 80, y: 290, width: 160 * 0.6 * E(u, 0.6, 1.6), height: 16, rx: 4, fill: BAD, opacity: 0.6 });
      mono(S.px + 90, 303, '상한 512MiB', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.8) });
      const n = Math.floor(((t * 0.6) % 1) * 8); for (let i = 0; i < n; i++) el('rect', { x: S.px - 64 + i * 16, y: S.y + 58, width: 12, height: 12, rx: 2, fill: INFO });
      mono(S.px, 372, 'send_batch_size 1024 · timeout 5s', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 1.2) }); }
    if (k === 3) { const f = E(u, 0.2, 1.2);
      grow(S.rx + 57, S.y, S.px - 82, S.y - 10, f, ACC, { sw: 3 }); grow(S.px + 82, S.y, S.ex - 77, S.y, E(u, 0.8, 1.4), ACC, { sw: 3 });
      mono(420, 350, 'logs: [otlp] → [memory_limiter, batch] → [otlphttp/loki]', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.3) });
      if (u > 1.4) for (let i = 0; i < 4; i++) dot([[110, S.y], [S.rx, S.y], [S.px, S.y], [S.ex, S.y], [S.lx - 50, S.y]], ((t * 0.4 + i / 4) % 1), ACC, 5);
      tx(420, 392, '선언만 하고 배선을 빼면 아무것도 흐르지 않는다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
    else if (k !== 2) for (let i = 0; i < 2; i++) dot([[110, S.y], [S.rx - 57, S.y]], ((t * 0.6 + i / 2) % 1), ACC, 5); }

  // ---------- 2. 라벨 인덱스 ----------
  const RES = [['service.name', 'checkout', 1], ['deployment.environment', 'prod', 1], ['k8s.namespace.name', 'shop', 1], ['trace_id', TSHORT, 0], ['user.id', 'u-8842', 0]];
  function lokiStore(k, u) {
    zone(520, 60, 410, 330, 'Loki', { fill: SOFT, stroke: WARN, sw: 2, color: WARN });
    zone(540, 90, 205, 150, '인덱스 (라벨)', { fill: PANEL, stroke: ACC, sw: 2, color: ACC });
    zone(755, 90, 160, 150, 'structured_metadata', { fill: PANEL, stroke: INFO, sw: 2, color: INFO });
    zone(540, 256, 370, 118, '청크 (본문, 압축)', { fill: PANEL, stroke: GRID, sw: 1.5 });
    for (let i = 0; i < 4; i++) el('rect', { x: 556 + i * 88, y: 296, width: 76, height: 60, rx: 4, fill: OFF, opacity: 0.35 }); }
  function s2(t, c) { const { k, u } = c;
    lokiStore(k, u);
    tx(40, 80, '로그 레코드의 resource 속성', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    RES.forEach(([a, v, idx], i) => { const y = 120 + i * 50;
      const isLbl = idx === 1, toIdx = k >= 1 && isLbl, toMeta = k >= 3 && !isLbl, f = toIdx ? (k === 1 ? E(u, 0.3 + i * 0.3, 1.0 + i * 0.3) : 1) : toMeta ? (k === 3 ? E(u, 0.4 + (i - 3) * 0.4, 1.2 + (i - 3) * 0.4) : 1) : 0;
      const name = toIdx && f > 0.5 ? a.replace(/\./g, '_') : a, tx0 = toIdx ? 552 : 767, ty0 = 130 + (toIdx ? i : i - 3) * 34;
      const x = lerp(40, tx0, f), yy = lerp(y, ty0, f);
      spans(x, yy, [[name, { 'font-weight': 700, fill: toIdx ? ACC : toMeta ? INFO : INK }], [f > 0.5 ? '' : '=' + v, { fill: MUT }]], { 'font-size': toIdx || toMeta ? 13.5 : 14.5 }); });
    if (k === 0) { mono(40, 400, 'limits_config.otlp_config', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.4) });
      note(720, 410, '본문은 인덱싱하지 않는다', fade(u, 1.2), { 'text-anchor': 'middle', fill: MUT, 'font-size': 14 }); }
    if (k === 1) note(40, 400, 'index_label 세 개 — 점은 _로', fade(u, 1.6), { fill: ACC });
    if (k === 2) { tx(40, 380, 'max_label_names_per_series', { 'font-size': 14, class: 'mono', 'font-weight': 700 });
      cells(40, 392, Array(15).fill(''), { w: 18, h: 16, gap: 4, style: (i) => (i < 3 ? { stroke: ACC, fill: ACCBG } : { stroke: GRID }) });
      mono(380, 406, '3 / 15', { 'font-size': 14, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.6) }); }
    if (k === 3) { note(40, 396, '값이 무한한 것은 라벨 금지', fade(u, 1.8), { fill: BAD });
      tx(40, 416, '라벨이면 요청마다 스트림이 하나씩 생긴다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.0) }); } }

  // ---------- 3. trace_id 주입 ----------
  function record(x, y, rows) { el('rect', { x, y, width: 470, height: 40 + rows.length * 32, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    mono(x + 16, y + 26, 'log_record', { 'font-size': 14.5, 'font-weight': 800 });
    rows.forEach(([a, b, col, op], i) => spans(x + 32, y + 58 + i * 32, [[a + ': ', { fill: MUT }], [b, { fill: col || INK, 'font-weight': 700 }]], { 'font-size': 14.5, opacity: op ?? 1 })); }
  function s3(t, c) { const { k, u } = c;
    const rows = [['body', '"order created"'], ['severity', 'INFO']];
    if (k >= 1) { const op = k === 1 ? fade(u, 1.2) : 1; rows.push(['trace_id', TSHORT, WARN, op], ['span_id', SPAN, WARN, op]); }
    if (k >= 2) { const op = k === 2 ? fade(u, 0.3) : 1; rows.push(['service.name', 'checkout', ACC, op], ['user.id', 'u-8842', INFO, op]); }
    if (k === 0) { const n = Math.ceil(E(u, 0.2, 1.0) * 2); record(60, 140, rows.slice(0, n));
      note(60, 300, '여기까지는 평범한 로그', fade(u, 1.4), { fill: MUT }); return; }
    record(60, k === 1 ? 160 : 110, rows);
    if (k === 1) { const sy = 70; el('rect', { x: 60, y: sy, width: 470, height: 36, rx: 6, fill: INFOBG, stroke: INFO, 'stroke-width': 2 });
      mono(76, sy + 24, '활성 span  checkout · trace ' + TSHORT, { 'font-size': 14, 'font-weight': 700, fill: INFO });
      grow(300, sy + 38, 300, 250, E(u, 0.4, 1.1), WARN, { sw: 2.5 });
      note(600, 230, '코드 수정 없이', fade(u, 1.4), { fill: WARN }); tx(600, 256, 'SDK 로깅 핸들러가 붙인다', { 'font-size': 15, opacity: fade(u, 1.5) }); return; }
    if (k === 2) { const f = E(u, 0.8, 1.6);
      grow(400, 293, lerp(400, 650, f), 160, f, ACC); grow(370, 325, lerp(370, 650, f), 300, f, INFO);
      tag(760, 160, 'service_name (라벨)', ACC, pop(u, 1.5)); tag(760, 300, 'user.id (메타)', INFO, pop(u, 1.7));
      tx(760, 340, '값이 무한해서 라벨 아님', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); return; }
    // k3: Loki 가 자동으로 메타에
    zone(600, 90, 330, 200, 'Loki structured_metadata', { fill: PANEL, stroke: INFO, sw: 2, color: INFO });
    ['trace_id', 'span_id', 'severity_text'].forEach((s, i) => { const f = E(u, 0.3 + i * 0.3, 1.0 + i * 0.3);
      tag(lerp(250, 765, f), lerp(i < 2 ? 207 + i * 32 : 175, 140 + i * 44, f), s, INFO, 1); });
    card(765, 340, 300, 34, { rx: 6, stroke: BAD, sw: 1.8, fill: BADBG, text: 'transform으로 복사 — 불필요', fs: 14, color: BAD, s: pop(u, 1.6) });
    note(300, 400, '라벨 카디널리티는 그대로', fade(u, 2.0), { 'text-anchor': 'middle', fill: GOOD }); }

  // ---------- 4. LogQL ----------
  const STREAMS = [['checkout', 'prod'], ['checkout', 'stage'], ['payment', 'prod'], ['cart', 'prod'], ['checkout', 'prod'], ['search', 'prod'], ['payment', 'stage']];
  const LINES = ['payment gateway timeout', 'retry exhausted (3/3)', 'slow query 1.2s'];
  function streamRows(sel, o) { o = o || {};
    STREAMS.forEach(([s, e], i) => { const y = 86 + i * 42, on = sel(s, e, i), op = on ? 1 : (o.dim ?? 1);
      mono(40, y + 5, `{service_name="${s}", env="${e}"}`, { 'font-size': 13.5, fill: on ? ACC : MUT, 'font-weight': on ? 700 : 500, opacity: op });
      for (let j = 0; j < 14; j++) el('rect', { x: 390 + j * 38, y: y - 10, width: 30, height: 18, rx: 3, fill: o.hot && o.hot(i, j) ? BAD : on ? ACCBG : SOFT, stroke: on ? ACC : GRID, 'stroke-width': 1, opacity: op }); }); }
  function s4(t, c) { const { k, u } = c;
    const isSel = (s, e) => s === 'checkout' && e === 'prod';
    if (k === 0) { spans(40, 46, [['{service_name="checkout", deployment_environment="prod"}', { fill: ACC, 'font-weight': 800 }]], { 'font-size': 15, opacity: fade(u, 0.1) });
      streamRows((s, e) => (u < 1.0 ? true : isSel(s, e)), { dim: 1 - 0.75 * E(u, 1.0, 1.8) });
      note(480, 400, '인덱스로 스트림부터 좁힌다 — 빠르다', fade(u, 2.0), { 'text-anchor': 'middle', fill: ACC }); return; }
    if (k === 1) { spans(40, 46, [['{service_name="checkout"}', { fill: ACC, 'font-weight': 800 }], [' |= "error" | json | status >= 500', { fill: WARN, 'font-weight': 800 }]], { 'font-size': 15 });
      const scan = E(u, 0.3, 2.2) * 14;
      streamRows((s) => s === 'checkout', { dim: 0.25, hot: (i, j) => STREAMS[i][0] === 'checkout' && j < scan && (i * 3 + j * 5) % 7 === 0 });
      const sx = 390 + scan * 38; el('line', { x1: sx, y1: 70, x2: sx, y2: 370, stroke: WARN, 'stroke-width': 2.5, opacity: u < 2.3 ? 1 : 0 });
      note(480, 404, '여기부터는 본문을 훑는다 — 좁혀 놨으니 감당된다', fade(u, 2.2), { 'text-anchor': 'middle', fill: WARN, 'font-size': 14.5 }); return; }
    if (k === 2) { spans(40, 46, [['{service_name="checkout"} ', { fill: ACC, 'font-weight': 800 }], ['| trace_id="4bf92f…4736"', { fill: INFO, 'font-weight': 800 }]], { 'font-size': 15 });
      LINES.forEach((l, i) => { const y = 130 + i * 70, s = pop(u, 0.5 + i * 0.4);
        card(480, y, 760, 50, { rx: 8, stroke: INFO, sw: 2, s }); mono(120, y + 5, l, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.4) });
        tag(760, y, 'trace_id ' + TSHORT, INFO, s); });
      note(480, 380, '라벨이 아니어도 structured_metadata로 집어낸다', fade(u, 2.0), { 'text-anchor': 'middle', fill: INFO }); return; }
    if (k === 3) { spans(40, 46, [['sum(rate(', { fill: GOOD, 'font-weight': 800 }], ['{service_name="checkout"} |= "error"', { fill: ACC }], [' [5m])) by (severity_text)', { fill: GOOD, 'font-weight': 800 }]], { 'font-size': 15 });
      const ax = R.axes(90, 90, 760, 250, { x: [0, 12], y: [0, 10], xl: '시간' });
      [[[0, 2], [2, 3], [4, 2.5], [6, 6], [8, 7.5], [10, 4], [12, 3]], [[0, 1], [2, 1.2], [4, 1], [6, 2], [8, 2.5], [10, 1.5], [12, 1.2]]].forEach((pts, i) => R.line(ax, pts, E(u, 0.3 + i * 0.4, 1.6 + i * 0.4), i ? WARN : BAD, { sw: 3 }));
      tag(820, 110, 'ERROR', BAD, pop(u, 1.6)); tag(820, 150, 'WARN', WARN, pop(u, 1.9));
      note(470, 400, '로그 스트림이 시계열이 된다 — 대시보드·알림에 바로', fade(u, 2.2), { 'text-anchor': 'middle', 'font-size': 14.5 }); return; }
    // k4: 라벨 없는 전체 스캔
    spans(40, 46, [['{} ', { fill: BAD, 'font-weight': 800 }], ['|= "error"', { fill: WARN, 'font-weight': 800 }], ['   ← 라벨 셀렉터 없음', { fill: BAD }]], { 'font-size': 15 });
    const scan = E(u, 0.3, 2.4) * 14; streamRows(() => true, { hot: (i, j) => j < scan });
    note(480, 404, '모든 스트림을 훑는다 — 순서가 곧 성능', fade(u, 2.0), { 'text-anchor': 'middle', fill: BAD }); }

  // ---------- 5. Grafana 왕복 ----------
  function logPanel(x, y, w, k, u, o) { o = o || {}; el('rect', { x, y, width: w, height: 190, rx: 10, fill: PANEL, stroke: o.stroke || WARN, 'stroke-width': 2 });
    tx(x + 14, y + 24, 'Explore · Loki', { 'font-size': 14, 'font-weight': 800, fill: WARN });
    LINES.forEach((l, i) => { const yy = y + 56 + i * 40; mono(x + 14, yy, 'ERROR ' + l, { 'font-size': 13.5, fill: i < 2 ? BAD : WARN, opacity: o.op ?? 1 }); }); }
  function s5(t, c) { const { k, u } = c;
    if (k === 4) {   // 세 신호, trace_id 로 잇기
      lbl(480, 40, '같은 trace_id가 셋을 잇는다', 1, { 'font-size': 17 });
      const N = { L: [190, 300, 'Loki · 로그', WARN], T: [770, 300, 'Tempo · 트레이스', INFO], M: [480, 120, 'Prometheus·Mimir · 메트릭', GOOD] };
      Object.values(N).forEach(([x, y, n, cl], i) => card(x, y, 250, 60, { rx: 12, stroke: cl, sw: 2.4, text: n, fs: 15, color: cl, s: pop(u, 0.2 + i * 0.2) }));
      card(480, 232, tw(TSHORT, 15) + 30, 36, { rx: 18, stroke: INK, sw: 2, fill: WARNBG, text: TSHORT, fs: 15, mono: true, fw: 800, s: pop(u, 0.8) });
      grow(316, 290, 664, 290, E(u, 1.0, 1.5), ACC, { sw: 3 }); mono(480, 278, 'derived field →', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      grow(664, 318, 316, 318, E(u, 1.5, 2.0), ACC, { sw: 3 }); mono(480, 346, '← tracesToLogsV2', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      grow(560, 152, 740, 268, E(u, 2.0, 2.5), MUT, { dash: '6 5' }); tx(700, 190, 'exemplar (IV-1-3)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.3) });
      note(480, 404, '에러 로그 → 그 요청의 트레이스 → 관련 로그를 몇 초 만에', fade(u, 2.3), { 'text-anchor': 'middle', 'font-size': 14.5 }); return; }
    logPanel(40, 80, 440, k, u);
    tag(260, 56, 'datasource: Loki · uid loki', WARN, k === 0 ? pop(u, 0.3) : 1);
    if (k === 0) { cross(620, 175, 12, pop(u, 1.4)); note(650, 181, '아직 트레이스로 갈 길이 없다', fade(u, 1.5), { fill: MUT }); return; }
    // derived field
    const df = k === 1 ? E(u, 0.3, 1.2) : 1;
    el('rect', { x: 40, y: 290, width: 440, height: 70, rx: 8, fill: SOFT, stroke: GRID, opacity: df });
    spans(56, 316, [['trace_id', { fill: INFO, 'font-weight': 800 }], ['  (structured_metadata)', { fill: MUT }]], { 'font-size': 14, opacity: df });
    spans(56, 344, [['→ TraceID', { fill: ACC, 'font-weight': 800 }], ['  matcherType: label', { fill: MUT }]], { 'font-size': 14, opacity: k === 1 ? fade(u, 1.2) : 1 });
    if (k === 1) { tag(700, 200, TSHORT, INFO, pop(u, 1.6)); note(700, 250, '이름으로 찾는다', fade(u, 2.0), { 'text-anchor': 'middle', fill: INFO }); return; }
    // 링크 → Tempo
    card(390, 330, 120, 32, { rx: 16, stroke: ACC, fill: ACC, text: 'Tempo ↗', fs: 14, color: PANEL, s: k === 2 ? pop(u, 0.3) : 1 });
    if (k === 2) { grow(452, 330, 640, 230, E(u, 0.8, 1.4), ACC, { sw: 2.5 }); mono(700, 160, 'url: "$${__value.raw}"', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.2), 'text-anchor': 'middle' });
      tx(700, 186, '프로비저닝 파일에선 $ 두 번', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      mono(700, 260, 'datasourceUid: tempo', { 'font-size': 14.5, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); return; }
    // k3: Tempo 등록, 트레이스 열림
    el('rect', { x: 560, y: 80, width: 370, height: 260, rx: 10, fill: PANEL, stroke: INFO, 'stroke-width': 2, opacity: fade(u, 0.2) });
    tx(576, 106, 'Tempo · uid tempo · :3200', { 'font-size': 14, 'font-weight': 800, fill: INFO, opacity: fade(u, 0.3) });
    [[0, 300], [20, 240], [40, 110], [150, 80]].forEach(([s, w], i) => { const g = E(u, 0.6 + i * 0.2, 1.0 + i * 0.2); el('rect', { x: 580 + s, y: 130 + i * 44, width: w * g, height: 26, rx: 4, fill: i === 2 ? BAD : INFO, opacity: i === 2 ? 0.9 : 0.45 }); });
    grow(452, 330, 556, 250, 1, ACC, { sw: 2.5 });
    note(745, 380, '링크 목적지 uid가 실제로 있어야 산다', fade(u, 1.6), { 'text-anchor': 'middle', fill: INFO, 'font-size': 14 }); }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'Collector에서 Loki 3.x로 로그를 보낼 때 맞는 exporter 설정은 무엇인가?',
      o: ['lokiexporter에 /loki/api/v1/push', 'otlphttp exporter에 http://loki:3100/otlp', 'prometheusremotewrite에 /api/v1/write'], a: 1,
      why: 'lokiexporter는 deprecated를 거쳐 contrib v0.131.0에서 빠졌다. otlphttp가 /v1/logs를 붙여 /otlp/v1/logs로 보낸다.' },
    { q: 'Loki에서 라벨(인덱스)로 올리기에 알맞은 속성은 무엇인가?',
      o: ['trace_id', 'user.id', 'service.name'], a: 2,
      why: '라벨은 값의 종류가 적은 것만 둔다. trace_id·user.id처럼 값이 무한한 것은 structured_metadata로 둔다.' },
    { q: 'OTLP로 받은 로그의 trace_id를 Loki는 어디에 두나?',
      o: ['structured_metadata에 자동으로 둔다', '라벨로 자동 승격한다', 'transform으로 옮기지 않으면 버린다'], a: 0,
      why: 'Loki의 /otlp 수신은 trace_id·span_id·severity_text를 structured_metadata로 저장한다. 그래서 라벨 카디널리티는 그대로다.' },
    { q: 'LogQL에서 성능을 지키는 쿼리 순서로 맞는 것은?',
      o: ['|= "error" 로 본문부터 훑고 라벨은 생략', '라벨 셀렉터로 스트림을 좁힌 뒤 |= 필터로 본문을 훑기', 'rate로 감싼 다음 라벨을 붙이기'], a: 1,
      why: '중괄호 안 라벨 셀렉터만 인덱스를 탄다. 라벨 없이 필터만 쓰면 모든 스트림을 훑는다.' },
    { q: 'Tempo의 tracesToLogsV2 링크가 동작하지 않는다. datasourceUid: loki와 함께 확인할 것은?',
      o: ['Loki 데이터소스에 uid: loki가 정말 있는지', 'Loki의 max_label_names_per_series', 'batch의 send_batch_size'], a: 0,
      why: 'datasourceUid는 상대 데이터소스의 uid와 같아야 한다. 원래 코드에는 Loki 쪽 uid가 없어 uid: loki를 넣었다.' },
  ];

  const summary = [
    '로그도 OTLP로 보내고, Loki 3.x는 /otlp 주소로 받으니 lokiexporter는 쓰지 않는다.',
    'Loki는 본문 대신 라벨만 인덱싱하므로 라벨은 service.name처럼 종류가 적은 값만 둔다.',
    'trace_id·span_id는 structured_metadata로 저장돼 라벨을 늘리지 않고도 찾을 수 있다.',
    'Grafana에서 derived field와 tracesToLogsV2로 로그와 트레이스를 오간다.',
  ];
  const review = [
    { q: '배포 뒤 Loki 쿼리가 눈에 띄게 느려지고 스트림 수가 폭증했다. 먼저 의심할 것은?',
      o: ['batch 크기를 1024로 둔 것', 'trace_id나 user_id를 index_label로 올린 것', 'retry_on_failure를 켠 것'], a: 1,
      why: '값이 무한한 속성을 라벨로 올리면 요청마다 스트림이 생긴다. 이런 값은 structured_metadata에 둔다.' },
    { q: '에러 로그에서 Tempo 링크를 눌렀더니 빈 화면이 뜬다. derived field에서 먼저 볼 것은?',
      o: ['url을 $${__value.raw}처럼 $ 두 번으로 적었는지', 'LogQL에 rate를 씌웠는지', 'memory_limiter 상한이 512MiB 인지'], a: 0,
      why: '프로비저닝 파일은 $ 를 환경변수로 풀어 ${__value.raw}가 빈 값이 된다. $$ 로 적어야 그대로 남는다.' },
    { q: '특정 요청 하나의 로그만 모으려는데 trace_id는 라벨이 아니다. 알맞은 쿼리는?',
      o: ['{trace_id="…"} 라벨 셀렉터', '{} |= "…" 로 전체 본문 검색', '{service_name="checkout"} | trace_id="…"'], a: 2,
      why: '라벨로 스트림을 먼저 좁힌 뒤 structured_metadata의 trace_id로 거른다. 전체 스캔 없이 한 요청만 집어낸다.' },
  ];

  R.page({ title: 'Loki — 로그 백엔드와 LGTM 상관', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
