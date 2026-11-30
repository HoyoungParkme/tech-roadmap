/* V-1-4 통합 패턴 — k8s · Mesh · FastAPI — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, snippet } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 파드: 바깥 틀 + 안의 컨테이너들 [[이름, 색, o]]
  function pod(x, y, w, h, name, ctrs, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 12, fill: PANEL, stroke: o.stroke || INK, 'stroke-width': 2, opacity: o.op ?? 1 });
    tx(x + 12, y + 22, name, { 'font-size': 14, 'font-weight': 800, class: 'mono', opacity: o.op ?? 1 });
    const cw = (w - 16 - (ctrs.length - 1) * 8) / ctrs.length;
    ctrs.forEach(([n, col, co], i) => { co = co || {}; const cx = x + 8 + i * (cw + 8);
      el('rect', { x: cx, y: y + 34, width: cw, height: h - 44, rx: 8, fill: co.fill || SOFT, stroke: col, 'stroke-width': co.sw || 1.8, 'stroke-dasharray': co.dash, opacity: (o.op ?? 1) * (co.op ?? 1) });
      tx(cx + cw / 2, y + 34 + (h - 44) / 2 + 5, n, { 'text-anchor': 'middle', 'font-size': co.fs || 14, 'font-weight': 700, fill: col, opacity: (o.op ?? 1) * (co.op ?? 1) }); }); }
  // YAML 카드: lines 를 shown 줄까지
  function yaml(x, y, w, lines, shown, o) { o = o || {}; const lh = 22, h = lines.length * lh + 22;
    el('rect', { x, y, width: w, height: h, rx: 8, fill: SOFT, stroke: o.stroke || GRID, 'stroke-width': 1.5 });
    lines.forEach((s, i) => { const op = clamp(shown - i); if (op <= 0) return; const hot = o.hot && o.hot.includes(i);
      mono(x + 14, y + 26 + i * lh, s, { 'font-size': 13.5, fill: hot ? ACC : INK, 'font-weight': hot ? 800 : 400, opacity: op }); }); }

  // 1. Operator 자동 주입
  const CR = ['kind: Instrumentation', 'metadata:', '  name: python-instrumentation', '  namespace: shop', 'spec:', '  exporter:', '    endpoint: http://otel-agent…:4318', '  propagators: [tracecontext, baggage]', '  sampler: parentbased_traceidratio 0.1', '  python.env: OTLP_PROTOCOL=http/protobuf'];
  function s1(t, c) { const { k, u } = c;
    const shown = [4, 7, 8, 10, 10, 10][k], prev = [0, 4, 7, 8, 10, 10][k];
    yaml(24, 30, 400, CR, lerp(prev, shown, E(u, 0.2, 1.4)), { stroke: ACC, hot: [[0, 2, 3], [5, 6], [7], [8, 9], [], []][k] });
    if (k === 2) { // traceparent 생김새 (W3C 문서 예시)
      const parts = [['00', '버전', MUT], ['4bf92f3577b34da6a3ce929d0e0e4736', 'trace-id', ACC], ['00f067aa0ba902b7', 'parent-id', INFO], ['01', 'sampled', GOOD]];
      let x = 450; tx(450, 300, 'traceparent 헤더 (W3C 예시)', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: fade(u, 0.2) });
      parts.forEach(([s, n, col], i) => { const w = tw(s, 13.5), g = fade(u, 0.4 + i * 0.3);
        mono(x, 334, s, { 'font-size': 13.5, 'font-weight': 800, fill: col, opacity: g });
        tx(x + w / 2, 362, n, { 'text-anchor': 'middle', 'font-size': 13.5, fill: col, opacity: g });
        x += w; if (i < 3) { mono(x + 1, 334, '-', { 'font-size': 13.5, fill: MUT, opacity: g }); x += 10; } });
      tx(450, 400, 'Envoy span과 앱 span이 같은 trace-id로 묶인다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    // 오른쪽: shop 네임스페이스의 파드와 agent
    zone(450, 30, 486, k === 2 ? 240 : 380, 'namespace shop', { fill: SOFT, stroke: GRID, sw: 1.5 });
    const injected = k >= 4 ? (k === 4 ? E(u, 0.8, 1.8) : 1) : 0;
    const ctrs = [['app', INK, {}]]; if (injected > 0) ctrs.unshift(['auto-instr (init)', WARN, { op: injected, dash: '5 4', fs: 13.5 }]);
    pod(470, 60, 290, 120, 'catalog-api', ctrs, { stroke: k >= 4 ? ACC : INK });
    if (k >= 1 && k !== 2) { card(860, 120, 120, 56, { rx: 10, text: 'otel-agent', fs: 14, mono: true, stroke: ACC, sw: 2, s: k === 1 ? pop(u, 0.3) : 1 });
      grow(762, 120, 798, 120, k === 1 ? seg(u, 0.6, 1.0) : 1, ACC); mono(860, 166, ':4318', { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC }); }
    if (k === 1) { tx(470, 220, '같은 노드의 agent Collector로 · 홉이 짧다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) }); }
    if (k === 3) { tx(470, 220, '앱에서 10%만 1차로 자르고 최종은 gateway가', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.8) });
      tx(470, 260, 'Python 자동 계측은 gRPC 미지원', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.3) });
      tx(470, 286, '→ http/protobuf, 포트 4318 (공식 문서)', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6) }); }
    if (k === 4) { pill(615, 214, 'inject-python: "true"', ACC, pop(u, 0.2), { fs: 14, mono: true });
      ['OTEL_SERVICE_NAME', 'OTEL_EXPORTER_OTLP_ENDPOINT', 'OTEL_TRACES_SAMPLER'].forEach((s, i) => fly(860, 214, 620, 270 + i * 30, seg(u, 1.2 + i * 0.25, 1.9 + i * 0.25), s, { stay: true, fill: INFO, mono: true }));
      tx(470, 380, 'Operator가 init container와 OTEL_ 환경변수를 넣는다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 5) { mono(470, 220, 'image: registry.local/catalog-api:1.4.0', { 'font-size': 14, opacity: fade(u, 0.2) }); check(890, 214, 10, pop(u, 0.6));
      tx(470, 262, '이미지·명령 그대로, 재빌드 없음', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.8) });
      card(560, 316, 170, 40, { rx: 8, text: 'GET /catalog/{sku}', mono: true, fs: 13.5, stroke: GOOD, s: pop(u, 1.2) });
      card(760, 316, 170, 40, { rx: 8, text: '비즈니스 span ?', fs: 14, stroke: OFF, dash: '5 4', color: MUT, s: pop(u, 1.6) });
      tx(470, 372, '자동 계측은 프레임워크 span까지 · 비즈니스 구간은 앱이 직접', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); } }

  // 2. Collector 2-tier
  const NX = [40, 340, 640];
  function cluster(t, k, u, o) { o = o || {};
    NX.forEach((x, i) => { const sc = o.grow ? fade(u, 0.1 + i * 0.25) : 1;
      el('rect', { x, y: 40, width: 280, height: 190, rx: 12, fill: SOFT, stroke: GRID, 'stroke-width': 1.5, opacity: sc });
      tx(x + 12, 62, 'node-' + (i + 1), { 'font-size': 14, 'font-weight': 800, class: 'mono', fill: MUT, opacity: sc });
      [0, 1].forEach((j) => card(x + 70 + j * 120, 104, 100, 40, { rx: 8, text: 'pod', mono: true, fs: 14, stroke: INK, sw: 1.5, op: sc }));
      card(x + 140, 186, 170, 44, { rx: 10, text: 'agent', mono: true, fs: 15, stroke: ACC, sw: 2.5, fill: ACCBG, op: sc });
      if (o.flow) [0, 1].forEach((j) => dot([[x + 70 + j * 120, 124], [x + 140, 164]], ((t * 0.8 + j * 0.5 + i * 0.2) % 1), ACC, 5)); }); }
  function s2(t, c) { const { k, u } = c;
    if (k === 2) { // span 에 붙는 파드 메타
      tx(60, 70, '같은 span, k8sattributes 전과 후', { 'font-size': 16, 'font-weight': 800 });
      card(240, 220, 360, 200, { rx: 12, stroke: GRID, sw: 1.5 }); tx(76, 146, 'span · 전', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      mono(76, 186, 'k8s.pod.ip  (IP 하나뿐)', { 'font-size': 14.5 }); tx(76, 230, '어느 파드인지 모른다', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 0.4) });
      grow(430, 220, 500, 220, seg(u, 0.4, 0.8), ACC);
      card(720, 220, 400, 200, { rx: 12, stroke: ACC, sw: 2.5, s: pop(u, 0.6) }); tx(536, 146, 'span · 후', { 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.7) });
      ['k8s.pod.name', 'k8s.namespace.name: shop', 'k8s.deployment.name: catalog-api', 'k8s.node.name'].forEach((s, i) => mono(536, 182 + i * 32, s, { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.9 + i * 0.3) }));
      return; }
    if (k === 4) { // 파이프라인 결선
      const P = [['receivers', ['otlp'], INK], ['processors', ['k8sattributes', 'batch'], ACC], ['exporters', ['otlp/gateway'], INK]];
      let x = 70; P.forEach(([role, items, col], i) => { tx(x, 150, role, { 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.4) });
        items.forEach((n, j) => { const w = tw(n, 15) + 30; card(x + w / 2, 200, w, 48, { rx: 10, text: n, mono: true, fs: 15, stroke: col, sw: 2, s: pop(u, 0.3 + i * 0.4 + j * 0.2) });
          x += w; if (!(i === 2 && j === items.length - 1)) { grow(x + 4, 200, x + 40, 200, seg(u, 0.5 + i * 0.4 + j * 0.2, 0.8 + i * 0.4 + j * 0.2), MUT); x += 46; } }); });
      tx(70, 300, 'k8sattributes가 batch 앞이어야 묶기 전에 메타가 붙는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    cluster(t, k, u, { grow: k === 0, flow: k === 0 || k === 3 });
    if (k === 0) { tx(60, 290, 'DaemonSet: 노드마다 agent 하나 · 0.0.0.0:4317(gRPC) · :4318(HTTP)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
      tx(60, 320, '파드는 같은 노드의 agent로만 보낸다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.8) }); return; }
    if (k === 1) { card(480, 330, 220, 52, { rx: 10, text: 'kube-apiserver', mono: true, fs: 15, stroke: INFO, sw: 2, s: pop(u, 0.2) });
      NX.forEach((x, i) => grow(x + 140, 210, 480 + (i - 1) * 70, 304, seg(u, 0.5 + i * 0.2, 0.9 + i * 0.2), INFO, { dash: '5 4' }));
      tx(60, 400, 'serviceAccount로 파드 정보를 조회 · RBAC이 없으면 조용히 비어 나온다', { 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.4) }); return; }
    // k3, k5: gateway 로
    const gy = 330; card(300, gy, 260, 56, { rx: 10, text: k === 5 ? 'gateway × N · tail_sampling' : 'gateway', mono: true, fs: 15, stroke: INK, sw: 2.5, s: k === 3 ? pop(u, 0.2) : 1 });
    NX.forEach((x, i) => { grow(x + 140, 210, 300 + (i - 1) * 60, gy - 30, k === 3 ? seg(u, 0.4 + i * 0.2, 0.8 + i * 0.2) : 1, MUT); if (k === 3) dot([[x + 140, 210], [300 + (i - 1) * 60, gy - 30]], ((t * 0.6 + i * 0.3) % 1), INK, 5); });
    if (k === 3) { mono(600, 330, 'batch { timeout: 5s }', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(600, 362, 'agent는 묶어서 넘기기만 한다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.4) }); return; }
    [['Tempo', 'traces'], ['Prometheus', 'metrics'], ['Loki', 'logs']].forEach(([n, s], i) => { const x = 590 + i * 125;
      grow(432, gy, x - 52, gy, seg(u, 0.4 + i * 0.25, 0.8 + i * 0.25), ACC); card(x, gy, 112, 56, { rx: 10, text: n + '\n' + s, fs: 13.5, stroke: ACC, sw: 2, s: pop(u, 0.7 + i * 0.25) }); }); }

  // 3. Service Mesh
  function meshPods(k, u, o) { o = o || {};
    [['catalog-api', 70], ['price-svc', 520]].forEach(([n, x], i) => pod(x, 60, 370, 120, n, [['istio-proxy', INFO, {}], ['app', INK, {}]], { op: o.op ?? 1 }));
    grow(440, 120, 520, 120, 1, MUT); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { zone(30, 40, 900, 330, 'istio-system · Telemetry/mesh-tracing (메시 전역 기본값)', { fill: SOFT, stroke: INFO, sw: 2, color: INFO });
      [['namespace shop', 70], ['namespace payment', 500]].forEach(([n, x], i) => { const g = fade(u, 0.4 + i * 0.4); zone(x, 90, 390, 200, n, { fill: PANEL, stroke: GRID, sw: 1.5, op: g });
        [0, 1, 2].forEach((j) => card(x + 75 + j * 120, 200, 100, 50, { rx: 8, text: 'Envoy', fs: 14, stroke: INFO, sw: 2, s: pop(u, 0.8 + i * 0.3 + j * 0.1) })); });
      tx(480, 340, '한 곳에 걸면 모든 사이드카가 같은 규칙을 쓴다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 4 || k === 5) { // trace 트리
      const rows = [['catalog-api · istio-proxy (inbound)', INFO, 0, 0, 1], ['catalog-api · app 핸들러', INK, 1, 0.06, 0.9], ['catalog-api · istio-proxy (outbound)', INFO, 2, 0.3, 0.45], ['price-svc · istio-proxy (inbound)', INFO, 3, 0.33, 0.38]];
      const broken = k === 4 && u > 1.6;
      rows.forEach(([n, col, dep, s, d], i) => { const y = 70 + i * 62, g = E(u, 0.2 + i * 0.3, 0.8 + i * 0.3), dup = k === 5 && i === 1 && u > 1.2;
        const cut = broken && i >= 2;
        tx(40 + dep * 18, y + 6, n, { 'font-size': 14, 'font-weight': 700, fill: cut ? OFF : col, opacity: fade(u, 0.2 + i * 0.3) });
        el('rect', { x: 470 + s * 440, y: y - 14, width: d * 440 * g, height: 26, rx: 4, fill: cut ? 'none' : col, stroke: cut ? OFF : 'none', 'stroke-dasharray': '4 3', 'stroke-width': 1.5, opacity: 0.8 });
        if (dup) { el('rect', { x: 470 + 0.06 * 440, y: y + 18, width: 0.9 * 440, height: 18, rx: 4, fill: BAD, opacity: 0.6 }); mono(470 + 0.06 * 440 + 8, y + 32, '앱이 같은 구간을 또 잼', { 'font-size': 13.5, fill: PANEL, 'font-weight': 700 }); } });
      if (k === 4) { tx(40, 340, '앱이 traceparent를 다음 홉에 넘겨야 Envoy span 아래 앱 span이 자식으로 붙는다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.0) });
        tx(40, 372, '전파를 빼먹으면 아래 줄은 다른 trace가 된다', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
      [['Envoy', '네트워크 홉 · L7 라우팅 · 재시도', INFO], ['App', '핸들러 · DB · 외부 호출', INK]].forEach(([n, s, col], i) => { const y = 340 + i * 32;
        mono(40, y, n, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: fade(u, 1.6 + i * 0.3) }); tx(120, y, s, { 'font-size': 14.5, opacity: fade(u, 1.6 + i * 0.3) }); });
      return; }
    meshPods(k, u);
    if (k === 1) { [70, 520].forEach((x, i) => { fly(x + 98, 196, x + 98, 260, seg(u, 0.3 + i * 0.4, 1.2 + i * 0.4), 'Envoy span', { stay: true, fill: INFO });
        });
      grow(480, 290, 480, 350, seg(u, 1.6, 2.0), INFO); mono(480, 376, 'providers: otel-tracing → OTLP', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 1.8) }); return; }
    if (k === 2) { [['메시', 'randomSamplingPercentage: 10.0', INFO], ['앱', 'parentbased_traceidratio 0.1', INK]].forEach(([n, s, col], i) => { const y = 240 + i * 46;
        tx(70, y, n, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: fade(u, 0.2 + i * 0.4) }); mono(130, y, s, { 'font-size': 15, opacity: fade(u, 0.3 + i * 0.4) }); });
      mono(560, 262, '= 10%', { 'font-size': 26, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.2) });
      pill(480, 370, 'mesh.source = istio-envoy', INFO, pop(u, 1.6), { mono: true, fs: 14 });
      return; }
    // k3: Envoy 도 같은 agent 로
    card(480, 330, 200, 56, { rx: 10, text: 'otel-agent', mono: true, fs: 15, stroke: ACC, sw: 2.5, fill: ACCBG, s: pop(u, 0.2) });
    [[168, ':4317 (Envoy)', INFO], [338, ':4318 (앱)', INK], [618, ':4317 (Envoy)', INFO], [788, ':4318 (앱)', INK]].forEach(([x, s, col], i) => {
      grow(x, 182, 480 + (i - 1.5) * 40, 302, seg(u, 0.4 + i * 0.2, 0.9 + i * 0.2), col);
      if (i === 0 || i === 1) mono(x + (i === 0 ? -10 : 10), 236, s, { 'font-size': 13.5, 'font-weight': 700, fill: col, 'text-anchor': i === 0 ? 'end' : 'start', opacity: fade(u, 1.0 + i * 0.2) }); });
    tx(480, 400, '두 출처가 한 파이프라인에서 만난다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }

  // 4. FastAPI 자동 계측 — 실제로 돌려 본 span 들
  const SPN = [['GET /catalog/{sku}', 'SERVER', INK, 0, 0, 1], ['catalog.enrich', 'INTERNAL', ACC, 1, 0.05, 0.8], ['GET', 'CLIENT · httpx', INFO, 2, 0.12, 0.62], ['GET /catalog/{sku} http send', 'INTERNAL · ASGI', MUT, 1, 0.88, 0.05], ['GET /catalog/{sku} http send', 'INTERNAL · ASGI', MUT, 1, 0.94, 0.05]];
  function tree(rows, u, a, o) { o = o || {}; rows.forEach((i, j) => { const [n, kind, col, dep, s, d] = SPN[i], y = (o.y || 120) + j * 52, g = a == null ? 1 : E(u, a + j * 0.3, a + 0.6 + j * 0.3);
      mono(40 + dep * 20, y + 6, n, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: a == null ? 1 : fade(u, a + j * 0.3) });
      tx(40 + dep * 20, y + 26, kind, { 'font-size': 13.5, fill: MUT, opacity: a == null ? 1 : fade(u, a + j * 0.3) });
      el('rect', { x: 470 + s * 450, y: y - 10, width: Math.max(4, d * 450 * g), height: 24, rx: 4, fill: col, opacity: 0.85 }); }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { [['FastAPIInstrumentor', '프레임워크 → 서버 span'], ['HTTPXClientInstrumentor', 'HTTP 클라이언트 → client span']].forEach(([n, s], i) => {
        card(250 + i * 460, 180, 400, 90, { rx: 12, stroke: ACC, sw: 2, s: pop(u, 0.2 + i * 0.4) });
        mono(70 + i * 460, 172, n, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.4) }); tx(70 + i * 460, 200, s, { 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.4 + i * 0.4) }); });
      tx(480, 320, '라이브러리마다 맞는 instrumentor가 따로 있다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) }); return; }
    if (k === 2) { tree([0], u); card(250, 260, 420, 50, { rx: 10, text: 'tracer = trace.get_tracer(__name__)', mono: true, fs: 14.5, stroke: ACC, sw: 2, s: pop(u, 0.3) });
      card(710, 260, 360, 50, { rx: 10, text: 'PRICE_SVC_URL (환경변수)', mono: true, fs: 14, stroke: INK, s: pop(u, 0.8) });
      tx(40, 360, '자동 계측이 못 여는 구간을 직접 열 준비', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) }); return; }
    if (k === 4) { tree([0, 1, 2], null, null, { y: 70 });
      fly(470, 190, 760, 310, seg(u, 0.3, 1.3), 'traceparent', { stay: true, fill: INFO, mono: true });
      card(760, 360, 220, 46, { rx: 10, text: 'price-svc', mono: true, fs: 15, stroke: INK, s: pop(u, 1.2) });
      mono(40, 300, '서버 span trace_id  e4417997…8105', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.4) });
      mono(40, 330, 'price-svc가 받은 값 00-e4417997…8105-…', { 'font-size': 14.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.8) });
      tx(40, 366, '실행해 보니 같은 trace_id다', { 'font-size': 14.5, fill: GOOD, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 5) { tree([0, 1, 2], null, null, { y: 70 });
      card(480, 300, 440, 110, { rx: 12, stroke: ACC, sw: 2 }); tx(276, 272, 'catalog.enrich attributes (실행 예)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      mono(276, 304, 'catalog.sku    A-100', { 'font-size': 15, opacity: fade(u, 0.2) }); mono(276, 334, 'catalog.price  12900', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.8) });
      tx(720, 304, '트레이스만 보고도', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.4) }); tx(720, 328, '무슨 값이었는지 안다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.6) }); return; }
    if (k === 6) { tree([0, 1, 2, 3, 4], u, 0.2, { y: 70 });
      tx(40, 360, '한 trace에 span 다섯 개 · http send 두 개는 ASGI가 응답을 보낸 구간', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(40, 390, 'opentelemetry-instrumentation-fastapi 0.66b2로 실제 실행', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 7) { [['로컬·VM', 'opentelemetry-instrument uvicorn main:app', INK], ['k8s + Operator', 'annotation 주입 · 명령 그대로', ACC]].forEach(([n, s, col], i) => { const y = 150 + i * 110;
        card(480, y, 860, 80, { rx: 12, stroke: col, sw: 2, s: pop(u, 0.2 + i * 0.6) });
        tx(70, y - 8, n, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: fade(u, 0.3 + i * 0.6) }); mono(70, y + 20, s, { 'font-size': 15, opacity: fade(u, 0.4 + i * 0.6) }); });
      tx(480, 380, 'k8s에서는 실행 명령을 고칠 필요가 없다', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 1.6) }); return; }
    // k1: 두 줄로 뼈대, k3: 커스텀 span
    if (k === 1) { tree([0, 2], u, 0.3, { y: 120 }); tx(40, 300, '모든 라우트에 서버 span, httpx 호출마다 client span', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
    tree([0, 1, 2], u, 0.2, { y: 120 });
    el('rect', { x: 30, y: 158, width: 900, height: 52, rx: 8, fill: 'none', stroke: ACC, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', opacity: fade(u, 0.9) });
    tx(40, 300, '서버 span 아래 catalog.enrich를 직접 연다 · 정말 중요한 구간에만', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) }); }

  // 5. 종합 — 앱 → agent → gateway → 백엔드
  const ENV = [['OTEL_SERVICE_NAME', 'catalog-api'], ['OTEL_EXPORTER_OTLP_ENDPOINT', 'otel-agent:4318'], ['OTEL_PROPAGATORS', 'tracecontext,baggage'], ['OTEL_RESOURCE_ATTRIBUTES', 'env=prod, version=1.4.0'], ['OTEL_TRACES_SAMPLER(_ARG)', 'parentbased_traceidratio 0.1']];
  function s5(t, c) { const { k, u } = c;
    // 위: 전체 흐름
    const N = [['app (SDK)', 90, INK], ['agent', 300, ACC], ['gateway', 510, ACC]];
    N.forEach(([n, x, col], i) => { card(x, 70, 160, 50, { rx: 10, text: n, mono: true, fs: 15, stroke: col, sw: (k === 1 && i === 1) || (k === 4 && i !== 1) ? 3 : 2, fill: (k === 1 && i === 1) || (k === 4 && i !== 1) ? ACCBG : PANEL });
      if (i < 2) grow(x + 82, 70, N[i + 1][1] - 82, 70, 1, MUT); });
    [['Tempo', 70], ['Prometheus', 140], ['Loki', 210]].forEach(([n, y], i) => { const x = 820; card(x, y - 30, 150, 44, { rx: 10, text: n, fs: 14.5, stroke: k === 5 ? GOOD : GRID, sw: 2 }); grow(592, 70, x - 77, y - 30, 1, MUT); });
    if (k === 5) { const r = [[10, 70], [670, 70]], ends = [40, 110, 180]; for (let i = 0; i < 3; i++) dot([[10, 70], [592, 70], [743, ends[i]]], seg(u, 0.2 + i * 0.3, 1.6 + i * 0.3), ACC, 7);
      ['메시+앱 이중 계측 확인', 'k8sattributes RBAC (파드 read)', '부착 순서 k8sattributes → resource → batch', '환경별 설정 분리'].forEach((s, i) => { const y = 270 + i * 36;
        check(60, y - 5, 9, pop(u, 1.2 + i * 0.25)); tx(80, y, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2 + i * 0.25) }); });
      return; }
    // 아래: 환경변수 목록, 이 beat 줄 강조
    ENV.forEach(([kk, v], i) => { const y = 270 + i * 30, now = i === k || (k === 4 && i === 4), past = i < k, op = i > k ? 0 : now ? fade(u, 0.2) : 1;
      if (now) el('rect', { x: 30, y: y - 20, width: 690, height: 28, rx: 5, fill: ACCBG, opacity: op });
      mono(40, y, kk, { 'font-size': 14, 'font-weight': 700, fill: now ? ACC : past ? INK : MUT, opacity: op }); mono(400, y, v, { 'font-size': 14, opacity: op }); });
    const notes = ['모든 신호에 붙는 이름 · 백엔드에서 서비스를 가르는 기준', '앱은 가장 가까운 agent로만 보낸다', 'Envoy span과 앱 span이 한 trace가 된다', '같은 이미지라도 dev/stage/prod 대시보드가 섞이지 않는다', '앱 10% 1차 · 최종 비율과 에러 보존은 gateway tail'];
    tx(40, 170, notes[k], { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8) });
    if (k === 0) ['trace', 'metric', 'log'].forEach((s, i) => pill(130 + i * 210, 216, s + ' · catalog-api', INK, pop(u, 1.0 + i * 0.2), { fs: 13.5, mono: true }));
    if (k === 1) dot([[170, 70], [220, 70]], seg(u, 0.6, 1.6), ACC, 7);
    if (k === 3) ['dev', 'stage', 'prod'].forEach((s, i) => pill(130 + i * 160, 216, s, i === 2 ? ACC : MUT, pop(u, 1.0 + i * 0.2), { fs: 14, mono: true })); }

  const quiz = [
    { q: 'OTel Operator로 Python 앱을 자동 계측할 때 앱 쪽에서 바꾸는 것은 무엇인가?',
      o: ['Dockerfile에 SDK를 넣고 이미지를 다시 빌드한다', '파드에 inject-python annotation 하나를 단다', '실행 명령을 opentelemetry-instrument로 바꾼다'], a: 1,
      why: 'annotation이 붙으면 Operator가 init container와 OTEL_ 환경변수를 넣는다. 이미지 registry.local/catalog-api:1.4.0은 그대로다.' },
    { q: 'agent Collector에 k8sattributes를 두는 이유는 무엇인가?',
      o: ['span을 샘플링하려고', 'IP만 있는 span에 파드·네임스페이스·디플로이먼트·노드 이름을 붙이려고', '백엔드로 바로 보내려고'], a: 1,
      why: 'serviceAccount 권한으로 API 서버를 조회해 파드 IP를 파드 정보로 바꾼다. RBAC이 없으면 조용히 비어 나온다.' },
    { q: 'Envoy span과 앱 span이 한 trace로 이어지기 위한 조건은 무엇인가?',
      o: ['앱이 traceparent 헤더를 다음 홉에 그대로 넘긴다', '메시와 앱이 서로 다른 샘플링 비율을 쓴다', '앱이 같은 구간 span을 한 번 더 만든다'], a: 0,
      why: '전파가 끊기면 다음 홉은 다른 trace가 된다. 비율은 10%로 맞추고, 같은 구간을 둘 다 재는 이중 계측은 피한다.' },
    { q: '이 장의 main.py를 실제로 돌렸을 때 catalog.enrich span의 부모는 무엇이었나?',
      o: ['httpx의 GET client span', 'http send span', 'GET /catalog/{sku} 서버 span'], a: 2,
      why: 'FastAPIInstrumentor가 만든 서버 span 아래에 catalog.enrich가 붙고, 그 아래에 httpx의 GET이 붙었다.' },
    { q: 'catalog-api 파드의 OTEL_EXPORTER_OTLP_ENDPOINT가 가리키는 곳으로 알맞은 것은?',
      o: ['노드 로컬 agent의 4318', 'Tempo의 4317', 'gateway의 4317'], a: 0,
      why: '앱은 가장 가까운 agent로만 보낸다. Python 자동 계측은 http/protobuf라서 4318이다. 백엔드 연결은 gateway가 맡는다.' },
  ];

  const summary = [
    'Operator를 쓰면 annotation 한 줄로 init container와 OTEL_ 환경변수가 들어가고 이미지는 그대로다.',
    'agent는 노드마다 떠서 파드 메타를 붙이고, gateway는 중앙에서 tail 샘플링과 백엔드 전송을 맡는다.',
    '메시 span과 앱 span은 traceparent 전파로 이어지고, 같은 구간을 둘 다 재면 중복된다.',
    'FastAPI는 instrument 두 줄이 뼈대를 만들고, 중요한 구간만 커스텀 span으로 연다.',
  ];
  const review = [
    { q: '자동 주입한 Python 파드에서 span이 하나도 안 온다. 설정을 보니 endpoint가 agent의 4317, 프로토콜이 grpc다. 먼저 고칠 것은?',
      o: ['http/protobuf와 4318로 바꾼다', '샘플링 비율을 1.0으로 올린다', 'k8sattributes를 gateway로 옮긴다'], a: 0,
      why: '공식 문서에 따르면 Python 자동 계측은 gRPC를 지원하지 않는다. agent의 HTTP 수신(4318)으로 보내야 한다.' },
    { q: 'Tempo에서 span의 k8s.pod.name이 늘 비어 있다. 앱 span은 잘 들어온다. 먼저 볼 곳은?',
      o: ['FastAPIInstrumentor 설정', 'agent의 serviceAccount RBAC', 'Istio의 randomSamplingPercentage'], a: 1,
      why: 'k8sattributes는 API 서버에서 파드를 읽어야 메타를 붙인다. 권한이 없으면 오류 없이 비어 나온다.' },
    { q: '메시 도입 뒤 같은 요청 구간 span이 두 줄씩 보이고 저장량이 늘었다. 알맞은 정리는?',
      o: ['메시 트레이싱을 끄고 traceparent 전파도 뺀다', '앱 샘플링을 메시와 다르게 둔다', 'Envoy는 네트워크 홉, 앱은 비즈니스 구간만 재게 나눈다'], a: 2,
      why: '이중 계측은 역할을 나눠 푼다. 전파를 빼면 trace가 끊기고, 비율이 다르면 반쪽 trace가 남는다.' },
  ];

  RA.page({ title: '실전 통합 — 앱에서 백엔드까지', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
