/* I-1-1 Observability란 무엇인가 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    server, dbIcon, person, cross, check, clock, meters, terminal, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;
  const LV = { INFO: INFO, WARN: WARN, ERROR: BAD };

  // 말풍선: 왼쪽 끝 x 기준
  function bubble(x, y, s, sc, col) { const w = tw(s, 14.5) + 28; if (sc <= 0) return;
    const g = card(x + w / 2, y, w, 36, { rx: 18, text: s, fs: 14.5, fw: 600, s: sc, stroke: col || INK, color: col || INK });
    el('path', { d: `M${-w / 2 + 4},4 L${-w / 2 - 10},10 L${-w / 2 + 6},-6`, fill: PANEL, stroke: col || INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g); }
  // 빈 기둥 칸 (3 pillars)
  function pillar(cx, name, q, s) { if (s <= 0) return; const g = card(cx, 366, 280, 72, { rx: 12, stroke: OFF, dash: '7 5', sw: 2, s });
    tx(-122, -6, name, { 'font-size': 16, 'font-weight': 800, fill: MUT }, g); tx(-122, 20, q, { 'font-size': 13.5, fill: MUT }, g);
    tx(108, 12, '?', { 'font-size': 34, 'font-weight': 800, fill: OFF, 'text-anchor': 'middle' }, g); }

  // ───────── 1. 모니터링 부재 ─────────
  function s1(t, c) { const { k, u } = c;
    const b1 = k === 0 ? pop(u, 0.2) : 1, b2 = k === 0 ? pop(u, 0.7) : 1, b3 = k === 0 ? pop(u, 1.2) : 1;
    person(52, 66, null, { s: b1 }); bubble(96, 60, '"결제가 30초째 멈춰있어요"', b1);
    person(52, 156, null, { s: b2 }); bubble(96, 150, '"장바구니가 사라졌어요"', b2);
    person(52, 246, null, { s: b3, stroke: WARN }); bubble(96, 240, '"어디 서버부터 봐야 하지?"', b3, WARN);
    if (k === 0) { pill(425, 110, '자동 알람 0건', BAD, pop(u, 1.7)); sub(425, 144, '신고가 첫 신호다', fade(u, 2.0), { 'font-size': 14 }); }
    if (k >= 1) { const sh = k === 1 ? lerp(0, 4, E(u, 0.2, 1.6)) : 4;
      terminal(520, 24, 420, 150, ['$ kubectl get pods', 'NAME                 STATUS   RESTARTS', 'api-server-7d4f-x9k  Running  0', ['api-server-7d4f-z2m  Running  3', BAD]], sh, { title: 'production' });
      const s = k === 1 ? pop(u, 1.8) : 1; pill(430, 130, 'RESTARTS 3 · 이유?', BAD, s, { fs: 13.5 }); grow(500, 130, 514, 130, k === 1 ? seg(u, 2.0, 2.3) : 1, BAD); }
    if (k === 2) { [['12:04:31 INFO request_started', 0], ['12:04:31 INFO cart.fetched', 0.15], ['12:04:32 ERROR payment_failed', 0.3]].forEach(([s, d], i) => {
        const f = seg(u, 0.2 + d, 1.25 + d); if (f <= 0 || f >= 1) return;
        mono(560, 200 + i * 24 + f * 70, s, { 'font-size': 14, fill: i === 2 ? BAD : MUT, opacity: 1 - f }); }); }
    if (k >= 2) { const sh = k === 2 ? lerp(0, 3, E(u, 1.35, 2.4)) : 3;
      if (sh > 0) terminal(520, 186, 420, 110, ['$ kubectl logs api-server-7d4f-z2m', ['Error: previous terminated', BAD], ['       container log not found', BAD]], sh); }
    pillar(170, 'Metrics', '지금 건강한가?', k === 3 ? pop(u, 0.3) : k > 3 ? 1 : 0);
    pillar(480, 'Logs', '방금 무슨 일이 있었나?', k === 4 ? pop(u, 0.3) : k > 4 ? 1 : 0);
    pillar(790, 'Traces', '어느 서비스가 느린가?', k === 4 ? pop(u, 0.8) : 0);
    if (k === 3) mono(170, 318, '대시보드 0개', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0) });
    if (k === 4) lbl(480, 318, '3 pillars가 전부 비어 있다', fade(u, 1.5), { fill: BAD }); }

  // ───────── 2. Metrics ─────────
  const BK = ['0.05', '0.1', '0.25', '0.5', '1', '+Inf'];
  function instruments(k, u) {
    // Counter 카드
    const sc = k === 1 ? pop(u, 0.2) : k > 1 ? 1 : 0;
    if (sc > 0) { const g = R.G(0, 0, 1, sc > 0 ? clamp(sc) : 0);
      el('rect', { x: 30, y: 30, width: 290, height: 118, rx: 10, fill: PANEL, stroke: k === 4 ? ACC : INK, 'stroke-width': 2 }, g);
      mono(46, 54, 'http_requests_total', { 'font-size': 15, 'font-weight': 800 }, g);
      ['method', 'path', 'status'].forEach((s, i) => { const x = 46 + i * 88; el('rect', { x, y: 66, width: 80, height: 26, rx: 13, fill: SOFT, stroke: GRID }, g); mono(x + 40, 84, s, { 'font-size': 13.5, 'text-anchor': 'middle', fill: INFO }, g); });
      const v = k < 4 ? 0 : k === 4 ? (u > 1.3 ? 1 : 0) : 1;
      cells(46, 104, String(v).padStart(4, '0').split(''), { w: 26, h: 32, gap: 4, fs: 16, style: (i) => (i === 3 && k === 4 && u > 1.3 ? { stroke: ACC, color: ACC, sw: 2.5 } : {}) });
      tx(170, 125, 'Counter · 올라가기만 한다', { 'font-size': 13.5, fill: MUT }, g); }
    // Histogram 카드
    const sh = k === 2 ? pop(u, 0.2) : k > 2 ? 1 : 0;
    if (sh > 0) { el('rect', { x: 30, y: 164, width: 290, height: 140, rx: 10, fill: PANEL, stroke: k === 4 ? ACC : INK, 'stroke-width': 2, opacity: clamp(sh) });
      mono(44, 188, 'http_request_duration_seconds', { 'font-size': 14, 'font-weight': 800, opacity: clamp(sh) });
      BK.forEach((b, i) => { const x = 52 + i * 44, hit = i >= 1, f = k === 4 ? E(u, 1.3 + (i - 1) * 0.18, 1.7 + (i - 1) * 0.18) : k > 4 ? 1 : 0, h = hit ? 40 * f : 0;
        el('rect', { x, y: 220, width: 30, height: 46, rx: 3, fill: 'none', stroke: GRID, 'stroke-width': 1.5, opacity: clamp(sh) });
        if (h > 0) el('rect', { x, y: 266 - h, width: 30, height: h, rx: 3, fill: ACC, opacity: 0.85 });
        if (hit && f > 0.5) mono(x + 15, 214, '1', { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700, fill: ACC });
        mono(x + 15, 286, b, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: clamp(sh) }); }); }
  }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { lbl(480, 70, 'from prometheus_client import …', fade(u, 0.1), { class: 'mono', 'font-size': 16 });
      [['Counter', 190], ['Histogram', 480], ['start_http_server', 770]].forEach(([s, x], i) => pill(x, 160, s, ACC, pop(u, 0.4 + i * 0.35), { mono: true, fs: 16 }));
      [['요청 수를 센다', 190], ['걸린 시간을 버킷에', 480], ['/metrics를 연다', 770]].forEach(([s, x], i) => sub(x, 204, s, fade(u, 0.9 + i * 0.35), { 'font-size': 14.5 }));
      sub(480, 300, '아직 수집된 값은 0이다', fade(u, 2.0), { 'font-size': 15, 'font-weight': 700, fill: INK }); return; }
    instruments(k, u);
    // 미들웨어
    if (k >= 3) { const s = k === 3 ? pop(u, 0.1) : 1;
      el('rect', { x: 372, y: 44, width: 216, height: 196, rx: 14, fill: 'none', stroke: ACC, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: clamp(s) });
      mono(384, 66, '@app.middleware', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: clamp(s) });
      card(480, 160, 176, 44, { rx: 8, text: 'call_next(request)', fs: 13.5, mono: true, s });
      const st = k === 3 ? pop(u, 0.9) : 1; pill(480, 102, 'start = time()', INK, st, { mono: true, fs: 13.5 });
      if (k === 3) { dot([[480, 330], [480, 240], [480, 120], [480, 182]], seg(u, 0.2, 1.4), ACC, 7);
        pill(480, 290, 'POST /checkout', INFO, 1, { mono: true, fs: 13.5 });
        fly(480, 182, 480, 250, seg(u, 1.6, 2.5), 'response', { mono: true, fill: INK, stay: true }); }
      if (k === 4) { fly(430, 120, 180, 120, seg(u, 0.2, 1.2), '.inc()', { mono: true });
        fly(430, 190, 180, 240, seg(u, 0.4, 1.3), '.observe(0.08)', { mono: true });
        sub(480, 278, '80ms 요청 하나 → le 0.1 이상 버킷 모두 +1', fade(u, 1.8), { 'font-size': 14, fill: INK, 'font-weight': 700 }); } }
    // /metrics 와 scrape
    if (k >= 5) { const s = k === 5 ? fade(u, 0.1) : 1, lines = ['# TYPE http_requests_total counter', 'http_requests_total{…} 1', '…_seconds_bucket{le="0.1"} 1'];
      el('rect', { x: 620, y: 24, width: 320, height: 128, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: s });
      mono(634, 46, 'GET :8000/metrics', { 'font-size': 13.5, 'font-weight': 700, fill: MUT, opacity: s });
      lines.forEach((ln, i) => { const v = k === 5 ? seg(u, 0.3 + i * 0.25, 0.6 + i * 0.25) : 1; if (v > 0) mono(634, 76 + i * 24, ln.slice(0, Math.ceil(ln.length * v)), { 'font-size': 13.5, fill: i ? INK : MUT }); });
      server(780, 226, 'Prometheus', { lamp: GOOD, s: k === 5 ? pop(u, 0.6) : 1 });
      if (k === 5) dot([[780, 186], [780, 156]], seg(u, 1.0, 1.4), ACC, 6);
      mono(888, 206, 'scrape 15s', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: k === 5 ? fade(u, 1.2) : 1 });
      sub(888, 228, '(기본값 1m)', k === 5 ? fade(u, 1.3) : 1);
      const mo = k === 5 ? fade(u, 1.8) : 1;
      if (mo > 0) { meters(360, 322, 580, [{ name: 'QPS (예시)', val: '1,200' }, { name: 'p99 latency', val: '80ms' }, { name: 'error rate', val: '0.1%' }]); } }
    if (k === 6) { const s = pop(u, 0.4); bubble(384, 284, '"왜 user_id=42만 실패했나?"', s, BAD); cross(668, 284, 11, pop(u, 1.4)); } }

  // ───────── 3. Logs ─────────
  const RID = 'abc-123';
  function jsonBox(rows, shown, o) { o = o || {}; const x = 300, y = 86, lh = 26, h = 30 + Math.max(rows.length, 1) * lh;
    el('rect', { x, y, width: 360, height: h, rx: 10, fill: PANEL, stroke: o.bad ? BAD : GRID, 'stroke-width': 1.8 });
    mono(x + 12, y + 20, 'json.dumps({', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
    rows.forEach(([kk, v, col], i) => { const f = clamp(shown - i); if (f <= 0) return; const yy = y + 44 + i * lh;
      if (col) el('rect', { x: x + 6, y: yy - 17, width: 348, height: lh - 2, rx: 5, fill: col === BAD ? C.BADBG : ACCBG });
      mono(x + 18, yy, `"${kk}":`, { 'font-size': 14, fill: INFO, 'font-weight': 700 });
      const s = `"${v}"`; mono(x + 150, yy, s.slice(0, Math.ceil(s.length * f)), { 'font-size': 14, fill: col || INK }); }); }
  function streamBox(rows, o) { o = o || {}; const x = 40, y = 252;
    el('rect', { x, y, width: 880, height: 162, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    tx(x + 14, y + 22, o.title || 'Loki · 들어온 줄', { 'font-size': 13.5, 'font-weight': 700, fill: MUT });
    [['time', 60], ['level', 150], ['event', 222], ['request_id', 450], ['더 담긴 값', 600]].forEach(([s, xx]) => tx(xx, y + 44, s, { 'font-size': 13.5, fill: MUT }));
    rows.forEach((r, i) => { const op = r.op ?? 1; if (op <= 0.02) return; const yy = r.y ?? (y + 68 + i * 22), other = r.rid !== RID;
      if (r.hot) el('rect', { x: x + 6, y: yy - 16, width: 868, height: 21, rx: 5, fill: ACCBG, opacity: op });
      mono(60, yy, r.t, { 'font-size': 13.5, fill: MUT, opacity: op });
      mono(150, yy, r.lv, { 'font-size': 13.5, 'font-weight': 800, fill: other ? OFF : LV[r.lv], opacity: op });
      mono(222, yy, r.ev, { 'font-size': 13.5, fill: other ? OFF : INK, opacity: op });
      mono(450, yy, r.rid, { 'font-size': 13.5, fill: other ? OFF : ACC, 'font-weight': 700, opacity: op });
      if (r.ex) mono(600, yy, r.ex, { 'font-size': 13.5, fill: other ? OFF : r.lv === 'ERROR' ? BAD : INK, opacity: op }); }); }
  const L1 = { t: '12:04:31', lv: 'INFO', ev: 'request_started', rid: RID, ex: 'user_id=42' },
    L2 = { t: '12:04:31', lv: 'INFO', ev: 'cart.fetched', rid: RID, ex: 'items=3' },
    L3 = { t: '12:04:31', lv: 'WARN', ev: 'payment.retry', rid: RID, ex: 'attempt=2' },
    L4 = { t: '12:04:32', lv: 'ERROR', ev: 'payment_failed', rid: RID, ex: 'reason=ConnectionTimeout' };
  function s3(t, c) { const { k, u } = c;
    const a = k === 0 ? pop(u, 0.2) : 1;
    card(100, 60, 150, 52, { rx: 10, text: 'api /checkout', fs: 15, mono: true, s: a });
    grow(178, 60, 818, 60, k === 0 ? seg(u, 0.5, 1.5) : 1, GRID, { plain: true, sw: 6 });
    mono(196, 46, 'stdout', { 'font-size': 13.5, fill: MUT, opacity: k === 0 ? fade(u, 0.9) : 1 });
    dbIcon(870, 62, 'Loki', { s: k === 0 ? pop(u, 1.4) : 1 });
    if (k === 0) { sub(480, 150, 'logger = logging.getLogger("api")', fade(u, 1.7), { class: 'mono', 'font-size': 14.5, fill: INK });
      sub(480, 180, '아직 흘러나오는 줄이 없다', fade(u, 2.0), { 'font-size': 14.5 }); streamBox([]); return; }
    let rows, shown, bad = false;
    if (k <= 3) { rows = [['request_id', RID, k === 1 ? ACC : null], ['user_id', '42'], ['endpoint', '/checkout'], ['event', 'request_started']];
      shown = k === 1 ? (u > 1.4 ? 1 : 0) : k === 2 ? 1 + lerp(0, 3, E(u, 0.2, 1.5)) : 4; }
    else { rows = [['request_id', RID], ['user_id', '42'], ['event', 'payment_failed', BAD], ['reason', 'ConnectionTimeout', BAD], ['downstream', 'payment-service', BAD]];
      shown = k === 4 ? 2 + lerp(0, 3, E(u, 0.2, 1.4)) : 5; bad = true; }
    if (k <= 4) jsonBox(rows, shown, { bad });
    if (k === 1) { mono(178, 118, 'uuid4()', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.1) });
      fly(150, 140, 480, 130, seg(u, 0.3, 1.3), 'request_id = ' + RID, { mono: true }); }
    // 줄이 파이프를 타고 Loki 로
    if (k === 2) fly(200, 60, 830, 60, seg(u, 1.7, 2.5), '{"event":"request_started",…}', { mono: true });
    if (k === 3) { pill(150, 200, 'payment_service.charge()', GOOD, pop(u, 0.2), { mono: true, fs: 13.5 }); check(150, 230, 9, pop(u, 0.7)); fly(200, 60, 830, 60, seg(u, 0.9, 1.7), 'cart.fetched', { mono: true }); }
    if (k === 4) { pill(150, 200, 'ConnectionTimeout', BAD, pop(u, 0.2), { mono: true, fs: 13.5 }); fly(200, 60, 830, 60, seg(u, 1.6, 2.4), '{"event":"payment_failed",…}', { mono: true, fill: BAD }); }
    if (k <= 4) { const list = k === 2 ? [Object.assign({ op: fade(u, 2.4, 0.3) }, L1)] : k === 3 ? [L1, Object.assign({ op: fade(u, 1.7, 0.3) }, L2)]
        : k === 4 ? [L1, L2, Object.assign({ op: fade(u, 0.9, 0.3) }, L3), Object.assign({ op: fade(u, 2.4, 0.3), hot: u > 2.4 }, L4)] : [];
      streamBox(list); return; }
    // k5: request_id 로 되짚기
    const q = '{service="api"} | json | request_id="abc-123"', f = seg(u, 0.2, 1.0);
    el('rect', { x: 300, y: 100, width: 520, height: 44, rx: 8, fill: INK }); mono(316, 128, q.slice(0, Math.ceil(q.length * f)), { 'font-size': 14.5, fill: PANEL });
    tx(300, 170, '한 요청의 줄만 시간순으로', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 2.0) });
    const O1 = { t: '12:04:31', lv: 'INFO', ev: 'request_started', rid: '(다른 요청)', ex: '' }, O2 = { t: '12:04:32', lv: 'INFO', ev: 'request_started', rid: '(다른 요청)', ex: '' };
    const order = [L1, O1, L2, L3, O2, L4], g = E(u, 1.4, 2.2); let j = 0;
    const list = order.map((r, i) => { const mine = r.rid === RID, y0 = 320 + i * 17, y1 = 320 + (mine ? j++ : 0) * 22;
      return Object.assign({}, r, { y: mine ? lerp(y0, y1, g) : y0, op: mine ? 1 : 1 - seg(u, 0.9, 1.3), hot: mine && g > 0.95 }); });
    streamBox(list, { title: 'Loki · 쿼리 결과' }); }

  // ───────── 4. Traces ─────────
  const SV = [['api', 140], ['cart', 360], ['payment', 580], ['ledger', 800]];
  const WX = (ms) => 270 + ms / 250 * 620;
  function wrow(y, name, a, b, s, o) { o = o || {}; if (s <= 0) return;
    tx(40, y + 5, name, { 'font-size': 14.5, 'font-weight': 700, class: 'mono', fill: o.col || INK, opacity: clamp(s) });
    el('rect', { x: WX(0), y: y - 11, width: WX(250) - WX(0), height: 22, rx: 4, fill: SOFT });
    el('rect', { x: WX(a), y: y - 11, width: Math.max(2, (WX(b) - WX(a)) * clamp(s)), height: 22, rx: 4, fill: o.col || ACC, opacity: o.op ?? 0.9 });
    if (o.ms && s >= 1) mono(WX(b) + 8, y + 5, o.ms, { 'font-size': 14, 'font-weight': 800, fill: o.col || INK }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { lbl(480, 52, 'OpenTelemetry SDK', fade(u, 0.1), { 'font-size': 17 });
      [['TracerProvider', 300, 120], ['BatchSpanProcessor', 660, 120], ['OTLPSpanExporter', 300, 196], ['FastAPI · Requests Instrumentor', 660, 196]].forEach(([s, x, y], i) => pill(x, y, s, ACC, pop(u, 0.3 + i * 0.3), { mono: true, fs: 14.5 }));
      pill(480, 300, 'Traces 패널 OFFLINE', OFF, pop(u, 1.8), { color: MUT }); sub(480, 340, 'span은 아직 하나도 없다', fade(u, 2.1), { 'font-size': 14.5 }); return; }
    if (k === 1) { const P = [['api 서비스', 110], ['TracerProvider', 320], ['', 560], ['otel-collector:4317', 820]];
      card(110, 200, 150, 56, { rx: 10, text: 'api 서비스', fs: 15, s: pop(u, 0.1) });
      card(320, 200, 170, 56, { rx: 10, text: 'TracerProvider', fs: 14.5, mono: true, s: pop(u, 0.3) }); grow(185, 200, 233, 200, seg(u, 0.4, 0.7), MUT);
      el('rect', { x: 460, y: 160, width: 200, height: 80, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: fade(u, 0.7) }); grow(405, 200, 458, 200, seg(u, 0.8, 1.1), MUT);
      mono(560, 184, 'BatchSpanProcessor', { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 0.8) });
      for (let i = 0; i < 6; i++) el('rect', { x: 478 + i * 28, y: 198, width: 22, height: 26, rx: 4, fill: 'none', stroke: OFF, 'stroke-dasharray': '4 3', 'stroke-width': 1.5, opacity: fade(u, 1.0 + i * 0.08) });
      card(820, 200, 200, 56, { rx: 10, text: 'otel-collector:4317', fs: 14, mono: true, stroke: ACC, color: ACC, s: pop(u, 1.4) }); grow(662, 200, 718, 200, seg(u, 1.6, 1.9), ACC);
      mono(690, 186, 'OTLP', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.8) });
      sub(560, 272, '모아 두었다가 한 번에 보낸다 · 지금은 0개', fade(u, 2.1), { 'font-size': 14.5 }); return; }
    // k ≥ 2: 서비스 사슬
    SV.forEach(([n, x], i) => { const lit = k > 2 || (k === 2 && u > 0.4 + i * 0.55);
      server(x, 86, n, { lamp: lit ? ACC : OFF, s: k === 2 ? pop(u, 0.1 + i * 0.08) : 1 });
      if (i < 3) grow(x + 62, 86, SV[i + 1][1] - 62, 86, k === 2 ? seg(u, 0.4 + i * 0.55, 0.8 + i * 0.55) : 1, ACC); });
    if (k === 2) { [0, 1, 2].forEach((i) => fly(SV[i][1] + 40, 52, SV[i + 1][1] - 40, 52, seg(u, 0.4 + i * 0.55, 0.9 + i * 0.55), 'trace_id X…7c3', { mono: true }));
      sub(250, 172, 'traceparent 헤더로 전파', fade(u, 1.0), { 'font-size': 14 }); }
    if (k >= 3) pill(480, 22, 'trace_id X…7c3 · 4개 서비스가 한 줄', ACC, k === 3 ? pop(u, 0.2) : 1, { mono: true, fs: 13.5 });
    if (k === 3) { pill(140, 200, 'tracer = get_tracer(__name__)', INK, pop(u, 0.5), { mono: true, fs: 13.5 }); clock(140, 262, 22, E(u, 1.0, 2.4), ACC, '직접 잴 구간'); return; }
    if (k >= 4) { const f0 = k === 4 ? E(u, 0.2, 1.0) : 1, f1 = k === 4 ? E(u, 1.0, 1.6) : 1;
      el('line', { x1: WX(0), y1: 346, x2: WX(250), y2: 346, stroke: MUT, 'stroke-width': 1.5 });
      [0, 50, 100, 150, 200, 250].forEach((v) => mono(WX(v), 366, v + (v === 250 ? 'ms' : ''), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      wrow(196, 'api /checkout', 0, 250, f0, { col: INK, op: 0.75 }); if (f0 >= 1) mono(WX(250) - 8, 201, '250ms', { 'font-size': 14, 'font-weight': 800, fill: PANEL, 'text-anchor': 'end' });
      wrow(232, '└ validate_cart', 4, 26, f1, { col: INFO });
      if (f1 > 0.9) pill(WX(26) + 70, 232, 'user_id=42', INFO, k === 4 ? pop(u, 1.7) : 1, { mono: true, fs: 13.5 }); }
    if (k === 5) { wrow(268, '└ cart.fetch', 30, 110, E(u, 0.2, 0.8), { ms: '80ms' }); wrow(304, '└ payment.charge', 130, 240, E(u, 0.7, 1.3), { ms: '110ms', col: BAD });
      if (u > 1.3) el('rect', { x: WX(130) - 4, y: 288, width: WX(240) - WX(130) + 8, height: 32, rx: 6, fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: fade(u, 1.3) });
      [['Metrics · 언제', 230], ['Logs · 왜', 480], ['Traces · 어디서', 730]].forEach(([s, x], i) => pill(x, 398, s, i === 2 ? ACC : INK, pop(u, 1.7 + i * 0.2), { fs: 14 })); } }

  const quiz = [
    { q: '재시작된 pod에 kubectl logs를 쳤더니 log not found가 나왔다. 그 이유는 무엇인가?',
      o: ['로그 레벨이 ERROR라 숨겨져서', '재시작 전 컨테이너의 로그가 남지 않고 사라져서', 'pod 상태가 아직 Running이 아니라서'], a: 1,
      why: '컨테이너 안에만 있던 로그는 재시작과 함께 휘발된다. RESTARTS 3은 보이지만 원인을 되짚을 기록이 0이 된다.' },
    { q: 'Metrics만 있을 때 답하지 못하는 질문은 무엇인가?',
      o: ['지금 초당 요청이 몇 건인가', 'p99 응답 시간이 몇 ms인가', '왜 user_id=42의 요청만 실패했나'], a: 2,
      why: 'Counter와 Histogram은 QPS 1,200, p99 80ms 같은 숫자를 준다. 개별 요청이 실패한 이유는 숫자에 담기지 않는다.' },
    { q: '여러 줄로 흩어진 로그를 한 요청으로 묶어 주는 값은 무엇인가?',
      o: ['요청마다 uuid4()로 만든 request_id', '로그 레벨(INFO, ERROR)', '줄마다 찍힌 시각'], a: 0,
      why: '모든 줄에 같은 request_id를 넣어 두면 Loki에서 request_id="abc-123"으로 그 요청의 줄만 시간순으로 꺼낼 수 있다.' },
    { q: '4개 서비스를 거친 요청에서 느린 구간을 바로 찾게 해 주는 것은 무엇인가?',
      o: ['서비스마다 따로 그린 CPU 그래프', '같은 trace_id로 이어진 span들의 폭포수', '하루 동안 쌓인 ERROR 로그 건수'], a: 1,
      why: 'trace_id가 api에서 ledger까지 전파되어 span이 한 폭포수에 모인다. 250ms 중 payment.charge 110ms가 가장 긴 막대로 드러난다.' },
  ];

  const summary = [
    '대시보드도 영구 로그도 추적도 없으면 사고를 사용자 신고로 먼저 알게 된다.',
    'Metrics는 지금 건강한지를 숫자로 보여 주지만 왜 실패했는지는 말하지 못한다.',
    '구조화 로그에 request_id를 넣으면 한 요청의 기록을 시간순으로 다시 꺼낼 수 있다.',
    'Traces는 trace_id로 서비스를 이어 어느 구간이 느린지 폭포수로 보여 준다.',
  ];
  const review = [
    { q: '그래프에서 에러율이 오른 시각은 찾았는데 어떤 요청이 왜 실패했는지 모른다. 다음에 볼 것은?',
      o: ['같은 시각의 ERROR 로그를 request_id로 묶어 본다', 'scrape 간격을 더 짧게 줄인다', 'Counter를 Histogram으로 바꾼다'], a: 0,
      why: 'Metrics는 언제를 알려 줄 뿐이다. 실패 이유는 로그의 reason, downstream 같은 필드에 남는다.' },
    { q: '결제가 느리다는 신고가 왔고 로그에는 오류가 없다. 어느 서비스가 느린지 찾으려면?',
      o: ['로그 보존 기간을 늘린다', 'pod의 RESTARTS 수를 다시 센다', 'trace 폭포수에서 가장 긴 span을 찾는다'], a: 2,
      why: '오류 없이 느린 요청은 로그로 잘 보이지 않는다. 구간별 시간은 trace의 span 막대에서 바로 비교된다.' },
    { q: 'pod가 재시작된 뒤 원인을 찾을 기록이 하나도 없었다. 가장 먼저 갖출 것은?',
      o: ['kubectl get pods를 더 자주 실행하기', '로그를 JSON 한 줄로 stdout에 내보내 Loki 같은 곳에 모으기', '알람 임계값을 낮추기'], a: 1,
      why: '컨테이너 밖에 모아 둔 로그는 재시작 뒤에도 남는다. 한 줄 JSON이면 필드로 검색할 수 있다.' },
  ];

  R.page({ title: '3 pillars가 켜지는 순서', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
