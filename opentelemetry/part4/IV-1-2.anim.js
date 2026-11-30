/* IV-1-2 Jaeger — Trace 백엔드 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: span 이 OTLP(4317·4318)로 Jaeger collector 에 들어가 저장소에 쌓이고, query(16686)가 trace_id 로 꺼내 waterfall 로 그린다.
 * 숫자: 페이지 코드·데이터만 (TRACE 의 span 시작·길이 ms, 포트, 5s·10s·500ms·10%, 샤드 3·복제 1). */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, zone, dbIcon, cross, check, clock, browser, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 페이지의 데모 trace (checkout 요청 하나를 이루는 span 들)
  const TRACE = [
    { svc: 'frontend', op: 'GET /checkout', start: 0, dur: 120, depth: 0 },
    { svc: 'api', op: 'POST /order', start: 12, dur: 96, depth: 1 },
    { svc: 'api', op: 'db.query INSERT', start: 20, dur: 38, depth: 2 },
    { svc: 'api', op: 'cache.get', start: 60, dur: 10, depth: 2 },
    { svc: 'payment', op: 'charge', start: 74, dur: 30, depth: 2 },
  ];
  const TID = '4bf92f3577b34da6a3ce929d0e0e4736', TSHORT = '4bf92f…4736';
  function note(x, y, s, op, a) { return tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {})); }
  function part(cx, cy, w, h, name, desc, o) { o = o || {}; const g = card(cx, cy, w, h, { rx: 10, stroke: o.stroke || INK, sw: o.sw || 2.2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, desc ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: o.stroke || INK, class: 'mono' }, g);
    if (desc) tx(0, 17, desc, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT }, g); return g; }
  function svcs(x, ys, o) { o = o || {}; ['frontend', 'api', 'payment'].forEach((s, i) => pill(x, ys[i], s, MUT, o.s ?? 1, { mono: true, fs: 13.5 })); }
  function portTag(x, y, s, col, sc) { card(x, y, tw(s, 13.5) + 18, 26, { rx: 6, stroke: col, sw: 2, fill: PANEL, text: s, fs: 13.5, mono: true, fw: 800, color: col, s: sc }); }

  // ---------- 1. 아키텍처 ----------
  const A = { x: 250, y: 70, w: 500, h: 260, cy: 210 };
  const PX = { col: 350, sto: 500, qry: 650 };
  function s1(t, c) { const { k, u } = c;
    if (k === 4) {   // 프로덕션 분리
      lbl(480, 40, '프로덕션: 쓰기와 읽기를 따로 늘린다', 1, { 'font-size': 17 });
      svcs(80, [140, 210, 280]);
      for (let i = 0; i < 3; i++) part(290, 140 + i * 70, 150, 52, 'collector', null, { stroke: ACC, s: pop(u, 0.2 + i * 0.25) });
      dbIcon(520, 220, 'ES · Cassandra', { s: pop(u, 0.9) });
      part(740, 210, 140, 56, 'query', null, { stroke: INFO, s: pop(u, 1.2) });
      for (let i = 0; i < 3; i++) grow(368, 140 + i * 70, 470, 210, E(u, 1.0, 1.5), ACC, { sw: 2 });
      grow(568, 215, 668, 210, E(u, 1.4, 1.8), INFO, { sw: 2 });
      note(290, 370, '수집량↑ → collector만', fade(u, 1.8), { 'text-anchor': 'middle', fill: ACC });
      note(740, 370, '조회↑ → query만', fade(u, 2.0), { 'text-anchor': 'middle', fill: INFO }); return; }
    if (k === 5) {   // Jaeger v2
      lbl(480, 40, 'Jaeger v2 — OpenTelemetry Collector 위의 단일 바이너리', 1, { 'font-size': 17 });
      zone(70, 70, 820, 210, 'jaegertracing/jaeger 2.x', { fill: SOFT, stroke: ACC, sw: 2, color: ACC });
      [['receivers', 'otlp', 190], ['processors', 'batch', 400], ['exporters', '저장소로', 610]].forEach(([a, b, x], i) => { const s = pop(u, 0.3 + i * 0.3);
        card(x, 160, 170, 64, { rx: 10, stroke: INK, s }); tx(x, 152, a, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.4 + i * 0.3) });
        mono(x, 176, b, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.4 + i * 0.3) });
        if (i) grow(x - 125, 160, x - 87, 160, E(u, 0.6 + i * 0.3, 0.9 + i * 0.3), ACC); });
      card(800, 160, 130, 64, { rx: 10, stroke: INFO, s: pop(u, 1.3), text: 'query·UI\n:16686', fs: 14, color: INFO });
      portTag(110, 125, '4317', ACC, pop(u, 0.5)); portTag(110, 195, '4318', ACC, pop(u, 0.6));
      ['collector', 'query', 'all-in-one'].forEach((r, i) => pill(300 + i * 180, 340, r, INK, pop(u, 1.7 + i * 0.2), { mono: true, fs: 14.5 }));
      note(480, 392, '역할은 같은 바이너리의 설정으로 고른다', fade(u, 2.3), { 'text-anchor': 'middle', fill: MUT }); return; }
    // all-in-one 컨테이너
    zone(A.x, A.y, A.w, A.h, 'jaegertracing/all-in-one:1.60', { fill: SOFT, stroke: INK, sw: 2, color: INK });
    const sp = (i) => (k === 0 ? pop(u, 0.4 + i * 0.4) : 1);
    part(PX.col, A.cy, 130, 70, 'collector', '수집·검증', { stroke: ACC, s: sp(0) });
    part(PX.sto, A.cy, 130, 70, k >= 2 ? 'memory' : 'storage', 'span 보관', { stroke: k >= 2 ? WARN : INK, s: sp(1) });
    part(PX.qry, A.cy, 130, 70, 'query', '조회 API·UI', { stroke: INFO, s: sp(2) });
    if (k === 0) note(500, 368, '세 요소를 한 프로세스로 — 로컬 개발용', fade(u, 1.8), { 'text-anchor': 'middle', fill: MUT });
    svcs(90, [150, 210, 270], { s: k === 0 ? 0 : 1 });
    if (k >= 1) { const on = k === 1 ? u > 0.8 : true;
      card(PX.col, 116, 230, 30, { rx: 15, stroke: on ? GOOD : OFF, fill: on ? GOODBG : PANEL, sw: 2, text: 'COLLECTOR_OTLP_ENABLED', fs: 13.5, mono: true, fw: 700, color: on ? GOOD : MUT });
      if (on) for (let i = 0; i < 3; i++) dot([[140, 150 + i * 60], [PX.col - 66, A.cy]], ((t * 0.6 + i / 3) % 1), ACC, 6); }
    if (k >= 1) { grow(PX.col + 66, A.cy, PX.sto - 66, A.cy, 1, MUT); grow(PX.qry - 66, A.cy, PX.sto + 66, A.cy, 1, MUT); }
    if (k === 2) { const n = Math.round(E(u, 0.2, 1.4) * 8), gone = u > 1.9;
      cells(PX.sto - 62, 262, Array(8).fill(''), { w: 12, h: 22, gap: 3, style: (i) => (i < n && !gone ? { stroke: WARN, fill: WARNBG } : { stroke: GRID, op: 0.4 }) });
      if (gone) { tx(PX.sto + 44, 300, '↻ 재시작', { 'font-size': 15, 'font-weight': 800, fill: BAD }); note(PX.sto, 350, 'trace가 전부 사라진다', fade(u, 2.0), { 'text-anchor': 'middle', fill: BAD }); } }
    if (k === 3) { portTag(A.x, 160, '4317', ACC, pop(u, 0.3)); portTag(A.x, 260, '4318', ACC, pop(u, 0.5));
      tx(A.x - 30, 300, '쓰기 입구', { 'font-size': 14, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
      portTag(A.x + A.w, A.cy, '16686', INFO, pop(u, 0.9));
      browser(860, A.cy, 150, 110, 'Jaeger UI', { s: pop(u, 1.2) });
      grow(A.x + A.w + 34, A.cy, 783, A.cy, E(u, 1.2, 1.6), INFO);
      tx(860, 314, '읽기 입구', { 'font-size': 14, 'font-weight': 700, fill: INFO, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      const hb = (t % 1); el('circle', { cx: PX.qry, cy: 120, r: 6 + hb * 10, fill: 'none', stroke: GOOD, 'stroke-width': 2, opacity: 1 - hb });
      mono(PX.qry, 104, 'healthcheck 10s', { 'font-size': 13.5, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 1.8) }); } }

  // ---------- 2. Collector → Jaeger ----------
  const P2 = { rx: 260, px: 450, ex: 640, y: 210, jx: 850 };
  function s2(t, c) { const { k, u } = c;
    zone(170, 70, 570, 280, 'OTel Collector', { fill: SOFT, stroke: GRID, sw: 1.5 });
    svcs(80, [150, 210, 270]);
    part(P2.rx, P2.y, 140, 64, 'otlp', 'receiver', { stroke: ACC, s: k === 0 ? pop(u, 0.2) : 1 });
    portTag(P2.rx - 50, 150, 'grpc :4317', ACC, k === 0 ? pop(u, 0.6) : 1); portTag(P2.rx + 10, 276, 'http :4318', ACC, k === 0 ? pop(u, 0.8) : 1);
    if (k === 0) { for (let i = 0; i < 3; i++) dot([[140, 150 + i * 60], [P2.rx - 70, P2.y]], ((t * 0.6 + i / 3) % 1), ACC, 6);
      note(P2.rx, 330, '0.0.0.0에 열어 어떤 SDK 든 받는다', fade(u, 1.4), { 'text-anchor': 'middle', fill: MUT, 'font-size': 14 }); }
    const jaeger = (op, name) => { card(P2.jx, P2.y, 150, 90, { rx: 10, stroke: INFO, sw: 2.4, fill: INFOBG, op }); tx(P2.jx, P2.y - 6, name || 'Jaeger', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: INFO, opacity: op });
      mono(P2.jx, P2.y + 18, name ? ':4317' : 'jaeger:4317', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: op }); };
    if (k >= 1) { part(P2.ex, P2.y, 150, 64, 'otlp/jaeger', 'exporter', { stroke: INFO, s: k === 1 ? pop(u, 0.2) : 1 });
      if (k !== 4) jaeger(k === 1 ? fade(u, 0.6) : 1);
      grow(P2.ex + 77, P2.y, P2.jx - 77, P2.y, k === 1 ? E(u, 0.8, 1.3) : 1, INFO); }
    if (k === 1) { card(P2.ex, 120, 170, 30, { rx: 6, stroke: BAD, sw: 1.8, fill: BADBG, text: 'jaeger exporter', fs: 13.5, mono: true, color: BAD, s: pop(u, 1.2) });
      el('line', { x1: P2.ex - 80, y1: 120, x2: P2.ex + 80, y2: 120, stroke: BAD, 'stroke-width': 2.5, opacity: fade(u, 1.6) });
      note(P2.ex, 300, 'tls insecure — 데모용', fade(u, 1.9), { 'text-anchor': 'middle', fill: WARN, 'font-size': 14 }); }
    if (k >= 2) { part(P2.px, P2.y, 120, 64, 'batch', 'processor', { stroke: WARN, s: k === 2 ? pop(u, 0.2) : 1 }); }
    if (k === 2) { const n = Math.floor((t % 1.5) / 1.5 * 6);
      for (let i = 0; i < n; i++) el('rect', { x: P2.px - 48 + i * 17, y: P2.y + 42, width: 13, height: 13, rx: 3, fill: WARN });
      clock(P2.px, 120, 16, (t % 1.5) / 1.5, WARN, 'timeout 5s');
      note(P2.px, 330, '모았다가 5초마다 한 번에', fade(u, 1.2), { 'text-anchor': 'middle', fill: MUT, 'font-size': 14 }); }
    if (k >= 3) { const f = k === 3 ? E(u, 0.2, 1.4) : 1;
      grow(P2.rx + 72, P2.y, lerp(P2.rx + 72, P2.px - 62, clamp(f * 2)), P2.y, clamp(f * 2) > 0 ? 1 : 0, ACC, { sw: 3 });
      if (f > 0.5) grow(P2.px + 62, P2.y, P2.ex - 77, P2.y, clamp(f * 2 - 1), ACC, { sw: 3 });
      if (k === 3) { mono(455, 104, 'traces: [otlp] → [batch] → [otlp/jaeger]', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.4) });
        for (let i = 0; i < 4; i++) dot([[140, 210], [P2.rx, P2.y], [P2.ex, P2.y], [P2.jx - 75, P2.y]], ((t * 0.4 + i / 4) % 1), ACC, 5); } }
    if (k === 4) { const sw = E(u, 0.4, 1.4);
      jaeger(1 - sw); if (sw > 0.05) { card(P2.jx, P2.y + 110 * (1 - sw), 150, 90, { rx: 10, stroke: GOOD, sw: 2.4, fill: GOODBG, op: sw });
        tx(P2.jx, P2.y + 110 * (1 - sw) - 6, '다른 백엔드', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: GOOD, opacity: sw });
        mono(P2.jx, P2.y + 110 * (1 - sw) + 18, 'exporter 한 줄', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: sw }); }
      card(80, 360, 130, 30, { rx: 15, stroke: GOOD, sw: 2, fill: GOODBG, text: '앱 재배포 0', fs: 14, color: GOOD, s: pop(u, 1.6) }); } }

  // ---------- 3. 저장소 ----------
  function s3(t, c) { const { k, u } = c;
    part(170, 200, 160, 64, 'jaeger-collector', null, { stroke: ACC, s: k === 0 ? pop(u, 0.3) : 1 });
    if (k === 0) { ['collector', 'storage', 'query'].forEach((s, i) => pill(340 + i * 160, 120, s, i ? MUT : ACC, pop(u, 0.3 + i * 0.2), { mono: true, fs: 13.5, op: i ? 1 - 0.6 * E(u, 1.0, 1.8) : 1 }));
      note(520, 180, 'all-in-one을 풀고 collector만 따로', fade(u, 1.6), { 'text-anchor': 'middle', fill: MUT });
      for (let i = 0; i < 3; i++) dot([[40, 200], [88, 200]], ((t * 0.8 + i / 3) % 1), ACC, 6);
      note(170, 290, '쓰기 부하만 맡는다', fade(u, 2.0), { 'text-anchor': 'middle', fill: ACC }); return; }
    portTag(170, 150, ':4317', ACC, 1);
    const esIn = k === 1 ? E(u, 0.8, 1.5) : 1;
    if (k === 1 && esIn < 1) part(470, 200, 120, 56, 'memory', null, { stroke: WARN, op: 1 - E(u, 0.2, 0.7) });
    dbIcon(470, 200, 'Elasticsearch', { s: esIn, stroke: GOOD });
    grow(252, 200, 420, 200, esIn, ACC);
    for (let i = 0; i < 3; i++) dot([[252, 200], [420, 200]], ((t * 0.7 + i / 3) % 1), ACC, 5);
    if (k === 1) { mono(470, 300, 'es:9200', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 1.2) });
      card(720, 150, 220, 34, { rx: 17, stroke: GOOD, sw: 2, fill: GOODBG, text: '재시작해도 남는다', fs: 14.5, color: GOOD, s: pop(u, 1.4) });
      card(720, 200, 220, 34, { rx: 17, stroke: GOOD, sw: 2, fill: GOODBG, text: '태그 검색·필터에 강하다', fs: 14.5, color: GOOD, s: pop(u, 1.7) }); }
    if (k === 2) {   // 별칭·롤오버·샤드
      pill(470, 82, 'jaeger-span-write', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
      ['jaeger-span-000001', 'jaeger-span-000002'].forEach((n, i) => { const s = pop(u, 0.5 + i * 0.6), x = 690 + i * 0;
        card(740, 110 + i * 50, 210, 34, { rx: 6, stroke: i ? ACC : OFF, sw: 2, text: n, fs: 13.5, mono: true, color: i ? ACC : MUT, s }); });
      grow(540, 82, 632, 160, E(u, 1.2, 1.6), ACC); el('line', { x1: 540, y1: 82, x2: 632, y2: 110, stroke: OFF, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', opacity: fade(u, 0.6) });
      tx(740, 210, '롤오버: 쓰기 별칭이 새 인덱스로', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) });
      const gx = 600, gy = 270; tx(gx, gy - 8, '샤드 3 · 복제 1', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.6) });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const s = pop(u, 1.8 + (r * 3 + i) * 0.08);
        card(gx + 30 + i * 62, gy + 26 + r * 44, 52, 34, { rx: 5, stroke: r ? INFO : GOOD, sw: 2, fill: r ? INFOBG : GOODBG, text: (r ? 'R' : 'P') + i, fs: 14, mono: true, color: r ? INFO : GOOD, s }); }
      mono(170, 300, 'ES_USE_ALIASES', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.3) });
      tx(170, 322, 'es-rollover init 먼저', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.6) }); }
    if (k >= 3) { const s = k === 3 ? pop(u, 0.3) : 1;
      part(780, 200, 140, 64, 'jaeger-query', null, { stroke: INFO, s }); portTag(780, 254, ':16686', INFO, s);
      grow(722, 205, 520, 205, k === 3 ? E(u, 0.6, 1.2) : 1, INFO, { dash: '6 5' });
      if (k === 3) { note(620, 140, '같은 ES를 읽기 전용으로', fade(u, 1.2), { 'text-anchor': 'middle', fill: INFO, 'font-size': 14.5 });
        mono(780, 310, 'ES_USE_ALIASES', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.6) });
        tx(780, 332, 'collector와 같게', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.7) }); } }
    if (k === 4) { for (let i = 1; i < 3; i++) part(170, 200 + i * 70, 160, 50, 'jaeger-collector', null, { stroke: ACC, s: pop(u, 0.3 + i * 0.3) });
      note(170, 100, '수집량↑', fade(u, 0.3), { 'text-anchor': 'middle', fill: ACC });
      note(780, 100, '조회량은 그대로', fade(u, 1.2), { 'text-anchor': 'middle', fill: INFO });
      card(480, 380, 520, 36, { rx: 18, stroke: INK, sw: 2, text: '부하 특성이 다른 쪽만 따로 늘린다', fs: 15, s: pop(u, 1.8) }); } }

  // ---------- 4. trace_id 조회 ----------
  const SPCOL = [INFO, ACC, BAD, WARN, GOOD];
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { terminal(60, 70, 840, 130, ['$ kubectl logs deploy/api | grep ERROR'], Math.min(1, E(u, 0.1, 0.6)), { title: 'api 로그', fs: 14 });
      if (u > 0.6) R.spans(76, 136, [["{'level':'error','trace_id':'", { fill: 'var(--term)' }], [TID, { fill: u > 1.2 ? 'var(--warn)' : 'var(--term)', 'font-weight': 800, 'text-decoration': u > 1.2 ? 'underline' : null }], ["', ...}", { fill: 'var(--term)' }]], { 'font-size': 14, opacity: fade(u, 0.6) });
      const x0 = 76 + tw("{'level':'error','trace_id':'", 14);
      const f = E(u, 1.5, 2.3); card(lerp(x0 + tw(TID, 14) / 2, 480, f), lerp(136, 290, f), tw(TID, 15) + 30, 40, { rx: 8, stroke: WARN, sw: 2.4, fill: WARNBG, text: TID, fs: 15, mono: true, fw: 800, color: INK, op: fade(u, 1.5) });
      note(480, 350, '이 32자가 조사의 시작점', fade(u, 2.3), { 'text-anchor': 'middle', fill: WARN }); return; }
    if (k === 1) { mono(60, 70, 'GET :16686/api/traces/' + TSHORT, { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.1) });
      mono(60, 104, "jq '.spans[] | {op, ms: duration/1000}'", { 'font-size': 14, fill: MUT, opacity: fade(u, 0.4) });
      TRACE.forEach((s, i) => { const y = 150 + i * 48, s2 = pop(u, 0.6 + i * 0.25);
        card(330, y, 520, 38, { rx: 6, stroke: GRID, sw: 1.5, s: s2 });
        mono(90, y + 5, '{ op: "' + s.op + '"', { 'font-size': 14.5, opacity: fade(u, 0.7 + i * 0.25) });
        mono(560, y + 5, 'ms: ' + s.dur + ' }', { 'font-size': 14.5, 'font-weight': 700, fill: s.dur === 38 ? BAD : INK, 'text-anchor': 'end', opacity: fade(u, 0.7 + i * 0.25) }); });
      note(780, 200, 'span 5개', fade(u, 2.0), { 'text-anchor': 'middle', 'font-size': 17 });
      tx(780, 226, 'duration은 μs → ÷1000', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) }); return; }
    if (k === 2) { browser(480, 220, 700, 300, null, { s: 1 });
      [['Service', 'api'], ['Operation', 'POST /order'], ['Min Duration', '200ms'], ['Limit', '20']].forEach(([a, b], i) => { const y = 130 + i * 56;
        tx(180, y + 5, a, { 'font-size': 15, 'font-weight': 700, fill: MUT, opacity: fade(u, 0.3 + i * 0.3) });
        el('rect', { x: 360, y: y - 16, width: 320, height: 34, rx: 6, fill: PANEL, stroke: INK, 'stroke-width': 1.8, opacity: fade(u, 0.3 + i * 0.3) });
        mono(376, y + 6, b.slice(0, Math.round(b.length * E(u, 0.4 + i * 0.3, 0.8 + i * 0.3))), { 'font-size': 15, 'font-weight': 700 }); });
      card(760, 320, 150, 40, { rx: 8, stroke: INFO, fill: INFO, text: 'Find Traces', fs: 15, color: PANEL, s: pop(u, 1.8) });
      sub(480, 400, 'UI 검색창도 같은 /api/traces?service=…&minDuration=… 를 부른다', fade(u, 2.0), { 'font-size': 14 }); return; }
    if (k === 3) { const ax = R.axes(260, 90, 640, 250, { x: [0, 120], y: [0, 5], xt: [0, 30, 60, 90, 120], xl: 'ms' });
      tx(260, 70, 'trace ' + TSHORT + ' · 120ms', { 'font-size': 15, 'font-weight': 800 });
      TRACE.forEach((s, i) => { const y = 100 + i * 48, w = (ax.X(s.start + s.dur) - ax.X(s.start)) * E(u, 0.2 + i * 0.3, 0.7 + i * 0.3), hot = s.dur === 38;
        mono(40 + s.depth * 16, y + 22, s.op, { 'font-size': 14, fill: hot ? BAD : INK, 'font-weight': hot ? 800 : 500 });
        el('rect', { x: ax.X(s.start), y: y + 4, width: Math.max(0, w), height: 28, rx: 4, fill: SPCOL[i], opacity: hot ? 1 : 0.55 });
        if (w > 5) mono(ax.X(s.start) + w + 6, y + 23, s.dur + 'ms', { 'font-size': 13.5, 'font-weight': 700, fill: hot ? BAD : MUT }); });
      if (u > 2.0) el('rect', { x: ax.X(20) - 4, y: 192, width: ax.X(58) - ax.X(20) + 8, height: 44, rx: 6, fill: 'none', stroke: BAD, 'stroke-width': 3 }); return; }
    // k4: 서비스를 넘어 같은 trace_id
    const nodes = [['frontend', 140], ['api', 480], ['payment', 820]];
    nodes.forEach(([n, x], i) => part(x, 200, 150, 60, n, null, { stroke: SPCOL[i * 2 % 5], s: pop(u, 0.2 + i * 0.3) }));
    grow(217, 200, 403, 200, E(u, 0.6, 1.1), MUT); grow(557, 200, 743, 200, E(u, 1.0, 1.5), MUT);
    const f = E(u, 0.8, 2.2), x = lerp(140, 820, f);
    card(x, 130, tw(TSHORT, 14) + 24, 30, { rx: 15, stroke: WARN, sw: 2, fill: WARNBG, text: TSHORT, fs: 14, mono: true, fw: 800, color: INK });
    note(480, 320, '모든 서비스가 같은 trace_id를 전파한다', fade(u, 2.0), { 'text-anchor': 'middle' });
    sub(480, 350, '프런트에서 결제까지 요청 하나를 끝까지 따라간다', fade(u, 2.2), { 'font-size': 14 }); }

  // ---------- 5. tail sampling ----------
  // 14개 trace: e = 에러, s = 500ms 초과, n = 정상 (정상 10개 중 1개만 10% 로 남는 모습)
  const TILES = ['n', 'e', 'n', 'n', 's', 'n', 'n', 'e', 'n', 'n', 's', 'n', 'n', 'n'];
  const KEEP_N = 5;  // 정상 중 남는 하나의 번호
  function tile(x, y, kind, o) { o = o || {}; const col = kind === 'e' ? BAD : kind === 's' ? WARN : MUT;
    card(x, y, 46, 40, { rx: 6, stroke: col, sw: 2, fill: kind === 'e' ? BADBG : kind === 's' ? WARNBG : PANEL, text: kind === 'e' ? 'ERR' : kind === 's' ? 'slow' : '', fs: 13.5, mono: true, fw: 700, color: col, op: o.op, s: o.s }); }
  function s5(t, c) { const { k, u } = c;
    zone(40, 60, 520, 170, 'tail_sampling 버퍼', { fill: SOFT, stroke: GRID, sw: 1.5 });
    zone(620, 60, 300, 330, '저장 (Elasticsearch)', { fill: SOFT, stroke: GOOD, sw: 2, color: GOOD });
    const kept = (kind, i) => (kind === 'e' && k >= 1) || (kind === 's' && k >= 2) || (kind === 'n' && i === KEEP_N && k >= 3);
    const when = (kind) => (kind === 'e' ? 1 : kind === 's' ? 2 : 3);
    let slot = 0;
    TILES.forEach((kind, i) => { const bx = 86 + (i % 7) * 70, by = 118 + Math.floor(i / 7) * 62;
      if (k === 0) { tile(bx, by, kind, { s: pop(u, 0.2 + i * 0.08) }); return; }
      if (kept(kind, i)) { const my = slot++, tx0 = 680 + (my % 4) * 60, ty0 = 120 + Math.floor(my / 4) * 56, f = when(kind) === k ? E(u, 0.3, 1.3) : 1;
        tile(lerp(bx, tx0, f), lerp(by, ty0, f), kind); return; }
      const dropped = k >= 3 && kind === 'n', f = dropped && k === 3 ? E(u, 0.8, 1.8) : dropped ? 1 : 0;
      if (f < 1) tile(bx, by + f * 30, kind, { op: 1 - f }); });
    if (k === 0) { clock(510, 260, 22, E(u, 0.3, 2.4), WARN); mono(470, 268, 'decision_wait 10s', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' });
      note(60, 300, 'trace가 끝날 때까지 모았다가 통째로 판단', fade(u, 1.6), { fill: MUT, 'font-size': 14.5 }); }
    const rules = [['keep-errors', 'status_code = ERROR', BAD], ['keep-slow', 'latency > 500ms', WARN], ['sample-rest', 'probabilistic 10%', MUT]];
    rules.forEach(([n, d, cl], i) => { if (k < i + 1) return; const y = 270 + i * 44, s = k === i + 1 ? pop(u, 0.1) : 1;
      card(300, y, 500, 36, { rx: 18, stroke: cl, sw: 2, s }); mono(70, y + 5, n, { 'font-size': 14.5, 'font-weight': 800, fill: cl, opacity: Math.min(1, s) });
      mono(250, y + 5, d, { 'font-size': 14.5, opacity: Math.min(1, s) }); });
    if (k === 3) note(300, 410, '정상 10개 중 1개만 남는다', fade(u, 1.9), { 'text-anchor': 'middle', fill: MUT, 'font-size': 14 });
    if (k === 4) { [['보존 기간(ILM/TTL)', '오래된 것 자동 삭제'], ['카디널리티', '/users/{id}로 템플릿']].forEach(([a, b], i) => { const s = pop(u, 0.8 + i * 0.4);
        card(770, 290 + i * 50, 270, 40, { rx: 8, stroke: INK, sw: 1.8, s }); tx(650, 295 + i * 50, a, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.9 + i * 0.4) });
        tx(890, 295 + i * 50, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 0.9 + i * 0.4) }); });
      note(770, 260, '에러·느린 요청은 전부, 정상은 일부', fade(u, 0.3), { 'text-anchor': 'middle', fill: GOOD, 'font-size': 14 }); } }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'Jaeger가 collector와 query를 나눠 두는 까닭은 무엇인가?',
      o: ['쓰기(수집)와 읽기(조회)의 부하 특성이 달라 따로 늘리기 위해', 'query가 span을 압축해 저장하기 때문에', 'collector가 UI를 그리느라 무겁기 때문에'], a: 0,
      why: '수집량이 늘면 collector만, 조회가 몰리면 query만 늘린다. all-in-one은 셋을 한 프로세스로 묶은 개발용이다.' },
    { q: 'OTel Collector에서 Jaeger로 trace를 보낼 때 쓰는 exporter는 무엇인가?',
      o: ['jaeger exporter로 thrift 전송', 'prometheus exporter', 'otlp exporter를 jaeger:4317로'], a: 2,
      why: 'Jaeger는 OTLP를 직접 받으므로 전용 jaeger exporter는 폐기됐다. 일반 otlp exporter를 jaeger:4317로 향하게 한다.' },
    { q: 'SPAN_STORAGE_TYPE=memory로 둔 Jaeger를 운영에 쓰면 무슨 일이 생기나?',
      o: ['검색이 느려질 뿐 데이터는 남는다', '재시작이나 OOM 때 trace가 전부 사라진다', 'span을 받지 못한다'], a: 1,
      why: 'memory는 프로세스 메모리에만 담는다. 운영은 Elasticsearch나 Cassandra에 두고 롤오버·보존 기간을 건다.' },
    { q: '에러 로그 한 줄에서 느린 구간을 찾는 순서로 맞는 것은?',
      o: ['서비스맵 → 로그 → trace_id', '로그의 trace_id → Jaeger 조회 → waterfall에서 긴 span', 'Jaeger 검색 → 로그 → 메트릭'], a: 1,
      why: '로그의 trace_id로 /api/traces/{id}를 열면 span 5개가 waterfall로 그려지고 db.query INSERT 38ms가 병목으로 보인다.' },
    { q: '이 tail_sampling 설정에서 끝까지 저장되지 않을 수 있는 trace는 무엇인가?',
      o: ['정상으로 빨리 끝난 요청', 'status_code가 ERROR인 요청', '500ms를 넘긴 요청'], a: 0,
      why: '에러와 500ms 초과는 정책이 전부 남긴다. 나머지 정상 요청만 10% 확률로 솎아낸다.' },
  ];

  const summary = [
    'Jaeger는 collector가 받고, 저장소에 쌓고, query가 trace_id로 꺼내 보여 준다.',
    'Collector에서 Jaeger로는 전용 exporter 대신 otlp exporter를 jaeger:4317로 보낸다.',
    '운영 저장소는 Elasticsearch나 Cassandra이고, 롤오버와 보존 기간을 꼭 건다.',
    'tail sampling으로 에러와 느린 요청은 다 남기고 정상 요청은 10%만 남긴다.',
  ];
  const review = [
    { q: 'Jaeger를 재배포했더니 어제까지의 trace가 하나도 안 보인다. 먼저 확인할 것은?',
      o: ['SPAN_STORAGE_TYPE이 memory 인지', 'UI 포트가 16686 인지', 'batch timeout이 5s 인지'], a: 0,
      why: 'memory 저장소는 재시작하면 모든 trace가 사라진다. 운영에서는 Elasticsearch 같은 바깥 저장소를 쓴다.' },
    { q: '트래픽이 늘자 ES 디스크 비용이 계속 오른다. 장애 조사에 필요한 trace는 지키면서 줄이는 방법은?',
      o: ['head 샘플링으로 앞부분만 보고 1%만 남긴다', 'collector를 한 대로 줄인다', 'tail_sampling으로 에러·느린 요청은 남기고 나머지만 솎는다'], a: 2,
      why: 'tail 샘플링은 trace가 끝난 뒤 결과를 보고 고른다. 에러와 500ms 초과는 남기고 정상만 10%로 줄인다.' },
    { q: 'UI 조회가 몰릴 때마다 span 수집이 늦어진다. 구조를 어떻게 바꾸나?',
      o: ['collector와 query를 따로 배포해 각각 늘린다', 'all-in-one을 더 큰 서버로 옮긴다', 'OTLP 대신 HTTP로만 받는다'], a: 0,
      why: '같은 ES를 바라보는 query를 따로 두면 조회가 몰려도 collector의 쓰기 경로는 영향을 받지 않는다.' },
  ];

  R.page({ title: 'Jaeger — 받고, 쌓고, 꺼내 보기', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
