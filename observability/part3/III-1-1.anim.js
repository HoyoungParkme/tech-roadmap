/* III-1-1 구조화 로그 (JSON) — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, dot, zone, cross, check, spans, terminal, kvTable } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO, INFOBG, WARNBG, BADBG } = C;

  // ---------- 공통 ----------
  const LV = { debug: OFF, info: INFO, warning: WARN, error: BAD };
  const LVN = { debug: 10, info: 20, warning: 30, error: 40 };
  // 그림 아래 한 줄 메모 (페이지 데이터의 legend)
  function foot(c, y) { const s = c.beat.legend; if (s) tx(480, y || 408, s, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(c.u, 1.6) }); }
  // 레벨 알약
  function lvPill(x, y, lv, s, op) { const col = LV[lv] || INK; return card(x, y, 78, 22, { rx: 11, stroke: col, sw: 1.6, fill: PANEL, text: lv, fs: 13.5, fw: 700, color: col === OFF ? MUT : col, mono: true, s, op }); }
  // 파일 창
  function filePane(x, y, w, h, name) { el('rect', { x, y, width: w, height: h, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.6 });
    el('line', { x1: x, y1: y + 28, x2: x + w, y2: y + 28, stroke: GRID, 'stroke-width': 1.2 }); mono(x + 14, y + 19, name, { 'font-size': 13.5, fill: MUT, 'font-weight': 700 }); }

  // =========================================================
  // 1. Plain — 문장 한 줄에 값이 묻힌다
  // =========================================================
  function plainLine(x, y, s, a, o) { o = o || {}; const lv = s.split(':')[0], rest = s.slice(lv.length);
    if (o.hot) el('rect', { x: x - 6, y: y - 16, width: o.w || 520, height: 24, rx: 5, fill: o.hot, opacity: a });
    spans(x, y, [[lv, { fill: LV[lv.toLowerCase()] === OFF ? MUT : LV[lv.toLowerCase()], 'font-weight': 700 }], [rest, { fill: INK }]], { 'font-size': 14.5, opacity: a }); }
  function s1(t, c) { const { k, u } = c, rows = c.beat.rows.map((r) => r.raw), prevN = c.prev ? c.prev.rows.length : 0;
    const big = k >= 3, fy = 20, fh = big ? 212 : 300, fw = big ? 912 : 540;
    filePane(24, fy, fw, fh, 'app.log');
    if (!rows.length) tx(24 + fw / 2, fy + 150, '아직 한 줄도 없다', { 'text-anchor': 'middle', 'font-size': 14, fill: OFF });
    rows.forEach((s, i) => { const a = i < prevN ? 1 : E(u, 0.2 + (i - prevN) * 0.3, 0.7 + (i - prevN) * 0.3); if (a <= 0) return;
      const shown = i < prevN ? s : s.slice(0, Math.round(s.length * a));
      const hot = k === 3 && (i === 0 || i === 3) && u > 0.9 + i * 0.12 ? ACCBG : null;
      plainLine(44, fy + 56 + i * 30, shown, 1, { hot, w: fw - 30 }); });
    if (k === 0) { const x0 = 600;
      tx(x0, 56, 'logging의 format', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      mono(x0, 88, '"%(levelname)s: %(message)s"', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.2) });
      card(x0 + 52, 150, 104, 40, { rx: 8, stroke: INFO, text: 'ERROR', mono: true, fs: 15, color: INFO, s: pop(u, 0.6) });
      mono(x0 + 112, 156, ':', { 'font-size': 18, 'font-weight': 800, opacity: fade(u, 0.8) });
      card(x0 + 230, 150, 210, 40, { rx: 8, stroke: INK, dash: '5 4', text: '문장 한 덩어리', fs: 14.5, s: pop(u, 0.9) });
      tx(x0, 212, '자리는 두 개뿐이다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.3) });
      tx(x0, 238, 'user_id 같은 칸은 어디에도 없다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) }); cross(x0 + 250, 233, 8, pop(u, 1.7)); }
    if (k === 1) { const x0 = 600, a = fade(u, 1.0);
      tx(x0, 56, '기계가 받는 것', { 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: a });
      const s = 'failed to fetch user 123 — timeout 5s'; [...s].forEach((ch, i) => { const x = x0 + (i % 19) * 17, y = 86 + Math.floor(i / 19) * 34, val = (i >= 21 && i <= 23) || i === 35 || i === 36;
        el('rect', { x, y, width: 15, height: 26, rx: 3, fill: val ? WARNBG : SOFT, stroke: val ? WARN : 'none', opacity: E(u, 0.9 + i * 0.02, 1.2 + i * 0.02) });
        mono(x + 7.5, y + 18, ch, { 'font-size': 14, 'text-anchor': 'middle', opacity: E(u, 0.9 + i * 0.02, 1.2 + i * 0.02) }); });
      tx(x0, 196, '글자 37개가 한 줄로 이어질 뿐', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.8) });
      tx(x0, 222, '어디까지가 user_id 인지 표시가 없다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }
    if (k === 2) { const x0 = 600, pats = [['user 123 — timeout 5s', '문장 속 단어'], ['in 1.2s', '전치사 뒤 숫자'], ['key=session:abc', 'key=value']];
      tx(x0, 56, '값이 들어간 모양', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      pats.forEach(([a, b], i) => { const y = 94 + i * 64, s = pop(u, 0.4 + i * 0.35);
        card(x0 + 150, y, 300, 30, { rx: 6, stroke: [BAD, INFO, WARN][i], text: a, mono: true, fs: 14, s });
        tx(x0 + 4, y + 33, b, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.6 + i * 0.35) }); });
      tx(x0, 300, '줄마다 규칙이 달라 파서 하나로 못 읽는다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.7) }); }
    if (k === 3) { const L = [['$ grep "failed to fetch" app.log | wc -l', null], ['2', 'var(--term)'], ['$ grep -oP "user \\d+" app.log | sort | uniq -c', null], ['      1 user 123', 'var(--term)'], ['      1 user 456', 'var(--term)']];
      terminal(24, 248, 912, 150, L, lerp(0.4, 5, E(u, 0.2, 2.2)), { title: 'bash', lh: 21 });
      el('rect', { x: 30, y: lerp(fy + 36, fy + 196, E(u, 0.2, 1.6)), width: fw - 12, height: 3, fill: ACC, opacity: u < 1.7 ? 0.7 : 0 }); }
    if (k === 4) { const qs = [['에러가 몇 번?', 'grep -c "^ERROR"'], ['누가 실패했나?', 'grep -oP "user \\d+"'], ['느린 요청은?', "awk '/finished in/ {…}'"]];
      qs.forEach(([a, b], i) => { const cx = 170 + i * 310, s = pop(u, 0.2 + i * 0.4);
        card(cx, 296, 284, 74, { rx: 10, stroke: WARN, sw: 2, s });
        tx(cx - 128, 286, a, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.4) });
        mono(cx - 128, 314, b, { 'font-size': 13.5, fill: WARN, opacity: fade(u, 0.4 + i * 0.4) }); });
      tx(480, 362, '질문이 바뀔 때마다 정규식을 새로 짠다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) }); }
    foot(c, 410); }

  // =========================================================
  // 2. JSON — 이름 붙은 칸으로
  // =========================================================
  function jsonText(r) { const { level, msg, ...rest } = r; return JSON.stringify({ level, msg, logger: 'app', ...rest }).replace(/":/g, '": ').replace(/,"/g, ', "'); }
  function fieldsOf(r) { return Object.entries(r).filter(([k]) => k !== 'level' && k !== 'msg').map(([k, v]) => k + '=' + v).join('  '); }
  function table(x, y, rows, o) { o = o || {}; const rh = 30, w = o.w || 900;
    el('rect', { x, y, width: w, height: 30 + rows.length * rh + 6, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    [['level', 14], ['msg', 112], ['나머지 필드', 330]].forEach(([h, dx]) => tx(x + dx, y + 20, h, { 'font-size': 13.5, fill: MUT, 'font-weight': 700 }));
    rows.forEach((r, i) => { const yy = y + 30 + i * rh, a = o.a ? o.a(i) : 1; if (a <= 0) return;
      if (o.hot && o.hot(i)) el('rect', { x: x + 4, y: yy + 2, width: w - 8, height: rh - 4, rx: 5, fill: ACCBG, opacity: a });
      lvPill(x + 50, yy + rh / 2, r.level, 1, a);
      mono(x + 112, yy + 20, r.msg, { 'font-size': 14, 'font-weight': 700, opacity: a });
      mono(x + 330, yy + 20, fieldsOf(r), { 'font-size': 13.5, fill: INK, opacity: a }); }); }
  function s2(t, c) { const { k, u } = c, rows = c.beat.rows;
    if (k <= 1) { // LogRecord → payload
      card(150, 110, 240, 150, { rx: 10, stroke: GRID, sw: 1.6 }); tx(42, 54, 'LogRecord', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      [['levelname', '"ERROR"'], ['msg', '"fetch_user_failed"'], ['name', '"app"'], ['lineno · thread …', '17개']].forEach(([a, b], i) => {
        mono(46, 88 + i * 28, a, { 'font-size': 13.5, fill: i === 3 ? OFF : MUT }); mono(254, 88 + i * 28, b, { 'font-size': 13.5, 'text-anchor': 'end', fill: i === 3 ? OFF : INK }); });
      const pr = [['"level"', '"error"'], ['"msg"', '"fetch_user_failed"'], ['"logger"', '"app"']];
      if (k === 1) pr.push(['"user_id"', '123', 1], ['"timeout_s"', '5', 1]);
      kvTable(560, 40, 360, pr.map(([a, b, n], i) => [a, b, { hot: !!n, op: k === 0 ? E(u, 0.5 + i * 0.3, 0.9 + i * 0.3) : n ? E(u, 1.1 + (i - 3) * 0.3, 1.5 + (i - 3) * 0.3) : 1 }]), { title: 'payload (dict)', kw: 120 });
      grow(272, 110, 548, 110, k === 0 ? E(u, 0.2, 0.6) : 1, ACC);
      if (k === 1) { R.fly(200, 248, 640, 200, seg(u, 0.3, 1.3), 'extra={"user_id": 123, "timeout_s": 5}', { mono: true });
        tx(42, 212, 'STD_ATTRS로 걸러 뺀다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.6) }); cross(288, 172, 8, pop(u, 1.6));
        card(740, 268, 300, 34, { rx: 17, stroke: BAD, text: '안 거르면 키 22개 (실행 결과)', fs: 13.5, color: BAD, s: pop(u, 2.0) }); } }
    if (k === 2) { const l1 = jsonText(rows[0]), l2 = jsonText(rows[1]);
      tx(40, 60, 'json.dumps(payload) — 한 줄 = 한 이벤트', { 'font-size': 14.5, 'font-weight': 700 });
      [l1, l2].forEach((s, i) => { const a = E(u, 0.3 + i * 0.6, 1.1 + i * 0.6), y = 110 + i * 56; if (a <= 0) return;
        el('rect', { x: 30, y: y - 22, width: 900, height: 34, rx: 6, fill: SOFT });
        mono(42, y, s.slice(0, Math.round(s.length * a)), { 'font-size': 13.5 });
        if (a >= 1) mono(918, y, '⏎', { 'font-size': 15, 'text-anchor': 'end', fill: ACC, 'font-weight': 800 }); });
      tx(40, 250, '줄바꿈이 이벤트 경계다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.7) });
      tx(40, 276, '수집기는 한 줄씩 읽어 바로 JSON으로 푼다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.9) }); }
    if (k === 3) { // stdout → 컨테이너 로그 파일 → 수집기
      card(110, 130, 150, 64, { rx: 10, stroke: INK, text: 'app\n(파이썬 프로세스)', fs: 14 });
      card(470, 130, 230, 64, { rx: 10, stroke: GRID, text: '/var/log/containers/\n*.log', fs: 14, mono: true, s: pop(u, 0.3) });
      card(820, 130, 170, 64, { rx: 10, stroke: ACC, fill: ACCBG, text: '로그 수집기', fs: 15, color: ACC, s: pop(u, 0.6) });
      mono(250, 112, 'stdout', { 'font-size': 13.5, fill: MUT }); grow(186, 130, 352, 130, E(u, 0.2, 0.6), MUT); grow(588, 130, 732, 130, E(u, 0.5, 0.9), ACC);
      for (let i = 0; i < 4; i++) dot([[186, 130], [352, 130], [588, 130], [732, 130]], seg(u, 0.4 + i * 0.35, 1.4 + i * 0.35), ACC, 6);
      rows.forEach((r, i) => { const a = E(u, 1.4 + i * 0.3, 1.7 + i * 0.3); if (a <= 0) return; lvPill(700, 232 + i * 32, r.level, 1, a); mono(750, 237 + i * 32, r.msg, { 'font-size': 14, opacity: a }); });
      tx(40, 250, '파일 경로·로테이션은', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.2) });
      tx(40, 276, '앱이 신경 쓰지 않는다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.2) }); }
    if (k >= 4) { table(30, 30, rows, { hot: (i) => k === 5 && rows[i].msg === 'fetch_user_failed' && u > 1.0, a: (i) => (k === 4 ? E(u, 0.2 + i * 0.2, 0.6 + i * 0.2) : 1) });
      if (k === 4) tx(480, 290, '이제 로그는 표다. 칸 이름으로 고른다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      if (k === 5) terminal(30, 266, 900, 120, [["$ jq 'select(.msg==\"fetch_user_failed\") | .user_id' app.log", null], ['123', 'var(--term)'], ['456', 'var(--term)']], lerp(0.5, 3, E(u, 0.3, 1.6)), { title: 'bash' }); }
    foot(c); }

  // =========================================================
  // 3. Context — 한 요청의 로그에 같은 꼬리표
  // =========================================================
  const CTX = ['trace_id', 'request_id', 'user_id'];
  function ctxTable(x, y, rows, k, u, o) { o = o || {}; const rh = 30, cols = [['level', 14], ['msg', 104], ['trace_id', 300], ['request_id', 410], ['user_id', 530], ['기타', 620]];
    el('rect', { x, y, width: 900, height: 30 + rows.length * rh + 6, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    cols.forEach(([h, dx]) => tx(x + dx, y + 20, h, { 'font-size': 13.5, fill: CTX.includes(h) ? ACC : MUT, 'font-weight': 700 }));
    rows.forEach((r, i) => { const yy = y + 30 + i * rh, a = o.a ? o.a(i) : 1; if (a <= 0) return;
      if (o.hot && o.hot(i)) el('rect', { x: x + 4, y: yy + 2, width: 892, height: rh - 4, rx: 5, fill: ACCBG, opacity: a });
      lvPill(x + 50, yy + rh / 2, r.level, 1, a); mono(x + 104, yy + 20, r.msg, { 'font-size': 14, 'font-weight': 700, opacity: a });
      CTX.forEach((f, j) => { const v = r[f], none = v == null; mono(x + cols[j + 2][1], yy + 20, none ? (o.none || '—') : String(v), { 'font-size': 14, fill: none ? OFF : ACC, 'font-weight': none ? 400 : 700, opacity: a }); });
      mono(x + 620, yy + 20, Object.entries(r).filter(([f]) => !['level', 'msg', ...CTX].includes(f)).map(([f, v]) => f + '=' + v).join(' '), { 'font-size': 13.5, opacity: a }); }); }
  function slots(x, y, vals, u, o) { o = o || {};
    CTX.forEach((f, i) => { const cx = x + i * 190, v = vals ? vals[i] : null, s = o.pop ? pop(u, o.pop + i * 0.25) : 1;
      card(cx, y, 172, 50, { rx: 8, stroke: v ? ACC : GRID, fill: v ? ACCBG : PANEL, sw: 1.8, s });
      mono(cx, y - 6, f + '_var', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: s > 0.3 ? 1 : 0 });
      mono(cx, y + 15, v ? String(v) : 'None', { 'font-size': 14.5, 'text-anchor': 'middle', 'font-weight': 700, fill: v ? ACC : OFF, opacity: o.valA != null ? o.valA : s > 0.3 ? 1 : 0 }); }); }
  function s3(t, c) { const { k, u } = c, rows = c.beat.rows, ty = 410 - 30 - rows.length * 30 - 30;
    const newRows = (i) => { const pn = c.prev && k !== 3 ? c.prev.rows.length : 0; return i < pn ? 1 : E(u, 0.3 + (i - pn) * 0.25, 0.7 + (i - pn) * 0.25); };
    if (k === 0) { slots(290, 70, null, u, { pop: 0.2 }); tx(36, 76, 'ContextVar 3개', { 'font-size': 14.5, 'font-weight': 700 });
      tx(480, 140, '동시에 들어온 요청의 로그가 섞여도 짝을 알 수 없다', { 'text-anchor': 'middle', 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.4) }); }
    if (k === 1) { tx(36, 50, 'LogRecord가 지나갈 때마다', { 'font-size': 14.5, 'font-weight': 700 });
      card(480, 100, 190, 64, { rx: 10, stroke: ACC, sw: 2.4, text: 'ContextFilter', fs: 15, color: ACC, s: pop(u, 0.2) });
      const x = lerp(140, 820, E(u, 0.5, 2.2)), past = x > 560; card(x, 100, 110, 30, { rx: 6, stroke: past ? ACC : INK, sw: past ? 2.4 : 2, text: past ? 'record +3' : 'record', fs: 13.5, mono: true, color: past ? ACC : INK });
      tx(640, 160, '통과한 record에 3필드가 붙는다', { 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.5) });
      mono(320, 160, '값은 아직 None', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.8) }); }
    if (k === 2) { const calls = ['log.info(…)', 'log.warning(…)', 'log.error(…)'];
      calls.forEach((s, i) => { const y = 42 + i * 40; card(110, y, 160, 30, { rx: 6, stroke: GRID, text: s, mono: true, fs: 13.5, s: pop(u, 0.2 + i * 0.2) }); grow(192, y, 400, 82, E(u, 0.5 + i * 0.2, 1.0 + i * 0.2), MUT); });
      card(480, 82, 150, 56, { rx: 10, stroke: INK, sw: 2.2, text: 'logger "app"', fs: 14.5, mono: true });
      card(480, 132, 150, 26, { rx: 13, stroke: ACC, fill: ACCBG, text: '+ ContextFilter', fs: 13.5, color: ACC, s: pop(u, 0.9) });
      grow(556, 82, 760, 82, E(u, 1.3, 1.8), ACC); card(840, 82, 150, 44, { rx: 8, stroke: GRID, text: 'handler', fs: 14.5, mono: true, op: fade(u, 1.5) });
      tx(840, 132, '찍는 코드는 그대로', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); }
    if (k === 3) { const vals = ['a1b2c3', 'r-7741', '42'], a = E(u, 1.0, 1.4);
      R.fly(110, 52, 290, 52, seg(u, 0.1, 0.9), 'x-trace-id: a1b2c3', { mono: true, stay: true });
      tx(400, 57, '@app.middleware("http") 진입', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.6) });
      slots(290, 130, a > 0 ? vals : null, u, { valA: a > 0 ? a : 1 }); }
    if (k === 4) { const fs = ['trace_middleware', 'call_next(request)', 'cart 핸들러', 'cache 조회'];
      fs.forEach((s, i) => { const y = 34 + i * 34, a = E(u, 0.2 + i * 0.3, 0.6 + i * 0.3); card(150 + i * 40, y, 210, 28, { rx: 6, stroke: GRID, text: s, mono: true, fs: 13.5, op: a });
        if (a > 0.9) { mono(270 + i * 40, y + 5, 'trace_id=a1b2c3', { 'font-size': 13.5, fill: ACC, 'font-weight': 700 }); } });
      tx(620, 84, '인자로 넘기지 않아도', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.5) }); tx(620, 110, '아래 함수가 같은 값을 본다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.6) }); }
    if (k === 5) { R.terminal(30, 24, 560, 64, ['$ grep \'"trace_id": "a1b2c3"\' app.log'], lerp(0.3, 1, E(u, 0.1, 0.8)), { title: 'bash' });
      tx(620, 50, '한 요청의 5줄이', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.9) }); tx(620, 76, '시간순으로 나온다', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.0) });
      grow(16, ty + 40, 16, ty + 30 + rows.length * 30, E(u, 1.0, 2.0), ACC); }
    ctxTable(30, ty, rows, k, u, { none: k === 0 ? '—' : 'None', a: newRows, hot: (i) => k === 5 && u > 1.0 + i * 0.2 });
    foot(c, 410); }

  // =========================================================
  // 4. Levels — 문턱보다 낮은 줄은 나오지 않는다
  // =========================================================
  const TH = ['info', 'debug', 'warning', 'debug', 'info'];
  const CTRL = ['LOG_LEVEL=INFO  (운영 기본)', 'LOG_LEVEL=DEBUG  (개발)', 'POST /admin/log-level', 'kill -USR1 <pid>', '30분 뒤 INFO로 되돌림'];
  function s4(t, c) { const { k, u } = c, all = c.steps[1].rows, th = TH[k], pth = k > 0 ? TH[k - 1] : th;
    const lvY = (n) => lerp(300, 60, (n - 10) / 30);   // DEBUG 10 → y300, ERROR 40 → y60
    // 레벨 사다리
    ['debug', 'info', 'warning', 'error'].forEach((lv) => { const y = lvY(LVN[lv]);
      el('line', { x1: 40, y1: y, x2: 120, y2: y, stroke: GRID, 'stroke-width': 2 });
      mono(130, y + 5, lv.toUpperCase(), { 'font-size': 14, 'font-weight': 700, fill: LV[lv] === OFF ? MUT : LV[lv] }); mono(34, y + 5, String(LVN[lv]), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); });
    const yTh = tween(lvY(LVN[pth]), lvY(LVN[th]), u) + 14;
    el('rect', { x: 34, y: yTh - 2, width: 210, height: 4, rx: 2, fill: ACC }); tx(40, yTh + 22, '이 선 위만 찍힌다', { 'font-size': 13.5, fill: ACC, 'font-weight': 700 });
    // 같은 8번의 log 호출
    const pass = (r) => LVN[r.level] >= LVN[th];
    all.forEach((r, i) => { const y = 54 + i * 34, wasP = LVN[r.level] >= LVN[pth], p = pass(r), a = wasP === p ? 1 : E(u, 0.4 + i * 0.05, 1.0 + i * 0.05), op = p ? lerp(0.25, 1, wasP ? 1 : a) : lerp(1, 0.25, wasP ? a : 1);
      lvPill(330, y, r.level, 1, op); const f = Object.entries(r).filter(([x]) => x !== 'level' && x !== 'msg').map(([x, v]) => x + '=' + v).join(' ');
      mono(380, y + 5, r.msg + '  ' + f, { 'font-size': 14, opacity: op, 'text-decoration': p ? null : 'line-through', fill: p ? INK : OFF }); });
    // 레벨별 개수
    const cnt = (lvl, t2) => all.filter((r) => r.level === lvl && LVN[r.level] >= LVN[t2]).length;
    tx(700, 196, '찍힌 줄', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
    const tot = tween(all.filter((r) => LVN[r.level] >= LVN[pth]).length, all.filter(pass).length, u);
    mono(930, 196, Math.round(tot) + ' / 8', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'end', fill: ACC });
    ['debug', 'info', 'warning', 'error'].forEach((lv, i) => { const v = tween(cnt(lv, pth), cnt(lv, th), u), y = 214 + i * 30;
      mono(700, y + 14, lv, { 'font-size': 13.5, fill: MUT }); el('rect', { x: 780, y, width: 120, height: 18, rx: 4, fill: SOFT }); el('rect', { x: 780, y, width: Math.max(2, 120 * v / 3), height: 18, rx: 4, fill: LV[lv] });
      mono(930, y + 14, String(Math.round(v)), { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' }); });
    // 손잡이
    card(815, 92, 250, 40, { rx: 8, stroke: k === 2 || k === 3 ? WARN : INK, sw: 2, text: CTRL[k], mono: true, fs: 13.5, s: pop(u, 0.15) });
    tx(815, 132, ['환경변수로 시작', '개발 환경은 전부', '?level=warning · 재배포 없이', 'HTTP가 안 돼도', '켜 둔 채 두지 않는다'][k], { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
    if (k === 4) { const segs = [['INFO', 6, 250], ['DEBUG 30분', 8, 250], ['INFO', 6, 250]];
      segs.forEach(([nm, n, w], i) => { const x = 160 + i * 230, a = E(u, 0.6 + i * 0.4, 1.0 + i * 0.4);
        el('rect', { x, y: 352, width: 222 * a, height: 26, rx: 5, fill: i === 1 ? WARNBG : INFOBG, stroke: i === 1 ? WARN : INFO, 'stroke-width': 1.5 });
        if (a > 0.8) mono(x + 10, 370, nm + ' · ' + n + '줄', { 'font-size': 13.5, 'font-weight': 700, fill: i === 1 ? WARN : INFO }); });
      tx(150, 370, '시간 →', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); }
    foot(c, 408); }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'format="%(levelname)s: %(message)s"로 찍은 로그에서 "user 123"을 뽑으려면 무엇이 필요한가?',
      o: ['logger 이름을 바꾸면 된다', '그 문장 모양에 맞춘 정규식을 따로 짜야 한다', 'level을 DEBUG로 낮추면 필드가 생긴다'], a: 1,
      why: '포맷의 자리가 레벨과 메시지 둘뿐이라 값은 문장 속에 묻혀 있다. grep -oP "user \\d+"처럼 질문마다 패턴을 새로 만들어야 한다.' },
    { q: 'JSONFormatter가 record.__dict__를 거르지 않고 전부 payload에 넣으면 어떻게 되나?',
      o: ['extra로 넘긴 필드만 깔끔하게 나온다', 'json.dumps가 바로 에러를 낸다', '기본 속성까지 섞여 한 줄에 키가 22개가 된다'], a: 2,
      why: 'extra 값도 record의 속성이 되므로 기본 속성 이름 집합(STD_ATTRS)과 비교해 걸러야 한다. 실행해 보면 거르지 않을 때 키가 22개, 거르면 5개다.' },
    { q: 'ContextFilter를 붙인 뒤 로그마다 trace_id가 실제 값으로 채워지는 때는 언제인가?',
      o: ['미들웨어가 요청 진입점에서 trace_id_var.set()을 한 뒤', 'logger에 addFilter를 한 순간', '함수마다 trace_id를 인자로 넘길 때'], a: 0,
      why: 'Filter는 통로만 만든다. 값은 미들웨어가 한 번 set 해야 생기고, 그 아래에서 실행되는 코드는 인자 없이도 같은 값을 본다.' },
    { q: 'LOG_LEVEL=WARNING일 때 이 장의 로그 8번 호출 중 찍히는 줄은 몇 개인가?',
      o: ['8줄', '6줄', '3줄'], a: 2,
      why: 'WARNING(30) 이상만 통과하므로 warning 1줄과 error 2줄, 모두 3줄이다. INFO면 6줄, DEBUG면 8줄이 찍힌다.' },
  ];

  const summary = [
    '자유 텍스트 로그는 값이 문장에 묻혀 있어 질문마다 정규식을 새로 짜야 한다.',
    'JSON 한 줄에 이벤트 하나를 담고, msg에는 이름만, 값은 extra 필드로 넘긴다.',
    '미들웨어에서 trace_id를 한 번 set 하면 그 요청의 모든 로그에 같은 값이 붙는다.',
    '운영은 INFO로 두고, 장애 때만 잠깐 DEBUG로 낮췄다가 되돌린다.',
  ];
  const review = [
    { q: '장애 중 한 사용자의 요청 흐름을 따라가려는데 로그마다 trace_id가 None으로 찍힌다. 먼저 확인할 것은?',
      o: ['JSONFormatter의 ensure_ascii 설정', '미들웨어가 요청마다 trace_id_var를 set하고 있는지', '로그 레벨이 DEBUG 인지'], a: 1,
      why: 'ContextFilter는 ContextVar의 현재 값을 붙일 뿐이다. 진입점에서 set 하지 않으면 기본값 None이 그대로 찍힌다.' },
    { q: 'msg에 "failed to fetch user 123"처럼 문장을 계속 넣으면 JSON으로 바꿔도 무엇이 남나?',
      o: ['msg 안의 값을 꺼내려고 다시 정규식을 짜야 한다', '로그 양이 두 배로 늘어난다', 'trace_id가 사라진다'], a: 0,
      why: '필드로 집계하려면 msg는 fetch_user_failed 같은 이름으로 고정하고 user_id는 extra로 넘겨야 한다. 문장을 넣으면 grep 세계로 돌아간다.' },
    { q: '장애 대응으로 SIGUSR1을 보내 DEBUG를 켰다. 끝난 뒤 반드시 할 일은?',
      o: ['로그 포맷을 plain으로 바꾼다', 'trace_id를 새로 발급한다', '시그널을 한 번 더 보내 INFO로 되돌린다'], a: 2,
      why: 'toggle_debug는 같은 시그널로 INFO와 DEBUG를 오간다. 켜 둔 채 두면 같은 요청에서도 찍히는 줄이 6줄에서 8줄로 늘어 비용과 잡음이 커진다.' },
  ];

  R.page({ title: '구조화 로그 들여다보기', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
