/* II-2-1 Grafana 대시보드 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 보드 안의 panel 칸(시계열·stat·gauge), 변수 드롭다운이 선을 바꾸는 모습, metric·log 패널과 Tempo 폭포수,
 *       git 저장소에서 Grafana 폴더로 보드 파일이 동기화되는 흐름.
 * 숫자: 페이지의 p99 배열(초, 24분)과 threshold 0.2/0.5, 30초 동기화, 6개 조합. stat·gauge 값과 로그 줄, span 길이는 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, clock, lock, spans } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통: 보드와 시계열 패널 ----------
  function topbar(title, o) { o = o || {};
    el('rect', { x: 20, y: 10, width: 920, height: 34, rx: 8, fill: INK });
    tx(36, 33, 'Grafana', { 'font-size': 15, 'font-weight': 800, fill: '#fb923c' });
    mono(110, 33, title || 'Platform / Service Health', { 'font-size': 14, fill: OFF });
    mono(924, 33, 'last 24m', { 'font-size': 13.5, fill: OFF, 'text-anchor': 'end' }); }
  function panelBox(x, y, w, h, title, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 8, fill: PANEL, stroke: o.stroke || GRID, 'stroke-width': o.sw || 1.5, opacity: o.op ?? 1 });
    if (title) tx(x + 12, y + 22, title, { 'font-size': 14, 'font-weight': 700, opacity: o.op ?? 1 });
    if (o.badge) mono(x + w - 10, y + 22, o.badge, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: o.op ?? 1 }); }
  // 시계열 그리기: data(초 단위 배열 24개) → 영역 x,y,w,h. ymax 0.7. o.unit 이면 ms 눈금
  function tsPlot(x, y, w, h, series, u, o) { o = o || {}; const N = 24, X = (i) => x + (i / (N - 1)) * w, Y = (v) => y + h - (v / 0.7) * h;
    [0.2, 0.4, 0.6].forEach((v) => { el('line', { x1: x, y1: Y(v), x2: x + w, y2: Y(v), stroke: GRID, 'stroke-width': 1 });
      if (o.axis !== false) mono(x - 6, Y(v) + 5, o.unit ? `${Math.round(v * 1000)} ms` : String(v), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); });
    if (o.th) { [[0.2, WARN], [0.5, BAD]].forEach(([v, col]) => el('line', { x1: x, y1: Y(v), x2: x + w, y2: Y(v), stroke: col, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: o.th })); }
    series.forEach((s) => { const pts = s.data.map((v, i) => [i, v]);
      R.line({ X, Y }, pts, u, s.col || BAD, { sw: 2.6 }); });
    if (o.ticks !== false) [0, 6, 12, 18, 23].forEach((i) => mono(X(i), y + h + 18, `-${24 - i}m`, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    return { X, Y }; }
  const COL = { red: BAD, blue: INFO };
  const ser = (b) => (b.series || []).map((s) => ({ data: s.data, col: COL[s.color] || BAD, name: s.name }));
  // 앞 beat 의 선에서 지금 선으로 (점마다 tween)
  function morph(c) { const cur = ser(c.beat), prev = c.prev ? ser(c.prev) : cur;
    return cur.map((s, j) => { const p = prev[j] || prev[0]; return { ...s, data: s.data.map((v, i) => tween(p.data[i], v, c.u)) }; }); }

  // ---------- 1. Panel ----------
  function s1(t, c) { const { k, u } = c, b = c.beat;
    topbar();
    const pop0 = k === 0 ? pop(u, 0.2) : 1;
    panelBox(40, 60, 560, 340, 'p99 Latency (5m)', { badge: 'timeseries', op: pop0, stroke: k <= 3 ? ACC : GRID, sw: k <= 3 ? 2.2 : 1.5 });
    if (k === 0) { sub(320, 236, 'No data', fade(u, 0.8), { 'font-size': 18, 'font-weight': 700 });
      sub(320, 264, 'title + type 두 줄로 빈 칸이 생겼다', fade(u, 1.3), { 'font-size': 15 }); }
    if (k >= 1) { const ax = tsPlot(120, 96, 460, 250, ser(b), k === 1 ? E(u, 0.8, 2.2) : 1, { unit: k >= 2, th: k === 3 ? fade(u, 0.3) : k > 3 ? 1 : 0 });
      if (k === 1) fly(320, 60, 320, 120, seg(u, 0.1, 0.8), 'histogram_quantile(0.99, …)', { mono: true, fill: INFO });
      tx(586, 112, 'p99', { 'font-size': 14, 'font-weight': 700, fill: BAD, 'text-anchor': 'end', opacity: k === 1 ? fade(u, 2.0) : 1 });
      if (k === 2) { pill(320, 384, 'unit: "s"', ACC, pop(u, 0.3), { mono: true, fs: 14 }); }
      if (k >= 3) { const op = k === 3 ? fade(u, 1.0) : 1;
        mono(ax.X(13), ax.Y(0.62) - 12, '620 ms', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: op });
        mono(586, ax.Y(0.2) - 6, 'warn 0.2', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'end', 'font-weight': 700, opacity: op });
        mono(586, ax.Y(0.5) - 6, 'crit 0.5', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'end', 'font-weight': 700, opacity: op }); } }
    if (k >= 4) { const s = k === 4 ? pop(u, 0.2) : 1;
      panelBox(630, 60, 300, 160, 'QPS (now)', { badge: 'stat', stroke: k === 4 ? ACC : GRID, sw: k === 4 ? 2.2 : 1.5, op: s });
      mono(780, 160, '312', { 'font-size': 46, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: k === 4 ? fade(u, 0.7) : 1 });
      tx(840, 160, 'req/s', { 'font-size': 15, fill: MUT, opacity: k === 4 ? fade(u, 0.9) : 1 });
      sub(780, 200, '숫자 하나 (값은 예시)', k === 4 ? fade(u, 1.2) : 1, { 'font-size': 13.5 }); }
    if (k === 5) { panelBox(630, 240, 300, 160, 'CPU 사용률', { badge: 'gauge', stroke: ACC, sw: 2.2, op: pop(u, 0.2) });
      const cx = 780, cy = 360, r = 70, g = E(u, 0.6, 1.8) * 0.47, arc = (f) => [cx - r * Math.cos(Math.PI * f), cy - r * Math.sin(Math.PI * f)];
      const [ax0, ay0] = arc(0), [ax1, ay1] = arc(1), [gx, gy] = arc(g);
      el('path', { d: `M${ax0},${ay0} A${r},${r} 0 0 1 ${ax1},${ay1}`, fill: 'none', stroke: SOFT, 'stroke-width': 16 });
      if (g > 0.001) el('path', { d: `M${ax0},${ay0} A${r},${r} 0 0 1 ${gx},${gy}`, fill: 'none', stroke: GOOD, 'stroke-width': 16 });
      mono(cx, cy - 8, Math.round(g * 100) + '%', { 'font-size': 24, 'font-weight': 800, 'text-anchor': 'middle' });
      sub(cx, cy + 22, '0~100 범위 (값은 예시)', fade(u, 1.6), { 'font-size': 13.5 });
      banner(320, 384, 'panel 3칸 = 계기판 한 판', pop(u, 2.0)); } }

  // ---------- 2. Variable ----------
  function dd(x, name, val, o) { o = o || {}; const w = tw(val, 15) + 46;
    mono(x, 78, name, { 'font-size': 14, fill: MUT, opacity: o.op ?? 1 });
    const bx = x + tw(name, 14) + 10;
    el('rect', { x: bx, y: 60, width: w, height: 28, rx: 6, fill: PANEL, stroke: o.hot ? ACC : GRID, 'stroke-width': o.hot ? 2.2 : 1.5, opacity: o.op ?? 1 });
    mono(bx + 10, 79, val, { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: o.op ?? 1 });
    tx(bx + w - 16, 79, '▾', { 'font-size': 14, fill: MUT, opacity: o.op ?? 1 });
    return { bx, w }; }
  function s2(t, c) { const { k, u } = c, b = c.beat;
    topbar();
    el('rect', { x: 20, y: 52, width: 920, height: 44, rx: 6, fill: SOFT });
    const e = dd(40, 'env', b.selectedEnv, { op: k === 0 ? pop(u, 0.2) : 1, hot: k === 0 || k === 1 });
    if (k >= 2) dd(250, 'service', b.selectedService, { op: k === 2 ? fade(u, 0.3) : 1, hot: k === 2 });
    const title = k >= 3 ? (k === 3 && u < 1.0 ? '$service @ $env — p99' : `${b.selectedService} @ ${b.selectedEnv} — p99`) : 'p99 Latency (5m)';
    panelBox(40, 110, k === 5 ? 520 : 880, 290, title, { stroke: k === 3 ? ACC : GRID, sw: k === 3 ? 2.2 : 1.5 });
    const w = k === 5 ? 420 : 780;
    tsPlot(110, 146, w, 210, morph(c), 1, { unit: true, th: 1 });
    mono(110 + w, 140, b.series[0].name, { 'font-size': 14, 'font-weight': 700, fill: COL[b.series[0].color] || BAD, 'text-anchor': 'end' });
    if (k === 1 || k === 2) { // 드롭다운 열림: 라벨 값 목록
      const opts = k === 1 ? ['prod', 'staging'] : ['fraud', 'recommend', 'search'], sel = k === 1 ? 'staging' : 'recommend';
      const x = k === 1 ? e.bx : 250 + tw('service', 14) + 10, op = fade(u, 0.2);
      el('rect', { x, y: 92, width: 150, height: 12 + opts.length * 30, rx: 6, fill: PANEL, stroke: ACC, 'stroke-width': 1.8, opacity: op });
      opts.forEach((s, i) => { const on = s === sel && u > 0.9;
        if (on) el('rect', { x: x + 4, y: 98 + i * 30, width: 142, height: 26, rx: 4, fill: ACCBG });
        mono(x + 14, 116 + i * 30, s, { 'font-size': 14.5, fill: on ? ACC : INK, 'font-weight': on ? 800 : 400, opacity: fade(u, 0.3 + i * 0.15) }); });
      pill(700, 74, k === 1 ? 'label_values(up, env)' : 'label_values(up{env="$env"}, service)', INFO, pop(u, 0.2), { mono: true, fs: 13.5 }); }
    if (k === 4) { const before = 'env="$env", service=~"$service"', after = 'env="prod", service=~"fraud"', sw = u > 1.0;
      el('rect', { x: 280, y: 226, width: 520, height: 70, rx: 8, fill: INK, opacity: fade(u, 0.2) });
      mono(300, 254, sw ? after : before, { 'font-size': 15, fill: sw ? '#86efac' : 'var(--term)', 'font-weight': 700, opacity: fade(u, 0.2) });
      tx(300, 282, '드롭다운 값이 쿼리 라벨로 바뀌어 다시 실행된다', { 'font-size': 14, fill: OFF, opacity: fade(u, 1.3) }); }
    if (k === 5) { const combos = [];
      ['prod', 'staging'].forEach((en) => ['fraud', 'recommend', 'search'].forEach((sv) => combos.push(`${sv} @ ${en}`)));
      combos.forEach((s, i) => { const x = 620 + (i % 2) * 160, y = 130 + Math.floor(i / 2) * 56, f = E(u, 1.0 + i * 0.12, 1.8 + i * 0.12);
        card(lerp(x + 70, 300, f), lerp(y + 20, 250, f), 150, 40, { rx: 8, text: s, fs: 13.5, mono: true, stroke: INFO, op: 1 - f * 0.9 }); });
      tx(780, 330, '6개 조합', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 0.4) });
      tx(780, 360, '보드 1개가 전부 맡는다', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); } }

  // ---------- 3. Datasource ----------
  const LOGS = [['info', 'POST /score 200', 'a1f9c2'], ['info', 'POST /score 200', '7b20e4'], ['info', 'GET /health 200', '3c8d11'], ['info', 'POST /score 200', 'e94a07']];
  const ERRS = [['error', 'db query timeout', '4bf92f'], ['error', 'db query timeout', '9d03ab'], ['error', 'db query timeout', 'c71e55']];
  function s3(t, c) { const { k, u } = c, b = c.beat;
    topbar();
    // datasource 카드
    card(130, 76, 200, 40, { rx: 8, text: 'Prometheus · metrics', fs: 14, stroke: WARN, color: INK, s: k === 0 ? pop(u, 0.2) : 1 });
    if (k >= 1) card(350, 76, 180, 40, { rx: 8, text: 'Loki · logs', fs: 14, stroke: INFO, color: INK, s: k === 1 ? pop(u, 0.2) : 1 });
    if (k >= 3) card(540, 76, 180, 40, { rx: 8, text: 'Tempo · traces', fs: 14, stroke: ACC, color: INK, s: k === 3 ? pop(u, 0.6) : 1 });
    // 왼쪽 metric 패널
    panelBox(30, 108, 420, 230, 'p99 — prod / fraud', { badge: 'Prometheus' });
    const ax = tsPlot(96, 140, 340, 160, ser(b), 1, { unit: true, th: 1, ticks: false });
    // 오른쪽 log 패널
    panelBox(470, 108, 460, 230, 'Logs {service="fraud"}', { badge: k >= 1 ? 'Loki' : '', op: k === 0 ? 0.5 : 1 });
    if (k === 0) { sub(700, 230, 'logs datasource가 없다', fade(u, 0.5), { 'font-size': 15 }); sub(240, 380, 'metrics 만으로는 언제 튀었는지만 보인다', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k >= 1) { const lines = k >= 4 ? ERRS.concat(LOGS.slice(0, 3)) : LOGS;
      lines.forEach(([lv, msg, id], i) => { const y = 150 + i * 28, op = (k === 1 || (k === 4 && i < 3)) ? fade(u, 0.3 + i * 0.2) : 1, err = lv === 'error';
        if (err) el('rect', { x: 476, y: y - 17, width: 448, height: 24, rx: 4, fill: BADBG, opacity: op });
        mono(486, y, lv, { 'font-size': 13.5, 'font-weight': 700, fill: err ? BAD : GOOD, opacity: op });
        mono(540, y, msg, { 'font-size': 13.5, opacity: op });
        const tid = `trace_id=${id}`, tx0 = 916 - tw(tid, 13.5);
        mono(916, y, tid, { 'font-size': 13.5, 'text-anchor': 'end', fill: k >= 2 ? ACC : MUT, 'font-weight': k >= 2 ? 700 : 400, 'text-decoration': k >= 3 ? 'underline' : null, opacity: op });
        if (k === 2) el('rect', { x: tx0 - 3, y: y - 15, width: tw(tid, 13.5) + 6, height: 21, rx: 4, fill: 'none', stroke: ACC, 'stroke-width': 1.5, opacity: fade(u, 0.6 + i * 0.2) }); });
      if (k < 5) sub(700, 326, '로그 줄은 예시', 1, { 'font-size': 13.5 }); }
    if (k === 2) pill(700, 370, "matcherRegex: 'trace_id=(\\w+)'", ACC, pop(u, 0.3), { mono: true, fs: 14 });
    if (k === 3) { grow(820, 140, 700, 96, seg(u, 0.3, 1.0), ACC);
      pill(700, 370, 'datasourceUid: tempo  →  trace_id가 링크가 된다', ACC, pop(u, 1.0), { fs: 14 }); }
    if (k === 4) { const x = ax.X(13), op = fade(u, 0.2);
      el('line', { x1: x, y1: 130, x2: x, y2: 310, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '4 4', opacity: op });
      mono(x, 132, '620 ms', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: op });
      grow(x + 6, 220, 470, 170, seg(u, 0.8, 1.5), BAD, { dash: '5 4' });
      banner(480, 384, '같은 시각에 ERROR가 몰렸다', pop(u, 1.6)); }
    if (k === 5) { // Tempo 폭포수
      zone(30, 344, 900, 70, null, { fill: SOFT });
      const spansL = [['checkout POST /score', 0, 1, INK], ['fraud-api score', 0.08, 0.95, INFO], ['db SELECT …', 0.15, 0.93, BAD]];
      spansL.forEach(([n, a, bb, col], i) => { const y = 356 + i * 18, x0 = 240 + a * 600, w = (bb - a) * 600 * E(u, 0.3 + i * 0.3, 1.0 + i * 0.3);
        mono(44, y + 12, n, { 'font-size': 13.5, fill: col, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.3) });
        el('rect', { x: x0, y, width: Math.max(1, w), height: 13, rx: 3, fill: col, opacity: 0.85 }); });
      fly(860, 150, 600, 360, seg(u, 0.1, 0.6), 'trace_id=4bf92f', { mono: true, fill: ACC });
      pill(860, 96, '3분 안에 원인', GOOD, pop(u, 2.0), { fs: 14 });
      sub(700, 330, '느린 span이 원인 (길이는 예시)', fade(u, 1.8), { 'font-size': 13.5, fill: BAD, 'font-weight': 700 }); } }

  // ---------- 4. Provisioning ----------
  const TREE = [['grafana/', 0], ['provisioning/', 1], ['datasources/datasources.yml', 2], ['dashboards/dashboards.yml', 2], ['dashboards/', 1], ['platform-overview.json', 2], ['fraud-detector.json', 2], ['recommend-api.json', 2]];
  function s4(t, c) { const { k, u } = c;
    // 왼쪽: git 저장소
    zone(20, 20, 340, 380, 'git 저장소', { fill: SOFT });
    const showTree = k >= 3;
    TREE.forEach(([n, d], i) => { if (!showTree) return; if (i === 7 && k < 4) return;
      const op = k === 3 ? fade(u, 0.2 + i * 0.15) : i === 7 && k === 4 ? fade(u, 0.3) : 1, y = 64 + i * 30;
      mono(40 + d * 22, y, n, { 'font-size': 14, fill: n.endsWith('/') ? INFO : i === 7 && k === 4 ? ACC : INK, 'font-weight': n.endsWith('/') || i === 7 ? 700 : 400, opacity: op }); });
    if (!showTree) { mono(40, 64, 'provisioning/dashboards.yml', { 'font-size': 14, 'font-weight': 700, fill: INFO });
      const L = ["- name: 'team-platform'", "  folder: 'Platform'", '  type: file', '  disableDeletion: true', '  allowUiUpdates: false', '  updateIntervalSeconds: 30', '  options.path: /etc/grafana/dashboards'];
      L.forEach((s, i) => { const on = (k === 0 && i <= 2) || (k === 1 && (i === 3 || i === 4)) || (k === 2 && i >= 5);
        if (on) el('rect', { x: 34, y: 82 + i * 30, width: 316, height: 24, rx: 4, fill: ACCBG });
        mono(40, 100 + i * 30, s, { 'font-size': 13.5, fill: on ? ACC : MUT, 'font-weight': on ? 700 : 400 }); }); }
    // 오른쪽: Grafana
    zone(560, 20, 380, 380, 'Grafana', { fill: SOFT });
    card(750, 76, 340, 40, { rx: 8, text: 'folder: Platform', fs: 15, stroke: INK });
    const boards = k >= 4 ? 3 : 2;
    for (let i = 0; i < boards; i++) { const y = 140 + i * 70, isNew = i === 2 && k === 4;
      el('rect', { x: 590, y, width: 320, height: 56, rx: 8, fill: PANEL, stroke: isNew ? ACC : GRID, 'stroke-width': isNew ? 2.2 : 1.5, opacity: isNew ? pop(u, 0.8) : 1 });
      mono(604, y + 24, ['platform-overview', 'fraud-detector', 'recommend-api'][i], { 'font-size': 14, 'font-weight': 700, opacity: isNew ? fade(u, 0.9) : 1 });
      // 보드 안 작은 패널
      const np = i === 1 && k === 6 ? (u > 1.6 ? 3 : 2) : 2;
      for (let j = 0; j < np; j++) el('rect', { x: 604 + j * 62, y: y + 32, width: 54, height: 16, rx: 3, fill: j === 2 ? ACC : OFF, opacity: j === 2 ? fade(u, 1.6) : 0.7 });
      if (k >= 1) lock(888, y + 22, true, MUT, 0.7); }
    if (k === 0) { grow(360, 140, 556, 96, seg(u, 0.6, 1.3), INFO); sub(460, 160, 'type: file', fade(u, 1.1), { 'font-size': 14 }); }
    if (k === 1) { [['UI 저장', 0], ['삭제', 1]].forEach(([s, i]) => { const y = 360 + 0 * 0, x = 650 + i * 150;
        card(x, y, 130, 38, { rx: 19, text: s, fs: 14.5, stroke: BAD, color: BAD, s: pop(u, 0.4 + i * 0.4) }); cross(x + 52, y - 18, 8, pop(u, 0.7 + i * 0.4)); });
      sub(460, 260, 'git이 유일한 출처', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 2) { clock(460, 200, 34, (u / 3) % 1 * 1.0 + 0.0001, INFO); mono(460, 258, '30s마다', { 'font-size': 16, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle' });
      for (let d = 0; d < 3; d++) dot([[360, 300], [556, 300]], (t * 0.5 + d / 3) % 1, INFO, 5);
      sub(460, 330, '/etc/grafana/dashboards를 다시 읽는다', fade(u, 0.8), { 'font-size': 14 }); }
    if (k === 3) sub(460, 300, '연결 정보도 코드다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 4) { grow(330, 274, 586, 270, seg(u, 0.2, 0.8), ACC); sub(460, 300, '파일 하나 = 보드 하나', fade(u, 1.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 5) { const st = [['commit', 'feat: add error rate panel'], ['PR 리뷰', '변경 이유가 남는다'], ['merge', 'main']];
      st.forEach(([a, bb], i) => { const y = 300 + i * 34;
        el('circle', { cx: 56, cy: y, r: 9, fill: i === 2 ? GOOD : INFO, opacity: fade(u, 0.3 + i * 0.5) });
        if (i) el('line', { x1: 56, y1: y - 25, x2: 56, y2: y - 9, stroke: MUT, 'stroke-width': 2, opacity: fade(u, 0.3 + i * 0.5) });
        tx(74, y + 5, a, { 'font-size': 14.5, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.5) });
        mono(150, y + 5, bb, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.4 + i * 0.5) }); });
      check(330, 334, 10, pop(u, 1.0)); }
    if (k === 6) { for (let d = 0; d < 3; d++) dot([[360, 200], [586, 210]], seg(u, 0.1 + d * 0.15, 1.0 + d * 0.15), ACC, 6);
      pill(460, 150, 'ArgoCD / Helm', INFO, pop(u, 0.2), { fs: 14 });
      clock(460, 250, 24, E(u, 0.4, 1.6), ACC); mono(460, 296, '30s', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      sub(750, 376, 'error rate 패널이 운영 보드에 나타났다', fade(u, 1.8), { 'font-size': 14.5, fill: ACC, 'font-weight': 700 }); } }

  const quiz = [
    { q: 'p99 패널에 threshold 0.2와 0.5를 두면 그림에 생기는 것은 무엇인가?',
      o: ['200ms 노랑, 500ms 빨강 기준선', '0.2초와 0.5초 간격의 쿼리 실행', '5분 창을 0.2분으로 줄인 선'], a: 0,
      why: 'unit이 s인 패널에서 0.2와 0.5는 200ms·500ms다. 선이 이 기준을 넘으면 색으로 바로 눈에 들어온다.' },
    { q: '$service의 query가 label_values(up{env="$env"}, service)일 때 env를 staging으로 바꾸면 어떻게 되는가?',
      o: ['service 목록은 그대로다', 'service 드롭다운이 staging의 서비스 목록으로 바뀐다', '패널 제목만 바뀐다'], a: 1,
      why: '$service의 질의가 $env를 참조하므로 env를 바꾸면 service 목록을 다시 긁어 온다. 변수끼리 계층이 생긴다.' },
    { q: 'Loki의 derivedFields 설정이 하는 일은 무엇인가?',
      o: ['로그 줄 수를 메트릭으로 바꾼다', 'Prometheus 쿼리를 대신 실행한다', '로그 줄에서 trace_id를 뽑아 Tempo 링크로 만든다'], a: 2,
      why: 'matcherRegex로 trace_id 값을 잡고 datasourceUid: tempo로 연결한다. 로그 한 줄을 누르면 그 트레이스가 열린다.' },
    { q: 'dashboards provider에서 allowUiUpdates: false를 두면 어떻게 되는가?',
      o: ['보드 삭제만 막는다', 'UI에서 고친 보드를 저장할 수 없어 git 파일이 유일한 출처가 된다', '30초마다 보드를 새로 만든다'], a: 1,
      why: 'allowUiUpdates가 false면 provisioning 된 보드를 UI에서 저장할 수 없다. 삭제는 disableDeletion이 따로 막는다.' },
  ];

  const summary = [
    'panel 하나는 PromQL 쿼리 하나와 그림 하나이고, 단위와 threshold를 정해야 계기판으로 읽힌다.',
    '$env와 $service 변수를 label_values로 채우면 보드 하나가 6개 조합을 다 보여 준다.',
    'Prometheus와 Loki를 한 보드에 두고 trace_id 링크를 걸면 스파이크에서 느린 span까지 바로 간다.',
    '보드를 JSON 파일로 git에 두고 provisioning으로 읽게 하면 바꾼 이유가 PR에 남는다.',
  ];
  const review = [
    { q: '서비스마다 보드를 복사해 6개를 관리하다 보니 한 곳만 고쳐지는 일이 잦다. 어떻게 바꾸나?',
      o: ['$env·$service 변수를 쿼리에 넣어 보드 하나로 합친다', '보드마다 threshold를 다르게 준다', 'datasource를 하나 더 붙인다'], a: 0,
      why: 'label_values로 드롭다운을 채우고 쿼리에 env="$env", service=~"$service"를 넣으면 보드 하나가 조합 6개를 모두 그린다.' },
    { q: '누군가 UI에서 운영 보드 패널을 지웠는데 아무도 이유를 모른다. 다시 없게 하려면?',
      o: ['refresh를 2로 둔다', 'allowUiUpdates: false와 disableDeletion: true로 두고 수정은 PR로만 받는다', 'legendFormat을 p99로 바꾼다'], a: 1,
      why: 'UI 저장과 삭제를 막으면 바꾸는 길이 git 뿐이다. commit과 PR 리뷰에 누가 왜 바꿨는지가 남는다.' },
    { q: 'p99가 620ms까지 튄 시각의 원인을 가장 빨리 찾는 순서는?',
      o: ['threshold를 0.7로 올려 경고를 끈다', 'provisioning 파일을 다시 배포한다', '같은 보드의 Loki 패널에서 그 시각 ERROR 줄을 열고 trace_id로 Tempo span을 본다'], a: 2,
      why: '두 패널의 시간축이 같아 스파이크 시각의 ERROR 로그가 바로 보인다. trace_id 링크로 느린 DB span까지 이어진다.' },
  ];

  R.page({ title: 'Grafana 보드 만들기', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
