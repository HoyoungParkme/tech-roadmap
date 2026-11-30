/* II-1-1 Auto vs Manual Instrumentation — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 앱 프로세스 안 라이브러리 층(FastAPI·httpx·psycopg)과 트레이스 폭포(span 막대). 자동 span 은 INFO, 수동 span 은 ACC.
 * 숫자: 페이지 코드 값(checkout-api, collector:4317, 15000, card, gold)과 opentelemetry-sdk 1.45.2 로 코드를 다시 만든 실행 결과
 *   (자동 3 + 수동 2 = span 5개 · traceId 1개, 다시 던진 예외는 exception 이벤트 2개, end() 없는 span 은 exporter 도착 0개).
 *   traceparent 값과 막대 길이는 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통: 라이브러리 층 (왼쪽) ----------
  const LIBS = [['FastAPI', 'fastapi', 'server'], ['httpx', 'httpx', 'client'], ['psycopg', 'psycopg', 'db']];
  const LY = [128, 198, 268];
  function libs(o) { o = o || {};
    zone(24, 64, 420, 262, '앱 프로세스 · checkout-api', { fill: SOFT });
    card(300, 92, 96, 30, { rx: 6, text: 'app.py', fs: 13.5, mono: true, stroke: o.appHot ? GOOD : GRID, color: INK, sw: 1.8 });
    if (o.zero) mono(356, 97, o.zero, { 'font-size': 14, 'font-weight': 800, fill: GOOD });
    LIBS.forEach(([n, pk], i) => { const y = LY[i], hot = o.hot === i;
      card(110, y, 150, 44, { rx: 8, text: n, fs: 15, fw: 700, stroke: hot ? INFO : INK, fill: hot ? INFOBG : PANEL, sw: hot ? 3 : 2 });
      const s = o.instr ? o.instr(i) : 0;
      if (s > 0) { card(320, y, 210, 36, { rx: 18, text: 'instrumentation-' + pk, fs: 13.5, mono: true, fw: 700, stroke: INFO, color: INFO, fill: PANEL, s });
        el('line', { x1: 186, y1: y, x2: 214, y2: y, stroke: INFO, 'stroke-width': 2, 'stroke-dasharray': '4 3', opacity: s }); } }); }
  // 트레이스 폭포의 span 막대. col 색, u 로 자란다
  function bar(x, y, w, u, name, col, o) { o = o || {}; if (u <= 0) return; const h = o.h || 30;
    el('rect', { x, y: y - h / 2, width: Math.max(4, w * clamp(u)), height: h, rx: 6, fill: o.fill || (col === ACC ? ACCBG : col === BAD ? BADBG : INFOBG), stroke: col, 'stroke-width': 2 });
    if (u > 0.3) mono(x + 10, y + 5, name, { 'font-size': 14, 'font-weight': 700, fill: col === BAD ? BAD : INK, opacity: fade(u, 0.3, 0.3) });
    if (o.tag && u > 0.6) { const tg = o.tag; tx(x + w + 10, y + 5, tg, { 'font-size': 13.5, 'font-weight': 700, fill: col }); } }

  // ---------- 1. 자동 계측 ----------
  function s1(t, c) { const { k, u } = c;
    const instr = (i) => (k < 1 ? 0 : k === 1 ? pop(u, 0.8 + i * 0.35) : 1);
    libs({ instr, hot: k === 4 ? Math.min(2, Math.floor(seg(u, 0.3, 2.1) * 3)) : null, zero: k >= 5 ? '변경 0줄' : null, appHot: k >= 5 });
    if (k <= 3) { const lines = [['$ pip install opentelemetry-distro \\', null], ['    opentelemetry-exporter-otlp', null], ['$ opentelemetry-bootstrap -a install', null], ['$ export OTEL_SERVICE_NAME=checkout-api', null], ['$ opentelemetry-instrument uvicorn app:app', null]];
      const shown = k === 0 ? lerp(0, 2, E(u, 0.2, 1.6)) : k === 1 ? 2 + E(u, 0.1, 0.7) : k === 2 ? 3 + E(u, 0.1, 0.6) : 4 + E(u, 0.1, 0.6);
      terminal(470, 64, 466, k >= 2 ? 156 : 150, lines, shown, { title: 'shell', fs: 13.5, lh: 21 }); }
    if (k === 0) { sub(702, 262, '앱 소스는 열지 않는다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
      card(702, 300, 220, 40, { rx: 8, text: 'site-packages에 패키지 2개', fs: 14, stroke: GRID, s: pop(u, 1.9) }); }
    if (k === 1) { const sy = lerp(LY[0] - 30, LY[2] + 30, E(u, 0.2, 1.8));
      if (u > 0.2 && u < 2.1) el('line', { x1: 34, y1: sy, x2: 432, y2: sy, stroke: INFO, 'stroke-width': 2.5, opacity: 0.7 });
      sub(702, 262, '설치된 라이브러리를 훑어 맞는 계측을 깐다', fade(u, 1.5), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 2) { [['OTEL_SERVICE_NAME', 'checkout-api'], ['OTEL_EXPORTER_OTLP_ENDPOINT', 'http://collector:4317'], ['OTEL_TRACES_EXPORTER', 'otlp']].forEach(([a, b], i) => {
        const y = 256 + i * 48, s = pop(u, 0.5 + i * 0.4); card(702, y, 466, 40, { rx: 8, stroke: ACC, sw: 1.8, s });
        mono(482, y + 5, a, { 'font-size': 13.5, 'font-weight': 700, fill: ACC, opacity: s > 0.5 ? 1 : 0 }); mono(924, y + 5, b, { 'font-size': 13.5, 'text-anchor': 'end', opacity: s > 0.5 ? 1 : 0 }); }); }
    if (k === 3) { // monkey-patch: httpx 의 send 가 감싸진다
      const y0 = 250, sw = E(u, 0.6, 1.8);
      mono(480, y0 - 4, 'httpx.Client.send', { 'font-size': 15, 'font-weight': 800, fill: INFO });
      card(560, y0 + 52, 140, 40, { rx: 8, text: '원래 send()', fs: 14, stroke: sw > 0.5 ? GRID : INK, color: sw > 0.5 ? MUT : INK, sw: 1.8 });
      grow(480, y0 + 52, 488, y0 + 52, 1, MUT, { plain: true });
      if (sw > 0) { zone(650, y0 + 14, 286, 120, '감싼 함수 (wrapper)', { fill: INFOBG, stroke: INFO, sw: 2, op: sw });
        ['① span 시작', '② 원래 send() 호출', '③ span 끝 · 기록'].forEach((s2, i) => tx(668, y0 + 62 + i * 24, s2, { 'font-size': 14, 'font-weight': 600, opacity: fade(u, 1.1 + i * 0.3) })); }
      if (sw > 0.6) el('path', { d: `M630,${y0 + 52} L650,${y0 + 52}`, stroke: INFO, 'stroke-width': 2.5, 'marker-end': 'url(#ra-ah)' });
      sub(560, y0 + 96, '이름은 그대로, 내용만 바뀐다', fade(u, 2.0), { 'font-size': 14 }); }
    if (k >= 4) { const top = 96;
      tx(480, top - 12, '트레이스 · /checkout 1건', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      const g = (i) => (k === 4 ? E(u, 0.4 + i * 0.6, 1.0 + i * 0.6) : 1);
      bar(480, top + 30, 400, g(0), 'POST /checkout', INFO, { tag: 'server' });
      bar(540, top + 78, 200, g(1), 'HTTP POST order-service', INFO, { tag: 'client' });
      bar(760, top + 126, 110, g(2), 'pg.query', INFO, { tag: 'db' });
      [0, 1, 2].forEach((i) => { if (g(i) > 0.2) grow(430, LY[i], 474, top + 30 + i * 48, k === 4 ? fade(u, 0.4 + i * 0.6) : 1, INFO, { plain: true, dash: '3 4', sw: 1.6 }); });
      if (k === 4) dot([[110, LY[0] - 30], [110, LY[2] + 22]], seg(u, 0.2, 2.2), ACC, 7);
      if (k === 5) { card(850, 330, 160, 50, { rx: 10, text: 'order-service', fs: 14.5, fw: 700, stroke: INK, s: pop(u, 0.2) });
        fly(270, LY[1], 560, 330, seg(u, 0.5, 1.8), 'traceparent: 00-4bf9…-00f0…-01', { mono: true, fill: INFO, stay: true });
        sub(560, 380, '헤더 값은 예시 · 형식은 W3C traceparent', fade(u, 1.9), { 'font-size': 13.5 }); } } }

  // ---------- 2. 자동 계측의 한계 ----------
  const AUTO_ROWS = [['http.method', '"POST"'], ['http.route', '"/checkout"'], ['http.status_code', '500'], ['net.peer.ip', '"10.0.3.11"']];
  const MISS = ['customer_id', 'order_amount', 'payment_method', 'failure_reason'];
  function s2(t, c) { const { k, u } = c, x = 60, w = 460;
    card(x + w / 2, 70, w, 52, { rx: 10, stroke: INFO, sw: 2.5, fill: INFOBG, s: k === 0 ? pop(u, 0.2) : 1 });
    if (k > 0 || u > 0.5) { mono(x + 18, 66, 'span  "POST /checkout"', { 'font-size': 16, 'font-weight': 800, fill: INFO }); pill(x + w - 70, 70, 'kind = SERVER', INFO, k === 0 ? pop(u, 1.2) : 1, { mono: true, fs: 13.5, fill: PANEL }); }
    if (k === 0) sub(x + w / 2, 124, 'HTTP 라우트에서 따온 기술적인 이름', fade(u, 1.6), { 'font-size': 15 });
    const nRow = k < 1 ? 0 : k === 1 ? 2 : 4;
    for (let i = 0; i < nRow; i++) { const y = 118 + i * 40, s = (k === 1 && i < 2) || (k === 2 && i >= 2) ? fade(u, 0.3 + (i % 2) * 0.5) : 1, hot = i === 2;
      el('rect', { x, y, width: w, height: 34, rx: 6, fill: hot ? BADBG : PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: s });
      mono(x + 16, y + 22, AUTO_ROWS[i][0], { 'font-size': 14.5, fill: MUT, opacity: s }); mono(x + 250, y + 22, AUTO_ROWS[i][1], { 'font-size': 14.5, 'font-weight': 700, fill: hot ? BAD : INK, opacity: s }); }
    if (k === 2) sub(x + w / 2, 300, '실패했다는 사실까지만 안다', fade(u, 1.5), { 'font-size': 15, fill: BAD, 'font-weight': 700 });
    if (k >= 3) { tx(600, 108, '진단에 필요한 값', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      MISS.forEach((m, i) => { const y = 136 + i * 46, s = k === 3 ? pop(u, 0.3 + i * 0.35) : 1;
        card(740, y, 300, 38, { rx: 8, stroke: BAD, sw: 1.8, dash: '5 4', fill: PANEL, s });
        mono(610, y + 5, m, { 'font-size': 14.5, fill: s > 0.5 ? BAD : 'none', 'font-weight': 700 }); mono(870, y + 5, '없음', { 'font-size': 14.5, 'text-anchor': 'end', fill: s > 0.5 ? BAD : 'none' }); }); }
    if (k === 4) { card(480, 352, 520, 44, { rx: 8, fill: INK, stroke: 'none', s: pop(u, 0.3) });
      mono(236, 358, 'payment.method = card AND status = ERROR', { 'font-size': 15, fill: PANEL, opacity: fade(u, 0.5) });
      cross(760, 352, 12, pop(u, 1.2)); tx(784, 358, '걸리는 span 0', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.3) });
      pill(840, 64, '살은 수동 계측이 붙인다', ACC, pop(u, 1.9), { fs: 14 }); } }

  // ---------- 3. 수동 계측 ----------
  function s3(t, c) { const { k, u } = c;
    // 전역 provider 와 tracer
    card(120, 70, 190, 52, { rx: 10, stroke: INK, text: 'TracerProvider\n(전역, 자동 계측이 세팅)', fs: 13.5, fw: 700 });
    const tg = k === 0 ? pop(u, 0.9) : 1;
    grow(216, 70, 300, 70, k === 0 ? seg(u, 0.4, 0.9) : 1, MUT);
    pill(400, 70, 'tracer "checkout.domain"', ACC, tg, { mono: true, fs: 13.5 });
    if (k === 0) { sub(260, 124, 'get_tracer 한 줄 · 초기화 코드 없음', fade(u, 1.5), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // 폭포: 자동 server span 아래 수동 charge_payment
    const top = 140;
    bar(60, top, 600, 1, 'POST /checkout', INFO, { tag: '자동' });
    const err = k === 4 || k === 5, ok = k === 3;
    bar(110, top + 46, 470, k === 1 ? E(u, 0.3, 1.4) : 1, 'charge_payment', err ? BAD : ACC, { tag: '수동' });
    if (k === 1) { grow(84, top + 16, 84, top + 46, fade(u, 1.4), ACC, { plain: true }); grow(84, top + 46, 108, top + 46, fade(u, 1.4), ACC); sub(330, top + 92, '자동 server span의 자식으로 이어진다', fade(u, 1.7), { 'font-size': 15 }); }
    if (k >= 2) { const at = [['order.amount', '15000', '값 다양'], ['payment.method', 'card', '3종'], ['customer.tier', 'gold', '3종']];
      at.forEach(([a, b, cc], i) => { const y = top + 92 + i * 38, s = k === 2 ? pop(u, 0.3 + i * 0.4) : 1;
        card(250, y, 380, 32, { rx: 6, stroke: ACC, sw: 1.5, fill: PANEL, s });
        if (s > 0.5) { mono(72, y + 5, a, { 'font-size': 14, fill: MUT }); mono(250, y + 5, b, { 'font-size': 14, 'font-weight': 800, fill: ACC }); tx(430, y + 5, cc, { 'font-size': 13.5, fill: cc === '3종' ? GOOD : MUT, 'font-weight': 700, 'text-anchor': 'end' }); } });
      if (k === 2) sub(250, 360, '값 종류가 적은 속성이 집계·필터의 축이 된다', fade(u, 1.8), { 'font-size': 14.5 }); }
    if (ok) { card(800, top + 46, 220, 40, { rx: 8, stroke: GOOD, fill: GOODBG, s: pop(u, 0.3) }); mono(800, top + 51, 'payment.approved', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.5) });
      check(800, top + 110, 14, pop(u, 1.0)); tx(800, top + 150, 'status 그대로 정상 종료', { 'text-anchor': 'middle', 'font-size': 14.5, fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.3) }); }
    if (k === 4) { [['status', 'ERROR'], ['failure.reason', 'card_declined']].forEach(([a, b], i) => { const y = top + 30 + i * 44, s = pop(u, 0.3 + i * 0.4);
        card(810, y, 250, 36, { rx: 8, stroke: BAD, fill: BADBG, s }); if (s > 0.5) { mono(694, y + 5, a, { 'font-size': 14, fill: MUT }); mono(926, y + 5, b, { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' }); } });
      [0, 1].forEach((i) => { const s = pop(u, 1.3 + i * 0.4), cx = 520 + i * 30; el('path', { d: `M${cx},${top + 32} l9,14 l-9,14 l-9,-14 z`, fill: BAD, opacity: s }); });
      tx(810, top + 132, 'exception 이벤트 2개', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.5) });
      sub(810, top + 156, 'record_exception 1 + with가 다시 기록 1', fade(u, 1.8), { 'font-size': 13.5 });
      sub(810, top + 178, '(SDK 1.45.2로 실행해 확인)', fade(u, 1.8), { 'font-size': 13.5 }); }
    if (k === 5) { // 도메인 조건 질의
      card(800, top - 14, 270, 40, { rx: 8, fill: INK, stroke: 'none', s: pop(u, 0.2) });
      mono(800, top - 8, 'payment.method=card AND ERROR', { 'font-size': 13.5, 'text-anchor': 'middle', fill: PANEL, opacity: fade(u, 0.4) });
      const rows = [['card', 'ERROR'], ['kakao', 'OK'], ['card', 'OK'], ['card', 'ERROR'], ['paypal', 'ERROR']];
      rows.forEach(([m, st], i) => { const y = top + 30 + i * 36, hit = m === 'card' && st === 'ERROR', on = hit && u > 1.2;
        el('rect', { x: 676, y: y - 14, width: 248, height: 30, rx: 6, fill: on ? BADBG : PANEL, stroke: on ? BAD : GRID, 'stroke-width': on ? 2.2 : 1.2, opacity: fade(u, 0.5 + i * 0.12) * (u > 1.2 && !hit ? 0.35 : 1) });
        mono(690, y + 5, m, { 'font-size': 14, opacity: fade(u, 0.5 + i * 0.12) * (u > 1.2 && !hit ? 0.35 : 1) }); mono(910, y + 5, st, { 'font-size': 14, 'text-anchor': 'end', fill: st === 'ERROR' ? BAD : GOOD, opacity: fade(u, 0.5 + i * 0.12) * (u > 1.2 && !hit ? 0.35 : 1) }); });
      sub(800, top + 220, '결제수단 단위로 범위가 좁혀진다 (행은 예시)', fade(u, 1.8), { 'font-size': 13.5 }); } }

  // ---------- 4. 조합 ----------
  const TREE = [ // [depth, name, auto?, x, w]
    [0, 'POST /checkout', true, 300, 600], [1, 'reserve_stock', false, 330, 250], [2, 'HTTP inventory', true, 360, 200],
    [1, 'charge_payment', false, 600, 270], [2, 'HTTP payment', true, 630, 220]];
  function s4(t, c) { const { k, u } = c;
    // 왼쪽: 실행 명령과 코드 밖의 자동 계측
    card(140, 62, 250, 40, { rx: 8, fill: INK, stroke: 'none' }); mono(28, 68, 'opentelemetry-instrument', { 'font-size': 14, fill: PANEL });
    const auto = k === 0 ? pop(u, 0.6) : 1;
    ['FastAPI', 'httpx', 'psycopg'].forEach((n, i) => pill(70 + i * 84, 110, n, INFO, k === 0 ? pop(u, 0.6 + i * 0.25) : 1, { fs: 13.5 }));
    if (k === 0) { sub(140, 150, '코드에는 안 보이는 자동 span', fade(u, 1.5), { 'font-size': 14.5, fill: INFO, 'font-weight': 700 }); }
    if (k >= 1) { card(140, 200, 230, 46, { rx: 10, text: '전역 TracerProvider', fs: 14.5, fw: 700, stroke: INK, s: k === 1 ? pop(u, 0.2) : 1 });
      grow(140, 128, 140, 174, k === 1 ? fade(u, 0.6) : 1, INFO);
      pill(140, 270, 'tracer "checkout.domain"', ACC, k === 1 ? pop(u, 1.1) : 1, { mono: true, fs: 13.5 });
      grow(140, 224, 140, 254, k === 1 ? fade(u, 1.0) : 1, ACC);
      if (k === 1) sub(140, 312, '자동과 수동이 같은 provider를 쓴다', fade(u, 1.6), { 'font-size': 14 }); }
    // 오른쪽: 한 트리
    if (k >= 2) { tx(300, 52, 'traceId 하나', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      const shown = k === 2 ? 1 : k === 3 ? 3 : 5;
      TREE.slice(0, shown).forEach(([d, n, a, x, w], i) => { const y = 92 + i * 52, fresh = (k === 2 && i === 0) || (k === 3 && i >= 1 && i <= 2) || (k === 4 && i >= 3);
        const g = fresh ? E(u, 0.3 + (i % 2 === 0 && i > 0 ? 0.6 : 0), 1.2 + (i % 2 === 0 && i > 0 ? 0.6 : 0)) : 1;
        if (d > 0 && g > 0) { el('path', { d: `M${x - 14},${y - 36} V${y} H${x - 2}`, fill: 'none', stroke: a ? INFO : ACC, 'stroke-width': 1.8, opacity: clamp(g * 2) }); }
        bar(x, y, w, g, n, a ? INFO : ACC, {});
        if (g > 0.6) tx(x + w * g - 8, y + 5, a ? '자동' : '수동', { 'font-size': 13.5, 'font-weight': 800, fill: a ? INFO : ACC, 'text-anchor': 'end' }); });
      if (k === 3) { card(840, 144, 130, 32, { rx: 6, stroke: ACC, sw: 1.5, fill: PANEL, s: pop(u, 1.6) }); mono(840, 149, 'sku.count', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.7) }); }
      if (k === 4) { card(800, 352, 190, 32, { rx: 6, stroke: ACC, sw: 1.5, fill: PANEL, s: pop(u, 1.7) }); mono(800, 357, 'payment.method', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.8) }); }
      if (k === 5) { [['자동', '3', INFO], ['수동', '2', ACC], ['span', '5', INK]].forEach(([a, b, col], i) => { const s = pop(u, 0.3 + i * 0.35);
          card(380 + i * 170, 372, 140, 52, { rx: 10, stroke: col, sw: 2, s }); if (s > 0.5) { tx(340 + i * 170, 378, a, { 'font-size': 14.5, 'font-weight': 700, fill: MUT }); mono(430 + i * 170, 380, b, { 'font-size': 22, 'font-weight': 800, fill: col, 'text-anchor': 'end' }); } });
        tx(328, 378, '', {}); sub(140, 380, '실행 결과: traceId 1개', fade(u, 1.6), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); } } }

  // ---------- 5. 실무 함정 ----------
  const hx = (i) => { const s = Math.sin((i + 1) * 91.7) * 43758.5; return Math.floor((s - Math.floor(s)) * 65535).toString(16).padStart(4, '0'); };
  function s5(t, c) { const { k, u } = c;
    if (k <= 1) { // 미종료 vs with
      const ax = 80, top = 96;
      tx(ax, 70, '요청 구간', { 'font-size': 14, fill: MUT, 'font-weight': 600 });
      el('rect', { x: ax, y: 80, width: 300, height: 8, rx: 4, fill: OFF });
      if (k === 0) { const w = lerp(120, 820, E(u, 0.3, 2.4));
        el('rect', { x: ax, y: top + 20, width: w, height: 34, rx: 6, fill: BADBG, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
        mono(ax + 12, top + 42, 'span "charge"  end() 없음', { 'font-size': 14.5, 'font-weight': 700, fill: BAD });
        el('line', { x1: ax + 300, y1: 70, x2: ax + 300, y2: 170, stroke: MUT, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }); sub(ax + 300, 186, 'return', 1, { 'font-size': 14 });
        card(720, 290, 300, 92, { rx: 10, stroke: BAD, s: pop(u, 1.3) }); tx(590, 280, 'exporter에 도착', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
        mono(850, 312, '0개', { 'font-size': 26, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.5) });
        sub(250, 300, '닫히지 않은 span은 내보내지지 않는다', fade(u, 1.8), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
      if (k === 1) { const g = E(u, 0.2, 1.0);
        el('path', { d: `M${ax - 10},${top + 2} h-10 v52 h10`, fill: 'none', stroke: GOOD, 'stroke-width': 3, opacity: g });
        mono(ax, top - 2 + 0, '', {});
        el('rect', { x: ax, y: top + 12, width: 300 * g, height: 34, rx: 6, fill: GOODBG, stroke: GOOD, 'stroke-width': 2 });
        if (g > 0.4) mono(ax + 12, top + 34, 'with … as span:', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD });
        if (u > 1.0) { el('line', { x1: ax + 300, y1: top + 6, x2: ax + 300, y2: top + 52, stroke: GOOD, 'stroke-width': 3 }); sub(ax + 300, top + 72, 'end()', 1, { fill: GOOD, 'font-weight': 700 }); }
        // 예외 경로
        const y2 = 240; tx(ax, y2 - 22, '블록 안에서 예외가 나도', { 'font-size': 14.5, fill: MUT, 'font-weight': 600, opacity: fade(u, 1.2) });
        const g2 = E(u, 1.3, 1.9); el('rect', { x: ax, y: y2 - 17, width: Math.max(2, 180 * g2), height: 34, rx: 6, fill: BADBG, stroke: BAD, 'stroke-width': 2, opacity: g2 > 0 ? 1 : 0 });
        if (g2 > 0.9) { el('path', { d: `M${ax + 180},${y2 - 9} l8,9 l-8,9 l-8,-9 z`, fill: BAD }); el('line', { x1: ax + 196, y1: y2 - 22, x2: ax + 196, y2: y2 + 22, stroke: GOOD, 'stroke-width': 3 }); }
        card(720, 230, 300, 120, { rx: 10, stroke: GOOD, s: pop(u, 1.6) });
        if (u > 1.8) { tx(590, 206, '도착 1개 · status ERROR', { 'font-size': 15, 'font-weight': 700, fill: INK }); tx(590, 234, 'exception 이벤트 자동 기록', { 'font-size': 14.5, fill: MUT }); tx(590, 262, 'end() 보장', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD }); } }
      return; }
    if (k <= 3) { // 카디널리티
      const hiC = k === 2;
      tx(60, 58, hiC ? 'request_id 값 종류' : 'payment.method · customer.tier 값 종류', { 'font-size': 16, 'font-weight': 800, fill: hiC ? BAD : GOOD });
      if (hiC) { const n = Math.floor(lerp(0, 40, E(u, 0.2, 2.3)));
        for (let i = 0; i < n; i++) { const x = 60 + (i % 10) * 84, y = 82 + Math.floor(i / 10) * 44; card(x + 38, y + 18, 76, 34, { rx: 6, text: hx(i), mono: true, fs: 13.5, stroke: BAD, color: BAD, sw: 1.4 }); }
        mono(900, 300, `요청 ${n}건 → 값 ${n}종`, { 'font-size': 18, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' });
        sub(480, 350, '매 요청 다른 값 = 백엔드 색인이 요청 수만큼 는다 (값은 예시)', fade(u, 1.6), { 'font-size': 14.5 });
        sub(480, 376, 'customer.email도 같다', fade(u, 2.0), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); }
      else { const groups = [['payment.method', ['card', 'kakao', 'paypal']], ['customer.tier', ['gold', 'silver', 'free']]];
        groups.forEach(([g, vals], gi) => { const y = 110 + gi * 140; mono(60, y, g, { 'font-size': 15, 'font-weight': 700 });
          vals.forEach((v, vi) => { const cx = 350 + vi * 200; card(cx, y + 50, 160, 54, { rx: 10, stroke: GOOD, s: pop(u, 0.2 + vi * 0.2 + gi * 0.3) }); mono(cx, y + 42, v, { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 0.3 + gi * 0.3) });
            const m = Math.floor(lerp(0, 6, E(u, 0.8 + gi * 0.3, 2.2))); for (let d = 0; d < m; d++) el('circle', { cx: cx - 50 + d * 20, cy: y + 62, r: 6, fill: GOOD, opacity: 0.8 }); }); });
        sub(480, 392, '요청이 아무리 늘어도 칸은 3개씩 · 점은 예시', fade(u, 2.0), { 'font-size': 14.5 }); }
      return; }
    if (k === 4) { // 수동 과다 → 핵심만
      const thin = 1 - E(u, 1.3, 2.2);
      tx(60, 58, '모든 함수에 수동 span', { 'font-size': 16, 'font-weight': 800, fill: thin > 0.5 ? WARN : GOOD });
      bar(60, 100, 820, 1, 'POST /checkout', INFO, {});
      for (let i = 0; i < 18; i++) { const x = 80 + (i % 9) * 88, y = 150 + Math.floor(i / 9) * 44; el('rect', { x, y: y - 14, width: 70, height: 28, rx: 5, fill: WARNBG, stroke: WARN, 'stroke-width': 1.5, opacity: thin * fade(u, 0.1 + i * 0.04) }); }
      if (u > 1.4) { bar(100, 160, 330, fade(u, 1.5), 'reserve_stock', ACC, { tag: '수동' }); bar(470, 160, 360, fade(u, 1.7), 'charge_payment', ACC, { tag: '수동' }); }
      sub(480, 290, thin > 0.5 ? '노이즈와 보일러플레이트만 는다 (막대 수는 예시)' : '돈이 걸린 경로만 남기고 나머지는 자동에', 1, { 'font-size': 15, 'font-weight': 700, fill: thin > 0.5 ? WARN : GOOD });
      return; }
    tx(480, 64, '계측 위생 3원칙', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800 });
    [['with로 연다', '종료 보장 · 예외도 기록'], ['낮은 카디널리티', '값 종류가 몇 개인 속성'], ['핵심 경로만 수동', '나머지는 자동 계측']].forEach(([a, b], i) => { const cx = 180 + i * 300, s = pop(u, 0.3 + i * 0.4);
      card(cx, 200, 260, 140, { rx: 12, stroke: ACC, sw: 2.2, s }); mono(cx, 172, String(i + 1), { 'font-size': 26, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.4 + i * 0.4) });
      tx(cx, 214, a, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, opacity: fade(u, 0.5 + i * 0.4) }); tx(cx, 244, b, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 0.6 + i * 0.4) }); }); }

  const quiz = [
    { q: 'opentelemetry-instrument 러너가 앱 코드 수정 없이 span을 만드는 방법은 무엇인가?',
      o: ['앱 소스에 계측 코드를 자동으로 써 넣는다', '시작 시점에 FastAPI·httpx·psycopg 함수를 span을 여닫는 함수로 감싼다', 'Collector가 네트워크 패킷을 보고 span을 만든다'], a: 1,
      why: '러너는 프로세스가 뜰 때 대상 라이브러리를 monkey-patch한다. 그래서 /checkout 1건에 server·client·db span 3개가 소스 수정 0줄로 생긴다.' },
    { q: '자동 span에 http.status_code=500은 있는데 진단이 막히는 이유는 무엇인가?',
      o: ['고객·금액·결제수단·실패 사유 같은 도메인 값이 없어서', 'span 이름이 너무 길어서', 'status_code가 문자열이 아니라서'], a: 0,
      why: '라이브러리는 HTTP·DB 경계에서 알 수 있는 기술 값만 채운다. 무엇이 실패했는지는 코드를 아는 사람이 넣어야 한다.' },
    { q: 'charge_payment span에 붙인 속성 중 집계·필터의 축으로 가장 알맞은 것은 무엇인가?',
      o: ['order.amount', 'exception.stacktrace', 'payment.method'], a: 2,
      why: 'payment.method는 card·kakao·paypal처럼 값 종류가 적어 묶어 세기 좋다. 금액이나 스택은 값이 거의 매번 달라 축으로 쓰기 어렵다.' },
    { q: '자동 계측 위에 수동 span을 얹을 때 따로 SDK 초기화가 필요 없는 이유는 무엇인가?',
      o: ['get_tracer가 자동 계측이 이미 등록한 전역 TracerProvider를 쓰기 때문에', '수동 span은 SDK 없이도 전송되어서', '러너가 수동 span을 지워 버리기 때문에'], a: 0,
      why: '러너가 전역 provider를 세팅해 두므로 수동 코드는 tracer만 받으면 된다. 그래서 자동 3개와 수동 2개가 traceId 하나의 트리로 이어진다.' },
    { q: 'start_span으로 연 span에 end()를 빼먹으면 어떻게 되는가?',
      o: ['다음 요청이 올 때 자동으로 닫힌다', '닫히지 않아 exporter에 도착하지 않는다', '에러 상태로 바로 전송된다'], a: 1,
      why: '실행해 보면 end() 없는 span은 exporter 도착이 0개다. with로 열면 블록을 벗어날 때, 예외가 나도 end()가 불린다.' },
  ];

  const summary = [
    '자동 계측은 러너가 라이브러리를 감싸서 HTTP·DB 경계마다 span을 만든다. 앱 코드는 0줄 바뀐다.',
    '자동 span은 기술 값만 안다. 고객, 금액, 결제수단, 실패 사유는 비어 있다.',
    '수동 span은 전역 provider의 tracer로 열고, 값 종류가 적은 속성을 붙여 필터 축으로 쓴다.',
    'with로 열어 종료를 보장하고, 고유값 속성과 모든 함수 계측은 피한다.',
  ];
  const review = [
    { q: '결제 실패율이 튀었는데 트레이스에는 POST /checkout 500만 보인다. 먼저 할 일은?',
      o: ['샘플링 비율을 100%로 올린다', '결제 구간에 수동 span을 열고 payment.method와 failure.reason을 붙인다', '모든 함수에 수동 span을 단다'], a: 1,
      why: '자동 span에는 도메인 값이 없어서 더 모아도 원인이 안 좁혀진다. 돈이 걸린 경로 하나에 진단용 속성을 넣는 것이 맞다.' },
    { q: '수동 span을 넣었더니 트레이스 저장 비용이 크게 늘었다. 먼저 의심할 것은?',
      o: ['request_id나 email 같은 고유값을 속성으로 붙였다', 'with 대신 start_as_current_span을 썼다', '자동 계측과 같은 provider를 썼다'], a: 0,
      why: '요청마다 다른 값은 요청 수만큼 값 종류를 늘린다. 값이 몇 개뿐인 속성만 남기면 비용이 늘지 않는다.' },
    { q: '예외를 record_exception으로 기록하고 다시 던졌더니 span에 exception 이벤트가 2개 남았다. 이유는?',
      o: ['SDK 버그라서', 'exporter가 두 번 보냈기 때문에', 'with 블록이 빠져나가는 예외를 한 번 더 기록해서'], a: 2,
      why: 'start_as_current_span은 블록을 벗어나는 예외를 스스로 기록하고 ERROR로 표시한다. 하나만 남기려면 직접 기록을 빼거나 record_exception=False로 연다.' },
  ];

  R.page({ title: '자동 span과 수동 span', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
