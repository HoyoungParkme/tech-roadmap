/* V-2-1 OpenTelemetry 마이그레이션 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, G, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, cross, check } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  function comp(cx, cy, w, h, name, o) { o = o || {}; const col = o.stroke || ACC, g = G(cx, cy, o.s, o.op);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: o.fill || PANEL, stroke: col, 'stroke-width': o.sw || 2.4, 'stroke-dasharray': o.dash }, g);
    tx(0, o.sub ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.color || INK, class: o.mono ? 'mono' : null }, g);
    if (o.sub) tx(0, 16, o.sub, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: 'mono' }, g); return g; }
  const flow = (route, t, n, col, r, sp) => { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.6) + i / n) % 1), col, r || 5); };
  const typed = (x, y, s, frac, a) => { const n = Math.round(s.length * clamp(frac)); if (n > 0) mono(x, y, s.slice(0, n), a); };
  // 비스듬히 찍히는 도장
  function stamp(cx, cy, s, col, sc) { if (sc <= 0) return; const g = G(cx, cy, sc); g.setAttribute('transform', `translate(${cx} ${cy}) rotate(-8) scale(${sc})`);
    const w = tw(s, 15) + 26; el('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 6, fill: PANEL, stroke: col, 'stroke-width': 2.8 }, g);
    tx(0, 6, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: col }, g); }

  // ── 1. 예전 방식: jaeger_client → agent(UDP 6831) → collector
  const APP = [150, 170], AGT = [330, 280], COL = [640, 200], ESP = [860, 200];
  function s1(t, c) { const { k, u } = c;
    el('rect', { x: 40, y: 90, width: 380, height: 250, rx: 14, fill: SOFT, stroke: GRID, 'stroke-width': 1.8 }); tx(56, 114, 'pod: checkout-api', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    comp(APP[0], APP[1], 170, 64, 'app', { sub: 'jaeger_client', stroke: k === 0 ? BAD : INK });
    if (k === 0) { stamp(APP[0] + 160, APP[1] + 8, '2022 retired', BAD, pop(u, 0.6)); sub(480, 390, '보안 패치도 새 기능도 더 없다', fade(u, 1.4), { fill: BAD, 'font-weight': 700 }); }
    comp(AGT[0], AGT[1], 150, 56, 'jaeger-agent', { sub: 'sidecar', stroke: k >= 2 ? WARN : GRID, color: k >= 2 ? INK : MUT, s: k === 2 ? pop(u, 0.2) : 1 });
    comp(COL[0], COL[1], 160, 64, 'collector', { sub: ':14250', stroke: k >= 3 ? ACC : GRID });
    dbIcon(ESP[0], ESP[1], 'storage', { op: k >= 3 ? 1 : 0.35 });
    // 샘플러: 들어온 요청 전부 통과
    if (k === 1) { pill(APP[0], 60, "sampler: const · param 1", ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
      for (let i = 0; i < 10; i++) { const x = 254 + i * 16, on = u > 0.5 + i * 0.15; el('circle', { cx: x, cy: 170, r: 6, fill: on ? ACC : PANEL, stroke: ACC, 'stroke-width': 1.5 }); }
      mono(330, 210, '10 / 10 기록 = 100%', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: ACC, opacity: fade(u, 2.0) }); }
    if (k >= 2) { el('line', { x1: APP[0], y1: APP[1] + 32, x2: AGT[0] - 40, y2: AGT[1] - 28, stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      flow([[APP[0], APP[1] + 32], [AGT[0] - 40, AGT[1] - 28]], t, 2, WARN, 4.5, 0.6);
      mono(170, 300, 'UDP 6831', { 'font-size': 14, 'font-weight': 800, fill: WARN }); mono(170, 320, 'jaeger.thrift', { 'font-size': 13.5, fill: MUT }); }
    if (k >= 3) { grow(AGT[0] + 76, AGT[1], COL[0] - 82, COL[1] + 10, k === 3 ? E(u, 0.2, 0.8) : 1, MUT, {}); grow(COL[0] + 82, COL[1], ESP[0] - 48, ESP[1], k === 3 ? E(u, 0.5, 1.0) : 1, MUT, {});
      flow([[AGT[0] + 76, AGT[1]], [COL[0] - 82, COL[1] + 10]], t, 2, ACC, 4.5, 0.5); }
    if (k === 3) { pill(APP[0] + 120, 60, 'config.initialize_tracer()', INK, pop(u, 0.3), { mono: true, fs: 13.5 }); }
    if (k === 4) { const ps = ['패치 없음', 'thrift 독자 포맷', 'agent 운영 부담', 'OTel 생태계 단절'];
      ps.forEach((s, i) => card(150 + i * 220, 390, 200, 40, { rx: 20, text: s, fs: 14.5, stroke: BAD, color: BAD, s: pop(u, 0.2 + i * 0.3) })); } }

  // ── 2. OTel SDK 부품 사슬
  const CH = [[110, 'Resource'], [290, 'TracerProvider'], [480, 'BatchSpanProcessor'], [690, 'OTLPSpanExporter']], CY = 220;
  function s2(t, c) { const { k, u } = c;
    const show = [k >= 1, k >= 1, k >= 3, k >= 2];
    if (k === 0) { const out = E(u, 0.2, 1.0); comp(480, lerp(220, 120, out), 200, 50, 'jaeger_client', { mono: true, stroke: BAD, color: BAD, op: 1 - out * 0.6 }); if (out > 0.9) cross(590, 120, 12, pop(u, 1.0));
      ['trace', 'Resource', 'TracerProvider', 'BatchSpanProcessor', 'OTLPSpanExporter'].forEach((s, i) => pill(110 + i * 185, 300, s, ACC, pop(u, 1.1 + i * 0.2), { mono: true, fs: 13.5 }));
      sub(480, 360, 'opentelemetry-sdk 다섯 조각으로 갈아 끼운다', fade(u, 2.2), { fill: INK, 'font-weight': 700 }); return; }
    CH.forEach(([x, n], i) => { if (!show[i]) return; const s = (k === 1 && i < 2) ? pop(u, 0.2 + i * 0.4) : (k === 2 && i === 3) || (k === 3 && i === 2) ? pop(u, 0.2) : 1;
      comp(x, CY, i === 2 ? 200 : 170, 56, n, { fs: 14, mono: true, s, stroke: i === 0 ? INFO : ACC }); });
    if (show[0]) { grow(195, CY, 205, CY, 1, MUT, {}); }
    if (show[2]) { grow(375, CY, 380, CY, 1, MUT, {}); grow(580, CY, 605, CY, 1, MUT, {}); } else if (show[3]) el('path', { d: `M375,${CY} Q480,${CY - 70} 605,${CY}`, fill: 'none', stroke: GRID, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
    if (k >= 1) { const s = k === 1 ? pop(u, 1.2) : 1; pill(170, CY - 66, 'service.name = checkout-api', INFO, s, { mono: true, fs: 13.5 }); }
    if (k >= 2) { comp(880, CY, 130, 56, 'collector', { sub: ':4317', s: k === 2 ? pop(u, 0.6) : 1 }); grow(775, CY, 814, CY, k === 2 ? E(u, 0.8, 1.2) : 1, ACC, {});
      if (k === 2) { comp(780, 330, 150, 44, 'jaeger-agent', { dash: '5 4', stroke: OFF, color: MUT, fs: 14 }); cross(860, 330, 11, pop(u, 1.4)); sub(780, 372, 'UDP 6831 경유 없음', fade(u, 1.6), { fill: INK, 'font-weight': 700 }); } }
    if (k === 3) { // 배치: span 이 통에 차고 한 번에 나간다
      const n = Math.floor(lerp(0, 16, E(u, 0.2, 1.6)));
      for (let i = 0; i < 16; i++) el('rect', { x: 400 + (i % 8) * 20, y: 270 + Math.floor(i / 8) * 20, width: 16, height: 16, rx: 3, fill: i < n ? ACC : PANEL, stroke: GRID });
      fly(560, 290, 830, CY, seg(u, 1.8, 2.6), '배치 1번 전송', {});
      mono(480, 340, 'max_export_batch_size 512 · schedule_delay 5000ms (SDK 기본)', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.6) }); }
    if (k === 4) { el('rect', { x: 0, y: 270, width: 960, height: 150, fill: PANEL });
      tx(60, 300, '실행 결과 (collector 대신 메모리 exporter로 받아 봄)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      const g = E(u, 0.3, 1.2); el('rect', { x: 60, y: 316, width: 520 * g, height: 30, rx: 5, fill: ACC, opacity: 0.85 }); mono(72, 336, 'checkout-api  POST /checkout', { 'font-size': 14, 'font-weight': 700, fill: PANEL, opacity: g > 0.8 ? 1 : 0 });
      [['http.method', 'POST'], ['order.id', 'ord-1024']].forEach(([a, b], i) => { mono(620, 330 + i * 26, a + ' = ', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.2 + i * 0.3) }); mono(760, 330 + i * 26, b, { 'font-size': 14.5, 'font-weight': 800, fill: INK, opacity: fade(u, 1.2 + i * 0.3) }); });
      sub(320, 384, 'start_as_current_span · set_attribute만 쓴다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); } }

  // ── 3. collector 가 OTLP 를 직접 받는다
  const CB = [470, 200], PORTS = [['4317', 'OTLP gRPC', 130], ['4318', 'OTLP HTTP', 170], ['14250', 'model.proto', 230], ['14268', 'thrift HTTP', 270]];
  function s3(t, c) { const { k, u } = c;
    if (k === 5) { const g = E(u, 0.2, 1.0);
      el('rect', { x: 180, y: 60, width: 600, height: 200, rx: 14, fill: SOFT, stroke: ACC, 'stroke-width': 2.5, opacity: g });
      tx(200, 88, 'jaeger (v2 단일 바이너리) = OpenTelemetry Collector 기반', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: g });
      [['receivers', 'otlp :4317 / :4318'], ['processors', 'batch'], ['exporters', 'jaeger_storage']].forEach(([a, b], i) => { const s = pop(u, 0.6 + i * 0.3);
        comp(290 + i * 190, 170, 170, 64, a, { sub: b, s, fs: 15 }); if (i) grow(205 + i * 190 - 10, 170, 205 + i * 190 + 0, 170, E(u, 0.9 + i * 0.3, 1.1 + i * 0.3), ACC, {}); });
      const ev = [['jaeger-agent 마지막 판 1.62', 330, WARN], ['v1 수명 끝 2025-12-31', 640, BAD]];
      el('line', { x1: 160, y1: 330, x2: 800, y2: 330, stroke: MUT, 'stroke-width': 2 });
      ev.forEach(([s, x, col], i) => { const sc = pop(u, 1.6 + i * 0.35); el('circle', { cx: x, cy: 330, r: 8 * sc, fill: col }); tx(x, 362, s, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: col, opacity: Math.min(1, sc) }); });
      return; }
    comp(CB[0], CB[1], 240, 200, '', { stroke: k >= 1 ? ACC : INK, s: k === 0 ? pop(u, 0.2) : 1 }); tx(CB[0] + 76, CB[1] - 74, 'collector', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
    PORTS.forEach(([p, n, y], i) => { const otlp = i < 2, on = otlp ? k >= 1 && (k > 1 || u > 0.6 + i * 0.3) : true;
      el('rect', { x: CB[0] - 140, y: y - 14, width: 40, height: 28, rx: 5, fill: on ? (otlp ? ACC : PANEL) : PANEL, stroke: otlp ? ACC : GRID, 'stroke-width': 2 });
      mono(CB[0] - 92, y + 5, p, { 'font-size': 14, 'font-weight': 800, fill: otlp ? (on ? ACC : MUT) : MUT });
      tx(CB[0] - 40, y + 5, n, { 'font-size': 13.5, fill: MUT }); });
    if (k === 0) { comp(850, 320, 140, 50, 'query', { s: pop(u, 0.5), stroke: INFO }); pill(CB[0], 40, 'strategy: production', ACC, pop(u, 0.8), { mono: true }); }
    dbIcon(850, 180, 'elasticsearch', { op: k === 0 ? fade(u, 0.4) : 1 });
    if (k === 1) pill(CB[0], 40, 'collector.otlp.enabled: true', ACC, pop(u, 0.2), { mono: true });
    // SDK 직결 vs agent 경로
    comp(110, 140, 130, 50, 'OTel SDK', { stroke: k >= 2 ? ACC : GRID, color: k >= 2 ? INK : MUT, fs: 14.5 });
    comp(110, 290, 130, 50, 'jaeger-agent', { sub: ':6831', stroke: OFF, color: MUT, dash: k >= 2 ? '5 4' : null, fs: 14 });
    if (k <= 1) { el('line', { x1: 175, y1: 290, x2: CB[0] - 142, y2: 230, stroke: GRID, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); flow([[175, 290], [CB[0] - 142, 230]], t, 2, OFF, 4.5, 0.5); }
    if (k >= 2) { grow(175, 140, CB[0] - 142, 130, k === 2 ? E(u, 0.2, 0.8) : 1, ACC, {}); grow(175, 150, CB[0] - 142, 170, k === 2 ? E(u, 0.4, 1.0) : 1, ACC, {});
      flow([[175, 140], [CB[0] - 142, 130]], t, 2, ACC, 4.5, 0.6);
      if (k === 2) { cross(110, 290, 16, pop(u, 1.3)); sub(110, 340, '사이드카가 필요 없다', fade(u, 1.5), { fill: INK, 'font-weight': 700 }); } }
    if (k >= 3) { grow(CB[0] + 122, CB[1] - 20, 800, 180, k === 3 ? E(u, 0.2, 0.8) : 1, MUT, {}); flow([[CB[0] + 122, CB[1] - 20], [800, 180]], t, 2, ACC, 4.5, 0.6);
      if (k === 3) { pill(850, 270, 'storage.type: elasticsearch', INK, pop(u, 0.4), { mono: true, fs: 13.5 }); sub(850, 310, '저장 계층은 그대로', fade(u, 1.2), { fill: INK, 'font-weight': 700 }); } }
    if (k === 4) { const items = [['포트 4317 / 4318 열기', true], ['SDK endpoint → :4317', true], ['jaeger-agent 걷어내기', false], ['jaeger.thrift 경로 폐기', false]];
      el('rect', { x: 610, y: 250, width: 330, height: 168, rx: 12, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      items.forEach(([s, ok], i) => { const y = 280 + i * 30, op = fade(u, 0.2 + i * 0.35);
        el('rect', { x: 630, y: y - 13, width: 22, height: 22, rx: 4, fill: PANEL, stroke: ok ? GOOD : MUT, 'stroke-width': 2, opacity: op });
        if (ok && u > 0.5 + i * 0.35) check(641, y - 2, 7, pop(u, 0.5 + i * 0.35));
        tx(664, y + 4, s, { 'font-size': 14.5, 'font-weight': 700, fill: ok ? INK : MUT, opacity: op }); });
      sub(775, 406, '뒤 두 줄은 전 서비스 전환 뒤', fade(u, 1.8), { fill: WARN, 'font-weight': 700 }); } }

  // ── 4. 혼용 기간: 두 헤더
  const SV = [[150, 'svc-a', 'jaeger-client'], [480, 'svc-b', 'OTel SDK'], [810, 'svc-c', 'jaeger-client']];
  function s4(t, c) { const { k, u } = c;
    if (k <= 1) { SV.forEach(([x, n, lib], i) => comp(x, 110, 170, 60, n, { sub: lib, stroke: i === 1 ? ACC : WARN }));
      if (k === 0) { pill(300, 220, 'traceparent  (W3C)', ACC, pop(u, 0.3), { mono: true }); pill(660, 220, 'uber-trace-id  (Jaeger)', WARN, pop(u, 0.7), { mono: true });
        sub(480, 270, 'TraceContextTextMapPropagator · JaegerPropagator', fade(u, 1.3), { fill: INK, 'font-weight': 700 }); }
      if (k === 1) { grow(235, 110, 395, 110, E(u, 0.2, 0.7), WARN, {}); grow(565, 110, 725, 110, E(u, 0.9, 1.4), ACC, {});
        mono(315, 92, 'uber-trace-id', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700 }); mono(645, 86, 'traceparent', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.0) }); mono(645, 100, '+ uber-trace-id', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 1.1) });
        tx(60, 186, '실행 결과 (opentelemetry-sdk 1.45.2)', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.2) });
        typed(60, 214, 'traceparent   = 00-c80bbfc0404b54b1e4247849737d4f60-8121d4e41980dcca-03', seg(u, 1.3, 2.0), { 'font-size': 13.5, fill: ACC });
        typed(60, 238, 'uber-trace-id = c80bbfc0404b54b1e4247849737d4f60:8121d4e41980dcca:0…0:03', seg(u, 1.5, 2.2), { 'font-size': 13.5, fill: WARN });
        // 두 경우 비교
        [['Composite', '같은 trace? True', GOOD, 1], ['W3C만', '같은 trace? False → 두 조각', BAD, 0]].forEach(([a, b, col, one], i) => { const y = 300 + i * 56, op = fade(u, 1.9 + i * 0.3);
          tx(60, y + 6, a, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: op });
          if (one) el('rect', { x: 190, y: y - 10, width: 420, height: 22, rx: 4, fill: col, opacity: 0.8 * op });
          else { el('rect', { x: 190, y: y - 10, width: 200, height: 22, rx: 4, fill: WARN, opacity: 0.8 * op }); el('rect', { x: 410, y: y - 10, width: 200, height: 22, rx: 4, fill: INFO, opacity: 0.8 * op }); }
          mono(630, y + 6, b, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: op }); }); }
      return; }
    if (k === 2) { tx(260, 80, 'Jaeger tag', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: WARN }); tx(700, 80, 'OTel attribute', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: ACC });
      [['http.method', 'POST'], ['order.id', 'ord-1024']].forEach(([key, v], i) => { const y = 140 + i * 70;
        card(260, y, 260, 48, { rx: 8, text: key + ' = ' + v, fs: 15, mono: true, stroke: WARN, s: pop(u, 0.2 + i * 0.3) });
        grow(392, y, 568, y, E(u, 0.7 + i * 0.3, 1.2 + i * 0.3), ACC, {});
        card(700, y, 260, 48, { rx: 8, text: key + ' = ' + v, fs: 15, mono: true, stroke: ACC, s: pop(u, 1.1 + i * 0.3) }); });
      pill(480, 320, "저장된 쿼리: http.method=POST", GOOD, pop(u, 1.9), { mono: true }); check(670, 320, 10, pop(u, 2.1));
      sub(480, 370, '키를 바꾸지 않아야 대시보드가 그대로 돈다', fade(u, 2.2), { fill: INK, 'font-weight': 700 }); return; }
    const traps = [['propagator 불일치', 'trace가 두 조각'], ['agent 조기 제거', '옛 서비스 span 유실'], ['tag 키 불일치', '저장된 쿼리 깨짐'], ['OTLP 버전', 'collector가 받는지 확인']];
    traps.forEach(([a, b], i) => { const x = 250 + (i % 2) * 460, y = 140 + Math.floor(i / 2) * 150, s = pop(u, 0.2 + i * 0.35);
      card(x, y, 400, 110, { rx: 12, stroke: i < 2 ? BAD : WARN, sw: 2.5, s });
      if (s > 0.6) { mono(x - 170, y - 18, (i + 1) + '', { 'font-size': 24, 'font-weight': 800, fill: i < 2 ? BAD : WARN }); tx(x - 140, y - 12, a, { 'font-size': 17, 'font-weight': 800 }); tx(x - 140, y + 20, b, { 'font-size': 14.5, fill: MUT }); } }); }

  // ── 5. 전후 비교
  const ROWS = [['instrumentation', 'jaeger-client', 'opentelemetry-sdk'], ['wire_format', 'jaeger.thrift', 'OTLP'], ['transport', 'UDP 6831 · agent', 'gRPC 4317 / HTTP 4318'], ['propagation', 'uber-trace-id', 'W3C traceparent'], ['vendor_lock', 'high', 'low']];
  function s5(t, c) { const { k, u } = c;
    if (k === 3) { const st = ['collector OTLP 열기', '서비스별 OTel 교체', 'composite propagator', 'agent · thrift 제거'];
      st.forEach((s, i) => { const x = 130 + i * 233, sc = pop(u, 0.2 + i * 0.4); el('circle', { cx: x, cy: 180, r: 26 * sc, fill: i === 3 ? BAD : ACC });
        mono(x, 187, String(i + 1), { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: PANEL, opacity: Math.min(1, sc) });
        tx(x, 240, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.4) });
        if (i < 3) grow(x + 32, 180, x + 200, 180, E(u, 0.5 + i * 0.4, 0.9 + i * 0.4), MUT, {}); });
      sub(480, 320, '걷어내는 일은 맨 마지막, 모든 서비스가 옮긴 뒤', fade(u, 2.0), { fill: INK, 'font-weight': 700 }); return; }
    tx(400, 52, 'before', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: WARN }); tx(740, 52, 'after', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: k >= 1 ? 1 : 0.3 });
    ROWS.forEach(([n, a, b], i) => { const y = 92 + i * 56, aOp = k === 0 ? fade(u, 0.2 + i * 0.3) : 1;
      mono(40, y + 5, n, { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
      card(400, y, 260, 42, { rx: 8, text: a, fs: 14.5, mono: true, stroke: WARN, op: aOp, color: i === 4 ? BAD : INK });
      const flip = i < 3 ? (k === 1 ? E(u, 0.3 + i * 0.4, 0.8 + i * 0.4) : k > 1 ? 1 : 0) : (k === 2 ? E(u, 0.3 + (i - 3) * 0.5, 0.8 + (i - 3) * 0.5) : 0);
      if (flip > 0) { const g = G(740, y, 1); g.setAttribute('transform', `translate(740 ${y}) scale(1 ${flip})`); card(0, 0, 260, 42, { rx: 8, text: b, fs: 14.5, mono: true, stroke: ACC, p: g, color: i === 4 ? GOOD : INK }); } });
    if (k === 2) ['자동 계측(HTTP · DB)', 'metrics · logs도 같은 파이프'].forEach((s, i) => pill(330 + i * 300, 396, s, GOOD, pop(u, 1.6 + i * 0.3), { fs: 14 })); }

  const quiz = [
    { q: '새 서비스에 jaeger-client를 넣으면 안 되는 가장 큰 까닭은 무엇인가?',
      o: ['UDP가 TCP보다 느려서', '2022년에 은퇴해 패치와 새 기능이 더는 없어서', 'Jaeger UI가 thrift를 읽지 못해서'], a: 1,
      why: 'Jaeger 클라이언트는 2022년에 은퇴했고 Jaeger 프로젝트도 OpenTelemetry SDK를 권한다. 지금 넣으면 곧 다시 바꿔야 한다.' },
    { q: 'OTel SDK에서 Jaeger UI 서비스 목록에 뜨는 이름은 어디서 오나?',
      o: ['Resource의 service.name', 'OTLPSpanExporter의 endpoint', 'span 이름 POST /checkout'], a: 0,
      why: 'Resource.create로 service.name을 넣은 TracerProvider가 만든 span에 그 이름이 붙는다. 실행해 보면 checkout-api로 찍힌다.' },
    { q: 'collector가 OTLP를 직접 받게 되면서 필요 없어지는 것은 무엇인가?',
      o: ['저장소 elasticsearch', 'jaeger-query', 'UDP 6831을 받던 jaeger-agent 사이드카'], a: 2,
      why: 'SDK가 4317(gRPC)이나 4318(HTTP)로 collector에 곧장 보낸다. agent는 1.62가 마지막 판이다.' },
    { q: '옛 서비스가 uber-trace-id만 보낼 때, 새 서비스가 W3C propagator만 쓰면 어떻게 되나?',
      o: ['trace가 두 조각으로 갈린다', '헤더를 자동으로 번역한다', 'collector가 이어 붙인다'], a: 0,
      why: 'W3C propagator는 uber-trace-id를 읽지 못해 새 trace를 시작한다. 실행 결과도 같은 trace인지 묻는 값이 False였다.' },
    { q: '안전한 전환 순서에서 맨 마지막에 할 일은 무엇인가?',
      o: ['collector OTLP 포트 열기', 'jaeger-agent와 thrift 경로 걷어내기', 'composite propagator 등록'], a: 1,
      why: '옛 서비스가 하나라도 남아 있으면 agent가 필요하다. 모든 서비스가 옮긴 뒤에 걷어낸다.' },
  ];

  const summary = [
    'Jaeger 클라이언트는 2022년에 은퇴했다. 계측은 OpenTelemetry SDK가 맡고 Jaeger는 저장과 조회만 맡는다.',
    'SDK는 Resource에 service.name을 넣고, span을 배치로 묶어 OTLP로 collector 4317에 곧장 보낸다.',
    '섞여 쓰는 동안에는 composite propagator로 traceparent와 uber-trace-id를 함께 다뤄 trace를 잇는다.',
    'agent와 thrift는 모든 서비스가 옮긴 뒤 걷어낸다. Jaeger v1은 2025년 12월 31일에 수명이 끝났다.',
  ];
  const review = [
    { q: 'svc-b만 OTel로 옮겼더니 svc-a에서 시작한 요청이 Jaeger에서 두 trace로 갈려 보인다. 먼저 볼 것은?',
      o: ['svc-b의 전역 propagator 설정', 'collector의 4318 포트', 'ES 인덱스 보존 기간'], a: 0,
      why: 'svc-a는 uber-trace-id만 보낸다. svc-b가 W3C만 읽으면 새 trace를 시작하므로 JaegerPropagator를 묶은 composite가 필요하다.' },
    { q: '전환을 서두르려고 jaeger-agent 사이드카를 먼저 지웠더니 일부 서비스의 span이 사라졌다. 왜인가?',
      o: ['OTLP가 agent를 거쳐야 해서', 'collector가 thrift만 받아서', '아직 jaeger-client로 UDP 6831에 보내는 서비스가 남아서'], a: 2,
      why: '옛 클라이언트는 agent에만 보낸다. agent 제거는 모든 서비스가 OTel SDK로 옮긴 뒤 마지막에 한다.' },
    { q: '백엔드를 Jaeger에서 다른 OTLP 백엔드로 바꾸자는 말이 나왔다. OTel로 옮긴 서비스에서 바꿀 곳은?',
      o: ['모든 span의 set_attribute 호출', 'OTLP exporter가 보내는 endpoint', 'service.name 값'], a: 1,
      why: '계측 코드는 표준 API만 쓰므로 그대로 둔다. 보내는 곳만 바꾸면 되는 것이 벤더 중립의 이득이다.' },
  ];

  R.page({ title: 'OpenTelemetry 마이그레이션', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
