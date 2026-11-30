/* III-2-1 백그라운드 실행 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공용 도우미 ----------
  // 아래 띠: 이 beat 의 방식 · 셸 상태 · 끊긴 뒤 (예전 왼쪽 패널의 상황 상자)
  function footer(c, op) { const s = c.beat.scenario; if (!s) return; const clean = (v) => String(v).replace(/[☠️✅⏳⚠🏆]/gu, '').trim();
    const al = clean(s.afterLogout), col = /생존|보존/.test(al) ? GOOD : /종료|점유/.test(al) ? BAD : WARN;
    el('rect', { x: 16, y: 376, width: 928, height: 38, rx: 10, fill: SOFT, opacity: op ?? 1 });
    tx(32, 401, '방식', { 'font-size': 13.5, fill: MUT, opacity: op ?? 1 }); mono(72, 401, s.tool, { 'font-size': 14.5, 'font-weight': 700, opacity: op ?? 1 });
    tx(470, 401, 'SSH', { 'font-size': 13.5, fill: MUT, opacity: op ?? 1 }); tx(504, 401, clean(s.shellState), { 'font-size': 14.5, 'font-weight': 700, fill: c.beat.sshOpen ? INK : BAD, opacity: op ?? 1 });
    tx(668, 401, '끊긴 뒤', { 'font-size': 13.5, fill: MUT, opacity: op ?? 1 }); tx(722, 401, al, { 'font-size': 14.5, 'font-weight': 800, fill: col, opacity: op ?? 1 }); }
  // 노트북 – SSH 선 – 서버 영역
  function link(cut, u0) { R.browser(80, 110, 120, 80, '내 노트북', {});
    el('line', { x1: 140, y1: 110, x2: cut ? 190 : 250, y2: 110, stroke: INK, 'stroke-width': 3 });
    if (cut) { el('line', { x1: 214, y1: 110, x2: 250, y2: 110, stroke: OFF, 'stroke-width': 3, 'stroke-dasharray': '5 5' }); cross(202, 110, 11, u0 ?? 1); }
    tx(195, 92, 'SSH', { 'font-size': 13.5, fill: cut ? BAD : MUT, 'font-weight': 700, 'text-anchor': 'middle' }); zone(250, 24, 694, 340, '서버', { fill: SOFT }); }
  // 프로세스 알약
  function node(cx, cy, top, bot, o) { o = o || {}; const col = o.dead ? OFF : o.col || INK, w = o.w || 170;
    card(cx, cy, w, 58, { rx: 12, s: o.s, op: o.op, stroke: col, fill: o.dead ? SOFT : o.fill || PANEL, sw: 2.4, dash: o.dead ? '6 5' : null });
    if ((o.s ?? 1) > 0.5) { mono(cx, cy - 4, top, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: col, opacity: o.op ?? 1 }); tx(cx, cy + 18, bot, { 'font-size': 13.5, 'text-anchor': 'middle', fill: o.dead ? OFF : MUT, opacity: o.op ?? 1 }); }
    if (o.shield) el('path', { d: `M${cx + w / 2 - 22},${cy - 24} h16 v10 q0,10 -8,14 q-8,-4 -8,-14 z`, fill: GOOD, opacity: o.shield }); }
  function hup(x1, y1, x2, y2, u) { if (u <= 0 || u >= 1) return; const x = lerp(x1, x2, E(u, 0, 1)), y = lerp(y1, y2, E(u, 0, 1));
    card(x, y, 92, 28, { rx: 5, fill: WARN, stroke: 'none', text: '1 SIGHUP', fs: 13.5, color: PANEL, mono: true }); }

  // ---------- 1. & ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { terminal(20, 24, 540, 180, ['$ python long_task.py', '처리 중… 1/100', '처리 중… 2/100'], lerp(0, 3, E(u, 0.2, 1.6)), { fs: 15 });
      const bar = E(u, 0.8, 2.8) * 0.3; el('rect', { x: 40, y: 172, width: 500, height: 14, rx: 7, fill: '#3f3b35' }); el('rect', { x: 40, y: 172, width: 500 * bar, height: 14, rx: 7, fill: ACC });
      card(760, 110, 240, 120, { rx: 12, stroke: GRID }); R.lock(760, 100, true, BAD, 1.6 * pop(u, 1.2));
      tx(760, 156, '셸이 막혔다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.4) });
      tx(290, 250, '끝날 때까지 프롬프트($)가 돌아오지 않는다', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      footer(c, fade(u, 0.3)); return; }
    if (k === 1) { terminal(20, 24, 460, 150, ['$ python long_task.py &', '[1] 12345', '$ ls      ← 바로 다음 명령'], lerp(0, 3, E(u, 0.2, 1.6)), { fs: 15 });
      node(700, 70, 'bash', '로그인 셸', {});
      grow(700, 100, 700, 180, E(u, 0.8, 1.2), MUT);
      node(700, 210, 'PID 12345', 'python · 잡 [1]', { col: ACC, s: pop(u, 1.1) });
      pill(860, 210, '[1]', ACC, pop(u, 1.4), { fs: 14 });
      tx(250, 230, '[1] = 잡 번호, 12345 = PID', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.5) });
      tx(250, 260, '셸은 기다리지 않고 바로 돌아온다', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      footer(c, fade(u, 0.3)); return; }
    if (k === 2) { const n = Math.floor(lerp(0, 5, E(u, 0.2, 1.2)));
      const mix = ['$ ls', 'app.py  data/', '처리 중… 41/100', '$ git st', '처리 중… 42/100'].slice(0, n).map((s, i) => [s, i % 2 === 0 && i ? WARN : null]);
      terminal(20, 24, 400, 170, mix.map((x, i) => (i === 2 || i === 4 ? [x[0], 'var(--warn)'] : x[0])), n, { fs: 15, title: '섞인다' });
      card(220, 290, 400, 52, { rx: 10, fill: ACCBG, stroke: ACC, s: pop(u, 1.3) }); mono(220, 296, '$ python long_task.py > app.log 2>&1 &', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.4) });
      // 로그 파일
      const fx = 760, fy = 150; el('path', { d: `M${fx - 60},${fy - 80} h90 l30,30 v130 h-120 z`, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: fade(u, 1.5) });
      lbl(fx, fy + 106, 'app.log', fade(u, 1.5), { class: 'mono' });
      const lines = Math.floor(lerp(0, 6, E(u, 1.8, 2.8))); for (let i = 0; i < lines; i++) el('line', { x1: fx - 44, y1: fy - 40 + i * 18, x2: fx + 30 - (i % 3) * 14, y2: fy - 40 + i * 18, stroke: ACC, 'stroke-width': 3 });
      for (let i = 0; i < 3; i++) dot([[440, 290], [fx - 64, fy]], ((u * 0.9 + i / 3) % 1) * (u > 1.8 ? 1 : 0), ACC, 5);
      tx(fx, 60, 'stdout · stderr를 파일로', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      footer(c, 1); return; }
    if (k === 3) { terminal(20, 24, 640, 120, ['$ jobs', '[1]+  Running   python long_task.py > app.log 2>&1 &'], lerp(0, 2, E(u, 0.2, 1.0)), { fs: 15 });
      [['[1]', '잡 번호', 70], ['+', '현재 잡', 112], ['Running', '상태', 190]].forEach(([a, b, x], i) => { const op = fade(u, 1.1 + i * 0.3);
        grow(x, 150, x, 196, E(u, 1.0 + i * 0.3, 1.3 + i * 0.3), ACC); mono(x, 220, a, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: op }); tx(x, 244, b, { 'font-size': 14, 'text-anchor': 'middle', opacity: op }); });
      zone(700, 30, 244, 230, '이 셸의 잡 테이블', { fill: SOFT });
      card(822, 110, 200, 48, { rx: 8, text: '[1] python', fs: 15, mono: true, stroke: ACC, s: pop(u, 0.6) });
      tx(822, 190, '셸이 바뀌면', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); tx(822, 214, '목록도 사라진다', { 'font-size': 14.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 2.1) });
      footer(c, 1); return; }
    // k === 4 : 터미널이 끊기면 SIGHUP
    const cut = u > 0.5; link(cut, pop(u, 0.5));
    node(420, 110, 'bash', '로그인 셸', { dead: u > 1.6 });
    el('line', { x1: 505, y1: 110, x2: 650, y2: 110, stroke: OFF, 'stroke-width': 2 });
    node(740, 110, 'PID 12345', 'python (&)', { dead: u > 2.2 });
    hup(250, 60, 420, 60, seg(u, 0.6, 1.2)); hup(520, 60, 740, 60, seg(u, 1.4, 2.1));
    if (u > 2.2) tx(740, 170, '같이 죽음', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD });
    tx(600, 240, '셸이 받은 SIGHUP을 잡들에게 다시 보낸다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
    tx(600, 272, 'WSL 실험: exit로 나갈 때(huponexit 꺼짐)는 잡이 살아 있었다', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.3) });
    footer(c, 1); }

  // ---------- 2. nohup ----------
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { terminal(20, 24, 620, 130, ['$ nohup python train.py &', "nohup: ignoring input and appending output to 'nohup.out'", '[1] 23456'], lerp(0, 3, E(u, 0.2, 1.4)), { fs: 14 });
      node(240, 270, 'PID 23456', 'python train.py', { col: ACC, shield: fade(u, 1.4), w: 200 });
      tx(240, 330, 'SIGHUP을 무시하도록 설정한 뒤 실행', { 'font-size': 14.5, 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.6) });
      const fx = 780, fy = 250; el('path', { d: `M${fx - 60},${fy - 70} h90 l30,30 v110 h-120 z`, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: fade(u, 1.8) });
      lbl(fx, fy + 90, 'nohup.out', fade(u, 1.8), { class: 'mono' }); grow(345, 270, 710, 250, E(u, 2.0, 2.5), ACC);
      sub(780, 120, 'WSL에서 그대로 나온 메시지', fade(u, 1.0)); footer(c, 1); return; }
    if (k === 1) { // fd 0 1 2 정리
      node(200, 190, 'python', 'train.py', { col: ACC, shield: 1, w: 160 });
      const F = [['0 stdin', '/dev/null', 110, INFO], ['1 stdout', 'train.log', 190, ACC], ['2 stderr', 'train.log (2>&1)', 270, WARN]];
      F.forEach(([a, b, y, col], i) => { const g = E(u, 0.3 + i * 0.4, 0.9 + i * 0.4);
        mono(300, y - 8, a, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: fade(u, 0.3 + i * 0.4) });
        if (i === 0) grow(560, y, 290, y, g, col); else grow(290, y, 560, y, g, col);
        card(680, y, 220, 48, { rx: 8, text: b, fs: 15, mono: true, stroke: col, s: pop(u, 0.6 + i * 0.4) }); });
      card(480, 340, 760, 40, { rx: 8, fill: ACCBG, stroke: ACC, s: pop(u, 1.9) });
      mono(480, 346, 'nohup python train.py > train.log 2>&1 < /dev/null &', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 2.0) });
      tx(480, 52, '입력은 닫고, 출력은 내가 정한 파일로', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.1) });
      footer(c, 1); return; }
    if (k === 2) { // PPID → 1
      link(true, 1);
      node(400, 110, 'bash', '로그인 셸', { dead: u > 0.6 });
      const old = 1 - E(u, 0.6, 1.2); el('line', { x1: 400, y1: 140, x2: 600, y2: 230, stroke: INK, 'stroke-width': 2, opacity: old });
      node(780, 100, 'PID 1', 'init', { col: INFO, s: pop(u, 1.0) });
      if (u > 1.3) grow(780, 130, 640, 216, E(u, 1.3, 1.8), INFO);
      node(600, 260, 'PID 23456', 'PPID ' + (u > 1.8 ? '1' : '셸'), { col: ACC, shield: 1, w: 180 });
      tx(600, 330, '부모가 사라지면 init이 입양한다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      sub(600, 354, 'WSL 실험에서는 세션의 /init이 넘겨받았다 (번호는 환경마다 다름)', fade(u, 2.2)); footer(c, 1); return; }
    // k === 3 : tail -f
    const fx = 200, fy = 190, n = Math.floor(lerp(2, 8, E(u, 0.3, 2.4)));
    el('path', { d: `M${fx - 90},${fy - 120} h140 l40,40 v200 h-180 z`, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    lbl(fx, fy + 146, 'nohup.out', 1, { class: 'mono' });
    for (let i = 0; i < n; i++) el('line', { x1: fx - 70, y1: fy - 90 + i * 24, x2: fx + 60 - (i % 3) * 22, y2: fy - 90 + i * 24, stroke: i === n - 1 ? ACC : OFF, 'stroke-width': 4 });
    terminal(400, 40, 540, 230, ['$ tail -f nohup.out'].concat(Array.from({ length: n }, (_, i) => 'epoch ' + (i + 1) + ' …')), n + 1, { fs: 15 });
    grow(300, 190, 396, 190, E(u, 0.2, 0.5), ACC);
    tx(670, 310, '화면은 못 보고 로그만 따라간다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
    sub(670, 340, '(epoch 줄은 예시 출력)', fade(u, 1.6)); footer(c, 1); }

  // ---------- 3. disown ----------
  function jobTable(x, y, rows, o) { o = o || {}; zone(x, y, 300, 60 + Math.max(1, rows.length) * 52, '셸의 잡 테이블', { fill: PANEL, stroke: GRID });
    if (!rows.length) tx(x + 150, y + 74, '(비어 있음)', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT });
    rows.forEach(([s, op, sh, dx], i) => { card(x + 150 + (dx || 0), y + 66 + i * 52, 260, 42, { rx: 8, text: s, fs: 14.5, mono: true, stroke: ACC, op });
      if (sh) el('path', { d: `M${x + 262 + (dx || 0)},${y + 52 + i * 52} h16 v10 q0,10 -8,14 q-8,-4 -8,-14 z`, fill: GOOD, opacity: sh }); }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { terminal(20, 24, 420, 110, ['$ python heavy_task.py &', '[1] 34567'], lerp(0, 2, E(u, 0.2, 1.0)), { fs: 15 });
      jobTable(500, 40, [['[1] python', 1]]);
      hup(900, 250, 640, 250, seg(u, 1.2, 2.2));
      tx(250, 210, 'nohup을 깜빡했다', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.0) });
      tx(250, 240, '이미 띄운 뒤라 소급 적용은 안 된다', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      footer(c, 1); return; }
    if (k === 1) { terminal(20, 24, 420, 110, ['$ jobs', '[1]+  Running   python heavy_task.py &'], lerp(0, 2, E(u, 0.2, 1.0)), { fs: 14.5 });
      jobTable(500, 40, [['[1] python', 1]]);
      el('rect', { x: 36, y: 80, width: 36, height: 26, rx: 4, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 1.1) });
      tx(250, 200, '%1로 이 잡을 가리킨다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.3) });
      tx(250, 228, '잡 테이블에 있는 동안에만 disown 할 수 있다', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); footer(c, 1); return; }
    if (k === 2) { // disown %1 vs disown -h %1
      tx(170, 48, '$ disown %1', { 'font-size': 16, 'font-weight': 800, class: 'mono', fill: ACC, 'text-anchor': 'middle' });
      const out = E(u, 0.5, 1.3); jobTable(20, 70, [['[1] python', 1 - out, 0, 200 * out]]);
      tx(170, 250, '목록에서 아예 빠진다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      tx(640, 48, '$ disown -h %1', { 'font-size': 16, 'font-weight': 800, class: 'mono', fill: ACC, 'text-anchor': 'middle' });
      jobTable(490, 70, [['[1] python', 1, fade(u, 1.6)]]);
      tx(640, 250, '목록엔 남고, SIGHUP만 안 보낸다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      tx(480, 310, 'WSL 실험: 둘 다 터미널이 끊긴 뒤에도 살아남았다', { 'font-size': 15, 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700, opacity: fade(u, 2.3) });
      footer(c, 1); return; }
    if (k === 3) { terminal(20, 24, 430, 120, ['$ jobs', '$', ''], lerp(0, 2, E(u, 0.2, 0.8)), { fs: 15 });
      tx(235, 170, 'jobs: 비어 있음', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.9) });
      terminal(490, 24, 450, 140, ['$ ps -p 34567', '  PID TTY      TIME CMD', '34567 pts/0 00:00:05 python'], lerp(0, 3, E(u, 1.0, 1.8)), { fs: 15 });
      if (u > 1.8) check(910, 130, 12, pop(u, 1.8));
      tx(715, 200, '프로세스는 그대로 돈다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 2.0) });
      banner(480, 290, 'jobs에 없다 ≠ 죽었다', pop(u, 2.3)); footer(c, 1); return; }
    // k === 4 : exit 후 출력은 어디로?
    link(true, 1);
    node(400, 110, 'bash', 'exit', { dead: true });
    node(700, 110, 'PID 34567', 'python (disown)', { col: ACC, shield: 1 });
    el('line', { x1: 700, y1: 140, x2: 700, y2: 220, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', opacity: fade(u, 0.6) });
    card(700, 250, 200, 50, { rx: 8, text: 'stdout → 옛 터미널', fs: 14.5, stroke: OFF, color: MUT, dash: '5 4', s: pop(u, 0.7) });
    tx(600, 312, 'echo: write error: Input/output error', { 'font-size': 15, class: 'mono', 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.4) });
    sub(600, 338, 'WSL 실험: 터미널이 사라진 뒤 disown 한 잡이 출력하자 난 오류', fade(u, 1.7));
    tx(250, 200, '처음부터', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); tx(250, 226, 'nohup + 로그 파일이', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 2.2) }); tx(250, 252, '가장 안전하다', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
    footer(c, 1); }

  // ---------- 4. jobs / fg / bg 상태도 ----------
  const ST = { FG: [170, 200], STOP: [480, 90], BG: [790, 200] };
  function jobState(c, act) { const { u } = c, on = (n) => act === n;
    const nd = ([x, y], t1, t2, col, hot) => { card(x, y, 200, 70, { rx: 14, stroke: hot ? col : GRID, fill: hot ? (col === WARN ? WARNBG : col === ACC ? ACCBG : INFOBG) : PANEL, sw: hot ? 3 : 1.8 });
      tx(x, y - 4, t1, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: hot ? col : INK }); tx(x, y + 20, t2, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); };
    nd(ST.FG, '포그라운드', '화면·키보드를 잡음', INFO, act === 'fg' || act === 'z');
    nd(ST.STOP, 'Stopped', '멈춤 (CPU 안 씀)', WARN, act === 'z' || act === 'bg');
    nd(ST.BG, '백그라운드', 'Running … &', ACC, act === 'bg' || act === 'fg');
    const ed = (a, b, bend, label, col, hot, key) => { const [x1, y1] = a, [x2, y2] = b, mx = (x1 + x2) / 2 + bend[0], my = (y1 + y2) / 2 + bend[1], g = hot ? E(u, 0.3, 1.1) : 1;
      const pts = []; for (let i = 0; i <= 24 * g; i++) { const s = i / 24; pts.push([(1 - s) * (1 - s) * x1 + 2 * (1 - s) * s * mx + s * s * x2, (1 - s) * (1 - s) * y1 + 2 * (1 - s) * s * my + s * s * y2]); }
      el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: hot ? col : GRID, 'stroke-width': hot ? 3 : 2, 'marker-end': g > 0.98 ? (hot && col === ACC ? 'url(#ra-ahb)' : 'url(#ra-ah)') : null });
      tx(0.25 * x1 + 0.5 * mx + 0.25 * x2, 0.25 * y1 + 0.5 * my + 0.25 * y2, label, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: hot ? col : MUT }); };
    ed([ST.FG[0] + 40, ST.FG[1] - 36], [ST.STOP[0] - 100, ST.STOP[1]], [-40, -50], 'Ctrl+Z (SIGTSTP)', WARN, act === 'z');
    ed([ST.STOP[0] + 100, ST.STOP[1]], [ST.BG[0] - 40, ST.BG[1] - 36], [40, -50], 'bg (SIGCONT)', ACC, act === 'bg');
    ed([ST.BG[0] - 100, ST.BG[1] + 12], [ST.FG[0] + 100, ST.FG[1] + 12], [0, 70], 'fg', INFO, act === 'fg');
    ed([ST.STOP[0] - 20, ST.STOP[1] + 36], [ST.FG[0] + 60, ST.FG[1] - 36], [0, 30], 'fg', INFO, false); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { jobState(c, 'z'); terminal(240, 270, 480, 96, ['$ vim notes.txt   (Ctrl+Z)', '[1]+  Stopped   vim notes.txt'], lerp(0, 2, E(u, 0.8, 1.6)), { fs: 14.5 });
      sub(480, 400, '멈춘 잡은 CPU를 쓰지 않는다. 종료가 아니라 일시 정지', fade(u, 2.0)); return; }
    if (k === 1) { jobState(c, 'bg'); terminal(240, 270, 480, 96, ['$ bg %1', '[1]+ vim notes.txt &'], lerp(0, 2, E(u, 0.8, 1.6)), { fs: 14.5 });
      sub(480, 400, 'Ctrl+Z 뒤 bg는 처음부터 & 로 띄운 것과 같은 상태 (vim 같은 대화형은 다시 멈춘다)', fade(u, 2.0)); return; }
    if (k === 2) { terminal(20, 30, 500, 130, ['$ jobs', '[1]+  Running   python long.py &', '[2]-  Stopped   vim notes.txt'], lerp(0, 3, E(u, 0.2, 1.2)), { fs: 15 });
      [['+', '현재 잡 (%+ · %%)', ACC, 96], ['-', '직전 잡 (%-)', WARN, 118]].forEach(([s, d, col, yy], i) => { const op = fade(u, 1.3 + i * 0.3);
        card(700, 80 + i * 70, 340, 52, { rx: 10, stroke: col, op }); mono(560, 86 + i * 70, s, { 'font-size': 22, 'font-weight': 800, fill: col, opacity: op }); tx(600, 86 + i * 70, d, { 'font-size': 15, 'font-weight': 700, opacity: op }); });
      zone(20, 200, 920, 150, 'WSL에서 찍힌 실제 모양', { fill: SOFT });
      ['[3]-  Running                    sleep 1003 &', '[4]+  Stopped                    sleep 1004', '[4]+ sleep 1004 &          ← bg %?1004의 출력'].forEach((s, i) =>
        mono(40, 254 + i * 28, s, { 'font-size': 14.5, opacity: fade(u, 1.8 + i * 0.2) })); return; }
    if (k === 3) { jobState(c, 'fg'); terminal(240, 270, 480, 96, ['$ fg %2', '(vim 화면으로 돌아온다)'], lerp(0, 2, E(u, 0.8, 1.6)), { fs: 14.5 });
      sub(480, 400, 'Ctrl+Z → bg → fg로 한 셸에서 여러 잡을 오간다', fade(u, 2.0)); return; }
    // k === 4 : 잡 번호 표기
    const L = [['%1, %2', '잡 번호'], ['%+ 또는 %%', '현재 잡 (jobs의 +)'], ['%-', '직전 잡 (jobs의 -)'], ['%?text', '명령에 text가 들어간 잡'], ['kill %1', '다른 명령에도 그대로']];
    L.forEach(([a, b], i) => { const y = 60 + i * 62, s = pop(u, 0.2 + i * 0.3);
      card(480, y, 700, 50, { rx: 10, s, stroke: i === 4 ? BAD : ACC, fill: i === 4 ? BADBG : ACCBG });
      if (s > 0.5) { mono(160, y + 6, a, { 'font-size': 17, 'font-weight': 800, fill: i === 4 ? BAD : ACC }); tx(400, y + 6, b, { 'font-size': 15.5 }); } });
    sub(480, 392, '잡 번호 없이 fg · bg를 치면 %+ (가장 최근 잡)', fade(u, 2.2), { 'font-size': 14.5 }); }

  // ---------- 5. tmux ----------
  function tmuxWorld(c, o) { o = o || {}; const { u } = c;
    link(!o.attached, 1);
    zone(300, 60, 400, 290, 'tmux 서버 (서버 쪽 프로세스)', { fill: PANEL, stroke: GRID, op: o.srv ?? 1 });
    if ((o.sess ?? 1) > 0) { card(500, 210, 340, 220, { rx: 10, s: o.sess ?? 1, fill: INK, stroke: 'none' });
      if ((o.sess ?? 1) > 0.6) { mono(346, 122, '세션 train', { 'font-size': 14, 'font-weight': 700, fill: ACC });
        (o.lines || []).forEach((s, i) => mono(346, 150 + i * 22, s, { 'font-size': 14, fill: 'var(--term)' })); } }
    if (o.attached) { el('line', { x1: 250, y1: 110, x2: 330, y2: 150, stroke: ACC, 'stroke-width': 3 }); } }
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { tmuxWorld(c, { attached: true, sess: pop(u, 0.6), lines: ['$ _'] });
      card(820, 120, 220, 50, { rx: 10, s: pop(u, 0.2), fill: ACCBG, stroke: ACC }); mono(820, 126, '$ tmux new -s train', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC });
      tx(820, 200, '이름 붙은 가상 터미널이', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); tx(820, 224, '서버 안에 생긴다', { 'font-size': 14.5, 'text-anchor': 'middle', 'font-weight': 800, opacity: fade(u, 1.1) });
      footer(c, 1); return; }
    if (k === 1) { const n = Math.floor(lerp(1, 7, E(u, 0.2, 2.4))); tmuxWorld(c, { attached: true, lines: ['$ python train.py'].concat(Array.from({ length: n - 1 }, (_, i) => 'epoch ' + (i + 1) + ' loss …')) });
      tx(830, 160, '&, nohup 없이', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 0.8) }); tx(830, 186, '그냥 포그라운드로', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      sub(830, 230, '(출력 줄은 예시)', fade(u, 1.2)); footer(c, 1); return; }
    const L6 = ['$ python train.py', 'epoch 1 loss …', 'epoch 2 loss …', 'epoch 3 loss …', 'epoch 4 loss …', 'epoch 5 loss …'];
    if (k === 2) { tmuxWorld(c, { attached: u < 1.0, lines: L6 });
      ['Ctrl', 'B'].forEach((s, i) => { card(800 + i * 70, 110, 60, 40, { rx: 8, text: s, fs: 15, mono: true, stroke: INK, s: pop(u, 0.2 + i * 0.2) }); });
      card(870, 170, 60, 40, { rx: 8, text: 'D', fs: 15, mono: true, stroke: ACC, color: ACC, s: pop(u, 0.7) });
      mono(830, 240, '[detached (from session train)]', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.1) });
      tx(830, 280, '세션은 서버에 남는다', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 1.4) });
      tx(830, 306, 'SSH가 끊겨도 영향 없음', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
      footer(c, 1); return; }
    if (k === 3) { tmuxWorld(c, { attached: u > 1.6, lines: L6.concat(['epoch 6 loss …']) });
      terminal(716, 60, 228, 150, ['$ tmux ls', 'train: 1 windows', '(created Mon Nov 30', ' 16:28:59 2026)', '$ tmux attach -t train'], lerp(0, 5, E(u, 0.2, 1.4)), { fs: 13.5 });
      tx(830, 250, '떼기 직전 화면 그대로', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.8) });
      sub(830, 274, 'tmux ls 시각은 WSL 실행 예시', fade(u, 2.0)); footer(c, 1); return; }
    if (k === 4) { // prefix 단축키, 창 나누기
      card(110, 70, 70, 42, { rx: 8, text: 'C-b', fs: 16, mono: true, stroke: ACC, color: ACC, s: pop(u, 0.1) });
      const K = [['"', '위아래로 나누기'], ['%', '좌우로 나누기'], ['c', '새 창'], ['n / p', '다음 / 이전 창'], ['[', '스크롤 모드 (q로 나옴)'], ['d', 'detach']];
      K.forEach(([a, b], i) => { const y = 136 + i * 42, op = fade(u, 0.3 + i * 0.2); mono(60, y, a, { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: op }); tx(130, y, b, { 'font-size': 15, opacity: op }); });
      const x = 500, y = 60, w = 420, h = 290; el('rect', { x, y, width: w, height: h, rx: 10, fill: INK });
      const hs = E(u, 0.6, 1.2), vs = E(u, 1.4, 2.0);
      if (hs > 0) el('line', { x1: x, y1: y + h / 2, x2: x + w * hs, y2: y + h / 2, stroke: ACC, 'stroke-width': 3 });
      if (vs > 0) el('line', { x1: x + w / 2, y1: y + h / 2, x2: x + w / 2, y2: y + h / 2 + (h / 2) * vs, stroke: ACC, 'stroke-width': 3 });
      mono(x + 16, y + 30, 'train.py 출력', { 'font-size': 14, fill: 'var(--term)' }); if (hs > 0.9) mono(x + 16, y + h / 2 + 30, 'htop', { 'font-size': 14, fill: 'var(--term)' }); if (vs > 0.9) mono(x + w / 2 + 16, y + h / 2 + 30, 'tail -f log', { 'font-size': 14, fill: 'var(--term)' });
      sub(x + w / 2, 380, 'prefix(C-b) 다음 한 글자', fade(u, 2.2), { 'font-size': 14.5 }); return; }
    // k === 5 : 세션 정리와 screen
    tmuxWorld(c, { attached: false, sess: 1 - E(u, 0.4, 1.0), lines: L6 });
    card(830, 90, 220, 46, { rx: 10, fill: BADBG, stroke: BAD, s: pop(u, 0.1) }); mono(830, 96, 'tmux kill-session -t train', { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD });
    zone(716, 160, 228, 150, 'screen도 같은 개념', { fill: SOFT });
    [['screen -S train', '새 세션'], ['Ctrl+A, D', 'detach'], ['screen -r train', '다시 붙기']].forEach(([a, b], i) => { const op = fade(u, 1.2 + i * 0.25);
      mono(730, 210 + i * 32, a, { 'font-size': 13.5, 'font-weight': 700, opacity: op }); tx(930, 210 + i * 32, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: op }); });
    footer(c, 1); }

  const quiz = [
    { q: 'python long_task.py & 로 띄운 뒤 SSH 연결이 끊기면 그 작업은 어떻게 되는가?',
      o: ['셸이 받은 SIGHUP을 잡에 전달해서 같이 종료된다', '& 로 띄웠으니 계속 돈다', '일시 정지(Stopped) 상태로 남는다'], a: 0,
      why: '연결이 끊기면 셸이 SIGHUP을 받고 자기 잡들에게 다시 보낸다. WSL 실험에서도 & 만 붙인 sleep은 죽었다.' },
    { q: 'nohup python train.py & 로 띄운 작업이 SSH가 끊겨도 살아남는 이유는 무엇인가?',
      o: ['nohup이 작업을 다른 서버로 옮겨서', 'nohup이 SIGHUP을 무시하도록 설정한 뒤 실행해서', 'nohup이 셸을 끝나지 않게 붙잡아 둬서'], a: 1,
      why: 'nohup은 SIGHUP을 무시하게 해 두고 명령을 실행한다. 부모 셸이 사라지면 init이 입양해 계속 돈다.' },
    { q: 'disown -h %1과 disown %1의 차이는 무엇인가?',
      o: ['-h는 잡을 바로 종료한다', '차이가 없다', '-h는 잡 테이블에 남겨 두고 SIGHUP만 안 보낸다'], a: 2,
      why: 'disown %1은 잡을 목록에서 아예 빼고, -h는 목록에 둔 채 SIGHUP만 막는다. 둘 다 끊긴 뒤 살아남았다.' },
    { q: 'vim 편집 중 Ctrl+Z를 누르면 vim은 어떤 상태가 되는가?',
      o: ['SIGTSTP를 받아 Stopped가 된다', 'SIGKILL을 받아 종료된다', '백그라운드에서 계속 돈다'], a: 0,
      why: 'Ctrl+Z는 SIGTSTP를 보내 잡을 멈춘다. bg로 SIGCONT를 보내면 뒤에서, fg면 앞에서 다시 돈다.' },
    { q: 'tmux가 nohup보다 나은 점은 무엇인가?',
      o: ['CPU를 덜 쓴다', '다시 접속해 attach 하면 떼기 직전 화면 그대로 돌아온다', 'root 권한 없이도 쓸 수 있다'], a: 1,
      why: 'nohup은 프로세스만 살려 두고 로그로 따라가야 한다. tmux 세션은 서버에 남아 화면까지 되돌려 준다.' },
  ];

  const summary = [
    '& 는 셸을 바로 돌려주지만 SSH가 끊기면 셸이 보낸 SIGHUP에 같이 죽는다.',
    'nohup은 SIGHUP을 무시하게 하고, 출력은 로그 파일로 빼 두는 게 안전하다.',
    '이미 & 로 띄웠다면 disown으로 셸의 잡 목록에서 떼어 낸다.',
    'Ctrl+Z로 멈추고 bg와 fg로 오가며, 화면까지 지키려면 tmux를 쓴다.',
  ];
  const review = [
    { q: '학습을 & 로 띄운 직후 nohup을 빠뜨린 걸 알았다. 곧 노트북을 닫아야 한다. 어떻게 살리는가?',
      o: ['jobs로 번호를 찾아 disown 한다', 'kill -HUP을 미리 보내 둔다', 'fg로 앞에 가져온다'], a: 0,
      why: '이미 띄운 작업에는 nohup을 붙일 수 없다. 잡 번호로 disown 하면 셸이 끊길 때 SIGHUP을 보내지 않는다.' },
    { q: 'nohup으로 띄운 작업이 다음 날에도 돌고 있는데 지금까지 어디까지 했는지 보고 싶다. 무엇을 하는가?',
      o: ['fg로 화면을 가져온다', 'tmux attach로 붙는다', 'tail -f로 로그 파일을 따라간다'], a: 2,
      why: 'nohup은 화면을 남기지 않는다. 출력을 보낸 nohup.out이나 지정한 로그 파일을 tail -f로 본다.' },
    { q: '서버에서 Ctrl+Z로 멈춰 둔 작업이 몇 시간째 진행되지 않았다. 원인과 해결로 맞는 것은?',
      o: ['SIGKILL을 받았다. 다시 실행한다', 'Stopped 상태라 CPU를 안 쓴다. bg나 fg로 다시 굴린다', '디스크 대기(D) 상태다. 재부팅한다'], a: 1,
      why: 'Ctrl+Z는 멈춤이지 실행이 아니다. bg %1로 SIGCONT를 보내야 다시 돈다.' },
  ];

  R.page({ title: '백그라운드 잡', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
