/* IV-1-1 OTLP — gRPC / HTTP 전송 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: SDK 안의 span 이 OTLP 요청(ExportTraceServiceRequest)으로 묶여 4317(gRPC)·4318(HTTP /v1/traces)로 가는 길.
 * 숫자: 페이지 코드(2048·512·5s·30s·4317·4318) + 실측(Python SDK 1.45.2, opentelemetry-exporter-otlp-proto-http):
 *   checkout span 1개 본문 protobuf 311B · OTLP/JSON 749B · gzip 273B, Content-Type application/x-protobuf,
 *   재시도 대기 2^n 초(±20%) — exporter.py 의 backoff 식. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, zone, cross, check, lock, clock, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통 ----------
  const BODY = { pb: 311, js: 749, gz: 273 };                 // 실측 바이트
  function note(x, y, s, op, a) { return tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {})); }
  // 컨테이너/프로세스 상자: 위에 이름표
  function proc(cx, cy, w, h, name, o) { o = o || {};
    const g = card(cx, cy, w, h, { rx: 10, stroke: o.stroke || INK, sw: o.sw || 2.2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, -h / 2 + 22, name, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: o.stroke || INK }, g);
    if (o.sub) tx(0, -h / 2 + 42, o.sub, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: 'mono' }, g);
    return g; }
  // span 막대 하나
  function spanBar(x, y, w, name, attr, o) { o = o || {}; const op = o.op ?? 1;
    el('rect', { x, y, width: w, height: 30, rx: 6, fill: o.fill || INFOBG, stroke: o.stroke || INFO, 'stroke-width': 2, opacity: op });
    mono(x + 10, y + 20, name, { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: op });
    if (attr) mono(x + w - 10, y + 20, attr, { 'font-size': 13.5, fill: INK, 'text-anchor': 'end', opacity: op }); }

  // ---------- 1. OTLP — 하나의 표준 ----------
  const S1 = { sx: 30, sy: 96, sw: 320, sh: 300, cx: 700, cy: 330 };
  function sdkFrame(k, u) {
    zone(S1.sx, S1.sy, S1.sw, S1.sh, 'SDK (앱 프로세스 안)', { fill: SOFT, stroke: GRID, sw: 1.5 });
    ['traces', 'metrics', 'logs'].forEach((s, i) => pill(90 + i * 100, 140, s, i === 0 ? INFO : MUT, k === 0 ? pop(u, 1.4 + i * 0.15) : 1, { mono: true, fs: 14 }));
    if (k === 0) sub(190, 176, '세 신호 모두 같은 OTLP 규격', fade(u, 1.9), { 'font-size': 13.5 }); }
  function s1(t, c) { const { k, u } = c;
    // 맨 위: import 경로. grpc 조각이 전송을 정한다
    const parts = ['opentelemetry.exporter.otlp.proto.', 'grpc', '.trace_exporter'], fs = 15, x0 = 480 - tw(parts.join(''), fs) / 2;
    const tp = k === 0 ? E(u, 0.1, 1.0) : 1, full = parts.join(''), shown = full.slice(0, Math.round(full.length * tp));
    let xx = x0, used = 0;
    parts.forEach((p, i) => { const s = shown.slice(used, used + p.length); used += p.length; if (!s) return;
      if (i === 1 && s.length === p.length) el('rect', { x: xx - 4, y: 30, width: tw(p, fs) + 8, height: 26, rx: 5, fill: ACCBG, stroke: ACC, 'stroke-width': 2, opacity: k === 0 ? fade(u, 1.0) : 1 });
      mono(xx, 49, s, { 'font-size': fs, 'font-weight': i === 1 ? 800 : 500, fill: i === 1 ? ACC : INK }); xx += tw(p, fs); });
    if (k === 0) note(x0 + tw(parts[0], fs) + 20, 82, '← 이 조각이 전송 방식 = gRPC', fade(u, 1.3), { fill: ACC, 'font-size': 14.5 });
    sdkFrame(k, u);
    // 1: Resource 태그가 SDK 에 붙는다
    if (k >= 1) { const g = k === 1 ? E(u, 0.2, 1.0) : 1;
      card(lerp(560, 190, g), lerp(150, 196, g), 270, 34, { rx: 8, stroke: GOOD, sw: 2, fill: GOODBG, text: 'service.name = checkout-api', fs: 14, mono: true, fw: 700, color: INK });
      if (k === 1) sub(190, 238, 'TracerProvider(resource=…)', fade(u, 1.2), { class: 'mono', 'font-size': 13.5, fill: INK }); }
    // 3: 큐 + 전역 등록
    if (k >= 3) { const g = k === 3 ? E(u, 0.2, 1.2) : 1, n = Math.round(6 * g);
      tx(56, 252, 'BatchSpanProcessor 큐', { 'font-size': 13.5, 'font-weight': 700, fill: WARN });
      cells(56, 262, Array(6).fill(''), { w: 40, h: 26, gap: 4, style: (i) => (i < n ? { stroke: WARN, fill: WARNBG } : { stroke: GRID, op: 0.5 }) });
      if (k === 3) { pill(540, 200, 'set_tracer_provider · 전역', INK, pop(u, 1.5), { fs: 13.5 }); grow(330, 196, 425, 200, E(u, 1.3, 1.7), MUT); } }
    // 2: exporter 와 파이프, Collector
    if (k >= 2) { const g = k === 2 ? E(u, 0.2, 1.2) : 1;
      card(190, 340, 250, 40, { rx: 8, stroke: ACC, sw: 2.2, text: 'OTLPSpanExporter', fs: 15, mono: true, fw: 700, color: ACC });
      el('line', { x1: 315, y1: 340, x2: lerp(315, 620, g), y2: 340, stroke: ACC, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.5 });
      proc(S1.cx, S1.cy, 160, 76, 'otel-collector', { sub: ':4317', stroke: ACC, s: k === 2 ? pop(u, 1.0) : 1 });
      ['Tempo', 'Jaeger', 'SaaS'].forEach((b, i) => { const y = 270 + i * 50, op = k === 2 ? fade(u, 1.4 + i * 0.2) : 0.9;
        grow(782, S1.cy, 852, y, k === 2 ? E(u, 1.4 + i * 0.2, 1.9 + i * 0.2) : 1, MUT); pill(898, y, b, MUT, 1, { fs: 14, op }); });
      if (k === 2) note(420, 410, '계측 코드는 그대로, 목적지만 endpoint 한 줄', fade(u, 2.0), { fill: MUT, 'font-size': 14.5 }); }
    // 4: span → 요청 → 파이프
    if (k === 4) { spanBar(52, 260, 276, 'checkout', 'order.id=A-1024', { op: fade(u, 0.2) });
      const f = E(u, 0.6, 1.4);
      el('rect', { x: 400, y: 110, width: 400, height: lerp(20, 150, f), rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 1.8, opacity: fade(u, 0.6) });
      if (f > 0.5) { mono(414, 132, 'ExportTraceServiceRequest', { 'font-size': 14, 'font-weight': 800 });
        el('rect', { x: 414, y: 142, width: 372, height: 108, rx: 6, fill: SOFT, stroke: GRID, opacity: fade(u, 1.0) });
        mono(426, 162, 'resourceSpans ▸ resource', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.0) });
        mono(426, 182, 'service.name = checkout-api', { 'font-size': 13.5, fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.1) });
        mono(426, 206, 'scopeSpans ▸ spans', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.2) });
        mono(426, 228, 'checkout · order.id=A-1024', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.3) }); }
      dot([[315, 340], [620, 340]], seg(u, 1.6, 2.5), ACC, 9);
      if (u > 1.6) pill(470, 300, 'protobuf 바이너리 push', ACC, pop(u, 1.6), { fs: 13.5 }); } }

  // ---------- 2. gRPC vs HTTP ----------
  const LG = 132, LH = 300;            // 두 레인의 y
  function lane(y, name, col, u0, k) { pill(84, y, name, col, 1, { mono: true, fs: 14 }); }
  function port(y, num, col) { card(880, y, 92, 44, { rx: 8, stroke: col, sw: 2.4, text: num, fs: 16, mono: true, fw: 800, color: col }); }
  function addr(x, y, parts) {   // parts: [[text, color, op, strike]]
    let xx = x; parts.forEach(([s, col, op, strike]) => { if (!s || (op ?? 1) <= 0) { xx += tw(s || '', 15); return; }
      mono(xx, y, s, { 'font-size': 15, 'font-weight': 700, fill: col || INK, opacity: op ?? 1 });
      if (strike) el('line', { x1: xx - 2, y1: y - 5, x2: xx + tw(s, 15) + 2, y2: y - 5, stroke: BAD, 'stroke-width': 2.5, opacity: op ?? 1 });
      xx += tw(s, 15); }); return xx; }
  function s2(t, c) { const { k, u } = c;
    if (k === 4) {   // 조합표
      lbl(480, 46, '포트·경로 조합 — 맞지 않으면 예외 없이 안 간다', 1, { 'font-size': 17 });
      const cols = ['otel-collector:4317', 'http://…:4318/v1/traces'], rows = ['GrpcExporter', 'HttpExporter'];
      cols.forEach((s, j) => mono(440 + j * 260, 104, s, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT }));
      rows.forEach((s, i) => mono(140, 168 + i * 110, s, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }));
      [[1, 0], [0, 1]].forEach((r, i) => r.forEach((ok, j) => { const cx = 440 + j * 260, cy = 168 + i * 110, s = pop(u, 0.3 + (i * 2 + j) * 0.3);
        card(cx, cy, 230, 84, { rx: 10, stroke: ok ? GOOD : BAD, fill: ok ? GOODBG : BADBG, sw: 2, s });
        if (ok) check(cx - 70, cy, 13, s); else cross(cx - 70, cy, 11, s);
        tx(cx - 44, cy + 6, ok ? '전송된다' : '조용히 실패', { 'font-size': 16, 'font-weight': 800, fill: ok ? GOOD : BAD, opacity: fade(u, 0.4 + (i * 2 + j) * 0.3) }); }));
      note(480, 400, '신호 하나에는 exporter 하나만 건다', fade(u, 1.8), { 'text-anchor': 'middle', fill: MUT }); return; }
    if (k === 5) {   // 실측 본문
      lbl(480, 46, 'checkout span 1개를 /v1/traces로 보낸 본문 (Python SDK 1.45 실측)', 1, { 'font-size': 16 });
      const rows = [['protobuf', BODY.pb, 'application/x-protobuf', ACC], ['OTLP/JSON', BODY.js, 'application/json', WARN], ['protobuf + gzip', BODY.gz, 'Content-Encoding: gzip', GOOD]];
      rows.forEach(([n, v, ct, col], i) => { const y = 108 + i * 92;
        tx(60, y + 14, n, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.4) });
        hbar(240, y, 520, v, BODY.js, { h: 24, col, u: E(u, 0.3 + i * 0.4, 1.1 + i * 0.4), text: v + 'B' });
        mono(240, y + 48, ct, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.6 + i * 0.4) }); });
      note(480, 398, '같은 내용: 바이너리가 JSON의 절반 아래, gzip이면 더 준다', fade(u, 1.9), { 'text-anchor': 'middle', fill: MUT, 'font-size': 14.5 }); return; }
    // 레인 두 개
    const gOn = 1, hOn = k >= 2;
    lane(LG, 'gRPC', ACC); port(LG, '4317', ACC);
    const gg = k === 0 ? E(u, 0.3, 1.3) : 1;
    el('rect', { x: 150, y: LG - 20, width: lerp(0, 680, gg), height: 40, rx: 20, fill: ACCBG, stroke: ACC, 'stroke-width': 2 });
    if (gg > 0.9) { tx(490, LG + 46, 'HTTP/2 연결 하나를 계속 쓴다 · 바이너리 프레임', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: k === 0 ? fade(u, 1.3) : 1 });
      for (let i = 0; i < 6; i++) dot([[165, LG], [815, LG]], ((t * 0.5 + i / 6) % 1), ACC, 6); }
    // 주소 막대 (gRPC)
    if (k >= 1) { const op = k === 1 ? fade(u, 0.2) : 1;
      const end = addr(160, LG - 44, [['otel-collector:4317', ACC, op]]);
      if (k === 1) { addr(end + 4, LG - 44, [['/v1/traces', BAD, fade(u, 1.0), true]]); note(end + 150, LG - 44, '경로를 붙이지 않는다', fade(u, 1.5), { fill: BAD, 'font-size': 14.5 }); } }
    if (hOn) { lane(LH, 'HTTP', WARN); port(LH, '4318', WARN);
      const hg = k === 2 ? E(u, 0.2, 1.0) : 1;
      el('line', { x1: 150, y1: LH, x2: lerp(150, 830, hg), y2: LH, stroke: WARN, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });
      if (hg > 0.9) for (let i = 0; i < 3; i++) { const f = ((t * 0.35 + i / 3) % 1);
        card(lerp(190, 790, f), LH, 66, 28, { rx: 5, stroke: WARN, sw: 2, fill: WARNBG, text: 'POST', fs: 13.5, mono: true, fw: 800, color: WARN }); }
      if (hg > 0.9) tx(490, LH + 46, '요청마다 일반 HTTP POST · 프록시·LB·방화벽을 잘 지난다', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: k === 2 ? fade(u, 1.0) : 1 }); }
    if (k >= 3) { const op = k === 3 ? fade(u, 0.2) : 1;
      const end = addr(160, LH - 44, [['http://otel-collector:4318', WARN, op]]);
      const pf = k === 3 ? pop(u, 1.0) : 1;
      if (pf > 0.05) { el('rect', { x: end + 2, y: LH - 63, width: tw('/v1/traces', 15) + 8, height: 26, rx: 5, fill: GOODBG, stroke: GOOD, 'stroke-width': 2, opacity: Math.min(1, pf) });
        mono(end + 6, LH - 44, '/v1/traces', { 'font-size': 15, 'font-weight': 800, fill: GOOD, opacity: Math.min(1, pf) }); }
      if (k === 3) note(end + 120, LH - 44, '신호별 경로가 꼭 붙는다', fade(u, 1.5), { fill: GOOD, 'font-size': 14.5 }); } }

  // ---------- 3. 환경변수 ----------
  const ENV = [['PROTOCOL', 'grpc', 0], ['ENDPOINT', 'https://otel-collector:4317', 0], ['HEADERS', 'api-key=…,x-tenant=seoul', 1],
    ['COMPRESSION', 'gzip', 2], ['CERTIFICATE', '/etc/ssl/certs/otel-ca.pem', 2], ['TIMEOUT', '10', 3], ['TRACES_ENDPOINT', '…vendor.io:4318/v1/traces', 3], ['TRACES_PROTOCOL', 'http/protobuf', 3]];
  function envPanel(k, u) { el('rect', { x: 24, y: 40, width: 470, height: 336, rx: 10, fill: INK });
    mono(40, 66, 'OTEL_EXPORTER_OTLP_*', { 'font-size': 14, 'font-weight': 700, fill: OFF });
    ENV.forEach(([key, v, at], i) => { if (at > k) return; const y = 98 + i * 34, op = at === k ? fade(u, 0.2 + (i - ENV.findIndex((e) => e[2] === k)) * 0.35) : 1;
      mono(40, y, key, { 'font-size': 14, 'font-weight': 700, fill: 'var(--term)', opacity: op });
      mono(212, y, '= ' + v, { 'font-size': 14, fill: PANEL, opacity: op }); }); }
  function envelope(k, u, c) { const x = 560, y = 60, w = 360;
    el('rect', { x, y, width: w, height: 200, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    tx(x + 16, y + 26, 'SDK가 만든 export 요청', { 'font-size': 14, 'font-weight': 800 });
    mono(x + 16, y + 54, 'grpc → otel-collector:4317', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: k === 0 ? fade(u, 1.2) : 1 });
    if (k >= 1) ['api-key: ••••', 'x-tenant: seoul'].forEach((h, i) => pill(x + 80 + i * 160, y + 88, h, INFO, k === 1 ? pop(u, 0.4 + i * 0.3) : 1, { mono: true, fs: 13.5 }));
    if (k >= 2) { const b = k === 2 ? tween(BODY.pb, BODY.gz, u) : BODY.gz;
      tx(x + 16, y + 132, '본문', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      el('rect', { x: x + 60, y: y + 118, width: 220 * b / BODY.pb, height: 20, rx: 4, fill: k === 2 && u < 0.4 ? OFF : GOOD });
      mono(x + 60 + 220 * b / BODY.pb + 8, y + 133, Math.round(b) + 'B', { 'font-size': 14, 'font-weight': 700 });
      lock(x + 40, y + 172, true, GOOD, k === 2 ? pop(u, 1.2) : 1); mono(x + 66, y + 178, 'TLS · otel-ca.pem', { 'font-size': 13.5, fill: GOOD, opacity: k === 2 ? fade(u, 1.3) : 1 }); }
    if (k >= 3) { clock(x + w - 40, y + 168, 18, k === 3 ? E(u, 0.3, 1.5) : 1, WARN); mono(x + w - 80, y + 174, '10s', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' }); } }
  function s3(t, c) { const { k, u } = c;
    envPanel(k, u);
    grow(500, 150, 552, 150, k === 0 ? E(u, 0.8, 1.2) : 1, MUT);
    envelope(k, u, c);
    if (k === 1) { cross(600, 330, 10, pop(u, 1.4)); note(620, 336, '헤더가 빠지면 401로 버려진다', fade(u, 1.5), { fill: BAD }); }
    if (k === 2) note(560, 300, '압축 기본값은 none — 켜야 줄어든다', fade(u, 1.6), { fill: MUT, 'font-size': 14.5 });
    if (k === 3) { const f = E(u, 0.6, 1.6);
      grow(740, 262, 640, 320, f, ACC); pill(650, 340, 'metrics·logs → :4317 grpc', ACC, pop(u, 1.4), { fs: 13.5, mono: true });
      grow(740, 262, 840, 320, f, WARN); pill(820, 380, 'traces → :4318/v1/traces', WARN, pop(u, 1.6), { fs: 13.5, mono: true });
      tx(560, 414, '신호별 값이 공통 값을 덮는다', { 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: fade(u, 2.0) }); }
    if (k === 4) { el('rect', { x: 24, y: 386, width: 470, height: 30, rx: 6, fill: INK, opacity: fade(u, 0.2) });
      mono(40, 406, '$ opentelemetry-instrument python app.py', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.3) });
      [['http:// 평문', '암호화 안 됨'], ['헤더 누락', '401'], ['압축 off', '대역폭 증가']].forEach(([a, b], i) => { const y = 296 + i * 40, s = pop(u, 0.9 + i * 0.3);
        card(740, y, 340, 32, { rx: 16, stroke: BAD, sw: 1.8, fill: BADBG, s }); tx(590, y + 5, a, { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0 + i * 0.3) });
        tx(890, y + 5, b, { 'font-size': 13.5, fill: INK, 'text-anchor': 'end', opacity: fade(u, 1.0 + i * 0.3) }); }); } }

  // ---------- 4. 배치·큐·재시도 ----------
  const Q = { x: 230, y: 160, w: 480, h: 44 };
  function app(o) { o = o || {}; card(100, 182, 120, 72, { rx: 10, stroke: o.stroke || INK, sw: 2.2, text: 'checkout-api\n(앱)', fs: 14.5 });
    if (o.beat) { const s = 1 + 0.08 * Math.max(0, Math.sin(o.beat * 6)); el('circle', { cx: 100, cy: 238, r: 6 * s, fill: GOOD }); sub(100, 262, '응답 중', 1, { fill: GOOD, 'font-weight': 700 }); } }
  function col(o) { o = o || {}; proc(870, 182, 120, 72, 'Collector', { sub: ':4317', stroke: o.down ? BAD : ACC }); if (o.down) cross(870, 182, 16, o.down); }
  function queue(fill, o) { o = o || {};
    el('rect', { x: Q.x, y: Q.y, width: Q.w, height: Q.h, rx: 8, fill: PANEL, stroke: o.full ? BAD : WARN, 'stroke-width': 2.4 });
    el('rect', { x: Q.x + 3, y: Q.y + 3, width: Math.max(0, (Q.w - 6) * clamp(fill)), height: Q.h - 6, rx: 6, fill: o.full ? BAD : WARN, opacity: 0.35 });
    for (let i = 1; i < 4; i++) el('line', { x1: Q.x + i * Q.w / 4, y1: Q.y + 4, x2: Q.x + i * Q.w / 4, y2: Q.y + Q.h - 4, stroke: WARN, 'stroke-width': 1.5, 'stroke-dasharray': '3 4' });
    tx(Q.x, Q.y - 12, 'BatchSpanProcessor 큐', { 'font-size': 14, 'font-weight': 700, fill: WARN }); }
  function s4(t, c) { const { k, u } = c;
    col({ down: k === 4 ? pop(u, 0.3) : 0 });
    app({ beat: k === 4 ? t : 0 });
    if (k === 0) { for (let i = 0; i < 7; i++) { const f = (t * 0.6 + i / 7) % 1, y = 150 + (i % 4) * 22;
        dot([[160, y], [810, y]], f, INFO, 5); el('line', { x1: 160, y1: y, x2: 810, y2: y, stroke: GRID, 'stroke-width': 1 }); }
      card(480, 300, 360, 44, { rx: 22, stroke: BAD, sw: 2, text: 'span 1개 = 네트워크 왕복 1번', fs: 15, color: BAD, s: pop(u, 0.8) });
      sub(480, 340, '아직 큐가 없다 — exporter만 있다', fade(u, 1.4), { 'font-size': 14 }); return; }
    const fillTo = k === 1 ? E(u, 0.4, 2.0) * 0.4 : k === 2 ? 0.4 : k === 3 ? 0.25 + 0.15 * Math.abs(Math.sin(t)) : lerp(0.4, 1, E(u, 0.4, 1.8));
    queue(fillTo, { full: k === 4 && u > 1.8 });
    if (k <= 3) for (let i = 0; i < 4; i++) dot([[160, 182], [Q.x + 10, 182]], ((t * 0.9 + i / 4) % 1), INFO, 5);
    if (k === 1) { card(480, 290, 340, 40, { rx: 20, stroke: GOOD, sw: 2, text: '모았다가 한 번에 보낸다', fs: 15, color: GOOD, s: pop(u, 1.0) }); }
    if (k === 2) { mono(Q.x + Q.w, Q.y - 12, 'max_queue_size = 2048', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' });
      const f = E(u, 0.8, 1.8); el('rect', { x: lerp(Q.x, 740, f), y: lerp(Q.y + 60, 96, f), width: Q.w / 4, height: 28, rx: 6, fill: ACCBG, stroke: ACC, 'stroke-width': 2, opacity: fade(u, 0.4) });
      mono(lerp(Q.x, 740, f) + Q.w / 8, lerp(Q.y + 60, 96, f) + 19, '512개', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      sub(Q.x + Q.w / 8, Q.y + 112, 'max_export_batch_size = 512', fade(u, 0.6), { class: 'mono', fill: INK }); }
    if (k === 3) { const ax = R.axes(160, 290, 640, 60, { x: [0, 20], y: [0, 1], xt: [0, 5, 10, 15, 20] });
      tx(160, 280, '시간(초)', { 'font-size': 13.5, fill: MUT });
      [5, 10, 15].forEach((s, i) => { const at = 0.3 + i * 0.5; const g = pop(u, at);
        el('rect', { x: ax.X(s) - 14, y: 310, width: 28, height: 40 * Math.min(1, g), rx: 4, fill: ACC, opacity: 0.8 });
        if (g > 0.5) dot([[ax.X(s), 300], [870, 222]], seg(u, at + 0.2, at + 0.9), ACC, 5); });
      card(700, 128, 280, 32, { rx: 16, stroke: MUT, sw: 1.6, text: '한 번 export가 30s 넘으면 끊는다', fs: 13.5, color: INK, s: pop(u, 1.8) });
      mono(Q.x, Q.y + 70, 'schedule_delay_millis = 5000', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.3) }); }
    if (k === 4) { const delays = [1, 2, 4, 8, 16];
      delays.forEach((d, i) => { const x = 330 + i * 92, s = pop(u, 0.5 + i * 0.22);
        card(x, 270, 74, 30, { rx: 15, stroke: WARN, sw: 1.8, fill: WARNBG, text: d + 's', fs: 14, mono: true, fw: 700, color: WARN, s }); });
      sub(514, 304, '재시도 대기 = 2ⁿ초 (±20%) · 남은 타임아웃 안에서만', fade(u, 1.5), { 'font-size': 14, fill: INK });
      if (u > 1.8) { mono(Q.x + Q.w, Q.y - 12, '2048 / 2048', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' });
        for (let i = 0; i < 3; i++) { const f = ((t * 0.8 + i / 3) % 1); el('circle', { cx: Q.x - 20 + f * 30, cy: 160 + f * f * 200, r: 5, fill: BAD, opacity: 1 - f }); }
        note(Q.x - 40, 384, '넘친 새 span은 버린다 (drop)', fade(u, 2.0), { fill: BAD }); note(600, 384, '앱은 멈추지 않는다', fade(u, 2.2), { fill: GOOD }); } } }

  // ---------- 5. SDK→Collector vs 직접 ----------
  function container(cx, cy, w, h, name, img, o) { o = o || {}; const g = card(cx, cy, w, h, { rx: 8, stroke: o.stroke || INK, sw: 2.2, s: o.s, op: o.op });
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: 26, rx: 8, fill: o.stroke || INK }, g);
    tx(0, -h / 2 + 18, name, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: PANEL }, g);
    if (img) tx(0, -h / 2 + 46, img, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: 'mono' }, g); return g; }
  function s5(t, c) { const { k, u } = c;
    if (k === 4) {   // 비교
      [['직접 전송', 40, BAD], ['Collector 경유', 500, GOOD]].forEach(([n, x, cl]) => { zone(x, 34, 420, 372, null, { fill: SOFT }); lbl(x + 210, 62, n, 1, { fill: cl, 'font-size': 17 }); });
      const apps = [120, 220, 320], bes = ['Tempo', 'Prometheus', 'Loki'];
      apps.forEach((y, i) => { card(110, y, 104, 40, { rx: 8, text: 'app ' + (i + 1), fs: 14.5 }); card(570, y, 104, 40, { rx: 8, text: 'app ' + (i + 1), fs: 14.5 }); });
      bes.forEach((b, j) => { const y = 120 + j * 100; pill(400, y, b, MUT, 1, { fs: 13.5 }); pill(890, y, b, MUT, 1, { fs: 13.5 }); });
      apps.forEach((ya, i) => bes.forEach((b, j) => { const f = E(u, 0.2 + (i * 3 + j) * 0.08, 0.6 + (i * 3 + j) * 0.08); grow(162, ya, 345, 120 + j * 100, f, BAD, { sw: 1.6, plain: true }); }));
      sub(250, 392, '9개 연결 · 앱마다 인증·재시도·라우팅', fade(u, 1.2), { fill: BAD, 'font-weight': 700, 'font-size': 14 });
      proc(730, 220, 110, 70, 'Collector', { stroke: ACC, s: pop(u, 0.4) });
      apps.forEach((ya, i) => grow(622, ya, 675, 220, E(u, 0.6 + i * 0.1, 1.0 + i * 0.1), ACC, { sw: 2 }));
      bes.forEach((b, j) => grow(785, 220, 842, 120 + j * 100, E(u, 1.0 + j * 0.1, 1.4 + j * 0.1), ACC, { sw: 2 }));
      sub(710, 392, '백엔드 교체 = Collector 설정만', fade(u, 1.8), { fill: GOOD, 'font-weight': 700, 'font-size': 14 }); return; }
    container(170, 200, 210, 120, 'checkout-api', 'checkout:latest', { s: k === 0 ? pop(u, 0.3) : 1 });
    if (k === 0) note(170, 300, '아직 텔레메트리 설정 없음', fade(u, 1.0), { 'text-anchor': 'middle', fill: MUT });
    if (k >= 1) { const op = k === 1 ? fade(u, 0.2) : 1;
      mono(80, 238, 'ENDPOINT=…collector:4317', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: op });
      mono(80, 256, 'PROTOCOL=grpc', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: op });
      const f = k === 1 ? E(u, 0.8, 1.8) : 1; grow(278, 200, lerp(278, 512, f), 200, f, ACC, { sw: 3 });
      if (k === 1) { pill(840, 200, '실제 백엔드?', MUT, pop(u, 1.6), { fs: 14 }); note(760, 250, '앱은 몰라도 된다', fade(u, 2.0), { fill: MUT, 'text-anchor': 'middle' }); } }
    if (k >= 2) { container(640, 200, 240, 150, 'otel-collector', 'collector-contrib:0.96.0', { stroke: ACC, s: k === 2 ? pop(u, 0.3) : 1 });
      const f = k === 2 ? pop(u, 1.0) : 1;
      card(640, 240, 150, 34, { rx: 6, stroke: WARN, sw: 1.8, fill: WARNBG, text: 'config.yaml', fs: 14, mono: true, fw: 700, color: WARN, s: f });
      if (k === 2) sub(640, 300, '배치·필터·라우팅이 여기 모인다', fade(u, 1.5), { 'font-size': 14, fill: INK }); }
    if (k === 3) { [[170, '4317', 'gRPC', ACC], [230, '4318', 'HTTP', WARN]].forEach(([y, p, n, cl], i) => { const s = pop(u, 0.3 + i * 0.3);
        card(512, y, 66, 30, { rx: 6, stroke: cl, sw: 2.2, fill: PANEL, text: p, fs: 14, mono: true, fw: 800, color: cl, s }); });
      [['node SDK', 330, '4318'], ['java SDK', 380, '4317']].forEach(([n, y, p], i) => { const s = pop(u, 1.2 + i * 0.3);
        card(170, y, 130, 32, { rx: 16, stroke: MUT, sw: 1.6, text: n, fs: 14, s });
        if (s > 0.9) grow(236, y, 478, p === '4318' ? 240 : 180, E(u, 1.5 + i * 0.3, 2.1 + i * 0.3), p === '4318' ? WARN : ACC, { sw: 2 }); });
      note(780, 330, '어떤 SDK가 와도 받는 입구', fade(u, 2.0), { 'text-anchor': 'middle' }); } }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: '계측 코드를 고치지 않고 trace를 보내는 백엔드를 Jaeger에서 SaaS로 바꾸려면 무엇만 바꾸면 되나?',
      o: ['span을 만드는 tracer 코드', 'exporter의 endpoint(목적지)', 'Resource의 service.name'], a: 1,
      why: 'OTLP는 벤더 중립 규격이라 같은 OTLPSpanExporter로 어느 호환 백엔드에도 보낸다. 바뀌는 것은 endpoint 한 줄이다.' },
    { q: 'HTTP exporter에 endpoint를 직접 줄 때 올바른 값은 무엇인가?',
      o: ['otel-collector:4317', 'http://otel-collector:4318', 'http://otel-collector:4318/v1/traces'], a: 2,
      why: 'HTTP는 포트 4318에 신호별 경로 /v1/traces가 꼭 붙는다. 경로가 없거나 4317로 보내면 예외 없이 전송만 안 된다.' },
    { q: 'Python 앱에 OTEL_EXPORTER_OTLP_TIMEOUT=10000을 주면 export 타임아웃은 어떻게 되나?',
      o: ['스펙대로 10초', 'Python SDK가 초로 읽어 10000초', '값이 무시되고 기본 30초'], a: 1,
      why: '스펙 단위는 밀리초지만 Python SDK 1.45는 이 값을 초로 읽는다. 실제로 돌려 보면 10000.0초가 된다. 그래서 코드에는 10을 넣었다.' },
    { q: 'Collector가 죽어 export가 계속 실패할 때 BatchSpanProcessor는 어떻게 하나?',
      o: ['큐가 2048개로 차면 새 span을 버리고 앱은 계속 돈다', '큐를 끝없이 늘려 span을 모두 지킨다', '앱의 요청 처리를 멈추고 기다린다'], a: 0,
      why: '재시도는 남은 타임아웃 안에서만 하고, 큐 상한 2048을 넘긴 span은 drop 한다. 관측이 앱을 멈추지 않게 하는 장치다.' },
    { q: '앱이 Collector의 4317로만 보내게 하는 구성에서, 백엔드를 바꿀 때 다시 배포해야 하는 것은 무엇인가?',
      o: ['모든 앱 컨테이너', '앱과 Collector 둘 다', 'Collector 설정만'], a: 2,
      why: '앱은 로컬 Collector 주소만 안다. 배치·재시도·라우팅과 백엔드 주소는 Collector 설정에 모여 있어 그쪽만 바꾸면 된다.' },
  ];

  // ---------- 정리·복습 ----------
  const summary = [
    'OTLP는 trace·metric·log를 한 규격으로 실어 나르고, 목적지는 endpoint로 바꾼다.',
    'gRPC는 host:4317처럼 경로가 없고, HTTP는 4318에 /v1/traces 같은 신호별 경로가 붙는다.',
    '운영에서는 OTEL_EXPORTER_OTLP_* 환경변수로 프로토콜, 헤더, gzip, TLS를 넣는다.',
    'BatchSpanProcessor는 2048개 큐에 모아 512개씩 보내고, 넘치면 새 span을 버린다.',
  ];
  const review = [
    { q: 'HTTP exporter로 바꾼 뒤 Collector에 trace가 하나도 안 온다. 오류 로그도 없다. 먼저 의심할 것은?',
      o: ['BatchSpanProcessor의 큐 크기', 'endpoint가 4317 이거나 /v1/traces가 빠졌는지', 'Resource의 service.name 철자'], a: 1,
      why: '포트와 경로가 전송 방식과 맞지 않으면 예외 없이 전송만 안 된다. HTTP는 4318과 /v1/traces가 짝이다.' },
    { q: 'SaaS 백엔드로 보내는데 대역폭 비용이 크게 나온다. 환경변수 중 먼저 볼 것은?',
      o: ['OTEL_EXPORTER_OTLP_TIMEOUT', 'OTEL_EXPORTER_OTLP_HEADERS', 'OTEL_EXPORTER_OTLP_COMPRESSION'], a: 2,
      why: '압축 기본값은 none이다. 실측에서 span 하나 311바이트가 gzip을 켜면 273바이트로 줄었다.' },
    { q: '앱 열 개가 각자 백엔드에 직접 보내고 있다. 샘플링 정책을 바꾸려면 앱 열 개를 다 배포해야 한다. 알맞은 구조는?',
      o: ['앱마다 exporter를 두 개씩 건다', '앱은 로컬 Collector로만 보내고 정책은 Collector에 둔다', '배치를 끄고 span을 하나씩 바로 보낸다'], a: 1,
      why: 'Collector를 거치면 샘플링·배치·라우팅이 한곳에 모인다. 정책을 바꿀 때 앱은 그대로 둔다.' },
  ];

  R.page({ title: 'OTLP 전송 — SDK에서 백엔드까지', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
