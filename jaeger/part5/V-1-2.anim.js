/* V-1-2 Retention 정책 — 보존 관리 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, G, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, cross, check, clock, axes, line, hbar, terminal } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  function comp(cx, cy, w, h, name, o) { o = o || {}; const col = o.dead ? BAD : (o.stroke || ACC), g = G(cx, cy, o.s, o.op);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: o.fill || PANEL, stroke: col, 'stroke-width': o.sw || 2.4, 'stroke-dasharray': o.dash }, g);
    tx(0, o.sub ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.color || INK }, g);
    if (o.sub) tx(0, 16, o.sub, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: 'mono' }, g); return g; }
  const flow = (route, t, n, col, r, sp) => { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.6) + i / n) % 1), col, r || 5); };
  const typed = (x, y, s, frac, a) => { const n = Math.round(s.length * clamp(frac)); if (n > 0) mono(x, y, s.slice(0, n), a); };
  const fmtGB = (g) => (g >= 1000 ? (g / 1000).toFixed(1) + ' TB' : Math.round(g) + ' GB');

  // ── 1. TTL 없음: 하루 120GB 가 쌓인다
  const DAY = 120, DISK = 4235;   // 디스크 크기는 "30일째 3.6TB = 85%" 에서 역산
  const DAYS = [1, 7, 7, 30, 34, 34];
  function s1(t, c) { const { k, u } = c, d0 = k > 0 ? DAYS[k - 1] : 0, d = tween(d0, DAYS[k], u, 1.6);
    comp(110, 70, 140, 48, 'collector', { fs: 14.5 });
    const full = k >= 4 && u > 1.2;
    dbIcon(310, 76, null, { s: 0.75, stroke: full ? BAD : INK }); mono(352, 82, full ? 'read-only' : 'elasticsearch', { 'font-size': 13.5, 'text-anchor': 'start', 'font-weight': 700, fill: full ? BAD : INK });
    grow(180, 70, 272, 70, k === 0 ? E(u, 0.2, 0.8) : 1, MUT, {});
    if (!full) flow([[180, 70], [272, 70]], t, 2, ACC, 4.5, 0.7);
    else { flow([[272, 84], [180, 84]], t, 2, BAD, 4.5, 0.8); mono(226, 108, '429', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 800, fill: BAD }); }
    if (k === 0) pill(110, 26, 'strategy: production', ACC, pop(u, 0.3), { mono: true, fs: 13.5 });
    // 날짜별 인덱스 칸 (한 칸 = 하루 120GB)
    tx(40, 186, '날짜별 인덱스 (한 칸 = 하루 120GB)', { 'font-size': 13.5, 'font-weight': 700, fill: MUT });
    for (let i = 0; i < 36; i++) { const x = 40 + (i % 6) * 58, y = 196 + Math.floor(i / 6) * 36, on = i < Math.floor(d + 0.001);
      el('rect', { x, y, width: 52, height: 30, rx: 5, fill: on ? (i >= 29 ? (i >= 33 ? BAD : WARN) : ACC) : PANEL, opacity: on ? 0.85 : 1, stroke: GRID, 'stroke-width': 1.2 }); }
    if (k === 1) { pill(210, 150, 'index-prefix: jaeger → jaeger-span-YYYY-MM-DD', INFO, pop(u, 0.2), { mono: true, fs: 13.5 }); }
    // 빠진 한 줄
    if (k === 2) { const s = pop(u, 0.3); card(210, 150, 300, 34, { rx: 8, text: 'ILM · rollover · delete', fs: 14, stroke: BAD, dash: '6 4', color: BAD, s }); cross(374, 150, 10, pop(u, 0.9));
      sub(700, 404, '지우는 쪽이 아무도 없다', fade(u, 1.3), { fill: BAD, 'font-weight': 700 }); }
    // 오른쪽 그래프
    const ax = axes(500, 60, 400, 270, { x: [0, 35], y: [0, 4.5], xt: [0, 7, 30, 34], yt: [0, 1, 2, 3, 4], xl: '일', yl: 'TB', grid: true });
    el('line', { x1: ax.X(0), y1: ax.Y(DISK / 1000), x2: ax.X(35), y2: ax.Y(DISK / 1000), stroke: INK, 'stroke-width': 2 });
    tx(ax.X(0) + 6, ax.Y(DISK / 1000) - 6, '디스크 4.24TB (역산)', { 'font-size': 13.5, fill: MUT });
    if (k >= 3) { const op = k === 3 ? fade(u, 1.4) : 1; el('line', { x1: ax.X(0), y1: ax.Y(3.6), x2: ax.X(35), y2: ax.Y(3.6), stroke: WARN, 'stroke-width': 1.6, 'stroke-dasharray': '5 4', opacity: op });
      tx(ax.X(1), ax.Y(3.6) + 18, '85% 경고', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: op }); }
    if (k >= 4) { el('line', { x1: ax.X(0), y1: ax.Y(DISK * 0.95 / 1000), x2: ax.X(35), y2: ax.Y(DISK * 0.95 / 1000), stroke: BAD, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
      tx(ax.X(1), ax.Y(DISK * 0.95 / 1000) + 18, '95% flood stage → read-only', { 'font-size': 13.5, fill: BAD, 'font-weight': 700 }); }
    line(ax, [[0, 0], [d, d * DAY / 1000]], 1, k >= 4 ? BAD : ACC, { sw: 3 });
    el('circle', { cx: ax.X(d), cy: ax.Y(d * DAY / 1000), r: 6, fill: k >= 4 ? BAD : ACC });
    mono(d > 25 ? ax.X(d) - 14 : ax.X(d) + 10, ax.Y(d * DAY / 1000) + (d > 25 ? 26 : -10), `day ${Math.round(d)} · ${fmtGB(d * DAY)}`, { 'font-size': 14.5, 'font-weight': 800, fill: k >= 4 ? BAD : INK, 'text-anchor': d > 25 ? 'end' : 'start' });
    if (k === 4) sub(700, 404, 'bulk write 429 → 새 trace까지 잃는다', fade(u, 1.6), { fill: BAD, 'font-weight': 700 });
    if (k === 5) { line(ax, [[0, 0], [7, 0.84], [35, 0.84]], E(u, 0.3, 1.6), GOOD, { sw: 3, dash: '7 4' });
      tx(ax.X(12), ax.Y(0.84) - 10, '7일만 두면 840GB에서 멈춘다', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4) });
      banner(700, 404, '보존 기간은 스토리지를 켜는 날 정한다', pop(u, 1.9)); } }

  // ── 2. Cassandra TTL
  const RX = 470, RW = 440, TX0 = 520, TXW = 360, TXD = (d) => TX0 + (d / 3) * TXW;
  const ROWS = [0.2, 0.6, 1.0, 1.4, 1.8, 2.2];
  function rowsAt(now, o) { o = o || {};
    tx(RX, 150, 'traces 로우 (TTL 2일)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    [0, 1, 2, 3].forEach((dd) => { mono(TXD(dd), 400, dd + '일', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); el('line', { x1: TXD(dd), y1: 180, x2: TXD(dd), y2: 384, stroke: GRID, 'stroke-width': 1, 'stroke-dasharray': '3 4' }); });
    ROWS.forEach((ins, i) => { if (ins > now) return; const y = 190 + i * 32, ttl = o.ttl && i >= 3 ? o.ttl : 2, exp = ins + ttl, dead = now >= exp, gone = o.compact && dead;
      if (gone) return;
      el('rect', { x: TXD(ins), y, width: Math.max(2, TXD(Math.min(exp, 3.2)) - TXD(ins)), height: 20, rx: 4, fill: dead ? OFF : (ttl !== 2 ? INFO : ACC), opacity: dead ? 0.6 : 0.85 });
      mono(TXD(ins) - 8, y + 15, 'span' + i, { 'font-size': 13.5, 'text-anchor': 'end', fill: dead ? MUT : INK });
      if (dead) mono(TXD(Math.min(exp, 3)) + 6, y + 15, 'tombstone', { 'font-size': 13.5, fill: BAD, 'font-weight': 700 }); });
    if (now > 0) { el('line', { x1: TXD(now), y1: 176, x2: TXD(now), y2: 386, stroke: INK, 'stroke-width': 2 }); mono(TXD(now), 176, 'now', { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700, x: TXD(now) + 24 }); } }
  function s2(t, c) { const { k, u } = c;
    dbIcon(130, 120, 'cassandra', { s: k === 0 ? pop(u, 0.2) : 1 });
    if (k === 0) { pill(130, 30, 'storage.type: cassandra', ACC, pop(u, 0.6), { mono: true, fs: 13.5 }); sub(480, 400, '보존은 로우마다 붙는 TTL이 맡는다', fade(u, 1.3), { fill: INK, 'font-weight': 700 }); }
    if (k >= 1) { const sec = k === 1 ? Math.round(lerp(0, 172800, E(u, 0.3, 1.6))) : 172800;
      clock(330, 110, 34, sec / 172800, ACC, null); if (sec >= 172800) mono(330, 116, '2일', { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 800, fill: PANEL }); mono(330, 172, sec.toLocaleString('en-US') + ' 초', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 800 });
      if (k === 1) { mono(330, 196, '= 48시간 = 2일', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.8) }); pill(330, 40, 'cassandraCreateSchema', INFO, pop(u, 0.2), { mono: true, fs: 13.5 }); } }
    if (k === 2) { zone(40, 210, 380, 180, 'keyspace jaeger_v1_dc1', { fill: SOFT, stroke: GRID });
      ['traces', 'tag_index', 'duration_index'].forEach((n, i) => card(230, 262 + i * 42, 300, 32, { rx: 6, text: n + '   default_time_to_live 172800', fs: 13.5, mono: true, stroke: GRID, s: pop(u, 0.4 + i * 0.3) }));
      pill(640, 120, 'servers: cassandra:9042', INK, pop(u, 0.3), { mono: true, fs: 13.5 }); }
    if (k === 3) { terminal(40, 220, 600, 150, ['$ MODE=prod DATACENTER=dc1 TRACE_TTL=172800 \\', '    ./create.sh | cqlsh', ['CREATE TABLE traces (...) WITH default_time_to_live = 172800', 'var(--term)']], lerp(0, 3, E(u, 0.2, 2.2)), { title: 'schema job', fs: 13.5 });
      sub(780, 300, 'TRACE_TTL = 보존 기간', fade(u, 1.8), { fill: ACC, 'font-weight': 700 }); }
    if (k >= 4) { const now = k === 4 ? lerp(0.3, 3, E(u, 0.2, 2.0)) : 3;
      if (k === 4) { rowsAt(now, { compact: u > 2.3 }); if (u > 2.3) sub(250, 400, 'compaction이 tombstone을 지운다', fade(u, 2.3), { fill: INK, 'font-weight': 700 }); }
      else { rowsAt(3, { ttl: 4 }); card(240, 270, 330, 58, { rx: 10, stroke: INFO, sw: 2, text: 'TTL을 바꾸면 새 로우만 따른다\n옛 로우는 2일 그대로', fs: 14, s: pop(u, 0.3) });
        card(240, 350, 330, 58, { rx: 10, stroke: BAD, sw: 2, text: 'TTL이 짧으면 tombstone이 쌓여\n읽기가 느려진다', fs: 14, color: BAD, s: pop(u, 1.1) }); } } }

  // ── 3. ES ILM: hot → warm → delete
  const AX0 = 110, AXW = 760, AGE = (d) => AX0 + (d / 9) * AXW;
  function bands(op) { [['hot', 0, 2, ACC], ['warm', 2, 7, WARN], ['delete', 7, 9, BAD]].forEach(([n, a, b, col]) => {
      el('rect', { x: AGE(a), y: 120, width: AGE(b) - AGE(a) - 4, height: 230, rx: 10, fill: SOFT, stroke: col, 'stroke-width': 2, opacity: op });
      tx(AGE(a) + 12, 142, n, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: op }); });
    [0, 1, 2, 7, 8, 9].forEach((d) => mono(AGE(d), 376, d + 'd', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: op }));
    tx(AX0 + AXW, 400, '롤오버 뒤 지난 날', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: op }); }
  function idx(age, n, o) { o = o || {}; const x = AGE(age), col = age >= 7 ? BAD : age >= 2 ? WARN : ACC;
    card(x, o.y || 200, 74, 40, { rx: 6, text: '00000' + n, fs: 13.5, mono: true, stroke: col, fill: o.fill, op: o.op, s: o.s }); }
  function s3(t, c) { const { k, u } = c;
    bands(k === 0 ? E(u, 0.2, 1.0) : 1);
    if (k === 0) { pill(480, 60, 'policy.phases { hot, warm, delete }', ACC, pop(u, 0.9), { mono: true }); sub(480, 96, '정책 이름은 jaeger-ilm-policy (es.use-ilm + use-aliases)', fade(u, 1.5), { 'font-weight': 700 }); return; }
    if (k === 1) { const f = E(u, 0.2, 1.4); el('rect', { x: AGE(0) + 20, y: 250, width: 120, height: 18, rx: 4, fill: PANEL, stroke: GRID }); el('rect', { x: AGE(0) + 20, y: 250, width: 120 * f, height: 18, rx: 4, fill: ACC });
      idx(lerp(0.2, 1.0, f), 1, { y: 200 }); if (u > 1.5) idx(0.2, 2, { y: 300, s: pop(u, 1.5) });
      pill(330, 60, 'max_age: 1d', ACC, pop(u, 0.3), { mono: true }); tx(430, 66, '또는', { 'font-size': 14, fill: MUT }); pill(620, 60, 'max_primary_shard_size: 50gb', ACC, pop(u, 0.5), { mono: true });
      const ay = u > 1.5 ? 300 : 200; pill(AGE(0.7), 96, 'write alias', INFO, 1, { fs: 13.5 }); grow(AGE(0.7), 112, u > 1.5 ? AGE(0.2) : AGE(lerp(0.2, 1.0, f)), ay - 22, 1, INFO, {}); return; }
    if (k === 2) { idx(0.3, 3, {}); idx(1.2, 2, {}); const a = lerp(1.9, 2.6, E(u, 0.3, 1.4)); idx(a, 1, { y: 290 });
      sub(AGE(2), 100, 'min_age 2d는 롤오버 시각부터 센다', fade(u, 1.4), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 3) { idx(0.3, 3, {}); idx(1.2, 2, {}); const m = E(u, 0.4, 1.8), x = AGE(3.3), y = 270;
      for (let i = 0; i < 5; i++) { const sx = lerp(x - 80 + i * 40, x, m); el('rect', { x: sx - 16, y: y - 16, width: 32, height: 32, rx: 4, fill: WARN, opacity: 0.85 }); }
      mono(x, y + 44, m > 0.95 ? 'shard 1 · segment 1' : 'shard 5 (기본)', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: WARN });
      pill(x, 200, 'shrink + forcemerge', WARN, pop(u, 0.2), { mono: true, fs: 13.5 }); return; }
    // delete
    const all = [[0.3, 8], [1.3, 7], [2.3, 6], [3.3, 5], [4.3, 4], [5.3, 3], [6.3, 2]];
    all.forEach(([a, n], i) => idx(a, n, { y: 190 + (i % 2) * 70 }));
    const a = lerp(6.9, 7.8, E(u, 0.2, 1.0)), gone = E(u, 1.2, 1.9); idx(a, 1, { y: 300, op: 1 - gone });
    if (gone > 0) for (let i = 0; i < 6; i++) el('rect', { x: AGE(7.8) - 30 + i * 12, y: 300 + gone * (20 + i * 6), width: 9, height: 9, fill: BAD, opacity: 1 - gone * 0.8 });
    sub(480, 100, '가장 오래된 span ≈ 8일 · 하루 120GB면 ≈ 960GB', fade(u, 1.7), { fill: INK, 'font-weight': 700 }); }

  // ── 4. Badger
  function s4(t, c) { const { k, u } = c;
    // all-in-one 파드
    const pod = [250, 190];
    el('rect', { x: pod[0] - 190, y: pod[1] - 120, width: 380, height: 240, rx: 14, fill: SOFT, stroke: INK, 'stroke-width': 2 });
    tx(pod[0] - 174, pod[1] - 96, 'all-in-one 파드', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    ['collector', 'query'].forEach((n, i) => comp(pod[0] - 110 + i * 120, pod[1] - 50, 104, 40, n, { fs: 14, s: k === 0 ? pop(u, 0.2 + i * 0.2) : 1 }));
    comp(pod[0] + 0, pod[1] + 40, 300, 56, 'badger (내장 KV)', { fs: 15, stroke: INFO, s: k === 0 ? pop(u, 0.7) : 1 });
    if (k === 0) { dbIcon(760, 190, '외부 DB', { op: 0.4 }); cross(760, 190, 22, pop(u, 1.2)); sub(760, 290, '띄울 DB가 없다', fade(u, 1.5), { fill: INK, 'font-weight': 700 }); }
    if (k === 1) { const on = u > 1.4; // 스위치
      el('rect', { x: 620, y: 60, width: 70, height: 34, rx: 17, fill: on ? OFF : ACC }); el('circle', { cx: on ? 637 : 673, cy: 77, r: 13, fill: PANEL });
      mono(710, 83, 'ephemeral: ' + (on ? 'true' : 'false'), { 'font-size': 15, 'font-weight': 700 });
      for (let i = 0; i < 10; i++) el('rect', { x: 600 + (i % 5) * 50, y: 160 + Math.floor(i / 5) * 46, width: 40, height: 34, rx: 5, fill: on && u > 1.9 ? PANEL : ACC, stroke: GRID, opacity: 0.85 });
      sub(720, 290, on ? 'true면 재시작 때 비워진다' : 'false면 지정한 경로에 남는다 (기본은 true)', 1, { fill: on ? BAD : GOOD, 'font-weight': 700 }); }
    if (k === 2) { [['/badger/key', 150, INFO], ['/badger/data', 270, ACC]].forEach(([p, y, col], i) => { const s = pop(u, 0.3 + i * 0.4);
        card(720, y, 230, 54, { rx: 8, text: p, fs: 15, mono: true, stroke: col, s }); grow(pod[0] + 150, pod[1] + 40, 600, y, E(u, 0.5 + i * 0.4, 1.1 + i * 0.4), col, {}); });
      sub(720, 340, '키 인덱스와 값 데이터를 나눠 둔다', fade(u, 1.4), { fill: INK, 'font-weight': 700 }); }
    if (k === 3) { const now = lerp(60, 96, E(u, 0.2, 2.0)), X = (h) => 560 + (h / 96) * 340, born = [4, 16, 28, 40, 52, 64, 76, 88];
      tx(560, 100, 'span-store-ttl: 72h (기본값도 72h0m0s)', { 'font-size': 14, 'font-weight': 700, fill: INFO });
      [0, 24, 48, 72, 96].forEach((h) => mono(X(h), 330, h + 'h', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }));
      el('line', { x1: X(72), y1: 120, x2: X(72), y2: 312, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      born.forEach((b, i) => { const age = now - b + 4; if (b > now) return; const old = age > 72, gc = old && u > 2.2; if (gc) return;
        el('rect', { x: X(Math.min(age, 92)) - 14, y: 130 + (i % 4) * 44, width: 28, height: 30, rx: 4, fill: old ? OFF : INFO, opacity: 0.85 }); });
      sub(730, 370, '72시간이 넘은 키는 백그라운드 GC가 회수', fade(u, 1.6), { fill: INK, 'font-weight': 700 }); }
    if (k === 4) { dbIcon(760, 190, '볼륨', { stroke: INFO, s: pop(u, 0.2) }); grow(pod[0] + 150, pod[1] + 40, 712, 196, E(u, 0.5, 1.1), INFO, {});
      pill(760, 80, 'mountPath: /badger', INFO, pop(u, 0.8), { mono: true });
      sub(760, 300, '파드가 다시 떠도 볼륨은 남는다', fade(u, 1.5), { fill: INK, 'font-weight': 700 }); }
    if (k === 5) { comp(720, 120, 200, 56, '두 번째 노드', { dash: '5 4', stroke: OFF, color: MUT, s: pop(u, 0.2) }); cross(830, 120, 12, pop(u, 0.7));
      sub(720, 172, '수평 확장 불가', fade(u, 0.7), { fill: BAD, 'font-weight': 700 });
      if (u > 1.2) { cross(pod[0], pod[1], 40, pop(u, 1.2)); sub(pod[0], 340, '노드가 죽으면 데이터도 없다', fade(u, 1.3), { fill: BAD, 'font-weight': 700 }); }
      ['로컬 디버깅', 'PoC', '엣지 수집기'].forEach((s, i) => pill(620 + i * 120, 260, s, GOOD, pop(u, 1.6 + i * 0.2), { fs: 14 })); } }

  // ── 5. 계층형 보존
  const TL = { x0: 90, w: 780 }, TP = (d) => TL.x0 + (d <= 7 ? (d / 7) * 160 : d <= 90 ? 160 + ((d - 7) / 83) * 240 : 400 + ((d - 90) / 275) * 380);
  function axis() { el('line', { x1: TL.x0, y1: 120, x2: TL.x0 + TL.w, y2: 120, stroke: MUT, 'stroke-width': 2 });
    [[0, '0'], [7, '7일'], [90, '90일'], [365, '365일']].forEach(([d, s]) => { el('line', { x1: TP(d), y1: 114, x2: TP(d), y2: 126, stroke: MUT, 'stroke-width': 2 }); mono(TP(d), 104, s, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); });
    tx(TL.x0, 70, '데이터 나이 →', { 'font-size': 14, fill: MUT, 'font-weight': 700 }); }
  function s5(t, c) { const { k, u } = c;
    axis();
    const g0 = k === 0 ? E(u, 0.2, 1.2) : 1;
    el('rect', { x: TP(0), y: 140, width: (TP(7) - TP(0)) * g0, height: 40, rx: 6, fill: ACC, opacity: 0.85 });
    tx(TP(0) + 8, 166, 'ES 상세 7일', { 'font-size': 14, 'font-weight': 700, fill: PANEL, opacity: g0 > 0.8 ? 1 : 0 });
    if (k === 0) { const gb = Math.round(lerp(0, 840, E(u, 0.6, 1.8))); mono(480, 260, `120 GB × 7일 = ${gb} GB`, { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.5) });
      sub(480, 300, '삭제는 ILM delete 단계가 맡는다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); }
    if (k === 1) { comp(330, 280, 180, 56, 'ILM', { sub: 'delete 7d', stroke: GOOD }); comp(630, 280, 220, 56, 'esIndexCleaner', { sub: 'cron', stroke: OFF, color: MUT });
      grow(330, 252, TP(6), 186, E(u, 0.2, 0.8), GOOD, {}); grow(630, 252, TP(6) + 20, 186, E(u, 0.4, 1.0), OFF, { dash: '4 4' });
      if (u > 1.2) { cross(740, 280, 14, pop(u, 1.2)); pill(630, 350, 'enabled: false', BAD, pop(u, 1.4), { mono: true }); }
      sub(480, 400, '지우는 주체는 하나만', fade(u, 1.9), { fill: INK, 'font-weight': 700 }); }
    if (k === 2 || k === 3) { const s = k === 2 ? E(u, 0.3, 1.4) : 1; el('rect', { x: TP(7), y: 196, width: (TP(365) - TP(7)) * s, height: 40, rx: 6, fill: INFOBG, stroke: INFO, 'stroke-width': 2 });
      tx(TP(7) + 10, 222, 'archive · jaeger-archive 인덱스 / S3 스냅샷', { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: s > 0.6 ? 1 : 0 });
      if (k === 2) { grow(TP(4), 180, TP(8), 214, E(u, 0.2, 0.8), INFO, {}); sub(480, 300, '장기 보관은 주 스토리지와 섞지 않는다', fade(u, 1.6), { fill: INK, 'font-weight': 700 }); } }
    if (k === 3) { const s = E(u, 0.2, 1.2);
      [[3, 7, 260, '디버깅 상세 3~7일', ACC], [90, 365, 300, '규정 요약 90~365일', WARN]].forEach(([a, b, y, n, col], i) => { const w = (TP(b) - TP(a)) * (k === 3 ? E(u, 0.2 + i * 0.4, 1.0 + i * 0.4) : 1);
        el('rect', { x: TP(a), y: y - 14, width: w, height: 28, rx: 14, fill: 'none', stroke: col, 'stroke-width': 2.4 });
        tx(TP(a) + (i ? 12 : -4), y + 36 - (i ? 0 : 0), n, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: w > 20 ? 1 : 0, 'text-anchor': 'start', x: i ? TP(a) + 12 : TP(a) }); });
      if (k === 3) { tx(480, 396, '저장량 = 하루 양 × 보존 일수 → 샘플링으로 하루 양을 줄이면 둘 다 준다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); } }
    if (k === 4) { el('rect', { x: 0, y: 130, width: 960, height: 290, fill: PANEL, opacity: 0.85 });
      const traps = [['아카이브에 S3 lifecycle 없음', '비용이 조용히 계속 는다', BAD], ['보존이 너무 짧음', '사후 분석 때 trace가 없다', WARN], ['ILM · TTL 오설정', '삭제가 안 돌아 disk full', BAD]];
      traps.forEach(([a, b, col], i) => { const x = 170 + i * 310, s = pop(u, 0.3 + i * 0.4);
        card(x, 270, 280, 150, { rx: 12, stroke: col, sw: 2.5, s });
        if (s > 0.6) { tx(x, 226, a, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: col }); tx(x, 252, b, { 'text-anchor': 'middle', 'font-size': 14, fill: INK });
          if (i === 0) line({ X: (v) => x - 100 + v * 20, Y: (v) => 330 - v * 6 }, [[0, 0], [3, 1], [6, 3], [8, 6], [10, 10]], E(u, 0.8, 2.0), BAD);
          if (i === 1) { el('line', { x1: x - 110, y1: 310, x2: x + 110, y2: 310, stroke: GRID, 'stroke-width': 2 }); el('rect', { x: x - 110, y: 300, width: 70, height: 20, rx: 4, fill: ACC, opacity: 0.85 });
            mono(x - 75, 340, '7일', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); const fx = lerp(x - 30, x + 80, E(u, 1.2, 2.0)); el('circle', { cx: fx, cy: 310, r: 7, fill: WARN }); mono(x + 80, 340, '조사 시작', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN }); }
          if (i === 2) { el('rect', { x: x - 100, y: 302, width: 200, height: 22, rx: 5, fill: PANEL, stroke: GRID }); el('rect', { x: x - 100, y: 302, width: 200 * lerp(0.5, 1, E(u, 1.4, 2.4)), height: 22, rx: 5, fill: BAD, opacity: 0.8 }); } } }); } }

  const quiz = [
    { q: '보존 정책 없이 하루 120GB씩 쌓이면 30일째 저장량은 얼마인가?',
      o: ['840GB', '3.6TB', '120GB에서 멈춘다'], a: 1,
      why: '지우는 규칙이 없으니 선형으로 쌓여 120GB × 30 = 3.6TB이다. 34일째에는 95% 경계를 넘어 ES가 read-only가 된다.' },
    { q: 'Cassandra에서 TTL을 2일에서 7일로 바꾸면 이미 저장된 로우는 어떻게 되나?',
      o: ['옛 TTL 2일을 그대로 따른다', '모두 7일로 늘어난다', '즉시 tombstone이 된다'], a: 0,
      why: 'TTL은 쓸 때 로우에 붙는다. 바꾼 값은 그 뒤에 쓰는 로우에만 적용되고 소급되지 않는다.' },
    { q: 'ILM 정책에서 delete의 min_age 7d는 언제부터 세나?',
      o: ['인덱스를 만든 시각부터', 'ES를 설치한 날부터', '인덱스가 롤오버된 시각부터'], a: 2,
      why: '롤오버된 인덱스는 롤오버 시각부터 센다. 그래서 하루짜리 인덱스의 가장 오래된 span은 8일 가까이 남는다.' },
    { q: 'Badger의 span-store-ttl만 72h로 두고 볼륨을 붙이지 않으면 생기는 일은 무엇인가?',
      o: ['72시간이 지나도 지워지지 않는다', '파드가 다시 뜨면 데이터가 사라진다', '수평 확장이 자동으로 된다'], a: 1,
      why: '경로가 컨테이너 안에만 있으면 파드가 바뀔 때 함께 없어진다. /badger에 볼륨을 마운트해야 남는다.' },
    { q: 'ILM으로 삭제를 맡겼을 때 esIndexCleaner를 끄는 까닭은 무엇인가?',
      o: ['cleaner가 S3로 옮겨서', 'cleaner는 Cassandra 전용이라서', '삭제 주체가 둘이면 서로 방해해서'], a: 2,
      why: '같은 인덱스를 두 곳이 지우면 정책이 엇갈린다. 지우는 일은 하나에만 맡긴다.' },
  ];

  const summary = [
    '보존 규칙이 없으면 하루 120GB가 30일에 3.6TB가 되고, 디스크가 차면 ES가 read-only라 새 trace까지 잃는다.',
    'Cassandra는 로우마다 TTL 172800초가 붙어 2일 뒤 tombstone이 되고 compaction 때 지워진다.',
    'ES는 날짜별 인덱스를 통째로 지운다. ILM의 min_age는 롤오버 시각부터 세므로 7일 정책이면 8일 가까이 남는다.',
    '상세 trace는 3~7일, 규정용 요약은 90~365일로 나눠 두고, 아카이브에는 S3 lifecycle을 꼭 건다.',
  ];
  const review = [
    { q: 'Jaeger를 켠 지 한 달쯤 지나 갑자기 새 trace가 안 보이고 collector 로그에 429가 찍힌다. 먼저 볼 것은?',
      o: ['ES 디스크 사용률과 인덱스 삭제 규칙', 'collector replica 수와 HPA 설정', 'SDK의 sampler 비율과 설정'], a: 0,
      why: '보존 규칙 없이 쌓이면 디스크가 95%를 넘는 순간 ES가 read-only가 되고 bulk write가 429로 튕긴다.' },
    { q: 'ILM 정책을 넣었는데 2주가 지나도 인덱스가 하나도 지워지지 않았다. 의심할 것은?',
      o: ['Cassandra TTL이 짧아 tombstone이 쌓여서', '정책 이름이나 별칭 연결이 어긋나 인덱스가 hot에 머물러서', 'Badger GC가 돌지 않아 키가 남아서'], a: 1,
      why: '별칭·롤오버·정책 이름 중 하나만 어긋나도 인덱스가 hot에서 넘어가지 않는다. 배포 뒤 delete가 실제로 도는지 확인한다.' },
    { q: '보존을 7일로 정했는데 장애 원인을 2주 뒤에 조사해야 하는 일이 잦다. 알맞은 설계는?',
      o: ['상세 보존을 365일로 늘린다', 'esIndexCleaner와 ILM을 함께 켠다', '필요한 trace를 아카이브 계층으로 따로 빼 둔다'], a: 2,
      why: '상세 데이터를 길게 두면 비용이 일수만큼 늘어난다. 오래 볼 것만 아카이브로 옮기고 lifecycle 규칙을 건다.' },
  ];

  R.page({ title: 'Jaeger Retention 정책', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
