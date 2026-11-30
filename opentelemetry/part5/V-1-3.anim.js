/* V-1-3 운영 체크리스트 (overhead/cost) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, clock, meters, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  const cpt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(Math.round(n)));

  // 위: 운영 콘솔 계기판 (페이지의 예시 값, 앞 beat 값에서 이어진다)
  function consoleBar(c, hot) { const m = c.beat.metrics, p = (c.prev && c.prev.metrics) || m, u = c.u, v = (key) => tween(p[key], m[key], u);
    const cpu = v('cpu'), lat = v('latency'), cost = v('cost'), ser = v('series'), vol = v('volume');
    meters(20, 12, 920, [
      { name: 'CPU 오버헤드', val: Math.round(cpu) + '%', bar: cpu / 15 * 100, hot: hot === 'cpu' && m.cpu > 3, good: m.cpu > 0 && m.cpu <= 3 },
      { name: '요청 지연 추가', val: lat.toFixed(1) + 'ms', bar: lat / 10 * 100, hot: hot === 'cpu' && m.latency > 1, good: m.latency > 0 && m.latency <= 1 },
      { name: '월 비용', val: '$' + fmt(cost), bar: cost / 5000 * 100, hot: hot === 'cost' && m.cost > 1000, good: m.cost <= 1000 },
      { name: '활성 시계열', val: cpt(ser), bar: ser / 2e6 * 100, hot: hot === 'series' && m.series > 100000, good: m.series <= 100000 },
      { name: '전송 볼륨', val: Math.round(vol) + '%', bar: vol },
    ], { h: 66 });
    tx(940, 100, '콘솔 값은 예시', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); }

  // 요청 스레드 한 줄: blocks [[폭, 색, 이름]] 을 x 부터 이어 붙임 (u 만큼)
  function lane(x, y, blocks, g, name) { tx(x - 12, y + 19, name, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' });
    let cx = x; const total = blocks.reduce((a, b) => a + b[0], 0); let left = total * g;
    blocks.forEach(([w, col]) => { const ww = Math.min(w, Math.max(0, left)); if (ww > 0) el('rect', { x: cx, y, width: ww, height: 28, rx: 3, fill: col, opacity: 0.88 }); cx += w; left -= w; }); }

  // 1. 오버헤드를 먼저 잰다
  function s1(t, c) { const { k, u } = c; consoleBar(c, 'cpu');
    if (k === 0) { const n = tween(0, 100000, u, 1.8);
      card(300, 220, 300, 110, { rx: 12, stroke: INK, sw: 2 }); mono(300, 206, 'for _ in range(n):', { 'font-size': 15, 'text-anchor': 'middle' });
      mono(300, 240, fmt(n) + ' span', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      for (let i = 0; i < 6; i++) { const g = ((t * 0.9 + i / 6) % 1); el('rect', { x: lerp(460, 620, g), y: 212, width: 20, height: 14, rx: 3, fill: ACC, opacity: 1 - g * 0.5 }); }
      card(740, 220, 220, 110, { rx: 12, stroke: ACC, sw: 2.5, dash: '7 5', text: 'processor\n(갈아 끼우기)', fs: 16, s: pop(u, 0.6) });
      tx(480, 350, 'span 생성·종료 비용만 재고 processor만 바꿔 끼운다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
    if (k === 1) { const blocks = []; for (let i = 0; i < 4; i++) blocks.push([14, ACC], [150, BAD]);
      lane(200, 150, blocks, E(u, 0.2, 2.0), '요청 스레드');
      [0, 1, 2, 3].forEach((i) => { const x = 214 + i * 164 + 75; if (u > 0.5 + i * 0.4) mono(x, 200, 'export 1ms 대기', { 'font-size': 13.5, 'text-anchor': 'middle', fill: BAD }); });
      tx(200, 250, 'SimpleSpanProcessor: span이 끝날 때마다 보내고 돌아올 때까지 멈춘다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      mono(200, 300, '실행: 약 1,575us / span', { 'font-size': 22, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.8) });
      tx(200, 334, '(네트워크 왕복 1ms를 흉내 낸 exporter, n = 2,000)', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); return; }
    if (k === 2) { const blocks = []; for (let i = 0; i < 24; i++) blocks.push([14, ACC], [12, SOFT]);
      lane(200, 140, blocks, E(u, 0.2, 1.8), '요청 스레드');
      lane(200, 200, [[40, PANEL], [150, INFO], [80, PANEL], [150, INFO]], E(u, 0.6, 2.2), '백그라운드');
      tx(200, 262, 'BatchSpanProcessor: 큐에 넣고 바로 돌아온다. 보내는 일은 다른 스레드가', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      mono(200, 310, '실행: 약 29us / span', { 'font-size': 22, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.8) });
      tx(200, 344, '계측 없는 빈 루프는 약 20us · 차이가 거의 없다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); return; }
    // k3: 나란히
    const B = [['simple', 1575, BAD], ['batch', 29, GOOD], ['계측 없음', 20, OFF]];
    B.forEach(([n, v, col], i) => { const y = 150 + i * 60; tx(180, y + 18, n, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end', class: 'mono' });
      hbar(200, y, 560, v, 1575, { h: 26, col, text: fmt(v) + 'us', u: E(u, 0.2 + i * 0.3, 1.0 + i * 0.3) }); });
    tx(200, 370, '약 55배 차이가 근거로 남는다', { 'font-size': 18, 'font-weight': 800, opacity: fade(u, 1.6) });
    tx(200, 400, '운영 설정은 아직 simple이라 콘솔은 그대로다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }

  // 2. 배치·비동기 exporter
  function s2(t, c) { const { k, u } = c; consoleBar(c, 'cpu');
    if (k === 0) { const N = [['TracerProvider', 120], ['BatchSpanProcessor', 360], ['OTLPSpanExporter', 610], ['otel-collector:4317', 840]];
      N.forEach(([n, x], i) => { card(x, 220, i === 3 ? 200 : 210, 54, { rx: 10, text: n, fs: 14.5, mono: true, stroke: i === 1 || i === 2 ? ACC : INK, sw: 2, s: pop(u, 0.2 + i * 0.3) });
        if (i < 3) grow(x + 106, 220, N[i + 1][1] - (i === 2 ? 102 : 106), 220, seg(u, 0.4 + i * 0.3, 0.7 + i * 0.3), MUT); });
      mono(610, 280, 'gRPC', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      tx(480, 350, 'gRPC(4317)가 HTTP보다 전송 오버헤드가 낮아 대량 전송에 유리하다', { 'text-anchor': 'middle', 'font-size': 15, opacity: fade(u, 1.8) }); return; }
    // 큐 그림 (16칸, 한 칸 = 128개)
    const QX = 190, QY = 170, CW = 34;
    const fill = k === 1 ? Math.round(lerp(0, 5, E(u, 0.3, 1.6))) : k === 2 ? Math.round(lerp(5, 16, E(u, 0.2, 1.4))) : Math.round(lerp(16, 0, E(u, 0.4, 2.2)));
    tx(QX, QY - 14, 'span 큐', { 'font-size': 15, 'font-weight': 700 });
    for (let i = 0; i < 16; i++) el('rect', { x: QX + i * (CW + 3), y: QY, width: CW, height: 40, rx: 4, fill: i < fill ? ACC : PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: i < fill ? 0.85 : 1 });
    mono(QX + 16 * (CW + 3), QY + 84, k === 2 ? 'max_queue_size = 2048' : '', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', fill: k === 2 ? BAD : INK });
    if (k === 1) { for (let i = 0; i < 3; i++) dot([[40, 190], [QX - 6, 190]], ((t * 0.8 + i / 3) % 1), ACC, 6);
      tx(40, 170, '요청', { 'font-size': 14, 'font-weight': 700 }); check(140, 220, 9);
      tx(300, 280, '넣고 즉시 반환 · 요청 경로에서 네트워크 대기가 사라진다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(300, 312, '보내는 일은 백그라운드 스레드가 맡는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.6) }); return; }
    if (k === 2) { if (u > 1.5) { cross(QX + 16 * (CW + 3) + 30, QY + 20, 13, pop(u, 1.5)); tx(QX + 16 * (CW + 3) + 52, QY + 26, '넘치면 버림', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.6) }); }
      [0, 1, 2, 3].forEach((i) => { const x = QX + i * 4 * (CW + 3); el('path', { d: `M${x},${QY + 46} v8 h${4 * (CW + 3) - 5} v-8`, fill: 'none', stroke: INFO, 'stroke-width': 2, opacity: fade(u, 0.8 + i * 0.15) }); });
      mono(QX, QY + 84, '512 × 4 = 2048', { 'font-size': 14, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(QX, 300, '앱을 멈추느니 span을 버린다 · 계측이 앱을 죽이면 안 된다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      tx(QX, 330, '실행 예(1ms exporter, 100,000개): 90,345개 전송, 나머지는 큐가 차서 버림', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) }); return; }
    // k3: 5초마다 flush, 30초 타임아웃
    const X0 = 120, X1 = 880, Y = 330, sec = (s) => X0 + (s / 30) * (X1 - X0);
    el('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: GRID, 'stroke-width': 2 });
    [0, 5, 10, 15, 20, 25, 30].forEach((s) => mono(sec(s), Y + 24, s + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    [5, 10, 15, 20, 25].forEach((s, i) => { const g = seg(u, 0.2 + i * 0.3, 0.5 + i * 0.3); if (g <= 0) return;
      el('line', { x1: sec(s), y1: Y, x2: sec(s), y2: Y - 26, stroke: ACC, 'stroke-width': 3 }); fly(sec(s), Y - 30, sec(s), 262, g, 'flush', { stay: true, mono: true }); });
    tx(X0, 236, 'schedule_delay 5s · export_timeout 30s', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 0.2) });
    tx(X0, 404, '주기를 늘리면 효율은 오르고, 데이터는 늦게 보인다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) }); }

  // 3. 샘플링으로 볼륨·비용 절감
  function s3(t, c) { const { k, u } = c; consoleBar(c, 'cost');
    if (k === 0) { ['TraceIdRatioBased', 'ParentBased'].forEach((n, i) => card(300 + i * 360, 200, 280, 56, { rx: 10, text: n, mono: true, fs: 16, stroke: ACC, sw: 2, s: pop(u, 0.2 + i * 0.4) }));
      tx(300, 260, '비율로 자른다', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.8) });
      tx(660, 260, '부모 결정을 따른다', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.1) }); return; }
    if (k <= 2) { // 10건이 provider 를 지난다
      card(300, 160, 360, 50, { rx: 10, text: 'ParentBased(root=TraceIdRatioBased(0.10))', mono: true, fs: 13.5, stroke: ACC, sw: 2, s: k === 1 ? pop(u, 0.2) : 1 });
      const plug = k === 2 ? E(u, 0.2, 0.9) : 0;
      card(780, lerp(160, 230, plug), 220, 50, { rx: 10, text: 'TracerProvider', mono: true, fs: 15, stroke: INK, sw: 2, dash: plug < 1 ? '6 4' : null });
      if (k === 2) grow(480, 160, lerp(480, 670, plug), lerp(160, 230, plug), plug, ACC);
      for (let i = 0; i < 10; i++) { const x = 140 + i * 72, kept = i === 4, gone = k === 2 && u > 1.2 && !kept;
        el('rect', { x, y: 300, width: 56, height: 30, rx: 5, fill: gone ? PANEL : kept && k === 2 ? ACC : SOFT, stroke: gone ? OFF : INK, 'stroke-width': 1.5, 'stroke-dasharray': gone ? '4 3' : null }); }
      tx(140, 370, k === 1 ? '아직 provider에 꽂지 않아 10건 모두 기록된다' : '10건 중 1건만 기록·전송된다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, k === 1 ? 0.8 : 1.4) });
      return; }
    if (k === 3) { [['ParentBased', true], ['서비스마다 따로 확률', false]].forEach(([n, ok], r) => { const y = 160 + r * 120;
        tx(40, y + 6, n, { 'font-size': 15, 'font-weight': 800, fill: ok ? GOOD : BAD, opacity: fade(u, 0.2 + r * 0.8) });
        ['A', 'B', 'C', 'D'].forEach((s, i) => { const on = ok || i % 2 === 0, x = 300 + i * 150;
          card(x, y, 110, 46, { rx: 8, text: '서비스 ' + s, fs: 14.5, stroke: on ? (ok ? GOOD : INK) : OFF, dash: on ? null : '5 4', color: on ? INK : OFF, s: pop(u, 0.3 + r * 0.8 + i * 0.12) });
          if (i < 3) grow(x + 56, y, x + 94, y, seg(u, 0.5 + r * 0.8 + i * 0.12, 0.7 + r * 0.8 + i * 0.12), on ? MUT : OFF); });
        tx(910, y + 6, ok ? '온전한 trace' : '중간이 빈 조각', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end', fill: ok ? GOOD : BAD, opacity: fade(u, 1.4 + r * 0.4) }); });
      return; }
    // k4: 버린 90% 속 에러
    for (let i = 0; i < 10; i++) { const x = 140 + i * 72, err = i === 7;
      el('rect', { x, y: 170, width: 56, height: 30, rx: 5, fill: i === 4 ? ACC : PANEL, stroke: err ? BAD : OFF, 'stroke-width': err ? 3 : 1.5, 'stroke-dasharray': i === 4 || err ? null : '4 3' }); }
    tx(140 + 7 * 72 + 28, 230, '버려진 에러', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
    grow(140 + 7 * 72 + 28, 244, 668, 304, seg(u, 0.8, 1.4), BAD);
    card(668, 334, 380, 52, { rx: 10, text: 'Collector tail 샘플링이 따로 100%', fs: 15, stroke: GOOD, sw: 2.5, color: GOOD, s: pop(u, 1.3) });
    tx(140, 334, 'head는 시작 때 결정해 결과를 못 본다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) }); }

  // 4. 카디널리티
  const SER = [2000000, 600000, 120000, 60000, 50000];
  const LAB = [['user.id', '사용자마다 새 시계열'], ['http.url', '쿼리스트링까지 붙음'], ['http.route', '/users/{id}로 정규화'], ['gc_count0', '아무도 안 보는 메트릭']];
  function s4(t, c) { const { k, u } = c; consoleBar(c, 'series');
    // 오른쪽: 단계별 시계열 막대
    const X = 560, W = 360, H = 215, Y0 = 380, bw = 56;
    tx(X, 132, '활성 시계열 (단계별)', { 'font-size': 14.5, 'font-weight': 700 });
    SER.forEach((v, i) => { if (i > k) return; const h = Math.max(3, H * v / 2e6) * (i === k ? E(u, 0.2, 1.0) : 1), x = X + i * 72;
      el('rect', { x, y: Y0 - h, width: bw, height: h, rx: 4, fill: i === k ? (i === 0 ? BAD : ACC) : OFF, opacity: 0.85 });
      mono(x + bw / 2, Y0 - h - 8, cpt(v), { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', fill: i === k ? INK : MUT, opacity: i === k ? fade(u, 0.8) : 1 }); });
    el('line', { x1: X - 6, y1: Y0, x2: X + W, y2: Y0, stroke: MUT, 'stroke-width': 1.5 });
    // 왼쪽
    if (k === 0) { tx(40, 150, '카디널리티 = 라벨 값 조합의 수', { 'font-size': 17, 'font-weight': 800 });
      tx(40, 180, '조합 하나마다 시계열 하나가 생긴다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.4) });
      for (let i = 0; i < 120; i++) { const g = seg(u, 0.5 + i * 0.012, 0.7 + i * 0.012); if (g > 0) el('rect', { x: 40 + (i % 20) * 23, y: 210 + Math.floor(i / 20) * 23, width: 19, height: 19, rx: 3, fill: BAD, opacity: 0.25 + 0.6 * g }); }
      mono(40, 370, 'processors: attributes/drop_high_card', { 'font-size': 14, fill: INFO, opacity: fade(u, 2.0) }); return; }
    if (k === 3) { tx(40, 150, '경로를 버리지 않고 모양만 남긴다', { 'font-size': 16, 'font-weight': 800 });
      ['/users/123?tab=1', '/users/456', '/users/789?x=2'].forEach((s, i) => { const y = 200 + i * 40, g = seg(u, 0.4 + i * 0.2, 1.3 + i * 0.2);
        mono(lerp(40, 330, E(g, 0, 1)), lerp(y, 240, E(g, 0, 1)), s, { 'font-size': 14.5, fill: MUT, opacity: 1 - g * 0.9 }); });
      card(420, 240, 170, 46, { rx: 8, text: '/users/{id}', mono: true, fs: 16, stroke: GOOD, sw: 2.5, color: GOOD, s: pop(u, 1.6) });
      tx(40, 350, '관측 가치는 지키고 값의 가짓수만 줄인다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) }); return; }
    tx(40, 150, '라벨', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    LAB.forEach(([n, why], i) => { const y = 186 + i * 50, done = i < k - 1 || (i === k - 1 && u > 0.8), now = i === k - 1, isRoute = i === 2;
      if (isRoute && k < 3) return;
      mono(40, y, n, { 'font-size': 16, 'font-weight': 800, fill: done ? (isRoute ? GOOD : OFF) : INK, 'text-decoration': done && !isRoute ? 'line-through' : null, opacity: now ? fade(u, 0.2) : 1 });
      tx(190, y, done ? (isRoute ? '정규화' : 'delete') : why, { 'font-size': 14, fill: done ? (isRoute ? GOOD : BAD) : MUT, 'font-weight': 700, opacity: now ? fade(u, 0.5) : 1 }); });
    if (k === 4) tx(40, 390, '유일값이 수천을 넘는 라벨은 지우거나 정규화', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.6) }); }

  // 5. 계측이 앱을 죽이지 않게
  function s5(t, c) { const { k, u } = c; consoleBar(c, null);
    if (k === 0) { const m = Math.min(1, E(u, 0.2, 1.4) * 1.1); el('rect', { x: 120, y: 140, width: 110, height: 240, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
      el('rect', { x: 124, y: 376 - 232 * m * 0.94, width: 102, height: 232 * m * 0.94, rx: 8, fill: m > 0.9 ? WARN : ACC, opacity: 0.8 });
      el('line', { x1: 108, y1: 160, x2: 244, y2: 160, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); mono(252, 165, 'limit_mib 512', { 'font-size': 15, 'font-weight': 800, fill: BAD });
      mono(252, 195, 'spike_limit_mib 128 · check 1s', { 'font-size': 14, fill: MUT });
      if (u > 1.4) { for (let i = 0; i < 3; i++) dot([[760, 260 + i * 30], [600, 260 + i * 30]], ((t * 0.7 + i / 3) % 1), ACC, 6); grow(590, 340, 760, 340, seg(u, 1.6, 2.2), BAD); }
      tx(560, 240, '들어오는 데이터', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4) });
      tx(560, 380, '거부해서 뒤로 민다 (backpressure) · OOM을 막는다', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.8) }); return; }
    if (k === 1) { card(840, 250, 140, 70, { rx: 10, text: 'tempo', fs: 16, mono: true, stroke: BAD, sw: 2.5, dash: '6 4' }); cross(900, 222, 12, pop(u, 0.2));
      const q = Math.round(lerp(0, 12, E(u, 0.3, 2.0)));
      tx(100, 180, 'sending_queue (queue_size 5000)', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
      for (let i = 0; i < 16; i++) el('rect', { x: 100 + i * 32, y: 200, width: 28, height: 36, rx: 4, fill: i < q ? WARN : PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: i < q ? 0.85 : 1 });
      [0, 1, 2, 3].forEach((i) => { grow(620, 220, 760, 190 + i * 20, 1, OFF, { dash: '4 4', plain: true }); });
      mono(690, 290, 'num_consumers 4', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT });
      tx(100, 300, '백엔드가 죽어도 큐가 버퍼가 되어 데이터를 잃지 않는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) }); return; }
    if (k === 2) { const X0 = 100, X1 = 860, Y = 260, sx = (s) => X0 + (s / 300) * (X1 - X0);
      el('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: GRID, 'stroke-width': 2 });
      [0, 60, 120, 180, 240, 300].forEach((s) => mono(sx(s), Y + 26, s + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      let s = 0, iv = 5, i = 0; while (s + iv <= 300) { s += iv; const g = seg(u, 0.2 + i * 0.12, 0.4 + i * 0.12); if (g > 0) el('circle', { cx: sx(s), cy: Y - 16, r: 6, fill: ACC, opacity: g }); iv = Math.min(iv * 1.5, 30); i++; }
      el('line', { x1: sx(300), y1: Y - 50, x2: sx(300), y2: Y + 6, stroke: BAD, 'stroke-width': 3, opacity: fade(u, 2.0) });
      tx(sx(300), Y - 60, 'max_elapsed_time 300s · 포기', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 2.0) });
      tx(X0, Y - 60, 'initial_interval 5s, 점점 넓어지는 재시도', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.2) });
      tx(X0, 360, '무한 재시도는 큐를 채우고 결국 Collector를 죽인다', { 'font-size': 15, fill: MUT, opacity: fade(u, 2.2) }); return; }
    // k3: 순서 + 이중화
    ['memory_limiter', 'batch', 'exporter'].forEach((n, i) => { const x = 130 + i * 200; card(x, 170, 170, 48, { rx: 10, text: n, mono: true, fs: 15, stroke: i === 0 ? BAD : INK, sw: i === 0 ? 3 : 2, s: pop(u, 0.2 + i * 0.25) });
      if (i < 2) grow(x + 86, 170, x + 114, 170, seg(u, 0.4 + i * 0.25, 0.6 + i * 0.25), MUT); });
    tx(45, 230, '항상 맨 앞', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.8) });
    card(720, 300, 120, 44, { rx: 22, text: 'LB', fs: 15, stroke: INK, s: pop(u, 1.2) });
    ['collector-1', 'collector-2'].forEach((n, i) => { const x = 620 + i * 200; grow(720, 322, x, 360, seg(u, 1.4, 1.7), MUT); card(x, 386, 150, 40, { rx: 8, text: n, mono: true, fs: 14, stroke: GOOD, sw: 2, s: pop(u, 1.6 + i * 0.2) }); });
    tx(40, 320, 'Collector도 2대 이상 · 단일 장애점 제거', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }

  const quiz = [
    { q: '1ms 걸리는 exporter로 쟀을 때 SimpleSpanProcessor가 span 하나에 약 1,575us를 쓴 이유는 무엇인가?',
      o: ['span 객체를 만드는 비용이 커서', '요청 스레드가 span마다 export가 끝날 때까지 기다려서', '배치 크기가 512라서'], a: 1,
      why: 'Simple은 span이 끝날 때마다 동기로 보낸다. Batch는 큐에 넣고 돌아와 약 29us로, 계측 없는 루프(약 20us)와 비슷했다.' },
    { q: 'BatchSpanProcessor의 큐가 2048개로 가득 차면 새 span은 어떻게 되나?',
      o: ['버려진다', '앱 스레드가 빈자리가 날 때까지 기다린다', '디스크에 저장된다'], a: 0,
      why: '앱을 멈추느니 span을 버린다. 1ms exporter로 10만 개를 만들었을 때도 일부가 큐가 차서 버려졌다.' },
    { q: 'head 샘플링 10%를 켠 뒤 꼭 함께 챙길 것은 무엇인가?',
      o: ['비율을 100%로 되돌릴 계획', 'BatchSpanProcessor를 Simple로 바꾸기', '에러·느린 요청을 Collector tail 샘플링에서 따로 남기기'], a: 2,
      why: 'head는 시작 때 결정해 결과를 못 본다. 버린 90% 안의 에러는 tail 정책으로 건진다.' },
    { q: '시계열이 2.0M에서 600k로 가장 크게 준 조치는 무엇인가?',
      o: ['http.route 정규화', 'user.id 라벨 삭제', 'gc_count0 메트릭 제거'], a: 1,
      why: '사용자마다 새 시계열을 만들던 user.id를 지우자 2.0M이 600k가 됐다. 그 뒤 http.url 삭제로 120k가 됐다.' },
    { q: 'Collector 파이프라인에서 memory_limiter를 어디에 두어야 하나?',
      o: ['exporter 바로 앞', 'batch 뒤', 'processors 맨 앞'], a: 2,
      why: '메모리가 한계를 넘으면 맨 앞에서 거부해야 뒤 단계가 쌓이지 않는다. processors: [memory_limiter, batch] 순서다.' },
  ];

  const summary = [
    '계측 비용은 짐작하지 말고 잰다. 1ms exporter에서 Simple은 1,575us, Batch는 29us 였다.',
    'BatchSpanProcessor는 큐가 2048개로 차면 span을 버려서라도 앱을 멈추지 않는다.',
    '샘플링은 trace 볼륨을 줄이고, 라벨 정리는 시계열을 2.0M에서 50k로 줄인다.',
    'memory_limiter를 맨 앞에 두고 sending_queue·재시도 상한·이중화로 파이프라인을 지킨다.',
  ];
  const review = [
    { q: '계측을 켠 뒤 p95가 눈에 띄게 늘었다. 설정을 보니 SimpleSpanProcessor다. 먼저 할 일은?',
      o: ['BatchSpanProcessor로 바꾸고 다시 잰다', '샘플링 비율을 100%로 올린다', 'max_queue_size를 0으로 둔다'], a: 0,
      why: 'Simple은 요청 스레드가 export를 기다린다. 측정 장면에서 Batch로 바꾸자 span 당 1,575us가 29us로 줄었다.' },
    { q: '메트릭 비용이 갑자기 늘었다. 새로 붙은 라벨 중 무엇부터 의심해야 하나?',
      o: ['http.request.method', 'deployment.environment', '쿼리스트링까지 붙은 http.url'], a: 2,
      why: '요청마다 값이 달라지는 라벨이 시계열을 폭발시킨다. 이 장에서 http.url 삭제로 600k가 120k가 됐다.' },
    { q: '백엔드가 10분 동안 죽었다 살아났는데 Collector가 OOM으로 재시작됐다. 빠졌을 가능성이 큰 설정은?',
      o: ['batch의 timeout', '맨 앞 memory_limiter와 재시도 상한', 'gRPC 대신 HTTP'], a: 1,
      why: '재시도가 끝없이 쌓이면 큐와 메모리를 채운다. memory_limiter로 거부하고 max_elapsed_time으로 재시도를 끊어야 한다.' },
  ];

  RA.page({ title: '운영 콘솔 — overhead / cost', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
