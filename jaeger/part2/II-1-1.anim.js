/* II-1-1 jaeger-agent (v1 구조) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, meters } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 도우미 ----------
  // 파드: 둥근 판 + 왼쪽 위 이름
  function pod(x, y, w, h, name, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 12, fill: o.fill || SOFT, stroke: o.stroke || GRID, 'stroke-width': 2, 'stroke-dasharray': o.dash, opacity: o.op ?? 1 });
    if (name) mono(x + 12, y + 20, name, { 'font-size': 13.5, 'font-weight': 700, fill: o.tcol || MUT, opacity: o.op ?? 1 }); }
  // 컨테이너 상자 (가운데 기준)
  function ctr(cx, cy, w, h, name, o) { o = o || {};
    return card(cx, cy, w, h, { rx: 8, text: name, fs: o.fs || 14.5, mono: true, fw: 700, stroke: o.stroke || INK, color: o.color || INK, fill: o.fill || PANEL, s: o.s, op: o.op, sw: o.sw || 2 }); }
  // 포트 구멍: 상자 가장자리의 작은 칸 + 번호
  function sock(cx, cy, port, proto, o) { o = o || {}; const col = o.col || INFO, op = o.op ?? 1;
    el('rect', { x: cx - 9, y: cy - 11, width: 18, height: 22, rx: 3, fill: o.open === false ? PANEL : col, stroke: col, 'stroke-width': 2, opacity: op });
    const mid = o.anchor === 'middle';
    if (port) mono(cx + (o.dx ?? -14), mid ? cy - 18 : cy - 2, port, { 'font-size': 14, 'font-weight': 800, fill: col, 'text-anchor': o.anchor || 'end', opacity: op });
    if (proto) tx(cx + (o.dx ?? -14), mid ? cy + 31 : cy + 16, proto, { 'font-size': 13.5, fill: MUT, 'text-anchor': o.anchor || 'end', opacity: op }); }
  // span 조각 하나
  function spanChip(cx, cy, o) { o = o || {}; el('rect', { x: cx - 13, y: cy - 8, width: 26, height: 16, rx: 4, fill: o.col || ACC, opacity: o.op ?? 1 }); }
  // collector 상자
  function collector(cx, cy, o) { o = o || {}; const g = card(cx, cy, o.w || 170, o.h || 74, { rx: 12, stroke: o.stroke || INK, sw: 2.5, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, o.sub ? -4 : 6, o.name || 'jaeger-collector', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: o.stroke || INK }, g);
    if (o.sub) tx(0, 18, o.sub, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT }, g); return g; }
  // 번호 동그라미
  function num(cx, cy, n, col, s) { const g = R.G(cx, cy, s ?? 1); el('circle', { cx: 0, cy: 0, r: 13, fill: col || BAD }, g); tx(0, 5, String(n), { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: PANEL }, g); }
  const f0 = (v) => Math.round(v).toLocaleString('en-US');

  // ---------- 1. 앱이 collector 에 직접 ----------
  const PODS = [100, 194, 288];
  function s1(t, c) { const { k, u } = c;
    zone(20, 22, 380, 316, 'namespace shop · Deployment checkout', { fill: SOFT });
    zone(640, 120, 300, 170, 'namespace obs', { fill: SOFT });
    const busy = k === 3;
    collector(790, 214, { stroke: busy ? BAD : INK, sub: '원격 · 14268' });
    PODS.forEach((y, i) => { const s = k === 0 ? pop(u, 0.25 + i * 0.3) : 1;
      const g = R.G(210, y, s); el('rect', { x: -170, y: -38, width: 340, height: 76, rx: 12, fill: PANEL, stroke: GRID, 'stroke-width': 2 }, g);
      mono(-158, -18, `pod ${i + 1}`, { 'font-size': 13.5, fill: MUT, 'font-weight': 700 }, g);
      card(-80, 10, 120, 36, { rx: 8, text: 'checkout', fs: 14.5, mono: true, p: g });
      // env 자리
      if (k === 0) tx(30, 16, '추적 설정 없음', { 'font-size': 13.5, fill: OFF, opacity: fade(u, 0.9 + i * 0.2) }, g);
      if (k >= 1) { const a = k === 1 ? E(u, 0.3 + i * 0.25, 0.9 + i * 0.25) : 1;
        el('rect', { x: 0, y: -8, width: 150 * a, height: 34, rx: 6, fill: k >= 2 ? ACCBG : PANEL, stroke: k >= 2 ? ACC : MUT, 'stroke-width': 1.8, 'stroke-dasharray': k >= 2 ? null : '4 4' }, g);
        mono(10, 14, k >= 2 ? 'JAEGER_ENDPOINT' : 'env:', { 'font-size': 13.5, 'font-weight': 700, fill: k >= 2 ? ACC : MUT, opacity: k === 2 ? fade(u, 0.2 + i * 0.2) : k === 1 ? fade(u, 0.8 + i * 0.25) : 1 }, g); }
    });
    if (k >= 2) { const a = k === 2 ? 1 : 1;
      PODS.forEach((y, i) => { const g = k === 2 ? E(u, 0.8 + i * 0.2, 1.6 + i * 0.2) : 1;
        el('line', { x1: 382, y1: y, x2: lerp(382, 704, g), y2: lerp(y, 214, g), stroke: busy ? BAD : ACC, 'stroke-width': 2.2, opacity: a });
        if (k === 2 || k === 3) { const ph = ((t * 0.55 + i * 0.33) % 1); dot([[382, y], [704, 214], [382, y]], ph, busy ? BAD : ACC, 5); } });
      mono(600, 60, 'http://jaeger-collector.obs.svc:14268/api/traces', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: k === 2 ? fade(u, 1.4) : 1 });
      sub(600, 84, '요청마다 원격 왕복', k === 2 ? fade(u, 1.9) : 1); }
    if (k === 3) {
      // ① collector 지연 → 앱 응답 지연
      R.clock(890, 158, 16, E(u, 0.3, 1.6), BAD);
      const L = [['collector 지연이 앱 응답으로', 0.3], ['배치·재시도를 앱이 직접', 0.9], ['주소 바뀌면 파드 전부 재배포', 1.5]];
      L.forEach(([s, a], i) => { const cx = 170 + i * 310, sc = pop(u, a);
        card(cx, 382, 290, 44, { rx: 10, stroke: BAD, sw: 2, fill: BADBG, s: sc }); num(cx - 128, 382, i + 1, BAD, sc);
        tx(cx - 106, 388, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, a + 0.1) }); });
      PODS.forEach((y, i) => { pill(296, y - 22, '배치·재시도', WARN, pop(u, 1.0 + i * 0.1), { fs: 13.5 }); });
    } else if (k < 3) sub(210, 372, k === 0 ? '여러 파드가 같은 앱을 돌린다' : k === 1 ? 'env 블록 = 추적 목적지를 줄 자리' : '앱 코드가 원격 collector 주소를 직접 안다', fade(u, 0.6), { 'font-size': 14.5, fill: INK }); }

  // ---------- 2. jaeger-agent 등장 ----------
  function s2(t, c) { const { k, u } = c;
    zone(30, 60, 560, 250, '같은 호스트(또는 같은 파드)', { fill: SOFT });
    collector(820, 185, { sub: 'gRPC 14250' });
    ctr(150, 185, 160, 64, 'checkout');
    const ag = k === 0 ? pop(u, 0.9) : 1;
    card(440, 185, 170, 74, { rx: 12, stroke: ACC, sw: 2.5, fill: ACCBG, s: ag });
    tx(440, 191, 'jaeger-agent', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: ag });
    if (k === 0) { // 옛 원격 선은 끊기고, 짧은 로컬 선이 자란다
      const g = 1 - E(u, 0.2, 1.0); el('line', { x1: 230, y1: 150, x2: 735, y2: 160, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 6', opacity: 0.2 + 0.8 * g });
      cross(480, 154, 11, pop(u, 0.5));
      grow(230, 185, 352, 185, E(u, 1.2, 1.9), ACC);
      pill(150, 110, 'JAEGER_AGENT_HOST=localhost', ACC, pop(u, 1.4), { mono: true, fs: 13.5 });
      sub(290, 214, 'localhost', fade(u, 1.8), { fill: ACC, 'font-weight': 700 }); }
    if (k >= 1) { grow(230, 185, 346, 185, 1, ACC, { plain: true });
      sock(355, 185, '6831', 'UDP', { col: ACC, dx: 0, anchor: 'middle', op: k === 1 ? pop(u, 0.2) : 1 });
      if (k === 1) mono(355, 134, 'compact thrift', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.5) });
      for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i / 4) % 1; spanChip(lerp(236, 340, ph), 185, { op: ph < 0.9 ? 1 : 0 }); } }
    if (k === 1) { // 앱 스레드: 직결(왕복 대기) vs UDP(던지고 끝)
      const y0 = 338, x0 = 120, w = 420, a = E(u, 0.6, 2.4);
      tx(40, y0 + 5, '직결', { 'font-size': 14, 'font-weight': 700, fill: MUT }); tx(40, y0 + 39, 'UDP', { 'font-size': 14, 'font-weight': 700, fill: ACC });
      [[0, 0.22, INK], [0.22, 0.5, WARN], [0.5, 0.72, INK], [0.72, 1, WARN]].forEach(([p, q, col]) => { const s0 = Math.min(a, p), s1v = Math.min(a, q); if (s1v > s0) el('rect', { x: x0 + w * s0, y: y0 - 9, width: w * (s1v - s0), height: 18, rx: 3, fill: col, opacity: col === WARN ? 0.75 : 0.85 }); });
      el('rect', { x: x0, y: y0 + 25, width: w * a, height: 18, rx: 3, fill: ACC, opacity: 0.85 });
      if (a > 0.3) tx(x0 + w * 0.36, y0 - 16, '응답 기다림', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'middle', 'font-weight': 700 });
      tx(x0 + w + 16, y0 + 39, '기다림 없음', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 2) { // agent 가 모아서 배치로 보낸다
      const n = Math.min(6, Math.floor(E(u, 0.1, 1.2) * 6.99));
      for (let i = 0; i < 6; i++) el('rect', { x: 386 + i * 18, y: 232, width: 14, height: 22, rx: 3, fill: i < n ? ACC : PANEL, stroke: ACC, 'stroke-width': 1.4 });
      sub(440, 276, '메모리에 모아 배치', 1, { fill: ACC, 'font-weight': 700 });
      grow(526, 185, 733, 185, E(u, 0.9, 1.5), INK);
      fly(540, 160, 720, 160, seg(u, 1.4, 2.4), 'batch × 6', { fill: INK, mono: true });
      card(630, 250, 160, 34, { rx: 17, stroke: WARN, sw: 1.8, text: '실패하면 재시도', fs: 13.5, color: WARN, s: pop(u, 2.0) });
      tx(310, 366, '앱은 localhost만 안다. collector 위치·배치·재시도는 agent 몫', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 0) sub(480, 360, '목적지가 원격 주소에서 localhost로 바뀐다', fade(u, 2.0), { 'font-size': 14.5, fill: INK });
    banner(820, 62, 'v1 구조', 1); }

  // ---------- 3. DaemonSet 과 사이드카 ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 4) { // 두 배치 방식 비교: 파드 3개 예시
      [[40, 'DaemonSet · 노드당 agent 1', false], [500, '사이드카 · 파드당 agent 1', true]].forEach(([x0, name, sc], j) => { const op = fade(u, 0.2 + j * 0.5);
        zone(x0, 34, 420, 270, 'node', { fill: SOFT, op }); tx(x0 + 210, 30, name, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, opacity: op });
        for (let i = 0; i < 3; i++) { const y = 92 + i * 66, s = pop(u, 0.3 + j * 0.5 + i * 0.15);
          pod(x0 + 20, y - 26, sc ? 380 : 230, 54, null, { s, op: s > 0.05 ? 1 : 0 });
          ctr(x0 + 90, y + 1, 120, 34, 'checkout', { fs: 13.5, op: s > 0.05 ? 1 : 0 });
          if (sc) ctr(x0 + 300, y + 1, 140, 34, 'jaeger-agent', { fs: 13.5, stroke: ACC, color: ACC, fill: ACCBG, op: s > 0.05 ? 1 : 0 }); }
        if (!sc) { const s = pop(u, 0.9); card(x0 + 340, 158, 120, 180, { rx: 12, stroke: ACC, sw: 2.5, fill: ACCBG, s }); tx(x0 + 340, 152, 'jaeger', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: s }); tx(x0 + 340, 172, '-agent', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: s }); }
        const mem = sc ? 384 : 128, bw = 250 * mem / 384 * E(u, 1.3, 2.2);
        el('rect', { x: x0 + 20, y: 330, width: 250, height: 20, rx: 4, fill: SOFT }); el('rect', { x: x0 + 20, y: 330, width: Math.max(2, bw), height: 20, rx: 4, fill: sc ? WARN : ACC });
        mono(x0 + 280, 346, sc ? '128Mi × 3 = 384Mi' : '128Mi', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.8) });
        tx(x0 + 20, 374, 'agent 메모리 한도 합 (파드 3개 예시)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.6) }); });
      return; }
    const W = k === 0 ? 300 : lerp(300, 560, k === 1 ? E(u, 0.2, 1.0) : 1), x0 = 480 - W / 2 - (k >= 2 ? 120 : 0);
    pod(x0, 90, W, 200, 'pod checkout', { stroke: INK });
    ctr(x0 + 150, 200, 170, 64, 'checkout');
    if (k === 0) { tx(x0 + W / 2, 330, '출발점: 앱 컨테이너 1개, agent는 아직 없다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.5) }); return; }
    const ax = x0 + 420, aIn = k === 1 ? E(u, 0.3, 1.1) : 1;
    ctr(lerp(ax + 140, ax, aIn), 200, 180, 64, 'jaeger-agent', { stroke: ACC, color: ACC, fill: ACCBG });
    if (k === 1) { const a = E(u, 1.2, 2.0);
      el('path', { d: `M${x0 + 236},176 Q${x0 + 283},${176 - 60 * a} ${x0 + 330},176`, fill: 'none', stroke: ACC, 'stroke-width': 2.4, opacity: a });
      tx(x0 + 283, 112, 'localhost', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.6) });
      tx(x0 + W / 2, 330, '같은 파드라 네트워크 네임스페이스를 함께 쓴다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) }); return; }
    collector(850, 200, { sub: '14250 gRPC', w: 150 });
    if (k === 2) { grow(ax + 92, 200, 773, 200, E(u, 0.4, 1.2), ACC);
      mono(480, 350, '--reporter.grpc.host-port=jaeger-collector.obs:14250', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 0.9) });
      tx(480, 384, 'collector 주소는 agent 인자 한 줄에만 있다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      check(x0 + 150, 146, 10, pop(u, 1.8)); tx(x0 + 170, 151, '앱은 그대로', { 'font-size': 13.5, fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.9) }); return; }
    grow(ax + 92, 200, 773, 200, 1, MUT, { plain: true });
    // k === 3: 포트 3개
    const P = [['6831', 'UDP', ACC], ['6832', 'UDP', ACC], ['5778', 'TCP · HTTP', INFO]];
    P.forEach(([p, pr, col], i) => { const y = 316 + i * 30, s = fade(u, 0.3 + i * 0.35);
      el('line', { x1: ax, y1: 232, x2: ax, y2: 300, stroke: GRID, 'stroke-width': 2, opacity: s });
      el('rect', { x: ax - 70, y: y - 12, width: 18, height: 22, rx: 3, fill: col, opacity: s });
      mono(ax - 44, y + 5, `containerPort: ${p}`, { 'font-size': 13.5, 'font-weight': 700, fill: col, opacity: s });
      mono(ax + 126, y + 5, pr, { 'font-size': 13.5, fill: MUT, opacity: s }); });
    tx(x0 + 20, 330, 'protocol을 안 적으면', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.6) });
    tx(x0 + 20, 352, 'TCP로 열려 UDP span을', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.8) });
    tx(x0 + 20, 374, '못 받는다', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.0) });
    tx(ax + 14, 268, '5778 = 샘플링 설정', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.4) }); }

  // ---------- 4. UDP 유실 ----------
  // 들어옴 → 커널 소켓 버퍼 → agent 큐(칸 하나 = 100개) → 워커 → collector
  function s4(t, c) { const { k, u } = c, b = c.beat, p = c.prev || b;
    const q = tween(p.qsize, b.qsize, u), wk = tween(p.workers, b.workers, u), dr = tween(p.dropped, b.dropped, u);
    const kOK = b.kernel === 'ok', kerW = kOK ? lerp(p.kernel === 'ok' ? 110 : 70, 110, E(u, 0.2, 1.0)) : 70;
    tx(30, 40, '예시 부하: 0.5초 동안 초당 3만 패킷 · 워커 하나가 초당 1천 패킷', { 'font-size': 13.5, fill: MUT, 'font-weight': 600 });
    // 들어오는 패킷
    for (let i = 0; i < 6; i++) { const ph = (t * 1.1 + i / 6) % 1; spanChip(lerp(40, 150, ph), 150, { op: 1 }); }
    sock(170, 150, '6831', 'UDP', { col: ACC, dx: 0, anchor: 'middle' });
    // 커널 버퍼 (양동이)
    const kx = 230, ky = 104, kh = 92;
    el('path', { d: `M${kx},${ky} V${ky + kh} H${kx + kerW} V${ky}`, fill: 'none', stroke: kOK ? GOOD : (k === 1 ? BAD : INK), 'stroke-width': 3 });
    el('rect', { x: kx + 3, y: ky + 12, width: kerW - 6, height: kh - 14, fill: ACC, opacity: 0.35 });
    tx(kx + kerW / 2, ky + kh + 22, '커널 수신 버퍼', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
    mono(kx + kerW / 2, ky + kh + 42, kOK ? 'rmem 8MiB' : 'rmem 기본값', { 'text-anchor': 'middle', 'font-size': 13.5, fill: kOK ? GOOD : MUT, 'font-weight': 700 });
    if (!kOK) { for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; spanChip(kx + 20 + i * 14, ky - 4 + ph * 90, { col: BAD, op: 1 - ph }); }
      if (k === 1) { pill(kx + 40, 64, 'RcvbufErrors ↑', BAD, pop(u, 0.4), { mono: true, fs: 13.5 }); } }
    else if (k === 2) check(kx + kerW / 2, 72, 12, pop(u, 1.0));
    // agent 큐: 칸 하나 = 100 패킷
    const qx = 370, cells = Math.round(q / 100), cw = cells > 10 ? 12 : 22;
    tx(qx, 92, 'agent 수신 큐', { 'font-size': 14, 'font-weight': 700 }); mono(qx + 120, 92, `server-queue-size ${f0(q)}`, { 'font-size': 13.5, fill: MUT });
    for (let i = 0; i < cells; i++) el('rect', { x: qx + i * (cw + 2), y: 132, width: cw, height: 36, rx: 3, fill: BAD, opacity: 0.75 });
    sub(qx + 120, 196, '가득 참 · 새 패킷은 버린다', 1, { fill: BAD, 'font-weight': 700 });
    for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; spanChip(qx + 60 + i * 60, 210 + ph * 40, { col: BAD, op: 1 - ph }); }
    // 워커
    const nW = Math.round(wk); tx(680, 92, `workers ${nW}`, { 'font-size': 14, 'font-weight': 700, class: 'mono' });
    for (let i = 0; i < nW; i++) el('circle', { cx: 690 + (i % 5) * 22, cy: 124 + Math.floor(i / 5) * 22, r: 8, fill: ACC, opacity: k === 3 && i >= 10 ? pop(u, 0.4 + (i - 10) * 0.05) : 1 });
    grow(810, 150, 900, 150, 1, MUT); tx(900, 134, 'collector', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, 'text-anchor': 'end' });
    // 계기판
    meters(40, 276, 600, [
      { name: 'packets_dropped (예시)', val: f0(dr), hot: dr > 0 },
      { name: '커널 버퍼 넘침', val: kOK ? '없음' : '있음', hot: !kOK, good: kOK },
      { name: '처리량 (예시)', val: f0(wk * 1000) + '/s' },
    ], { h: 70 });
    if (k === 3) { const rows = [['기본 1000 · 10', 9000], ['큐 2000 · 10', 8000], ['큐 2000 · 20', 3000]];
      rows.forEach(([n, v], i) => { const y = 284 + i * 26; mono(668, y + 13, n, { 'font-size': 13.5, fill: i === 2 ? ACC : MUT, 'font-weight': 700 });
        el('rect', { x: 790, y, width: 100 * v / 9000 * E(u, 0.6 + i * 0.3, 1.4 + i * 0.3), height: 16, rx: 3, fill: i === 2 ? ACC : OFF });
        mono(790 + 100 * v / 9000 + 6, y + 13, f0(v), { 'font-size': 13.5, 'font-weight': 700, opacity: fade(u, 1.2 + i * 0.3) }); }); }
    if (k === 4) banner(780, 312, '3,000이 남았다 → 용량 다시 잡기', pop(u, 0.5));
    if (k === 0) tx(800, 310, '0이 아니면 이미 흘리는 중', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) });
    if (k === 1) tx(800, 310, '커널에서 먼저 넘친다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) });
    if (k === 2) tx(800, 310, '큐에서 버리는 몫은 그대로', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.4) }); }

  // ---------- 5. OTLP 직결과 v2 ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 4) { // 버전 흐름
      el('line', { x1: 80, y1: 170, x2: lerp(80, 880, E(u, 0.2, 1.4)), y2: 170, stroke: INK, 'stroke-width': 3 });
      const M = [[180, 'jaeger-agent 1.62', '마지막 agent 판', BAD, 0.4], [480, '2025-12-31', 'v1 지원 종료', BAD, 0.9], [780, 'Jaeger v2', 'OTel Collector 기반', ACC, 1.4]];
      M.forEach(([x, a, b, col, at]) => { const s = pop(u, at); el('circle', { cx: x, cy: 170, r: 10 * s, fill: col });
        mono(x, 132, a, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: col, opacity: fade(u, at) });
        tx(x, 204, b, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, 'font-weight': 600, opacity: fade(u, at + 0.1) }); });
      const s = pop(u, 1.8); card(640, 312, 520, 92, { rx: 12, stroke: ACC, sw: 2.5, fill: ACCBG, s });
      mono(400, 300, 'jaeger', { 'font-size': 18, 'font-weight': 800, fill: ACC, opacity: s });
      tx(470, 300, '바이너리 하나', { 'font-size': 15, 'font-weight': 700, opacity: s });
      ['collector', 'query', 'all-in-one'].forEach((r, i) => pill(450 + i * 130, 336, r, ACC, pop(u, 2.0 + i * 0.15), { mono: true, fs: 13.5 }));
      tx(200, 312, 'agent 자리는', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.2) });
      tx(200, 334, 'OTel Collector가', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.3) });
      return; }
    pod(40, 80, 360, 220, 'pod checkout · image 2.0.0', { stroke: INK });
    card(150, 190, 170, 120, { rx: 10, stroke: INK, sw: 2 }); mono(150, 152, 'checkout', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle' });
    const sdk = k === 0 ? pop(u, 0.3) : 1; card(150, 205, 140, 62, { rx: 8, stroke: ACC, sw: 2, fill: ACCBG, s: sdk });
    tx(150, 200, 'OTel SDK', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: sdk }); tx(150, 222, '배치 · 재시도', { 'text-anchor': 'middle', 'font-size': 13.5, fill: ACC, opacity: sdk });
    if (k === 0) { const d = E(u, 0.9, 2.0); ctr(320, 190 + d * 60, 130, 50, 'agent', { stroke: BAD, color: BAD, op: 1 - d * 0.75 }); cross(320, 190 + d * 60, 16, pop(u, 0.8));
      tx(220, 340, 'jaeger-agent 컨테이너가 빠진다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    collector(820, 190, { sub: 'OTLP 수신', w: 170 });
    sock(735, 190, null, null, { col: ACC }); mono(722, 166, '4317 gRPC', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'end' });
    const otel = k === 3;
    if (k >= 1) { const g = k === 1 ? E(u, 0.3, 1.1) : 1;
      if (!otel) { grow(220, 190, lerp(220, 724, g), 190, 1, ACC, { plain: g < 0.98 }); for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; if (g > 0.98) spanChip(lerp(240, 700, ph), 190); } }
      if (k === 1) mono(460, 370, 'OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger-collector.obs:4317', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.0) }); }
    if (k === 2) { const O = ['otlp', 'zipkin', 'console', 'none'];
      tx(470, 324, 'OTEL_TRACES_EXPORTER', { 'font-size': 14, 'font-weight': 700, class: 'mono', 'text-anchor': 'middle', opacity: fade(u, 0.2) });
      O.forEach((s, i) => pill(320 + i * 100, 362, s, i === 0 ? ACC : OFF, pop(u, 0.4 + i * 0.15), { mono: true, fs: 13.5, fill: i === 0 ? ACCBG : null }));
      check(268, 362, 9, pop(u, 1.3)); }
    if (otel) { const s = pop(u, 0.3); zone(440, 100, 190, 180, 'node', { fill: SOFT, op: s });
      card(535, 190, 150, 70, { rx: 10, stroke: INFO, sw: 2.5, fill: INFOBG, s }); tx(535, 186, 'OTel', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: INFO, opacity: s }); tx(535, 206, 'Collector', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: INFO, opacity: s });
      grow(220, 190, 456, 190, E(u, 0.6, 1.1), ACC); grow(612, 190, 724, 190, E(u, 1.1, 1.6), ACC);
      for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i / 2) % 1; dot([[230, 190], [455, 190]], ph, ACC, 6); dot([[612, 190], [720, 190]], ph, ACC, 6); }
      tx(480, 350, '노드 로컬 수집이 필요하면 옛 agent 자리를 OTel Collector가 맡는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); } }

  // ---------- 문제 ----------
  const quiz = [
    { q: '앱이 원격 collector 주소를 직접 물고 span을 보낼 때 생기는 문제가 아닌 것은 무엇인가?',
      o: ['collector가 느려지면 앱 응답도 느려진다', 'collector 주소가 바뀌면 모든 앱을 다시 배포해야 한다', 'span이 UDP로 가서 조용히 사라진다'], a: 2,
      why: '직결 그림의 전송은 14268 HTTP 왕복이다. UDP로 흘리는 문제는 agent를 쓸 때 생기는 다른 이야기다.' },
    { q: 'jaeger-agent를 쓰면 앱이 알아야 하는 목적지는 무엇인가?',
      o: ['localhost:6831 (UDP)', 'jaeger-collector.obs:14250 (gRPC)', 'jaeger-query:16686 (HTTP)'], a: 0,
      why: '앱은 같은 호스트의 agent에 UDP 6831로 던지기만 한다. collector 주소와 배치·재시도는 agent가 맡는다.' },
    { q: '사이드카 agent의 6831 포트에 protocol을 적지 않으면 어떻게 되는가?',
      o: ['UDP로 알아서 열린다', 'TCP로 열려 UDP span을 받지 못한다', '5778로 대신 받는다'], a: 1,
      why: 'Kubernetes containerPort의 기본 protocol은 TCP다. 6831·6832에는 protocol: UDP를 꼭 적는다.' },
    { q: '예시 부하에서 드롭을 9,000에서 3,000으로 크게 줄인 것은 무엇인가?',
      o: ['server-queue-size를 1000에서 2000으로', 'workers를 10에서 20으로 함께 늘린 것', 'rmem을 8MiB로 올린 것'], a: 1,
      why: '큐만 늘리면 9,000이 8,000으로 조금 준다. 넘치는 속도 자체를 줄이려면 소비하는 워커를 늘려야 3,000까지 내려간다.' },
    { q: '지금 Jaeger로 새로 구축할 때 앱에서 span을 보내는 길로 맞는 것은 무엇인가?',
      o: ['jaeger-agent 1.62를 DaemonSet으로 띄운다', 'OTel SDK가 OTLP 4317로 collector에 보낸다', 'Jaeger 클라이언트가 6832 UDP로 보낸다'], a: 1,
      why: 'jaeger-agent는 1.62가 마지막이고 v1은 2025-12-31에 지원이 끝났다. v2는 OTLP를 받는 OTel Collector 기반 바이너리다.' },
  ];

  const summary = [
    '앱이 collector에 직접 보내면 collector 지연과 주소 변경이 앱으로 번진다.',
    'v1의 jaeger-agent는 localhost UDP 6831로 span을 받아 배치로 collector에 넘겼다.',
    'UDP는 앱을 막지 않지만 커널 버퍼나 agent 큐가 차면 패킷을 말없이 버린다.',
    'agent는 1.62가 마지막이고, 지금은 OTel SDK가 OTLP로 v2 collector에 보낸다.',
  ];
  const review = [
    { q: 'v1 agent를 쓰는 서비스에서 trace가 가끔 비어 보인다. 먼저 볼 것은 무엇인가?',
      o: ['agent 14271의 packets_dropped와 RcvbufErrors', 'jaeger-query의 limit 값', '앱 컨테이너의 메모리 한도'], a: 0,
      why: 'UDP는 실패를 알려 주지 않는다. 커널 버퍼 넘침과 agent 큐 드롭 카운터가 비어 보이는 trace의 가장 흔한 원인을 바로 보여 준다.' },
    { q: '노드마다 파드가 30개인 클러스터에서 agent를 붙인다. 메모리를 아끼려면 어느 쪽인가?',
      o: ['파드마다 사이드카 agent', '노드마다 DaemonSet agent', '둘 다 메모리는 같다'], a: 1,
      why: '사이드카는 파드 수만큼 128Mi가 곱해진다. DaemonSet은 노드에 한 벌이라 나눠 쓴다.' },
    { q: 'v1 agent를 걷어 내고 v2로 옮길 때 노드 로컬 수집은 어떻게 하는가?',
      o: ['jaeger-agent 2.x를 받아 띄운다', 'OTel Collector를 DaemonSet으로 띄운다', '앱에서 6831 UDP로 query에 보낸다'], a: 1,
      why: 'jaeger-agent는 v2로 이어지지 않는다. 옛 agent 자리는 OTel Collector가 맡고, 앱은 OTLP로 보낸다.' },
  ];

  R.page({ title: 'jaeger-agent 수집 경로', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
