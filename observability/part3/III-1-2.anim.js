/* III-1-2 ELK vs Loki — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, spans, terminal, dbIcon, server } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통 ----------
  const EL = WARN, LK = GOOD;   // ELK 은 주황, Loki 는 초록 (이 장 안에서 같은 뜻)
  function foot(c, y) { const s = c.beat.legend; if (s) tx(480, y || 408, s, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(c.u, 1.6) }); }
  // 가로 막대 (값, 최대, 색, 이름, 값 글)
  function bar(x, y, w, v, max, col, name, val, o) { o = o || {}; const h = o.h || 26;
    if (name) tx(x - 12, y + h / 2 + 5, name, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end' });
    el('rect', { x, y, width: w, height: h, rx: 5, fill: SOFT });
    el('rect', { x, y, width: Math.max(2, w * clamp(v / max)), height: h, rx: 5, fill: col, opacity: o.op ?? 1 });
    if (val) mono(x + Math.max(2, w * clamp(v / max)) + 10, y + h / 2 + 5, val, { 'font-size': 14.5, 'font-weight': 700, fill: col }); }
  // 쌓은 막대: parts [[값, 색, 글]]
  function stack(x, y, w, parts, max, a, o) { o = o || {}; const h = o.h || 30; let cx = x;
    el('rect', { x, y, width: w, height: h, rx: 5, fill: SOFT });
    parts.forEach(([v, col, s], i) => { const pw = w * v / max * clamp(a * parts.length - i); if (pw <= 0) return;
      el('rect', { x: cx, y, width: pw, height: h, fill: col, opacity: 0.85, stroke: PANEL, 'stroke-width': 2 });
      if (s && pw > tw(s, 13.5) + 10) tx(cx + pw / 2, y + h / 2 + 5, s, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL, 'text-anchor': 'middle' }); cx += pw; }); }

  // =========================================================
  // 1. ELK — 모든 필드를 색인한다
  // =========================================================
  const DOCS = [
    { id: 1, level: 'error', service: 'api', trace_id: 'a1b2c3', user_id: 42, message: 'fetch user timeout' },
    { id: 2, level: 'info', service: 'api', trace_id: 'b7f9e1', user_id: 7, message: 'GET /cart 200' },
    { id: 3, level: 'error', service: 'pay', trace_id: 'c4d5e6', user_id: 88, message: 'db timeout retry' },
  ];
  function docCard(x, y, d, a, hiKeys, o) { o = o || {}; const keys = ['level', 'service', 'trace_id', 'user_id', 'message'], h = 24 + keys.length * 19;
    el('rect', { x, y, width: 300, height: h, rx: 8, fill: PANEL, stroke: o.hot ? ACC : GRID, 'stroke-width': o.hot ? 2.4 : 1.5, opacity: a });
    mono(x + 10, y + 17, 'doc ' + d.id, { 'font-size': 13.5, 'font-weight': 700, fill: MUT, opacity: a });
    keys.forEach((k, i) => { const hi = hiKeys && hiKeys.includes(k), yy = y + 37 + i * 19;
      mono(x + 12, yy, k, { 'font-size': 13.5, fill: hi ? ACC : MUT, 'font-weight': hi ? 700 : 400, opacity: a });
      mono(x + 100, yy, String(d[k]), { 'font-size': 13.5, fill: hi ? INK : MUT, 'font-weight': hi ? 700 : 400, opacity: a }); }); return h; }
  function postings(x, y, rows, u, o) { o = o || {}; // rows: [[term, [ids], hot?]]
    tx(x, y, o.title || 'inverted index', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    rows.forEach(([term, ids, hot], i) => { const a = o.a ? o.a(i) : 1, yy = y + 26 + i * 27; if (a <= 0) return;
      if (hot) el('rect', { x: x - 6, y: yy - 17, width: 330, height: 24, rx: 5, fill: ACCBG, opacity: a });
      mono(x, yy, term, { 'font-size': 14, 'font-weight': 700, opacity: a, fill: hot ? ACC : INK });
      ids.forEach((id, j) => card(x + 214 + j * 34, yy - 5, 28, 22, { rx: 4, text: String(id), fs: 13.5, mono: true, stroke: GRID, sw: 1.4, op: a })); }); }
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { card(250, 110, 380, 110, { rx: 10, stroke: EL, sw: 2.2 });
      mono(80, 82, 'PUT _index_template/logs-app', { 'font-size': 15, 'font-weight': 700 });
      mono(80, 116, '"index_patterns": ["logs-app-*"]', { 'font-size': 14.5, fill: EL, 'font-weight': 700, opacity: fade(u, 0.3) });
      tx(80, 146, '이름이 맞는 새 인덱스에 자동 적용', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.5) });
      [['logs-app-2026.11.29', true], ['logs-app-2026.11.30', true], ['nginx-2026.11.30', false]].forEach(([n, ok], i) => { const y = 82 + i * 70, s = pop(u, 0.7 + i * 0.4);
        card(740, y, 280, 46, { rx: 8, stroke: ok ? EL : GRID, text: n, mono: true, fs: 14, s, fill: ok ? WARNBG : PANEL });
        if (ok) check(910, y, 10, pop(u, 1.1 + i * 0.4)); else cross(910, y, 9, pop(u, 1.1 + i * 0.4)); });
      tx(740, 300, 'logs-app-* 에 맞는 것만 받는다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
    if (k === 1) { const nodes = [['node-1', ['P0', 'R2']], ['node-2', ['P1', 'R0']], ['node-3', ['P2', 'R1']]];
      nodes.forEach(([n, sh], i) => { const x = 120 + i * 260; zone(x - 100, 40, 200, 180, n, { stroke: GRID, sw: 1.5, fill: PANEL });
        sh.forEach((s, j) => { const rep = s[0] === 'R', a = rep ? pop(u, 1.0 + i * 0.2) : pop(u, 0.2 + i * 0.2);
          card(x, 100 + j * 70, 150, 50, { rx: 8, stroke: rep ? INFO : EL, fill: rep ? INFOBG : WARNBG, dash: rep ? '5 4' : null, text: (rep ? 'replica ' : 'primary ') + s.slice(1), fs: 14.5, color: rep ? INFO : EL, s: a }); }); });
      tx(40, 330, 'number_of_shards: 3', { 'font-size': 14.5, 'font-weight': 700, class: 'mono', fill: EL, opacity: fade(u, 0.4) });
      tx(330, 330, 'number_of_replicas: 1', { 'font-size': 14.5, 'font-weight': 700, class: 'mono', fill: INFO, opacity: fade(u, 1.1) });
      tx(640, 330, '복사본은 다른 노드에 둔다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) });
      tx(110, 268, '디스크', { 'font-size': 14.5, 'font-weight': 700 }); stack(170, 250, 600, [[1, EL, 'primary'], [1, INFO, 'replica']], 2, E(u, 1.0, 2.2));
      mono(790, 271, '× 2', { 'font-size': 18, 'font-weight': 800, fill: INFO, opacity: fade(u, 2.2) }); }
    if (k === 2 || k === 3 || k === 4) { const hiK = k === 2 ? ['level', 'service', 'trace_id', 'user_id'] : k === 3 ? ['message'] : ['level', 'user_id'];
      DOCS.forEach((d, i) => docCard(24, 16 + i * 126, d, 1, hiK, { hot: k === 4 && u > 1.6 && d.id === 1 }));
      if (k === 2) postings(390, 40, [['level:error', [1, 3]], ['level:info', [2]], ['service:api', [1, 2]], ['service:pay', [3]], ['trace_id:a1b2c3', [1]], ['user_id:42', [1]]], u, { title: 'keyword — 값 전체가 한 항목', a: (i) => E(u, 0.3 + i * 0.25, 0.6 + i * 0.25) });
      if (k === 3) { postings(390, 40, [['fetch', [1]], ['user', [1]], ['timeout', [1, 3], true], ['get', [2]], ['cart', [2]], ['200', [2]], ['db', [3]], ['retry', [3]]], u, { title: 'text — 낱말로 쪼개 색인', a: (i) => E(u, 0.3 + i * 0.2, 0.6 + i * 0.2) });
        tx(760, 150, '본문 낱말마다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.8) }); tx(760, 174, '문서 목록이 붙는다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.9) }); }
      if (k === 4) { mono(390, 50, 'user_id:42 AND level:error', { 'font-size': 16, 'font-weight': 800, fill: ACC });
        postings(390, 90, [['user_id:42', [1]], ['level:error', [1, 3]]], u, { title: '두 목록을 맞대어', a: (i) => E(u, 0.3 + i * 0.3, 0.7 + i * 0.3) });
        grow(560, 180, 560, 240, E(u, 1.1, 1.5), ACC); card(560, 270, 200, 44, { rx: 8, stroke: ACC, fill: ACCBG, text: '교집합 → doc 1', fs: 15, color: ACC, s: pop(u, 1.5) });
        tx(560, 324, '어떤 필드 조합이든 바로 답한다 (ms)', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); } }
    if (k === 5) { tx(40, 60, '원본 1TB가 디스크에 앉는 모양', { 'font-size': 15, 'font-weight': 700 });
      tx(150, 116, '원본', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end' }); stack(170, 96, 660, [[1, OFF, '1.0TB']], 3, 1);
      tx(150, 176, 'ELK', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end' }); stack(170, 156, 660, [[1.5, EL, 'primary 본문+색인 ~1.5'], [1.5, INFO, 'replica ~1.5']], 3, E(u, 0.2, 1.6));
      mono(842, 177, '~3.0TB', { 'font-size': 15, 'font-weight': 800, fill: EL, opacity: fade(u, 1.6) });
      [['JVM heap', '64GB+'], ['티어', 'Hot → Warm → Cold'], ['운영', '샤드·매핑 튜닝']].forEach(([a, b], i) => { const s = pop(u, 1.4 + i * 0.3);
        card(190 + i * 290, 290, 260, 64, { rx: 10, stroke: BAD, sw: 1.8, s }); tx(190 + i * 290, 282, a, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.5 + i * 0.3) });
        tx(190 + i * 290, 306, b, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5 + i * 0.3) }); }); }
    foot(c); }

  // =========================================================
  // 2. Loki — 라벨만 색인, 본문은 압축 chunk
  // =========================================================
  const STREAMS = [['{service="api", level="info"}', ['GET /cart 200', 'GET /users 200']], ['{service="api", level="error"}', ['fetch user timeout', 'db conn reset']], ['{service="pay", level="error"}', ['db timeout retry', 'card declined']]];
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { card(300, 150, 260, 120, { rx: 12, stroke: LK, sw: 2.4, fill: GOODBG, s: pop(u, 0.2) });
      tx(300, 140, 'loki', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: LK, class: 'mono', opacity: fade(u, 0.4) });
      mono(300, 172, 'Go 단일 바이너리', { 'font-size': 14, 'text-anchor': 'middle', opacity: fade(u, 0.5) });
      fly(560, 150, 440, 150, seg(u, 0.6, 1.4), ':3100', { mono: true, fill: LK, stay: true });
      card(700, 150, 230, 90, { rx: 12, stroke: GRID, dash: '6 5', s: pop(u, 1.2) }); tx(700, 145, 'JVM heap 튜닝', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: OFF, opacity: fade(u, 1.3) });
      cross(700, 150, 26, pop(u, 1.7)); tx(700, 214, '필요 없다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
    if (k === 1 || k === 4 || k === 6) { const q = k === 4, cardi = k === 6;
      STREAMS.forEach(([lab, lines], i) => { const y = 50 + i * 100, sel = q && i === 1 && u > 0.6, a = q || cardi ? 1 : E(u, 0.2 + i * 0.3, 0.6 + i * 0.3);
        el('rect', { x: 24, y: y - 18, width: 440, height: 84, rx: 8, fill: sel ? ACCBG : PANEL, stroke: sel ? ACC : GRID, 'stroke-width': sel ? 2.4 : 1.5, opacity: q && !sel && u > 0.6 ? 0.35 : a });
        mono(36, y + 2, lab, { 'font-size': 14, 'font-weight': 700, fill: LK, opacity: q && !sel && u > 0.6 ? 0.35 : a });
        lines.forEach((ln, j) => { const hit = q && i === 1 && ln.includes('timeout') && u > 1.4;
          if (hit) el('rect', { x: 32, y: y + 14 + j * 22, width: 300, height: 21, rx: 4, fill: WARNBG });
          mono(44, y + 29 + j * 22, ln, { 'font-size': 13.5, fill: hit ? WARN : MUT, 'font-weight': hit ? 700 : 400, opacity: q && !sel && u > 0.6 ? 0.35 : a }); }); });
      if (k === 1) { zone(520, 30, 410, 220, '라벨 인덱스 (tsdb)', { stroke: LK, sw: 1.8, fill: GOODBG, color: LK });
        STREAMS.forEach(([lab], i) => { const a = E(u, 0.8 + i * 0.3, 1.1 + i * 0.3); grow(466, 52 + i * 100, 532, 74 + i * 44, a, LK, { plain: true, op: 0.5 }); mono(540, 80 + i * 44, lab, { 'font-size': 14, opacity: a }); });
        tx(540, 228, '본문 낱말은 색인하지 않는다', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.9) });
        tx(725, 290, '인덱스는 라벨 조합 수만큼만 커진다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); }
      if (q) { mono(520, 50, '{service="api", level="error"}', { 'font-size': 14.5, 'font-weight': 700, fill: LK });
        mono(520, 74, '  |= "timeout"', { 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.0) });
        [['① 라벨로 stream 고르기', '인덱스 조회 · 빠름', LK, 0.5], ['② 고른 chunk 안을 grep', '줄마다 훑기 · 스캔', WARN, 1.3]].forEach(([a, b, col, d], i) => {
          card(700, 140 + i * 80, 360, 60, { rx: 10, stroke: col, sw: 2, s: pop(u, d) });
          tx(536, 136 + i * 80, a, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: fade(u, d + 0.1) }); tx(536, 158 + i * 80, b, { 'font-size': 13.5, fill: MUT, opacity: fade(u, d + 0.1) }); });
        tx(700, 330, '라벨을 안 걸면 모든 chunk를 훑는다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.0) }); }
      if (cardi) { tx(520, 46, '라벨 값 조합 하나 = stream 하나', { 'font-size': 15, 'font-weight': 700 });
        mono(520, 76, '+ user_id="…"', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.4) });
        const g = E(u, 0.6, 2.2); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.round(g * 40); j++) { const x = 524 + (j % 20) * 20, y = 104 + i * 70 + Math.floor(j / 20) * 22;
          el('rect', { x, y, width: 16, height: 16, rx: 3, fill: BAD, opacity: 0.25 + 0.5 * ((j * 7) % 5) / 5 }); }
        tx(520, 330, '사용자 수만큼 stream이 갈라져 인덱스가 터진다', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) }); } }
    if (k === 2 || k === 3) { // chunk 로 묶어 S3 로
      STREAMS.forEach(([lab], i) => { const y = 70 + i * 90;
        mono(30, y - 16, lab, { 'font-size': 13.5, fill: LK, 'font-weight': 700 });
        for (let j = 0; j < 6; j++) el('rect', { x: 30 + j * 30, y: y - 4, width: 26, height: 18, rx: 3, fill: OFF, opacity: k === 2 ? 1 - E(u, 0.3 + i * 0.2, 0.9 + i * 0.2) : 0.15 });
        const a = k === 2 ? E(u, 0.6 + i * 0.2, 1.1 + i * 0.2) : 1;
        card(lerp(110, 260, a), y + 5, 70, 34, { rx: 6, stroke: LK, fill: GOODBG, text: 'gzip', fs: 13.5, color: LK, mono: true, op: a });
        if (k === 2) dot([[300, y + 5], [600, 170]], seg(u, 1.2 + i * 0.2, 2.0 + i * 0.2), LK, 6); });
      el('path', { d: 'M620,90 h240 l-20,190 h-200 z', fill: GOODBG, stroke: LK, 'stroke-width': 2.4 }); tx(740, 130, 'S3 버킷', { 'font-size': 16, 'font-weight': 800, fill: LK, 'text-anchor': 'middle' });
      for (let i = 0; i < 6; i++) { const a = k === 2 ? E(u, 1.8 + i * 0.1, 2.1 + i * 0.1) : 1; card(690 + (i % 3) * 50, 170 + Math.floor(i / 3) * 44, 42, 32, { rx: 5, stroke: LK, text: 'gz', fs: 13.5, mono: true, color: LK, op: a }); }
      if (k === 2) { ['index_ · 1일차', 'index_ · 2일차', 'index_ · 3일차'].forEach((s, i) => card(220 + i * 150, 352, 140, 34, { rx: 6, stroke: GRID, text: s, fs: 13.5, mono: true, s: pop(u, 1.0 + i * 0.25) }));
        tx(30, 357, 'period 24h', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, class: 'mono' }); }
      if (k === 3) { mono(740, 310, 's3://us-east-1/loki-chunks', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 0.3) });
        dbIcon(150, 350, null, { s: pop(u, 0.8) * 0.6, stroke: LK }); mono(200, 346, '/loki/index', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.0) });
        tx(200, 368, '로컬 디스크는 작은 인덱스만', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.2) }); } }
    if (k === 5) { tx(40, 60, '같은 원본 1TB', { 'font-size': 15, 'font-weight': 700 });
      bar(170, 90, 600, 3.0, 3.0, EL, 'ELK', '~3.0TB'); bar(170, 140, 600, tween(3.0, 0.3, u), 3.0, LK, 'Loki', '~0.3TB');
      mono(300, 248, 'http_requests_total{service="api"}', { 'font-size': 14.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.0) }); tx(300, 226, 'Prometheus 메트릭', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.0) });
      mono(300, 318, '{service="api"} |= "timeout"', { 'font-size': 14.5, fill: LK, 'font-weight': 700, opacity: fade(u, 1.3) }); tx(300, 296, 'Loki 로그', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.3) });
      card(760, 280, 250, 70, { rx: 10, stroke: ACC, text: 'Grafana 한 화면에서\n같은 라벨로 오간다', fs: 14.5, s: pop(u, 1.7) }); grow(600, 280, 630, 280, E(u, 1.7, 2.0), ACC); }
    foot(c); }

  // =========================================================
  // 3. 비용 — 같은 1TB, 30일
  // =========================================================
  function s3(t, c) { const { k, u } = c;
    const head = () => { tx(330, 40, 'ELK', { 'font-size': 18, 'font-weight': 800, fill: EL, 'text-anchor': 'middle' }); tx(730, 40, 'Loki', { 'font-size': 18, 'font-weight': 800, fill: LK, 'text-anchor': 'middle' }); el('line', { x1: 530, y1: 24, x2: 530, y2: 380, stroke: GRID, 'stroke-width': 1.5 }); };
    if (k === 0) { head(); [330, 730].forEach((x, i) => { card(x, 130, 240, 80, { rx: 10, stroke: i ? LK : EL, text: '원본 로그 1TB\n30일 보관', fs: 16, s: pop(u, 0.3 + i * 0.3) }); });
      tx(480, 260, '전제를 맞춰야 비교가 된다', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) }); }
    if (k === 1) { tx(40, 60, '디스크에 앉은 크기', { 'font-size': 15, 'font-weight': 700 });
      bar(170, 100, 600, tween(1, 3.0, u), 3, EL, 'ELK', '~3.0TB'); bar(170, 160, 600, tween(1, 0.3, u), 3, LK, 'Loki', '~0.3TB');
      tx(170, 240, 'ELK  primary(본문+색인) ~1.5TB + replica ~1.5TB', { 'font-size': 14, fill: EL, opacity: fade(u, 1.4) });
      tx(170, 268, 'Loki  gzip chunk (원본의 ~30%) + 라벨 인덱스 수 GB', { 'font-size': 14, fill: LK, opacity: fade(u, 1.6) });
      tx(480, 330, '10배 차이', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
    if (k === 2) { head();
      mono(330, 110, '3,000 GB × $0.08', { 'font-size': 17, 'text-anchor': 'middle', opacity: fade(u, 0.2) }); mono(330, 150, '= $240 / 월', { 'font-size': 22, 'font-weight': 800, fill: EL, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
      tx(330, 178, 'EBS gp3', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
      mono(730, 110, '300 GB × $0.023', { 'font-size': 17, 'text-anchor': 'middle', opacity: fade(u, 0.5) }); mono(730, 150, '= $6.9 / 월', { 'font-size': 22, 'font-weight': 800, fill: LK, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(730, 178, 'S3 Standard', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      card(330, 270, 260, 60, { rx: 10, stroke: EL, text: '컴퓨트 JVM heap 64GB+', fs: 15, s: pop(u, 1.4) }); card(730, 270, 260, 60, { rx: 10, stroke: LK, text: '컴퓨트 Go 4~8GB', fs: 15, s: pop(u, 1.6) }); }
    if (k === 3) { tx(40, 50, '월 운영비 (어림)', { 'font-size': 15, 'font-weight': 700 });
      bar(170, 76, 600, 5000 * E(u, 0.2, 1.2), 5000, EL, 'ELK', '~$5,000'); bar(170, 124, 600, 500 * E(u, 0.4, 1.4), 5000, LK, 'Loki', '~$500');
      const rows = [['검색', 'ELK', 'Loki'], ['라벨 필터', 'ms', 'ms'], ['본문 풀텍스트', 'ms', '초~분']];
      rows.forEach((r, i) => { const y = 226 + i * 40, a = fade(u, 1.2 + i * 0.3);
        tx(260, y, r[0], { 'font-size': 15, 'font-weight': i ? 700 : 600, fill: i ? INK : MUT, opacity: a });
        mono(520, y, r[1], { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: i ? EL : MUT, opacity: a });
        mono(700, y, r[2], { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: i === 2 ? BAD : i ? LK : MUT, opacity: a }); });
      el('rect', { x: 240, y: 290, width: 520, height: 28, rx: 5, fill: 'none', stroke: BAD, 'stroke-width': 2, opacity: fade(u, 2.0) }); }
    if (k === 4) { const th = lerp(0, -0.12, E(u, 0.3, 1.4)), cs = Math.cos(th), sn = Math.sin(th), P = (d) => [480 + d * cs, 200 + d * sn];
      const [ax, ay] = P(-330), [bx, by] = P(330); el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' });
      el('path', { d: 'M460,240 L480,205 L500,240 Z', fill: MUT });
      const [lx, ly] = P(-250), [rx, ry] = P(250);
      card(lx, ly - 50, 220, 70, { rx: 10, stroke: EL, text: 'ELK\n무엇이든 빨리 · 비싸다', fs: 15 });
      card(rx, ry - 50, 220, 70, { rx: 10, stroke: LK, text: 'Loki\n싸다 · 라벨로 먼저 좁힌다', fs: 15 });
      tx(480, 330, '무엇을 사느냐의 문제다: 검색 속도 대 저장 비용', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }
    if (k === 5) { [['검색이 잦고 풀텍스트가 핵심', 'ELK', EL], ['양은 많고 가끔 grep이면 된다', 'Loki', LK]].forEach(([a, b, col], i) => { const y = 110 + i * 110, s = pop(u, 0.3 + i * 0.5);
        card(340, y, 480, 70, { rx: 12, stroke: GRID, text: a, fs: 17, s }); grow(586, y, 676, y, E(u, 0.6 + i * 0.5, 1.0 + i * 0.5), col);
        card(760, y, 150, 60, { rx: 30, stroke: col, fill: col === EL ? WARNBG : GOODBG, text: b, fs: 20, color: col, s: pop(u, 0.9 + i * 0.5) }); }); }
    foot(c); }

  // =========================================================
  // 4. 의사결정 — 상황 카드를 통에 나눠 담기
  // =========================================================
  const SIT = [['user_id로 임의 검색·집계', 0], ['보안·감사·SIEM', 0], ['Kibana 대시보드 · 풀텍스트 분석', 0], ['trace_id로 따라가는 운영 디버깅', 1], ['Prometheus + Grafana 이미 사용', 1], ['로그량 폭발 · 비용 압박', 1], ['보안 + 운영 둘 다', 2]];
  function s4(t, c) { const { k, u } = c;
    if (k <= 2) { const bins = [[160, 'ELK', EL, WARNBG], [800, 'Loki', LK, GOODBG], [480, '병행', INFO, INFOBG]];
      bins.forEach(([x, n, col, bg], i) => { if (i === 2 && k < 2) return; zone(x - 150, 210, 300, 190, '', { fill: bg, stroke: col, sw: 2, op: i === 2 ? fade(u, 0.1) : 1 }); tx(x, 238, n, { 'font-size': 18, 'font-weight': 800, fill: col, 'text-anchor': 'middle' }); });
      const slot = [0, 0, 0];
      SIT.forEach(([s, b], i) => { const grp = b === 0 ? 0 : b === 1 ? 1 : 2; if (grp > k) return; const n = slot[grp]++, here = grp === k;
        const tx0 = 480, ty0 = 60 + n * 46, tx1 = bins[grp][0], ty1 = 272 + n * 40, a = here ? E(u, 0.9 + n * 0.3, 1.5 + n * 0.3) : 1;
        const appear = here ? pop(u, 0.15 + n * 0.25) : 1;
        card(lerp(tx0, tx1, a), lerp(ty0, ty1, a), 280, 34, { rx: 17, stroke: bins[grp][2], sw: 1.8, text: s, fs: 13.5, s: appear }); }); }
    if (k === 3) { card(110, 210, 140, 120, { rx: 10, stroke: GRID, text: '앱들\nstdout', fs: 15 });
      card(400, 210, 200, 80, { rx: 10, stroke: ACC, fill: ACCBG, text: 'Fluent Bit / Vector\n수집 한 겹', fs: 15, color: ACC, s: pop(u, 0.3) });
      grow(182, 210, 296, 210, E(u, 0.2, 0.6), MUT);
      grow(502, 190, 690, 120, E(u, 0.8, 1.3), EL); grow(502, 230, 690, 300, E(u, 1.0, 1.5), LK);
      card(800, 110, 220, 64, { rx: 10, stroke: EL, fill: WARNBG, text: 'ELK\n보안 · 분석', fs: 15, color: EL, s: pop(u, 1.3) });
      card(800, 310, 220, 64, { rx: 10, stroke: LK, fill: GOODBG, text: 'Loki\n운영 로그', fs: 15, color: LK, s: pop(u, 1.5) });
      for (let i = 0; i < 3; i++) { dot([[182, 210], [300, 210], [502, 190], [690, 120]], seg(u, 1.4 + i * 0.3, 2.4 + i * 0.3), EL, 5); dot([[182, 210], [300, 210], [502, 230], [690, 300]], seg(u, 1.5 + i * 0.3, 2.5 + i * 0.3), LK, 5); }
      [['SRE 중심 팀', 'Loki 단독'], ['감사 의무 큰 기업', 'ELK 중심'], ['대규모 플랫폼', '둘 다 + fan-out']].forEach(([a, b], i) => { tx(40, 52 + i * 26, a, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.2) }); tx(200, 52 + i * 26, b, { 'font-size': 14, fill: MUT, opacity: fade(u, 0.4 + i * 0.2) }); }); }
    if (k === 4) { // 도서관 vs 공책
      const lib = pop(u, 0.2), nb = pop(u, 0.7);
      const gl = R.G(250, 180, lib); for (let r = 0; r < 4; r++) { el('rect', { x: -130, y: -90 + r * 46, width: 260, height: 6, fill: EL }, gl); for (let b = 0; b < 12; b++) el('rect', { x: -124 + b * 21, y: -126 + r * 46, width: 15, height: 36, rx: 2, fill: b % 3 ? WARNBG : EL, stroke: EL, 'stroke-width': 1 }, gl); }
      tx(250, 330, 'ELK는 도서관', { 'font-size': 18, 'font-weight': 800, fill: EL, 'text-anchor': 'middle', opacity: fade(u, 0.5) });
      tx(250, 356, '모든 책에 색인 카드 · 무엇이든 빨리 · 비싸다', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      const gn = R.G(710, 180, nb); el('rect', { x: -90, y: -110, width: 180, height: 220, rx: 8, fill: PANEL, stroke: LK, 'stroke-width': 2.4 }, gn);
      ['api', 'pay', 'web'].forEach((s, i) => { el('rect', { x: 90, y: -96 + i * 50, width: 46, height: 36, rx: 4, fill: GOODBG, stroke: LK, 'stroke-width': 1.6 }, gn); tx(113, -72 + i * 50, s, { 'font-size': 13.5, 'font-weight': 700, fill: LK, 'text-anchor': 'middle', class: 'mono' }, gn); });
      for (let i = 0; i < 7; i++) el('line', { x1: -70, y1: -80 + i * 28, x2: 60, y2: -80 + i * 28, stroke: GRID, 'stroke-width': 2 }, gn);
      tx(710, 330, 'Loki는 공책', { 'font-size': 18, 'font-weight': 800, fill: LK, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(710, 356, '라벨 탭으로 묶고 압축 · 본문은 필요할 때 읽는다', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.1) }); }
    foot(c, 410); }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'number_of_replicas: 1을 두면 원본 1TB의 ELK 저장량이 약 3TB까지 커지는 까닭은 무엇인가?',
      o: ['본문과 색인을 담은 primary 한 벌(~1.5TB)이 replica로 한 벌 더 복사되기 때문', 'replica는 색인만 복사하고 원본은 압축하기 때문', '샤드 3개가 각각 원본 전체를 따로 갖기 때문'], a: 0,
      why: 'replica는 primary 샤드의 통째 복사본이다. 원본과 inverted index가 든 primary가 ~1.5TB면 replica까지 합쳐 ~3TB가 된다.' },
    { q: 'Loki에서 {service="api", level="error"} |= "timeout"이 처리되는 순서는?',
      o: ['본문 전체를 먼저 grep 한 뒤 라벨로 거른다', '라벨 인덱스로 stream을 고른 뒤 그 chunk 안에서만 본문을 훑는다', '모든 낱말이 색인돼 있어 바로 문서 목록을 꺼낸다'], a: 1,
      why: 'Loki는 라벨만 색인한다. 라벨로 고른 chunk를 풀어 줄마다 "timeout"을 찾으므로 라벨로 좁힐수록 빠르다.' },
    { q: '이 장의 단가로 계산하면 같은 로그의 월 스토리지 비용은 ELK와 Loki가 각각 얼마인가?',
      o: ['$300와 $30', '$5,000와 $500', '$240와 $6.9'], a: 2,
      why: 'gp3 3,000GB × $0.08 = $240, S3 Standard 300GB × $0.023 = $6.9이다. $5,000 대 $500은 컴퓨트와 운영 인력까지 더한 어림이다.' },
    { q: '보안 감사도 해야 하고 운영 디버깅 로그도 많은 대규모 플랫폼에 맞는 배치는 무엇인가?',
      o: ['ELK 하나에 모든 로그를 넣는다', '수집기에서 ELK(보안)와 Loki(운영)로 나눠 보낸다', 'Loki 하나에 user_id까지 라벨로 넣는다'], a: 1,
      why: '용도가 다르면 저장소도 달라도 된다. Fluent Bit 또는 Vector로 한 번 모아 두 곳으로 fan-out 하면 나중에 저장소를 바꾸기도 쉽다.' },
  ];

  const summary = [
    'ELK는 본문까지 낱말 단위로 색인해서 어떤 필드 조합이든 ms 안에 찾는다.',
    '그 대가로 primary 한 벌과 replica 한 벌을 더해 원본 1TB가 약 3TB가 된다.',
    'Loki는 라벨만 색인하고 본문은 gzip chunk로 S3에 둬서 약 0.3TB로 줄어든다.',
    '임의 검색과 감사가 잦으면 ELK, 라벨로 따라가는 운영 로그면 Loki를 고른다.',
  ];
  const review = [
    { q: 'Loki로 옮긴 뒤 "timeout" 검색이 몇 분씩 걸린다. 쿼리는 {env="prod"} |= "timeout" 이다. 먼저 손볼 것은?',
      o: ['service·level 같은 라벨을 더 걸어 훑을 chunk를 줄인다', 'JVM heap을 늘린다', 'replica 수를 늘린다'], a: 0,
      why: 'Loki는 라벨로 고른 chunk를 전부 풀어 훑는다. env 하나로는 거의 모든 stream이 걸리니 라벨을 더 걸어 범위를 좁혀야 한다.' },
    { q: '비용을 줄이려고 Loki에 user_id를 라벨로 넣었더니 인덱스가 급격히 커졌다. 이유는?',
      o: ['user_id 값이 숫자라서 압축이 안 된다', '라벨 값 조합마다 stream이 생겨 사용자 수만큼 stream이 갈라졌다', 'S3가 작은 파일을 거부한다'], a: 1,
      why: 'Loki의 stream은 라벨 값 조합 하나다. 고유값이 많은 user_id를 라벨로 쓰면 stream 수가 폭발하므로 본문이나 구조화 필드로 둔다.' },
    { q: '보안팀이 "지난달 user_id=42가 한 모든 행동"을 수시로 묻는다. 운영 로그는 이미 Loki에 있다. 알맞은 대응은?',
      o: ['Loki 라벨에 user_id를 추가한다', '모든 로그를 S3에서 손으로 내려받아 grep 한다', '보안용 로그를 수집기에서 ELK로도 보낸다'], a: 2,
      why: '임의 필드로 자주 묻는 감사 업무는 전수 색인이 있는 ELK가 맞다. 수집기에서 fan-out 하면 운영 쪽 Loki는 그대로 둔다.' },
  ];

  R.page({ title: '로그 저장소 두 방식', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
