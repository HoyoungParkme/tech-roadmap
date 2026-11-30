/* I-2-2 Instrumentation (계측) — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 자동 계측이 채운 폭포수와 빈 구간 → 수동 span 으로 메우기 → SDK 부품을 이어 OTLP 로 보내기 → traceparent 로 서비스 잇기 → 계측 함정.
 * 숫자·ID 는 페이지 코드와 python opentelemetry-sdk 1.45.2 실행 결과(traceparent, parent ID, 루프 span 1,001개)에서만 읽는다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, cells, server } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통: 요청 하나의 폭포수 ----------
  const WX = 340, WW = 560, RY = (i) => 168 + i * 54;
  const ROWS = [['GET /checkout', 0, 1, 'FastAPI'], ['SELECT cart', 0.05, 0.22, 'psycopg2'], ['GET pricing/quote', 0.3, 0.28, 'requests'], ['calc_discount()', 0.62, 0.3, '']];
  function row(i, f, o) { o = o || {}; if (f <= 0) return; const [name, a, w, by] = ROWS[i], y = RY(i), x0 = WX + a * WW;
    if (!o.nolabel) tx(WX - 14, y + 5, (i ? '└ ' : '') + name, { 'font-size': 15, 'font-weight': 700, class: 'mono', 'text-anchor': 'end', fill: o.col || INK, opacity: o.op ?? 1 });
    if (o.gap) { el('rect', { x: x0, y: y - 13, width: w * WW, height: 26, rx: 4, fill: 'none', stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: f });
      for (let x = x0 + 6; x < x0 + w * WW - 4; x += 12) el('line', { x1: x, y1: y + 11, x2: x + 8, y2: y - 11, stroke: BAD, 'stroke-width': 1.2, opacity: 0.5 * f }); return; }
    el('rect', { x: x0, y: y - 13, width: Math.max(3, w * WW * f), height: 26, rx: 4, fill: o.fill || (i === 0 ? INFO : ACC), opacity: 0.88 * (o.op ?? 1) });
    if (by && f > 0.95 && !o.noBy) { const inside = a + w > 0.9; mono(inside ? x0 + w * WW - 8 : x0 + w * WW + 8, y + 5, by, { 'font-size': 13.5, fill: inside ? PANEL : MUT, 'text-anchor': inside ? 'end' : 'start', 'font-weight': inside ? 700 : 400, opacity: o.op ?? 1 }); } }
  function libs(u, k, x0) { ['FastAPI', 'psycopg2', 'requests'].forEach((n, i) => { const x = (x0 || 200) + i * 230, on = k >= 1, a = k === 1 ? fade(u, 0.3 + i * 0.4) : on ? 1 : 0;
      card(x, 66, 150, 42, { rx: 10, text: n, fs: 15, fw: 800, stroke: on ? ACC : OFF, color: on ? INK : MUT, s: k === 0 ? pop(u, 0.2 + i * 0.25) : 1 });
      if (a > 0) { el('rect', { x: x - 84, y: 36, width: 168, height: 60, rx: 14, fill: 'none', stroke: ACC, 'stroke-width': 2.5, 'stroke-dasharray': '7 4', opacity: a });
        mono(x, 114, '.instrument()', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, 'text-anchor': 'middle', opacity: a }); } }); }

  // =========================================================
  // 1. 자동 계측 — 라이브러리 호출을 가로채 span 을 만든다
  // =========================================================
  function s1(t, c) { const { k, u } = c;
    libs(u, k);
    if (k === 0) { card(480, 250, 360, 90, { rx: 12, stroke: GRID, sw: 1.5, dash: '6 5' });
      mono(480, 244, 'span 0개', { 'font-size': 22, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      sub(480, 272, 'import만 했다 · 계측은 아직 꺼져 있다', fade(u, 1.3), { 'font-size': 14.5 }); return; }
    if (k === 1) { pill(480, 220, '코드 수정 0줄', GOOD, pop(u, 1.6), { fs: 16 });
      sub(480, 266, '라우트 · SQL · 외부 HTTP 호출을 monkey-patch로 가로챈다', fade(u, 1.9), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    for (let i = 0; i < 3; i++) row(i, k === 2 ? E(u, 0.3 + i * 0.45, 0.9 + i * 0.45) : 1);
    if (k === 2) { fly(40, RY(0), WX, RY(0), seg(u, 0.05, 0.4), 'GET /checkout', { mono: true, fill: INFO });
      sub(620, 380, '내가 짠 코드는 그대로 · span은 자동으로 자식까지', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 3) { row(3, E(u, 0.3, 0.9), { gap: true, col: BAD });
      pill(WX + 0.77 * WW, RY(3) + 40, '계측 공백 · 순수 파이썬', BAD, pop(u, 1.0), { fs: 14 });
      sub(480, 400, '뼈대는 잡혔지만 할인 계산 시간은 안 보인다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); } }

  // =========================================================
  // 2. 수동 계측 — 빈 구간을 직접 span 으로 감싼다
  // =========================================================
  function s2(t, c) { const { k, u } = c;
    pill(200, 60, 'tracer("checkout-service")', ACC, k === 0 ? pop(u, 0.3) : 1, { mono: true, fs: 14.5 });
    for (let i = 0; i < 3; i++) row(i, 1, { op: 0.75 });
    const err = k === 3 && u > 0.9;
    if (k === 0) { row(3, 1, { gap: true, col: BAD }); sub(WX + 0.77 * WW, RY(3) + 40, '아직 비어 있다', fade(u, 0.8), { fill: BAD, 'font-weight': 700 }); return; }
    const f = k === 1 ? E(u, 0.6, 1.6) : 1, x0 = WX + 0.62 * WW, x1 = x0 + 0.3 * WW;
    if (k === 1) { row(3, 1, { gap: true, col: BAD, op: 1 - f, nolabel: true });
      const bf = E(u, 0.2, 0.6); el('path', { d: `M${x0 - 6},${RY(3) - 22} h-8 v44 h8 M${x1 + 6},${RY(3) - 22} h8 v44 h-8`, fill: 'none', stroke: INFO, 'stroke-width': 2.5, opacity: bf });
      mono(x0 - 14, RY(3) - 28, 'with start_as_current_span(...)', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: bf }); }
    tx(WX - 14, RY(3) + 5, '└ calc_discount', { 'font-size': 15, 'font-weight': 700, class: 'mono', 'text-anchor': 'end', fill: err ? BAD : INFO });
    el('rect', { x: x0, y: RY(3) - 13, width: 0.3 * WW * f, height: 26, rx: 4, fill: err ? BAD : WARN, opacity: 0.9 });
    if (k === 1 && f > 0.95) mono(x0 + 8, RY(3) + 5, '수동', { 'font-size': 13.5, 'font-weight': 800, fill: PANEL });
    if (k >= 2) { [['discount.rule = BLACK_FRIDAY', 0], ['cart.item_count = len(cart)', 1]].forEach(([s0, j]) => {
        card(560, 70 + j * 36, tw(s0, 13.5) + 26, 28, { rx: 14, text: s0, fs: 13.5, mono: true, stroke: INFO, color: INFO, fill: INFOBG, s: k === 2 ? pop(u, 0.4 + j * 0.4) : 1 }); });
      if (k === 2) { el('path', { d: `M${x0 + 40},${RY(3) - 14} C ${x0 + 40},120 680,140 680,124`, fill: 'none', stroke: INFO, 'stroke-width': 1.8, 'stroke-dasharray': '4 4', opacity: fade(u, 1.0) });
        sub(780, 400, 'UI에서 "BLACK_FRIDAY만 느린가?" 를 거르는 검색 키', fade(u, 1.6), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); } }
    if (k === 3) { mono(x0, RY(3) - 22, 'total < 0', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.3) });
      pill(WX + 160, RY(3) + 46, 'StatusCode.ERROR · "negative total"', BAD, pop(u, 1.0), { mono: true, fs: 13.5 }); } }

  // =========================================================
  // 3. SDK 조립 — provider → batch → OTLP exporter → Jaeger :4317
  // =========================================================
  const SL = { res: 110, prov: 300, batch: 520, exp: 720, jg: 880 }, LY = 190;
  const SCATTER = { res: [140, 330], prov: [330, 360], batch: [560, 330], exp: [760, 360] };
  function part(key, text, at, s, col) { const [x, y] = at; card(x, y, key === 'batch' ? 190 : 160, 50, { rx: 10, text, fs: 14, fw: 800, mono: true, stroke: col || INK, color: col || INK, s }); }
  function placeOf(key, f) { const [sx, sy] = SCATTER[key]; return [lerp(sx, SL[key], f), lerp(sy, LY, f)]; }
  function s3(t, c) { const { k, u } = c;
    const fRes = k === 1 ? E(u, 0.2, 0.9) : k > 1 ? 1 : 0, fProv = k === 1 ? E(u, 0.5, 1.2) : k > 1 ? 1 : 0,
      fExp = k === 2 ? E(u, 0.2, 0.9) : k > 2 ? 1 : 0, fBat = k === 3 ? E(u, 0.2, 0.9) : k > 3 ? 1 : 0;
    const s0 = k === 0 ? (key, i) => pop(u, 0.2 + i * 0.25) : () => 1;
    part('res', 'Resource', placeOf('res', fRes), s0('res', 0), fRes > 0.9 ? ACC : MUT);
    part('prov', 'TracerProvider', placeOf('prov', fProv), s0('prov', 1), fProv > 0.9 ? ACC : MUT);
    part('batch', 'BatchSpanProcessor', placeOf('batch', fBat), s0('batch', 2), fBat > 0.9 ? ACC : MUT);
    part('exp', 'OTLPSpanExporter', placeOf('exp', fExp), s0('exp', 3), fExp > 0.9 ? ACC : MUT);
    if (k === 0) { sub(480, 90, 'import만 한 부품 네 개', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      sub(480, 116, 'span은 아직 아무 데도 안 나간다', fade(u, 1.5), { 'font-size': 14.5 }); return; }
    if (fRes > 0.9 && fProv > 0.9) { el('line', { x1: SL.res + 80, y1: LY, x2: SL.prov - 80, y2: LY, stroke: ACC, 'stroke-width': 3 });
      mono(SL.res, LY - 40, 'service.name = "checkout-service"', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: k === 1 ? fade(u, 1.3) : 0.7 }); }
    if (k >= 2) { card(SL.jg, LY, 120, 64, { rx: 10, text: 'Jaeger\n:4317', fs: 14.5, stroke: INFO, color: INFO, s: k === 2 ? pop(u, 0.8) : 1 });
      el('line', { x1: SL.exp + 82, y1: LY, x2: SL.jg - 62, y2: LY, stroke: INFO, 'stroke-width': 3, opacity: k === 2 ? fade(u, 1.0) : 1 });
      if (k === 2) mono(SL.exp, LY + 54, 'endpoint="http://jaeger:4317"', { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 1.2) }); }
    if (k >= 3) { el('line', { x1: SL.prov + 82, y1: LY, x2: SL.batch - 97, y2: LY, stroke: ACC, 'stroke-width': 3, opacity: fBat });
      el('line', { x1: SL.batch + 97, y1: LY, x2: SL.exp - 82, y2: LY, stroke: ACC, 'stroke-width': 3, opacity: fBat }); }
    if (k === 3) { // 두 길: 요청 스레드는 계속 흐르고, 내보내기는 따로
      tx(60, 300, '요청 스레드', { 'font-size': 14, 'font-weight': 700, fill: MUT }); tx(60, 360, '내보내기 스레드', { 'font-size': 14, 'font-weight': 700, fill: ACC });
      el('line', { x1: 180, y1: 296, x2: 900, y2: 296, stroke: GRID, 'stroke-width': 2 }); el('line', { x1: 180, y1: 356, x2: 900, y2: 356, stroke: GRID, 'stroke-width': 2 });
      for (let i = 0; i < 6; i++) dot([[180, 296], [900, 296]], (t * 0.9 + i / 6) % 1, INK, 5);
      const n = Math.floor(lerp(0, 8, E(u, 0.6, 1.8)));
      for (let i = 0; i < 8; i++) el('rect', { x: 440 + i * 20, y: 236, width: 16, height: 16, rx: 2, fill: i < n && u < 2.0 ? ACC : SOFT, stroke: ACC });
      fly(520, 356, 860, 356, seg(u, 2.0, 2.6), 'batch', { mono: true });
      sub(700, 400, '모아서 따로 보내니 응답 지연에 거의 영향이 없다', fade(u, 1.8), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
    if (k === 4) { const g = E(u, 0.2, 0.9);
      ['payment', 'cart', 'checkout'].forEach((n, i) => { const x = 200 + i * 120; card(x, 330, 104, 32, { rx: 16, text: 'tracer', fs: 13.5, mono: true, stroke: ACC, s: pop(u, 0.3 + i * 0.15) });
        el('line', { x1: x, y1: 314, x2: lerp(x, SL.prov, g), y2: lerp(314, LY + 26, g), stroke: ACC, 'stroke-width': 1.8, 'stroke-dasharray': '4 4' }); });
      mono(SL.prov, 104, 'trace.set_tracer_provider(provider)', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      // endpoint 만 바꾸면 개발 ↔ 운영
      const sw = Math.floor(t * 0.8) % 2 === 0 && u > 1.2;
      card(SL.jg, LY + 110, 150, 46, { rx: 10, text: sw ? 'Console' : 'Jaeger :4317', fs: 14.5, mono: true, stroke: sw ? MUT : INFO, color: sw ? MUT : INFO, s: pop(u, 1.2) });
      sub(SL.jg - 40, LY + 160, 'endpoint만 바꾼다', fade(u, 1.4), { fill: INK, 'font-weight': 700 }); } }

  // =========================================================
  // 4. 문맥 전파 — traceparent 헤더로 서비스 경계를 넘는다
  // =========================================================
  const TPV = '00-835546971af957245335e64af30864ac-bafb7b1e70e91162-03';
  function svc(x, name, s, col) { card(x, 70, 170, 50, { rx: 12, text: name, fs: 17, fw: 800, stroke: col || INK, color: col || INK, s }); }
  function s4(t, c) { const { k, u } = c;
    svc(130, 'checkout', 1, ACC); svc(830, 'pricing', 1, k >= 3 ? ACC : INK);
    el('line', { x1: 215, y1: 70, x2: 745, y2: 70, stroke: GRID, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' });
    pill(130, 124, 'inject(headers)', ACC, k === 0 ? pop(u, 0.4) : 1, { mono: true, fs: 14 });
    pill(830, 124, 'extract(headers)', INFO, k === 0 ? pop(u, 0.8) : 1, { mono: true, fs: 14 });
    if (k === 0) { sub(480, 110, '문맥 ↔ 헤더, 두 방향 함수', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      card(480, 300, 420, 60, { rx: 12, stroke: BAD, dash: '6 5', text: '전파를 빠뜨리면 pricing span이 고아가 된다', fs: 14.5, color: BAD, s: pop(u, 1.6) }); return; }
    // headers 상자
    const n = k === 1 ? Math.round(TPV.length * E(u, 0.5, 1.8)) : TPV.length;
    el('rect', { x: 40, y: 160, width: 500, height: 72, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
    mono(56, 186, 'headers = {"traceparent":', { 'font-size': 14 });
    mono(70, 214, TPV.slice(0, n) + (n === TPV.length ? '"}' : ''), { 'font-size': 13.5, 'font-weight': 700, fill: ACC });
    if (k === 1) { mono(540, 256, '실행 결과 · otel-sdk 1.45.2', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 1.9) });
      sub(290, 290, '끝 03 = sampled(01) + random(02) 플래그', fade(u, 2.2), { 'font-size': 14.5 }); return; }
    if (k === 2) { const g = R.G(lerp(300, 700, E(u, 0.3, 1.5)), 300, 1);
      el('rect', { x: -110, y: -34, width: 220, height: 68, rx: 8, fill: PANEL, stroke: ACC, 'stroke-width': 2 }, g);
      el('path', { d: 'M-110,-34 L0,-6 L110,-34', fill: 'none', stroke: GRID, 'stroke-width': 1.5 }, g);
      mono(0, 22, 'headers=headers', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC }, g);
      card(480, 386, 460, 40, { rx: 10, stroke: BAD, dash: '6 5', text: '이 인자를 빠뜨리면 전파가 통째로 끊긴다', fs: 14.5, color: BAD, s: pop(u, 1.8) }); return; }
    // k ≥ 3 : 받는 쪽에서 복원
    const cf = k === 3 ? E(u, 0.3, 1.2) : 1;
    el('rect', { x: 600, y: 160, width: 330, height: 72, rx: 10, fill: INFOBG, stroke: INFO, 'stroke-width': 2, opacity: cf });
    mono(616, 186, 'ctx = extract(request.headers)', { 'font-size': 13.5, 'font-weight': 700, fill: INFO, opacity: cf });
    mono(616, 214, 'trace 835546…64ac', { 'font-size': 14, opacity: fade(cf, 0.6) });
    if (k === 3) { fly(300, 256, 700, 256, seg(u, 0.1, 0.9), 'traceparent', { mono: true });
      sub(765, 300, '부모 문맥이 되살아난다 (같은 trace_id)', fade(u, 1.6), { fill: INFO, 'font-weight': 700 }); return; }
    // k === 4 : 실행 결과 트리
    tx(60, 280, '실행 결과 · 헤더를 실었을 때', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    card(200, 318, 280, 40, { rx: 8, text: 'checkout  span bafb7b1e…', fs: 14, mono: true, stroke: ACC, s: pop(u, 0.3) });
    grow(200, 340, 200, 368, E(u, 0.6, 0.9), ACC);
    card(250, 390, 330, 40, { rx: 8, text: 'quote  parent=bafb7b1e…', fs: 14, mono: true, stroke: ACC, s: pop(u, 0.9) });
    tx(560, 280, '헤더 없이 받았을 때', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.4) });
    card(740, 318, 330, 40, { rx: 8, text: 'quote  parent=None', fs: 14, mono: true, stroke: BAD, color: BAD, s: pop(u, 1.6) });
    mono(740, 368, 'trace be656515… (다른 trace)', { 'font-size': 14, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); }

  // =========================================================
  // 5. 계측 함정 — 과다 span, 고유값 태그
  // =========================================================
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { const n = Math.round(lerp(0, 1000, E(u, 0.2, 2.2)));
      tx(40, 50, 'for it in items:  with start_as_current_span("item")', { 'font-size': 14.5, class: 'mono', 'font-weight': 700, fill: BAD });
      const shown = Math.min(240, Math.round(n * 0.24));
      for (let i = 0; i < shown; i++) el('rect', { x: 40 + (i % 40) * 15, y: 72 + Math.floor(i / 40) * 15, width: 12, height: 12, rx: 2, fill: BAD, opacity: 0.75 });
      mono(700, 120, n.toLocaleString('en-US'), { 'font-size': 40, 'font-weight': 800, fill: BAD });
      tx(700, 150, 'item span 수 (items 1,000건)', { 'font-size': 14, fill: MUT, 'font-weight': 600 });
      sub(780, 200, '실행 결과: 부모 포함 1,001개', fade(u, 2.3), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      sub(330, 200, '한 칸 그림 = span 약 4개', fade(u, 1.0), { 'font-size': 13.5 });
      sub(480, 300, '오버헤드와 저장 비용이 반복 수만큼 늘어난다', fade(u, 2.0), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); return; }
    if (k === 1) { const f = E(u, 0.2, 1.0);
      for (let i = 0; i < 240; i++) { const x = lerp(40 + (i % 40) * 15, 330, f), y = lerp(72 + Math.floor(i / 40) * 15, 150, f); if (f < 0.98) el('rect', { x, y, width: 12, height: 12, rx: 2, fill: BAD, opacity: 0.75 * (1 - f) }); }
      card(330, 150, 300, 50, { rx: 10, text: 'process_items', fs: 17, mono: true, fw: 800, stroke: GOOD, s: pop(u, 0.9) });
      pill(330, 214, 'items.count = 1000', INFO, pop(u, 1.3), { mono: true, fs: 15 });
      mono(700, 120, '1', { 'font-size': 40, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.0) });
      tx(700, 150, 'span 수', { 'font-size': 14, fill: MUT, 'font-weight': 600, opacity: fade(u, 1.0) });
      sub(480, 300, '정보는 태그로 남고 span은 하나', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 2 || k === 3) { const good = k === 3;
      tx(60, 56, good ? '태그 order.tier · 인덱스' : '태그 order.id · 인덱스', { 'font-size': 15, 'font-weight': 800, fill: good ? GOOD : BAD });
      if (!good) { const n = Math.floor(lerp(1, 14, E(u, 0.2, 2.0)));
        for (let i = 0; i < n; i++) { const y = 74 + i * 22; el('rect', { x: 60, y, width: 360, height: 18, rx: 3, fill: BADBG, stroke: BAD, 'stroke-width': 1 });
          mono(70, y + 14, `order.id 값 #${i + 1}  → trace 1개`, { 'font-size': 13.5, fill: BAD }); }
        sub(700, 180, '요청마다 새 값 · 항목이 요청 수만큼', fade(u, 1.4), { 'font-size': 15, fill: BAD, 'font-weight': 700 });
        sub(700, 210, '저장·검색 비용이 그대로 치솟는다', fade(u, 1.8), { 'font-size': 14.5 }); return; }
      [['gold', 0], ['silver', 1]].forEach(([v, i]) => { const y = 80 + i * 40; el('rect', { x: 60, y, width: 360 * E(u, 0.2 + i * 0.3, 0.9 + i * 0.3), height: 30, rx: 4, fill: GOODBG, stroke: GOOD });
        mono(72, y + 21, `order.tier = ${v}`, { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.5 + i * 0.3) }); });
      sub(240, 190, '값 종류가 적다 · 검색에 쓰기 좋다', fade(u, 1.0), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      tx(520, 56, 'event · 시점 기록', { 'font-size': 15, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.0) });
      el('rect', { x: 520, y: 76, width: 400, height: 34, rx: 6, fill: WARNBG, stroke: WARN, 'stroke-width': 1.5, opacity: fade(u, 1.2) });
      mono(534, 98, 'order_received {"order.id": order.id}', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.3) });
      sub(720, 150, '고유 식별자는 add_event로', fade(u, 1.7), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); return; }
    // k === 4 : 원칙 — 경계·외부 호출·핵심 결정에만 span
    const stops = [['서비스 경계', 'GET /checkout', true], ['작은 함수', 'pick_rule()', false], ['외부 호출', 'pricing/quote', true], ['루프 안', 'handle(it)', false], ['핵심 결정', 'calc_discount', true]];
    el('line', { x1: 80, y1: 200, x2: lerp(80, 880, E(u, 0.1, 0.8)), y2: 200, stroke: INK, 'stroke-width': 3 });
    stops.forEach(([a, b, sp], i) => { const x = 100 + i * 190, s = pop(u, 0.5 + i * 0.3);
      if (sp) card(x, 200, 150, 54, { rx: 10, text: b, fs: 14, mono: true, fw: 800, stroke: ACC, fill: ACCBG, color: ACC, s });
      else el('circle', { cx: x, cy: 200, r: 9 * s, fill: OFF });
      tx(x, 152, a, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: sp ? ACC : MUT, opacity: fade(u, 0.6 + i * 0.3) });
      if (!sp) mono(x, 240, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.6 + i * 0.3) }); });
    pill(480, 300, 'span = 경계 · 외부 호출 · 핵심 결정', ACC, pop(u, 2.0), { fs: 15 });
    sub(480, 346, '나머지 세부는 태그와 event로 요약한다', fade(u, 2.3), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }

  const quiz = [
    { q: '자동 계측만 켰을 때 폭포수에 비어 있는 구간은 무엇인가?',
      o: ['FastAPI 라우트 처리', 'psycopg2로 보낸 SQL', '순수 파이썬 함수 calc_discount()'], a: 2,
      why: '자동 계측은 라이브러리 호출을 가로챌 뿐이다. 가로챌 라이브러리가 없는 calc_discount()는 span이 없다.' },
    { q: '수동 span에 discount.rule 태그를 붙이는 이유는 무엇인가?',
      o: ['UI에서 할인 규칙별로 trace를 찾고 거르기 위해', 'span 이름을 바꾸기 위해', 'span을 자동으로 끝내기 위해'], a: 0,
      why: '태그는 검색 키가 된다. discount.rule=BLACK_FRIDAY인 trace만 골라 그 규칙만 느린지 볼 수 있다.' },
    { q: 'BatchSpanProcessor를 끼우는 이유는 무엇인가?',
      o: ['span을 디스크에 저장하려고', 'span을 모아 별도 스레드에서 보내 요청 지연에 거의 영향을 주지 않으려고', '샘플링 비율을 정하려고'], a: 1,
      why: '요청 스레드는 span을 넘기고 바로 제 일을 한다. 전송은 내보내기 스레드가 배치로 맡는다.' },
    { q: 'pricing이 헤더에서 문맥을 복원하지 않고 span을 열면 어떻게 되는가?',
      o: ['같은 trace의 자식으로 붙는다', 'checkout span을 덮어쓴다', '새 trace_id를 가진 루트 span이 되어 trace가 끊긴다'], a: 2,
      why: '실행해 보면 헤더 없이 연 quote span은 parent가 None이고 trace_id도 checkout과 달랐다.' },
    { q: '1,000건을 도는 루프를 바르게 계측한 것은 무엇인가?',
      o: ['반복마다 span을 연다', '루프 전체를 span 하나로 묶고 items.count 태그를 단다', '각 항목의 order.id를 태그로 단다'], a: 1,
      why: '반복마다 span을 열면 실행 결과처럼 부모 포함 1,001개가 생긴다. 하나로 묶으면 span 1개에 개수 정보는 태그로 남는다.' },
  ];

  const summary = [
    '자동 계측은 HTTP와 DB 호출에 span을 붙여 주지만 순수 파이썬 로직은 비워 둔다.',
    '빈 구간은 with 블록으로 연 수동 span과 비즈니스 태그로 직접 메운다.',
    'SDK는 BatchSpanProcessor로 모아 OTLP 4317로 보내고, 서비스 경계는 traceparent로 잇는다.',
    '루프마다 span을 만들지 않고, 요청마다 바뀌는 고유값은 태그 대신 event로 남긴다.',
  ];
  const review = [
    { q: 'checkout과 pricing span이 Jaeger에서 서로 다른 trace로 보인다. 먼저 확인할 것은?',
      o: ['pricing 요청에 traceparent 헤더가 실렸는지', 'BatchSpanProcessor의 큐 크기', 'service.name 철자'], a: 0,
      why: '헤더가 없으면 pricing은 부모 문맥 없이 새 trace를 시작한다. inject한 headers를 요청에 실었는지부터 본다.' },
    { q: '자동 계측을 붙였는데 /checkout이 느린 이유가 폭포수에 보이지 않는다. 다음에 할 일은?',
      o: ['자동 계측을 끈다', '의심 가는 비즈니스 로직을 수동 span으로 감싸고 태그를 단다', '모든 루프 반복에 span을 단다'], a: 1,
      why: '자동 계측의 빈 구간이 병목일 수 있다. 수동 span으로 시간을 재고 태그로 조건을 나눠 본다.' },
    { q: '운영으로 옮기며 span을 콘솔 대신 Jaeger로 보내려 한다. 바꿀 곳은?',
      o: ['모든 start_as_current_span 호출', 'tracer 이름', 'exporter의 endpoint 설정'], a: 2,
      why: '계측 코드는 전역 provider만 쓴다. 파이프라인 끝의 exporter와 endpoint만 바꾸면 목적지가 바뀐다.' },
  ];

  R.page({ title: '계측 (Instrumentation)', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
