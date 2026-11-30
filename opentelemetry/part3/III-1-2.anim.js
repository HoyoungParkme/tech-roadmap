/* III-1-2 Receiver 패턴 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 신호 색: trace = ACC, metric = INFO, log = WARN. 설정 값은 페이지 코드, 정규식 결과(relabel·CRI·경로·multiline)는 파이썬 re 로 다시 돌린 값이다.
 * 예시 값: pod IP·이름, 로그 줄, 이벤트 이유, 마운트 목록, 출처 주소. */
(function () {
  const R = window.RA, { C, el, tx, G, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, lock, clock } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 지역 도우미 ----------
  const ap = (k, u, i, a) => (k > i ? 1 : k === i ? pop(u, a ?? 0.2) : 0);
  const fo = (k, u, i, a) => (k > i ? 1 : k === i ? fade(u, a ?? 0.2) : 0);
  const chip = (cx, cy, s, col, sc, o) => pill(cx, cy, s, col, sc, Object.assign({ mono: true, fs: 13.5 }, o || {}));
  function stream(route, t, n, col, r, sp) { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.45) + i / n) % 1), col, r || 5); }
  function frame(x, y, w, h, title, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 14, fill: o.fill || SOFT, stroke: o.stroke || INK, 'stroke-width': o.sw || 2, opacity: o.op ?? 1, 'stroke-dasharray': o.dash });
    if (title) tx(x + 16, y + 24, title, { 'font-size': 15, 'font-weight': 800, fill: o.color || INK, opacity: o.op ?? 1, class: 'mono' }); }
  const note = (x, y, s, op, col, a) => tx(x, y, s, Object.assign({ 'font-size': 14.5, 'font-weight': 700, fill: col || INK, opacity: op ?? 1 }, a || {}));
  // 키 = 값 한 줄 (값 색 바꾸기)
  function kv(x, y, k2, v, o) { o = o || {}; mono(x, y, k2, { 'font-size': o.fs || 14, 'font-weight': 700, fill: o.kc || INK, opacity: o.op ?? 1 });
    mono(x + (o.kw || 150), y, v, { 'font-size': o.fs || 14, fill: o.vc || INK, opacity: o.op ?? 1, 'text-decoration': o.strike ? 'line-through' : null }); }

  // ---------- 1. OTLP receiver: SDK 가 밀어 넣는다 ----------
  const CX = 600, GRPC = 150, HTTP = 238;
  function s1(t, c) { const { k, u } = c;
    frame(30, 40, 290, 190, 'checkout-api');
    card(175, 110, 220, 56, { rx: 10, stroke: ACC, fill: ACCBG, sw: 2.2 }); mono(175, 106, 'OTel SDK', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
    tx(175, 126, 'batch + retry를 SDK가 맡는다', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
    frame(CX - 40, 40, 380, 360, 'otel-collector');
    const s0 = ap(k, u, 0, 0.2); card(CX + 50, 96, 140, 40, { rx: 8, text: 'otlp', fs: 15, mono: true, s: s0, stroke: k === 0 ? ACC : INK, sw: 2.5 });
    mono(CX + 140, 101, 'protocols:', { 'font-size': 14, fill: MUT, opacity: fo(k, u, 0, 0.6) });
    // 두 문: 설정 전에는 점선 빈칸
    [[GRPC, ':4317 gRPC', 1], [HTTP, ':4318 HTTP', 4]].forEach(([y, s, at]) => { const on = k >= at, sc = k === at ? pop(u, 0.2) : 1;
      if (!on) { el('rect', { x: CX - 30, y: y - 24, width: 160, height: 48, rx: 8, fill: 'none', stroke: OFF, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: fo(k, u, 0, 0.8) }); return; }
      card(CX + 50, y, 160, 48, { rx: 8, text: s, fs: 15, mono: true, stroke: ACC, color: ACC, sw: 2.5, s: sc }); });
    if (k === 0) note(CX + 230, 196, '어떤 프로토콜을', fade(u, 1.0), MUT, { 'font-size': 14 }), note(CX + 230, 218, '열지 여기서 정한다', fade(u, 1.0), MUT, { 'font-size': 14 });
    // 1: gRPC 한도
    if (k === 1) { [['수신 메시지', '≤ 16 MiB'], ['동시 스트림', '100'], ['읽기·쓰기 버퍼', '512 KiB']].forEach(([a, b], i) => { const y = 300 + i * 28;
        tx(CX - 20, y, a, { 'font-size': 14, fill: MUT, opacity: fade(u, 0.6 + i * 0.3) }); mono(CX + 120, y, b, { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.6 + i * 0.3) }); });
      note(40, 300, '큰 batch를 받을 수 있게', fade(u, 1.8), INK, { 'font-size': 14 }); note(40, 324, '한도를 올린다', fade(u, 1.8), INK, { 'font-size': 14 }); }
    // 2: keepalive 타임라인 (예시 시각)
    if (k === 2) { const x0 = 40, w = 480, X = (v) => x0 + (v / 14) * w, y = 330;
      el('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: MUT, 'stroke-width': 1.8 });
      [0, 4, 8, 12].forEach((v) => mono(X(v), y + 22, v + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      const g = E(u, 0.2, 1.6); el('rect', { x: X(0), y: y - 34, width: (X(Math.min(12, 14 * g)) - X(0)), height: 20, rx: 4, fill: ACC, opacity: 0.6 });
      mono(X(0) + 6, y - 42, '연결 1', { 'font-size': 13.5, fill: ACC, 'font-weight': 700 });
      if (g * 14 >= 12) { cross(X(12), y - 24, 9, pop(u, 1.6)); el('rect', { x: X(12) + 10, y: y - 34, width: (X(14) - X(12) - 10) * E(u, 1.8, 2.4), height: 20, rx: 4, fill: GOOD, opacity: 0.6 }); }
      [[11, 'idle 11s', WARN], [12, 'age 12s', BAD]].forEach(([v, s, col], i) => { el('line', { x1: X(v), y1: y - 70 - i * 0, x2: X(v), y2: y + 4, stroke: col, 'stroke-width': 2, 'stroke-dasharray': '4 4', opacity: fade(u, 0.8) });
        mono(X(v) + (i ? 6 : -6), y - 74, s, { 'font-size': 13.5, fill: col, 'font-weight': 700, 'text-anchor': i ? 'start' : 'end', opacity: fade(u, 0.8) }); });
      mono(CX + 145, GRPC + 4, 'ping 최소 간격 10s', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.4) });
      note(40, 395, '12s가 지나면 연결을 닫고 새로 맺는다 (그림의 시각은 예시)', fade(u, 2.0), INK, { 'font-size': 14 }); }
    // 3: mTLS
    if (k >= 3) { const s = ap(k, u, 3, 0.2); lock(CX - 30, GRPC - 26, true, GOOD, s);
      if (k === 3) { ['server.crt', 'server.key', 'ca.crt'].forEach((f, i) => chip(CX + 50 + (i - 1) * 108, 330, f, GOOD, pop(u, 0.5 + i * 0.25)));
        chip(175, 190, 'client cert', GOOD, pop(u, 1.2)); grow(260, 182, CX - 34, GRPC + 6, E(u, 1.4, 2.0), GOOD); check(CX - 50, GRPC + 30, 9, pop(u, 2.0));
        chip(175, 290, '인증서 없는 클라이언트', BAD, pop(u, 1.4)); grow(290, 290, CX - 34, GRPC + 18, E(u, 1.7, 2.3), BAD, { dash: '5 5' }); cross(CX - 80, 250, 11, pop(u, 2.3)); } }
    // 4·5: HTTP 와 브라우저
    if (k >= 4) { const s = ap(k, u, 4, 0.4); card(175, 300, 230, 48, { rx: 10, text: '브라우저 · 모바일', fs: 15, s });
      if (k === 4) { chip(175, 350, 'Authorization 헤더', INFO, pop(u, 1.0)); note(CX - 20, 300, 'include_metadata: 헤더를 함께 넘긴다', fade(u, 1.5), INFO, { 'font-size': 14 }); } }
    if (k === 5) { const ok = 'https://shop.example.com', ng = 'https://evil.test';
      ['http://localhost:*', 'https://*.example.com'].forEach((s, i) => chip(CX + 50, 300 + i * 36, s, GOOD, pop(u, 0.2 + i * 0.2)));
      chip(175, 360, 'Origin: ' + ok, GOOD, pop(u, 0.8), { fs: 13.5 }); check(CX - 60, HTTP + 30, 9, pop(u, 1.4));
      note(40, 405, 'preflight 결과는 max_age 7200s(2시간) 동안 브라우저가 기억한다', fade(u, 1.9), INK, { 'font-size': 14 }); }
    // 6: 파이프라인에 넣어야 흐른다
    if (k >= 6) { const s = ap(k, u, 6, 0.2), py = 340;
      chip(CX + 10, py, 'batch', INFO, s); chip(CX + 160, py, 'otlp/tempo', ACC, ap(k, u, 6, 0.5));
      el('line', { x1: CX + 50, y1: HTTP + 24, x2: CX + 10, y2: py - 14, stroke: GRID, 'stroke-width': 2 }); el('line', { x1: CX + 40, y1: py, x2: CX + 110, y2: py, stroke: GRID, 'stroke-width': 2 });
      const live = k === 6 ? u > 1.0 : true;
      if (live) { stream([[290, 110], [CX - 30, GRPC]], t, 3, ACC, 5); stream([[290, 300], [CX - 30, HTTP]], t + 0.4, 2, ACC, 5); stream([[CX + 10, py], [CX + 120, py]], t, 2, ACC, 5); }
      if (k === 6) note(CX - 30, 390, '이제야 4317·4318이 열려 데이터가 지나간다', fade(u, 1.4), ACC, { 'font-size': 14 }); }
    // 7: 앱 쪽은 환경변수 3개
    if (k === 7) { ['OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-col:4317', 'OTEL_EXPORTER_OTLP_PROTOCOL=grpc', 'OTEL_SERVICE_NAME=checkout-api'].forEach((s, i) => mono(40, 166 + i * 22, s, { 'font-size': 13.5, fill: i === 2 ? ACC : INK, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.35) }));
      note(40, 392, '코드 수정 없이 직송이 시작된다', fade(u, 1.8), INK, { 'font-size': 14 }); } }

  // ---------- 2. Prometheus receiver: Collector 가 긁는다 ----------
  const PODS = [['checkout-7d9f8', 1], ['cart-5c2b1', 0], ['search-8a4e3', 1], ['redis-0', 0], ['pay-6f1c9', 1], ['batch-x2k7p', 0]];
  function s2(t, c) { const { k, u } = c;
    if (k === 9) { // pull 과 push 비교
      zone(30, 30, 430, 360, 'pull — Collector가 긁는다', { fill: INFOBG, color: INFO });
      card(130, 140, 140, 48, { rx: 8, text: 'Collector', fs: 15 }); card(360, 140, 140, 48, { rx: 8, text: 'api-1:9090', fs: 14, mono: true, stroke: BAD, color: BAD });
      grow(200, 140, 288, 140, E(u, 0.2, 0.8), WARN, { dash: '6 5' }); cross(360, 140, 14, pop(u, 0.9));
      mono(245, 230, 'up{instance="api-1:9090"} = 0', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      note(245, 290, '긁기 실패가 곧 헬스체크가 된다', fade(u, 1.5), INK, { 'text-anchor': 'middle' });
      zone(500, 30, 430, 360, 'push — 앱이 보낸다', { fill: ACCBG, color: ACC });
      card(600, 140, 150, 48, { rx: 8, text: 'cronjob', fs: 15, mono: true }); card(830, 140, 140, 48, { rx: 8, text: 'Collector', fs: 15 });
      dot([[676, 140], [758, 140]], seg(u, 1.0, 1.6), ACC, 7); if (u > 1.8) cross(600, 140, 14, pop(u, 1.8));
      note(715, 230, '끝나기 전에 보내 두면', fade(u, 2.0), INK, { 'text-anchor': 'middle' });
      note(715, 256, '단명 작업도 기록이 남는다', fade(u, 2.0), INK, { 'text-anchor': 'middle' }); return; }
    frame(20, 30, 300, 370, 'otel-collector');
    const s0 = ap(k, u, 0, 0.6); card(170, 100, 200, 44, { rx: 8, text: 'prometheus', fs: 15, mono: true, s: s0, stroke: k === 0 ? INFO : INK, sw: 2.5 });
    if (k === 0) { R.fly(170, 380, 170, 140, seg(u, 0.2, 1.0), 'prometheus.yml', { mono: true, fill: INFO }); note(170, 180, 'config: 아래에 그대로', fade(u, 1.2), INK, { 'text-anchor': 'middle', 'font-size': 14 }); note(170, 204, '거의 복사해 넣는다', fade(u, 1.2), INK, { 'text-anchor': 'middle', 'font-size': 14 }); }
    if (k >= 1) { clock(80, 190, 24, k === 1 ? E(u, 0.2, 2.6) : 1, INFO, '30s'); mono(150, 186, 'timeout 10s', { 'font-size': 13.5, fill: MUT, opacity: fo(k, u, 1, 0.6) });
      chip(170, 260, 'cluster=prod-seoul', WARN, ap(k, u, 1, 1.0)); if (k === 1) note(170, 300, '모든 메트릭에 붙는다', fade(u, 1.6), WARN, { 'text-anchor': 'middle', 'font-size': 14 }); }
    // 정적 job
    if (k >= 2) { const s = ap(k, u, 2, 0.2); zone(350, 30, 590, 140, 'job: app-static · /metrics', { fill: SOFT, op: s });
      if (k >= 3) ['api-1:9090', 'api-2:9090', 'worker:9090'].forEach((n, i) => { const x = 450 + i * 180, sc = ap(k, u, 3, 0.2 + i * 0.2);
        card(x, 90, 160, 40, { rx: 8, text: n, fs: 14, mono: true, s: sc });
        if (k === 3) { mono(x, 128, 'GET', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.9 + i * 0.15) }); dot([[x, 112], [x, 146], [322, 146]], seg(u, 1.3 + i * 0.2, 2.4 + i * 0.15), INFO, 6); } });
      if (k >= 3) chip(840, 146, 'tier=backend', GOOD, ap(k, u, 3, 1.6)); }
    // k8s SD job
    if (k >= 4 && k !== 8) { const s = ap(k, u, 4, 0.2); zone(350, 186, 590, 214, 'job: k8s-pods · role: pod', { fill: SOFT, op: s });
      card(430, 250, 120, 44, { rx: 8, text: 'K8s API', fs: 15, stroke: INFO, color: INFO, s });
      PODS.forEach(([n, keep], i) => { const x = 560 + (i % 3) * 128, y = 236 + Math.floor(i / 3) * 40, sc = ap(k, u, 4, 0.5 + i * 0.12), gone = k >= 5 && !keep, op = gone ? 1 - 0.65 * fo(k, u, 5, 0.8) : 1;
        card(x + 50, y, 120, 30, { rx: 6, text: n, fs: 13.5, mono: true, s: sc, op, stroke: k >= 5 && keep ? GOOD : INK, color: gone ? OFF : INK });
        if (gone && k === 5) cross(x + 104, y, 7, pop(u, 1.0 + i * 0.1)); });
      if (k === 4) note(370, 336, 'API가 알려 주는 pod가 곧 scrape 후보', fade(u, 1.4), INK, { 'font-size': 14 });
      if (k === 5) { note(370, 336, 'prometheus.io/scrape="true" 인 pod만 keep', fade(u, 0.4), GOOD, { 'font-size': 14 }); mono(370, 362, '후보 6 → 3', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.6) }); } }
    if (k === 6) { const y = 340; mono(370, y, '10.0.0.7:8080;9100', { 'font-size': 14.5, 'font-weight': 700 }); grow(530, y - 5, 590, y - 5, E(u, 0.6, 1.1), INFO);
      mono(600, y, '10.0.0.7:9100', { 'font-size': 14.5, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.1) }); chip(800, y - 5, 'replacement: $$1:$$2', WARN, pop(u, 1.4));
      note(370, 376, 'Collector는 $ 를 환경변수로 읽어서 $$ 로 적는다', fade(u, 1.9), WARN, { 'font-size': 14 }); mono(370, 312, '__address__ ; annotation port', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.2) }); }
    if (k === 7) { kv(370, 336, '__meta_kubernetes_namespace', '→ k8s_namespace="shop"', { fs: 13.5, kw: 230, vc: GOOD, op: fade(u, 0.4) });
      kv(370, 366, '__meta_kubernetes_pod_name', '→ k8s_pod="checkout-7d9f8"', { fs: 13.5, kw: 230, vc: GOOD, op: fade(u, 1.0) });
      note(370, 394, '__로 시작하는 라벨은 저장 전에 사라진다', fade(u, 1.8), MUT, { 'font-size': 14 }); }
    if (k === 8) { const s = pop(u, 0.2); zone(350, 186, 590, 214, 'job: secured-app', { fill: SOFT, op: s });
      card(470, 280, 160, 44, { rx: 8, text: 'secured:8443', fs: 14.5, mono: true, stroke: GOOD, s }); lock(470, 240, true, GOOD, pop(u, 0.5));
      grow(322, 300, 388, 285, E(u, 0.6, 1.1), GOOD); mono(560, 254, 'scheme: https · ca.crt로 서버 확인', { 'font-size': 14, opacity: fade(u, 0.9) });
      mono(560, 284, 'Authorization: Bearer <파일 내용>', { 'font-size': 14, fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.3) });
      mono(560, 314, '← /var/run/secrets/token', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.6) }); } }

  // ---------- 3. filelog: 파일을 tail 해서 쪼갠다 ----------
  const JLINE = '{"ts":"2024-01-01T09:00:00.123Z","level":"error","msg":"pay failed"}';
  const CRI = ['2024-01-01T09:00:00.123456789Z', 'stdout', 'F', '{"level":"error","msg":"pay failed"}'];
  const PATH = '/var/log/pods/shop_checkout-7d9f8_3c1e/app/0.log';
  function recTable(x, y, rows, o) { o = o || {}; el('rect', { x, y, width: o.w || 420, height: 34 + rows.length * 28, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    tx(x + 14, y + 22, o.title || 'log record', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
    rows.forEach((r, i) => { if (!r) return; const [a, b, st0] = r, st = st0 || {}; kv(x + 14, y + 52 + i * 28, a, b, { fs: 14, kw: o.kw || 150, op: st.op ?? 1, vc: st.col || INK, kc: st.gone ? OFF : INK, strike: st.gone }); }); }
  function s3(t, c) { const { k, u } = c;
    if (k <= 4) { // filelog/app
      chip(860, 50, 'filelog/app', WARN, 1, { fs: 14 });
      if (k <= 1) { zone(30, 30, 380, 170, '/var/log/app/', { fill: SOFT });
        [['app.log', 0], ['app-2.log', 0], ['app.log.1.gz', 1]].forEach(([f, ex], i) => { const y = 80 + i * 36, s = ap(k, u, 0, 0.2 + i * 0.2);
          mono(56, y, f, { 'font-size': 15, 'font-weight': 700, fill: ex ? OFF : INK, opacity: s });
          if (k === 0) { if (ex) { el('line', { x1: 52, y1: y - 5, x2: lerp(52, 180, E(u, 1.2, 1.6)), y2: y - 5, stroke: BAD, 'stroke-width': 3 }); mono(200, y, 'exclude *.gz', { 'font-size': 13.5, fill: BAD, opacity: fade(u, 1.4) }); }
            else check(250, y - 5, 8, pop(u, 0.8 + i * 0.2)); } }); }
      if (k === 0) { note(30, 240, 'include로 대상을, exclude로 압축된 회전 파일을 뺀다', fade(u, 1.8), INK, { 'font-size': 15 }); return; }
      if (k === 1) { // 지문 · 처음부터 · 200ms
        const fx = 470, fy = 50; el('rect', { x: fx, y: fy, width: 300, height: 150, rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 2 });
        el('rect', { x: fx + 4, y: fy + 4, width: 292, height: 40, rx: 6, fill: WARNBG, opacity: fade(u, 0.5) });
        mono(fx + 150, fy + 30, '앞 1024 B = 지문', { 'font-size': 14, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 0.5) });
        for (let i = 0; i < 4; i++) el('line', { x1: fx + 16, y1: fy + 64 + i * 22, x2: fx + 250 - i * 30, y2: fy + 64 + i * 22, stroke: OFF, 'stroke-width': 4, 'stroke-linecap': 'round' });
        const cy = fy + 24 + Math.floor(lerp(0, 4.99, E(u, 0.8, 2.0))) * 22; el('path', { d: `M${fx - 4},${cy} l-12,-7 v14 z`, fill: WARN });
        mono(fx - 20, fy + 180, 'start_at: beginning · poll 200ms', { 'font-size': 14, fill: INK, 'font-weight': 700, opacity: fade(u, 1.0) });
        if (u > 1.8) { mono(56, 280, 'app.log → app.log.1로 이름이 바뀌어도', { 'font-size': 14, opacity: fade(u, 1.8) }); mono(56, 306, '지문이 같으면 같은 파일로 보고 이어 읽는다', { 'font-size': 14, fill: GOOD, 'font-weight': 700, opacity: fade(u, 2.1) }); }
        return; }
      // k 2~4: JSON 한 줄 → 레코드
      mono(30, 70, JLINE, { 'font-size': 13.5, 'font-weight': 700, opacity: k === 2 ? fade(u, 0.2) : 1 });
      chip(140, 120, 'json_parser', WARN, ap(k, u, 2, 0.6)); grow(140, 84, 140, 104, k === 2 ? E(u, 0.4, 0.8) : 1, WARN, { plain: true });
      const rows = [
        ['timestamp', '2024-01-01T09:00:00.123Z', { col: ACC, op: fo(k, u, 2, 1.6) }],
        ['severity', k >= 3 ? 'ERROR' : '(없음)', { col: k >= 3 ? BAD : OFF, op: k === 3 ? fade(u, 1.2) : fo(k, u, 2, 1.6) }],
        ['attributes.level', '"error"', { op: fo(k, u, 2, 1.0) }],
        ['attributes.msg', '"pay failed"', { op: fo(k, u, 2, 1.1) }],
        ['attributes.ts', '"2024-01-01T09:00:00.123Z"', { op: fo(k, u, 2, 1.2) * (k === 4 ? 1 - 0.6 * fade(u, 1.0) : 1), gone: k === 4 && u > 1.0 }],
      ];
      recTable(290, 150, rows, { w: 620, kw: 190 });
      if (k === 2) { grow(280, 310, 280, 208, E(u, 1.8, 2.4), ACC); note(300, 360, 'attributes.ts가 로그 시각이 된다', fade(u, 2.2), ACC, { 'font-size': 14 }); }
      if (k === 3) { [['error', 'ERROR'], ['warn', 'WARN'], ['info', 'INFO'], ['debug', 'DEBUG']].forEach(([a, b], i) => { mono(30, 190 + i * 28, a, { 'font-size': 14, opacity: fade(u, 0.3 + i * 0.15) }); mono(110, 190 + i * 28, '→ ' + b, { 'font-size': 14, 'font-weight': 700, fill: i === 0 ? BAD : INK, opacity: fade(u, 0.3 + i * 0.15) }); });
        note(30, 330, '표준 심각도여야', fade(u, 1.8), INK, { 'font-size': 14 }); note(30, 354, '백엔드에서 거른다', fade(u, 1.8), INK, { 'font-size': 14 }); }
      if (k === 4) { chip(140, 190, 'remove', BAD, pop(u, 0.4)); note(30, 250, '시각으로 옮겼으니', fade(u, 1.4), INK, { 'font-size': 14 }); note(30, 274, '중복 필드는 지운다', fade(u, 1.4), INK, { 'font-size': 14 }); }
      return; }
    if (k <= 8) { // filelog/k8s
      chip(860, 50, 'filelog/k8s', WARN, 1, { fs: 14 });
      mono(30, 56, PATH, { 'font-size': 14, 'font-weight': 700, opacity: k === 5 ? fade(u, 0.2) : 1 });
      if (k === 5) { chip(300, 110, 'include_file_path: true', WARN, pop(u, 0.6)); recTable(30, 160, [['log.file.path', PATH, { col: ACC, op: fade(u, 1.3) }]], { w: 640, kw: 140 });
        note(30, 290, '나중에 경로에서 namespace·pod를 꺼내려고 남겨 둔다', fade(u, 1.8), INK, { 'font-size': 14 }); return; }
      // CRI 한 줄 쪼개기
      const parts = CRI, cols = [INFO, MUT, MUT, WARN], xs = [30, 330, 410, 450], sp = k === 6 ? E(u, 0.6, 1.4) : 1, ny = 110;
      let x = 30; parts.forEach((p, i) => { const w = tw(p, 13.5) + 8, tx0 = lerp(x, xs[i] + i * 30, sp); x += w;
        el('rect', { x: tx0 - 4, y: ny - 18, width: w, height: 26, rx: 4, fill: [INFOBG, SOFT, SOFT, WARNBG][i], opacity: sp });
        mono(tx0, ny, p, { 'font-size': 13.5, 'font-weight': 700, fill: cols[i] });
        mono(tx0, ny + 30, ['time', 'stream', 'flag', 'log'][i], { 'font-size': 13.5, fill: cols[i], opacity: k === 6 ? fade(u, 1.5) : 1 }); });
      if (k === 6) note(30, 200, 'time이 그대로 로그 시각이 된다', fade(u, 2.0), INFO, { 'font-size': 14 });
      if (k >= 7) { const ok = k === 7 ? pop(u, 0.4) : 1; mono(30, 190, "if: attributes.log matches \"^\\{.*\\}$\"", { 'font-size': 14, fill: WARN, 'font-weight': 700, opacity: k === 7 ? fade(u, 0.2) : 1 }); check(470, 185, 9, ok);
        recTable(30, 214, [['attributes.level', '"error"', { op: k === 7 ? fade(u, 1.2) : 1 }], ['attributes.msg', '"pay failed"', { op: k === 7 ? fade(u, 1.4) : 1 }]], { w: 400, kw: 170, title: 'JSON이라 한 번 더 펼침' }); }
      if (k === 8) { const nm = [['ns', 'shop'], ['pod', 'checkout-7d9f8'], ['ctr', 'app']];
        nm.forEach(([a, b], i) => { chip(560 + i * 0, 250 + i * 44, a + ' = ' + b, GOOD, pop(u, 0.6 + i * 0.3)); });
        note(470, 230, '경로 정규식이 뽑은 값', fade(u, 0.3), GOOD, { 'font-size': 14 }); mono(470, 380, 'cache size 500: 같은 경로는 다시 안 푼다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8) }); }
      return; }
    // filelog/java: multiline
    chip(860, 50, 'filelog/java', WARN, 1, { fs: 14 });
    const L = ['2024-01-01 09:00:01 ERROR pay failed', 'java.lang.IllegalStateException: card', '    at Pay.run(Pay.java:42)', '    at Main.main(Main.java:7)', '2024-01-01 09:00:02 INFO retry ok'];
    L.forEach((s, i) => { const y = 70 + i * 30, start = i === 0 || i === 4; mono(56, y, s, { 'font-size': 14, 'font-weight': start ? 700 : 400, fill: start ? INK : MUT, opacity: k === 9 ? fade(u, 0.2 + i * 0.12) : 1 }); });
    const b1 = k === 9 ? E(u, 1.0, 1.6) : 1, b2 = k === 9 ? E(u, 1.4, 2.0) : 1;
    el('path', { d: `M44,${56} h-10 v${lerp(0, 98, b1)} h10`, fill: 'none', stroke: WARN, 'stroke-width': 3 }); el('path', { d: `M44,${176} h-10 v${lerp(0, 8, b2)} h10`, fill: 'none', stroke: WARN, 'stroke-width': 3, opacity: b2 });
    if (k === 9) { mono(470, 112, '날짜로 시작 = 새 로그', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 0.8) }); mono(470, 140, '5줄 → 2건 (4줄 + 1줄)', { 'font-size': 18, 'font-weight': 800, opacity: fade(u, 2.0) }); return; }
    recTable(56, 220, [['ts', '"2024-01-01 09:00:01"', { op: fade(u, 0.4) }], ['lvl', '"ERROR"', { col: BAD, op: fade(u, 0.6) }], ['msg', '"pay failed" + 스택 3줄', { op: fade(u, 0.8) }]], { w: 470, kw: 70, title: 'regex_parser 결과 (첫 건)' });
    ['Loki', 'Elastic'].forEach((n, i) => { card(820, 250 + i * 70, 140, 44, { rx: 8, text: n, fs: 15, stroke: WARN, s: pop(u, 1.4 + i * 0.2) }); grow(530, 290, 748, 250 + i * 70, E(u, 1.2, 1.7), WARN); });
    note(560, 400, 'log signal로 바뀌어 내보낸다', fade(u, 2.0), WARN, { 'font-size': 14 }); }

  // ---------- 4. K8s 이벤트 · 호스트 · 클러스터 ----------
  const SCR = ['cpu', 'memory', 'load', 'disk', 'filesystem', 'network', 'processes', 'paging'];
  function s4(t, c) { const { k, u } = c;
    if (k === 11) { // DaemonSet vs Deployment
      zone(30, 30, 520, 370, 'DaemonSet — 노드마다 한 대', { fill: SOFT });
      [0, 1, 2].forEach((i) => { const x = 60 + i * 160; el('rect', { x, y: 80, width: 140, height: 150, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 }); mono(x + 70, 104, 'node-' + 'abc'[i], { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700 });
        card(x + 70, 160, 110, 40, { rx: 8, text: 'collector', fs: 14, mono: true, stroke: ACC, color: ACC, s: pop(u, 0.3 + i * 0.2) }); mono(x + 70, 212, 'hostmetrics', { 'font-size': 13.5, fill: INFO, 'text-anchor': 'middle', opacity: fade(u, 0.8 + i * 0.2) }); });
      note(50, 290, '노드 지표가 필요하면 이 모양', fade(u, 1.2), INK, { 'font-size': 15 });
      zone(580, 30, 350, 370, 'Deployment — 한 대', { fill: SOFT });
      card(755, 140, 150, 44, { rx: 8, text: 'collector', fs: 14, mono: true, stroke: INFO, color: INFO, s: pop(u, 1.2) });
      mono(755, 200, 'k8s_cluster · k8s_events', { 'font-size': 13.5, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 1.5) });
      note(600, 270, 'API 폴링만 할 때', fade(u, 1.7), INK, { 'font-size': 15 }); note(600, 296, 'hostmetrics는 못 잰다', fade(u, 1.9), BAD, { 'font-size': 15 });
      note(600, 360, '여러 대면 같은 지표가 겹친다', fade(u, 2.2), MUT, { 'font-size': 14 }); return; }
    // 공통: API server · 노드
    card(120, 64, 160, 48, { rx: 10, text: 'K8s API server', fs: 15, stroke: INFO });
    zone(30, 130, 470, 270, 'node', { fill: SOFT });
    ['checkout', 'cart'].forEach((p, i) => card(110, 200 + i * 56, 120, 40, { rx: 8, text: p, fs: 14, mono: true }));
    const COL = { x: 330, y: 230 };
    card(COL.x, COL.y, 190, 70, { rx: 12, stroke: ACC, sw: 2.5, fill: ACCBG }); mono(COL.x, COL.y - 6, 'otel-collector', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
    tx(COL.x, COL.y + 16, 'DaemonSet pod', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
    // 0: 이벤트 → 로그
    if (k === 0 || k === 10) { const ev = ['BackOff', 'Killing', 'Failed'];
      ev.forEach((s, i) => R.fly(200, 64, COL.x - 40, COL.y - 36, seg(u, 0.3 + i * 0.5, 1.2 + i * 0.5), s, { mono: true, fill: WARN }));
      if (k === 0) { note(220, 40, '모든 namespace의 이벤트 → log', fade(u, 0.6), WARN, { 'font-size': 14 }); chip(740, 90, 'events: get · list · watch', INFO, pop(u, 1.6)); note(600, 140, 'ServiceAccount에 이 권한이 있어야 한다', fade(u, 1.9), INK, { 'font-size': 14 }); note(560, 380, '이벤트 이유는 예시', fade(u, 2.2), MUT, { 'font-size': 13.5 }); } }
    // 1: /hostfs
    if (k >= 1 && k <= 4) { const s = ap(k, u, 1, 0.2); el('rect', { x: 60, y: 330, width: 410, height: 52, rx: 8, fill: PANEL, stroke: INFO, 'stroke-width': 2, opacity: s });
      mono(80, 362, '호스트 /  (proc · sys · 디스크)', { 'font-size': 14, fill: INFO, 'font-weight': 700, opacity: s });
      grow(COL.x, 328, COL.x, COL.y + 38, k === 1 ? E(u, 0.8, 1.3) : 1, INFO); chip(COL.x + 90, 296, '/hostfs', INFO, ap(k, u, 1, 1.2));
      if (k === 1) { clock(620, 120, 26, E(u, 0.3, 2.6), INFO, '30s'); note(560, 200, '컨테이너 안에서', fade(u, 1.6), INK, { 'font-size': 14.5 }); note(560, 224, '호스트를 /hostfs로 본다', fade(u, 1.6), INK, { 'font-size': 14.5 }); } }
    // 2~4: 오른쪽 목록
    if (k === 2) { [['system.cpu.time', '기본', 0], ['system.cpu.utilization', '켬', 1], ['system.memory.usage', '기본', 0], ['system.memory.utilization', '켬', 1]].forEach(([m, s, on], i) => { const y = 170 + i * 46, sw = on ? E(u, 0.8 + i * 0.2, 1.3 + i * 0.2) : 1;
        mono(540, y, m, { 'font-size': 14, 'font-weight': 700, fill: on ? INFO : INK, opacity: fade(u, 0.2 + i * 0.1) });
        el('rect', { x: 860, y: y - 16, width: 44, height: 22, rx: 11, fill: on ? (sw > 0.5 ? INFO : OFF) : GOOD, opacity: 0.85 }); el('circle', { cx: 871 + 22 * (on ? sw : 1), cy: y - 5, r: 8, fill: PANEL });
        mono(912, y, s, { 'font-size': 13.5, fill: MUT }); });
      note(540, 380, 'utilization은 기본이 꺼짐 → 켜야 %가 보인다', fade(u, 2.0), INK, { 'font-size': 14 }); }
    if (k === 3) { [['/', 1], ['/data', 1], ['/dev/shm', 0], ['/proc/…', 0], ['/sys/fs/cgroup', 0], ['/run/…', 0]].forEach(([m, keep], i) => { const y = 150 + i * 36;
        mono(560, y, m, { 'font-size': 14.5, 'font-weight': 700, fill: keep ? INK : OFF, opacity: fade(u, 0.2 + i * 0.1) });
        if (keep) check(760, y - 5, 8, pop(u, 1.2 + i * 0.1)); else { el('line', { x1: 556, y1: y - 5, x2: lerp(556, 700, E(u, 1.0 + i * 0.12, 1.4 + i * 0.12)), y2: y - 5, stroke: BAD, 'stroke-width': 2.5 }); } });
      chip(700, 380, 'load · disk는 기본값', INFO, pop(u, 1.8)); note(560, 120, '가상 마운트는 정규식으로 제외 (목록은 예시)', fade(u, 0.3), MUT, { 'font-size': 13.5 }); }
    if (k === 4) { SCR.forEach((s, i) => { const x = 590 + (i % 2) * 170, y = 120 + Math.floor(i / 2) * 50, nw = i >= 5;
        chip(x, y, s, nw ? GOOD : INFO, nw ? pop(u, 0.4 + (i - 5) * 0.3) : 1); });
      mono(590, 360, 'scraper 8개', { 'font-size': 18, 'font-weight': 800, opacity: fade(u, 1.6) }); note(590, 390, '노드 기본 지표가 채워진다', fade(u, 1.9), INK, { 'font-size': 14 }); }
    // 5~8: k8s_cluster
    if (k >= 5 && k <= 8) { const s = ap(k, u, 5, 0.2); card(700, 64, 190, 48, { rx: 10, text: 'k8s_cluster', fs: 15, mono: true, stroke: INFO, color: INFO, s });
      grow(600, 64, 202, 64, k === 5 ? E(u, 0.6, 1.2) : 1, INFO, { dash: '6 5' }); if (k === 5) { dot([[202, 70], [600, 70]], seg(u, 1.3, 2.2), INFO, 6); clock(880, 150, 22, E(u, 0.3, 2.6), INFO, '30s');
        note(540, 200, '노드가 아니라 API server를 본다', fade(u, 1.4), INK, { 'font-size': 15 }); }
      if (k === 6) [['Ready', '1', GOOD], ['MemoryPressure', '0', INK], ['DiskPressure', '0', INK]].forEach(([n, v, col], i) => { const y = 160 + i * 52;
        card(700, y, 300, 40, { rx: 8, stroke: GRID, s: pop(u, 0.3 + i * 0.3) }); mono(570, y + 5, 'condition ' + n, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.3) }); mono(830, y + 5, v, { 'font-size': 16, 'font-weight': 800, fill: col, 'text-anchor': 'end', opacity: fade(u, 0.6 + i * 0.3) }); });
      if (k === 6) note(540, 330, '조건을 0/1 메트릭으로 올린다 (값은 예시)', fade(u, 1.8), MUT, { 'font-size': 14 });
      if (k === 7) { ['cpu', 'memory', 'storage', 'ephemeral-storage'].forEach((n, i) => chip(700, 150 + i * 48, 'allocatable ' + n, GOOD, pop(u, 0.3 + i * 0.3)));
        note(540, 370, '노드가 파드에 내줄 수 있는 양 = 용량 계획의 기준', fade(u, 1.9), INK, { 'font-size': 14 }); }
      if (k === 8) { ['k8s.container.cpu_limit', 'k8s.container.memory_limit', 'k8s.pod.phase'].forEach((n, i) => { mono(540, 160 + i * 40, n, { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.3) }); chip(880, 155 + i * 40, '기본 켜짐', GOOD, pop(u, 0.6 + i * 0.3)); });
        mono(540, 300, 'phase: 1 Pending · 2 Running · 3 Succeeded', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) }); mono(540, 322, '       4 Failed · 5 Unknown', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) });
        note(540, 370, '적어 두면 limit 대비 사용률을 쓴다는 게 드러난다', fade(u, 2.0), INK, { 'font-size': 14 }); } }
    // 9·10: 파이프라인
    if (k === 9 || k === 10) { const y0 = k === 9 ? 150 : 290, col = k === 9 ? INFO : WARN;
      const rxs = k === 9 ? ['hostmetrics', 'k8s_cluster'] : ['k8s_events'], ex = k === 9 ? 'prometheus' : 'otlphttp/loki';
      mono(540, y0 - 40, k === 9 ? 'metrics/infra' : 'logs/events', { 'font-size': 15, 'font-weight': 800, fill: col, opacity: fade(u, 0.2) });
      rxs.forEach((r, i) => chip(600, y0 + i * 32 - (rxs.length - 1) * 16, r, col, pop(u, 0.3 + i * 0.2)));
      chip(740, y0, 'mem·res·batch', INFO, pop(u, 0.8)); chip(880, y0 + 50, ex, col, pop(u, 1.2));
      grow(660, y0, 676, y0, E(u, 0.6, 0.9), col); grow(808, y0 + 8, 840, y0 + 34, E(u, 1.0, 1.3), col);
      if (u > 1.4) stream([[COL.x + 95, COL.y], [600, y0]], t, 3, col, 5);
      note(540, k === 9 ? 260 : 400, k === 9 ? '호스트 + 클러스터 지표를 한 줄로' : '이벤트는 log라 따로 Loki로', fade(u, 1.8), INK, { 'font-size': 14 }); } }

  const quiz = [
    { q: 'otlp receiver를 receivers에 적고 gRPC 4317까지 설정했는데 SDK가 연결을 못 한다. 가장 먼저 볼 것은 무엇인가?',
      o: ['max_recv_msg_size_mib를 16보다 키웠는지', 'service.pipelines에 otlp를 넣었는지', 'CORS 허용 출처를 적었는지'], a: 1,
      why: 'receiver는 파이프라인에 들어가야 시작된다. 선언만 해 두면 4317 포트 자체가 열리지 않는다.' },
    { q: 'k8s-pods job에서 prometheus.io/scrape="true" annotation이 없는 pod는 어떻게 되나?',
      o: ['keep 규칙에 걸리지 않아 scrape 대상에서 빠진다', '기본 포트 9090으로 긁힌다', 'tier=backend 라벨이 붙어 긁힌다'], a: 0,
      why: 'relabel의 action: keep은 조건에 맞는 후보만 남긴다. 그림의 후보 6개 중 annotation이 있는 3개만 남았다.' },
    { q: 'filelog/java에 line_start_pattern으로 날짜 패턴을 준 이유는 무엇인가?',
      o: ['날짜가 없는 줄을 버리려고', '파일 rotation을 감지하려고', '스택트레이스 줄을 앞 로그에 붙여 한 건으로 만들려고'], a: 2,
      why: '날짜로 시작하는 줄만 새 로그로 본다. 그림의 5줄이 4줄짜리 ERROR 한 건과 INFO 한 건, 모두 2건이 됐다.' },
    { q: 'Deployment로 띄운 Collector 한 대로는 얻을 수 없는 것은 무엇인가?',
      o: ['k8s_cluster의 노드 조건 메트릭', '모든 노드의 hostmetrics', 'k8s_events의 클러스터 이벤트'], a: 1,
      why: 'hostmetrics는 자기가 떠 있는 노드만 잰다. 노드마다 재려면 DaemonSet으로 노드마다 한 대씩 띄워야 한다.' },
  ];
  const summary = [
    'OTLP는 앱 SDK가 gRPC 4317이나 HTTP 4318로 밀어 넣는 표준 입구다.',
    'Prometheus receiver는 기존 scrape 설정을 그대로 받아 Collector가 /metrics를 긁는다.',
    'filelog는 파일을 tail하고 operator를 차례로 거쳐 시각·심각도·속성을 뽑는다.',
    'hostmetrics는 노드마다 DaemonSet으로, k8s_cluster와 k8s_events는 API를 보는 한 대로 돌린다.',
  ];
  const review = [
    { q: 'relabel의 replacement를 $1:$2로 적었더니 __address__가 콜론 하나만 남았다. 원인으로 가장 그럴듯한 것은?',
      o: ['Collector가 $1, $2를 환경변수로 읽어 빈 값이 들어갔다', 'regex가 포트 없는 주소를 못 잡았다', 'keep 규칙이 pod를 모두 지웠다'], a: 0,
      why: 'Collector 설정에서 $ 는 환경변수 확장에 쓰인다. 정규식 그룹을 넘기려면 $$1:$$2로 적어야 한다.' },
    { q: 'Grafana에서 CPU 사용률 % 패널이 비어 있다. hostmetrics는 돌고 system.cpu.time은 들어온다. 먼저 할 일은?',
      o: ['collection_interval을 10s로 줄인다', 'root_path를 지운다', 'system.cpu.utilization을 enabled: true로 켠다'], a: 2,
      why: 'utilization 계열은 기본이 꺼져 있다. 명시로 켜야 퍼센트 값이 나온다.' },
    { q: '컨테이너 로그를 CRI 형식으로 읽는데 namespace로 거를 수가 없다. 빠진 설정으로 맞는 것은?',
      o: ['multiline의 line_start_pattern', 'include_file_path와 경로 정규식으로 ns·pod·ctr를 뽑는 단계', 'severity mapping'], a: 1,
      why: 'CRI 한 줄에는 namespace가 없다. 파일 경로를 속성으로 남긴 뒤 정규식으로 갈라야 ns=shop 같은 값이 생긴다.' },
  ];

  R.page({ title: 'Receiver 패턴', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
