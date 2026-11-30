/* II-1-3 언어별 라이브러리 (Python/JS/Java) — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: Python·Node·Java 세 줄의 입구가 하나의 OTLP 출구(Collector 4317 gRPC / 4318 HTTP)로 모인다.
 * 숫자·사실: 페이지 코드 값(checkout, 4317, 4318/v1/traces, 0.1),
 *   Python: opentelemetry-distro 0.66b2 가 OTEL_EXPORTER_OTLP_PROTOCOL 기본값을 grpc 로 둔다(코드 확인), api·sdk 1.45.2 ↔ instrumentation 0.66b2 가 함께 깔린다.
 *   Node: @opentelemetry/sdk-node 로 순서 실험 — 계측을 먼저 불러오면 span 5개, express 를 먼저 불러오면 2개(express span 3개 빠짐).
 *   Java: 런타임이 없어 opentelemetry.io 문서로만 확인 — 에이전트 2.x 의 OTLP 기본 프로토콜은 http/protobuf(4318). */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, snippet, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통: 세 줄 + Collector ----------
  const LN = [['Python', 120], ['Node.js', 220], ['Java', 320]];
  function collector(o) { o = o || {}; const x = 870;
    R.server(x, 210, 'Collector', { s: 0.9, stroke: o.hot ? ACC : INK });
    [['4317 gRPC', 138], ['4318 HTTP', 302]].forEach(([s, y], i) => pill(x, y, s, o.port === i ? ACC : MUT, 1, { mono: true, fs: 13.5, fill: PANEL })); }
  function lanes(o) { o = o || {};
    LN.forEach(([n, y], i) => { const s = o.s ? o.s(i) : 1; if (s <= 0) return; const hot = o.hot === i;
      el('rect', { x: 24, y: y - 38, width: 760, height: 76, rx: 12, fill: hot ? ACCBG : SOFT, opacity: s });
      tx(40, y + 6, n, { 'font-size': 16, 'font-weight': 800, fill: hot ? ACC : INK, opacity: s }); }); }

  // ---------- 1. 공통 뼈대 ----------
  function s1(t, c) { const { k, u } = c;
    lanes({ s: (i) => (k === 0 ? fade(u, 0.2 + i * 0.3) : 1), hot: k >= 1 && k <= 3 ? k - 1 : null });
    collector({ port: k === 4 ? 0 : null });
    if (k === 0) { LN.forEach(([n, y], i) => { card(200, y, 90, 44, { rx: 8, text: '앱', fs: 15, fw: 700, s: pop(u, 0.4 + i * 0.3) }); grow(248, y, 800, 210 + (y - 220) * 0.25, fade(u, 1.2 + i * 0.25), MUT, { dash: '5 5' }); });
      sub(500, 400, '소스는 거의 그대로 두고, 모두 OTLP로 Collector에 보낸다', fade(u, 1.9), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // 누적: 각 언어의 설치물
    const py = k === 1 ? (i) => pop(u, 0.3 + i * 0.35) : () => 1;
    ['opentelemetry-distro', 'exporter-otlp'].forEach((s2, i) => pill(240 + i * 200, 106, s2, INFO, py(i), { mono: true, fs: 13.5 }));
    ['fastapi', 'requests', 'psycopg'].forEach((s2, i) => pill(560 + i * 80, 140, s2, MUT, k === 1 ? pop(u, 1.5 + i * 0.2) : 1, { fs: 13.5, op: k >= 1 ? 1 : 0 }));
    if (k === 1) tx(160, 146, 'bootstrap이 찾아낸 라이브러리 →', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.3) });
    if (k >= 2) { const js = k === 2 ? (i) => pop(u, 0.3 + i * 0.4) : () => 1;
      ['sdk-node', 'auto-instrumentations-node', 'exporter-trace-otlp-http'].forEach((s2, i) => pill([200, 390, 640][i], 220, s2, INFO, js(i), { mono: true, fs: 13.5 })); }
    if (k >= 3) { const s = k === 3 ? pop(u, 0.3) : 1; card(260, 320, 170, 46, { rx: 8, stroke: INFO, sw: 2, s, text: 'otel-agent.jar', mono: true, fs: 14.5, color: INFO });
      if (k === 3) { grow(260, 270, 260, 296, fade(u, 0.1), INFO); tx(380, 326, '파일 하나 다운로드 · 의존성 추가 0', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.9) }); } }
    if (k === 4) { const envs = ['OTEL_SERVICE_NAME=checkout', 'OTEL_EXPORTER_OTLP_ENDPOINT=…:4317', 'OTEL_TRACES_EXPORTER=otlp', 'OTEL_EXPORTER_OTLP_PROTOCOL=grpc'];
      envs.forEach((s2, i) => { const at = 0.2 + i * 0.35; pill(i % 2 ? 600 : 260, i < 2 ? 376 : 404, s2, i === 3 ? ACC : INK, pop(u, at), { mono: true, fs: 13.5, fill: PANEL }); });
      LN.forEach(([n, y], i) => grow(772, y, 806, 210, fade(u, 1.6 + i * 0.15), ACC));
      [['기본 grpc', 120, GOOD], ['기본 http/protobuf', 320, BAD]].forEach(([s2, y, col]) => tx(40, y + 28, s2, { 'font-size': 13.5, 'font-weight': 700, fill: col, opacity: fade(u, 1.9) })); } }

  // ---------- 2. Python ----------
  function bar(x, y, w, u, name, col, tag) { if (u <= 0) return; el('rect', { x, y: y - 15, width: Math.max(4, w * clamp(u)), height: 30, rx: 6, fill: col === ACC ? ACCBG : INFOBG, stroke: col, 'stroke-width': 2 });
    if (u > 0.4) mono(x + 10, y + 5, name, { 'font-size': 14, 'font-weight': 700 }); if (tag && u > 0.8) tx(x + w + 10, y + 5, tag, { 'font-size': 13.5, 'font-weight': 800, fill: col }); }
  function s2(t, c) { const { k, u } = c;
    const code = ['from fastapi import FastAPI', 'from opentelemetry import trace', '', 'app = FastAPI()', 'tracer = trace.get_tracer(__name__)', '', '@app.post("/checkout")', 'def checkout():', '    with tracer.start_as_current_span("validate-cart"):', '        do_validate()'];
    const box = k === 4 ? null : snippet(30, 40, code.slice(0, k === 0 ? 3 : k === 1 ? 5 : k === 2 ? 8 : 10), { fs: 14 });
    if (k === 0) { card(700, 120, 260, 110, { rx: 12, stroke: GOOD, sw: 2.2, s: pop(u, 0.6) }); tx(700, 104, '계측 코드', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 0.8) });
      mono(700, 145, '0줄', { 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: GOOD, opacity: fade(u, 0.9) });
      sub(700, 210, 'trace import는 수동 span이 필요할 때만', fade(u, 1.6), { 'font-size': 14 }); return; }
    if (k === 1) { card(720, 150, 240, 60, { rx: 10, stroke: INK, text: 'SDK (자동 계측이 세팅)', fs: 14.5, fw: 700, s: pop(u, 0.3) });
      grow(410, 150, 598, 150, seg(u, 0.6, 1.3), ACC); pill(720, 230, 'tracer  __name__', ACC, pop(u, 1.3), { mono: true, fs: 13.5 });
      sub(720, 280, '자동 계측과 같은 provider를 쓴다', fade(u, 1.8), { 'font-size': 14.5 }); return; }
    if (k === 2 || k === 3) { const y0 = 350;
      tx(30, y0 - 30, '/checkout 요청 1건', { 'font-size': 15, fill: MUT, 'font-weight': 700 });
      bar(60, y0, 700, k === 2 ? E(u, 0.4, 1.6) : 1, 'POST /checkout', INFO, '자동');
      if (k === 2) { dot([[930, 200], [760, y0]], seg(u, 0.1, 0.5), ACC, 7); sub(600, 270, 'FastAPI가 patch 되어 있어 여기 쓸 코드가 없다', fade(u, 1.6), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
      if (k === 3) { el('path', { d: `M80,${y0 + 15} V${y0 + 44} H120`, fill: 'none', stroke: ACC, 'stroke-width': 2, opacity: fade(u, 0.3) });
        bar(124, y0 + 44, 240, E(u, 0.4, 1.4), 'validate-cart', ACC, '수동');
        card(800, 120, 200, 110, { rx: 12, stroke: GRID, s: pop(u, 1.4) });
        if (u > 1.6) { el('rect', { x: 716, y: 100, width: 150, height: 18, rx: 4, fill: INFO }); el('rect', { x: 866, y: 100, width: 17, height: 18, rx: 4, fill: ACC });
          tx(716, 146, '대부분 자동, 일부 수동', { 'font-size': 14.5, 'font-weight': 700 }); tx(716, 170, '(페이지가 말하는 대략 90:10)', { 'font-size': 13.5, fill: MUT }); } }
      return; }
    // k4: 실행 명령을 감싼다
    zone(40, 60, 880, 260, 'opentelemetry-instrument (프로세스를 감싼다)', { fill: INFOBG, stroke: INFO, sw: 2.2, op: fade(u, 0.1) });
    card(250, 190, 300, 70, { rx: 10, text: 'uvicorn app:app', mono: true, fs: 16, fw: 800, s: pop(u, 0.3) });
    ['FastAPI', 'requests', 'psycopg'].forEach((n, i) => { const cx = 560 + i * 120, s = pop(u, 0.8 + i * 0.3);
      card(cx, 190, 104, 44, { rx: 8, text: n, fs: 14.5, fw: 700, stroke: INFO, s }); if (s > 0.8) mono(cx, 236, 'patched', { 'font-size': 13.5, fill: INFO, 'text-anchor': 'middle', 'font-weight': 700 }); });
    ['--traces_exporter otlp', '--service_name checkout'].forEach((s2, i) => pill(250 + i * 300, 370, s2, ACC, pop(u, 1.7 + i * 0.3), { mono: true, fs: 13.5 }));
    sub(480, 300, '시작 시점에 라이브러리 함수를 바꿔 끼운다', fade(u, 1.5), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }

  // ---------- 3. Node ----------
  function s3(t, c) { const { k, u } = c;
    if (k <= 3) { const req = [['NodeSDK', '@opentelemetry/sdk-node'], ['getNodeAutoInstrumentations', 'auto-instrumentations-node'], ['OTLPTraceExporter', 'exporter-trace-otlp-http']];
      req.forEach(([a, b], i) => { const y = 70 + i * 54, s = k === 0 ? pop(u, 0.3 + i * 0.4) : 1;
        card(220, y, 380, 44, { rx: 8, stroke: k >= 1 && i === [0, 0, 2, 1][k] ? ACC : GRID, sw: 1.8, s });
        if (s > 0.6) { mono(44, y - 3, a, { 'font-size': 14, 'font-weight': 800, fill: INK }); mono(44, y + 16, '@opentelemetry/' + b.replace('@opentelemetry/', ''), { 'font-size': 13.5, fill: MUT }); } });
      if (k === 0) sub(220, 250, 'Node 계측에 필요한 부품 셋', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      if (k >= 1) { const s = k === 1 ? pop(u, 0.3) : 1; card(700, 120, 260, 120, { rx: 12, stroke: ACC, sw: 2.4, s });
        if (s > 0.6) { mono(700, 86, 'new NodeSDK({…})', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
          mono(590, 120, 'serviceName: "checkout"', { 'font-size': 13.5, opacity: k === 1 ? fade(u, 0.6) : 1 });
          if (k >= 2) mono(590, 146, 'traceExporter: OTLP HTTP', { 'font-size': 13.5, opacity: k === 2 ? fade(u, 0.3) : 1 });
          if (k >= 3) mono(590, 172, 'instrumentations: [auto]', { 'font-size': 13.5, opacity: k === 3 ? fade(u, 0.3) : 1 }); }
        if (k === 1) { pill(700, 230, 'service.name = checkout', GOOD, pop(u, 1.3), { mono: true, fs: 13.5 }); sub(700, 270, '실행해 본 span의 resource에 그대로 찍혔다', fade(u, 1.8), { 'font-size': 14 }); } }
      if (k === 2) { R.server(860, 330, null, { s: 0.7 }); fly(700, 190, 730, 330, seg(u, 0.6, 1.6), 'POST /v1/traces', { mono: true, fill: INFO, stay: true });
        pill(560, 380, 'http://collector:4318/v1/traces', INFO, pop(u, 1.4), { mono: true, fs: 13.5 }); sub(560, 300, 'gRPC 4317이 아니라 HTTP 4318', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
      if (k === 3) { ['http', 'express', 'pg'].forEach((n, i) => { const cx = 120 + i * 140, s = pop(u, 0.4 + i * 0.3);
          card(cx, 340, 110, 46, { rx: 8, text: n, fs: 15, fw: 700, mono: true, stroke: INFO, s }); grow(cx, 312, cx, 322, s, INFO); });
        mono(260, 290, 'require 훅에 patch 등록', { 'font-size': 14, 'text-anchor': 'middle', fill: INFO, 'font-weight': 700, opacity: fade(u, 0.3) });
        pill(700, 300, 'sdk.start()', ACC, pop(u, 1.4), { mono: true, fs: 15 }); pill(700, 350, '상태 = started', GOOD, pop(u, 1.8), { fs: 14 }); }
      return; }
    // k4: 순서 실험
    tx(480, 40, '같은 요청 GET /checkout, 불러오는 순서만 바꿔 실행', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
    const rows = [['계측 먼저 → express', GOOD, ['GET /checkout', 'middleware - query', 'middleware - expressInit', 'request handler - /checkout', 'GET']],
      ['express 먼저 → 계측', BAD, ['GET', 'GET']]];
    rows.forEach(([title, col, sp], r) => { const x0 = 40 + r * 460, at = 0.3 + r * 1.0;
      zone(x0, 66, 420, 300, title, { fill: r ? BADBG : GOODBG, stroke: col, sw: 2, op: fade(u, at) });
      sp.forEach((n, i) => { const s = pop(u, at + 0.3 + i * 0.12); card(x0 + 210, 116 + i * 44, 380, 34, { rx: 6, text: n, mono: true, fs: 13.5, stroke: n.startsWith('middleware') || n.startsWith('request') ? INFO : MUT, s }); });
      mono(x0 + 400, 350, `span ${sp.length}개`, { 'font-size': 20, 'font-weight': 800, fill: col, 'text-anchor': 'end', opacity: fade(u, at + 0.8) }); });
    sub(480, 398, 'express span 3개가 빠지고 server span 이름에 라우트도 없다 (sdk-node로 실행)', fade(u, 2.2), { 'font-size': 14 }); }

  // ---------- 4. Java ----------
  function s4(t, c) { const { k, u } = c;
    if (k <= 1) { zone(300, 60, 620, 300, 'JVM', { fill: SOFT, stroke: INK, sw: 2 });
      card(130, 210, 150, 80, { rx: 10, text: 'checkout-app.jar', mono: true, fs: 13.5, stroke: INK });
      const classes = ['OrderController', 'JdbcTemplate', 'KafkaProducer'];
      classes.forEach((n, i) => { const uu = seg(u, 0.2 + i * 0.5, 1.4 + i * 0.5), x = lerp(210, 760, uu), y = 130 + i * 80;
        if (uu <= 0) return; const injected = k === 1 && x > 520;
        card(x, y, 180, 40, { rx: 6, text: n + '.class', mono: true, fs: 13.5, stroke: injected ? ACC : INK, fill: injected ? ACCBG : PANEL });
        if (injected) { el('rect', { x: x + 72, y: y - 26, width: 22, height: 12, rx: 3, fill: ACC }); } });
      if (k === 0) { tx(480, 380, '앱 소스 수정 0줄 · 클래스가 메모리에 올라올 때가 변형 시점', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }
      if (k === 1) { el('rect', { x: 512, y: 80, width: 16, height: 260, rx: 6, fill: ACC, opacity: fade(u, 0.1) });
        card(520, 40, 230, 40, { rx: 20, fill: ACC, stroke: 'none', text: '-javaagent 변형 훅', fs: 14.5, color: PANEL, s: pop(u, 0.1) });
        sub(700, 380, '훅을 지난 클래스에 span 코드가 끼워진다', fade(u, 1.6), { 'font-size': 15, fill: ACC, 'font-weight': 700 }); }
      return; }
    if (k === 2) { const L = [['$ java \\', PANEL], ['    -javaagent:./otel-agent.jar \\', null], ['    -Dotel.service.name=checkout \\', null], ['    -Dotel.exporter.otlp.endpoint=http://collector:4317 \\', null], ['    -Dotel.exporter.otlp.protocol=grpc \\', PANEL], ['    -Dotel.traces.exporter=otlp \\', null], ['    -jar checkout-app.jar', null]];
      terminal(40, 40, 620, 230, L, lerp(1, 7, E(u, 0.2, 1.8)), { title: 'run.sh', fs: 14, lh: 25 });
      collector({ port: u > 2 ? 0 : null });
      card(350, 340, 600, 70, { rx: 10, stroke: WARN, s: pop(u, 1.9) });
      if (u > 2.0) { tx(70, 334, '에이전트 2.x의 기본 프로토콜은 http/protobuf (4318)', { 'font-size': 14.5, 'font-weight': 700 }); tx(70, 360, 'protocol 줄이 없으면 4317로 HTTP를 보내 연결이 실패한다', { 'font-size': 14, fill: BAD }); }
      return; }
    if (k === 3) { const pairs = [['otel.service.name', 'OTEL_SERVICE_NAME'], ['otel.exporter.otlp.endpoint', 'OTEL_EXPORTER_OTLP_ENDPOINT'], ['otel.exporter.otlp.protocol', 'OTEL_EXPORTER_OTLP_PROTOCOL']];
      tx(80, 60, '-D 시스템 프로퍼티', { 'font-size': 15, 'font-weight': 700, fill: MUT }); tx(560, 60, '환경변수', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      pairs.forEach(([a, b], i) => { const y = 110 + i * 80, g = E(u, 0.3 + i * 0.45, 1.0 + i * 0.45);
        card(250, y, 340, 44, { rx: 8, text: '-D' + a, mono: true, fs: 13.5, stroke: INK });
        grow(424, y, 548, y, g, ACC);
        card(720, y, 340, 44, { rx: 8, text: b, mono: true, fs: 13.5, stroke: ACC, color: ACC, s: g > 0.9 ? 1 : 0 }); });
      sub(480, 370, '점은 밑줄로, 소문자는 대문자로 · 결과는 같다', fade(u, 1.9), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // k4: 대상과 대가
    tx(60, 54, '코드 0줄로 얻는 것', { 'font-size': 16, 'font-weight': 800, fill: GOOD });
    ['Spring MVC', 'JDBC', 'HttpClient', 'Kafka'].forEach((n, i) => { const s = pop(u, 0.2 + i * 0.25); card(130 + i * 190, 106, 170, 46, { rx: 10, text: n, fs: 15, fw: 700, stroke: GOOD, s }); check(205 + i * 190, 92, 8, s); });
    tx(60, 200, '대신 치르는 것', { 'font-size': 16, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.2) });
    [['시작 시 클래스 변형', 1.4], ['요청마다 런타임 오버헤드', 1.8]].forEach(([n, at], i) => { const y = 248 + i * 56;
      tx(60, y + 6, n, { 'font-size': 15, fill: INK, opacity: fade(u, at) }); el('rect', { x: 330, y: y - 10, width: 300 * E(u, at, at + 0.6) * (i ? 0.45 : 0.8), height: 22, rx: 5, fill: WARN, opacity: 0.75 }); });
    sub(480, 380, '막대 길이는 개념 표시 · 실제 값은 서비스마다 벤치마크로 잰다', fade(u, 2.2), { 'font-size': 14 }); }

  // ---------- 5. 공통 수렴과 함정 ----------
  function s5(t, c) { const { k, u } = c;
    if (k <= 1) { lanes({}); collector({ port: k === 1 ? 0 : null, hot: true });
      LN.forEach(([n, y], i) => { grow(560, y, 800, 210, k === 0 ? fade(u, 0.4 + i * 0.2) : 1, ACC);
        for (let j = 0; j < 2; j++) dot([[560, y], [800, 210]], (t * 0.6 + j / 2 + i * 0.15) % 1, ACC, 5); });
      const tags = k === 0 ? ['service.name=checkout', 'endpoint=collector:4317'] : ['protocol=grpc', 'deployment.environment=prod'];
      tags.forEach((s2, i) => pill(240 + i * 300, 398, s2, ACC, pop(u, 0.4 + i * 0.4), { mono: true, fs: 13.5 }));
      LN.forEach(([n, y], i) => card(300, y, 200, 40, { rx: 8, text: ['instrument 래퍼', 'NodeSDK 등록', '-javaagent'][i], fs: 14, stroke: GRID }));
      return; }
    if (k === 2) { tx(60, 50, 'parentbased_traceidratio · 0.1', { 'font-size': 16, 'font-weight': 800, class: 'mono' });
      const keep = [false, true, false, false, false];
      keep.forEach((kp, i) => { const x = 120 + i * 175, on = u > 1.2, col = on ? (kp ? ACC : OFF) : INK;
        el('circle', { cx: x, cy: 120, r: 16, fill: on && kp ? ACC : PANEL, stroke: col, 'stroke-width': 2.5, opacity: fade(u, 0.2 + i * 0.1) });
        [-40, 40].forEach((dx, j) => { el('line', { x1: x, y1: 136, x2: x + dx, y2: 200, stroke: col, 'stroke-width': 2, opacity: fade(u, 0.5) * (on && !kp ? 0.4 : 1) });
          el('circle', { cx: x + dx, cy: 212, r: 12, fill: u > 1.7 && kp ? ACC : PANEL, stroke: u > 1.7 ? col : INK, 'stroke-width': 2, opacity: fade(u, 0.5) * (on && !kp ? 0.4 : 1) }); });
        if (on) mono(x, 270, kp ? '저장' : '버림', { 'font-size': 14.5, 'font-weight': 800, fill: kp ? ACC : MUT, 'text-anchor': 'middle' }); });
      sub(480, 330, '루트에서 10% 비율로 정하고, 자식 span은 부모 결정을 따른다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      sub(480, 360, '그래서 trace가 중간에 잘리지 않는다 (트리 5개는 예시)', fade(u, 2.1), { 'font-size': 14 }); return; }
    if (k === 3) { tx(60, 50, '함정 1 · 버전을 짝 맞춘다', { 'font-size': 16, 'font-weight': 800, fill: WARN });
      [['opentelemetry-api / sdk', '1.45.2'], ['opentelemetry-instrumentation', '0.66b2'], ['opentelemetry-distro', '0.66b2']].forEach(([a, b], i) => { const y = 100 + i * 46, s = pop(u, 0.2 + i * 0.3);
        card(330, y, 520, 38, { rx: 8, stroke: GRID, s }); if (s > 0.6) { mono(84, y + 5, a, { 'font-size': 14 }); mono(580, y + 5, b, { 'font-size': 14.5, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end' }); } });
      sub(330, 250, '함께 설치되는 한 벌 (pip가 고른 실제 조합)', fade(u, 1.2), { 'font-size': 14 });
      tx(640, 108, '어긋나면', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.5) }); tx(640, 134, 'patch가 조용히 실패한다', { 'font-size': 14.5, fill: BAD, opacity: fade(u, 1.6) });
      tx(60, 310, '함정 2 · javaagent는 시작 지연과 런타임 비용을 재 본다', { 'font-size': 16, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.9) }); return; }
    // k4: 커버리지·우선순위
    tx(60, 50, '함정 3 · 지원하는 라이브러리만 자동 span이 생긴다', { 'font-size': 16, 'font-weight': 800, fill: WARN });
    [['express', true], ['pg', true], ['사내 RPC 라이브러리', false]].forEach(([n, ok], i) => { const s = pop(u, 0.2 + i * 0.25); card(150 + i * 230, 100, 200, 42, { rx: 8, text: n, fs: 14.5, stroke: ok ? GOOD : BAD, color: ok ? INK : BAD, dash: ok ? null : '5 4', s }); });
    tx(60, 190, '함정 4 · 코드에 박은 값이 환경변수를 이긴다', { 'font-size': 16, 'font-weight': 800, fill: WARN, opacity: fade(u, 0.9) });
    card(250, 250, 380, 44, { rx: 8, stroke: INK, text: 'OTEL_EXPORTER_OTLP_ENDPOINT=…:4317', mono: true, fs: 13.5, s: pop(u, 1.1) });
    card(250, 320, 380, 44, { rx: 8, stroke: ACC, text: 'url: "http://collector:4318/v1/traces"', mono: true, fs: 13.5, color: ACC, s: pop(u, 1.4) });
    grow(445, 250, 640, 285, fade(u, 1.7), MUT, { dash: '5 4' }); cross(560, 262, 10, pop(u, 2.0));
    grow(445, 320, 640, 290, fade(u, 1.8), ACC);
    card(760, 288, 220, 50, { rx: 10, stroke: ACC, text: '실제로 쓰이는 값', fs: 15, fw: 700, color: ACC, s: pop(u, 2.0) });
    sub(480, 395, 'Node의 instrumentation.js가 바로 이 꼴이다 · 엔드포인트는 환경변수로 통일', fade(u, 2.2), { 'font-size': 14 }); }

  const quiz = [
    { q: '세 언어의 계측에서 공통으로 같은 것은 무엇인가?',
      o: ['자동 계측을 켜는 입구', 'OTLP로 Collector에 보내는 출구와 OTEL_* 환경변수', '설치하는 패키지 이름'], a: 1,
      why: 'Python은 실행 래퍼, Node는 등록 파일, Java는 javaagent로 입구가 다르다. 나가는 길은 모두 OTLP로 같은 Collector다.' },
    { q: 'opentelemetry-instrument uvicorn app:app으로 띄우면 /checkout의 server span은 누가 만드는가?',
      o: ['시작 시점에 FastAPI를 patch한 자동 계측', 'app.py 안의 with tracer.start_as_current_span', 'Collector'], a: 0,
      why: '래퍼가 프로세스를 감싸고 FastAPI·requests·psycopg를 바꿔 끼운다. app.py가 직접 여는 span은 validate-cart 하나뿐이다.' },
    { q: 'Node에서 express를 계측 파일보다 먼저 불러오면 어떻게 되는가?',
      o: ['SDK가 시작되지 않아 에러가 난다', 'express는 늦게라도 patch된다', 'express가 patch되지 않아 express span이 빠진다'], a: 2,
      why: 'patch는 require 훅으로 걸리므로 이미 불러온 모듈에는 안 걸린다. 실험에서 span이 5개에서 2개로 줄었다.' },
    { q: 'Java 에이전트 2.x에 -Dotel.exporter.otlp.endpoint=http://collector:4317 만 주면 생기는 문제는 무엇인가?',
      o: ['기본 프로토콜이 http/protobuf라 gRPC 포트에 HTTP로 보내게 된다', '서비스 이름이 지워진다', '바이트코드 변형이 꺼진다'], a: 0,
      why: '에이전트 2.x의 OTLP 기본값은 http/protobuf(4318)다. 4317로 보내려면 protocol=grpc를 함께 준다.' },
    { q: 'OTEL_TRACES_SAMPLER=parentbased_traceidratio에서 자식 span의 기록 여부는 무엇이 정하는가?',
      o: ['자식마다 다시 10% 확률로 정한다', '부모 span의 결정을 따른다', 'Collector가 나중에 정한다'], a: 1,
      why: '루트에서 0.1 비율로 정하고 자식은 부모를 따르므로 trace가 통째로 남거나 통째로 빠진다.' },
  ];

  const summary = [
    'Python은 실행 래퍼, Node는 먼저 불러오는 등록 파일, Java는 javaagent로 자동 계측을 켠다.',
    'Node는 계측을 앱보다 먼저 불러와야 한다. 뒤집으면 express span이 빠진다.',
    '세 언어 모두 OTEL_* 환경변수를 읽지만 기본 프로토콜은 달라서 PROTOCOL을 같이 적는다.',
    '버전 짝, javaagent 비용, 미지원 라이브러리, 코드에 박은 설정이 흔한 함정이다.',
  ];
  const review = [
    { q: 'Node 서비스에서 HTTP span은 보이는데 express 라우트 span만 없다. 먼저 의심할 것은?',
      o: ['--require로 계측 파일을 앱보다 먼저 불러오는지', 'Collector의 4317 포트가 열려 있는지', 'Python과 버전이 같은지'], a: 0,
      why: '계측보다 express를 먼저 불러오면 express에는 patch가 걸리지 않는다. HTTP span만 남는 모습이 실험 결과와 같다.' },
    { q: 'Python·Java 서비스에 같은 OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4317을 줬는데 Java 데이터만 안 들어온다. 이유로 가장 그럴듯한 것은?',
      o: ['Java는 환경변수를 읽지 않는다', 'Java 에이전트 2.x는 기본이 http/protobuf라 gRPC 포트로 HTTP를 보낸다', 'Collector가 Java를 거부한다'], a: 1,
      why: 'Python distro의 기본은 grpc이고 Java 에이전트 2.x는 http/protobuf다. OTEL_EXPORTER_OTLP_PROTOCOL=grpc를 함께 주면 맞춰진다.' },
    { q: '운영에서 Collector 주소를 바꾸려고 환경변수를 고쳤는데 한 서비스만 옛 주소로 계속 보낸다. 먼저 볼 곳은?',
      o: ['샘플링 비율', 'Resource의 service.version', '코드에 exporter url을 직접 적어 둔 곳'], a: 2,
      why: '코드에 박은 설정이 환경변수보다 우선한다. 엔드포인트는 코드에서 빼고 환경변수로 통일해야 한 번에 바뀐다.' },
  ];

  R.page({ title: '세 언어의 입구, 하나의 출구', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
