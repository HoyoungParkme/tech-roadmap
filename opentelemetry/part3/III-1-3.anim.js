/* III-1-3 Processor — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 표본: 옛 패널의 span 8개(favicon 은 필터 조건과 맞게 GET /favicon.ico). trace_id 는 파이썬 random(42) 로 만든 예시 값이다.
 * filter 결과(8 → 5), tail_sampling 판정(FNV-1a 64 · salt "default-hash-seed" · 10%), batch 묶음(512 · 512 · 276), sha256 값은 파이썬으로 규칙을 다시 돌려 얻었다.
 * 힙 곡선·로그 레코드·메트릭 이름 일부는 예시다. */
(function () {
  const R = window.RA, { C, el, tx, G, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, clock, axes, line, hbar } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const ap = (k, u, i, a) => (k > i ? 1 : k === i ? pop(u, a ?? 0.2) : 0);
  const fo = (k, u, i, a) => (k > i ? 1 : k === i ? fade(u, a ?? 0.2) : 0);
  const chip = (cx, cy, s, col, sc, o) => pill(cx, cy, s, col, sc, Object.assign({ mono: true, fs: 13.5 }, o || {}));
  function stream(route, t, n, col, r, sp) { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.45) + i / n) % 1), col, r || 5); }
  const note = (x, y, s, op, col, a) => tx(x, y, s, Object.assign({ 'font-size': 14.5, 'font-weight': 700, fill: col || INK, opacity: op ?? 1 }, a || {}));

  // 표본 span 8개
  const SP = [
    { n: 'POST /pay', kind: 'ok', tid: 'bdd640fb', h: 0.3596 }, { n: 'GET /health', kind: 'noise' },
    { n: 'GET /orders', kind: 'ok', tid: 'bd9c66b3', h: 0.7031 }, { n: 'GET /metrics', kind: 'noise' },
    { n: 'POST /refund', kind: 'err', tid: '17fc695a', h: 0.8384 }, { n: 'GET /report', kind: 'slow', tid: '9a1de644', h: 0.9905 },
    { n: 'GET /favicon.ico', kind: 'noise' }, { n: 'GET /items', kind: 'ok', tid: '6b65a6a4', h: 0.0812 },
  ];
  const KCOL = { ok: INK, noise: WARN, err: BAD, slow: WARN };
  // 처리 칸 줄: names 순서대로, hot 번째 강조
  function line4(y, names, hot, s, o) { o = o || {}; names.forEach((n, i) => { const x = 170 + i * 200;
    card(x, y, 170, 46, { rx: 10, stroke: i === hot ? (o.col || ACC) : GRID, sw: i === hot ? 3 : 1.8, fill: i === hot ? (o.bg || ACCBG) : PANEL, s });
    mono(x, y + 5, n, { 'font-size': 14.5, 'font-weight': 800, 'text-anchor': 'middle', fill: i === hot ? (o.col || ACC) : INK, opacity: s });
    mono(x - 78, y - 30, String(i + 1), { 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: s });
    if (i < names.length - 1) el('line', { x1: x + 86, y1: y, x2: x + 114, y2: y, stroke: GRID, 'stroke-width': 2.5, opacity: s }); }); }
  const ORDER = ['memory_limiter', 'filter', 'attributes', 'batch'];

  // ---------- 1. memory_limiter ----------
  function s1(t, c) { const { k, u } = c;
    if (k <= 2) { chip(110, 70, 'otlp', INK, ap(k, u, 2, 0.2));
      card(330, 70, 220, 56, { rx: 12, stroke: BAD, sw: 3, fill: BADBG, s: ap(k, u, 0, 0.2) }); mono(330, 76, 'memory_limiter', { 'font-size': 16, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fo(k, u, 0, 0.2) });
      if (k >= 2) { el('line', { x1: 140, y1: 70, x2: 218, y2: 70, stroke: GRID, 'stroke-width': 2.5 }); stream([[140, 70], [218, 70]], t, 3, ACC, 5); mono(520, 76, 'traces · receivers: [otlp]', { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fo(k, u, 2, 0.6) }); } }
    if (k === 0) { const x0 = 120, w = 720; el('line', { x1: x0, y1: 250, x2: x0 + w, y2: 250, stroke: MUT, 'stroke-width': 2 });
      for (let i = 0; i <= 10; i++) { const s = pop(u, 0.4 + i * 0.17); el('circle', { cx: x0 + i * 72, cy: 250, r: 7 * s, fill: INFO }); mono(x0 + i * 72, 280, i + 's', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: s }); }
      note(120, 200, 'check_interval: 1s — 1초마다 힙을 잰다', fade(u, 0.6), INFO, { 'font-size': 15 });
      note(120, 340, '간격이 길면 그 사이 급증을 놓친다', fade(u, 2.2), MUT, { 'font-size': 14 }); return; }
    if (k === 1) { const ax = axes(120, 140, 620, 230, { x: [0, 10], y: [0, 640], yt: [0, 384, 512], xl: '시간 (s)', yl: '힙 MiB' });
      [[384, '소프트 384 = 512 − 128 → 새 데이터 거절', WARN], [512, '하드 512 → GC 강제', BAD]].forEach(([v, s, col]) => { el('line', { x1: 120, y1: ax.Y(v), x2: 740, y2: ax.Y(v), stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }); tx(750, ax.Y(v) + 5, s.split(' → ')[0], { 'font-size': 14, fill: col, 'font-weight': 700 }); tx(750, ax.Y(v) + 25, s.split(' → ')[1], { 'font-size': 13.5, fill: col }); });
      const pts = [[0, 180], [1, 220], [2, 300], [3, 360], [4, 420], [5, 470], [6, 540], [7, 400], [8, 330], [9, 300], [10, 290]];
      line(ax, pts, E(u, 0.3, 2.3), ACC, { sw: 3 });
      if (u > 1.2) note(ax.X(4.2), ax.Y(600), '거절', fade(u, 1.2), WARN);
      if (u > 1.7) note(ax.X(6.2), ax.Y(620), 'GC', fade(u, 1.7), BAD);
      sub(430, 405, '힙 곡선은 예시 흐름', fade(u, 2.2)); return; }
    if (k === 2) { note(120, 220, '이 파이프라인을 지나는 span은 모두 밸브를 먼저 거친다', fade(u, 1.0), INK, { 'font-size': 15 }); return; }
    if (k === 3) { line4(150, ORDER, 0, 1, { col: BAD, bg: BADBG }); ORDER.forEach((n, i) => { if (i) el('rect', { x: 85 + i * 200, y: 127, width: 170, height: 46, rx: 10, fill: PANEL, opacity: 1 - fade(u, 0.3 + i * 0.3) }); });
      el('line', { x1: 40, y1: 150, x2: 84, y2: 150, stroke: GRID, 'stroke-width': 2.5 }); stream([[40, 150], [84, 150]], t, 2, ACC, 5);
      note(120, 260, '뒤쪽이 메모리를 쓰기 전에 입구에서 막는다', fade(u, 1.6), INK, { 'font-size': 15 });
      note(120, 290, 'processors: [memory_limiter, filter, attributes, batch]', fade(u, 2.0), MUT, { 'font-size': 14, class: 'mono' }); return; }
    // k4: 잘못된 순서
    const bad = ['filter', 'attributes', 'batch', 'memory_limiter'];
    line4(110, bad, 3, 1, { col: BAD, bg: BADBG });
    const sw = E(u, 0.3, 1.8); el('rect', { x: 570 - 70 * sw, y: 180, width: 140 * sw + 60, height: 60 + 120 * sw, rx: 12, fill: WARNBG, stroke: WARN, 'stroke-width': 2.5 });
    note(600, 220 + 50 * sw, '쌓인 배치', fade(u, 0.6), WARN, { 'text-anchor': 'middle' });
    cross(770, 62, 14, pop(u, 1.9)); note(120, 380, '밸브가 닫힐 때는 이미 배치가 메모리를 다 먹은 뒤다', fade(u, 2.0), BAD, { 'font-size': 15 }); }

  // ---------- 2. filter ----------
  function spanRows(x, y, k, u, dropAt, o) { o = o || {}; SP.forEach((s, i) => { const yy = y + i * 40, drop = s.kind === 'noise', d = drop && k >= dropAt ? (k === dropAt ? E(u, 0.6 + i * 0.08, 1.4 + i * 0.08) : 1) : 0;
      card(x + 130 + d * 60, yy, 260, 32, { rx: 8, stroke: drop ? WARN : GRID, sw: 1.8, fill: drop && d > 0 ? WARNBG : PANEL, op: 1 - d * 0.65 });
      mono(x + 14 + d * 60, yy + 5, s.n, { 'font-size': 14, 'font-weight': 700, fill: drop ? WARN : INK, opacity: 1 - d * 0.65, 'text-decoration': d > 0.5 ? 'line-through' : null });
      mono(x + 250 + d * 60, yy + 5, s.kind, { 'font-size': 13.5, fill: KCOL[s.kind], 'text-anchor': 'end', opacity: 1 - d * 0.65 }); }); }
  function s2(t, c) { const { k, u } = c;
    spanRows(20, 60, k, u, 2);
    const kept = k >= 2 ? (k === 2 ? 8 - (u > 1.0 ? 1 : 0) - (u > 1.3 ? 1 : 0) - (u > 1.6 ? 1 : 0) : 5) : 8;
    mono(150, 400, `span ${8} → ${kept}`, { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: kept < 8 ? GOOD : INK });
    const RX = 440;
    if (k === 0) { card(RX + 220, 80, 220, 48, { rx: 10, text: 'filter/noise', fs: 16, mono: true, stroke: WARN, color: WARN, s: pop(u, 0.2) });
      mono(RX, 160, 'error_mode: ignore', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6) });
      card(RX + 120, 230, 240, 36, { rx: 8, text: '속성이 깨진 span', fs: 14, s: pop(u, 1.0) }); chip(RX + 330, 230, '평가 오류', BAD, pop(u, 1.4)); check(RX + 450, 230, 10, pop(u, 1.9));
      note(RX, 300, '평가가 실패하면 버리지 않고 통과시킨다', fade(u, 2.0), INK, { 'font-size': 14.5 }); return; }
    if (k === 1 || k === 2) { mono(RX, 70, 'traces.span:', { 'font-size': 15, fill: MUT, 'font-weight': 700 });
      ['http.target == "/health"', 'http.target == "/metrics"', 'name == "GET /favicon.ico"'].forEach((s, i) => { const y = 110 + i * 62;
        card(RX + 230, y, 440, 40, { rx: 8, text: s, fs: 14, mono: true, stroke: WARN, s: k === 1 ? pop(u, 0.3 + i * 0.3) : 1 });
        if (i < 2) mono(RX + 230, y + 37, 'OR', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: k === 1 ? fade(u, 1.4 + i * 0.2) : 1 }); });
      note(RX, 330, k === 1 ? '하나라도 참이면 그 span은 버린다' : 'noise 세 개가 사라진다', k === 1 ? fade(u, 1.9) : fade(u, 1.8), k === 1 ? INK : WARN, { 'font-size': 15 }); return; }
    if (k === 3) { mono(RX, 70, 'metrics.metric:', { 'font-size': 15, fill: MUT, 'font-weight': 700 });
      [['http.server.duration', 0], ['queue.internal.debug', 1], ['process.cpu.time', 0]].forEach(([m, d], i) => { const y = 120 + i * 50;
        mono(RX, y, m, { 'font-size': 15, 'font-weight': 700, fill: d ? OFF : INK, opacity: fade(u, 0.2 + i * 0.15) });
        if (d) el('line', { x1: RX - 4, y1: y - 5, x2: lerp(RX - 4, RX + 200, E(u, 1.0, 1.5)), y2: y - 5, stroke: BAD, 'stroke-width': 3 }); else check(RX + 260, y - 5, 8, pop(u, 1.4 + i * 0.1)); });
      note(RX, 300, 'name == "queue.internal.debug" 하나로 통째로 뺀다', fade(u, 1.8), INK, { 'font-size': 14 }); note(RX, 324, '(남은 두 이름은 예시)', fade(u, 1.8), MUT, { 'font-size': 13.5 }); return; }
    if (k === 4) { mono(RX, 70, 'logs.log_record:  severity_number < WARN', { 'font-size': 14.5, fill: MUT, 'font-weight': 700 });
      ['INFO', 'DEBUG', 'WARN', 'INFO', 'ERROR', 'DEBUG'].forEach((lv, i) => { const keep = lv === 'WARN' || lv === 'ERROR', y = 110 + i * 40, d = keep ? 0 : E(u, 0.9 + i * 0.1, 1.5 + i * 0.1);
        card(RX + 120 + d * 40, y, 220, 30, { rx: 6, stroke: keep ? (lv === 'ERROR' ? BAD : WARN) : GRID, sw: 1.8, op: 1 - d * 0.7 });
        mono(RX + 30 + d * 40, y + 5, lv, { 'font-size': 14, 'font-weight': 700, fill: keep ? (lv === 'ERROR' ? BAD : WARN) : MUT, opacity: 1 - d * 0.7 }); if (keep) check(RX + 260, y, 8, pop(u, 1.8)); });
      note(RX + 290, 210, '로그 6건 → 2건', fade(u, 2.0), INK, { 'font-size': 15 }); note(RX + 290, 236, '(레코드는 예시)', fade(u, 2.0), MUT, { 'font-size': 13.5 }); return; }
    // k5: 효과와 대가
    hbar(RX, 110, 360, 8, 8, { col: OFF, text: 'span 8', u: 1 }); hbar(RX, 150, 360, 5, 8, { col: GOOD, text: 'span 5', u: E(u, 0.3, 1.2) });
    note(RX, 90, '저장·전송량 = 백엔드 비용', fade(u, 0.2), INK, { 'font-size': 14.5 });
    card(RX + 230, 290, 440, 90, { rx: 10, stroke: BAD, sw: 2, fill: BADBG, s: pop(u, 1.4) });
    note(RX + 30, 280, '/pay까지 버리면', fade(u, 1.6), BAD, { 'font-size': 15 }); note(RX + 30, 306, '장애 때 볼 근거가 사라진다', fade(u, 1.6), BAD, { 'font-size': 15 }); }

  // ---------- 3. attributes / redaction ----------
  function s3(t, c) { const { k, u } = c;
    const x0 = 40, y0 = 70;
    if (k === 6) { line4(90, ['filter', 'batch', 'attributes', '→ 백엔드'], 2, 1, { col: BAD, bg: BADBG });
      const p = E(u, 0.3, 1.6); R.fly(370, 160, 860, 160, p, 'user.id=u-1042', { mono: true, fill: BAD, stay: true });
      note(80, 260, 'batch가 먼저 묶어 내보내면', fade(u, 1.4), INK, { 'font-size': 16 }); note(80, 290, 'attributes가 지우기 전에 PII가 백엔드에 남는다', fade(u, 1.7), BAD, { 'font-size': 16 });
      chip(480, 360, 'processors: [memory_limiter, filter, attributes, batch]', GOOD, pop(u, 2.1)); return; }
    el('rect', { x: x0, y: y0 - 40, width: 560, height: 260, rx: 12, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    mono(x0 + 16, y0 - 14, 'span · POST /pay', { 'font-size': 15, 'font-weight': 800 });
    const del = k >= 1 ? (k === 1 ? E(u, 0.6, 1.4) : 1) : 0, hs = k >= 2 ? (k === 2 ? E(u, 0.6, 1.2) : 1) : 0, mk = k >= 5 ? (k === 5 ? E(u, 0.5, 1.1) : 1) : 0;
    const rows = [
      ['http.request.header.authorization', '"Bearer eyJ…"', del > 0 ? { gone: true, op: 1 - del * 0.6 } : {}],
      ['user.id', hs > 0.5 ? '"1fc56e58…"' : '"u-1042"', hs > 0.5 ? { col: GOOD } : {}],
      ['payment.note', mk > 0.5 ? '"card ****"' : '"card 4111111111111111"', mk > 0.5 ? { col: GOOD } : k === 4 ? { col: BAD } : {}],
      ['http.target', '"/pay"', {}],
    ];
    if (k >= 3) rows.push(['team', '"payments"', { col: GOOD, op: k === 3 ? fade(u, 0.8) : 1 }]);
    rows.forEach(([a, b, st], i) => { const y = y0 + 22 + i * 40;
      mono(x0 + 16, y, a, { 'font-size': 14, 'font-weight': 700, fill: st.gone ? OFF : INK, opacity: st.op ?? 1, 'text-decoration': st.gone ? 'line-through' : null });
      mono(x0 + 300, y, b, { 'font-size': 14, fill: st.col || (st.gone ? OFF : INK), opacity: st.op ?? 1, 'font-weight': st.col ? 700 : 400 }); });
    if (k === 4) { const r = Math.floor(lerp(0, 4.99, E(u, 0.3, 2.0))); el('rect', { x: x0 + 6, y: y0 + 4 + Math.min(r, 3) * 40, width: 548, height: 30, rx: 6, fill: 'none', stroke: INFO, 'stroke-width': 2.5 }); }
    // 오른쪽: actions 목록
    const RX = 640, acts = [['1', 'delete', 'authorization', BAD], ['2', 'hash', 'user.id', GOOD], ['3', 'upsert', 'team=payments', INFO]];
    mono(RX, 50, 'attributes/pii · actions', { 'font-size': 14.5, fill: MUT, 'font-weight': 700 });
    acts.forEach(([n, a, b, col], i) => { const y = 90 + i * 42, on = k === i + 1, s = k === 0 ? pop(u, 0.3 + i * 0.3) : 1;
      card(RX + 140, y, 280, 34, { rx: 8, stroke: on ? col : GRID, sw: on ? 2.8 : 1.6, s }); mono(RX + 12, y + 5, n + '. ' + a, { 'font-size': 14, 'font-weight': 800, fill: col, opacity: s }); mono(RX + 120, y + 5, b, { 'font-size': 13.5, opacity: s }); });
    if (k === 0) note(RX, 240, '적은 순서대로 차례로 적용된다', fade(u, 1.6), INK, { 'font-size': 14.5 });
    if (k === 2) { note(RX, 240, 'sha256 · 되돌릴 수 없다', fade(u, 1.2), GOOD, { 'font-size': 14.5 }); note(RX, 266, '같은 u-1042는 늘 같은 해시', fade(u, 1.8), INK, { 'font-size': 14.5 }); note(RX, 292, '→ 사용자별 추적은 유지', fade(u, 2.0), INK, { 'font-size': 14.5 }); }
    if (k === 3) note(RX, 240, '소유 팀 · 비용 귀속 표시', fade(u, 1.2), INFO, { 'font-size': 14.5 });
    if (k >= 4) { card(RX + 140, 260, 280, 34, { rx: 8, stroke: INFO, sw: 2.4, s: k === 4 ? pop(u, 0.2) : 1 }); mono(RX + 12, 265, 'redaction/card', { 'font-size': 14, 'font-weight': 800, fill: INFO });
      mono(RX, 310, k === 4 ? 'allow_all_keys: 값 자체를 검사' : "blocked_values: '[0-9]{13,16}'", { 'font-size': 13.5, fill: k === 4 ? INFO : BAD, 'font-weight': 700, opacity: k === 4 ? fade(u, 0.6) : fade(u, 0.2) }); }
    if (k === 5) { note(RX, 344, '13~16자리 숫자 → ****', fade(u, 1.2), GOOD, { 'font-size': 14.5 }); note(RX, 370, 'summary: debug → 가린 내역 요약 속성', fade(u, 1.8), MUT, { 'font-size': 13.5 }); }
    if (k <= 5) sub(320, 405, 'span 값(Bearer…, u-1042, 카드 번호)은 예시', 1); }

  // ---------- 4. batch ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 3) { line4(110, ORDER, 3, 1, { col: GOOD, bg: GOODBG }); el('line', { x1: 856, y1: 110, x2: 920, y2: 110, stroke: GRID, 'stroke-width': 2.5 }); stream([[856, 110], [920, 110]], t, 1, GOOD, 7);
      note(80, 220, '버리고(filter) 지운(attributes) 뒤에 묶어야 헛일이 없다', fade(u, 0.8), INK, { 'font-size': 15.5 }); note(80, 252, '묶음은 그대로 exporter로 간다', fade(u, 1.4), MUT, { 'font-size': 14.5 }); return; }
    if (k === 4) { note(80, 70, '1300건을 보낼 때 요청 수', fade(u, 0.2), INK, { 'font-size': 16 });
      hbar(260, 120, 520, 1300, 1300, { col: BAD, text: '1300번', u: E(u, 0.3, 1.2) }); tx(80, 134, 'batch 없음', { 'font-size': 15, 'font-weight': 700 });
      hbar(260, 180, 520, 3, 1300, { col: GOOD, text: '3번', u: E(u, 0.8, 1.6) }); tx(80, 194, 'batch 있음', { 'font-size': 15, 'font-weight': 700 });
      note(80, 280, '요청이 줄고 큰 묶음일수록 압축이 잘 된다', fade(u, 1.8), INK, { 'font-size': 15 }); note(80, 310, '→ CPU · 대역폭 절감', fade(u, 2.1), GOOD, { 'font-size': 15 }); return; }
    if (k === 5) { card(250, 120, 220, 60, { rx: 12, stroke: OFF, sw: 2, fill: PANEL, dash: '6 5' }); mono(250, 126, 'batch processor', { 'font-size': 15, 'font-weight': 800, fill: OFF, 'text-anchor': 'middle', 'text-decoration': 'line-through' });
      chip(250, 180, 'deprecated', BAD, pop(u, 0.3));
      card(700, 140, 300, 110, { rx: 12, stroke: ACC, sw: 2.5, fill: ACCBG, s: pop(u, 0.6) }); mono(700, 110, 'otlp/tempo', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
      mono(700, 140, 'sending_queue:', { 'font-size': 14, 'text-anchor': 'middle', opacity: fade(u, 0.9) }); mono(700, 166, 'batch: {}', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.1) });
      const p = E(u, 1.0, 1.9); for (let i = 0; i < 6; i++) el('rect', { x: lerp(200, 640, p) + (i % 3) * 22, y: 260 + Math.floor(i / 3) * 22, width: 18, height: 18, rx: 3, fill: ACC, opacity: 0.8 });
      note(80, 340, '묶는 일이 exporter의 큐로 옮겨 간다', fade(u, 1.9), INK, { 'font-size': 15.5 }); note(80, 370, '기본 200ms · 8192건, 원리는 같다', fade(u, 2.2), MUT, { 'font-size': 14.5 }); return; }
    // k0~2: 상자에 담기
    const BX = 520; el('rect', { x: BX - 130, y: 60, width: 260, height: 120, rx: 12, fill: GOODBG, stroke: GOOD, 'stroke-width': 2.5, opacity: ap(k, u, 0, 0.2) });
    mono(BX, 50, 'batch', { 'font-size': 16, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fo(k, u, 0, 0.2) });
    if (k === 0) { for (let i = 0; i < 5; i++) { const p = E(u, 0.6 + i * 0.25, 1.3 + i * 0.25); const x = lerp(80, BX - 100 + i * 46, p), y = lerp(120, 120, p); el('rect', { x: x - 16, y: y - 16, width: 32, height: 32, rx: 5, fill: ACC, opacity: 0.85 }); }
      note(80, 260, '가공이 끝난 span을 모아 한 번에 보낸다', fade(u, 1.8), INK, { 'font-size': 15.5 }); return; }
    if (k === 2) { chip(140, 120, 'otlp', INK, pop(u, 0.2)); el('line', { x1: 170, y1: 120, x2: BX - 134, y2: 120, stroke: GRID, 'stroke-width': 2.5 }); stream([[170, 120], [BX - 134, 120]], t, 4, ACC, 5);
      note(80, 260, 'otlp로 받은 span이 이 파이프라인을 지난다', fade(u, 0.8), INK, { 'font-size': 15.5 }); return; }
    // k1: 1300건 → 512 · 512 · 276
    const x0 = 80, w = 800, X = (v) => x0 + (v / 1300) * w, y = 270, g = E(u, 0.3, 2.2) * 1300;
    el('rect', { x: x0, y, width: w, height: 30, rx: 6, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    [[0, 512, ACC, '512 (크기 도달)'], [512, 1024, INFO, '512 (크기 도달)'], [1024, 1300, WARN, '276 (5s timeout)']].forEach(([a, b, col, s]) => { if (g <= a) return;
      el('rect', { x: X(a) + 2, y: y + 3, width: X(Math.min(b, g)) - X(a) - 4, height: 24, rx: 4, fill: col, opacity: 0.75 });
      if (g >= b) mono((X(a) + X(b)) / 2, y + 52, s, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: col }); });
    mono(x0, y - 12, '한 건씩 1300건 도착 →', { 'font-size': 14, fill: MUT });
    [['send_batch_size', '512 · 차면 즉시'], ['timeout', '5s · 안 차도 보냄'], ['send_batch_max_size', '1024 · 넘으면 나눔']].forEach(([a, b], i) => { mono(40, 88 + i * 30, a, { 'font-size': 13.5, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.2) }); mono(210, 88 + i * 30, b, { 'font-size': 13.5, fill: GOOD, opacity: fade(u, 0.2 + i * 0.2) }); });
    sub(480, 375, '1300건 → 묶음 3개 (규칙을 파이썬으로 다시 계산)', fade(u, 2.3)); }

  // ---------- 5. tail_sampling ----------
  const KEEP5 = SP.filter((s) => s.kind !== 'noise');   // filter 뒤 5개
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { [['head', 80, '첫 span 때 주사위', 0.2], ['tail', 240, '트레이스가 끝난 뒤 전체를 보고', 1.0]].forEach(([n, y, s, a]) => {
        mono(60, y, n, { 'font-size': 17, 'font-weight': 800, fill: n === 'tail' ? ACC : MUT, opacity: fade(u, a) });
        for (let i = 0; i < 5; i++) el('rect', { x: 160 + i * 110, y: y - 20 + (i % 2) * 14, width: 96, height: 14, rx: 4, fill: i === 2 && n === 'tail' ? BAD : INFO, opacity: fade(u, a + 0.1 + i * 0.1) * 0.8 });
        const dx = n === 'head' ? 160 : 720; el('line', { x1: dx, y1: y - 40, x2: dx, y2: y + 24, stroke: n === 'head' ? MUT : ACC, 'stroke-width': 3, opacity: fade(u, a + 0.6) });
        note(dx + 10, y + 48, s, fade(u, a + 0.7), n === 'head' ? MUT : ACC, { 'font-size': 14.5 }); });
      note(60, 380, 'tail은 에러 span이 중간에 있어도 보고 고를 수 있다', fade(u, 2.2), INK, { 'font-size': 15 }); return; }
    if (k === 1) { clock(140, 150, 50, E(u, 0.2, 2.6), WARN, 'decision_wait 10s');
      for (let i = 0; i < 100; i++) { const x = 300 + (i % 20) * 30, y = 70 + Math.floor(i / 20) * 30; el('rect', { x, y, width: 24, height: 24, rx: 4, fill: i < lerp(0, 100, E(u, 0.4, 2.4)) ? ACC : PANEL, stroke: GRID, 'stroke-width': 1, opacity: 0.8 }); }
      note(300, 250, 'num_traces 50000 — 동시에 들고 있는 트레이스 상한 (한 칸 = 500)', fade(u, 1.0), INK, { 'font-size': 14.5 });
      note(300, 280, '10s 동안 span을 모아 트레이스를 완성한 뒤 판정', fade(u, 1.6), ACC, { 'font-size': 14.5 }); return; }
    if (k === 5) { // 분산 시 주의
      ['collector-1', 'collector-2'].forEach((n, i) => { card(600, 110 + i * 150, 180, 56, { rx: 10, text: n, fs: 15, mono: true, stroke: INFO }); });
      note(40, 60, 'trace bdd640fb… 의 span 3개', fade(u, 0.2), INK, { 'font-size': 15 });
      const A = [[420, 95], [420, 260], [420, 125]], B = [[420, 80], [420, 110], [420, 140]];
      [0, 1, 2].forEach((i) => { const [bx, by] = u < 1.3 ? A[i] : B[i], p = u < 1.3 ? seg(u, 0.2 + i * 0.15, 0.9 + i * 0.15) : seg(u, 1.5 + i * 0.15, 2.2 + i * 0.15);
        R.fly(100, 150 + i * 60, bx, by, p, 'span ' + (i + 1), { mono: true, fill: ACC, stay: true }); });
      if (u < 1.2) note(620, 210, '나뉘면 둘 다 반쪽만 본다', fade(u, 0.8), BAD, { 'font-size': 14.5, 'text-anchor': 'middle' });
      if (u >= 1.2) { chip(640, 40, 'loadbalancing exporter · trace_id 기준', GOOD, pop(u, 1.2)); note(620, 210, '같은 trace_id → 한 인스턴스', fade(u, 1.8), GOOD, { 'font-size': 14.5, 'text-anchor': 'middle' }); }
      note(40, 400, '대기 시간·버퍼 상한을 넘기면 메모리가 급증한다', fade(u, 2.2), WARN, { 'font-size': 14.5 }); return; }
    // k2~4: 정책 표
    const cols = [['keep-errors', BAD, 2], ['keep-slow', WARN, 3], ['sample-rest 10%', INFO, 4]];
    mono(40, 50, 'filter를 지난 트레이스 5개', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
    cols.forEach(([n, col, at], j) => { const x = 470 + j * 150; if (k < at) { mono(x, 50, n, { 'font-size': 13.5, fill: OFF, 'text-anchor': 'middle', 'font-weight': 700 }); return; }
      mono(x, 50, n, { 'font-size': 13.5, fill: col, 'text-anchor': 'middle', 'font-weight': 800, opacity: k === at ? fade(u, 0.2) : 1 }); });
    let kept = 0;
    KEEP5.forEach((s, i) => { const y = 92 + i * 52;
      const keepBy = s.kind === 'err' ? 2 : s.kind === 'slow' ? 3 : s.h <= 0.1 ? 4 : -1, done = keepBy >= 0 && k >= keepBy, decided = k === 4 || done;
      const op = k === 4 && keepBy < 0 ? 1 - 0.6 * fade(u, 2.0) : 1;
      card(200, y, 320, 40, { rx: 8, stroke: done ? GOOD : GRID, sw: done ? 2.6 : 1.6, fill: done ? GOODBG : PANEL, op });
      mono(56, y + 5, s.n, { 'font-size': 14.5, 'font-weight': 700, fill: KCOL[s.kind], opacity: op }); mono(340, y + 5, s.tid + '…', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: op });
      if (s.kind === 'err') mono(368, y + 5, 'ERROR', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: op });
      if (s.kind === 'slow') mono(368, y + 5, '> 1000ms', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: op });
      cols.forEach(([n, col, at], j) => { if (k < at) return; const x = 470 + j * 150, cur = k === at, a = cur ? 0.3 + i * 0.2 : 0;
        if (j === 2) { if (keepBy >= 0 && keepBy < 4) { mono(x, y + 5, '—', { 'font-size': 14, fill: OFF, 'text-anchor': 'middle' }); return; }
          mono(x, y + 5, s.h.toFixed(3), { 'font-size': 14, 'text-anchor': 'middle', fill: s.h <= 0.1 ? GOOD : MUT, 'font-weight': 700, opacity: cur ? fade(u, a) : 1 }); if (s.h <= 0.1) check(x + 46, y, 8, cur ? pop(u, a + 0.6) : 1); return; }
        const hit = (j === 0 && s.kind === 'err') || (j === 1 && s.kind === 'slow');
        if (hit) check(x, y, 10, cur ? pop(u, a) : 1); else if (keepBy < 0 || keepBy > at) mono(x, y + 5, '·', { 'font-size': 16, fill: OFF, 'text-anchor': 'middle' }); });
      if (done && (keepBy < k || u > 1.2)) kept++; });
    if (k === 4) { note(40, 380, '해시 ÷ 2⁶⁴ ≤ 0.1이면 보존 (FNV-1a, 판정은 실제 규칙으로 계산)', fade(u, 1.2), INFO, { 'font-size': 14 });
      note(40, 406, '5개 중 3개 보존 · 정상 트레이스 1만 개면 1,040개', fade(u, 2.0), INK, { 'font-size': 14.5 }); }
    else mono(40, 392, `보존 ${kept}`, { 'font-size': 18, 'font-weight': 800, fill: GOOD }); }

  const quiz = [
    { q: 'memory_limiter를 batch 뒤에 두면 왜 효과가 없나?',
      o: ['check_interval이 무시되기 때문에', '배치가 이미 메모리를 다 쓴 뒤에야 거절이 시작되기 때문에', 'batch가 memory_limiter 설정을 덮어쓰기 때문에'], a: 1,
      why: '밸브는 입구에서 막아야 한다. 뒤에 두면 앞쪽 batch가 쌓은 데이터가 이미 힙 384MiB 선을 넘긴 뒤다.' },
    { q: 'filter/noise의 span 조건 세 개 중 하나만 참이면 그 span은 어떻게 되나?',
      o: ['버려진다', '세 조건이 모두 참이어야 버려지므로 남는다', 'error_mode에 따라 다시 평가된다'], a: 0,
      why: '같은 목록의 조건은 OR로 묶인다. 표본 8개 중 /health·/metrics·/favicon.ico 세 개가 버려져 5개가 남았다.' },
    { q: 'user.id를 delete가 아니라 hash로 처리하는 이유는 무엇인가?',
      o: ['hash가 더 빨라서', '나중에 원래 값으로 되돌리려고', '원래 값은 숨기되 같은 사용자의 요청끼리는 계속 묶어 보려고'], a: 2,
      why: 'sha256은 되돌릴 수 없지만 같은 u-1042는 늘 같은 해시가 된다. 지우면 사용자별 추적이 끊긴다.' },
    { q: 'send_batch_size 512, timeout 5s일 때 span이 한 건씩 1300건 들어오면 묶음은 어떻게 나가나?',
      o: ['1300건이 한 묶음으로', '512 · 512 · 276, 마지막은 5s를 기다린 뒤', '1024 · 276'], a: 1,
      why: '512건이 찰 때마다 바로 보내고, 남은 276건은 크기를 못 채워 timeout 5s에 나간다.' },
    { q: '이 장의 tail_sampling 설정에서 /pay·/orders·/items 같은 정상 트레이스는 어떻게 남나?',
      o: ['모두 버려진다', '모두 남는다', 'trace_id 해시로 약 10%만 남는다'], a: 2,
      why: '에러·지연 정책에 안 걸린 트레이스는 확률 정책이 판정한다. 표본에서는 해시가 0.081인 /items만 남았다.' },
  ];
  const summary = [
    'memory_limiter는 맨 앞에서 384MiB를 넘으면 새 데이터를 거절해 Collector를 지킨다.',
    'filter는 조건 중 하나만 맞아도 버리고, 표본 8개 중 노이즈 3개가 빠졌다.',
    'attributes는 인증 헤더를 지우고 user.id를 해시해 PII가 백엔드에 남지 않게 한다.',
    'batch는 맨 뒤에서 묶어 보내고, tail_sampling은 트레이스를 다 본 뒤 에러·지연을 남긴다.',
  ];
  const review = [
    { q: '대시보드 비용을 줄이려고 filter를 넣었더니 장애 때 결제 요청 트레이스가 하나도 없었다. 먼저 확인할 것은?',
      o: ['filter 조건이 /health 같은 노이즈 말고 /pay까지 잡고 있는지', 'batch의 timeout이 너무 긴지', 'memory_limiter의 spike 값이 작은지'], a: 0,
      why: '조건은 OR라 하나만 넓어도 많이 버린다. 확실히 쓸모없는 것만 지워야 장애 근거가 남는다.' },
    { q: '백엔드에서 user.id 원래 값이 보였다. processors는 [memory_limiter, filter, batch, attributes] 였다. 원인은?',
      o: ['hash 대신 delete를 써야 해서', 'attributes가 batch 뒤에 있어 묶음이 먼저 나갔다', 'filter가 user.id를 되살렸다'], a: 1,
      why: '가공은 batch 앞에서 끝나야 한다. 순서는 memory_limiter, filter, attributes, batch다.' },
    { q: 'Collector를 두 대로 늘린 뒤 에러 트레이스가 가끔 반쪽만 남는다. 무엇을 추가해야 하나?',
      o: ['decision_wait를 1s로 줄이기', 'sampling_percentage를 100으로 올리기', '앞단에 trace_id 기준으로 보내는 loadbalancing exporter 두기'], a: 2,
      why: 'tail_sampling은 한 트레이스의 span이 한 인스턴스에 모여야 전체를 보고 판단한다.' },
  ];

  R.page({ title: 'Processor 가공 라인', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
