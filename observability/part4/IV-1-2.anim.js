/* IV-1-2 OpenTelemetry 표준 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, lock, snippet, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;

  // 1. OTLP 메시지 — 바깥에서 안으로
  const SIG = [['Trace', ACC, 'resourceSpans'], ['Metrics', WARN, 'resourceMetrics'], ['Logs', INFO, 'resourceLogs']];
  function s1(t, c) { const { k, u } = c;
    // 왼쪽: 세 신호가 하나의 OTLP 로
    SIG.forEach(([s, col, res], i) => { const y = 80 + i * 66, sc = k === 0 ? pop(u, 0.2 + i * 0.25) : 1, w = k === 5 ? 190 : 120;
      card(130, y, w, 44, { rx: 10, text: k === 5 ? res : s, fs: k === 5 ? 14 : 16, mono: k === 5, stroke: col, color: col, fw: 800, s: sc });
      grow(130, y + 22, 130, 268, k === 0 ? E(u, 0.9, 1.6) : 1, GRID, { plain: true }); });
    card(130, 292, 150, 48, { rx: 24, text: 'OTLP', fs: 18, fw: 800, fill: INK, stroke: 'none', color: PANEL, s: k === 0 ? pop(u, 1.4) : 1 });
    pill(80, 350, 'gRPC :4317', INK, k === 0 ? pop(u, 1.8) : 1, { mono: true, fs: 13.5 }); pill(190, 388, 'HTTP :4318', INK, k === 0 ? pop(u, 2.0) : 1, { mono: true, fs: 13.5 });
    if (k === 5) { tx(130, 30, '세 신호가 같은 틀', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.3) }); }
    // 오른쪽: resourceSpans ⊃ resource / scopeSpans ⊃ span
    zone(300, 24, 630, 384, 'resourceSpans', { fill: SOFT, color: INK });
    if (k >= 1) { const op = k === 1 ? fade(u, 0.2) : 1; zone(318, 52, 594, 78, 'resource — 누가 보냈나', { fill: PANEL, stroke: k === 1 ? ACC : GRID, op });
      mono(334, 98, 'service.name = "checkout-api"', { 'font-size': 14, fill: INK, opacity: k === 1 ? fade(u, 0.7) : 1 });
      mono(334, 120, 'deployment.environment = "prod"', { 'font-size': 14, fill: INK, opacity: k === 1 ? fade(u, 1.1) : 1 }); }
    if (k >= 2) { const op = k === 2 ? fade(u, 0.2) : 1; zone(318, 142, 594, 256, 'scopeSpans', { fill: PANEL, stroke: GRID, op });
      mono(334, 186, 'scope: opentelemetry.instrumentation.fastapi 0.45b0', { 'font-size': 13.5, fill: MUT, opacity: op });
      el('rect', { x: 334, y: 198, width: 562, height: 192, rx: 8, fill: 'none', stroke: k === 2 ? ACC : GRID, 'stroke-width': 2, opacity: op });
      mono(350, 224, 'traceId 5b8aa5a2d2c872e8321cf37308d69df2', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: k === 2 ? fade(u, 0.8) : 1 });
      mono(350, 248, 'spanId  051581bf3cb55c13 · name "POST /checkout"', { 'font-size': 14, fill: INK, opacity: k === 2 ? fade(u, 1.2) : 1 }); }
    if (k >= 3) { const g = k === 3 ? E(u, 0.6, 1.8) : 1;
      pill(430, 278, 'SPAN_KIND_SERVER', INFO, k === 3 ? pop(u, 0.2) : 1, { mono: true, fs: 13.5 });
      el('rect', { x: 560, y: 268, width: 250 * g, height: 20, rx: 4, fill: ACC, opacity: 0.85 });
      mono(560, 304, '…800000000000', { 'font-size': 13.5, fill: MUT }); mono(810, 304, '…800142000000', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      mono(820, 284, Math.round(142 * g) + 'ms', { 'font-size': 15, 'font-weight': 800, fill: ACC }); }
    if (k >= 4) { [['http.method', '"POST"'], ['http.status_code', '200']].forEach(([a, v], i) => {
        mono(350, 334 + i * 22, a + ' = ' + v, { 'font-size': 14, fill: INK, opacity: k === 4 ? fade(u, 0.3 + i * 0.4) : 1 }); });
      pill(780, 344, 'STATUS_CODE_OK', GOOD, k === 4 ? pop(u, 1.3) : 1, { mono: true, fs: 13.5 }); }
    if (k === 5) { const s = pop(u, 1.2); pill(640, 370, '벤더 전용 포맷', MUT, s, { fs: 14 }); cross(640 + tw('벤더 전용 포맷', 14) / 2 + 26, 370, 10, s); } }

  // 2. SDK 자동 계측
  const PKG = ['opentelemetry-distro', 'opentelemetry-exporter-otlp', 'opentelemetry-instrumentation-fastapi', 'opentelemetry-instrumentation-requests', 'opentelemetry-instrumentation-sqlalchemy'];
  const INS = ['FastAPIInstrumentor', 'RequestsInstrumentor', 'SQLAlchemyInstrumentor'];
  const SP = [['POST /checkout', 'SERVER', ACC, 0, 1.0], ['GET http://cart …', 'requests', INFO, 0.1, 0.35], ['SELECT …', 'SQLAlchemy', GOOD, 0.45, 0.3]];
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { zone(40, 30, 480, 210, 'pip install', { fill: SOFT });
      PKG.forEach((s, i) => { const f = E(u, 0.2 + i * 0.3, 0.7 + i * 0.3), y = 76 + i * 34, x = lerp(160, 60, f);
        mono(x, y, s, { 'font-size': 14, fill: i < 2 ? ACC : INK, opacity: f, 'font-weight': 700 }); }); }
    else pill(150, 46, '계측 패키지 5개 설치됨', GOOD, 1, { fs: 13.5 });
    // 앱과 플러그
    if (k >= 1) { card(230, 150, 300, 84, { rx: 12, text: 'app = FastAPI()\ncheckout-api', fs: 15, mono: true, s: k === 1 ? pop(u, 0.2) : 1 });
      INS.forEach((s, i) => { const on = (i === 0 && k >= 2) || (i > 0 && k >= 3), y = 238 + i * 50, sc = k === 1 ? pop(u, 0.6 + i * 0.3) : 1;
        const plug = (i === 0 && k === 2) || (i > 0 && k === 3) ? E(u, 0.2, 0.9) : on ? 1 : 0;
        el('line', { x1: 230, y1: i ? y - 33 : 192, x2: 230, y2: y - 16, stroke: on ? GOOD : GRID, 'stroke-width': 2, 'stroke-dasharray': on ? null : '5 5', opacity: sc });
        card(230 + (1 - plug) * 24, y, 250, 34, { rx: 17, text: s, fs: 14, mono: true, stroke: on ? GOOD : MUT, color: on ? GOOD : MUT, dash: on ? null : '6 5', s: sc }); }); }
    // 자동으로 생긴 span
    if (k >= 2) { tx(500, 92, '자동으로 생긴 span', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      SP.forEach(([n, kind, col, x0, w], i) => { if (i > 0 && k < 3) return; const isNew = (i === 0 && k === 2) || (i > 0 && k === 3), g = isNew ? E(u, 0.8 + i * 0.3, 1.6 + i * 0.3) : 1, y = 118 + i * 44;
        el('rect', { x: 500 + x0 * 420, y, width: Math.max(2, 420 * w * g), height: 24, rx: 5, fill: col, opacity: 0.85 });
        mono(506 + x0 * 420, y + 17, n, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL, opacity: g > 0.6 ? 1 : 0 });
        if (i > 0) mono(508 + (x0 + w) * 420, y + 17, kind, { 'font-size': 13.5, fill: MUT, opacity: g });
        else mono(930, y - 6, kind, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: g }); }); }
    if (k === 4) { snippet(500, 268, ['@app.post("/checkout")', 'def checkout(order_id: str):', '    return {"ok": True}'], { fs: 14, op: fade(u, 0.2), w: 420 });
      pill(820, 388, '추적 코드 0줄', GOOD, pop(u, 1.0), { fs: 14 }); }
    if (k === 5) { ['OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317', 'OTEL_SERVICE_NAME=checkout-api', 'OTEL_TRACES_EXPORTER=otlp'].forEach((s, i) => {
        mono(500, 288 + i * 26, s, { 'font-size': 13.5, 'font-weight': i === 0 ? 700 : 400, fill: i === 0 ? ACC : INK, opacity: fade(u, 0.2 + i * 0.35) }); });
      card(820, 386, 190, 36, { rx: 18, text: 'otel-collector:4317', fs: 13.5, mono: true, stroke: ACC, color: ACC, s: pop(u, 1.4) });
      dot([[380, 150], [700, 386]], seg(u, 1.6, 2.5), ACC, 6); }
    if (k === 6) { terminal(500, 262, 430, 70, ['$ opentelemetry-instrument uvicorn app:app'], seg(u, 0.1, 0.9), { fs: 13.5 });
      [['Python', 'opentelemetry-instrument'], ['Java', '-javaagent:…javaagent.jar'], ['Go', 'otel-go SDK']].forEach(([a, b], i) => { const y = 354 + i * 23, s = fade(u, 1.0 + i * 0.3);
        tx(500, y, a, { 'font-size': 14, 'font-weight': 800, opacity: s }); mono(570, y, b, { 'font-size': 13.5, fill: MUT, opacity: s }); });
      pill(880, 370, 'OTLP', INK, pop(u, 2.0), { fs: 14 }); } }

  // 3. Collector 파이프라인
  const PX = [300, 440, 580, 720], PN = ['memory_limiter', 'resource', 'tail_sampling', 'batch'];
  const SHOW = [[], [0, 3], [0, 1, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]];
  const EX = [['otlp/jaeger', 150, ACC], ['otlp/tempo', 210, ACC], ['prometheus', 340, WARN]];
  function s3(t, c) { const { k, u } = c, Y = 230, has = SHOW[k];
    card(110, Y, 150, 76, { rx: 12, text: 'otlp\n:4317 · :4318', fs: 14.5, mono: true, stroke: k === 0 ? ACC : INK, s: k === 0 ? pop(u, 0.2) : 1 });
    lbl(110, Y - 52, 'receivers', 1, { fill: MUT, 'font-size': 15 });
    if (k === 0) { for (let i = 0; i < 6; i++) dot([[0, Y - 20 + (i % 3) * 20], [34, Y]], ((t * 0.7 + i / 6) % 1), ACC, 5);
      tx(300, 80, 'SDK 들이 OTLP로 push 한다', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.6) }); }
    if (k >= 1) lbl(510, Y - 52, 'processors', 1, { fill: MUT, 'font-size': 15 });
    has.forEach((j) => { const isNew = SHOW[k - 1] && !SHOW[k - 1].includes(j), s = isNew ? pop(u, 0.2) : 1, hot = (k === 1 && (j === 0 || j === 3)) || (k === 2 && j === 1) || (k === 3 && j === 2);
      card(PX[j], Y, 128, 46, { rx: 8, text: PN[j], fs: 13.5, mono: true, stroke: hot ? ACC : INK, color: hot ? ACC : INK, s, sw: hot ? 2.5 : 2 });
      if (k >= 5) { el('circle', { cx: PX[j] - 56, cy: Y - 30, r: 11, fill: INK, opacity: k === 5 ? fade(u, 0.3 + j * 0.25) : 1 }); tx(PX[j] - 56, Y - 25, String(j + 1), { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: PANEL, opacity: k === 5 ? fade(u, 0.3 + j * 0.25) : 1 }); } });
    if (k === 1) { // batch 512 / 5s, memory_limiter 400MiB
      const f = E(u, 0.3, 2.0); for (let i = 0; i < 16; i++) el('rect', { x: 560 + (i % 8) * 24, y: 64 + Math.floor(i / 8) * 24, width: 20, height: 20, rx: 3, fill: i < f * 16 ? ACC : SOFT });
      mono(560, 132, 'send_batch_size 512 · timeout 5s', { 'font-size': 13.5, fill: INK, opacity: fade(u, 1.2) });
      el('rect', { x: 230, y: 74, width: 220, height: 18, rx: 4, fill: SOFT }); el('rect', { x: 230, y: 74, width: 220 * 0.7 * f, height: 18, rx: 4, fill: WARN });
      el('line', { x1: 230 + 220 * 0.85, y1: 66, x2: 230 + 220 * 0.85, y2: 100, stroke: BAD, 'stroke-width': 2.5 });
      mono(230, 120, 'limit_mib 400 · 1s마다 확인', { 'font-size': 13.5, fill: INK, opacity: fade(u, 1.0) }); }
    if (k === 2) { pill(330, 90, 'span', INK, 1, { mono: true, fs: 14 }); fly(380, 90, 560, 90, seg(u, 0.3, 1.2), 'span', { mono: true, fill: INK });
      if (u > 1.2) pill(560, 90, 'span + cluster=prod-seoul', ACC, pop(u, 1.2), { mono: true, fs: 14 });
      sub(560, 132, '앱은 몰라도 되는 값을 지나가는 길에 붙인다', fade(u, 1.6)); }
    if (k === 3) { // 끝난 trace 를 보고 고른다
      const TR = [[0.4, 0], [0.9, 1], [0.6, 0], [0.75, 0], [0.3, 0], [0.62, 2]];   // 길이 비율(창 대비), 0=정상 1=에러 2=느림
      const X0 = 230, W = 500, th = 0.55; el('line', { x1: X0 + W * th, y1: 34, x2: X0 + W * th, y2: 160, stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      mono(X0 + W * th + 6, 46, '500ms', { 'font-size': 13.5, fill: WARN, 'font-weight': 700 });
      TR.forEach(([w, kind], i) => { const keep = kind === 1 || w > th, y = 50 + i * 18, drop = keep ? 0 : E(u, 1.4, 2.2);
        el('rect', { x: X0, y: y + drop * 30, width: W * w, height: 12, rx: 3, fill: kind === 1 ? BAD : keep ? WARN : OFF, opacity: (1 - drop) * fade(u, 0.1 + i * 0.12) }); });
      tx(X0 + W + 20, 80, '에러 · 느린 것만', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) });
      tx(X0 + W + 20, 102, '남긴다', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) }); }
    // 선
    const last = has.length ? PX[Math.max(...has)] + 64 : 185;
    if (has.length) { const xs = [185].concat(has.map((j) => PX[j])); xs.slice(1).forEach((x, i) => grow(xs[i] + (i ? 64 : 0), Y, x - 66, Y, 1, MUT)); }
    if (k >= 4) { EX.forEach(([n, y, col], i) => { if (i === 2 && k < 6 && false) return; const s = k === 4 ? pop(u, 0.2 + i * 0.3) : 1;
        card(870, y, 120, 40, { rx: 8, text: n, fs: 13.5, mono: true, stroke: col, color: col, s }); });
      lbl(870, 116, 'exporters', 1, { fill: MUT, 'font-size': 15 });
      [150, 210].forEach((y, i) => grow(last + 2, Y, 808, y, k === 4 ? E(u, 0.8, 1.4) : 1, ACC));
      sub(870, 378, ':8889에서 긁어 간다', k === 4 ? fade(u, 1.4) : 1); }
    if (k === 5) for (let i = 0; i < 8; i++) dot([[34, Y], [last, Y], [808, i % 2 ? 210 : 150]], ((t * 0.5 + i / 8) % 1), ACC, 5);
    if (k === 6) { const MY = 340; grow(110, Y + 38, 110, MY - 4, E(u, 0.2, 0.7), WARN, { plain: true }); grow(110, MY, 436, MY, E(u, 0.6, 1.1), WARN);
      card(500, MY, 120, 44, { rx: 8, text: 'batch', fs: 14, mono: true, stroke: WARN, color: WARN, s: pop(u, 0.9) });
      grow(562, MY, 806, MY, E(u, 1.2, 1.7), WARN); lbl(300, MY - 14, 'metrics', fade(u, 0.5), { fill: WARN, 'font-size': 15 });
      for (let i = 0; i < 4; i++) dot([[110, Y + 38], [110, MY], [806, MY]], seg(u, 1.6 + i * 0.2, 2.6 + i * 0.1), WARN, 5); } }

  // 4. exporter 만 갈아 끼우기
  const BE = [['Jaeger', 'OSS', 'jaeger:4317', 'otlp/jaeger'], ['Tempo', 'OSS', 'tempo-distributor:4317', 'otlp/tempo'], ['Datadog', 'SaaS', 'site: datadoghq.com', 'datadog'], ['New Relic', 'SaaS', 'otlp.nr-data.net:4317', 'otlp/newrelic']];
  function s4(t, c) { const { k, u } = c;
    [['앱 코드', 80], ['OTel SDK', 170], ['Collector', 260]].forEach(([s, y], i) => {
      card(120, y, 170, 50, { rx: 10, text: s, fs: 16, fw: 800, stroke: k === 0 ? MUT : INK, color: k === 0 ? MUT : INK });
      if (i < 2) el('line', { x1: 120, y1: y + 25, x2: 120, y2: y + 65, stroke: GRID, 'stroke-width': 2.5 });
      if (k === 0 || k === 6) { const s2_ = pop(u, 0.3 + i * 0.25); check(225, y, 11, s2_); } });
    if (k === 0) tx(120, 330, '그대로 둔다', { 'font-size': 15, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.1) });
    zone(300, 40, 260, 350, 'exporters:', { fill: k === 0 ? ACCBG : SOFT, stroke: k === 0 ? ACC : 'none', color: INK });
    el('line', { x1: 205, y1: 260, x2: 300, y2: 260, stroke: GRID, 'stroke-width': 2.5 });
    BE.forEach(([n, ty, ep, ex], i) => { const on = k >= i + 1, y = 86 + i * 86, isNew = k === i + 1, s = isNew ? pop(u, 0.2) : 1;
      if (!on) { card(790, y, 250, 64, { rx: 10, text: n, fs: 15, stroke: GRID, color: OFF, dash: '6 5' }); return; }
      mono(320, y + 5, ex, { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: isNew ? fade(u, 0.2) : 1 });
      const live = k !== 5 || i < 3;
      grow(470, y, 662, y, isNew ? E(u, 0.6, 1.3) : 1, live ? ACC : GRID, { dash: k === 5 && !live ? '5 5' : null });
      card(790, y, 250, 64, { rx: 10, stroke: ty === 'SaaS' ? WARN : ACC, sw: 2.2, s, op: k === 5 && !live ? 0.45 : 1 });
      tx(680, y - 4, n, { 'font-size': 16, 'font-weight': 800, opacity: (isNew ? fade(u, 0.4) : 1) * (k === 5 && !live ? 0.45 : 1) });
      mono(900, y - 4, ty, { 'font-size': 13.5, fill: ty === 'SaaS' ? WARN : ACC, 'text-anchor': 'end', 'font-weight': 700, opacity: isNew ? fade(u, 0.4) : 1 });
      mono(680, y + 20, ep, { 'font-size': 13.5, fill: MUT, opacity: isNew ? fade(u, 0.6) : 1 });
      if (i === 2 && k >= 3) { lock(330, y + 34, true, WARN, 0.7); mono(346, y + 40, '${env:DD_API_KEY}', { 'font-size': 13.5, fill: WARN, opacity: k === 3 ? fade(u, 1.0) : 1 }); }
      if (i === 3 && k >= 4) { lock(330, y + 34, true, WARN, 0.7); mono(346, y + 40, 'api-key 헤더', { 'font-size': 13.5, fill: WARN, opacity: k === 4 ? fade(u, 1.0) : 1 }); } });
    if (k === 2) sub(430, 400, 'Jaeger와 설정 모양이 같다', fade(u, 1.4), { 'font-weight': 700, fill: INK });
    if (k === 5) { for (let i = 0; i < 9; i++) { const j = i % 3, y = 86 + j * 86; dot([[205, 260], [300, 260], [470, y], [662, y]], ((t * 0.45 + i / 9) % 1), ACC, 5); }
      sub(430, 400, 'exporters: [otlp/jaeger, otlp/tempo, datadog]', fade(u, 0.4), { class: 'mono', fill: INK }); }
    if (k === 6) banner(650, 404, '벤더 교체 = exporters 한 줄 · 앱 코드 0줄', pop(u, 0.9)); }

  const quiz = [
    { q: 'OTLP 메시지에서 "이 텔레메트리를 누가 보냈는가"를 담는 곳은 무엇인가?',
      o: ['span의 attributes', 'resource의 service.name 같은 속성', 'span의 status 코드'], a: 1,
      why: '메시지 맨 바깥 resource에 service.name=checkout-api, deployment.environment=prod가 들어간다. 그 안쪽 scope와 span은 무엇을 했는지를 담는다.' },
    { q: 'opentelemetry-instrument로 앱을 띄울 때 span을 보낼 Collector 주소는 어디서 정하는가?',
      o: ['OTEL_EXPORTER_OTLP_ENDPOINT 같은 환경 변수', '핸들러 안의 trace 코드', 'FastAPI 라우터 데코레이터'], a: 0,
      why: '자동 계측은 코드 대신 환경 변수로 exporter를 켠다. 이 장에서는 http://otel-collector:4317을 가리킨다.' },
    { q: 'Collector의 tail_sampling이 trace를 남길지 정하는 때는 언제인가?',
      o: ['span이 하나 생길 때마다 바로', 'SDK가 요청을 받기 전에', 'trace가 끝난 뒤 에러이거나 500ms를 넘었는지 보고'], a: 2,
      why: 'tail 방식은 trace 전체를 모은 뒤 판단한다. 그래서 status ERROR나 500ms 초과 같은 결과 조건을 쓸 수 있다.' },
    { q: 'Jaeger에서 Tempo로 백엔드를 옮길 때 고치는 곳은 무엇인가?',
      o: ['모든 서비스의 앱 코드와 SDK', 'Collector 설정의 exporters와 pipeline 목록', 'Prometheus 알람 규칙'], a: 1,
      why: '앱과 SDK는 OTLP로 Collector에만 보낸다. 어디로 내보낼지는 Collector의 exporters 블록이 정한다.' },
  ];

  const summary = [
    'OTLP는 trace와 metric, log를 같은 protobuf 형식으로 gRPC 4317이나 HTTP 4318로 보낸다.',
    '언어별 SDK와 자동 계측을 켜면 핸들러에 추적 코드가 없어도 HTTP와 SQL 호출이 span이 된다.',
    'Collector는 받고 가공하고 내보내며, processors에 적은 순서대로 span을 처리한다.',
    '백엔드를 바꿀 때는 Collector의 exporters만 고친다. 여러 곳에 함께 보내며 옮길 수도 있다.',
  ];
  const review = [
    { q: 'Collector 메모리가 계속 늘다가 프로세스가 죽었다. 먼저 확인할 설정은?',
      o: ['memory_limiter가 processors 맨 앞에 있는지', 'exporter 이름의 철자', 'OTEL_SERVICE_NAME 값'], a: 0,
      why: 'memory_limiter는 limit_mib(이 장에서는 400MiB)를 넘으면 데이터를 받지 않아 Collector를 지킨다. 맨 앞에 있어야 뒤 단계가 쌓기 전에 막는다.' },
    { q: 'Datadog로 옮기기 전에 한 달 동안 Jaeger와 결과를 나란히 보고 싶다. 알맞은 방법은?',
      o: ['서비스마다 Datadog 전용 SDK를 새로 넣는다', 'traces 파이프라인 exporters에 otlp/jaeger와 datadog를 함께 적는다', 'Jaeger를 먼저 끄고 Datadog를 켠다'], a: 1,
      why: '파이프라인에 exporter를 여러 개 적으면 같은 trace가 동시에 나간다. 비교가 끝나면 한쪽만 지우면 된다.' },
    { q: '앱을 opentelemetry-instrument로 띄웠는데 Collector에 span이 오지 않는다. 먼저 의심할 것은?',
      o: ['핸들러에 with tracer 코드가 없어서', 'tail_sampling이 들어오기도 전에 지워서', 'OTEL_EXPORTER_OTLP_ENDPOINT가 Collector 주소가 아니어서'], a: 2,
      why: '자동 계측은 span을 만들 뿐이고 보낼 곳은 환경 변수가 정한다. 주소가 틀리면 receivers의 4317에 닿지 않는다.' },
  ];

  R.page({ title: 'OpenTelemetry — 공용 콘센트', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
