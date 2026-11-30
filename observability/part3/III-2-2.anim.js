/* III-2-2 LogQL — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, spans, axes, line } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  function foot(c, y) { const s = c.beat.legend; if (s) tx(480, y || 408, s, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(c.u, 1.6) }); }
  // 줄 수 막대: 전체 대비 남은 양
  function counter(y, before, after, prevAfter, u, o) { o = o || {}; const v = tween(prevAfter, after, u), w = 560;
    tx(70, y + 17, o.from || '전체', { 'font-size': 14, fill: MUT, 'font-weight': 700 }); mono(260, y + 17, fmt(before) + '줄', { 'font-size': 14.5, 'text-anchor': 'end', fill: MUT });
    el('rect', { x: 280, y, width: w, height: 24, rx: 5, fill: SOFT }); el('rect', { x: 280, y, width: Math.max(3, w * v / before), height: 24, rx: 5, fill: o.col || ACC });
    mono(280 + Math.max(3, w * v / before) + 10, y + 17, fmt(v) + '줄', { 'font-size': 15, 'font-weight': 800, fill: o.col || ACC }); }

  // =========================================================
  // 1. Stream selector — 라벨로 책장을 고른다
  // =========================================================
  const APPS = ['api', 'web', 'worker'], ENVS = ['prod', 'dev'], LVS = ['info', 'error', 'debug'];
  const SELS = [
    ['{app="api"}', (a, e, l) => a === 'api'],
    ['{app=~"api|web", env="prod"}', (a, e, l) => (a === 'api' || a === 'web') && e === 'prod'],
    ['{app="api", level!="debug"}', (a, e, l) => a === 'api' && l !== 'debug'],
    ['{app="api"}', (a, e, l) => a === 'api'],
    ['{ }  매처 없음', () => true],
  ];
  function shelf(k, u, pick, prevPick) {
    APPS.forEach((a, ai) => ENVS.forEach((e, ei) => { const col = ai * 2 + ei, x = 70 + col * 140;
      tx(x + 62, 108, a + ' · ' + e, { 'font-size': 13.5, fill: MUT, 'font-weight': 700, 'text-anchor': 'middle' });
      LVS.forEach((l, li) => { const y = 120 + li * 50, on = pick(a, e, l), was = prevPick ? prevPick(a, e, l) : false, f = on === was ? 1 : E(u, 0.4 + col * 0.08, 0.9 + col * 0.08);
        const hot = on ? lerp(0, 1, was ? 1 : f) : lerp(1, 0, was ? f : 1), all = k === 4;
        el('rect', { x, y, width: 124, height: 40, rx: 6, fill: all ? BADBG : hot > 0.5 ? ACCBG : PANEL, stroke: all ? BAD : hot > 0.5 ? ACC : GRID, 'stroke-width': hot > 0.5 || all ? 2.2 : 1.4 });
        mono(x + 62, y + 25, 'level=' + l, { 'font-size': 13.5, 'text-anchor': 'middle', fill: all ? BAD : hot > 0.5 ? ACC : OFF, 'font-weight': hot > 0.5 ? 700 : 400 }); }); })); }
  function s1(t, c) { const { k, u } = c, f = c.beat.funnel, pf = c.prev ? c.prev.funnel : null;
    const [q, pick] = SELS[k], prevPick = k > 0 ? SELS[k - 1][1] : null;
    mono(70, 62, q, { 'font-size': 18, 'font-weight': 800, fill: k === 4 ? BAD : ACC, opacity: fade(u, 0.1) });
    tx(890, 62, k === 3 ? '같은 라벨셋 = stream 하나' : k === 4 ? '모든 chunk를 훑는다' : 'stream 고르기', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end', fill: k === 4 ? BAD : INK, opacity: fade(u, 0.6) });
    if (k !== 3) shelf(k, u, pick, prevPick);
    if (k === 3) { [['{app="api", level="info",  instance="api-1"}', '2026-05-06T10:23:01  INFO  GET /users 200 12ms'], ['{app="api", level="error", instance="api-2"}', '2026-05-06T10:23:05  ERROR db_conn_fail user_id=88']].forEach(([h, ln], i) => {
        const y = 110 + i * 100, a = E(u, 0.3 + i * 0.5, 0.8 + i * 0.5); el('rect', { x: 70, y, width: 820, height: 80, rx: 8, fill: PANEL, stroke: ACC, 'stroke-width': 2, opacity: a });
        mono(86, y + 28, h, { 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: a }); mono(100, y + 58, ln, { 'font-size': 14, opacity: a }); }); }
    if (k === 0 || k === 3 || k === 4) counter(300, f.before.count, k === 4 ? f.before.count : f.after.count, k === 0 ? f.before.count : k === 4 ? f.after.count : f.after.count, u, { col: k === 4 ? BAD : ACC });
    if (k === 1 || k === 2) tx(480, 318, k === 1 ? '=~ 는 api와 web을 함께 받고, env="prod"가 dev를 뺀다' : '!= 는 debug stream을 통째로 읽지 않는다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
    if (k === 4) tx(480, 364, 'user_id를 라벨로 두면 칸이 사용자 수만큼 늘어난다', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
    foot(c); }

  // =========================================================
  // 2. Line filter — 고른 stream 안에서 본문 거르기
  // =========================================================
  const QS = ['{app="api"} |= "error"', '{app="api"} |= "timeout"   != "healthz"', '{app="api"} |~ "user_id=[0-9]+"', '{app="api", level="error"} |= "timeout" != "retry" |~ "route=/[a-z]+"', '{app="api"} | logfmt | status="500" | latency > 1s', '{app="api"} |= "error"'];
  function s2(t, c) { const { k, u } = c, g = c.beat.grep, pg = c.prev ? c.prev.grep : null;
    mono(40, 56, QS[k], { 'font-size': k === 3 ? 14.5 : 16, 'font-weight': 800, fill: ACC });
    const scan = E(u, 0.2, 1.4);
    g.lines.forEach((ln, i) => { const y = 82 + i * 30, done = scan * 8 > i + 0.5, was = pg ? pg.lines[i].match : true, m = done ? ln.match : was;
      if (m) el('rect', { x: 34, y: y - 2, width: 690, height: 26, rx: 5, fill: ACCBG });
      const body = ln.ts + ' level=' + ln.level.toLowerCase() + ' ' + ln.msg;
      mono(44, y + 16, body, { 'font-size': 14, fill: m ? INK : OFF, 'font-weight': m ? 700 : 400, 'text-decoration': m ? null : 'line-through' }); });
    if (scan < 1) el('rect', { x: 30, y: 80 + scan * 240, width: 698, height: 3, fill: WARN });
    tx(744, 96, '예시 8줄', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
    if (k === 0) { tx(744, 130, 'level=error가 든', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.5) }); tx(744, 154, '세 줄만 남는다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.6) });
      tx(744, 196, '대소문자를 가린다', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.9) }); mono(744, 220, '|~ "(?i)error"', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.0) }); }
    if (k === 1) { tx(744, 130, '|= 포함', { 'font-size': 14.5, 'font-weight': 700, fill: ACC }); tx(744, 156, '!= 제외', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.8) }); }
    if (k === 2) { tx(744, 130, '|~ 정규식 포함', { 'font-size': 14.5, 'font-weight': 700, fill: ACC }); tx(744, 156, '!~ 정규식 제외', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.8) }); }
    if (k === 3) { ['timeout 포함', 'retry 없음', 'route=/… 맞음'].forEach((s, i) => { check(752, 126 + i * 28, 7, pop(u, 1.4 + i * 0.25)); tx(768, 131 + i * 28, s, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4 + i * 0.25) }); });
      tx(744, 230, '세 조건을 모두', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.0) }); tx(744, 252, '통과한 줄 하나', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.0) }); }
    if (k === 4) { [['status', '"500"'], ['latency', '1.8s > 1s']].forEach(([a, b], i) => { const s = pop(u, 1.3 + i * 0.3); card(840, 166 + i * 50, 190, 36, { rx: 18, stroke: ACC, fill: ACCBG, s });
        mono(758, 171 + i * 50, a, { 'font-size': 13.5, fill: MUT, opacity: s > 0.5 ? 1 : 0 }); mono(922, 171 + i * 50, b, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', fill: ACC, opacity: s > 0.5 ? 1 : 0 }); });
      tx(744, 128, 'logfmt가 본문을 필드로', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: fade(u, 1.0) }); }
    if (k === 5) { tx(744, 130, '인덱스 없이', { 'font-size': 14.5, 'font-weight': 700 }); tx(744, 156, '한 줄씩 훑는다', { 'font-size': 14.5, 'font-weight': 700 }); tx(744, 196, '좁힌 stream 위라서', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.2) }); tx(744, 218, '빠를 뿐이다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.2) }); }
    counter(336, g.input, g.output, pg ? pg.output : g.input, u, { from: '{app="api"}' });
    tx(480, 386, '50,000 → 통과 줄 수는 규모 예시', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }

  // =========================================================
  // 3. Metric query — 줄을 시계열로
  // =========================================================
  const MQ = ['rate({app="api"} |= "error" [5m])', 'count_over_time({app="api"} |= "error" [5m])', 'bytes_rate({app="api"}[5m])', 'sum_over_time({app="api"} | logfmt | unwrap latency [5m])', 'quantile_over_time(0.99, … | unwrap latency [5m])', 'rate({app="api"} |= "error" [5m])'];
  function nice(v) { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
  function s3(t, c) { const { k, u } = c, ts = c.beat.timeseries, pts = ts.points, top = nice(ts.peak);
    mono(60, 40, MQ[k], { 'font-size': k === 3 ? 14.5 : 16, 'font-weight': 800, fill: ACC });
    const ax = axes(90, 80, 600, 240, { x: [0, 19], y: [0, top], yt: [0, top / 2, top], grid: true, xl: '시간 (분) →', yl: ts.unit });
    // 5분 창이 미끄러지며 한 점씩 만든다
    const drawn = k === 5 ? 1 : E(u, 0.3, 2.2), i = Math.min(19, Math.floor(drawn * 19));
    if (k !== 5) { el('rect', { x: ax.X(Math.max(0, i - 5)), y: 80, width: ax.X(i) - ax.X(Math.max(0, i - 5)), height: 240, fill: ACC, opacity: 0.08 });
      mono(ax.X(i), 98, '[5m]', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'end', opacity: drawn < 1 ? 1 : 0 }); }
    line(ax, pts.map((v, j) => [j, v]), drawn, ACC);
    const pk = pts.indexOf(ts.peak);
    if (drawn * 19 >= pk) { el('circle', { cx: ax.X(pk), cy: ax.Y(ts.peak), r: 6, fill: ACC }); mono(ax.X(pk) + 10, ax.Y(ts.peak) - 6, '피크 ' + ts.peak.toLocaleString('en-US'), { 'font-size': 14, 'font-weight': 800 }); }
    const note = [['초당 error 줄 수', '5분 평균'], ['5분 안의 줄 수', 'rate × 300초'], ['초당 바이트', '수집량·비용 가늠'], ['latency 합 (ms)', 'unwrap이 숫자를 꺼낸다'], ['p99 latency (ms)', '꼬리 지연'], ['range → instant', '창 하나 → 값 하나']][k];
    tx(730, 120, note[0], { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.5) }); tx(730, 146, note[1], { 'font-size': 14, fill: MUT, opacity: fade(u, 0.7) });
    if (k === 1) { mono(730, 200, '6.2 × 300 = 1,860', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.6) }); tx(730, 224, '피크끼리 맞는다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.8) }); }
    if (k === 3) { mono(730, 200, 'latency=12ms', { 'font-size': 14.5, opacity: fade(u, 1.0) }); grow(790, 210, 790, 236, E(u, 1.2, 1.5), ACC); mono(730, 258, '→ 12', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.5) }); }
    if (k === 5) { const x = ax.X(19); el('rect', { x: ax.X(14), y: 80, width: x - ax.X(14), height: 240, fill: ACC, opacity: lerp(0.05, 0.16, E(u, 0.3, 1.0)) });
      el('circle', { cx: x, cy: ax.Y(pts[19]), r: 4 + 4 * pop(u, 1.0), fill: ACC }); mono(730, 200, '마지막 5분 → ' + pts[19], { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.7) }); tx(730, 224, 'PromQL과 같은 모델', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.9) }); }
    tx(480, 400, '그래프 값은 예시 데이터', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }

  // =========================================================
  // 4. Aggregation — 같은 에러 줄을 다르게 묶는다
  // =========================================================
  function s4(t, c) { const { k, u } = c, gr = c.beat.grouped, pgr = c.prev ? c.prev.grouped : null;
    if (k <= 2) { const st = gr.status, cols = [BAD, WARN, INFO];
      tx(60, 50, 'sum by (status)', { 'font-size': 16, 'font-weight': 800, class: 'mono', fill: ACC });
      st.forEach((s, i) => { const x = 90 + i * 130, h = 200 * s.v / 2, a = k === 0 ? E(u, 0.8 + i * 0.2, 1.6 + i * 0.2) : 1;
        el('rect', { x, y: 300 - h * a, width: 90, height: h * a, rx: 4, fill: cols[i], opacity: 0.8 });
        mono(x + 45, 322, s.status, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
        if (k >= 1 || a > 0.9) mono(x + 45, 290 - h, s.v.toFixed(1), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: cols[i] }); });
      if (k === 0) for (let j = 0; j < 10; j++) dot([[230, 70], [130 + (j % 3) * 130, 260]], seg(u, 0.1 + j * 0.08, 0.8 + j * 0.08), cols[j % 3], 5);
      if (k >= 1) { mono(225, 366, '합 2.4 /s', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: k === 1 ? fade(u, 1.0) : 1 }); }
      if (k === 2) { tx(500, 50, 'topk(5, sum by (path))', { 'font-size': 16, 'font-weight': 800, class: 'mono', fill: ACC });
        gr.topk.forEach((p, i) => { const y = 90 + i * 44, isNew = !pgr || i >= pgr.topk.length, a = isNew ? E(u, 0.3 + i * 0.3, 0.9 + i * 0.3) : 1;
          mono(500, y + 16, p.path, { 'font-size': 14.5, 'font-weight': 700, opacity: a }); el('rect', { x: 680, y, width: 220 * p.value / 0.9 * a, height: 22, rx: 4, fill: ACC });
          mono(680 + 220 * p.value / 0.9 * a + 8, y + 16, p.value.toFixed(1), { 'font-size': 14.5, 'font-weight': 800, opacity: a }); });
        tx(500, 300, '같은 줄을 path로 다시 묶었다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.6) });
        tx(500, 326, '여기 나온 세 path 합 1.9, 다섯 개면 2.4', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.8) }); } }
    if (k === 3) { tx(60, 60, '5xx 비율 = 5xx rate ÷ 전체 rate', { 'font-size': 16, 'font-weight': 800 });
      const X = (v) => 100 + 700 * v / 0.02; el('line', { x1: 100, y1: 200, x2: 800, y2: 200, stroke: GRID, 'stroke-width': 18, 'stroke-linecap': 'round' });
      const v = 0.014 * E(u, 0.3, 1.4); el('line', { x1: 100, y1: 200, x2: X(v), y2: 200, stroke: BAD, 'stroke-width': 18, 'stroke-linecap': 'round' });
      el('line', { x1: X(0.01), y1: 170, x2: X(0.01), y2: 232, stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }); tx(X(0.01), 160, 'SLO 1%', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle' });
      mono(X(v), 250, (v).toFixed(3), { 'font-size': 18, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' });
      ['0', '1%', '2%'].forEach((s, i) => mono(X(i * 0.01), 286, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      card(480, 340, 300, 44, { rx: 22, stroke: BAD, fill: BADBG, text: '1.4% > 1% → 알림 발화', fs: 15, color: BAD, s: pop(u, 1.7) }); }
    if (k === 4) { const st = [['라벨로 좁히기', '{app="api"}'], ['본문 거르기', '|= "error"'], ['숫자로 바꾸기', 'rate([5m])'], ['묶기', 'sum by (status)']];
      st.forEach(([a, b], i) => { const x = 130 + i * 233, s = pop(u, 0.2 + i * 0.35);
        card(x, 170, 200, 90, { rx: 12, stroke: ACC, sw: 2, s }); tx(x, 160, a, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: s > 0.5 ? 1 : 0 });
        mono(x, 190, b, { 'font-size': 13.5, fill: ACC, 'text-anchor': 'middle', opacity: s > 0.5 ? 1 : 0 }); if (i < 3) grow(x + 102, 170, x + 130, 170, E(u, 0.4 + i * 0.35, 0.6 + i * 0.35), ACC); });
      tx(480, 290, '책장 좁히기 → 본문 읽기 → 카운터 → 통계', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.8) }); }
    tx(480, 404, '값은 이 장의 예시 집계 (status 별 합과 path 별 합이 같다)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'Loki에서 {app="api"} 같은 stream selector가 빠른 까닭은 무엇인가?',
      o: ['본문 낱말이 모두 색인돼 있어서', '라벨만 색인돼 있어 맞는 stream의 chunk만 고르기 때문', '결과를 미리 캐시해 둬서'], a: 1,
      why: 'Loki는 라벨 조합(stream)만 색인한다. selector가 1,000,000줄 중 50,000줄이 든 stream만 골라 읽을 범위를 줄인다.' },
    { q: '예시 8줄에 {app="api", level="error"} |= "timeout" != "retry" |~ "user_id=[0-9]+"를 걸면 몇 줄이 남는가?',
      o: ['0줄', '1줄', '3줄'], a: 0,
      why: 'timeout이 든 줄은 route=/cart 줄 하나인데 거기엔 user_id가 없다. 파이프는 AND로 쌓이므로 한 줄도 남지 않는다.' },
    { q: 'rate({app="api"} |= "error" [5m])가 4.13일 때, 같은 줄의 count_over_time(…[5m])은 얼마인가?',
      o: ['4.13', '약 1,240', '약 248'], a: 1,
      why: 'rate는 5분 동안의 줄 수를 300초로 나눈 값이다. 4.13 × 300 ≈ 1,240이다.' },
    { q: 'sum by (status) 합이 2.4/s인 같은 에러 줄을 sum by (path)로 묶으면 path 들의 합은 얼마여야 하나?',
      o: ['2.4/s보다 클 수 있다', 'path 수에 따라 달라진다', '2.4/s와 같다'], a: 2,
      why: '같은 줄을 다른 라벨로 묶었을 뿐이다. 그래서 topk 값은 0.9, 0.6, 0.4, 0.3, 0.2로 합이 2.4가 되어야 한다.' },
  ];

  const summary = [
    '라벨 매처로 stream을 먼저 고른다. 이 장의 예에서 1,000,000줄이 50,000줄로 준다.',
    '|=, !=, |~, !~ 는 고른 stream 안을 한 줄씩 훑고, 여러 개를 이으면 AND다.',
    'rate는 5분 안의 줄 수를 300초로 나눈 값이라 4.13은 약 1,240줄이다.',
    'sum by로 묶고 topk로 상위를 고르며, 5xx 비율 1.4%는 SLO 1%를 넘는다.',
  ];
  const review = [
    { q: '{env="prod"} |= "timeout" 쿼리가 몇 분째 돈다. 가장 먼저 바꿀 것은?',
      o: ['|= 를 |~ 로 바꾼다', 'app이나 level 라벨을 더 걸어 훑을 stream을 줄인다', '[5m]을 [1h]로 늘린다'], a: 1,
      why: 'line filter는 고른 stream을 전부 훑는다. env 하나로는 거의 모든 stream이 걸리므로 라벨을 더 걸어야 빨라진다.' },
    { q: '에러 로그 대시보드에 |= "error"를 걸었는데 "ERROR"로 찍히는 서비스의 줄이 하나도 안 잡힌다. 왜인가?',
      o: ['line filter는 대소문자를 가린다', 'logfmt 파서를 빼먹었다', 'rate 창이 너무 짧다'], a: 0,
      why: '|= 는 글자를 그대로 비교한다. |~ "(?i)error"처럼 정규식에 (?i)를 붙이거나 level 라벨로 고른다.' },
    { q: '에러 많은 엔드포인트 Top 5 패널 값을 더했더니 status 별 패널 합보다 컸다. 무엇을 의심하나?',
      o: ['Grafana 색 설정', 'topk의 k 값이 5라서', '두 쿼리의 줄 거르기 조건이 서로 다르다'], a: 2,
      why: '같은 줄을 다른 라벨로 묶으면 합은 같아야 한다. 한쪽만 level="error"를 걸었거나 시간 창이 다르면 합이 어긋난다.' },
  ];

  R.page({ title: 'LogQL로 좁히고 세기', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
