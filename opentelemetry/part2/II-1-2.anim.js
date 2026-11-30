/* II-1-2 SDK 구조 (Provider/Processor/Exporter) — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: SDK 안의 길 tracer → SpanProcessor(큐) → Exporter → Collector. span 은 작은 카드로 흐른다.
 * 숫자: 페이지 코드 값(2048 · 512 · 5000ms · collector:4317 · 1.4.2 · 10%)과 opentelemetry-sdk 1.45.2 실행 결과
 *   - provider 미등록: NonRecordingSpan, is_recording False, trace_id 0
 *   - export 1회 20ms 인 exporter 로 span 100개: Simple 은 앱 스레드 2049ms·export 100번, Batch 는 5ms·export 1번
 *   - 배치 512 기본값: 511개에서는 보내지 않고 512개째에 바로 보냄, 남은 3개는 5초 뒤
 *   - 큐 8·배치 4 로 줄인 실험: span 20개 중 12개 도착, 가장 오래된 s4~s11 이 밀려남
 *   - TraceIdRatioBased(0.1): 10000개 중 985개 기록
 *   - flush 없이 끝날 때 도착 0개, shutdown() 또는 force_flush() 뒤 3개 */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, terminal, clock, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 작은 span 카드
  function chip(cx, cy, s, col, o) { o = o || {}; return card(cx, cy, o.w || 44, 28, { rx: 6, text: s, fs: 13.5, mono: true, fw: 700, fill: o.fill || PANEL, stroke: col || ACC, color: col || ACC, sw: 1.8, s: o.s, op: o.op }); }
  // 파이프라인 네 칸
  const ST = [[110, 'tracer'], [360, 'SpanProcessor'], [610, 'Exporter'], [850, 'Collector']];
  function pipe(y, o) { o = o || {};
    ST.forEach(([x, n], i) => { const s = o.s ? o.s(i) : 1; if (s <= 0) return;
      card(x, y, i === 1 ? 190 : 160, 56, { rx: 10, text: o.names ? o.names[i] : n, fs: 15, fw: 700, stroke: o.hot === i ? ACC : INK, fill: o.hot === i ? ACCBG : PANEL, s, op: o.op });
      if (i < 3 && s >= 1) grow(x + (i === 1 ? 97 : 82), y, ST[i + 1][0] - (i + 1 === 1 ? 97 : 82), y, o.links ? o.links(i) : 1, MUT); }); }
  function resTag(x, y, s, o) { o = o || {}; const rows = [['service.name', 'checkout-api'], ['service.version', '1.4.2'], ['deployment.environment', 'production']];
    const n = o.n ?? 3; card(x + 160, y + 18 + 34 * 3 / 2, 330, 34 * 3 + 40, { rx: 12, stroke: ACC, sw: 2, fill: PANEL, s });
    if (s < 0.6) return; tx(x + 14, y + 22, 'Resource', { 'font-size': 14.5, 'font-weight': 800, fill: ACC });
    rows.slice(0, n).forEach(([a, b], i) => { const op = o.row ? o.row(i) : 1; mono(x + 14, y + 52 + i * 32, a, { 'font-size': 13.5, fill: MUT, opacity: op }); mono(x + 316, y + 52 + i * 32, b, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', opacity: op }); }); }

  // ---------- 1. TracerProvider ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { zone(60, 70, 380, 250, 'opentelemetry (API)', { fill: SOFT, op: fade(u, 0.1) }); zone(520, 70, 380, 250, 'opentelemetry.sdk (SDK)', { fill: ACCBG, stroke: ACC, op: fade(u, 0.6) });
      pill(250, 150, 'from opentelemetry import trace', INK, pop(u, 0.4), { mono: true, fs: 13.5 });
      sub(250, 220, '약속(인터페이스)과 아무 일도 안 하는 기본값', fade(u, 0.9), { 'font-size': 14.5 });
      ['TracerProvider', 'Resource'].forEach((n, i) => pill(710, 140 + i * 60, n, ACC, pop(u, 1.0 + i * 0.35), { mono: true, fs: 15 }));
      sub(710, 280, '실제로 span을 만들고 보내는 구현', fade(u, 1.8), { 'font-size': 14.5, fill: ACC, 'font-weight': 700 }); return; }
    // 공장
    const fx = 480, fy = 200;
    if (k === 1) { resTag(80, 70, pop(u, 0.2), { row: (i) => fade(u, 0.6 + i * 0.4) }); sub(245, 290, '앞으로 만들 모든 span에 붙을 꼬리표', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // k>=2 공장 그림
    const fac = k === 2 ? pop(u, 0.2) : 1;
    card(fx, fy, 220, 96, { rx: 12, stroke: INK, sw: 2.5, s: fac });
    if (fac > 0.6) { tx(fx, fy - 18, 'TracerProvider', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
      pill(fx, fy + 20, 'resource', ACC, k === 2 ? pop(u, 1.4) : 1, { mono: true, fs: 13.5 }); }
    if (k === 2) { fly(150, 120, fx, fy + 20, seg(u, 0.6, 1.4), 'Resource 3개 속성', { fill: ACC });
      sub(fx, fy + 80, '아직 지역 변수 provider일 뿐', fade(u, 1.9), { 'font-size': 15 }); return; }
    // 전역 자리
    const gx = 480, gy = 70;
    zone(gx - 170, gy - 30, 340, 60, null, { fill: SOFT, stroke: GRID, sw: 1.5 });
    tx(gx - 160, gy + 5, '전역', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    const sw = k === 3 ? E(u, 0.6, 1.6) : 1;
    if (sw < 1) mono(gx + 20, gy + 5 - sw * 30, 'ProxyTracerProvider (no-op)', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: 1 - sw, 'text-decoration': 'line-through' });
    if (sw > 0) mono(gx + 20, gy + 5 + (1 - sw) * 30, 'TracerProvider ✓', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 800, fill: ACC, opacity: sw });
    if (k === 3) { grow(fx, fy - 50, gx, gy + 32, seg(u, 0.3, 0.9), ACC); mono(fx + 140, 140, 'set_tracer_provider(provider)', { 'font-size': 14, fill: ACC, opacity: fade(u, 0.4) });
      sub(fx, fy + 90, '설정을 한 지점에서 통제한다', fade(u, 1.9), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 4) { const tg = pop(u, 0.4); grow(fx + 112, fy, 640, fy, seg(u, 0.2, 0.6), ACC);
      pill(760, fy, 'tracer "checkout.service"', ACC, tg, { mono: true, fs: 13.5 });
      const sp = pop(u, 1.2); card(760, 330, 330, 96, { rx: 10, stroke: ACC, s: sp, fill: PANEL });
      if (sp > 0.6) { mono(610, 302, 'span checkout', { 'font-size': 14.5, 'font-weight': 800, fill: ACC });
        [['resource.service.name', 'checkout-api'], ['resource.service.version', '1.4.2']].forEach(([a, b], i) => { mono(610, 330 + i * 24, a, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5 + i * 0.3) }); mono(910, 330 + i * 24, b, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.5 + i * 0.3) }); }); }
      sub(330, 330, '설정은 다시 넘기지 않는다', fade(u, 2.0), { 'font-size': 15 }); }
    if (k === 5) { // 등록을 빼먹으면
      el('rect', { x: 120, y: 260, width: 720, height: 130, rx: 10, fill: INK });
      [['>>> span = trace.get_tracer("checkout.service").start_span("checkout")', PANEL], ['>>> type(span).__name__        # NonRecordingSpan', 'var(--term)'], ['>>> span.is_recording()        # False', 'var(--term)'], ['>>> span.get_span_context().trace_id   # 0', 'var(--term)']]
        .forEach(([s2, col], i) => mono(140, 290 + i * 26, s2, { 'font-size': 13.5, fill: col, opacity: fade(u, 0.3 + i * 0.4) }));
      sub(480, 410, 'provider 등록 없이 실행한 결과 (SDK 1.45.2) · 에러는 없다', fade(u, 2.0), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); } }

  // ---------- 2. SpanProcessor ----------
  function lane(y, name, col) { tx(40, y + 5, name, { 'font-size': 14.5, 'font-weight': 700, fill: col || MUT }); el('line', { x1: 160, y1: y, x2: 930, y2: y, stroke: GRID, 'stroke-width': 1.5 }); }
  function s2(t, c) { const { k, u } = c;
    const col = (i) => (i === 0 ? BAD : GOOD);
    if (k <= 2) { [['SimpleSpanProcessor', '끝날 때마다 바로 · 동기', BAD], ['BatchSpanProcessor', '큐에 모아 · 백그라운드 스레드', GOOD]].forEach(([a, b], i) => {
        const cx = 250, cy = 110 + i * 110, s = k === 0 ? pop(u, 0.3 + i * 0.5) : 1; card(cx, cy, 340, 82, { rx: 12, stroke: col(i), sw: 2.2, s });
        if (s > 0.6) { mono(cx, cy - 6, a, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: col(i) }); tx(cx, cy + 22, b, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT }); } });

      if (k >= 1) { const s = k === 1 ? pop(u, 0.3) : 1; card(640, 165, 230, 82, { rx: 12, stroke: INFO, sw: 2.2, s });
        if (s > 0.6) { mono(640, 160, 'OTLPSpanExporter', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO }); tx(640, 186, '전송 방식 gRPC', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT }); }
        if (k === 1) sub(640, 236, 'processor가 넘겨줄 대상', fade(u, 1.0), { 'font-size': 14.5 }); }
      if (k === 2) { R.server(870, 165, 'collector:4317', { s: 0.8 }); grow(757, 165, 812, 165, seg(u, 0.3, 1.0), INFO);
        el('line', { x1: 425, y1: 110, x2: 523, y2: 160, stroke: MUT, 'stroke-width': 2, 'stroke-dasharray': '5 6', opacity: fade(u, 1.0) });
        el('line', { x1: 425, y1: 220, x2: 523, y2: 172, stroke: MUT, 'stroke-width': 2, 'stroke-dasharray': '5 6', opacity: fade(u, 1.0) });
        tx(470, 300, '아직 provider에 연결되지 않았다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.4) }); }
      return; }
    if (k === 3 || k === 4) { const simple = k === 3;
      tx(480, 44, '같은 span 100개 · export 한 번에 20ms 걸리는 exporter', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
      lane(120, '앱 스레드', INK); lane(230, simple ? '' : '백그라운드', MUT);
      if (simple) { const n = Math.floor(lerp(0, 24, E(u, 0.2, 2.2)));
        for (let i = 0; i < n; i++) { const x = 170 + i * 31; el('rect', { x, y: 106, width: 6, height: 28, rx: 2, fill: ACC }); el('rect', { x: x + 7, y: 106, width: 22, height: 28, rx: 3, fill: BADBG, stroke: BAD, 'stroke-width': 1.4 }); }
        sub(560, 165, '■ span 끝   ■ export 대기 (매번 막힌다)', fade(u, 0.6), { 'font-size': 14 });
        mono(900, 300, Math.round(lerp(0, 2049, E(u, 0.2, 2.3))) + ' ms', { 'font-size': 34, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' });
        tx(560, 340, 'SimpleSpanProcessor · export 100번', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) }); }
      else { const n = Math.floor(lerp(0, 100, E(u, 0.2, 1.0)));
        el('rect', { x: 170, y: 106, width: 6 + n * 0.3, height: 28, rx: 2, fill: ACC });
        const qx = 300; zone(qx, 170, 330, 40, null, { fill: SOFT, stroke: GOOD, sw: 1.8 });
        for (let i = 0; i < Math.min(n, 40); i++) el('rect', { x: qx + 6 + i * 8, y: 178, width: 6, height: 24, rx: 1, fill: GOOD, opacity: u > 1.7 ? 0.25 : 0.85 });
        tx(qx + 340, 196, n >= 100 ? '큐 100개' : '큐', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD });
        if (u > 1.6) { el('rect', { x: 700, y: 214, width: 180, height: 32, rx: 6, fill: GOODBG, stroke: GOOD, 'stroke-width': 2 }); mono(790, 235, '1 배치 · 100개', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: GOOD }); }
        mono(900, 320, Math.round(lerp(0, 5, E(u, 0.2, 1.0))) + ' ms', { 'font-size': 34, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end' });
        tx(560, 360, 'BatchSpanProcessor · export 1번', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.2) }); }
      sub(480, 400, '앱 스레드가 걸린 시간 (SDK 1.45.2로 잰 값)', fade(u, 1.6), { 'font-size': 14 });
      return; }
    if (k === 5) { // 세 손잡이
      tx(60, 52, 'BatchSpanProcessor의 세 값 (모두 Python SDK 기본값과 같다)', { 'font-size': 16, 'font-weight': 800 });
      const x0 = 80, W = 640, fill = E(u, 0.3, 1.6);
      el('rect', { x: x0, y: 90, width: W, height: 40, rx: 6, fill: SOFT, stroke: INK, 'stroke-width': 2 });
      el('rect', { x: x0, y: 90, width: W * 512 / 2048 * fill, height: 40, rx: 6, fill: ACC, opacity: 0.8 });
      [1, 2, 3].forEach((i) => el('line', { x1: x0 + W * i / 4, y1: 90, x2: x0 + W * i / 4, y2: 130, stroke: GRID, 'stroke-width': 1.5 }));
      mono(x0 + W + 14, 116, 'max_queue_size 2048', { 'font-size': 14.5, 'font-weight': 700 });
      mono(x0 + W / 8, 156, '512', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(x0 + W / 4 + 10, 156, '← max_export_batch_size: 차면 기다리지 않고 바로 보낸다', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.2) });
      clock(140, 270, 40, E(u, 1.4, 2.6), WARN, 'schedule_delay 5000ms');
      tx(210, 262, '배치가 덜 차도 5초마다 보낸다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      tx(210, 290, '실험: 511개면 0번, 512개째에 바로 1번, 남은 3개는 5초 뒤', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.9) });
      return; }
    // k6: 큐가 차면
    tx(60, 46, '큐 8칸 · 배치 4로 줄여 span 20개를 넣어 본 실험', { 'font-size': 16, 'font-weight': 800 });
    const q0 = 230, cw = 56;
    const nIn = Math.floor(lerp(0, 20, E(u, 0.2, 2.0)));
    // 먼저 s0~s3 은 배치로 떠난다
    const out1 = nIn >= 4;
    for (let i = 0; i < 4; i++) chip(760 + (i % 2) * 60, 112 + Math.floor(i / 2) * 36, 's' + i, GOOD, { op: out1 ? 1 : 0, fill: GOODBG });
    tx(790, 84, '보냄', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: out1 ? 1 : 0 });
    zone(q0 - 6, 186, 8 * (cw + 4) + 8, 56, null, { fill: SOFT, stroke: INK, sw: 2 });
    const inQ = []; for (let i = 4; i < nIn; i++) inQ.push(i);
    const keep = inQ.slice(-8), dropped = inQ.slice(0, Math.max(0, inQ.length - 8));
    keep.forEach((v, j) => chip(q0 + j * (cw + 4) + cw / 2, 214, 's' + v, ACC, { w: cw - 4 }));
    dropped.forEach((v, j) => chip(110 + (j % 4) * 50, 300 + Math.floor(j / 4) * 36, 's' + v, BAD, { w: 46, fill: BADBG }));
    if (dropped.length) tx(170, 280, '밀려나 버려짐', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle' });
    if (u > 2.1) { tx(560, 330, '도착 12개 / 버림 8개', { 'font-size': 20, 'font-weight': 800, fill: INK });
      sub(700, 362, 'Python SDK는 꽉 찬 큐에서 가장 오래된 span을 밀어낸다', 1, { 'font-size': 14 }); } }

  // ---------- 3. Exporter ----------
  function s3(t, c) { const { k, u } = c;
    const plug = (cx, cy, name, col, s) => { card(cx, cy, 210, 56, { rx: 10, stroke: col, sw: 2.2, s, text: name, mono: true, fs: 14.5, color: col });
      if (s >= 1) { el('rect', { x: cx + 105, y: cy - 12, width: 14, height: 8, fill: col }); el('rect', { x: cx + 105, y: cy + 4, width: 14, height: 8, fill: col }); } };
    if (k === 0) { plug(260, 140, 'ConsoleSpanExporter', MUT, pop(u, 0.3)); plug(260, 260, 'OTLPSpanExporter', INFO, pop(u, 0.8));
      tx(420, 145, '디버깅용', { 'font-size': 15, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.2) }); tx(420, 265, '실제 전송용', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.4) });
      sub(480, 360, '같은 span을 어디로 보낼지만 다르다', fade(u, 1.8), { 'font-size': 15 }); return; }
    if (k === 1 || k === 3) { plug(160, 200, 'OTLP', INFO, 1);
      R.server(450, 200, 'Collector :4317', { stroke: INFO });
      for (let i = 0; i < 4; i++) dot([[285, 200], [390, 200]], ((t * 0.9 + i / 4) % 1), INFO, 6);
      if (k === 1) { pill(340, 140, 'gRPC · insecure=True', INFO, pop(u, 0.5), { mono: true, fs: 13.5 }); sub(330, 300, 'insecure=True는 TLS 없이 보낸다 (내부망 전제)', fade(u, 1.2), { 'font-size': 14.5 }); }
      const bs = [['Jaeger', 120], ['Tempo', 200], ['벤더 백엔드', 280]];
      bs.forEach(([n, y], i) => { const s = k === 1 ? fade(u, 1.6) * 0.5 : pop(u, 0.4 + i * 0.35); if (s <= 0) return;
        card(780, y, 190, 50, { rx: 10, text: n, fs: 15, fw: 700, stroke: k === 3 ? GOOD : GRID, color: k === 3 ? INK : MUT, s: k === 3 ? s : 1, op: k === 1 ? s : 1 });
        if (k === 3) grow(510, 200, 682, y, fade(u, 0.4 + i * 0.35), GOOD); });
      if (k === 1) sub(780, 340, '백엔드를 바꿔도 앱 설정은 그대로', fade(u, 1.8), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      if (k === 3) { sub(480, 360, '앱은 OTLP 하나만 알고, 나눠 주는 일은 Collector가 한다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 });
        mono(160, 290, 'BatchSpanProcessor(otlp)', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 0.3) }); }
      return; }
    if (k === 2) { plug(140, 90, 'Console', MUT, 1);
      const L = ['{', '    "name": "checkout",', '    "context": { "trace_id": "0x86b4…", "span_id": "0xdf1b…" },', '    "kind": "SpanKind.INTERNAL",', '    "attributes": { "order.id": "o9" },', '    "resource": { "attributes": {', '        "telemetry.sdk.language": "python",', '        "service.name": "checkout-api" } }', '}'];
      terminal(300, 40, 640, 300, L.map((s2) => [s2, null]), lerp(0, L.length, E(u, 0.3, 2.2)), { title: 'stdout', fs: 13.5, lh: 26 });
      sub(620, 372, 'ConsoleSpanExporter 실제 출력 일부 (id는 줄임)', fade(u, 2.0), { 'font-size': 14 });
      sub(140, 160, '설정 없이 파이프라인이', fade(u, 1.0), { 'font-size': 14.5 }); sub(140, 182, '도는지 바로 본다', fade(u, 1.0), { 'font-size': 14.5 }); return; }
    // k4: exporter 없음
    card(160, 170, 170, 56, { rx: 10, text: 'tracer', fs: 15, fw: 700 });
    card(440, 170, 200, 56, { rx: 10, text: '(processor 없음)', fs: 14.5, stroke: BAD, color: BAD, dash: '6 4' });
    for (let i = 0; i < 5; i++) { const uu = seg(u, 0.2 + i * 0.35, 1.2 + i * 0.35); if (uu <= 0 || uu >= 1) continue;
      const x = lerp(250, 300, clamp(uu / 0.4)), y = 170 + (uu > 0.4 ? (uu - 0.4) * 360 : 0); chip(x, y, 'span', ACC, { op: 1 - clamp((uu - 0.6) * 2.5) }); }
    tx(700, 170, 'is_recording() = True', { 'font-size': 15, 'font-weight': 700, fill: INK, class: 'mono', opacity: fade(u, 0.8) });
    tx(700, 200, '만들어지긴 했지만 받을 곳이 없다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.0) });
    tx(700, 280, '에러 0 · 도착 0', { 'font-size': 22, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.8) }); }

  // ---------- 4. 전체 파이프라인 ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { tx(60, 50, 'Sampler: TraceIdRatioBased(0.1)', { 'font-size': 16, 'font-weight': 800, class: 'mono' });
      const pick = (i) => { const s = Math.sin((i + 3) * 12.9898) * 43758.5453; return s - Math.floor(s) < 0.1; };
      for (let i = 0; i < 100; i++) { const x = 90 + (i % 20) * 26, y = 90 + Math.floor(i / 20) * 34, on = pick(i) && u > 1.2;
        el('circle', { cx: x, cy: y, r: on ? 9 : 6, fill: on ? ACC : OFF, opacity: fade(u, 0.1 + i * 0.008) }); }
      sub(340, 280, '점 하나 = trace 하나 (그림은 예시 100개)', fade(u, 1.0), { 'font-size': 14 });
      card(780, 170, 260, 130, { rx: 12, stroke: ACC, sw: 2.2, s: pop(u, 1.4) });
      if (u > 1.6) { tx(680, 140, '실행: trace 10000개', { 'font-size': 14.5, fill: MUT }); mono(890, 200, Math.round(lerp(0, 985, E(u, 1.6, 2.5))) + '개 기록', { 'font-size': 24, 'font-weight': 800, fill: ACC, 'text-anchor': 'end' }); tx(680, 228, '약 10%', { 'font-size': 14.5, fill: MUT }); }
      sub(480, 360, '저장량은 provider의 sampler 한 곳에서 정한다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 5) { const rows = [['Trace', 'TracerProvider', 'SpanProcessor', 'SpanExporter'], ['Metric', 'MeterProvider', 'MetricReader', 'MetricExporter'], ['Log', 'LoggerProvider', 'LogRecordProcessor', 'LogRecordExporter']];
      rows.forEach((r, i) => { const yy = 110 + i * 90, s = pop(u, 0.4 + i * 0.4);
        tx(60, yy + 5, r[0], { 'font-size': 16, 'font-weight': 800, fill: i === 0 ? ACC : INK, opacity: s > 0.5 ? 1 : 0 });
        [1, 2, 3].forEach((j) => { card(150 + j * 190, yy, 180, 46, { rx: 8, text: r[j], mono: true, fs: 13.5, stroke: i === 0 ? ACC : INK, s }); if (j < 3 && s >= 1) grow(240 + j * 190, yy, 250 + j * 190, yy, 1, MUT); }); });
      sub(480, 400, '신호만 다르고 세 칸 구조는 같다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    const y = 180;
    // provider 상자
    zone(30, 70, 900, 220, k >= 2 ? 'TracerProvider (전역 등록됨)' : 'TracerProvider', { fill: k >= 2 ? ACCBG : SOFT, stroke: k >= 2 ? ACC : 'none', sw: 2 });
    pill(150, 108, 'resource', ACC, 1, { mono: true, fs: 13.5 }); pill(270, 108, 'sampler 10%', ACC, 1, { mono: true, fs: 13.5 });
    if (k === 3) { const hide = E(u, 0.3, 1.2);
      [360, 610, 850].forEach((x, i) => card(x, y + 20, i === 0 ? 190 : 160, 56, { rx: 10, stroke: MUT, dash: '6 5', fill: PANEL, sw: 1.5, text: hide < 0.5 ? ['BatchSpanProcessor', 'OTLPSpanExporter', 'Collector'][i] : '', fs: 15, color: MUT, op: 1 - hide * 0.5 }));
      card(110, y + 20, 160, 56, { rx: 10, text: 'tracer', fs: 16, fw: 800, stroke: ACC, color: ACC, sw: 2.5 });
      sub(600, 320, '앱 코드가 보는 것은 tracer 하나 · 뒤 세 칸은 감춰져 있다', fade(u, 1.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    pipe(y + 20, { s: (i) => (i === 0 ? 1 : k === 1 ? pop(u, 0.4 + i * 0.3) : 1), names: ['tracer', 'BatchSpanProcessor', 'OTLPSpanExporter', 'Collector'], hot: k === 4 ? Math.min(3, Math.floor(seg(u, 0.2, 2.4) * 4)) : null });
    if (k === 1) sub(480, 320, 'add_span_processor 한 줄로 출구가 생긴다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 2) { mono(700, 108, 'trace.set_tracer_provider(provider)', { 'font-size': 14, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      sub(480, 320, '샘플러 · 리소스 · 프로세서가 한꺼번에 적용된다', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 4) { const p = seg(u, 0.2, 2.4), xs = [110, 360, 610, 850], seg4 = p * 3, i = Math.min(2, Math.floor(seg4)), f = seg4 - i;
      if (p < 1) chip(lerp(xs[i], xs[i + 1], E(f, 0.2, 0.8)), y - 20, 'checkout', ACC, { w: 96 });
      card(480, 350, 640, 70, { rx: 10, stroke: GRID, s: pop(u, 0.5) });
      if (u > 0.7) { mono(180, 342, 'attributes  {"order.id": "o9"}', { 'font-size': 14, fill: INK });
        mono(180, 368, 'resource    service.name · service.version · deployment.environment · telemetry.sdk.*', { 'font-size': 13.5, fill: ACC }); } } }

  // ---------- 5. 실무 함정 ----------
  function proc(x, y, w, h, name, alive) { zone(x, y, w, h, name, { fill: alive ? SOFT : PANEL, stroke: alive ? INK : BAD, sw: 2, dash: alive ? null : '7 5' }); }
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { tx(60, 60, '같은 span 100개를 끝낼 때 앱 스레드 시간', { 'font-size': 16, 'font-weight': 800 });
      [['Simple', 2049, BAD], ['Batch', 5, GOOD]].forEach(([n, v, col], i) => { const y = 120 + i * 80;
        tx(60, y + 14, n, { 'font-size': 16, 'font-weight': 700, fill: col }); R.hbar(170, y, 600, v, 2049, { h: 26, col, u: E(u, 0.3 + i * 0.4, 1.6 + i * 0.4), text: v + ' ms' }); });
      sub(480, 330, '요청마다 export I/O를 기다리면 지연과 처리량이 같이 나빠진다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { proc(40, 80, 360, 230, '앱 프로세스', true);
      card(220, 150, 220, 50, { rx: 10, text: 'GET /orders → 200', mono: true, fs: 14.5, stroke: GOOD, color: GOOD });
      mono(220, 240, 'endpoint="http://colector:4317"', { 'font-size': 14, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700 });
      el('line', { x1: 140, y1: 250, x2: 160, y2: 250, stroke: BAD, 'stroke-width': 2.5, opacity: fade(u, 0.6) });
      for (let i = 0; i < 4; i++) { const uu = (t * 0.7 + i / 4) % 1, x = lerp(400, 760, uu); chip(x, 200 + Math.sin(uu * 6) * 8, 'span', ACC, { op: 1 - uu }); }
      R.server(840, 200, 'collector:4317', { op: 0.5 });
      tx(840, 300, '아무것도 도착하지 않는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) });
      sub(480, 370, '응답은 정상, 데이터만 사라진다 (전송 실패는 SDK 로그 경고로만 남는다)', fade(u, 1.8), { 'font-size': 14.5 }); return; }
    // k2~5: 종료 장면
    const flush = k >= 3, alive = k === 2 ? u < 1.4 : true;
    proc(40, 70, 420, 240, k === 2 && !alive ? '프로세스 종료' : '배치 잡 프로세스', alive);
    tx(70, 130, 'BatchSpanProcessor 큐', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    const sent = k === 3 ? E(u, 0.8, 1.8) : k >= 4 ? 1 : 0;
    zone(580, 120, 340, 140, 'exporter가 받은 span', { fill: PANEL, stroke: GRID, sw: 1.5 });
    ['job0', 'job1', 'job2'].forEach((n, i) => { const x0 = 110 + i * 100, y0 = 170;
      if (k === 2) { const fall = seg(u, 1.4, 2.2); chip(x0, y0 + fall * 90, n, fall > 0 ? BAD : ACC, { w: 70, op: 1 - fall, fill: fall > 0 ? BADBG : PANEL }); }
      else { const x = lerp(x0, 640 + i * 90, sent); chip(x, lerp(y0, 190, sent), n, sent >= 1 ? GOOD : ACC, { w: 70, fill: sent >= 1 ? GOODBG : PANEL }); } });
    mono(900, 250, (k === 2 ? 0 : Math.round(3 * sent)) + '개', { 'font-size': 28, 'font-weight': 800, 'text-anchor': 'end', fill: k === 2 ? BAD : GOOD });
    if (k === 2) { sub(250, 350, '5초 주기를 기다리던 span이 프로세스와 함께 사라진다', fade(u, 1.6), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
    if (k === 3) { [['force_flush()', 0.2], ['shutdown()', 1.6]].forEach(([s2, at], i) => pill(150 + i * 190, 280, s2, i === 0 ? ACC : INK, pop(u, at), { mono: true, fs: 14 }));
      sub(480, 360, 'Python SDK는 shutdown() 안에서도 남은 큐를 비운다 · 닫은 뒤의 force_flush는 아무 일도 안 한다', fade(u, 2.0), { 'font-size': 14 }); }
    if (k === 4) { card(250, 370, 380, 44, { rx: 8, fill: INK, stroke: 'none', s: pop(u, 0.2) }); mono(250, 376, 'atexit.register(shutdown_telemetry)', { 'font-size': 14, fill: PANEL, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      tx(560, 340, 'Python TracerProvider는 기본으로', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.9) });
      mono(560, 366, 'shutdown_on_exit=True', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.1) });
      tx(560, 392, '강제 종료·서버리스 동결에는 직접 flush', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.6) }); }
    if (k === 5) { check(750, 300, 16, pop(u, 0.3)); tx(780, 306, '마지막 배치까지 도착', { 'font-size': 16, 'font-weight': 800, fill: GOOD, opacity: fade(u, 0.5) });
      sub(480, 370, '종료 훅에서 flush 하는 습관 하나가 데이터 완결성을 지킨다', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); } }

  const quiz = [
    { q: 'trace.set_tracer_provider()를 부르지 않고 span을 만들면 어떻게 되는가?',
      o: ['ImportError가 난다', 'NonRecordingSpan이 돌아와 아무 데도 가지 않는다', 'Console에 자동으로 출력된다'], a: 1,
      why: '실행해 보면 is_recording()이 False, trace_id가 0인 껍데기 span이 나온다. 에러가 없어서 더 늦게 발견된다.' },
    { q: 'export 한 번에 20ms 걸리는 exporter로 span 100개를 끝낼 때 SimpleSpanProcessor가 느린 이유는 무엇인가?',
      o: ['span마다 앱 스레드에서 export를 기다려서', 'span을 2048개 모을 때까지 기다려서', 'gRPC 대신 HTTP를 써서'], a: 0,
      why: 'Simple은 span이 끝날 때마다 동기로 보낸다. 실측으로 앱 스레드가 2049ms 막혔고, Batch는 5ms에 export 1번으로 끝났다.' },
    { q: '앱은 OTLP로만 보내고 Jaeger·Tempo 같은 백엔드 분배는 Collector에 맡기는 이유는 무엇인가?',
      o: ['OTLP가 Console보다 출력이 예뻐서', 'Collector가 span을 더 많이 만들어 줘서', '백엔드를 바꾸거나 늘려도 앱 설정을 그대로 둘 수 있어서'], a: 2,
      why: '앱은 OTLP 하나만 안다. 어디로 나눠 보낼지는 Collector 설정이라 앱을 다시 배포하지 않아도 된다.' },
    { q: 'TraceIdRatioBased(0.1)을 provider에 넣으면 무엇이 달라지는가?',
      o: ['span 속성이 10%만 남는다', 'trace의 약 10%만 기록되어 저장량이 줄어든다', 'export 주기가 0.1초가 된다'], a: 1,
      why: '샘플러는 trace를 기록할지 정한다. 10000개를 돌려 보면 985개가 기록됐다.' },
    { q: '배치 잡이 끝날 때 force_flush·shutdown을 부르지 않으면 무엇을 잃는가?',
      o: ['다음 배포의 설정', 'Resource 속성', '아직 큐에 남아 5초 주기를 기다리던 마지막 span들'], a: 2,
      why: 'Batch는 5초마다 또는 512개가 차야 보낸다. 그 전에 프로세스가 끝나면 큐에 있던 span이 함께 사라진다.' },
  ];

  const summary = [
    'TracerProvider를 전역에 한 번 등록해야 tracer가 진짜 span을 만든다. 빼먹으면 조용히 no-op이 된다.',
    'Simple은 span마다 export를 기다리고, Batch는 큐에 모아 백그라운드 스레드가 보낸다.',
    'Batch는 512개가 차거나 5초가 지나면 보내고, 큐 2048이 넘치면 span을 버린다.',
    '앱은 OTLP로 Collector에 보내고, 종료할 때 flush해야 마지막 배치까지 도착한다.',
  ];
  const review = [
    { q: '배포 후 p99 지연이 두 배가 됐고 트레이스는 잘 들어온다. 계측 설정에서 먼저 볼 것은?',
      o: ['SimpleSpanProcessor를 쓰고 있지 않은가', 'Resource에 service.version이 있는가', 'Console exporter가 켜져 있지 않은가'], a: 0,
      why: 'Simple은 요청 스레드에서 export를 기다린다. 측정에서 span 100개에 2049ms가 걸렸고 Batch로 바꾸면 5ms였다.' },
    { q: '트래픽이 몰릴 때만 트레이스 일부가 비고 SDK 로그에 Queue full이 찍힌다. 맞는 조치는?',
      o: ['샘플링 비율을 100%로 올린다', 'SimpleSpanProcessor로 바꾼다', 'max_queue_size를 늘리거나 내보내는 속도를 높이고 샘플링으로 양을 줄인다'], a: 2,
      why: '큐가 차면 Batch는 span을 버린다. 실험에서 큐 8칸에 20개를 넣자 8개가 밀려났다.' },
    { q: '로컬에서는 span이 Console에 잘 찍히는데 운영 Collector에는 하나도 없고 에러도 없다. 먼저 의심할 것은?',
      o: ['TracerProvider를 두 번 만들었다', 'OTLP exporter의 엔드포인트 주소가 틀렸거나 exporter가 연결되지 않았다', 'span 이름이 너무 짧다'], a: 1,
      why: '도착지가 틀리거나 없으면 span은 만들어져도 받는 곳이 없다. 앱 응답은 정상이라 눈에 띄지 않는다.' },
  ];

  R.page({ title: 'SDK 안의 span 이동 경로', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
