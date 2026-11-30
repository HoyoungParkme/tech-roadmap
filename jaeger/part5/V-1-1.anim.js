/* V-1-1 HA / Sharding — 고가용성·분산 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, G, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, cross, check, axes, line, hbar } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // Jaeger 부품 상자: 이름(굵게) + 아래 한 줄(mono)
  function comp(cx, cy, w, h, name, o) { o = o || {}; const col = o.dead ? BAD : (o.stroke || ACC), g = G(cx, cy, o.s, o.op);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: o.dead ? BADBG : (o.fill || PANEL), stroke: col, 'stroke-width': o.sw || 2.4, 'stroke-dasharray': o.dash }, g);
    tx(0, o.sub ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.dead ? BAD : (o.color || INK) }, g);
    if (o.sub) tx(0, 16, o.sub, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: 'mono' }, g); return g; }
  const flow = (route, t, n, col, r, sp) => { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.6) + i / n) % 1), col, r || 5); };
  const typed = (x, y, s, frac, a) => { const n = Math.round(s.length * clamp(frac)); if (n > 0) mono(x, y, s.slice(0, n), a); };

  // ── 1. 단일 collector
  const AG = [0, 1, 2, 3, 4, 5].map((i) => 80 + i * 40), CO = [440, 180], ES = [830, 180];
  function agents(op) { AG.forEach((y) => pill(88, y, 'agent', MUT, 1, { mono: true, fs: 13.5, op })); }
  function s1(t, c) { const { k, u } = c;
    agents(1);
    const restarting = k === 1 && u > 0.6 && u < 2.3;
    AG.forEach((y) => el('line', { x1: 124, y1: y, x2: CO[0] - 102, y2: CO[1], stroke: GRID, 'stroke-width': 1.8 }));
    comp(CO[0], CO[1], 200, 110, restarting ? '재시작 중…' : 'collector', { s: k === 0 ? pop(u, 0.2) : 1, dash: restarting ? '6 5' : null, stroke: restarting ? BAD : (k >= 2 ? WARN : ACC), color: restarting ? BAD : INK, sub: restarting ? null : 'replicas: 1' });
    // 들어오는 span
    if (!restarting) AG.forEach((y, i) => flow([[124, y], [CO[0] - 100, CO[1]]], t + i * 0.13, k >= 2 ? 3 : 2, ACC, 4.5, 0.55));
    if (k === 0) { pill(CO[0], CO[1] - 86, '여분 없음 = SPOF', BAD, pop(u, 1.0), { fs: 14 });
      sub(CO[0], CO[1] + 82, '모든 agent가 이 한 대만 본다', fade(u, 1.5), { 'font-weight': 700, fill: INK }); }
    // 재시작: 갈 곳 없는 span 이 쌓인다
    if (k === 1) { const n = Math.floor(clamp((u - 0.7) / 1.5) * 12);
      for (let i = 0; i < n; i++) cross(CO[0] - 210 + (i % 4) * 16, CO[1] - 34 + Math.floor(i / 4) * 20, 5, 1);
      pill(CO[0], CO[1] - 86, 'image: jaeger-collector:1.57', INK, pop(u, 0.2), { mono: true, fs: 13.5 });
      sub(CO[0] - 186, CO[1] + 48, '받을 곳이 없다', fade(u, 1.2), { fill: BAD, 'font-weight': 700 }); }
    // 자원 상한: 큐가 찬다
    if (k >= 2) { const fill = k === 2 ? lerp(3, 9.6, E(u, 0.3, 2.2)) : 10, q0 = CO[0] - 90, qy = CO[1] + 84;
      tx(q0, qy - 6, 'queue (queue-size 기본 2000)', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
      for (let i = 0; i < 10; i++) el('rect', { x: q0 + i * 18, y: qy, width: 15, height: 18, rx: 3, fill: i < fill ? (i >= 8 ? BAD : WARN) : PANEL, stroke: GRID, 'stroke-width': 1.2 });
      if (k === 2) { pill(CO[0], CO[1] - 86, 'cpu "1" · memory 512Mi', WARN, pop(u, 0.2), { mono: true, fs: 13.5 });
        sub(CO[0] + 140, CO[1] + 84, 'OOM 위험', fade(u, 2.0), { fill: BAD, 'font-weight': 700 }); } }
    // storage 직결 + 역류
    if (k >= 3) { const g = k === 3 ? E(u, 0.2, 0.9) : 1;
      grow(CO[0] + 102, CO[1], ES[0] - 50, ES[1], g, MUT, {});
      dbIcon(ES[0], ES[1], 'elasticsearch', { s: k === 3 ? pop(u, 0.5) : 1, stroke: k === 3 && u > 1.2 ? WARN : INK });
      if (k === 3) { sub(ES[0], ES[1] + 90, '느려지면', fade(u, 1.2), { fill: WARN, 'font-weight': 700 });
        flow([[ES[0] - 50, ES[1] + 22], [CO[0] + 100, CO[1] + 22]], t, u > 1.4 ? 3 : 0, BAD, 4.5, 0.7);
        sub((CO[0] + ES[0]) / 2, CO[1] + 50, '역류 (완충 없음)', fade(u, 1.6), { fill: BAD, 'font-weight': 700 }); } }
    // 실패 징후 두 지표
    if (k === 4) { const a1 = axes(170, 300, 260, 80, { x: [0, 10], y: [0, 2400], yt: [2000] }), a2 = axes(600, 300, 260, 80, { x: [0, 10], y: [0, 10] }), g = E(u, 0.2, 2.2);
      el('line', { x1: a1.X(0), y1: a1.Y(2000), x2: a1.X(10), y2: a1.Y(2000), stroke: BAD, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' });
      line(a1, [[0, 300], [3, 900], [5, 1700], [6, 1980], [10, 2000]], g, WARN);
      line(a2, [[0, 0], [5, 0], [6, 0.6], [8, 4], [10, 8.5]], g, BAD);
      tx(170, 292, 'queue_length → 상한', { 'font-size': 14, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.2) });
      tx(600, 292, 'spans_dropped_total ↑', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.6) }); }
    if (k <= 1) dbIcon(ES[0], ES[1], 'elasticsearch', { op: 0.35 }); }

  // ── 2. 수평 확장
  const LB = [290, 190], CR = [110, 190, 270].map((y) => [560, y]), ES2 = [850, 190];
  function s2(t, c) { const { k, u } = c;
    // agent 묶음
    [0, 1, 2, 3].forEach((i) => pill(80, 130 + i * 40, 'agent', MUT, 1, { mono: true, fs: 13.5 }));
    const lbOn = k >= 2, lbS = k === 2 ? pop(u, 0.2) : 1;
    // collector 3대: k0 에서 하나가 셋으로 갈라진다
    const split = k === 0 ? E(u, 0.3, 1.3) : 1;
    CR.forEach(([x, y], i) => { if (k === 0 && i !== 1 && split < 0.6) return; const yy = lerp(190, y, split), rolling = k === 1 && u > 0.3 + i * 0.8 && u < 0.95 + i * 0.8;
      comp(x, yy, 170, 56, 'collector-' + i, { dash: rolling ? '5 4' : null, stroke: rolling ? WARN : ACC, sub: rolling ? '교체 중' : null, fs: 14.5 });
      if (k !== 1 || !rolling) { const load = k === 0 ? lerp(1, 1 / 3, split) : 1 / 3; hbar(x + 98, yy - 7, 60, load, 1, { h: 14, text: k === 0 && split < 0.5 ? '' : '1/3', col: ACC }); }
      el('line', { x1: x + 86, y1: yy, x2: ES2[0] - 46, y2: ES2[1], stroke: GRID, 'stroke-width': 1.6 }); });
    dbIcon(ES2[0], ES2[1], 'elasticsearch', {});
    if (k === 0) { pill(560, 46, 'replicas: 1 → 3', ACC, pop(u, 1.0), { mono: true }); sub(560, 340, '무상태라 복제만 하면 된다', fade(u, 1.6), { 'font-weight': 700, fill: INK }); }
    if (k === 1) { pill(560, 46, 'strategy: RollingUpdate', ACC, pop(u, 0.1), { mono: true }); sub(560, 340, '한 대씩 바꾸는 동안 나머지 둘이 받는다', fade(u, 0.6), { 'font-weight': 700, fill: INK }); }
    // agent → (LB) → replica
    if (!lbOn) [0, 1, 2, 3].forEach((i) => flow([[116, 130 + i * 40], [CR[i % 3][0] - 86, CR[i % 3][1]]], t + i * 0.2, 2, ACC, 4.5, 0.5));
    if (lbOn) { [0, 1, 2, 3].forEach((i) => { el('line', { x1: 116, y1: 130 + i * 40, x2: LB[0] - 62, y2: LB[1], stroke: GRID, 'stroke-width': 1.6 }); flow([[116, 130 + i * 40], [LB[0] - 62, LB[1]]], t + i * 0.2, 2, ACC, 4.5, 0.5); });
      card(LB[0], LB[1], 124, 64, { rx: 10, stroke: INFO, sw: 2.5, fill: INFOBG, text: 'Service\njaeger-collector', fs: 13.5, s: lbS });
      if (k >= 3) CR.forEach(([x, y], i) => { grow(LB[0] + 62, LB[1], x - 86, y, k === 3 ? E(u, 0.2 + i * 0.2, 0.7 + i * 0.2) : 1, INFO, { plain: true }); flow([[LB[0] + 62, LB[1]], [x - 86, y]], t + i / 3, 2, INFO, 4.5, 0.6); });
      if (k === 2) sub(LB[0], LB[1] + 56, 'agent는 이 이름 하나만 안다', fade(u, 0.8), { 'font-weight': 700, fill: INK });
      if (k === 3) { pill(LB[0], LB[1] - 56, 'port 14250 (gRPC)', INFO, pop(u, 0.3), { mono: true, fs: 13.5 });
        sub(LB[0] + 10, 340, 'gRPC는 연결을 오래 쥔다 → round_robin · L7 LB', fade(u, 1.4), { fill: WARN, 'font-weight': 700 }); } }
    // HPA 칸: 최소 3 ~ 최대 12
    if (k >= 4) { const y0 = 360, x0 = 150, filled = k === 4 ? lerp(3, 12, E(u, 0.6, 2.2)) : tween(3, 6, u, 1.4);
      tx(x0, y0 - 8, 'HPA replica', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
      for (let i = 0; i < 12; i++) el('rect', { x: x0 + i * 34, y: y0, width: 28, height: 26, rx: 5, fill: i < Math.floor(filled + 0.001) ? ACC : PANEL, stroke: i < 3 ? ACC : GRID, 'stroke-width': 1.6, 'stroke-dasharray': i < 3 ? null : '3 3' });
      mono(x0 + 1.5 * 34, y0 + 44, 'min 3', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700 });
      mono(x0 + 11.5 * 34 - 3, y0 + 44, 'max 12', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700 });
      mono(x0 + 12 * 34 + 16, y0 + 19, Math.floor(filled + 0.001) + '대', { 'font-size': 16, 'font-weight': 800, fill: ACC }); }
    if (k === 5) { const cpu = lerp(70, 140, E(u, 0.2, 1.2));
      card(790, 368, 250, 60, { rx: 10, stroke: WARN, sw: 2 });
      mono(790, 362, `평균 CPU ${Math.round(cpu)}% / 목표 70%`, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: WARN });
      mono(790, 386, 'ceil(3 × 140 / 70) = 6', { 'font-size': 13.5, 'text-anchor': 'middle', fill: INK, opacity: fade(u, 1.3) });
      sub(790, 326, '예시: CPU 140%면', fade(u, 0.3), { 'font-weight': 700 }); } }

  // ── 3. Kafka 완충
  const LN = [118, 178, 238, 298], KX = 330, ING = 690, ES3 = [870, 208];
  function lanes(level, op) { LN.forEach((y, i) => { mono(KX - 8, y + 6, 'p' + i, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: op });
    for (let j = 0; j < 9; j++) el('rect', { x: KX + j * 24, y: y - 12, width: 20, height: 24, rx: 4, fill: j < level[i] ? ACC : PANEL, opacity: (j < level[i] ? 0.85 : 1) * op, stroke: GRID, 'stroke-width': 1.2 }); }); }
  function s3(t, c) { const { k, u } = c;
    comp(110, 208, 150, 70, 'collector ×3', { sub: 'producer', fs: 14.5 });
    // 예전 경로: storage 직행
    if (k === 0) { el('path', { d: `M110,170 Q490,-60 ${ES3[0] - 40},${ES3[1] - 30}`, fill: 'none', stroke: OFF, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' });
      if (u > 0.9) cross(486, 57, 12, pop(u, 0.9));
      pill(490, 360, 'SPAN_STORAGE_TYPE: elasticsearch → kafka', ACC, pop(u, 1.3), { mono: true, fs: 13.5 }); }
    dbIcon(ES3[0], ES3[1], 'elasticsearch', { op: k >= 3 ? 1 : 0.35, stroke: k === 5 && u > 0.4 && u < 1.6 ? BAD : INK });
    const g0 = k === 0 ? E(u, 0.6, 1.4) : 1; grow(186, 208, KX - 30, 208, g0, ACC, {});
    zone(KX - 34, 84, 262, 244, 'topic: jaeger-spans', { fill: SOFT, op: k >= 1 ? 1 : g0 });
    // 칸 채우기: 들어오는 양
    let lv = [2, 3, 2, 3];
    if (k === 1) lv = lv.map((v, i) => Math.floor(lerp(0, v + 1, E(u, 0.3 + i * 0.1, 1.8))));
    if (k === 5) { const up = E(u, 0.2, 1.2), down = E(u, 1.6, 2.6); lv = [2, 3, 2, 3].map((v) => Math.round(v + 6 * up - 7 * down)); lv = lv.map((v) => Math.max(1, Math.min(9, v))); }
    if (k >= 1) { lanes(lv, 1); flow([[186, 208], [KX - 30, 208]], t, k === 5 && u < 1.2 ? 6 : 3, ACC, 4.5, 0.7);
      if (k === 1) mono(KX + 96, 352, 'brokers: kafka-0, kafka-1, kafka-2', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.0) }); }
    // ingester 4대: 파티션 하나씩
    if (k >= 2) LN.forEach((y, i) => { const s = k === 2 ? pop(u, 0.2 + i * 0.2) : 1;
      comp(ING, y, 130, 46, 'ingester-' + i, { s, fs: 14, stroke: INFO });
      el('line', { x1: KX + 220, y1: y, x2: ING - 65, y2: y, stroke: INFO, 'stroke-width': 1.8, opacity: s });
      const stall = k === 5 && u > 0.4 && u < 1.6;
      if (k >= 3) { grow(ING + 65, y, ES3[0] - 46, ES3[1], k === 3 ? E(u, 0.2 + i * 0.15, 0.8 + i * 0.15) : 1, stall ? OFF : INFO, { plain: true });
        if (!stall) flow([[ING + 65, y], [ES3[0] - 46, ES3[1]]], t + i * 0.25, 1, INFO, 4.5, 0.5); } });
    if (k === 2) sub(ING, 352, '소비 속도는 ingester가 정한다', fade(u, 1.2), { 'font-weight': 700, fill: INK });
    if (k === 3) sub(ES3[0], 300, '쓰기는 ingester 몫', fade(u, 1.0), { 'font-weight': 700, fill: INFO });
    // 같은 토픽 이름
    if (k === 4) { pill(110, 300, 'KAFKA_PRODUCER_TOPIC', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
      pill(ING, 364, 'KAFKA_CONSUMER_TOPIC', INFO, pop(u, 0.6), { mono: true, fs: 13.5 });
      const g = E(u, 1.0, 1.8); grow(110, 316, KX + 60, 98, g, ACC, { plain: true, dash: '4 4' }); grow(ING, 348, KX + 200, 98, g, INFO, { plain: true, dash: '4 4' });
      if (u > 1.9) check(KX + 230, 70, 10, pop(u, 1.9));
      sub(KX + 96, 396, '두 값이 jaeger-spans로 같아야 파이프가 이어진다', fade(u, 2.0), { 'font-weight': 700, fill: INK }); }
    // 스파이크 + storage 장애
    if (k === 5) { if (u > 0.4 && u < 1.6) { cross(ES3[0], ES3[1] - 4, 16, pop(u, 0.4)); sub(ES3[0], 300, 'storage 장애', 1, { fill: BAD, 'font-weight': 700 }); }
      const lag = Math.max(0, E(u, 0.2, 1.2) - E(u, 1.6, 2.6)); tx(KX - 30, 372, 'consumer lag', { 'font-size': 14, 'font-weight': 700, fill: WARN });
      hbar(KX + 80, 360, 140, lag, 1, { col: WARN, label: false });
      sub(110, 300, '스파이크', u < 1.2 ? fade(u, 0.2) : 1 - fade(u, 1.2), { fill: ACC, 'font-weight': 700 }); } }

  // ── 4. storage 샤딩
  const RC = [230, 215], RR = 118, NODES = [0, 1, 2, 3, 4, 5].map((i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [RC[0] + RR * Math.cos(a), RC[1] + RR * Math.sin(a)]; });
  const ESN = [570, 710, 850];
  function ring(hot) { el('circle', { cx: RC[0], cy: RC[1], r: RR, fill: 'none', stroke: GRID, 'stroke-width': 3 });
    NODES.forEach(([x, y], i) => { const on = hot && hot.includes(i); el('circle', { cx: x, cy: y, r: 22, fill: on ? ACCBG : PANEL, stroke: on ? ACC : INK, 'stroke-width': 2.4 });
      mono(x, y + 5, 'n' + (i + 1), { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: on ? ACC : INK }); });
    tx(RC[0], 52, 'Cassandra 토큰 링', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: MUT }); }
  function s4(t, c) { const { k, u } = c;
    // 왼쪽: 링 (k5 에서는 노드별 쓰기 비율 막대)
    if (k < 5) { ring(k === 0 || k === 2 ? [1, 2, 3] : null);
      if (k === 0) { const s = pop(u, 0.3); pill(RC[0], RC[1], 'RF 3', ACC, s, { mono: true });
        [1, 2, 3].forEach((n, i) => { if (u > 0.8 + i * 0.35) { const [x, y] = NODES[n]; el('rect', { x: x + 16, y: y - 30, width: 30, height: 18, rx: 4, fill: ACC, opacity: 0.85 }); mono(x + 31, y - 17, 'a3f', { 'font-size': 13.5, 'text-anchor': 'middle', fill: PANEL, 'font-weight': 700 }); } });
        sub(RC[0], 380, '한 trace가 노드 세 곳에 놓인다', fade(u, 1.9), { 'font-weight': 700, fill: INK }); }
      if (k === 1) { const n = Math.floor(lerp(0, 30, E(u, 0.2, 2.0)));
        for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i * 0.618034) % 1) * 2 * Math.PI; el('circle', { cx: RC[0] + RR * Math.cos(a), cy: RC[1] + RR * Math.sin(a), r: 5, fill: ACC }); }
        pill(RC[0], RC[1] - 14, 'hash(trace_id)', ACC, pop(u, 0.2), { mono: true, fs: 13.5 }); mono(RC[0], RC[1] + 22, '노드마다 약 1/6', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: INK, opacity: fade(u, 1.8) }); }
      if (k === 2) { const acks = [0.9, 1.15, 2.4];
        [1, 2, 3].forEach((n, i) => { const [x, y] = NODES[n]; grow(RC[0], RC[1], x - (x - RC[0]) * 0.2, y - (y - RC[1]) * 0.2, E(u, 0.2, 0.6), ACC, { plain: true });
          if (u > acks[i]) { if (i < 2) check(x + 34, y - 8, 9, pop(u, acks[i])); else sub(x + 46, y + 4, '느림', 1, { fill: WARN, 'font-weight': 700 }); } });
        card(RC[0], RC[1], 112, 34, { rx: 8, text: 'LOCAL_QUORUM', fs: 13.5, mono: true, stroke: ACC });
        mono(RC[0], 380, u > 1.2 ? '2 / 3 응답 → 성공' : '응답 기다리는 중', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 800, fill: u > 1.2 ? GOOD : MUT }); }
      if (k >= 3) el('rect', { x: 0, y: 0, width: 470, height: 420, fill: PANEL, opacity: 0.55 }); }
    if (k === 5) { const svc = [60.1, 24.6, 15.3, 0, 0, 0], tid = [16.8, 16.5, 16.7, 16.6, 16.7, 16.7], g = E(u, 0.2, 1.4);
      tx(40, 44, '노드별 쓰기 비율 (시뮬레이션 예시)', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      [['키 = 서비스명', svc, BAD, 92], ['키 = trace_id', tid, ACC, 268]].forEach(([name, vals, col, y0]) => { tx(40, y0 - 16, name, { 'font-size': 15, 'font-weight': 800, fill: col });
        vals.forEach((v, i) => { const h = 100 * v / 60.1 * g, x = 60 + i * 64; el('rect', { x, y: y0 + 112 - h, width: 40, height: Math.max(1, h), rx: 3, fill: col, opacity: 0.85 });
          mono(x + 20, y0 + 130, 'n' + (i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); if (g > 0.9) mono(x + 20, y0 + 106 - h, v.toFixed(0), { 'font-size': 13.5, 'text-anchor': 'middle', fill: col, 'font-weight': 700 }); }); }); }
    // 오른쪽: ES 노드와 샤드
    if (k >= 3) { tx(710, 52, 'Elasticsearch · num-shards 6 · replicas 1', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: MUT });
      ESN.forEach((x, n) => { el('rect', { x: x - 60, y: 70, width: 120, height: 190, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 }); mono(x, 248, 'es-' + n, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700 }); });
      for (let s = 0; s < 6; s++) { const n = s % 3, slot = Math.floor(s / 3), x = ESN[n], y = 94 + slot * 38, a = k === 3 ? pop(u, 0.2 + s * 0.12) : 1;
        card(x, y, 96, 30, { rx: 6, text: 'P' + s, fs: 14, mono: true, fill: ACC, stroke: 'none', color: PANEL, s: a });
        const rn = (s + 1) % 3, ry = 170 + slot * 38, b = k === 3 ? pop(u, 1.1 + s * 0.12) : 1;
        card(ESN[rn], ry, 96, 30, { rx: 6, text: 'R' + s, fs: 14, mono: true, fill: ACCBG, stroke: ACC, color: ACC, s: b, dash: '4 3' }); }
      if (k === 3) mono(710, 290, '6 × 2 = 12조각, 노드당 4', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 800, fill: INK, opacity: fade(u, 2.0) });
      if (k >= 4) { const days = ['2026-08-09', '2026-08-10', '2026-08-11'];
        days.forEach((d, i) => { const s = k === 4 ? pop(u, 0.2 + i * 0.35) : 1; card(590 + i * 120 - (i === 2 ? 0 : 0), 330, 112, 44, { rx: 8, text: 'jaeger-span-\n' + d, fs: 13.5, mono: true, stroke: i === 2 ? ACC : GRID, color: i === 2 ? ACC : MUT, s }); });
        if (k === 4) { grow(830, 392, 830, 356, E(u, 1.3, 1.8), ACC, {}); sub(830, 408, '오늘 쓰기', fade(u, 1.6), { fill: ACC, 'font-weight': 700 }); sub(590, 380, '통째로 지운다', fade(u, 2.0), { fill: MUT, 'font-weight': 700 }); }
        if (k === 5) sub(710, 400, 'shard는 노드 수의 1~3배 (3대면 3~9)', fade(u, 1.0), { fill: INK, 'font-weight': 700 }); } } }

  // ── 5. 존·리전 격리
  const NX = [200, 480, 760];
  function s5(t, c) { const { k, u } = c;
    if (k <= 3) { const labels = k === 3 ? ['zone-a', 'zone-b', 'zone-c'] : ['node-1', 'node-2', 'node-3'];
      const zoneDown = k === 3 && u > 1.2;
      NX.forEach((x, i) => { const down = zoneDown && i === 1; el('rect', { x: x - 120, y: 180, width: 240, height: 170, rx: 12, fill: down ? BADBG : SOFT, stroke: down ? BAD : GRID, 'stroke-width': 1.8, 'stroke-dasharray': k === 3 ? '6 4' : null });
        tx(x - 104, 204, labels[i], { 'font-size': 14.5, 'font-weight': 700, class: 'mono', fill: down ? BAD : MUT }); });
      // collector 자리
      let pos = [[NX[0], 270], [NX[1], 270], [NX[2], 270]];
      if (k === 2) { const g = E(u, 0.8, 2.0); pos = [[NX[0] - 70, 270], [NX[0], 270], [NX[0] + 70, 270]].map((p, i) => [lerp(p[0], NX[i], g), 270]); }
      let evicted = -1, blocked = false;
      if (k === 1) { evicted = u > 0.6 ? 0 : -1; blocked = u > 1.6; if (evicted === 0) pos[0] = [lerp(NX[0], NX[0], 1), lerp(270, 130, E(u, 0.6, 1.2))]; }
      pos.forEach(([x, y], i) => { const dead = (zoneDown && i === 1) || (k === 1 && i === 0 && u > 0.6);
        comp(x, y, k === 2 ? 64 : 150, 52, k === 2 ? 'c' + i : 'collector-' + i, { fs: 14, stroke: dead ? OFF : ACC, color: dead ? MUT : INK, dash: dead ? '4 4' : null, s: k === 0 ? pop(u, 0.2 + i * 0.2) : 1 }); });
      if (zoneDown) cross(NX[1], 270, 20, pop(u, 1.2));
      if (k <= 1) { el('rect', { x: 70, y: 236, width: 820, height: 70, rx: 14, fill: 'none', stroke: INFO, 'stroke-width': 2.5, 'stroke-dasharray': '8 5', opacity: k === 0 ? E(u, 0.8, 1.6) : 1 });
        pill(480, 386, 'PodDisruptionBudget · minAvailable: 2', INFO, k === 0 ? pop(u, 1.3) : 1, { mono: true, fs: 14 }); }
      if (k === 1) { pill(NX[0], 70, 'kubectl drain node-1', WARN, pop(u, 0.2), { mono: true, fs: 13.5 });
        if (u > 1.5) { pill(NX[1], 70, 'drain node-2', WARN, pop(u, 1.5), { mono: true, fs: 13.5 }); cross(NX[1] + 92, 70, 11, pop(u, 1.8)); sub(NX[1], 112, '거부: 2대 밑으로 못 내린다', fade(u, 1.9), { fill: BAD, 'font-weight': 700 }); }
        mono(NX[2], 120, '살아 있는 수 ' + (u > 0.6 ? 2 : 3), { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 800, fill: INK }); }
      if (k === 2) { pill(480, 70, 'podAntiAffinity (required)', ACC, pop(u, 0.2), { mono: true, fs: 14 }); sub(480, 386, '한 노드에 몰려 있던 replica가 흩어진다', fade(u, 1.6), { fill: INK, 'font-weight': 700 }); }
      if (k === 3) { pill(480, 70, 'topologyKey: topology.kubernetes.io/zone', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
        sub(480, 386, zoneDown ? '존 하나가 죽어도 둘이 받는다' : '', 1, { fill: INK, 'font-weight': 700 }); }
      return; }
    if (k === 4) { const RG = [[250, 'us-east'], [710, 'eu-west']];
      RG.forEach(([x, n], i) => { const s = pop(u, 0.2 + i * 0.3); zone(x - 140, 150, 280, 250, n, { fill: SOFT, stroke: GRID, op: Math.min(1, s) });
        if (s > 0.3) { comp(x, 200, 160, 40, 'collector ×3', { fs: 14 }); comp(x, 262, 160, 40, 'Kafka', { fs: 14, stroke: WARN }); dbIcon(x, 330, null, { s: 0.7 }); mono(x + 60, 336, 'ES', { 'font-size': 14, 'font-weight': 700 });
          el('line', { x1: x, y1: 220, x2: x, y2: 242, stroke: MUT, 'stroke-width': 2 }); el('line', { x1: x, y1: 282, x2: x, y2: 304, stroke: MUT, 'stroke-width': 2 }); } });
      comp(480, 62, 220, 52, 'jaeger-query', { sub: 'remote-read-clusters', s: pop(u, 0.9), stroke: INFO });
      [[250, 300], [710, 300]].forEach(([x, y], i) => { const g = E(u, 1.3 + i * 0.2, 2.0 + i * 0.2); el('path', { d: `M${480 + (i ? 60 : -60)},88 Q${x},120 ${x + (i ? -70 : 70)},${y + 30}`, fill: 'none', stroke: INFO, 'stroke-width': 2.2, 'stroke-dasharray': '6 4', opacity: g }); });
      sub(480, 412, '쓰기는 리전 안에서, 읽기만 함께', fade(u, 2.2), { fill: INK, 'font-weight': 700 }); return; }
    // 4 실패 ↔ 4 장치
    const fails = ['병목 · SPOF', '트래픽 스파이크', '노드 핫스팟', '존 · 리전 장애'], fixes = ['collector N대 + HPA', 'Kafka 완충', '샤딩 + replica', 'PDB · anti-affinity · 리전 격리'];
    tx(200, 60, '실패 모드', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD }); tx(700, 60, '막는 장치', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD });
    fails.forEach((f, i) => { const y = 110 + i * 76, s = pop(u, 0.2 + i * 0.3);
      card(200, y, 220, 50, { rx: 25, text: f, fs: 15, stroke: BAD, color: BAD, s });
      grow(312, y, 556, y, E(u, 0.6 + i * 0.3, 1.1 + i * 0.3), GOOD, { plain: true });
      card(700, y, 290, 50, { rx: 10, text: fixes[i], fs: 15, stroke: GOOD, s: pop(u, 1.0 + i * 0.3) }); }); }

  const quiz = [
    { q: 'collector를 replicas 1로 띄웠을 때 가장 먼저 생기는 위험은 무엇인가?',
      o: ['span 형식이 바뀐다', '그 한 대가 재시작되는 동안 span을 받을 곳이 없다', 'storage가 샤딩되지 않는다'], a: 1,
      why: '여분이 없으니 배포나 OOM으로 재시작하는 순간 agent가 보낸 span은 갈 곳이 없다. 큐가 2000을 채우면 조용히 drop도 시작된다.' },
    { q: 'collector를 3대로 늘리기만 해도 처리량이 그대로 늘어나는 까닭은 무엇인가?',
      o: ['collector가 상태를 들고 있지 않아서', 'HPA가 CPU를 70%로 묶어서', 'Service가 span을 압축해서'], a: 0,
      why: '받은 span을 저장소로 흘려보낼 뿐이라 어느 replica가 받아도 같다. 그래서 Service 뒤에 세우고 나눠 주면 된다.' },
    { q: 'storage가 몇 분 멈췄는데 span이 사라지지 않았다. 무엇 덕분인가?',
      o: ['collector의 메모리 512Mi', 'agent의 UDP 재전송', 'Kafka 토픽에 쌓여 있다가 ingester가 나중에 넣어서'], a: 2,
      why: 'collector는 Kafka에 적재만 하고 ingester가 자기 속도로 꺼내 쓴다. storage가 멈춘 동안에는 consumer lag만 늘어난다.' },
    { q: 'Cassandra 파티션 키를 서비스명으로 잡으면 생기는 일은 무엇인가?',
      o: ['인기 서비스가 있는 노드로 쓰기가 쏠린다', '복제본 수가 3에서 1로 준다', '일자별 인덱스가 생기지 않는다'], a: 0,
      why: '키 값이 몇 개뿐이라 해시해도 몇 노드에만 떨어진다. 시뮬레이션에서는 한 노드가 60%를 받았고 trace_id는 노드마다 약 17%였다.' },
    { q: 'collector 3대에 topologyKey를 zone으로 둔 anti-affinity를 거는 목적은 무엇인가?',
      o: ['배포 속도를 높이려고', '존 하나가 통째로 죽어도 다른 존의 collector가 남게 하려고', 'query가 두 리전을 함께 읽게 하려고'], a: 1,
      why: '같은 존에 몰려 있으면 존 장애 한 번에 모두 죽는다. 존마다 한 대씩 두면 둘이 남는다.' },
  ];

  const summary = [
    'collector가 한 대뿐이면 재시작하는 동안 span을 받을 곳이 없고, 큐가 차면 조용히 버린다.',
    'collector는 상태가 없어서 replica를 늘려 Service 뒤에 세우면 된다. HPA가 3대에서 12대까지 늘린다.',
    'Kafka를 사이에 두면 storage가 느리거나 멈춰도 span은 토픽에 남고 ingester가 나중에 넣는다.',
    '저장소는 trace_id로 고르게 나누고 복제하며, collector는 PDB와 존 분산으로 장애 한 번에 다 죽지 않게 한다.',
  ];
  const review = [
    { q: '배포 때마다 몇 초씩 trace가 비고 spans_dropped_total이 튄다. 먼저 손볼 것은?',
      o: ['Cassandra replication_factor 올리기', 'collector replica를 늘리고 RollingUpdate로 바꾸기', 'ES 인덱스를 시간 단위로 쪼개기'], a: 1,
      why: '한 대짜리 collector가 재시작하는 동안 받을 곳이 없는 상황이다. replica 여러 대를 한 대씩 교체하면 공백이 없다.' },
    { q: 'Kafka와 ingester를 넣었는데 ES에 아무것도 저장되지 않는다. collector 로그는 정상이다. 먼저 볼 것은?',
      o: ['producer와 consumer의 토픽 이름이 같은지', 'collector HPA의 maxReplicas', 'ES num-replicas 값'], a: 0,
      why: 'collector는 쓰고 있으니 소비 쪽이 다른 토픽을 보고 있을 가능성이 크다. 두 쪽 모두 jaeger-spans여야 파이프가 이어진다.' },
    { q: 'ES 노드 3대 중 es-0만 디스크와 CPU가 높다. 인덱스는 num-shards 1로 만들어져 있다. 알맞은 조치는?',
      o: ['collector를 12대로 늘려 쓰기를 나눈다', 'Kafka 파티션을 줄여 쓰기 속도를 낮춘다', 'shard를 노드 수의 1~3배로 늘려 노드에 흩는다'], a: 2,
      why: 'primary shard가 하나면 쓰기가 그 노드에 몰린다. 6개처럼 노드 수의 배수로 나누면 노드마다 고르게 받는다.' },
  ];

  R.page({ title: 'Jaeger HA · Sharding', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
