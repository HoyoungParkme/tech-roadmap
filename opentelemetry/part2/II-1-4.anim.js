/* II-1-4 Resource & Semantic Conventions — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: Collector 수신함의 익명 데이터 → Resource 신분증(속성 표) → Provider 에 꽂혀 모든 신호에 붙는 모습 → 백엔드의 필터·서비스맵·집계.
 * 숫자·사실: 페이지 코드 값(order-service, 2.3.1, production, checkout, order-7f9c-01, 812ms, 4.2% 는 예시)과
 *   opentelemetry-sdk 1.45.2 실행 결과 — Resource.create 는 telemetry.sdk.language·name·version 을 더해 8개 키가 된다,
 *   service.name 이 없으면 "unknown_service:python.exe", 코드 지정 > OTEL_SERVICE_NAME > OTEL_RESOURCE_ATTRIBUTES 의 service.name,
 *   host·process·os 디텍터가 host.arch·process.pid·process.runtime.name·os.type 등을 채운다(호스트 이름 값은 그림에 쓰지 않는다). */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 신분증(Resource) 카드: rows [[key, val, col?]], n 줄까지, o.hot 줄 강조
  function idCard(x, y, w, rows, n, o) { o = o || {}; const rh = o.rh || 30, h = 44 + rh * rows.length;
    el('rect', { x, y, width: w, height: h, rx: 12, fill: PANEL, stroke: ACC, 'stroke-width': 2.4, opacity: o.op ?? 1 });
    el('rect', { x, y, width: w, height: 34, rx: 12, fill: ACC, opacity: o.op ?? 1 }); el('rect', { x, y: y + 20, width: w, height: 14, fill: ACC, opacity: o.op ?? 1 });
    tx(x + 14, y + 23, o.title || 'Resource', { 'font-size': 15, 'font-weight': 800, fill: PANEL, opacity: o.op ?? 1 });
    rows.forEach(([k, v, col], i) => { const s = clamp(n - i); if (s <= 0) return; const yy = y + 56 + i * rh;
      if (o.hot === i) el('rect', { x: x + 6, y: yy - 19, width: w - 12, height: rh - 2, rx: 6, fill: ACCBG });
      mono(x + 14, yy, k, { 'font-size': o.fs || 14, fill: col || MUT, opacity: s }); mono(x + w - 14, yy, v, { 'font-size': o.fs || 14, 'font-weight': 700, 'text-anchor': 'end', fill: col === OFF ? OFF : INK, opacity: s }); });
    return h; }
  const ID5 = [['service.name', 'order-service'], ['service.version', '2.3.1'], ['deployment.environment', 'production'], ['service.namespace', 'checkout'], ['service.instance.id', 'order-7f9c-01']];

  // ---------- 1. 문제 ----------
  const INBOX = [['span', 'GET /orders', '812ms', 'ERROR'], ['span', 'charge', '143ms', 'OK'], ['span', 'GET /orders', '790ms', 'ERROR'], ['metric', 'http.server.duration', 'p99 812ms', '']];
  function inbox(n, o) { o = o || {}; const x = 40, y = 70, w = 540;
    zone(x, y - 34, w, 34 + 46 * 4 + 16, 'Collector에 도착한 데이터', { fill: SOFT });
    tx(x + w - 14, y - 12, '보낸 서비스', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'end' });
    INBOX.forEach((r, i) => { const s = clamp(n - i); if (s <= 0) return; const yy = y + 12 + i * 46, xx = x + 10 + (1 - s) * -60, hot = o.hot && o.hot(i);
      el('rect', { x: xx, y: yy, width: w - 20, height: 38, rx: 6, fill: hot ? WARNBG : PANEL, stroke: hot ? WARN : GRID, 'stroke-width': hot ? 2 : 1.2, opacity: s });
      mono(xx + 12, yy + 24, r[0], { 'font-size': 13.5, fill: MUT, opacity: s }); mono(xx + 74, yy + 24, r[1], { 'font-size': 14, 'font-weight': 700, opacity: s });
      mono(xx + 330, yy + 24, r[2], { 'font-size': 14, opacity: s }); mono(xx + 420, yy + 24, r[3], { 'font-size': 13.5, fill: r[3] === 'ERROR' ? BAD : GOOD, opacity: s });
      mono(xx + w - 34, yy + 24, '?', { 'font-size': 16, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: s }); }); }
  function s1(t, c) { const { k, u } = c;
    inbox(k === 0 ? lerp(0, 4, E(u, 0.2, 1.8)) : 4, { hot: (i) => (k === 1 && i === 0) || (k === 2 && (i === 0 || i === 2)) });
    if (k === 0) sub(310, 300, '이름 · 시간 · 상태는 있는데 보낸 쪽 표식이 없다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 1) { [['order-service', 110], ['payment-service', 190]].forEach(([n, y], i) => { card(800, y, 220, 50, { rx: 10, text: n, fs: 15, fw: 700, stroke: WARN, dash: '6 4', s: pop(u, 0.4 + i * 0.3) });
        grow(582, 104, 688, y, fade(u, 0.8 + i * 0.3), WARN, { dash: '4 4' }); });
      tx(800, 270, '어느 쪽? 어느 버전?', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.4) });
      ['v2.3.0', 'v2.3.1'].forEach((v, i) => pill(740 + i * 120, 310, v + ' ?', MUT, pop(u, 1.7 + i * 0.2), { mono: true, fs: 13.5 })); }
    if (k === 2) { [['production', 690], ['staging', 870]].forEach(([n, x], i) => { zone(x - 80, 80, 160, 120, n, { fill: PANEL, stroke: i ? INFO : BAD, sw: 2, dash: '6 4', op: fade(u, 0.3 + i * 0.3) }); mono(x, 160, '?', { 'font-size': 30, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.6) }); });
      for (let i = 0; i < 4; i++) { const x = 680 + i * 64; el('rect', { x: x - 24, y: 250, width: 48, height: 48, rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: fade(u, 1.0 + i * 0.15) }); mono(x, 280, 'pod', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.0 + i * 0.15) }); }
      tx(780, 330, 'ERROR가 어디서 났나?', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.7) }); }
    if (k === 3) { ['대시보드 필터', '서비스맵', '서비스별 집계'].forEach((n, i) => { const y = 90 + i * 70, s = pop(u, 0.2 + i * 0.3);
        card(790, y, 220, 50, { rx: 10, text: n, fs: 15, fw: 700, stroke: BAD, color: MUT, s }); cross(700, y, 10, pop(u, 0.5 + i * 0.3)); });
      card(790, 330, 240, 56, { rx: 28, fill: ACC, stroke: 'none', text: '필요한 것: Resource', fs: 16, color: PANEL, s: pop(u, 1.6) });
      sub(310, 340, '계측이 완벽해도 누가 보냈는지 모르면 특정할 수 없다', fade(u, 1.9), { 'font-size': 14.5 }); } }

  // ---------- 2. Resource ----------
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { card(230, 90, 300, 50, { rx: 10, text: 'Resource', mono: true, fs: 17, fw: 800, stroke: ACC, color: ACC, s: pop(u, 0.2) });
      sub(230, 136, 'opentelemetry.sdk.resources', fade(u, 0.5), { 'font-size': 14 });
      tx(470, 80, 'ResourceAttributes 상수', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.8) });
      [['SERVICE_NAME', 'service.name'], ['SERVICE_VERSION', 'service.version'], ['DEPLOYMENT_ENVIRONMENT', 'deployment.environment']].forEach(([a, b], i) => { const y = 120 + i * 50, g = E(u, 1.0 + i * 0.35, 1.6 + i * 0.35);
        mono(470, y, a, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.9 + i * 0.35) }); grow(680, y - 5, 714, y - 5, g, ACC); mono(724, y, b, { 'font-size': 14, fill: ACC, opacity: g }); });
      sub(480, 330, '키 이름을 손으로 적지 않고 표준 상수에서 가져온다', fade(u, 2.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    const n = k === 1 ? E(u, 0.3, 1.0) : k === 2 ? 1 + E(u, 0.3, 1.5) * 2 : k === 3 ? 3 + E(u, 0.3, 1.5) * 2 : 5;
    if (k <= 3) { idCard(250, 80, 460, ID5, n, { hot: k === 1 ? 0 : null, rh: 40, fs: 15 });
      if (k === 1) { pill(480, 380, '필수 · 백엔드가 서비스를 가르는 1차 키', ACC, pop(u, 1.2), { fs: 14 }); }
      if (k === 2) { tx(730, 186, '← 배포 비교', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.0) }); tx(730, 226, '← prod/staging 분리', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6) }); }
      if (k === 3) { tx(730, 266, '← 팀·도메인 묶음', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.0) }); tx(730, 306, '← 인스턴스 하나', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6) });
        sub(480, 395, '이 다섯 값이 프로세스가 살아 있는 동안 내보내는 모든 데이터에 붙는다', fade(u, 2.0), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
      return; }
    // k4: print 결과 + 오타 비교
    const rows = [['telemetry.sdk.language', 'python', INFO], ['telemetry.sdk.name', 'opentelemetry', INFO], ['telemetry.sdk.version', '1.45.2', INFO]].concat(ID5.map(([a, b]) => [a, b]));
    idCard(40, 40, 500, rows, lerp(0, 8, E(u, 0.2, 1.6)), { title: 'print(resource.attributes) · 8개', rh: 34 });
    tx(560, 132, '← SDK가 스스로 더한 3개', { 'font-size': 14.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.0) });
    card(760, 270, 360, 70, { rx: 10, stroke: BAD, s: pop(u, 1.6) }); card(760, 350, 360, 70, { rx: 10, stroke: GOOD, s: pop(u, 1.9) });
    if (u > 1.8) { mono(596, 264, '"servcie.name": "order-service"', { 'font-size': 13.5 }); tx(596, 290, '조용히 새 키가 하나 더 생긴다', { 'font-size': 14, fill: BAD, 'font-weight': 700 }); }
    if (u > 2.1) { mono(596, 344, 'ResourceAttributes.SERVCIE_NAME', { 'font-size': 13.5 }); tx(596, 370, '실행 즉시 AttributeError', { 'font-size': 14, fill: GOOD, 'font-weight': 700 }); } }

  // ---------- 3. 첨부 ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { [['TracerProvider', 120, 90], ['MeterProvider', 120, 160], ['BatchSpanProcessor', 380, 90], ['OTLPSpanExporter', 380, 160]].forEach(([n, x, y], i) => card(x, y, 220, 50, { rx: 10, text: n, mono: true, fs: 14, stroke: INK, s: pop(u, 0.2 + i * 0.25) }));
      idCard(600, 60, 320, ID5.slice(0, 3), 3, { title: 'resource (Step 2)', op: fade(u, 1.3), rh: 32, fs: 13.5 });
      sub(480, 320, 'Provider 두 개, 내보내기 부품, 그리고 앞에서 만든 resource', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 5) { const sig = [['trace', 80], ['metric', 200], ['log', 320]];
      sig.forEach(([n, y], i) => { card(380, y, 190, 64, { rx: 10, text: n, fs: 17, fw: 800, stroke: INFO, s: pop(u, 0.2 + i * 0.3) }); });
      el('path', { d: 'M478,80 C560,80 560,200 478,200 C560,200 560,320 478,320', fill: 'none', stroke: ACC, 'stroke-width': 3, opacity: fade(u, 1.2) });
      pill(660, 200, 'service.name=order-service', ACC, pop(u, 1.4), { mono: true, fs: 14, fill: PANEL });
      sub(480, 405, '같은 service.name으로 신호를 서로 이어 본다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // 공장 두 개
    const tp = { x: 220, y: 120 }, mp = { x: 220, y: 300 };
    card(tp.x, tp.y, 280, 90, { rx: 12, stroke: INK, sw: 2.4 }); tx(tp.x, tp.y - 18, 'TracerProvider', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
    const inT = k === 1 ? E(u, 0.3, 1.2) : 1;
    card(lerp(700, tp.x, inT), lerp(60, tp.y + 16, inT), 170, 32, { rx: 16, fill: ACC, stroke: 'none', text: 'resource', fs: 14, color: PANEL, mono: true });
    if (k === 1) sub(480, 230, '정체성을 적는 곳은 provider를 만드는 이 한 줄뿐', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k >= 2) { const s = k === 2 ? pop(u, 0.3) : 1; card(530, tp.y, 260, 50, { rx: 10, text: 'Batch → OTLP', fs: 14.5, mono: true, stroke: INFO, color: INFO, s }); grow(362, tp.y, 398, tp.y, s, INFO);
      if (k === 2) { pill(220, 40, '전역 TracerProvider', ACC, pop(u, 1.2), { fs: 14 }); sub(560, 200, '이후 get_tracer는 이 provider를 쓴다', fade(u, 1.6), { 'font-size': 14.5 }); } }
    if (k >= 3) { card(mp.x, mp.y, 280, 90, { rx: 12, stroke: INK, sw: 2.4, s: k === 3 ? pop(u, 0.2) : 1 }); tx(mp.x, mp.y - 18, 'MeterProvider', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: k === 3 ? fade(u, 0.4) : 1 });
      const inM = k === 3 ? E(u, 0.6, 1.4) : 1; card(lerp(700, mp.x, inM), lerp(380, mp.y + 16, inM), 170, 32, { rx: 16, fill: ACC, stroke: 'none', text: 'resource', fs: 14, color: PANEL, mono: true });
      if (k === 3) sub(560, 300, '같은 resource 객체를 넘긴다 · metric도 같은 신원', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 4) { // OTLP 묶음 구조
      const x0 = 450, y0 = 190; zone(x0, y0, 480, 190, 'OTLP로 나가는 묶음 (ResourceSpans)', { fill: SOFT, stroke: INFO, sw: 2, op: fade(u, 0.2) });
      card(x0 + 240, y0 + 52, 440, 34, { rx: 8, fill: ACCBG, stroke: ACC, text: 'resource: service.name=order-service …', mono: true, fs: 13.5, s: pop(u, 0.5) });
      ['span charge', 'span …', 'span …'].forEach((n, i) => card(x0 + 240, y0 + 92 + i * 30, 400, 26, { rx: 6, text: n, mono: true, fs: 13.5, stroke: GRID, s: pop(u, 0.9 + i * 0.25) }));
      mono(470, 58, 'with tracer.start_as_current_span("charge"):', { 'font-size': 14, opacity: fade(u, 0.1) });
      tx(470, 84, 'span 코드에는 service.name이 없다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.3) });
      sub(690, 406, '신원은 span마다 복사되지 않고 묶음 앞에 한 번 실린다', fade(u, 2.0), { 'font-size': 14 }); }
  }

  // ---------- 4. 자동 감지 ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { card(280, 80, 500, 40, { rx: 8, fill: INK, stroke: 'none' }); mono(42, 86, 'OTEL_SERVICE_NAME="order-service"', { 'font-size': 14, fill: PANEL });
      card(280, 150, 500, 40, { rx: 8, fill: INK, stroke: 'none', s: pop(u, 0.4) }); mono(42, 156, 'OTEL_RESOURCE_ATTRIBUTES="…"', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.5) });
      const sp = E(u, 0.9, 1.7);
      [['service.version=2.3.1', 230], ['deployment.environment=production', 280]].forEach(([s2, y], i) => card(lerp(280, 250 + i * 0, sp), lerp(150, y, sp), 320, 34, { rx: 6, text: s2, mono: true, fs: 13.5, stroke: ACC, color: ACC, op: sp > 0 ? 1 : 0 }));
      sub(250, 330, '쉼표로 나뉘어 키 두 개가 된다', fade(u, 1.8), { 'font-size': 14.5 });
      idCard(600, 120, 320, ID5.slice(0, 3), E(u, 1.8, 2.5) * 3, { rh: 32, fs: 13.5 });
      sub(760, 300, '재빌드 없이 값만 바꾼다', fade(u, 2.3), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { zone(40, 60, 380, 300, 'Pod 매니페스트', { fill: SOFT });
      ['env:', '- name: POD_NAME', '  valueFrom.fieldRef:', '    metadata.name', '- name: POD_NS', '    metadata.namespace'].forEach((s2, i) => mono(60, 110 + i * 34, s2, { 'font-size': 14, fill: s2.includes('metadata') ? ACC : INK, opacity: fade(u, 0.2 + i * 0.15) }));
      grow(430, 210, 520, 210, fade(u, 1.2), ACC);
      idCard(540, 130, 380, [['k8s.pod.name', '$(POD_NAME)'], ['k8s.namespace.name', '$(POD_NS)']], E(u, 1.4, 2.2) * 2, { rh: 34, fs: 13.5 });
      sub(730, 300, 'Downward API가 pod 메타데이터를 환경변수로 흘려 준다', fade(u, 2.2), { 'font-size': 14 }); return; }
    if (k === 2) { pill(320, 60, 'OTEL_EXPERIMENTAL_RESOURCE_DETECTORS=host,process,os,otel', INK, pop(u, 0.2), { mono: true, fs: 13.5 });
      const rows = [['host.arch', 'AMD64', INFO], ['host.name · host.id', '(호스트 값)', INFO], ['process.pid', '23588', WARN], ['process.runtime.name', 'cpython', WARN], ['process.runtime.version', '3.12.10', WARN], ['os.type', 'windows', GOOD], ['os.version', '10.0.26300', GOOD]];
      idCard(120, 96, 560, rows, lerp(0, rows.length, E(u, 0.6, 2.2)), { title: '디텍터가 채운 속성 (이 PC에서 실행)', rh: 34, fs: 13.5 });
      [['host', INFO], ['process', WARN], ['os', GOOD]].forEach(([n, col], i) => pill(800, 150 + i * 70, n, col, pop(u, 0.5 + i * 0.4), { mono: true, fs: 15 }));
      return; }
    if (k === 3) { zone(60, 80, 520, 200, 'opentelemetry-instrument (래퍼)', { fill: INFOBG, stroke: INFO, sw: 2 });
      card(320, 180, 260, 60, { rx: 10, text: 'python app.py', mono: true, fs: 16, fw: 700, s: pop(u, 0.3) });
      grow(590, 180, 650, 180, fade(u, 0.9), ACC);
      idCard(660, 90, 280, [['service.name', 'order-service'], ['service.version', '2.3.1'], ['deployment.env…', 'production'], ['host.* · process.* · os.*', '감지']], E(u, 1.1, 2.2) * 4, { rh: 32, fs: 13.5 });
      sub(320, 330, '앱 코드는 손대지 않았다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      sub(320, 360, '예전 줄 python -m …auto_instrumentation은 실행되지 않아 이 명령으로 고쳤다', fade(u, 2.1), { 'font-size': 13.5 }); return; }
    // k4: 병합 우선순위
    tx(60, 46, '같은 키가 여러 곳에서 오면 위층이 이긴다 (SDK 1.45.2 실행)', { 'font-size': 16, 'font-weight': 800 });
    const L = [['코드의 Resource.create({...})', 'manual-name', ACC], ['OTEL_SERVICE_NAME', 'env-name', INFO], ['OTEL_RESOURCE_ATTRIBUTES', 'from-attrs', WARN], ['디텍터 · SDK 기본값', 'unknown_service:python.exe', MUT]];
    L.forEach(([a, b, col], i) => { const y = 340 - i * 62, s = pop(u, 0.2 + (3 - i) * 0.3);
      card(330, y, 520, 50, { rx: 10, stroke: col, sw: 2, s }); if (s > 0.6) { tx(84, y + 5, a, { 'font-size': 14.5, 'font-weight': 700, fill: col === MUT ? INK : col }); mono(576, y + 5, 'service.name=' + b, { 'font-size': 13.5, 'text-anchor': 'end' }); } });
    el('path', { d: 'M640,350 V150', stroke: ACC, 'stroke-width': 3, 'marker-end': 'url(#ra-ahb)', opacity: fade(u, 1.4) });
    card(800, 156, 250, 60, { rx: 10, stroke: ACC, fill: ACCBG, s: pop(u, 1.8) });
    if (u > 2.0) { tx(690, 150, '결과', { 'font-size': 14, fill: MUT }); mono(690, 176, 'manual-name', { 'font-size': 16, 'font-weight': 800, fill: ACC }); }
    sub(790, 260, '같은 이미지에 env만 바꿔', fade(u, 2.2), { 'font-size': 14.5 }); sub(790, 284, 'staging으로 돌린다', fade(u, 2.2), { 'font-size': 14.5 }); }

  // ---------- 5. 백엔드 ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { const S = [['order-service', 'production', 1], ['order-service', 'staging', 0], ['payment-service', 'production', 0], ['order-service', 'production', 1], ['gateway', 'staging', 0]];
      tx(40, 50, 'http_server_duration_bucket 시계열', { 'font-size': 15, 'font-weight': 800 });
      S.forEach(([a, b, keep], i) => { const y = 80 + i * 50, drop = !keep && u > 1.3, op = drop ? lerp(1, 0.2, E(u, 1.3, 1.9)) : 1;
        el('rect', { x: 40, y, width: 600, height: 40, rx: 6, fill: keep && u > 1.3 ? ACCBG : PANEL, stroke: keep && u > 1.3 ? ACC : GRID, 'stroke-width': 1.5, opacity: op * fade(u, 0.1 + i * 0.1) });
        mono(54, y + 26, `{service_name="${a}", deployment_environment="${b}"}`, { 'font-size': 13.5, opacity: op * fade(u, 0.1 + i * 0.1), 'text-decoration': drop ? 'line-through' : null }); });
      card(800, 150, 260, 90, { rx: 10, fill: INK, stroke: 'none', s: pop(u, 0.8) });
      if (u > 1.0) { mono(690, 140, 'histogram_quantile(0.99,', { 'font-size': 13.5, fill: PANEL }); mono(690, 164, ' …{service_name, env})', { 'font-size': 13.5, fill: PANEL }); }
      sub(800, 230, 'production의 order-service p99 만', fade(u, 1.8), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { const N = [['gateway', 150], ['order-service', 480], ['payment-service', 810]];
      N.forEach(([n, x], i) => { const s = pop(u, 0.2 + i * 0.4); el('circle', { cx: x, cy: 200, r: 68 * s, fill: PANEL, stroke: ACC, 'stroke-width': 3 }); if (s > 0.6) mono(x, 205, n, { 'font-size': 13.5, 'font-weight': 800, 'text-anchor': 'middle' });
        if (i < 2) grow(x + 70, 200, N[i + 1][1] - 72, 200, fade(u, 0.6 + i * 0.4), ACC); });
      sub(480, 320, '그래프의 점 하나 = Resource의 service.name 하나', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      sub(480, 348, '선은 trace 안의 부모·자식 span이 서로 다른 서비스일 때 생긴다', fade(u, 2.0), { 'font-size': 14 }); return; }
    if (k === 2) { tx(60, 60, 'sum by (service_version) — 에러율 (예시 값)', { 'font-size': 16, 'font-weight': 800 });
      [['v2.3.0', 0.1, GOOD], ['v2.3.1', 4.2, BAD]].forEach(([v, val, col], i) => { const y = 120 + i * 90; mono(60, y + 18, v, { 'font-size': 18, 'font-weight': 800 });
        R.hbar(160, y, 560, val * E(u, 0.3 + i * 0.4, 1.4 + i * 0.4), 5, { h: 30, col, text: val.toFixed(1) + '%' }); });
      card(480, 340, 300, 50, { rx: 25, fill: BAD, stroke: 'none', text: 'v2.3.1 롤백 결정', fs: 16, color: PANEL, s: pop(u, 1.9) }); return; }
    if (k === 3) { tx(60, 50, '함정 1 · service.name 누락', { 'font-size': 16, 'font-weight': 800, fill: BAD });
      for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 18 + (i % 3) * 14; el('circle', { cx: 220 + Math.cos(a) * r * 1.6, cy: 160 + Math.sin(a) * r, r: 9, fill: OFF, opacity: fade(u, 0.2 + i * 0.05) }); }
      pill(220, 250, 'unknown_service:python.exe', BAD, pop(u, 0.8), { mono: true, fs: 13.5 });
      sub(220, 290, 'Python SDK가 실제로 붙이는 기본값', fade(u, 1.0), { 'font-size': 14 });
      tx(520, 50, '함정 2 · 팀마다 다른 이름', { 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.1) });
      [['order', 620, 150], ['order-svc', 820, 150]].forEach(([n, x, y], i) => { const s = pop(u, 1.3 + i * 0.3); el('circle', { cx: x, cy: y, r: 50 * s, fill: PANEL, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); if (s > 0.6) mono(x, y + 5, n, { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle' }); });
      sub(720, 240, '한 서비스가 서비스맵에서 둘로 쪼개진다', fade(u, 1.9), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); return; }
    // k4: 카디널리티 · 컨벤션
    tx(60, 50, '함정 3 · user.id를 Resource에', { 'font-size': 16, 'font-weight': 800, fill: BAD });
    const n = Math.floor(lerp(1, 30, E(u, 0.3, 1.8)));
    for (let i = 0; i < n; i++) el('rect', { x: 60 + (i % 10) * 40, y: 80 + Math.floor(i / 10) * 30, width: 34, height: 24, rx: 4, fill: BADBG, stroke: BAD, 'stroke-width': 1.2 });
    sub(260, 200, '사용자마다 시계열이 하나씩 (칸 수는 예시)', fade(u, 1.0), { 'font-size': 14 });
    tx(540, 50, '함정 4 · 키 이름이 표준과 다르다', { 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0) });
    [['env=production', BAD], ['deployment.environment=production', INK], ['deployment.environment.name=production', ACC]].forEach(([s2, col], i) => pill(720, 100 + i * 48, s2, col, pop(u, 1.2 + i * 0.3), { mono: true, fs: 13.5 }));
    sub(720, 260, '필터는 키 이름이 정확히 같을 때만 걸린다', fade(u, 1.9), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
    sub(480, 330, 'semconv 1.27부터 deployment.environment는 deployment.environment.name으로 바뀌었다', fade(u, 2.2), { 'font-size': 14 });
    sub(480, 356, 'SDK 버전이 섞이면 같은 필터가 한쪽에만 걸린다', fade(u, 2.4), { 'font-size': 14 }); }

  const quiz = [
    { q: '여러 서비스가 한 Collector로 보내는데 p99 812ms가 어느 서비스 것인지 모르는 근본 이유는 무엇인가?',
      o: ['데이터에 보낸 쪽 표식(Resource)이 없어서', 'span 이름이 기술적이라서', 'metric과 span이 섞여 와서'], a: 0,
      why: '이름·시간·상태는 있지만 service.name이 없으면 필터도 서비스맵도 집계도 할 수 없다.' },
    { q: 'Resource와 span attribute의 차이로 맞는 것은 무엇인가?',
      o: ['Resource는 span마다 다르게 붙는다', 'Resource는 프로세스 동안 고정되어 그 프로세스의 모든 데이터에 같은 값으로 붙는다', 'Resource에는 service.name을 넣을 수 없다'], a: 1,
      why: 'Resource는 이 데이터가 어디서 왔는지를 말하는 신원이다. service.name 같은 값은 프로세스가 살아 있는 동안 바뀌지 않는다.' },
    { q: 'span을 만드는 코드에 service.name을 한 번도 적지 않아도 span에 붙는 이유는 무엇인가?',
      o: ['Collector가 IP로 추측해 넣어서', 'tracer 이름이 service.name이 되어서', 'TracerProvider를 만들 때 넘긴 Resource를 그 provider의 모든 span이 물려받아서'], a: 2,
      why: '정체성은 provider를 만드는 한 줄에서만 정한다. MeterProvider에도 같은 resource를 넘기면 metric도 같은 신원을 갖는다.' },
    { q: '코드에서 service.name="manual-name"을 주고 OTEL_SERVICE_NAME=env-name도 설정하면 결과는 무엇인가?',
      o: ['manual-name', 'env-name', 'unknown_service'], a: 0,
      why: 'Python SDK는 디텍터와 환경변수 값 위에 코드에서 준 속성을 마지막으로 합친다. 실행해 보면 manual-name이 남는다.' },
    { q: 'service.name을 빠뜨린 Python 서비스는 백엔드에서 어떻게 보이는가?',
      o: ['데이터가 거부된다', 'unknown_service:python.exe 같은 이름으로 다른 서비스와 뭉친다', 'host.name이 자동으로 서비스 이름이 된다'], a: 1,
      why: 'SDK는 이름이 없으면 unknown_service에 실행 파일 이름을 붙인 기본값을 넣는다. 이름 없는 서비스끼리 한 노드로 뭉친다.' },
  ];

  const summary = [
    'Resource가 없으면 Collector에 온 데이터가 어느 서비스·버전·환경 것인지 가릴 수 없다.',
    'Resource는 service.name을 1차 키로 하는 속성 묶음이고 프로세스 동안 고정된다.',
    'Provider를 만들 때 한 번 넘기면 그 provider의 span과 metric에 모두 붙는다.',
    '배포 값은 OTEL_RESOURCE_ATTRIBUTES와 디텍터로 채우고, 이름은 팀끼리 표준대로 맞춘다.',
  ];
  const review = [
    { q: '서비스맵에 order와 order-svc가 따로 떠서 호출 관계가 끊겨 보인다. 먼저 고칠 것은?',
      o: ['두 팀의 service.name을 하나로 맞춘다', '샘플링 비율을 올린다', 'Collector를 하나 더 띄운다'], a: 0,
      why: '서비스맵의 점은 service.name 하나다. 같은 서비스가 두 이름으로 보내면 노드가 둘로 쪼개진다.' },
    { q: '같은 이미지를 staging에 올렸더니 production 대시보드에 staging 에러가 섞였다. 이유로 가장 그럴듯한 것은?',
      o: ['Batch 큐가 가득 찼다', 'service.version이 너무 길다', 'staging의 OTEL_RESOURCE_ATTRIBUTES에 deployment.environment를 바꿔 주지 않았다'], a: 2,
      why: '환경 값은 이미지가 아니라 환경변수로 준다. staging에서 값을 바꾸지 않으면 둘 다 production으로 찍힌다.' },
    { q: 'Resource에 user.id를 넣었더니 메트릭 저장 비용이 폭증했다. 맞는 조치는?',
      o: ['user.id를 service.name에 합친다', 'Resource에서 빼고 필요하면 span attribute로 옮긴다', 'OTEL_SERVICE_NAME으로 덮어쓴다'], a: 1,
      why: 'Resource 속성이 라벨이 되면 사용자 수만큼 시계열이 생긴다. 신원에는 값 종류가 적은 것만 두고, 요청마다 다른 값은 span 쪽에 둔다.' },
  ];

  R.page({ title: 'Resource — 데이터의 신분증', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
