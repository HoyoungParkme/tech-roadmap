/* III-2-1 Fluent Bit / Vector 로그 파이프라인 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, spans, terminal, server, dbIcon } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통 ----------
  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  function foot(c, y) { const s = c.beat.legend; if (s) tx(480, y || 408, s, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(c.u, 1.6) }); }
  // 맨 위 네 단계 띠: 지금 단계만 진하게
  function strip(cur) { ['Source', 'Parser', 'Filter', 'Sink'].forEach((s, i) => { const x = 210 + i * 180, on = i === cur;
    card(x, 24, 130, 30, { rx: 15, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, text: s, fs: 14, fw: 700, color: on ? ACC : OFF, sw: on ? 2.2 : 1.4 });
    if (i < 3) el('line', { x1: x + 68, y1: 24, x2: x + 112, y2: 24, stroke: GRID, 'stroke-width': 2 }); }); }
  // 수집기 상자
  function collector(cx, cy, n, o) { o = o || {}; card(cx, cy, 170, 92, { rx: 12, stroke: ACC, sw: 2.4, fill: ACCBG, s: o.s });
    tx(cx, cy - 14, o.name || '수집기', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
    mono(cx, cy + 14, fmt(n) + ' /s', { 'font-size': 19, 'font-weight': 800, 'text-anchor': 'middle' });
    tx(cx, cy + 34, 'events', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }

  // =========================================================
  // 1. Source — 흩어진 입구를 한 수집기로
  // =========================================================
  const SRC = [['app stdout', '/var/log/containers/*.log', 'kube.*', ACC], ['file tail', '/var/log/app/*.log', 'app.*', WARN], ['journald', 'kubelet.service', 'host.*', INFO]];
  function s1(t, c) { const { k, u } = c, b = c.beat, p = c.prev, n = b.sources.length, pn = p ? p.sources.length : 0;
    strip(0);
    const total = (x) => (x ? x.sources.reduce((a, s) => a + s.rate, 0) : 0), CX = 640, CY = 190;
    b.sources.forEach((s, i) => { const [nm, path, tag, col] = SRC[i], y = 110 + i * 100, a = i < pn ? 1 : pop(u, 0.2);
      card(170, y, 280, 70, { rx: 10, stroke: col, sw: 2, s: a });
      if (a > 0.5) { tx(44, y - 8, nm, { 'font-size': 15, 'font-weight': 700, fill: col }); mono(44, y + 17, path, { 'font-size': 13.5, fill: MUT }); mono(296, y - 8, fmt(s.rate) + '/s', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' }); }
      const route = [[312, y], [CX - 90, CY]]; el('line', { x1: 312, y1: y, x2: CX - 90, y2: CY, stroke: GRID, 'stroke-width': 2, opacity: a });
      for (let j = 0; j < 4; j++) dot(route, ((t * 0.5 + j / 4 + i * 0.13) % 1) * (i < pn ? 1 : clamp((u - 0.6) * 2)), col, 5);
      if (k >= 1 && k !== 4) { const tg = k === 1 ? pop(u, 0.4) : 1; if (i === 0 || k >= 2) pill(450, (y + CY) / 2 - 22, tag, col, i < pn || k === 1 ? tg : pop(u, 0.5), { mono: true, fs: 13.5 }); } });
    collector(CX, CY, tween(total(p), total(b), u), {});
    if (k === 0) { tx(745, 120, 'INPUT tail', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6) }); tx(745, 146, 'Parser docker로 JSON 줄 읽기', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.8) });
      tx(745, 270, '노드마다 한 개 (DaemonSet)', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4) }); }
    if (k === 1) { // offset 체크포인트
      tx(752, 110, '/var/log/flb.db', { 'font-size': 14, 'font-weight': 700, class: 'mono', opacity: fade(u, 0.8) });
      el('rect', { x: 752, y: 124, width: 180, height: 22, rx: 4, fill: SOFT }); const off = lerp(0.3, 0.72, E(u, 0.8, 1.8)); el('rect', { x: 752, y: 124, width: 180 * off, height: 22, rx: 4, fill: ACC, opacity: 0.6 });
      el('line', { x1: 752 + 180 * off, y1: 118, x2: 752 + 180 * off, y2: 152, stroke: INK, 'stroke-width': 2.5 });
      tx(752, 176, '여기까지 읽었다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.2) });
      tx(752, 266, '재시작해도 이어서 읽는다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.9) }); }
    if (k === 4) { el('rect', { x: 725, y: CY - 8, width: 210, height: 16, rx: 8, fill: SOFT });
      for (let j = 0; j < 12; j++) { const col = SRC[j % 3][3]; dot([[725, CY], [935, CY]], (t * 0.45 + j / 12) % 1, col, 5); }
      tx(830, CY - 26, '하나의 스트림', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      tx(830, CY + 40, 'tag로 출처만 구분한다', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.8) }); }
    foot(c); }

  // =========================================================
  // 2. Parser — 한 줄 문자열이 표 한 행으로
  // =========================================================
  const NG = [['remote', '10.0.0.7', INFO], ['user', '-', MUT], ['method', 'GET', ACC], ['path', '/api/cart', ACC], ['status', '200', GOOD], ['size', '512', WARN]];
  function table(x, y, rows, o) { o = o || {}; const cols = [['ts', 0], ['level', 100], ['method', 190], ['path', 280], ['status', 420]], rh = 28;
    el('rect', { x, y, width: 500, height: 34 + rows.length * rh, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    cols.forEach(([h, dx]) => tx(x + 14 + dx, y + 21, h, { 'font-size': 13.5, fill: MUT, 'font-weight': 700 }));
    rows.forEach((r, i) => { const yy = y + 34 + i * rh + 18, a = o.a ? o.a(i) : 1;
      cols.forEach(([h, dx]) => { const v = r[h], empty = v === '' || v == null, newer = o.fresh && ['method', 'path', 'status'].includes(h);
        mono(x + 14 + dx, yy, empty ? '·' : String(v), { 'font-size': 14, fill: empty ? OFF : h === 'level' ? ({ ERROR: BAD, WARN: WARN, INFO: INFO }[v] || INK) : INK, 'font-weight': h === 'level' ? 700 : 400, opacity: newer ? a : 1 }); }); }); }
  function s2(t, c) { const { k, u } = c, rows = c.beat.parsedRows;
    strip(1);
    if (k === 0) { mono(40, 84, '{"log":"…", "time":"2026-05-06T12:01:03.120Z", "stream":"stdout"}', { 'font-size': 14, opacity: fade(u, 0.2) });
      grow(200, 98, 200, 130, E(u, 0.5, 0.9), ACC); tx(214, 120, 'Format json · Time_Key time', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.6) });
      table(40, 140, rows, {}); tx(580, 200, 'ts · level은 채워졌다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.2) }); tx(580, 226, 'method 이후는 아직 비었다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.4) }); }
    if (k === 1 || k === 2) { const line = '10.0.0.7 - - "GET /api/cart HTTP/1.1" 200 512'; let x = 40;
      tx(40, 76, k === 1 ? 'nginx access log 한 줄 (예시)' : 'FILTER parser · Match kube.*nginx* · Key_Name log', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      // 이름 붙은 그룹 6개를 색으로
      const parts = [['10.0.0.7', 0], [' - ', -1], ['-', 1], [' "', -1], ['GET', 2], [' ', -1], ['/api/cart', 3], [' HTTP/1.1" ', -1], ['200', 4], [' ', -1], ['512', 5]];
      parts.forEach(([s, gi]) => { const w = s.length * 10.4; if (gi >= 0) { const a = k === 1 ? E(u, 0.4 + gi * 0.2, 0.7 + gi * 0.2) : 1;
          el('rect', { x: x - 2, y: 92, width: w + 4, height: 28, rx: 4, fill: PANEL, stroke: NG[gi][2], 'stroke-width': 2, opacity: a });
          if (k === 1) mono(x + w / 2, 140 + (gi % 2) * 18, NG[gi][0], { 'font-size': 13.5, fill: NG[gi][2], 'text-anchor': 'middle', 'font-weight': 700, opacity: a }); }
        mono(x, 112, s, { 'font-size': 16, 'font-weight': 700 }); x += w; });
      if (k === 1) { tx(40, 200, 'named group 6개', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); tx(40, 226, '정의만 해 둔 상태라 아직 어떤 로그에도 걸리지 않는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }
      if (k === 2) { [['method', 2, 230], ['path', 3, 320], ['status', 4, 460]].forEach(([n, gi, tx2], i) => fly(140 + gi * 60, 112, 40 + tx2, 200, seg(u, 0.2 + i * 0.25, 1.0 + i * 0.25), n, { fill: NG[gi][2], mono: true }));
        table(40, 170, rows, { fresh: true, a: () => E(u, 1.0, 1.6) }); tx(580, 230, '한 줄 텍스트가', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); tx(580, 256, '표 한 행이 됐다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.7) }); } }
    if (k === 3) { // Reserve_Data
      const rec = (y, title, keep, a) => { tx(40, y - 22, title, { 'font-size': 14.5, 'font-weight': 700, fill: keep ? GOOD : BAD });
        const fs = [['time', 1], ['kubernetes.*', 1], ['log', 2], ['method', 0], ['path', 0], ['status', 0]];
        fs.forEach(([f, kind], i) => { const gone = kind === 1 && !keep, x = 40 + i * 140;
          card(x + 60, y, 126, 34, { rx: 6, stroke: kind === 0 ? ACC : kind === 2 ? OFF : gone ? BAD : GOOD, fill: kind === 0 ? ACCBG : PANEL, text: f, mono: true, fs: 13.5, op: kind === 2 ? 0.35 : gone ? lerp(1, 0.25, a) : 1, dash: kind === 2 ? '4 4' : null });
          if (gone) cross(x + 60, y, 10, a); }); };
      rec(120, 'Reserve_Data Off (기본값): 파싱한 필드만 남는다', false, E(u, 0.6, 1.2));
      rec(250, 'Reserve_Data On: 시각·쿠버네티스 메타도 남는다', true, 1);
      tx(40, 320, 'log는 Preserve_Key를 켜야 남는다 (기본 Off)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.8) }); }
    if (k === 4) { const ok = (i) => i !== 1;
      ['10.0.0.7 - - "GET /api/cart HTTP/1.1" 200 512', 'upstream timed out (110: Connection timed out)', '10.0.0.9 - - "POST /api/pay HTTP/1.1" 402 87'].forEach((l, i) => { const y = 90 + i * 40, a = fade(u, 0.2 + i * 0.2);
        mono(40, y, l, { 'font-size': 14, opacity: a, fill: ok(i) ? INK : BAD }); if (ok(i)) check(500, y - 5, 8, pop(u, 0.7 + i * 0.2)); else cross(500, y - 5, 8, pop(u, 0.7 + i * 0.2)); });
      card(640, 130, 230, 40, { rx: 20, stroke: WARN, text: 'rewrite_tag → unparsed.*', mono: true, fs: 13.5, color: WARN, s: pop(u, 1.1) });
      grow(520, 128, 520, 270, E(u, 1.3, 1.8), BAD); card(520, 300, 220, 50, { rx: 8, stroke: BAD, text: '/var/log/dlq/', mono: true, fs: 15, color: BAD, s: pop(u, 1.8) });
      tx(660, 300, '나중에 파서를 고쳐 다시 넣는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) }); }
    foot(c); }

  // =========================================================
  // 3. Filter — 10,000/s 를 1,000/s 로
  // =========================================================
  function flow(c, u) { const b = c.beat.filterStats, p = c.prev ? c.prev.filterStats : b; const out = tween(p.outRate, b.outRate, u);
    // 들어오는 폭 → 나가는 폭 (높이 = 양)
    const H = (v) => 150 * v / 10000, y0 = 270;
    el('path', { d: `M60,${y0 - H(10000) / 2} L380,${y0 - H(10000) / 2} L620,${y0 - H(out) / 2} L900,${y0 - H(out) / 2} L900,${y0 + H(out) / 2} L620,${y0 + H(out) / 2} L380,${y0 + H(10000) / 2} L60,${y0 + H(10000) / 2} Z`, fill: ACCBG, stroke: ACC, 'stroke-width': 1.5 });
    mono(70, y0 + 5, '입력 10,000/s', { 'font-size': 15, 'font-weight': 800 });
    mono(890, y0 - H(out) / 2 - 10, '출력 ' + fmt(out) + '/s', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: ACC });
    return { out, y0, H }; }
  function s3(t, c) { const { k, u } = c, st = c.beat.filterStats;
    strip(2); const f = flow(c, u);
    if (k === 0) { card(250, 110, 360, 84, { rx: 10, stroke: GRID, s: pop(u, 0.2) });
      mono(84, 92, 'message: "…"', { 'font-size': 14, opacity: fade(u, 0.3) }); mono(84, 116, 'kubernetes.pod_namespace: "shop"', { 'font-size': 14, fill: INFO, opacity: fade(u, 0.7) }); mono(84, 140, 'kubernetes.pod_labels.app: "cart"', { 'font-size': 14, fill: INFO, opacity: fade(u, 0.9) });
      tx(470, 110, 'kubernetes_logs가 메타를 자동으로 붙인다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.2) }); }
    if (k === 1) { [['namespace', '"shop"'], ['app', '"cart"'], ['env', 'CLUSTER_ENV']].forEach(([a, v], i) => { const x = 140 + i * 250, a1 = pop(u, 0.3 + i * 0.35);
        card(x, 100, 220, 46, { rx: 23, stroke: INFO, fill: INFOBG, s: a1 }); mono(x - 92, 106, a, { 'font-size': 14.5, 'font-weight': 800, fill: INFO, opacity: a1 > 0.5 ? 1 : 0 }); mono(x + 96, 106, v, { 'font-size': 13.5, 'text-anchor': 'end', opacity: a1 > 0.5 ? 1 : 0 }); });
      tx(480, 160, '중첩 필드를 맨 위로 올려 라벨로 쓸 수 있게', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.5) }); }
    if (k === 2) { const a = E(u, 0.6, 1.6);
      mono(60, 96, '"password": ', { 'font-size': 15, 'font-weight': 700 }); mono(180, 96, a < 0.5 ? '"hunter2"' : '"***"', { 'font-size': 15, 'font-weight': 700, fill: a < 0.5 ? BAD : GOOD });
      mono(500, 96, 'Bearer ', { 'font-size': 15, 'font-weight': 700 }); mono(570, 96, a < 0.5 ? 'eyJhbGciOi.abc-123' : '***', { 'font-size': 15, 'font-weight': 700, fill: a < 0.5 ? BAD : GOOD });
      el('rect', { x: 52, y: 110, width: 860 * a, height: 4, rx: 2, fill: GOOD });
      tx(480, 150, '저장되기 전에 가린다. 저장된 뒤에는 늦다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
    if (k === 3 || k === 4) { // DEBUG 6,000 중 600 만
      const kept = tween(k === 3 ? 6000 : 600, 600, u);
      tx(60, 90, 'DEBUG', { 'font-size': 15, 'font-weight': 700, fill: MUT }); el('rect', { x: 140, y: 74, width: 600, height: 22, rx: 4, fill: SOFT });
      el('rect', { x: 140, y: 74, width: 600 * kept / 6000, height: 22, rx: 4, fill: OFF }); mono(750, 91, fmt(kept) + ' / 6,000', { 'font-size': 14, 'font-weight': 700 });
      tx(60, 130, 'INFO 이상', { 'font-size': 15, 'font-weight': 700, fill: INFO }); el('rect', { x: 140, y: 114, width: 400, height: 22, rx: 4, fill: INFO, opacity: 0.8 }); mono(550, 131, '4,000 그대로', { 'font-size': 14, 'font-weight': 700 });
      if (k === 3) tx(480, 168, 'rate = 10 → 1/10 만 남긴다. exclude 조건으로 INFO 이상은 건너뛴다', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      if (k === 4) { card(480, 168, 290, 34, { rx: 17, stroke: GRID, dash: '5 4', text: 'filter drop_health · 조건 대기', fs: 13.5, s: pop(u, 0.3) }); } }
    if (k === 5) { const parts = [['DEBUG 샘플 탈락', 5400, OFF], ['/healthz', 2200, WARN], ['200 응답 INFO', 1400, INFO], ['남김', 1000, ACC]]; let x = 60;
      parts.forEach(([n, v, col], i) => { const w = 840 * v / 10000, a = E(u, 0.2 + i * 0.3, 0.6 + i * 0.3);
        el('rect', { x, y: 80, width: w * a, height: 30, fill: col, opacity: i === 3 ? 1 : 0.55, stroke: PANEL, 'stroke-width': 2 });
        if (a > 0.9) { tx(x + 6, 132, n, { 'font-size': 13.5, 'font-weight': 700, fill: i === 3 ? ACC : MUT }); mono(x + 6, 152, fmt(v), { 'font-size': 13.5, fill: INK }); } x += w; });
      tx(900, 66, '90% 감량', { 'font-size': 17, 'font-weight': 800, fill: ACC, 'text-anchor': 'end', opacity: fade(u, 1.8) }); }
    foot(c); }

  // =========================================================
  // 4. Sink — 한 이벤트, 여러 출구
  // =========================================================
  const SINK = [['Loki', 'labels: namespace · app · level', GOOD], ['Elasticsearch', 'disk buffer 1GB', WARN], ['S3 archive', 'year=/month=/day= · gzip', INFO], ['Kafka', 'topic logs.{namespace}', ACC]];
  function s4(t, c) { const { k, u } = c, bars = c.beat.sinkBars, pn = c.prev ? c.prev.sinkBars.length : 0, down = k === 4;
    strip(3);
    card(130, 230, 170, 80, { rx: 12, stroke: ACC, sw: 2.4, fill: ACCBG, text: 'drop_health\n1,000 /s', fs: 15, color: ACC });
    bars.forEach((s, i) => { const [nm, note, col] = SINK[i], y = 90 + i * 84, a = i < pn ? 1 : pop(u, 0.2), dead = down && i === 1;
      el('line', { x1: 215, y1: 230, x2: 470, y2: y, stroke: GRID, 'stroke-width': 2, opacity: a });
      // sink 마다 버퍼 (작은 통)
      const fill = dead ? E(u, 0.4, 2.4) : 0.15; el('rect', { x: 470, y: y - 22, width: 22, height: 44, rx: 4, fill: PANEL, stroke: dead ? BAD : GRID, 'stroke-width': 1.6, opacity: a });
      el('rect', { x: 470, y: y + 22 - 44 * fill, width: 22, height: 44 * fill, rx: 4, fill: dead ? BAD : col, opacity: 0.6 * a });
      card(640, y, 260, 62, { rx: 10, stroke: dead ? BAD : col, sw: 2, s: a, fill: dead ? BADBG : PANEL });
      if (a > 0.5) { tx(522, y - 4, nm, { 'font-size': 15, 'font-weight': 800, fill: dead ? BAD : col }); mono(522, y + 18, note, { 'font-size': 13.5, fill: MUT }); }
      if (!dead) for (let j = 0; j < 3; j++) dot([[215, 230], [470, y], [510, y]], ((t * 0.5 + j / 3 + i * 0.2) % 1) * (i < pn ? 1 : clamp(u - 0.5)), col, 5);
      if (dead) { cross(770, y - 4, 12, pop(u, 0.2)); for (let j = 0; j < 3; j++) dot([[215, 230], [470, y]], (t * 0.5 + j / 3) % 1, BAD, 5); }
      // 예시 대역폭 막대
      const bw = 140 * s.mb / 18.6; el('rect', { x: 790, y: y + 34, width: 140, height: 8, rx: 4, fill: SOFT, opacity: a }); el('rect', { x: 790, y: y + 34, width: bw * a, height: 8, rx: 4, fill: col, opacity: dead ? 0.3 : 1 });
      mono(930, y + 22, s.mb + ' MB/s', { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT, opacity: a }); });
    tx(930, 66, 'MB/s는 예시 값', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    if (k >= 3) tx(522, 90 + 3 * 84 + 44, '소비자: SIEM · 이상탐지', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: k === 3 ? fade(u, 1.2) : 1 });
    if (down) { tx(130, 320, 'ES가 멈춰도', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); tx(130, 346, '나머지는 흐른다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.1) });
      tx(130, 372, 'ES 몫은 버퍼에 쌓인다', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }
    foot(c, 412); }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'tail INPUT에 DB /var/log/flb.db를 두는 까닭은 무엇인가?',
      o: ['파싱한 결과를 저장해 두려고', '파일을 어디까지 읽었는지 기록해 재시작해도 이어 읽으려고', '로그 본문을 압축하려고'], a: 1,
      why: 'DB는 파일별 읽은 위치(offset)를 남기는 체크포인트다. 수집기가 다시 떠도 같은 줄을 두 번 보내거나 빠뜨리지 않는다.' },
    { q: 'Fluent Bit parser 필터에서 Reserve_Data On이 하는 일은 무엇인가?',
      o: ['파싱한 뒤에도 log 밖의 다른 원래 필드를 남긴다', '파싱에 실패한 줄을 DLQ로 보낸다', '파싱한 원래 log 필드를 남긴다'], a: 0,
      why: '기본값 Off면 파싱한 필드만 남고 시각·쿠버네티스 메타 같은 다른 필드가 지워진다. 원래 log를 남기는 것은 Preserve_Key다.' },
    { q: '이 장의 Vector 설정에서 sample 단계를 지난 뒤 처리량이 4,600/s가 되는 계산은?',
      o: ['10,000 중 90%를 고르게 버려서', 'DEBUG 6,000이 600으로 줄고 INFO 이상 4,000은 그대로라서', 'healthcheck 5,400을 버려서'], a: 1,
      why: 'rate = 10은 DEBUG만 1/10로 남기고 exclude 조건으로 나머지는 건너뛴다. 600 + 4,000 = 4,600이고, 뒤의 filter가 3,600을 더 버려 1,000이 된다.' },
    { q: 'Elasticsearch가 멈췄을 때 Loki·S3·Kafka로 가는 로그가 계속 흐르는 까닭은?',
      o: ['Vector가 ES 몫을 Loki로 돌려 보내서', 'ES가 멈추면 수집기가 입력을 끊어서', 'sink마다 버퍼가 따로 있어 막힌 곳만 쌓이기 때문'], a: 2,
      why: '같은 이벤트가 sink마다 복제되고 각자 버퍼를 가진다. ES 몫은 디스크 버퍼 1GB에 쌓이고 다른 출구는 영향을 받지 않는다.' },
  ];

  const summary = [
    '컨테이너·파일·journald 로그를 노드마다 수집기 하나가 받아 tag로 출처를 표시한다.',
    'JSON은 그대로, nginx 같은 텍스트는 named group 정규식으로 필드를 만든다.',
    'DEBUG 샘플링과 healthcheck 버리기로 10,000/s를 1,000/s로 줄이고 비밀값은 가린다.',
    '같은 이벤트를 Loki·ES·S3·Kafka로 보내고, sink마다 버퍼가 따로라 한 곳 장애가 번지지 않는다.',
  ];
  const review = [
    { q: '수집기를 재배포했더니 같은 로그가 Loki에 두 번씩 들어왔다. 먼저 확인할 것은?',
      o: ['sample rate 값', 'tail INPUT의 DB(offset 기록) 경로가 재시작 뒤에도 남아 있는지', 'Kafka 토픽 이름'], a: 1,
      why: 'offset을 적은 DB가 사라지면 수집기는 파일을 처음부터 다시 읽는다. 호스트 경로에 DB를 두어야 재시작 뒤에도 이어 읽는다.' },
    { q: '로그 저장 비용이 크게 늘었는데 대부분이 /healthz 200 응답과 DEBUG 줄이다. 어느 단계에서 손보나?',
      o: ['Sink에서 S3 압축을 끈다', 'Source에서 journald 입력을 더한다', 'Filter에서 DEBUG 샘플링과 healthcheck 버리기를 건다'], a: 2,
      why: '이 장의 예에서는 Filter 단계가 10,000/s를 1,000/s로 줄인다. 저장소에 닿기 전에 버려야 모든 sink의 비용이 함께 준다.' },
    { q: '감사팀이 로그에서 비밀번호 원문을 발견했다. 파이프라인을 어떻게 바꾸나?',
      o: ['수집 단계 remap에서 password 값과 Bearer 토큰을 *** 로 바꾼 뒤 보낸다', 'Loki 라벨에서 password를 지운다', 'S3 보관 기간을 줄인다'], a: 0,
      why: '저장소에 들어간 원문은 sink마다 따로 지워야 한다. sink로 갈라지기 전 Filter에서 가리면 네 곳 모두 가려진 값만 받는다.' },
  ];

  R.page({ title: '로그 수집 파이프라인', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
