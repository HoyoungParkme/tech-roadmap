/* I-2-1 Jaeger 아키텍처 개요 — 장면 6개 (../../anim/engine.js 규칙을 따른다)
 * 그림: span 하나가 SDK → (agent) → collector → storage 로 쓰이고 query → UI 로 읽히는 길.
 *  agent 가 낀 6단 구조는 v1 이다(jaeger-agent 폐기, v1 지원 종료 2025-12-31). v2 는 OTel Collector 기반 jaeger 이미지 하나.
 * 숫자: 페이지 코드(포트, 2048·5000ms, replicas 3, 1.57) 와 opentelemetry-sdk 1.45.2 실행 결과(ratio 0.1 → 10,000 중 980) 만. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    server, dbIcon, browser, cross, check, clock, cells, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통: 6단 파이프라인 ----------
  const ST = { client: 92, agent: 248, collector: 404, storage: 560, query: 716, ui: 868 }, PY = 215;
  const NAME = { client: 'client SDK', agent: 'agent', collector: 'collector', storage: 'storage', query: 'query', ui: 'UI' };
  const ROLE = { client: ['span 생성·전파', '배치 전송'], agent: ['UDP 수신', '(v1 · 폐기)'], collector: ['검증 · 저장', '샘플링 전략'], storage: ['ES · OpenSearch', 'Cassandra'], query: ['검색 API'], ui: ['폭포수 · 의존 그래프'] };
  function app(cx, cy, s, o) { o = o || {}; if (s <= 0.02) return; const g = R.G(cx, cy, s);
    el('rect', { x: -58, y: -44, width: 116, height: 88, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2.5 }, g);
    tx(0, -20, o.name || 'app', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' }, g);
    el('rect', { x: -40, y: -4, width: 80, height: 32, rx: 6, fill: ACCBG, stroke: ACC, 'stroke-width': 2 }, g);
    tx(0, 17, 'OTel SDK', { 'font-size': 13.5, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' }, g); }
  function agentBox(cx, cy, s, o) { o = o || {}; if (s <= 0.02) return;
    card(cx, cy, 116, 70, { rx: 10, s, stroke: o.stroke || WARN, dash: '6 4', sw: 2.5, text: 'jaeger-agent', fs: 14, color: o.stroke || WARN }); }
  function uiBox(cx, cy, s, bars) { if (s <= 0.02) return; browser(cx, cy, 132, 96, null, { s });
    if (s > 0.9) [[0, 1], [0.1, 0.25], [0.2, 0.7], [0.75, 0.2]].forEach(([o, w], i) => el('rect', { x: cx - 52 + o * 100, y: cy - 12 + i * 14, width: 100 * w * (bars ?? 1), height: 9, rx: 2, fill: i === 2 ? BAD : ACC, opacity: 0.85 })); }
  function station(key, s, o) { o = o || {}; const x = ST[key];
    if (key === 'client') app(x, PY, s); else if (key === 'agent') agentBox(x, PY, s);
    else if (key === 'collector') server(x, PY, null, { s, lamp: o.hot ? ACC : OFF });
    else if (key === 'storage') dbIcon(x, PY, null, { s });
    else if (key === 'query') server(x, PY, null, { s, lamp: o.hot ? INFO : OFF });
    else uiBox(x, PY, s);
    if (s > 0.3) { lbl(x, PY + 70, NAME[key], s, { fill: key === 'agent' ? WARN : INK });
      (ROLE[key] || []).forEach((r, i) => sub(x, PY + 92 + i * 19, r, o.roleOp ?? s)); } }
  const ORDER = ['client', 'agent', 'collector', 'storage', 'query', 'ui'];
  function v1badge(s0) { pill(870, 30, s0 || 'v1 구조', WARN, 1, { fs: 14, fill: WARNBG }); }

  // =========================================================
  // 1. 전체 구조 (v1) — span 이 6단을 차례로 지난다
  // =========================================================
  function s1(t, c) { const { k, u } = c, act = c.beat.active || [], prevAct = (c.prev && c.prev.active) || [];
    v1badge();
    for (let i = 1; i < 6; i++) { const a = ORDER[i - 1], b = ORDER[i]; if (!act.includes(a) || !act.includes(b)) continue;
      const fresh = !prevAct.includes(b), f = fresh ? E(u, 0.2, 0.9) : 1;
      el('line', { x1: ST[a] + 62, y1: PY, x2: lerp(ST[a] + 62, ST[b] - 62, f), y2: PY, stroke: GRID, 'stroke-width': 3 }); }
    ORDER.forEach((key) => { if (!act.includes(key)) return; const fresh = !prevAct.includes(key); station(key, fresh ? pop(u, k === 4 && key === 'ui' ? 1.0 : 0.6) : 1, { hot: true }); });
    // span 알약이 지금 칸까지 온다
    const at = c.beat.packetAt, pv = c.prev ? c.prev.packetAt : 'client';
    if (at !== 'flow' && ST[at]) { const x0 = ST[pv] ?? ST.client, x1 = ST[at];
      fly(x0, PY - 78, x1, PY - 78, k === 0 ? (u > 0.6 ? 1 : seg(u, 0.2, 0.6)) : seg(u, 0.3, 1.3), 'span', { mono: true, stay: true }); }
    if (k === 4) { grow(ST.query - 62, PY + 4, ST.storage + 50, PY + 4, E(u, 1.4, 2.0), INFO); }
    if (k === 5) { const wf = E(u, 0.2, 1.4), rf = E(u, 1.0, 2.2);
      el('path', { d: `M${ST.client},${PY - 70} V${PY - 96} H${lerp(ST.client, ST.storage, wf)}`, fill: 'none', stroke: ACC, 'stroke-width': 3 });
      if (wf > 0.98) { grow(ST.storage, PY - 96, ST.storage, PY - 64, 1, ACC); tx(ST.agent, PY - 104, '쓰기 →', { 'font-size': 15, 'font-weight': 800, fill: ACC }); }
      el('path', { d: `M${ST.ui},${PY - 60} V${PY - 120} H${lerp(ST.ui, ST.storage + 40, rf)}`, fill: 'none', stroke: INFO, 'stroke-width': 3 });
      if (rf > 0.98) { grow(ST.storage + 40, PY - 120, ST.storage + 40, PY - 64, 1, INFO); tx(ST.query, PY - 128, '← 읽기', { 'font-size': 15, 'font-weight': 800, fill: INFO }); }
      card(480, 380, 720, 44, { rx: 12, stroke: INFO, fill: INFOBG, text: 'v2: agent 없음 · jaeger 이미지 하나가 collector · query 역할을 나눠 맡는다', fs: 14.5, s: pop(u, 2.2) }); } }

  // =========================================================
  // 2. client SDK — 이름, 샘플링, 출구, 배치
  // =========================================================
  const PROC = { x: 40, y: 46, w: 420, h: 330 };
  function proc() { zone(PROC.x, PROC.y, PROC.w, PROC.h, 'checkout-api 프로세스 (OTel SDK 안쪽)', { stroke: INK, fill: PANEL, sw: 2 }); }
  function s2(t, c) { const { k, u } = c;
    proc();
    card(250, 104, 300, 40, { rx: 8, text: 'service.name = "checkout-api"', fs: 14.5, mono: true, stroke: ACC, color: ACC, s: k === 0 ? pop(u, 0.3) : 1, op: k === 0 ? 1 : 0.6 });
    if (k === 0) { const s = pop(u, 1.0);
      card(720, 150, 300, 150, { rx: 12, stroke: GRID, sw: 1.5, s });
      tx(590, 104, 'Jaeger UI · Search', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.1) });
      tx(590, 136, 'Service', { 'font-size': 14, opacity: fade(u, 1.2) });
      card(720, 168, 260, 36, { rx: 6, stroke: INK, sw: 1.5, s: pop(u, 1.3) });
      mono(600, 174, 'checkout-api'.slice(0, Math.round(12 * E(u, 1.5, 2.2))), { 'font-size': 15, 'font-weight': 700, fill: ACC });
      mono(838, 174, '▾', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.3) });
      fly(400, 104, 640, 168, seg(u, 0.6, 1.5), 'checkout-api', { mono: true });
      sub(720, 260, '여기 적은 이름이 UI의 서비스 라벨', fade(u, 2.2), { 'font-size': 14.5 }); return; }
    if (k === 1) { // 요청 100칸 중 10칸만 span 이 된다 (ratio 0.1)
      const picked = [3, 17, 22, 38, 41, 56, 64, 79, 85, 97], n = Math.floor(lerp(0, 100, E(u, 0.2, 1.4)));
      tx(80, 160, '요청 100건 (한 칸 = 요청 1건)', { 'font-size': 13.5, fill: MUT, 'font-weight': 600 });
      for (let i = 0; i < n; i++) { const on = picked.includes(i) && u > 1.5;
        el('rect', { x: 80 + (i % 20) * 18, y: 172 + Math.floor(i / 20) * 18, width: 14, height: 14, rx: 2, fill: on ? ACC : SOFT, stroke: on ? ACC : GRID }); }
      mono(80, 290, 'sampler: parentbased_traceidratio', { 'font-size': 14, opacity: fade(u, 0.4) });
      mono(80, 314, 'ratio: 0.1', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.6) });
      const shown = Math.round(tween(0, 980, u, 1.0));
      card(720, 150, 320, 110, { rx: 12, stroke: ACC, sw: 2, s: pop(u, 1.6) });
      tx(580, 124, '실행 결과 · otel-sdk 1.45.2', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: fade(u, 1.7) });
      mono(580, 158, 'ratio 0.1 : 10,000 → ' + (u > 1.6 ? shown.toLocaleString('en-US') : '…'), { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.7) });
      mono(580, 186, 'ratio 0   : 10,000 → 0', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.1) });
      sub(720, 290, 'ratio 0이면 앱은 멀쩡한데 span이 하나도 안 나간다', fade(u, 2.3), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); return; }
    if (k === 2) { // 출구: OTLP → otel-agent:4317
      const pf = E(u, 0.2, 0.9);
      el('line', { x1: PROC.x + PROC.w, y1: 220, x2: lerp(PROC.x + PROC.w, 700, pf), y2: 220, stroke: ACC, 'stroke-width': 6, 'stroke-linecap': 'round' });
      card(800, 220, 190, 70, { rx: 10, text: 'otel-agent:4317\n(노드의 OTel Collector)', fs: 13.5, mono: false, stroke: ACC, s: pop(u, 0.7) });
      pill(580, 190, 'OTLP gRPC 4317', ACC, pop(u, 0.9), { mono: true, fs: 13.5 });
      for (let i = 0; i < 5; i++) { const p = ((t * 0.9 + i / 5) % 1); if (u > 1.0 && u < 1.7) el('circle', { cx: lerp(PROC.x + PROC.w, 700, p), cy: 220, r: 6, fill: PANEL, stroke: ACC, 'stroke-width': 2 }); }
      if (u > 1.7) { cross(640, 220, 13, pop(u, 1.7)); for (let i = 0; i < 4; i++) { const f = seg(u, 1.8 + i * 0.12, 2.6); if (f > 0 && f < 1) el('circle', { cx: 600 - i * 24, cy: 226 + f * 140, r: 6, fill: BAD, opacity: 1 - f }); }
        sub(620, 330, '오타·방화벽이면 span만 조용히 사라진다', fade(u, 2.0), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); }
      return; }
    // k === 3 : 배치 큐 2048 · 5초
    tx(80, 172, 'max_queue_size 2048', { 'font-size': 14.5, class: 'mono', 'font-weight': 700 });
    const fill = E(u, 0.2, 1.7), nCell = 16;
    for (let i = 0; i < nCell; i++) { const on = i < Math.floor(fill * nCell) && u < 2.0;
      el('rect', { x: 80 + i * 22, y: 188, width: 18, height: 40, rx: 3, fill: on ? ACC : SOFT, stroke: on ? ACC : GRID }); }
    clock(140, 300, 30, E(u, 0.2, 1.9), WARN, 'schedule_delay 5000ms');
    fly(300, 208, 760, 208, seg(u, 2.0, 2.6), 'batch', { mono: true, fill: INFO });
    card(800, 208, 150, 54, { rx: 10, text: 'collector 쪽', fs: 14, stroke: INFO, s: pop(u, 0.4) });
    sub(330, 310, '5초마다, 또는 큐가 차면 한 번에', fade(u, 1.0), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
    sub(330, 336, '크면 지연, 작으면 네트워크 부하', fade(u, 1.4), { 'font-size': 14.5 }); }

  // =========================================================
  // 3. agent (v1, 폐기) — 노드 옆에서 UDP 로 받아 넘기던 중계
  // =========================================================
  const AG = { app: 150, agent: 430, coll: 800, y: 200 };
  function s3(t, c) { const { k, u } = c;
    v1badge('v1 · 폐기 (마지막 1.62)');
    zone(40, 60, 540, 300, '노드 (호스트 / 파드)', { stroke: GRID, dash: '6 5', fill: SOFT });
    app(AG.app, AG.y, 1, { name: 'app' }); agentBox(AG.agent, AG.y, 1, { stroke: k === 4 && u > 1.8 ? BAD : WARN });
    server(AG.coll, AG.y, 'collector', { lamp: k >= 2 ? ACC : OFF });
    const udp = [[AG.app + 60, AG.y], [AG.agent - 60, AG.y]];
    el('line', { x1: udp[0][0], y1: AG.y, x2: udp[1][0], y2: AG.y, stroke: GRID, 'stroke-width': 2.5, 'stroke-dasharray': '3 5' });
    if (k === 0) { for (let i = 0; i < 4; i++) dot(udp, seg(u, 0.3 + i * 0.3, 1.0 + i * 0.3), WARN, 6);
      pill(290, 160, 'UDP localhost:6831', WARN, pop(u, 0.4), { mono: true, fs: 13.5 });
      card(AG.app, 318, 220, 50, { rx: 12, text: 'collector 주소? 몰라도 됨', fs: 14, stroke: MUT, s: pop(u, 1.4) });
      sub(AG.coll, 310, '주소는 agent만 안다', fade(u, 1.9), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { pill(AG.agent, 130, '6831/udp ← span', WARN, pop(u, 0.3), { mono: true, fs: 13.5 });
      pill(AG.agent, 280, '5778 → 샘플링 설정', INFO, pop(u, 0.8), { mono: true, fs: 13.5 });
      el('path', { d: `M${AG.agent - 40},${AG.y + 36} Q 290,${AG.y + 90} ${AG.app + 30},${AG.y + 46}`, fill: 'none', stroke: INFO, 'stroke-width': 2.2, 'stroke-dasharray': '5 4', opacity: fade(u, 1.2) });
      sub(290, 318, '샘플링 비율을 앱에 내려준다', fade(u, 1.6), { fill: INFO, 'font-weight': 700 }); return; }
    const gl = k === 2 ? E(u, 0.3, 1.1) : 1;
    el('line', { x1: AG.agent + 60, y1: AG.y, x2: lerp(AG.agent + 60, AG.coll - 60, gl), y2: AG.y, stroke: ACC, 'stroke-width': 3 });
    if (gl > 0.95) pill(615, 170, 'gRPC 14250', ACC, k === 2 ? pop(u, 1.0) : 1, { mono: true, fs: 13.5 });
    if (k === 2) { for (let i = 0; i < 3; i++) dot([[AG.agent + 60, AG.y], [AG.coll - 60, AG.y]], seg(u, 1.2 + i * 0.3, 2.0 + i * 0.3), ACC, 6);
      mono(480, 400, '--reporter.grpc.host-port=jaeger-collector:14250', { 'font-size': 14, 'text-anchor': 'middle', opacity: fade(u, 1.4) }); return; }
    if (k === 3) { terminal(250, 300, 520, 70, ['$ docker logs jaeger-agent | grep -i "connected"'], 1, {});
      check(800, 335, 14, pop(u, 1.0)); sub(480, 400, '로그에 connected가 보이면 다음 홉이 산다', fade(u, 1.3), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); return; }
    // k === 4 : UDP 버퍼가 넘친다 → 조용히 버림, 지금은 OTLP 로 직행
    for (let i = 0; i < 6; i++) { const on = i < Math.floor(lerp(2, 6, E(u, 0.2, 0.9)));
      el('rect', { x: AG.agent - 54 + i * 18, y: AG.y + 44, width: 14, height: 14, rx: 2, fill: on ? WARN : SOFT, stroke: WARN }); }
    for (let i = 0; i < 5; i++) { const f = seg(u, 0.9 + i * 0.15, 1.9 + i * 0.15); if (f > 0 && f < 1) el('circle', { cx: AG.agent - 70 + i * 8, cy: AG.y + 20 + f * 130, r: 6, fill: BAD, opacity: 1 - f * 0.7 }); }
    sub(AG.agent, AG.y + 100, '넘친 span은 말없이 버려진다', fade(u, 1.0), { fill: BAD, 'font-weight': 700 });
    const of = E(u, 1.6, 2.4);
    if (of > 0) el('path', { d: `M${AG.app},${AG.y - 44} V${AG.y - 110} H${lerp(AG.app, AG.coll, of)}${of > 0.98 ? ` V${AG.y - 50}` : ''}`, fill: 'none', stroke: GOOD, 'stroke-width': 3, 'stroke-dasharray': '8 5' });
    if (of > 0.9) pill(600, AG.y - 110, '지금: OTLP 4317로 collector 직행', GOOD, pop(u, 2.2), { fs: 13.5 }); }

  // =========================================================
  // 4. collector → storage — 늘려서 받고, 고른 DB 에 쓴다
  // =========================================================
  const CX = 330, DBX = [640, 760, 880], DBY = 230;
  function collectors(n, spread, o) { o = o || {}; for (let i = 0; i < n; i++) { const dy = (i - (n - 1) / 2) * 100 * spread;
      server(CX, 230 + dy, null, { s: 0.85, lamp: ACC }); } }
  function s4(t, c) { const { k, u } = c;
    card(CX, 38, 260, 36, { rx: 8, text: 'Deployment jaeger-collector', fs: 14.5, mono: true, s: k === 0 ? pop(u, 0.2) : 1 });
    const spread = k === 0 ? 0 : k === 1 ? E(u, 0.3, 1.2) : 1, n = k === 0 ? 1 : 3;
    collectors(n, spread);
    if (k === 0) { sub(CX, 310, '상태 없는 중앙 서버', fade(u, 0.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    // 들어오는 span
    const inPts = (i) => [[40, 230], [CX - 70, 230 + (i - 1) * 100 * spread]];
    for (let i = 0; i < 6; i++) dot(inPts(i % 3), ((t * 0.7 + i / 6) % 1), INK, 5);
    tx(40, 206, 'span 유입', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
    if (k === 1) pill(CX + 150, 130, 'replicas: 3', ACC, pop(u, 1.0), { mono: true, fs: 15 });
    if (k >= 1) { mono(CX + 72, 404, '상태가 없어서 늘리기 쉽다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: k === 1 ? fade(u, 1.6) : 1 }); }
    if (k === 2) { pill(CX, 76, 'jaegertracing/jaeger-collector:1.57', INK, pop(u, 0.4), { mono: true, fs: 13.5 });
      sub(700, 220, '태그를 고정해야 배포마다 같은 바이너리', fade(u, 1.2), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
    if (k >= 3) { const names = ['cassandra', 'elasticsearch', 'opensearch'];
      names.forEach((nm, i) => { const chosen = i === 1, s = k === 3 ? pop(u, 0.2 + i * 0.25) : 1, op = k === 3 ? (chosen ? 1 : 1 - 0.65 * fade(u, 1.4)) : (chosen ? 1 : 0.35);
        dbIcon(DBX[i], DBY, null, { s: s * 0.8, op, stroke: chosen && (k > 3 || u > 1.4) ? ACC : INK });
        tx(DBX[i], DBY + 64, nm, { 'font-size': 13.5, 'font-weight': 700, class: 'mono', 'text-anchor': 'middle', opacity: op, fill: chosen ? ACC : INK }); });
      if (k === 3) mono(760, 120, 'SPAN_STORAGE_TYPE=elasticsearch', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.2) }); }
    if (k >= 4) { const wf = k === 4 ? E(u, 0.2, 1.0) : 1;
      el('line', { x1: CX + 54, y1: 230, x2: lerp(CX + 54, DBX[1] - 44, wf), y2: DBY, stroke: ACC, 'stroke-width': 3 });
      mono(560, 150, 'ES_SERVER_URLS=http://elasticsearch:9200', { 'font-size': 14, 'text-anchor': 'middle', opacity: k === 4 ? fade(u, 0.8) : 0.6 });
      if (k === 4) for (let i = 0; i < 4; i++) dot([[CX + 54, 230], [DBX[1] - 44, DBY]], ((t * 0.8 + i / 4) % 1), ACC, 5); }
    if (k === 5) { // 쓰기가 밀린다 → 큐가 찬다 → 버린다
      const q = Math.floor(lerp(2, 8, E(u, 0.2, 1.0)));
      for (let i = 0; i < 8; i++) el('rect', { x: 430 + i * 18, y: 262, width: 14, height: 20, rx: 2, fill: i < q ? WARN : SOFT, stroke: WARN });
      tx(430, 252, '쓰기 큐', { 'font-size': 13.5, fill: WARN, 'font-weight': 700 });
      for (let i = 0; i < 4; i++) { const f = seg(u, 1.0 + i * 0.2, 2.0 + i * 0.2); if (f > 0 && f < 1) el('circle', { cx: 500 + i * 16, cy: 290 + f * 90, r: 6, fill: BAD, opacity: 1 - f * 0.6 }); }
      pill(720, 350, 'jaeger_collector_spans_dropped_total ↑', BAD, pop(u, 1.6), { mono: true, fs: 13.5 }); } }

  // =========================================================
  // 5. query → UI — 같은 storage 를 읽어 폭포수로
  // =========================================================
  const QX = { db: 140, q: 420, ui: 760 }, QY = 210;
  function bigUI(s, bars, empty) { if (s <= 0.02) return; browser(QX.ui, QY, 300, 230, null, { s });
    if (s < 0.9) return;
    mono(QX.ui - 136, QY - 70, 'Service: checkout-api', { 'font-size': 13.5 });
    card(QX.ui + 90, QY - 74, 104, 26, { rx: 6, fill: INFO, stroke: 'none', text: 'Find Traces', fs: 13.5, color: PANEL });
    if (empty) { tx(QX.ui, QY + 30, 'No trace results', { 'font-size': 15, fill: MUT, 'text-anchor': 'middle', 'font-weight': 700 }); return; }
    [[0, 1], [0.02, 0.3], [0.05, 0.7], [0.75, 0.2]].forEach(([o, w], i) => el('rect', { x: QX.ui - 130 + o * 250, y: QY - 36 + i * 30, width: Math.max(2, 250 * w * bars), height: 18, rx: 3, fill: i === 2 ? BAD : ACC, opacity: 0.85 })); }
  function s5(t, c) { const { k, u } = c;
    if (k === 3) { // 빈 화면의 두 원인
      tx(40, 46, '① collector와 query가 다른 DB를 본다', { 'font-size': 15, 'font-weight': 800, fill: BAD });
      server(100, 170, 'collector', { s: 0.7 }); dbIcon(240, 170, 'ES-A', { s: 0.7 }); dbIcon(240, 320, 'ES-B', { s: 0.7, stroke: BAD });
      server(380, 320, 'query', { s: 0.7 });
      grow(140, 170, 205, 170, E(u, 0.2, 0.6), ACC); grow(345, 320, 278, 320, E(u, 0.5, 0.9), INFO);
      tx(330, 240, '쓴 곳 ≠ 읽는 곳', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0) });
      el('line', { x1: 480, y1: 40, x2: 480, y2: 400, stroke: GRID, 'stroke-width': 1.5 });
      tx(510, 46, '② 조회 기간이 보존 기간(TTL) 밖', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0) });
      el('line', { x1: 520, y1: 250, x2: 920, y2: 250, stroke: MUT, 'stroke-width': 1.8, opacity: fade(u, 1.1) });
      el('rect', { x: 720, y: 220, width: 190 * E(u, 1.2, 1.7), height: 22, rx: 4, fill: ACC, opacity: 0.8 });
      tx(815, 210, '저장돼 있는 기간', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.5) });
      el('rect', { x: 540, y: 262, width: 140 * E(u, 1.6, 2.1), height: 22, rx: 4, fill: 'none', stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' });
      tx(610, 306, '찾는 기간', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.9) });
      tx(720, 360, '저장은 됐는데 결과 없음', { 'font-size': 15, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    dbIcon(QX.db, QY, 'elasticsearch', { s: 0.9 });
    server(QX.q, QY, 'jaeger-query', { s: k === 0 ? pop(u, 0.2) : 1, lamp: INFO });
    pill(QX.q, QY - 82, ':16686', INFO, k === 0 ? pop(u, 0.8) : 1, { mono: true, fs: 15 });
    if (k === 0) { sub(QX.q, QY + 120, '브라우저가 접속할 UI 창구', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k >= 1) { const rf = k === 1 ? E(u, 0.3, 1.0) : 1;
      el('line', { x1: QX.q - 62, y1: QY, x2: lerp(QX.q - 62, QX.db + 50, rf), y2: QY, stroke: INFO, 'stroke-width': 3 });
      if (k === 1) { for (let i = 0; i < 3; i++) dot([[QX.db + 50, QY], [QX.q - 62, QY]], seg(u, 1.0 + i * 0.3, 1.8 + i * 0.3), INFO, 6);
        el('path', { d: `M${QX.db},${70} V${QY - 42}`, stroke: ACC, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', 'marker-end': 'url(#ra-ahb)', opacity: fade(u, 0.8) });
        tx(QX.db + 10, 62, 'collector가 쓴 그 ES', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.9) });
        mono(QX.q, QY + 112, 'SPAN_STORAGE_TYPE=elasticsearch', { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
        mono(QX.q, QY + 134, 'ES_SERVER_URLS=http://elasticsearch:9200', { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); } }
    if (k >= 2) { const s = k === 2 ? pop(u, 0.2) : 1;
      el('line', { x1: QX.q + 62, y1: QY, x2: QX.ui - 150, y2: QY, stroke: INFO, 'stroke-width': 3, opacity: s });
      bigUI(s, k === 2 ? E(u, 1.2, 2.2) : 1);
      if (k === 2) { const pr = seg(u, 0.8, 1.1); if (pr > 0 && pr < 1) el('circle', { cx: QX.ui + 90, cy: QY - 74, r: 16 * pr, fill: 'none', stroke: INFO, 'stroke-width': 2 }); } }
    if (k === 4) { terminal(140, 300, 690, 96, [['$ curl -s http://localhost:16686/api/services | head'], ['{"data":["checkout-api"],"total":1, …}', 'var(--term)']], lerp(0, 2, E(u, 0.2, 1.2)), {});
      mono(816, 321, '출력 예시', { 'font-size': 13.5, fill: OFF, 'text-anchor': 'end', opacity: fade(u, 0.6) });
      check(866, 348, 14, pop(u, 1.6)); } }

  // =========================================================
  // 6. 배포 형태 — all-in-one · 분산 · OTLP 직행 · v2
  // =========================================================
  function chip(cx, cy, s0, col, s) { card(cx, cy, tw(s0, 14) + 24, 32, { rx: 8, text: s0, fs: 14, fw: 700, stroke: col || INK, color: col || INK, s: s ?? 1 }); }
  function s6(t, c) { const { k, u } = c;
    if (k <= 1) { const s = k === 0 ? pop(u, 0.2) : 1;
      card(480, 190, 560, 220, { rx: 16, stroke: INK, sw: 2.5, s });
      mono(220, 104, 'jaegertracing/all-in-one:1.57  (v1)', { 'font-size': 14.5, 'font-weight': 700, opacity: s });
      [['agent', WARN], ['collector'], ['query + UI', INFO]].forEach(([n, col], i) => chip(300 + i * 170, 150, n, col, k === 0 ? pop(u, 0.5 + i * 0.25) : 1));
      tx(220, 212, 'memory 저장소', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: s });
      const lost = k === 1 ? E(u, 1.0, 1.8) : 0;
      for (let i = 0; i < 12; i++) el('rect', { x: 230 + i * 44, y: 224, width: 36, height: 30, rx: 4, fill: ACC, opacity: (k === 0 ? fade(u, 0.8 + i * 0.08) : 1) * (1 - lost) * 0.8, stroke: GRID });
      pill(480, 330, '-p 16686 -p 4317', MUT, s, { mono: true, fs: 14 });
      if (k === 1) { const g = R.G(820, 70, pop(u, 0.4)); el('path', { d: 'M-16,0 A16,16 0 1 1 0,16', fill: 'none', stroke: BAD, 'stroke-width': 3.5 }, g); el('path', { d: 'M-6,14 L0,16 L-4,22', fill: 'none', stroke: BAD, 'stroke-width': 3 }, g);
        mono(856, 76, 'restart', { 'font-size': 14.5, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.5) });
        mono(480, 380, `trace ${u > 1.8 ? 0 : '…'}개 남음 · 프로덕션 금지`, { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
      else sub(480, 380, '개발에는 컨테이너 하나가 가장 빠르다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      return; }
    if (k === 2 || k === 3) { const direct = k === 3 ? E(u, 0.3, 1.2) : 0;
      app(90, 200, 1);
      agentBox(250, 200, 1, { stroke: direct > 0.5 ? OFF : WARN }); if (direct > 0.5) cross(250, 200, 16, pop(u, 0.8));
      for (let i = 0; i < 3; i++) server(440, 110 + i * 90, null, { s: 0.6, lamp: ACC });
      tx(440, 392, 'collector ×3', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
      dbIcon(640, 200, '관리형 ES', { s: 0.85 });
      server(800, 120, null, { s: 0.6, lamp: INFO }); tx(800, 172, 'query', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle' });
      uiBox(800, 290, 1);
      el('line', { x1: 492, y1: 200, x2: 596, y2: 200, stroke: ACC, 'stroke-width': 3 }); el('line', { x1: 690, y1: 190, x2: 760, y2: 130, stroke: INFO, 'stroke-width': 3 });
      if (direct < 0.5) { el('line', { x1: 150, y1: 200, x2: 190, y2: 200, stroke: GRID, 'stroke-width': 3 }); el('line', { x1: 310, y1: 200, x2: 400, y2: 200, stroke: GRID, 'stroke-width': 3 }); }
      if (k === 2) sub(480, 40, '컴포넌트마다 따로 배포하고 따로 늘린다', fade(u, 0.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      if (k === 3) { el('path', { d: `M90,154 V60 H${lerp(90, 440, direct)}${direct > 0.98 ? ' V82' : ''}`, fill: 'none', stroke: GOOD, 'stroke-width': 3 });
        pill(260, 60, 'OTLP :4317', GOOD, pop(u, 1.2), { mono: true, fs: 14 });
        mono(480, 30, 'OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger-collector:4317', { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 1.5) }); }
      return; }
    if (k === 4) { tx(120, 70, 'v1은 컴포넌트마다 이미지가 따로', { 'font-size': 16, 'font-weight': 800 });
      [['jaegertracing/jaeger-collector:1.57', GOOD, true], ['jaegertracing/jaeger-query:1.57', GOOD, true], ['jaegertracing/jaeger-agent', WARN, false]].forEach(([n, col, ok], i) => { const y = 130 + i * 64, s = pop(u, 0.3 + i * 0.35);
        card(420, y, 520, 46, { rx: 10, text: n, fs: 15, mono: true, stroke: col, s });
        if (ok) check(720, y, 12, s); else mono(700, y + 5, '1.62가 마지막', { 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.2) }); });
      sub(420, 340, 'collector · query는 같은 태그로 맞춘다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // k === 5 : v2 — OTel Collector 기반 jaeger 이미지 하나
    const s = pop(u, 0.2);
    card(480, 210, 840, 290, { rx: 16, stroke: ACC, sw: 2.5, s });
    mono(84, 92, 'cr.jaegertracing.io/jaegertracing/jaeger:2.23.0', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: s });
    tx(876, 92, 'OTel Collector 기반', { 'font-size': 14, fill: MUT, 'text-anchor': 'end', 'font-weight': 700, opacity: s });
    [['receivers: otlp', ':4317 · :4318', 190], ['exporters: jaeger_storage_exporter', '', 480], ['jaeger_storage: memory', '', 780]].forEach(([a, b, x], i) => {
      const sc = pop(u, 0.6 + i * 0.4); card(x, 170, i === 1 ? 300 : 230, 50, { rx: 10, text: a, fs: 14, mono: true, stroke: INK, s: sc });
      if (b) mono(x, 214, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: sc });
      if (i > 0) grow(i === 1 ? 307 : 632, 170, i === 1 ? 328 : 663, 170, E(u, 0.9 + i * 0.4, 1.2 + i * 0.4), ACC); });
    card(480, 280, 360, 50, { rx: 10, text: 'jaeger_query · UI :16686', fs: 14.5, mono: true, stroke: INFO, color: INFO, s: pop(u, 1.8) });
    sub(480, 336, '설정 없이 띄우면 all-in-one · 다른 역할은 --config YAML', fade(u, 2.1), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }

  const quiz = [
    { q: 'v1 구조에서 span이 저장소에 닿기까지 지나는 순서는 무엇인가?',
      o: ['client SDK → collector → agent → storage', 'client SDK → agent → collector → storage', 'client SDK → query → collector → storage'], a: 1,
      why: '쓰기는 SDK에서 agent, collector를 거쳐 storage로 간다. query와 UI는 반대편에서 storage를 읽는 경로다.' },
    { q: 'sampler ratio를 0으로 두면 어떤 일이 생기는가?',
      o: ['앱은 정상인데 span이 하나도 나가지 않는다', '앱이 에러를 내며 멈춘다', '모든 요청이 추적된다'], a: 0,
      why: '샘플링은 조용히 걸러 낸다. 실행해 보면 ratio 0은 10,000번 중 0개, ratio 0.1은 980개를 내보냈다.' },
    { q: 'jaeger-agent에 대한 설명으로 맞는 것은 무엇인가?',
      o: ['v2의 기본 수집 경로다', 'OTLP를 받아 storage에 직접 쓴다', 'UDP로 span을 받아 collector로 넘기던 v1 부품이며 지금은 폐기됐다'], a: 2,
      why: 'agent는 UDP 6831로 받아 gRPC 14250으로 넘겼다. Jaeger 클라이언트가 폐기되며 agent도 1.62를 끝으로 폐기됐다.' },
    { q: 'collector 뒤에서 storage 쓰기가 밀려 큐가 차면 어떻게 되는가?',
      o: ['query가 대신 저장한다', 'span을 버리고 spans_dropped_total이 오른다', '앱이 요청을 거부한다'], a: 1,
      why: '큐가 차면 collector는 새 span을 버린다. jaeger_collector_spans_dropped_total이 그 신호다.' },
    { q: 'collector는 잘 저장하는데 UI가 비어 있다. 먼저 볼 것은 무엇인가?',
      o: ['query가 collector와 같은 storage를 보는지', 'UI 포트가 4317인지', 'agent의 이미지 버전'], a: 0,
      why: '쓰는 곳과 읽는 곳이 다르면 저장된 trace가 보이지 않는다. 조회 기간이 보존 기간 밖이어도 비어 보인다.' },
    { q: 'Jaeger v2 이미지를 설정 파일 없이 띄우면 어떻게 도는가?',
      o: ['collector 역할만 한다', 'agent 역할을 한다', 'all-in-one으로 돌며 메모리에 저장한다'], a: 2,
      why: 'v2는 OTel Collector 기반 이미지 하나다. 설정이 없으면 all-in-one과 메모리 저장으로 돌고, 다른 역할은 --config로 준다.' },
  ];

  const summary = [
    'span은 SDK에서 만들어져 collector를 거쳐 storage에 쌓이고, query와 UI가 읽어 그린다.',
    'agent가 낀 6단 구조는 v1이다. jaeger-agent는 폐기됐고 지금은 OTLP로 바로 보낸다.',
    '샘플링 0이나 엔드포인트 오타는 앱을 멀쩡히 둔 채 span만 조용히 없앤다.',
    'v2는 OpenTelemetry Collector 기반 jaeger 이미지 하나를 설정으로 역할만 바꿔 띄운다.',
  ];
  const review = [
    { q: 'UI에 trace가 하나도 없고 앱 로그에는 에러가 없다. 쓰기 경로에서 먼저 볼 것은?',
      o: ['exporter 엔드포인트와 sampler ratio', 'UI의 서비스 드롭다운 정렬', '브라우저 캐시'], a: 0,
      why: 'SDK 단계의 실수는 앱을 멈추지 않는다. 엔드포인트 오타나 ratio 0이면 span이 처음부터 나가지 않는다.' },
    { q: 'collector를 replicas 3으로 늘렸는데도 spans_dropped_total이 계속 오른다. 의심할 곳은?',
      o: ['client SDK의 service.name', 'storage의 쓰기 속도', 'UI 포트 16686'], a: 1,
      why: '큐가 차는 이유는 storage가 쓰기를 못 따라가서다. 받는 쪽만 늘려도 쓰는 쪽이 느리면 버리는 양은 그대로다.' },
    { q: '새 서비스에 Jaeger를 붙이는데, 노드마다 jaeger-agent를 띄우라는 옛 문서를 받았다. 어떻게 하는가?',
      o: ['jaeger-agent 1.57을 노드마다 띄운다', '앱 SDK의 출구를 UDP 6831로 맞춘다', 'OTLP로 collector 4317에 보내고, 노드 중계가 필요하면 OTel Collector를 둔다'], a: 2,
      why: 'jaeger-agent와 Jaeger 클라이언트는 폐기됐다. v1.35부터 collector가 OTLP를 직접 받고, v2도 같은 포트로 받는다.' },
  ];

  R.page({ title: 'Jaeger 파이프라인', scenes: [s1, s2, s3, s4, s5, s6], quiz, summary, review });
})();
