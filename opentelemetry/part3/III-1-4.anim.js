/* III-1-4 Pipeline 구성과 fan-out — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 신호 색: trace = ACC, metric = INFO, log = WARN. 설정 값은 페이지 코드에서 읽고, 재시도 시각(지터 없이)·소프트 한계(1024 의 80%)·히스토그램 구간 수는 파이썬으로 다시 계산했다.
 * spanmetrics 의 span 8개(이름·지연·상태), validate 출력 문구는 예시다. */
(function () {
  const R = window.RA, { C, el, tx, G, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, terminal, hbar, meters } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const ap = (k, u, i, a) => (k > i ? 1 : k === i ? pop(u, a ?? 0.2) : 0);
  const fo = (k, u, i, a) => (k > i ? 1 : k === i ? fade(u, a ?? 0.2) : 0);
  const chip = (cx, cy, s, col, sc, o) => pill(cx, cy, s, col, sc, Object.assign({ mono: true, fs: 13.5 }, o || {}));
  function stream(route, t, n, col, r, sp) { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.45) + i / n) % 1), col, r || 5); }
  const note = (x, y, s, op, col, a) => tx(x, y, s, Object.assign({ 'font-size': 14.5, 'font-weight': 700, fill: col || INK, opacity: op ?? 1 }, a || {}));
  function frame(x, y, w, h, title, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 14, fill: o.fill || SOFT, stroke: o.stroke || INK, 'stroke-width': o.sw || 2, opacity: o.op ?? 1, 'stroke-dasharray': o.dash });
    if (title) tx(x + 16, y + 24, title, { 'font-size': 15, 'font-weight': 800, fill: o.color || INK, opacity: o.op ?? 1, class: 'mono' }); }

  // ---------- 1. 신호별 파이프라인 ----------
  const LN = [
    { n: 'traces', y: 170, ex: 'otlp/tempo', to: 'Tempo', col: ACC },
    { n: 'metrics', y: 260, ex: 'prometheus', to: 'Prometheus', col: INFO },
    { n: 'logs', y: 350, ex: 'otlphttp/loki', to: 'Loki', col: WARN },
  ];
  const XS = [120, 300, 440, 620];   // otlp · memory_limiter · batch · exporter
  function s1(t, c) { const { k, u } = c;
    zone(20, 20, 920, 80, '부품 (정의만 된 상태)', { fill: SOFT });
    const tray = [['otlp', INK], ['memory_limiter', INFO], ['batch', INFO], ['otlp/tempo', ACC], ['prometheus', INFO], ['otlphttp/loki', WARN], ['debug', MUT]];
    tray.forEach(([n, col], i) => { const used = (i === 3 && k >= 1) || (i === 4 && k >= 2) || (i === 5 && k >= 3);
      chip(90 + i * 128, 68, n, used ? OFF : col, k === 0 ? pop(u, 0.2 + i * 0.12) : 1, { fs: 13.5, color: used ? OFF : undefined }); });
    mono(940, 130, 'service.pipelines:', { 'font-size': 15, 'font-weight': 800, fill: k === 0 ? MUT : INK, 'text-anchor': 'end' });
    LN.forEach((L, j) => { const at = j + 1;
      if (k < at) { el('line', { x1: 60, y1: L.y, x2: 900, y2: L.y, stroke: OFF, 'stroke-width': 2, 'stroke-dasharray': '4 10' }); mono(30, L.y - 18, L.n, { 'font-size': 14, fill: OFF, 'font-weight': 700 }); return; }
      const cur = k === at;
      mono(30, L.y - 22, L.n, { 'font-size': 14.5, fill: L.col, 'font-weight': 800 });
      el('line', { x1: XS[0], y1: L.y, x2: cur ? lerp(XS[0], 790, E(u, 1.2, 1.8)) : 790, y2: L.y, stroke: L.col, 'stroke-width': 3, opacity: 0.4 });
      ['otlp', 'memory_limiter', 'batch', L.ex].forEach((n, i) => { const src = [0, 1, 2, 3 + j][i], p = cur ? E(u, 0.2 + i * 0.2, 0.9 + i * 0.2) : 1;
        const x = lerp(90 + src * 128, XS[i], p), y = lerp(68, L.y, p); if (p > 0) chip(x, y, n, i === 3 ? L.col : i === 0 ? INK : INFO, 1, { fill: PANEL }); });
      card(860, L.y, 130, 44, { rx: 10, text: L.to, fs: 15, stroke: L.col, s: cur ? pop(u, 1.6) : 1 });
      if (!cur || u > 1.9) stream([[XS[0], L.y], [790, L.y]], t + j * 0.2, 4, L.col, 5); });
    if (k === 1) note(480, 214, 'otlp → memory_limiter → batch → Tempo', fade(u, 2.0), ACC, { 'text-anchor': 'middle', 'font-size': 14 });
    if (k === 2) note(480, 304, '같은 otlp 입구, 도착지는 Prometheus', fade(u, 2.0), INFO, { 'text-anchor': 'middle', 'font-size': 14 });
    if (k === 3) note(480, 400, '세 신호가 서로 간섭하지 않는다', fade(u, 2.0), WARN, { 'text-anchor': 'middle', 'font-size': 14 });
    if (k === 4) { cross(858, 68, 10, pop(u, 0.4)); note(940, 154, 'debug는 어느 파이프라인에도 없어 돌지 않는다', fade(u, 0.8), BAD, { 'text-anchor': 'end', 'font-size': 14.5 });
      banner(480, 404, '보존 · 부하 · 백엔드를 신호별로 따로 관리', pop(u, 1.6)); } }

  // ---------- 2. fan-out ----------
  const FX = [['otlp/tempo', 'Tempo · 장기 보존', 110], ['otlp/jaeger', 'Jaeger · 디버깅 UI', 220], ['debug', 'stdout', 330]];
  function s2(t, c) { const { k, u } = c, SY = 220;
    FX.forEach(([n, d, y], i) => { const s = ap(k, u, 0, 0.2 + i * 0.25); chip(640, y, n, ACC, s, { fs: 14 }); card(850, y, 160, 40, { rx: 8, text: d.split(' · ')[0], fs: 15, s });
      if (d.includes(' · ')) mono(850, y + 38, d.split(' · ')[1], { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: s });
      el('line', { x1: 700, y1: y, x2: 768, y2: y, stroke: GRID, 'stroke-width': 2, opacity: s }); });
    if (k === 0) { note(60, 220, 'exporters: 세 도착지 정의', fade(u, 1.0), INK, { 'font-size': 15.5 }); note(60, 250, '아직 연결은 없다', fade(u, 1.3), MUT, { 'font-size': 14.5 }); return; }
    ['otlp', 'memory_limiter', 'batch'].forEach((n, i) => chip(80 + i * 150, SY, n, i ? INFO : INK, ap(k, u, 1, 0.2 + i * 0.2), { fs: 14 }));
    el('line', { x1: 110, y1: SY, x2: k === 1 ? lerp(110, 470, E(u, 0.8, 1.4)) : 470, y2: SY, stroke: ACC, 'stroke-width': 3, opacity: 0.4 });
    if (k === 1) { el('line', { x1: 470, y1: SY, x2: lerp(470, 580, E(u, 1.4, 1.8)), y2: 110, stroke: ACC, 'stroke-width': 3, opacity: 0.4 }); stream([[110, SY], [470, SY], [580, 110]], t, 3, ACC, 5);
      note(60, 320, '바뀌는 것은 exporters 한 줄뿐이다', fade(u, 2.0), INK, { 'font-size': 15 }); return; }
    FX.forEach(([, , y], i) => { const g = k === 2 ? E(u, 0.3 + i * 0.15, 0.9 + i * 0.15) : 1; el('line', { x1: 470, y1: SY, x2: lerp(470, 580, g), y2: lerp(SY, y, g), stroke: ACC, 'stroke-width': 3, opacity: 0.4 });
      if (k > 2 || u > 1.2) stream([[110, SY], [470, SY], [580, y]], t + i * 0.13, 3, ACC, 5); });
    if (k === 2) { R.fly(300, SY - 40, 470, SY - 40, seg(u, 0.3, 0.9), 'span', { mono: true });
      FX.forEach(([, , y], i) => R.fly(470, SY - 40, 560, y - 26, seg(u, 1.0 + i * 0.15, 1.7 + i * 0.15), 'span', { mono: true, stay: true }));
      note(60, 320, 'exporters: [otlp/tempo, otlp/jaeger, debug]', fade(u, 1.8), ACC, { 'font-size': 14.5, class: 'mono' });
      note(60, 350, 'span 100개 → 보내는 횟수 300번', fade(u, 2.2), INK, { 'font-size': 15 }); return; }
    meters(40, 290, 470, [{ name: 'exporter 수', val: '× 3' }, { name: '전송 · CPU', val: '약 3배', hot: true, bar: 90 }, { name: 'sending_queue', val: '점검', bar: 70 }], { h: 70 });
    note(40, 400, '쓰임: Jaeger + Tempo 병행 · 구·신 백엔드 무중단 교체', fade(u, 1.0), INK, { 'font-size': 14.5 }); }

  // ---------- 3. connector ----------
  const SPANS = [['GET /items', 42, 0], ['GET /items', 8, 0], ['POST /pay', 130, 0], ['POST /pay', 95, 0], ['POST /pay', 1800, 1], ['GET /orders', 260, 0], ['GET /items', 15, 0], ['GET /orders', 70, 0]];
  const BINS = [1, 4, 1, 1, 1];   // ≤10 · ≤100 · ≤250 · ≤1000 · >1000 ms (파이썬으로 센 값)
  function connector(cx, cy, s) { const g = G(cx, cy, s);
    el('rect', { x: -90, y: -34, width: 180, height: 68, rx: 12, fill: WARNBG, stroke: WARN, 'stroke-width': 3 }, g);
    el('line', { x1: 0, y1: -34, x2: 0, y2: 34, stroke: WARN, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g);
    mono(0, -10, 'spanmetrics', { 'font-size': 15, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle' }, g);
    tx(-45, 20, 'exporter면', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }, g); tx(45, 20, 'receiver면', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }, g); }
  function s3(t, c) { const { k, u } = c, CNX = 400, CNY = 220;
    connector(CNX, CNY, ap(k, u, 0, 0.2));
    if (k === 0) { note(CNX, 300, '한쪽 파이프라인의 출구이면서', fade(u, 1.0), INK, { 'text-anchor': 'middle' }); note(CNX, 326, '다른 파이프라인의 입구', fade(u, 1.3), INK, { 'text-anchor': 'middle' }); }
    // 위: traces
    if (k >= 3) { const s = ap(k, u, 3, 0.2); mono(30, 46, 'traces', { 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: s });
      chip(70, 80, 'otlp', INK, s); chip(190, 80, 'batch', INFO, ap(k, u, 3, 0.4)); el('line', { x1: 100, y1: 80, x2: 160, y2: 80, stroke: ACC, 'stroke-width': 3, opacity: 0.4 * s });
      if (k === 3) stream([[100, 80], [222, 80]], t, 3, ACC, 5); }
    if (k >= 4) { const g = k === 4 ? E(u, 0.3, 1.0) : 1;
      el('line', { x1: 222, y1: 80, x2: lerp(222, 400, g), y2: 80, stroke: ACC, 'stroke-width': 3, opacity: 0.4 }); el('line', { x1: 290, y1: 80, x2: lerp(290, CNX - 60, g), y2: lerp(80, CNY - 34, g), stroke: ACC, 'stroke-width': 3, opacity: 0.4 });
      chip(470, 80, 'otlp/tempo', ACC, ap(k, u, 4, 0.8)); chip(380, 120, 'spanmetrics', WARN, ap(k, u, 4, 1.0), { fs: 13.5 });
      if (k > 4 || u > 1.2) { stream([[222, 80], [420, 80]], t, 3, ACC, 5); stream([[290, 80], [CNX - 60, CNY - 34]], t + 0.3, 3, ACC, 5); }
      if (k === 4) note(560, 130, 'exporters: [otlp/tempo, spanmetrics]', fade(u, 1.5), ACC, { 'font-size': 14, class: 'mono' }); }
    // 아래: metrics
    if (k >= 5) { const s = ap(k, u, 5, 0.2), y = 370; mono(30, 330, 'metrics', { 'font-size': 14.5, 'font-weight': 800, fill: INFO, opacity: s });
      const g = k === 5 ? E(u, 0.3, 1.0) : 1; el('line', { x1: CNX + 60, y1: CNY + 34, x2: lerp(CNX + 60, 560, g), y2: lerp(CNY + 34, y, g), stroke: INFO, 'stroke-width': 3, opacity: 0.4 });
      el('line', { x1: 560, y1: y, x2: lerp(560, 760, g), y2: y, stroke: INFO, 'stroke-width': 3, opacity: 0.4 });
      chip(560, y, 'batch', INFO, ap(k, u, 5, 0.8)); chip(760, y, 'prometheus', INFO, ap(k, u, 5, 1.0));
      if (k > 5 || u > 1.2) stream([[CNX + 60, CNY + 34], [560, y], [740, y]], t, 3, INFO, 5);
      if (k === 5) note(30, 300, 'receivers: [spanmetrics] — 같은 이름으로 다리를 잇는다', fade(u, 1.5), INFO, { 'font-size': 14 }); }
    // 1: 히스토그램 구간
    if (k === 1 || k === 2) { const x0 = 560, w = 360, bw = w / 5;
      mono(x0, 150, 'buckets: [10ms, 100ms, 250ms, 1s]', { 'font-size': 13.5, fill: MUT, opacity: k === 1 ? fade(u, 0.2) : 1 });
      BINS.forEach((n, i) => { const h = n * 34 * (k === 1 ? E(u, 0.6 + i * 0.15, 1.3 + i * 0.15) : 1); el('rect', { x: x0 + i * bw + 4, y: 330 - h, width: bw - 8, height: h, rx: 4, fill: i === 4 ? BAD : WARN, opacity: 0.75 });
        mono(x0 + i * bw + bw / 2, 324 - h, String(n), { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: k === 1 ? fade(u, 1.4) : 1 }); });
      el('line', { x1: x0, y1: 330, x2: x0 + w, y2: 330, stroke: MUT, 'stroke-width': 1.8 });
      ['10', '100', '250', '1s'].forEach((s, i) => { el('line', { x1: x0 + (i + 1) * bw, y1: 330, x2: x0 + (i + 1) * bw, y2: 338, stroke: MUT, 'stroke-width': 1.8 }); mono(x0 + (i + 1) * bw, 356, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
      if (k === 1) note(x0, 396, '경계 4개 → 구간 5개 (예시 span 8개)', fade(u, 2.0), INK, { 'font-size': 14 }); }
    if (k === 2) { ['http.method', 'http.status_code'].forEach((d, i) => chip(650 + i * 160, 196, d, GOOD, pop(u, 0.4 + i * 0.3)));
      note(560, 396, '라벨로 남겨 엔드포인트·상태별로 쪼갠다', fade(u, 1.6), GOOD, { 'font-size': 14 }); }
    // 6: RED
    if (k === 6) { const x0 = 560; [['Rate', 'calls', ['items 3', 'pay 3', 'orders 2']], ['Errors', 'calls{ERROR}', ['8건 중 1건']], ['Duration', 'duration', ['p50 ≤ 100ms', '> 1s 1건']]].forEach(([a, m, vs], i) => { const y = 130 + i * 70, s = pop(u, 0.3 + i * 0.35);
        card(x0 + 180, y, 360, 58, { rx: 10, stroke: [ACC, BAD, WARN][i], sw: 2.2, s });
        tx(x0 + 14, y - 6, a, { 'font-size': 16, 'font-weight': 800, fill: [ACC, BAD, WARN][i], opacity: s }); mono(x0 + 14, y + 16, m, { 'font-size': 13.5, fill: MUT, opacity: s });
        mono(x0 + 130, y + 5, vs.join(' · '), { 'font-size': 13.5, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.35) }); });
      note(x0, 352, 'traces.span.metrics.calls · .duration', fade(u, 1.6), MUT, { 'font-size': 13.5, class: 'mono' }); } }

  // ---------- 4. validate ----------
  function s4(t, c) { const { k, u } = c;
    // CI 줄
    [['commit', INK], ['otelcol validate', ACC], ['deploy', GOOD]].forEach(([n, col], i) => { const s = k === 0 ? pop(u, 0.2 + i * 0.3) : 1; card(150 + i * 300, 60, i === 1 ? 210 : 150, 46, { rx: 10, text: n, fs: 15, mono: true, stroke: col, color: col, s });
      if (i < 2) grow(230 + i * 300 + (i ? 30 : 0), 60, 370 + i * 300 - (i ? 0 : 30) + (i ? 0 : 0), 60, k === 0 ? E(u, 0.6 + i * 0.4, 1.0 + i * 0.4) : 1, MUT); });
    if (k === 0) { terminal(150, 140, 660, 90, ['$ otelcol validate --config=./otel-collector.yaml'], lerp(0, 1, E(u, 1.0, 2.0)), { title: 'CI' });
      note(150, 290, '설정을 정적으로 검사해 통과해야 배포한다', fade(u, 2.0), INK, { 'font-size': 15.5 }); return; }
    if (k === 1) { [['exporters: [otlp/temp]', '오타 — 정의된 이름은 otlp/tempo'], ['processors: [filter]', '정의되지 않은 부품 참조'], ['traces → exporter prometheus', 'metric 전용 exporter · 신호 불일치']].forEach(([a, b], i) => { const y = 150 + i * 66;
        card(470, y, 840, 52, { rx: 10, stroke: BAD, sw: 2, fill: BADBG, s: pop(u, 0.3 + i * 0.4) }); cross(80, y, 10, pop(u, 0.6 + i * 0.4));
        mono(110, y + 5, a, { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.4) }); tx(470, y + 5, b, { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.4) }); });
      cross(450, 22, 12, pop(u, 1.8)); note(150, 400, '배포 전에 멈춘다 (메시지 문구는 예시)', fade(u, 2.0), MUT, { 'font-size': 14 }); return; }
    if (k === 4) { terminal(100, 140, 760, 130, ['$ docker run --rm -v $PWD:/cfg otel/opentelemetry-collector \\', '    validate --config=/cfg/otel-collector.yaml'], lerp(0, 2, E(u, 0.3, 1.8)), { title: 'docker' });
      note(100, 320, '설치 없이 이미지의 validate 서브커맨드로 같은 검사를 한다', fade(u, 2.0), INK, { 'font-size': 15 }); return; }
    // k2·3: 정의했지만 연결 안 함
    zone(40, 120, 300, 110, 'processors:', { fill: SOFT });
    chip(190, 180, 'filter/health: {}', WARN, ap(k, u, 2, 0.4), { fs: 14 });
    if (k === 2) { note(380, 170, '문법은 아무 문제가 없다', fade(u, 1.2), INK, { 'font-size': 15.5 }); return; }
    mono(40, 270, 'traces:', { 'font-size': 14.5, 'font-weight': 800, fill: ACC });
    ['otlp', 'batch', 'otlp/tempo'].forEach((n, i) => chip(150 + i * 200, 310, n, i === 2 ? ACC : i ? INFO : INK, pop(u, 0.2 + i * 0.15)));
    el('line', { x1: 180, y1: 310, x2: 610, y2: 310, stroke: ACC, 'stroke-width': 3, opacity: 0.35 }); el('path', { d: 'M190,206 Q260,260 300,300', fill: 'none', stroke: OFF, 'stroke-width': 2, 'stroke-dasharray': '5 6' }); cross(255, 258, 9, pop(u, 0.7));
    for (let i = 0; i < 4; i++) { const p = ((t * 0.4 + i / 4) % 1); const x = lerp(180, 830, p); chip(x, 360, '/health', WARN, 1, { fs: 13.5 }); }
    card(860, 310, 130, 44, { rx: 8, text: 'Tempo', fs: 15, stroke: ACC }); check(450, 22, 12, pop(u, 1.0)); note(560, 120, 'validate 통과', fade(u, 1.0), GOOD, { 'font-size': 15 });
    note(380, 200, '그런데 노이즈는 그대로 백엔드로 간다', fade(u, 1.6), BAD, { 'font-size': 15.5 }); }

  // ---------- 5. 실무 함정 ----------
  const RT120 = [5, 12.5, 23.75, 40.62, 65.94, 95.94];
  function s5(t, c) { const { k, u } = c, TY = 110, JY = 300;
    card(70, 205, 110, 48, { rx: 10, text: 'app', fs: 15, mono: true, stroke: k === 6 ? GOOD : INK });
    frame(150, 40, 560, 360, 'otel-collector');
    const down = k === 6;
    card(850, TY, 140, 46, { rx: 10, text: 'Tempo', fs: 15, stroke: down ? BAD : ACC, color: down ? BAD : INK, fill: down ? BADBG : PANEL, s: ap(k, u, 0, 0.3) });
    chip(620, TY, 'otlp/tempo', ACC, ap(k, u, 0, 0.5), { fs: 14 }); el('line', { x1: 680, y1: TY, x2: 778, y2: TY, stroke: GRID, 'stroke-width': 2.5 });
    el('line', { x1: 125, y1: 205, x2: 190, y2: 205, stroke: GRID, 'stroke-width': 2.5 });
    if (!down && k !== 2) stream([[125, 205], [190, 205]], t, 2, ACC, 5);
    if (k >= 5) { card(850, JY, 140, 46, { rx: 10, text: 'Jaeger', fs: 15, stroke: ACC, s: ap(k, u, 5, 0.3) }); chip(620, JY, 'otlp/jaeger', ACC, ap(k, u, 5, 0.5), { fs: 14 }); el('line', { x1: 682, y1: JY, x2: 778, y2: JY, stroke: GRID, 'stroke-width': 2.5 });
      stream([[682, JY], [778, JY]], t, 3, ACC, 5); }
    if (!down && k !== 2) stream([[680, TY], [778, TY]], t, 3, ACC, 5);
    // 1: 큐
    if (k >= 1) { const fill = k === 1 ? Math.round(lerp(0, 5, E(u, 0.3, 1.6))) : down ? Math.round(lerp(4, 10, E(u, 0.2, 2.0))) : 4;
      for (let i = 0; i < 10; i++) el('rect', { x: 200 + i * 34, y: TY - 16, width: 30, height: 32, rx: 4, fill: i < fill ? (i >= 8 ? BAD : ACC) : PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: i < fill ? 0.8 : 1 });
      mono(370, TY - 26, 'queue 10000 (한 칸 = 1000)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fo(k, u, 1, 0.3) });
      for (let i = 0; i < 10; i++) el('circle', { cx: 210 + i * 32, cy: TY + 32, r: 6, fill: down ? OFF : GOOD, opacity: fo(k, u, 1, 0.6 + i * 0.05) });
      mono(370, TY + 58, 'consumer 10 (기본값과 같다)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fo(k, u, 1, 1.2) }); }
    // 2: 재시도 120s
    if (k === 2) { cross(780, TY, 9, pop(u, 0.2)); const x0 = 200, w = 480, X = (v) => x0 + (v / 300) * w, y = 230;
      el('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: MUT, 'stroke-width': 2 }); [0, 120, 300].forEach((v) => mono(X(v), y + 22, v + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      RT120.forEach((v, i) => el('circle', { cx: X(v), cy: y, r: 6 * pop(u, 0.4 + i * 0.2), fill: WARN }));
      el('line', { x1: X(120), y1: y - 16, x2: X(120), y2: y + 8, stroke: BAD, 'stroke-width': 3, opacity: fade(u, 1.7) }); el('line', { x1: X(300), y1: y - 16, x2: X(300), y2: y + 8, stroke: OFF, 'stroke-width': 3, 'stroke-dasharray': '3 3' });
      mono(X(300), y - 22, '기본 300s', { 'font-size': 13.5, fill: OFF, 'text-anchor': 'middle' }); mono(X(120), y - 22, '120s에서 포기', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      note(200, 300, '재시도 6번 뒤 그만 (지터 없이 계산)', fade(u, 2.0), INK, { 'font-size': 14.5 }); }
    // 3: memory_limiter 1024
    if (k === 3) { const x0 = 200, w = 480, X = (v) => x0 + (v / 1100) * w, y = 250, h = E(u, 0.3, 2.0) * 900;
      el('rect', { x: x0, y, width: w, height: 30, rx: 6, fill: PANEL, stroke: GRID }); el('rect', { x: x0, y, width: X(h) - x0, height: 30, rx: 6, fill: h > 819 ? BAD : INFO, opacity: 0.7 });
      [[819, '약 819 거절', WARN], [1024, '1024 GC', BAD]].forEach(([v, s, col]) => { el('line', { x1: X(v), y1: y - 8, x2: X(v), y2: y + 38, stroke: col, 'stroke-width': 3 }); mono(X(v), y + 58, s, { 'font-size': 13.5, fill: col, 'text-anchor': 'middle', 'font-weight': 700 }); });
      mono(x0, y - 14, 'limit_mib 1024 · spike 기본 20%', { 'font-size': 14, 'font-weight': 700 }); if (h > 819) cross(160, 205, 10, pop(u, 1.9)); }
    // 4: 자기 관측
    if (k === 4) { const q = Math.round(lerp(2000, 6000, E(u, 0.3, 2.0)));
      meters(200, 230, 480, [{ name: 'otelcol_exporter_queue_size', val: q.toLocaleString('en-US'), bar: q / 100 }, { name: 'queue_capacity', val: '10,000' }], { h: 76 });
      note(200, 350, 'level: detailed — 큐가 밀리는지 지표로 본다 (값은 예시)', fade(u, 1.6), INK, { 'font-size': 14 }); }
    if (k === 5) { el('path', { d: `M560,${TY} L520,${TY} L520,${JY} L560,${JY}`, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: 0.5 });
      chip(330, 260, 'memory_limiter → batch', INFO, pop(u, 0.4)); note(200, 350, '큐 · 재시도 · 메모리 설정이 두 배 부하를 받친다', fade(u, 1.4), INK, { 'font-size': 14.5 }); }
    if (down) { cross(780, TY, 10, pop(u, 0.3)); note(200, 250, 'Tempo가 죽어도', fade(u, 0.8), BAD, { 'font-size': 15 }); note(200, 276, '큐가 차면 Collector에서 버린다', fade(u, 1.2), BAD, { 'font-size': 15 });
      check(70, 260, 12, pop(u, 1.6)); note(30, 300, '앱은 멀쩡', fade(u, 1.8), GOOD, { 'font-size': 15 });
      banner(430, 404, '관측 파이프라인이 장애 지점이 되지 않게', pop(u, 2.1)); } }

  const quiz = [
    { q: 'exporters 블록에 debug를 정의만 하고 어느 파이프라인에도 넣지 않으면 어떻게 되나?',
      o: ['모든 파이프라인에 자동으로 붙는다', '정의만 남고 실행되지 않는다', 'Collector가 시작을 거부한다'], a: 1,
      why: '데이터는 service.pipelines에 적힌 부품만 지난다. 적히지 않은 receiver·exporter는 돌지 않는다.' },
    { q: 'traces 파이프라인의 exporters에 [otlp/tempo, otlp/jaeger, debug]를 적으면 무슨 일이 생기나?',
      o: ['같은 span이 세 곳으로 복제되어 간다', 'span이 세 곳에 나뉘어 1/3 씩 간다', '첫 exporter가 실패할 때만 다음으로 간다'], a: 0,
      why: 'fan-out이다. span 100개를 받으면 보내는 일은 300번이 되어 부하도 대략 3배로 는다.' },
    { q: 'spanmetrics connector를 다리로 쓰려면 이름을 어디에 적어야 하나?',
      o: ['traces의 processors와 metrics의 exporters', 'connectors 블록에만', 'traces의 exporters와 metrics의 receivers 양쪽'], a: 2,
      why: '한 파이프라인의 출구이자 다른 파이프라인의 입구라서 양쪽에 같은 이름을 적어야 trace가 RED 메트릭으로 넘어간다.' },
    { q: 'otelcol validate가 통과시키는 실수는 무엇인가?',
      o: ['processors에 정의만 하고 파이프라인에 넣지 않은 filter/health', 'otlp/temp 같은 exporter 이름 오타', '정의되지 않은 filter 참조'], a: 0,
      why: '정의만 한 부품은 문법상 문제가 없다. 그래서 /health 노이즈가 걸러지지 않은 채 백엔드로 간다.' },
    { q: 'retry_on_failure의 max_elapsed_time을 120s로 줄인 이유는 무엇인가?',
      o: ['재시도 간격을 짧게 하려고', '죽은 백엔드에 대한 재시도가 큐를 채워 receiver까지 밀리는 것을 막으려고', '데이터를 더 오래 보관하려고'], a: 1,
      why: '재시도가 길게 쌓이면 큐가 차고 backpressure가 앞단까지 번진다. 기본 300s 대신 120s에서 끊으면 6번 시도 뒤 포기한다.' },
  ];
  const summary = [
    '데이터는 service.pipelines에 적힌 부품만 지나고, 신호마다 파이프라인이 따로다.',
    'exporters에 여러 개를 적으면 같은 데이터가 모두에게 복제되어 부하도 그만큼 는다.',
    'spanmetrics connector는 trace 파이프라인의 출구이자 metrics 파이프라인의 입구다.',
    'validate는 오타와 미정의 참조를 잡지만, 정의만 하고 연결하지 않은 부품은 못 잡는다.',
  ];
  const review = [
    { q: 'Jaeger를 fan-out으로 추가한 뒤 Tempo 쪽 지연까지 늘었다. 먼저 점검할 것은?',
      o: ['spanmetrics 버킷 경계', 'sending_queue 크기와 num_consumers, Collector의 큐 지표', 'filelog의 poll_interval'], a: 1,
      why: 'exporter가 늘면 보내는 일이 그만큼 는다. queue_size·num_consumers를 넉넉히 두고 detailed 지표로 큐가 밀리는지 본다.' },
    { q: '앱에 메트릭 코드가 없는데 엔드포인트별 에러율 대시보드가 필요하다. 가장 적은 변경은?',
      o: ['spanmetrics connector로 trace에서 RED 메트릭을 만든다', '모든 서비스에 메트릭 SDK 코드를 넣는다', 'debug exporter 출력을 집계한다'], a: 0,
      why: 'trace 파이프라인의 exporters와 metrics 파이프라인의 receivers에 spanmetrics를 적으면 calls·duration 메트릭이 생긴다.' },
    { q: 'CI의 validate는 통과했는데 배포 뒤 /health span이 Tempo에 계속 쌓인다. 원인으로 맞는 것은?',
      o: ['validate가 YAML을 읽지 못했다', 'Tempo가 filter를 무시한다', 'filter/health를 정의만 하고 traces의 processors에 넣지 않았다'], a: 2,
      why: '부품은 파이프라인에 들어가야 동작한다. 정의만 한 filter는 문법 검사에 걸리지 않아 validate를 통과한다.' },
  ];

  R.page({ title: '파이프라인 조립', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
