/* I-1-2 Observability vs 모니터링 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    person, cross, check, clock, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;
  const fmt = (v) => Math.round(v).toLocaleString('en-US');

  function bubble(x, y, s, sc, col) { const w = tw(s, 14.5) + 28; if (sc <= 0) return;
    const g = card(x + w / 2, y, w, 36, { rx: 18, text: s, fs: 14.5, fw: 600, s: sc, stroke: col || INK, color: col || INK });
    el('path', { d: `M${-w / 2 + 4},4 L${-w / 2 - 10},10 L${-w / 2 + 6},-6`, fill: PANEL, stroke: col || INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g); }

  // ───────── 1. 모니터링 = CCTV 4대 ─────────
  const CAM = [['CPU usage', 45, 75, 100, '%', '45%', '< 75%'], ['Memory usage', 62, 80, 100, '%', '62%', '< 80%'], ['Disk usage', 38, 85, 100, '%', '38%', '< 85%'], ['Request rate', 420, 1000, 1200, '/s', '420/s', '< 1000/s']];
  const RULE = [['HighCPU', '> 0.75', '5m'], ['HighMemory', '> 0.80', '5m'], ['DiskFull', '> 0.85', '5m'], ['HighRPS', '> 1000/s', '5m']];
  function screen(i, f) { const x = 340 + (i % 2) * 305, y = 30 + Math.floor(i / 2) * 136, w = 290, h = 122, [name, v, thr, max, , vs, ts] = CAM[i];
    if (f <= 0) { el('rect', { x, y, width: w, height: h, rx: 10, fill: SOFT, stroke: OFF, 'stroke-dasharray': '6 5', 'stroke-width': 1.5 });
      mono(x + w / 2, y + h / 2 + 5, 'OFF', { 'font-size': 15, fill: OFF, 'text-anchor': 'middle', 'font-weight': 700 }); return; }
    el('rect', { x, y, width: w, height: h, rx: 10, fill: PANEL, stroke: GOOD, 'stroke-width': 2 });
    tx(x + 16, y + 26, name, { 'font-size': 15, 'font-weight': 700 }); el('circle', { cx: x + w - 46, cy: y + 21, r: 5, fill: GOOD });
    tx(x + w - 16, y + 26, 'OK', { 'font-size': 13.5, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end' });
    mono(x + 16, y + 64, vs, { 'font-size': 26, 'font-weight': 800, fill: GOOD });
    const bx = x + 16, bw = w - 32, by = y + 78; el('rect', { x: bx, y: by, width: bw, height: 10, rx: 5, fill: SOFT });
    el('rect', { x: bx, y: by, width: bw * v / max * f, height: 10, rx: 5, fill: GOOD });
    el('line', { x1: bx + bw * thr / max, y1: by - 6, x2: bx + bw * thr / max, y2: by + 16, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '4 3' });
    mono(x + 16, y + 112, 'threshold ' + ts, { 'font-size': 13.5, fill: MUT }); }
  function s1(t, c) { const { k, u } = c;
    el('rect', { x: 30, y: 30, width: 280, height: 258, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: k === 0 ? fade(u, 0.1) : 1 });
    mono(46, 56, 'groups: classic-4-alarms', { 'font-size': 14, 'font-weight': 800, opacity: k === 0 ? fade(u, 0.3) : 1 });
    const nr = [0, 1, 3, 4, 4, 4][k];
    RULE.forEach(([a, b, f], i) => { if (i >= nr) { el('rect', { x: 44, y: 78 + i * 50, width: 252, height: 38, rx: 6, fill: 'none', stroke: GRID, 'stroke-dasharray': '5 4' }); return; }
      const fresh = (k === 1 && i === 0) || (k === 2 && i > 0 && i < 3) || (k === 3 && i === 3), s = fresh ? fade(u, 0.2 + (i % 2) * 0.3) : 1;
      el('rect', { x: 44, y: 78 + i * 50, width: 252, height: 38, rx: 6, fill: fresh ? ACCBG : SOFT, opacity: s });
      mono(56, 102 + i * 50, a, { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: s }); mono(178, 102 + i * 50, b + ' ' + f, { 'font-size': 14, opacity: s }); });
    if (k === 0) sub(170, 310, '여기 적힌 것만 감시한다', fade(u, 1.2), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
    const on = [0, 1, 3, 4, 4, 4][k];
    for (let i = 0; i < 4; i++) { const fresh = (k === 1 && i === 0) || (k === 2 && i > 0 && i < 3) || (k === 3 && i === 3);
      screen(i, i < on ? (fresh ? E(u, 0.5 + (i % 2) * 0.3, 1.5 + (i % 2) * 0.3) || 0.001 : 1) : 0); }
    if (k === 3) pill(640, 318, '4대 모두 녹색', GOOD, pop(u, 1.8));
    if (k === 4) { person(60, 360, null, { s: pop(u, 0.2) }); bubble(100, 356, '"user_id=123만 결제가 느려요"', pop(u, 0.4), BAD);
      dot([[490, 290], [490, 160], [795, 160], [795, 290]], seg(u, 0.9, 2.2), WARN, 8);
      pill(720, 356, 'user_id 칸이 없다', BAD, pop(u, 2.2)); cross(626, 356, 9, pop(u, 2.3)); }
    if (k === 5) { [['규칙 수정', 300], ['재배포', 500], ['새 칸이 켜진다', 720]].forEach(([s, x], i) => { card(x, 360, i === 2 ? 170 : 130, 46, { rx: 10, text: s, fs: 15, stroke: i === 2 ? OFF : INK, color: i === 2 ? MUT : INK, s: pop(u, 0.2 + i * 0.4) });
        if (i < 2) grow(x + (i === 1 ? 65 : 65), 360, x + (i === 1 ? 135 : 135), 360, seg(u, 0.4 + i * 0.4, 0.7 + i * 0.4), MUT); });
      clock(120, 352, 24, E(u, 0.3, 2.4), WARN); tx(120, 400, '장애 중엔 늦다', { 'font-size': 14, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); } }

  // ───────── 2. Observability = 형사 ─────────
  const TAGS = [['user.id = 123', 0, 0], ['user.tier = premium', 1, 0], ['user.country = KR', 2, 0], ['device.type = ios', 0, 1], ['app.version = v2.3.1', 1, 1], ['cart.items = len(items)', 2, 1], ['feature_flag.v2 = true', 0, 2], ['result.status', 1, 2]];
  const TX = [310, 570, 830], TY = [140, 192, 244];
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { pill(480, 120, 'tracer = trace.get_tracer(__name__)', INK, pop(u, 0.3), { mono: true, fs: 15 });
      el('rect', { x: 200, y: 190, width: 560, height: 120, rx: 12, fill: 'none', stroke: OFF, 'stroke-dasharray': '7 5', 'stroke-width': 2, opacity: fade(u, 1.0) });
      sub(480, 256, '단서를 담을 곳은 아직 비어 있다', fade(u, 1.3), { 'font-size': 15 }); return; }
    // span 막대
    const f = k === 1 ? E(u, 0.3, 1.4) : 1;
    mono(40, 74, 'span', { 'font-size': 14, fill: MUT }); mono(84, 74, 'checkout', { 'font-size': 16, 'font-weight': 800 });
    el('rect', { x: 200, y: 54, width: 700, height: 28, rx: 6, fill: SOFT }); el('rect', { x: 200, y: 54, width: 700 * f, height: 28, rx: 6, fill: ACC, opacity: 0.85 });
    const shown = [0, 0, 3, 7, 8, 8][k];
    if (k === 1) sub(550, 112, '요청 하나 = span 하나 · 속성은 0개', fade(u, 1.5), { 'font-size': 14.5 });
    TAGS.forEach(([s, ci, ri], i) => { if (i >= shown) return; const fresh = (k === 2 && i < 3) || (k === 3 && i >= 3 && i < 7) || (k === 4 && i === 7), d = k === 3 ? (i - 3) * 0.3 : k === 2 ? i * 0.35 : 0;
      const sc = fresh ? pop(u, 0.3 + d) : 1, x = TX[ci], y = TY[ri];
      if (sc > 0.05) el('line', { x1: x, y1: y - 15, x2: x, y2: 82, stroke: GRID, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' });
      pill(x, y, s, i === 0 ? ACC : i === 7 ? WARN : INK, sc, { mono: true, fs: 14 }); });
    if (k >= 2) { const prev = [0, 0, 0, 3, 7, 8][k], n = Math.round(tween(k === 2 ? 0 : prev, Math.min(shown, 8), u));
      tx(100, 150, '질문 축', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', 'font-weight': 700 });
      mono(100, 200, String(n), { 'font-size': 40, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' }); }
    if (k === 5) { el('rect', { x: 40, y: 282, width: 880, height: 128, rx: 10, fill: INK });
      const q = 'WHERE user.id = 123 · PERCENTILE(duration_ms, 0.99)', qf = seg(u, 0.2, 1.1);
      mono(60, 314, q.slice(0, Math.ceil(q.length * qf)), { 'font-size': 15, fill: PANEL });
      mono(60, 366, Math.round(lerp(0, 1200, E(u, 1.2, 2.0))) + 'ms', { 'font-size': 34, 'font-weight': 800, fill: 'var(--term)', opacity: fade(u, 1.2) });
      tx(250, 362, 'user_id=123의 p99', { 'font-size': 15, fill: PANEL, opacity: fade(u, 1.4) });
      tx(60, 396, '느린 요청 47건, 전부 v2.3.1 빌드', { 'font-size': 14, fill: OFF, opacity: fade(u, 1.8) });
      pill(720, 352, '새 대시보드 0개', GOOD, pop(u, 2.0), { fill: INK }); pill(720, 392, '재배포 0번', GOOD, pop(u, 2.2), { fill: INK }); } }

  // ───────── 3. Cardinality ─────────
  function chips(x, y, vals, s, col) { let xx = x; vals.forEach((v, i) => { const w = tw(v, 14) + 20, o = clamp(s * vals.length - i); if (o <= 0) { xx += w + 8; return; }
      card(xx + w / 2, y, w, 28, { rx: 6, text: v, fs: 14, mono: true, stroke: col || GRID, sw: 1.5, op: o }); xx += w + 8; }); }
  function s3(t, c) { const { k, u } = c;
    if (k <= 1) { const low = [['http_status', ['200', '404', '500'], '~10'], ['http_method', ['GET', 'POST', 'PUT', 'DELETE'], '~5'], ['region', ['seoul', 'tokyo', 'us-east'], '~10']];
      tx(40, 40, '저카디널리티 · 라벨로 붙여도 안전', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD });
      low.forEach(([n, vs, cnt], i) => { const y = 76 + i * 44, s = k === 0 ? E(u, 0.2 + i * 0.35, 0.9 + i * 0.35) : 1;
        mono(40, y + 5, n, { 'font-size': 15, 'font-weight': 700, opacity: s > 0 ? 1 : 0.2 }); chips(220, y, vs, s, GOOD);
        mono(900, y + 5, cnt, { 'font-size': 16, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end', opacity: s }); });
      if (k === 1) { tx(40, 232, '고카디널리티 · 전통 메트릭의 적', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.1) });
        const n = lerp(3, 1000000, E(u, 0.4, 1.8));
        mono(40, 273, 'user_id', { 'font-size': 15, 'font-weight': 700 }); chips(220, 268, ['1', '2', '3', '…', fmt(n)], E(u, 0.2, 0.8), BAD);
        mono(900, 273, fmt(n), { 'font-size': 16, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' });
        [['request_id', 'uuid'], ['trace_id', 'hex']].forEach(([a, b], i) => { const y = 316 + i * 44, s = fade(u, 1.4 + i * 0.3);
          mono(40, y + 5, a, { 'font-size': 15, 'font-weight': 700, opacity: s }); chips(220, y, [b, b, b, '…'], s, BAD); mono(900, y + 5, '∞', { 'font-size': 22, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: s }); }); }
      return; }
    if (k <= 3) { // 라벨 → stream 폭발
      const rows = ['{app="checkout", user_id="1"}', '{app="checkout", user_id="2"}', '…', '{app="checkout", user_id="1M"}'];
      tx(40, 40, 'Loki: 라벨 조합 하나 = stream 하나', { 'font-size': 14.5, 'font-weight': 700 });
      rows.forEach((s, i) => mono(40, 82 + i * 34, s, { 'font-size': 14, fill: i === 3 ? BAD : INK, opacity: k === 2 ? fade(u, 0.2 + i * 0.3) : 1 }));
      const g = k === 2 ? E(u, 0.6, 2.4) : 1, nShow = Math.round(lerp(1, 240, g));
      for (let i = 0; i < nShow; i++) el('rect', { x: 430 + (i % 24) * 20, y: 60 + Math.floor(i / 24) * 20, width: 15, height: 15, rx: 3, fill: k === 3 ? BAD : ACC, opacity: 0.75 });
      mono(670, 284, 'stream ' + fmt(lerp(1, 1000000, g)), { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: k === 3 ? BAD : ACC });
      if (k === 3) { const m = E(u, 0.2, 1.6);
        card(150, 300, 200, 56, { rx: 10, text: 'ingester', fs: 16, mono: true, stroke: m >= 1 ? BAD : INK, color: m >= 1 ? BAD : INK });
        tx(40, 352, 'stream마다 메모리 버퍼', { 'font-size': 13.5, fill: MUT }); el('rect', { x: 40, y: 364, width: 360, height: 20, rx: 5, fill: SOFT });
        el('rect', { x: 40, y: 364, width: 360 * m, height: 20, rx: 5, fill: m > 0.8 ? BAD : WARN });
        mono(410, 380, Math.round(m * 100) + '%', { 'font-size': 15, 'font-weight': 800, fill: BAD });
        if (u > 1.7) { banner(680, 360, 'OOM · cardinality explosion', pop(u, 1.7)); cross(150, 300, 18, pop(u, 1.8)); } }
      return; }
    // k4·k5: 저장 방식 비교
    const cols = ['user.id', 'tier', 'country', 'version'];
    tx(40, 40, 'Honeycomb · columnar', { 'font-size': 15, 'font-weight': 800 });
    cols.forEach((n, i) => { const x = 40 + i * 104, s = k === 4 ? E(u, 0.2 + i * 0.2, 0.7 + i * 0.2) : 1;
      mono(x + 46, 72, n, { 'font-size': 13.5, 'text-anchor': 'middle', fill: i === 0 ? ACC : MUT, 'font-weight': 700 });
      for (let r = 0; r < 6; r++) el('rect', { x, y: 84 + r * 24, width: 92, height: 20, rx: 3, fill: i === 0 && k === 5 && r === 3 ? ACC : i === 0 ? ACCBG : SOFT, opacity: s }); });
    sub(240, 246, '속성마다 기둥 하나 · 모두 인덱싱', k === 4 ? fade(u, 1.1) : 1, { 'font-size': 14 });
    tx(520, 40, 'Tempo', { 'font-size': 15, 'font-weight': 800, opacity: k === 4 ? fade(u, 1.3) : 1 });
    if (k === 5 || u > 1.3) { pill(600, 100, 'trace_id', ACC, k === 4 ? pop(u, 1.4) : 1, { mono: true });
      for (let i = 0; i < 4; i++) el('rect', { x: 700 + i * 54, y: 84, width: 46, height: 32, rx: 4, fill: i === 2 ? ACCBG : SOFT, stroke: i === 2 ? ACC : GRID, opacity: k === 4 ? fade(u, 1.6 + i * 0.1) : 1 });
      grow(650, 100, 696, 100, k === 4 ? seg(u, 1.6, 1.9) : 1, ACC); sub(800, 150, 'trace_id로 찾고 본문은 스캔', k === 4 ? fade(u, 2.0) : 1, { 'font-size': 14 }); }
    if (k === 5) { el('rect', { x: 520, y: 190, width: 400, height: 60, rx: 10, fill: INK }); mono(540, 226, 'WHERE user.id = 123', { 'font-size': 16, fill: PANEL });
      clock(860, 220, 20, E(u, 0.4, 1.2), GOOD); mono(860, 270, '1초', { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      [['Loki label · user_id', '✗ OOM', BAD], ['Honeycomb · user_id', '✓ 1초', GOOD], ['Tempo · trace_id', '✓ 직접 인덱싱', GOOD]].forEach(([a, b, col], i) => { const y = 310 + i * 34, o = fade(u, 1.3 + i * 0.25);
        mono(60, y, a, { 'font-size': 14.5, opacity: o }); tx(420, y, b, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: o }); }); } }

  // ───────── 4. Exploration ─────────
  const UA = [['Safari 17.4', 82, 6724], ['Chrome 124', 9, 738], ['Firefox 125', 5, 410], ['curl/8.4', 4, 328]];
  const HYP = [['5xx의 user-agent?', 'Safari 17.4 82%'], ['v2.3.1 배포 영향?', 'p99 320 → 1100ms'], ['premium만 timeout?', 'DB pool 부족']];
  function log(k, u) { tx(40, 40, '가설 노트', { 'font-size': 14.5, 'font-weight': 800, fill: MUT });
    HYP.forEach(([q, a], i) => { const start = [0, 3, 4][i], doneAt = [2, 3, 4][i]; if (k < start) return; const y = 74 + i * 76, o = k === start ? fade(u, 0.1) : 1;
      card(140, y + 14, 220, 64, { rx: 10, stroke: k >= doneAt ? ACC : GRID, sw: 1.8, op: o });
      tx(44, y + 6, (i + 1) + '. ' + q, { 'font-size': 14, 'font-weight': 700, opacity: o });
      if (k > doneAt || (k === doneAt && u > 1.8)) { mono(44, y + 32, a, { 'font-size': 13.5, 'font-weight': 700, fill: ACC }); } }); }
  function s4(t, c) { const { k, u } = c;
    if (k < 5) log(k, u);
    if (k === 0) { card(600, 150, 520, 80, { rx: 14, stroke: WARN, sw: 2.5, s: pop(u, 0.3), text: '"어제 5xx 낸 요청들의\nuser-agent 분포는?"', fs: 17 });
      pill(470, 260, '대시보드 새로 만들기', OFF, pop(u, 1.2), { color: MUT }); cross(470, 260, 14, pop(u, 1.6)); pill(720, 260, '바로 쿼리로', ACC, pop(u, 1.9)); return; }
    if (k === 1) { const st = [['{app="checkout"}', 360], ['| json', 520], ['| status >= 500', 670], ['count by\nuser_agent [24h]', 850]];
      st.forEach(([s, x], i) => card(x, 140, i === 3 ? 150 : i === 0 ? 170 : 130, 64, { rx: 10, text: s, fs: 14, mono: true, stroke: i === 2 ? WARN : i === 3 ? ACC : INK, s: pop(u, 0.1 + i * 0.25) }));
      for (let i = 0; i < 14; i++) { const pass = i % 4 !== 1 ? false : true, ph = ((t * 0.55 + i / 14) % 1);
        if (pass) dot([[290, 200], [780, 200]], ph, BAD, 5); else { if (ph < 0.62) dot([[290, 200], [780, 200]], ph, OFF, 5); } }
      tx(670, 240, '5xx만 통과', { 'font-size': 14, fill: WARN, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.2) });
      sub(600, 300, 'status · user_agent는 json이 뽑은 필드다', fade(u, 1.6), { 'font-size': 14.5 }); return; }
    if (k === 2) { tx(300, 54, '5xx 요청의 user-agent (n = 8,200)', { 'font-size': 15, 'font-weight': 800 });
      UA.forEach(([n, p, cnt], i) => { const y = 90 + i * 56, f = E(u, 0.3 + i * 0.25, 1.2 + i * 0.25);
        mono(300, y + 14, n, { 'font-size': 15, 'font-weight': 700, fill: i ? INK : BAD });
        el('rect', { x: 430, y, width: 380, height: 22, rx: 4, fill: SOFT }); el('rect', { x: 430, y, width: Math.max(2, 380 * p / 100 * f), height: 22, rx: 4, fill: i ? OFF : BAD });
        mono(820, y + 16, Math.round(p * f) + '%', { 'font-size': 15, 'font-weight': 800, fill: i ? INK : BAD });
        mono(430, y + 42, fmt(cnt * f) + '건', { 'font-size': 13.5, fill: MUT }); });
      pill(600, 330, '◀ 의심: Safari 17.4', BAD, pop(u, 2.0)); return; }
    if (k === 3) { tx(300, 54, 'WHERE app.version = "v2.3.1" · PERCENTILE(0.99)', { 'font-size': 14.5, 'font-weight': 700, class: 'mono' });
      const ax = (v) => 410 + v / 1200 * 440; [['배포 전', 320, OFF], ['v2.3.1 이후', 1100, BAD]].forEach(([n, v, col], i) => { const y = 110 + i * 80, f = E(u, 0.3 + i * 0.6, 1.2 + i * 0.6);
        tx(396, y + 20, n, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end' }); el('rect', { x: 410, y, width: Math.max(2, (ax(v) - 410) * f), height: 30, rx: 5, fill: col });
        mono(ax(v * f) + 10, y + 21, Math.round(v * f) + 'ms', { 'font-size': 16, 'font-weight': 800, fill: i ? BAD : INK }); });
      pill(610, 300, '배포가 원인 · p99 약 3배', BAD, pop(u, 2.1)); return; }
    if (k === 4) { tx(300, 54, 'WHERE user.tier = "premium" · GROUP BY error.type', { 'font-size': 14.5, 'font-weight': 700, class: 'mono' });
      [['premium', 120, true], ['그 외 등급', 230, false]].forEach(([n, y, bad], i) => { const o = fade(u, 0.3 + i * 0.4);
        tx(300, y + 5, n, { 'font-size': 15, 'font-weight': 700, opacity: o });
        el('line', { x1: 400, y1: y, x2: 900, y2: y, stroke: GRID, 'stroke-width': 2, opacity: o });
        for (let j = 0; j < 8; j++) { const ph = (t * 0.4 + j / 8) % 1; el('circle', { cx: 400 + ph * 500, cy: y, r: 6, fill: bad && j % 2 ? BAD : GOOD, opacity: o }); } });
      card(650, 176, 300, 40, { rx: 20, text: 'error.type = DB connection pool 부족', fs: 14, stroke: BAD, color: BAD, s: pop(u, 1.6) });
      grow(650, 156, 650, 132, seg(u, 1.8, 2.1), BAD); return; }
    // k5: 질문의 자유도 = MTTR
    tx(40, 60, '새 장애에 대한 질문 하나', { 'font-size': 16, 'font-weight': 800 });
    const lane = (y, name, steps, col, d) => { tx(40, y + 6, name, { 'font-size': 15, 'font-weight': 700, fill: col });
      let x = 230; steps.forEach((s, i) => { const w = tw(s, 14) + 30, o = pop(u, d + i * 0.35); card(x + w / 2, y, w, 40, { rx: 10, text: s, fs: 14, stroke: col, s: o });
        if (i < steps.length - 1) grow(x + w + 2, y, x + w + 24, y, seg(u, d + i * 0.35 + 0.2, d + i * 0.35 + 0.4), MUT); x += w + 28; }); return x; };
    const e1 = lane(140, '모니터링', ['질문', '규칙·대시보드 수정', '재배포', '답'], MUT, 0.2), e2 = lane(240, 'Observability', ['질문', '쿼리', '답'], ACC, 1.2);
    el('line', { x1: 230, y1: 312, x2: 230 + (e1 - 258) * E(u, 1.8, 2.4), y2: 312, stroke: MUT, 'stroke-width': 6, 'stroke-linecap': 'round' });
    el('line', { x1: 230, y1: 340, x2: 230 + (e2 - 258) * E(u, 1.8, 2.4), y2: 340, stroke: ACC, 'stroke-width': 6, 'stroke-linecap': 'round' });
    tx(40, 334, 'MTTR', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.8) }); }

  const quiz = [
    { q: '알람 4개가 모두 녹색인데 "user_id=123만 결제가 느리다"는 신고가 왔다. 모니터링이 이것을 못 잡은 이유는 무엇인가?',
      o: ['임계값이 너무 높게 잡혀 있어서', '미리 정한 4개 지표에 user_id 기준 칸이 없어서', 'Prometheus가 15초마다만 수집해서'], a: 1,
      why: 'CCTV는 정해진 구역만 비춘다. CPU 45%, Memory 62%, Disk 38%, RPS 420/s는 모두 정상이지만 user_id로 나눠 보는 칸은 처음부터 없었다.' },
    { q: 'span에 user.id, app.version 같은 속성을 미리 붙여 두는 까닭은 무엇인가?',
      o: ['span 전송 크기를 줄이려고', '나중에 처음 보는 질문을 그 속성으로 바로 던지려고', '알람 임계값을 자동으로 정하려고'], a: 1,
      why: '속성은 미래의 질문을 위한 단서다. 장애 뒤에 WHERE user.id = 123으로 p99 1200ms를 새 대시보드 없이 얻는다.' },
    { q: 'Loki에서 user_id를 라벨로 붙이면 ingester가 죽는 이유는 무엇인가?',
      o: ['라벨 조합마다 stream이 생겨 100만 개가 되고 stream마다 메모리를 잡아서', 'user_id가 숫자라서 라벨에 넣을 수 없어서', 'json 파싱이 실패해서'], a: 0,
      why: '라벨 조합 하나가 stream 하나다. 고유값 1,000,000인 user_id는 stream도 1,000,000개를 만들고 버퍼가 메모리를 다 쓴다.' },
    { q: 'ad-hoc 탐색이 모니터링보다 MTTR을 줄이는 이유는 무엇인가?',
      o: ['알람을 더 많이 보내서', '수집 주기가 더 짧아서', '새 질문을 재배포 없이 쿼리 한 번으로 답해서'], a: 2,
      why: '5xx의 user-agent 분포처럼 처음 떠올린 가설도 바로 쿼리로 확인한다. Safari 17.4 82%라는 답이 대시보드를 만들기 전에 나온다.' },
  ];

  const summary = [
    '모니터링은 미리 정한 지표만 본다. 4개가 녹색이어도 목록 밖의 장애는 보이지 않는다.',
    'span에 user.id나 app.version 같은 속성을 붙이면 나중에 그 속성으로 새 질문을 던질 수 있다.',
    'user_id처럼 고유값이 100만 개인 값을 Loki 라벨로 쓰면 stream이 폭발해 수집기가 죽는다.',
    '가설이 떠오를 때마다 쿼리로 바로 확인하면 재배포 없이 원인 후보를 좁혀 MTTR이 준다.',
  ];
  const review = [
    { q: 'p99를 user_id별로 보려고 Prometheus 지표에 user_id 라벨을 붙이자고 한다. 먼저 걱정할 것은?',
      o: ['scrape 간격이 늘어난다', '고유값이 많아 시계열 수가 폭발한다', 'Histogram 버킷이 사라진다'], a: 1,
      why: '라벨 조합마다 시계열이나 stream이 하나씩 생긴다. 고카디널리티 단서는 span 속성이나 컬럼 저장소에 두는 편이 맞다.' },
    { q: '배포 뒤 일부 사용자만 느리다는 신고가 왔다. 4개 알람은 녹색이다. 가장 빠른 다음 행동은?',
      o: ['app.version 속성으로 배포 전후 p99를 쿼리한다', 'CPU 임계를 75%에서 50%로 낮춘다', '대시보드를 새로 만들어 재배포한다'], a: 0,
      why: '미리 붙인 속성이 있으면 질문을 바로 던질 수 있다. 이 장의 예에서 v2.3.1 p99가 320ms에서 1100ms로 뛴 것이 쿼리 한 번에 보였다.' },
    { q: '5xx 요청의 user-agent 분포를 LogQL로 뽑았더니 Safari 17.4가 82%였다. 이 결과가 알려 주는 것은?',
      o: ['Safari 17.4 사용자가 전체 사용자의 82%다', '서버 CPU가 82%까지 올랐다', '실패한 요청 중 82%가 Safari 17.4에서 왔다'], a: 2,
      why: '쿼리는 status >= 500인 줄만 남긴 뒤 user_agent별로 셌다. 8,200건 중 6,724건이라 82%다.' },
  ];

  R.page({ title: 'CCTV와 형사', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
