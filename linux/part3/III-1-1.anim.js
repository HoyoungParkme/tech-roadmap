/* III-1-1 ps / top / htop — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, spans, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, clock, terminal, axes, line, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const TERM = 'var(--term)';

  // ---------- 공용 도우미 ----------
  // 표 한 줄: cols = [[이름, x]], vals 는 같은 순서. o.col(i) 칸 색, o.fw
  function trow(y, cols, vals, o) { o = o || {};
    cols.forEach(([, x], i) => { const v = vals[i]; if (v == null) return;
      mono(x, y, String(v), { 'font-size': o.fs || 14, fill: (o.col && o.col(i)) || o.fill || INK, 'font-weight': o.fw || (o.bold && o.bold(i) ? 700 : 400), opacity: o.op ?? 1 }); }); }
  // 열 강조 띠: 머리글부터 아래로 자란다
  function band(x, y, w, h, u, col) { if (u <= 0) return; el('rect', { x: x - 6, y, width: w + 12, height: h * clamp(u), rx: 6, fill: col || ACCBG, opacity: 0.9 }); }
  // 터미널 화면(어두운 바탕). lines 는 [[조각, 색]…] 배열 또는 문자열
  function scr(x, y, w, h, title) { el('rect', { x, y, width: w, height: h, rx: 10, fill: INK });
    [0, 14, 28].forEach((d, i) => el('circle', { cx: x + 16 + d, cy: y + 15, r: 4.5, fill: [BAD, WARN, GOOD][i], opacity: 0.85 }));
    if (title) mono(x + 62, y + 20, title, { 'font-size': 13.5, fill: OFF }); }
  function sline(x, y, parts, op, fs) { spans(x, y, parts.map((p) => (typeof p === 'string' ? [p, { fill: TERM }] : [p[0], Object.assign({ fill: p[1] || TERM }, p[2] || {})])), { 'font-size': fs || 13.5, opacity: op ?? 1 }); }
  // 쌓인 막대: parts [[값, 색, 이름]], total 기준 폭 w
  function stack(x, y, w, h, parts, total, u, o) { o = o || {}; let cx = x;
    el('rect', { x, y, width: w, height: h, rx: 5, fill: SOFT, stroke: GRID, 'stroke-width': 1.2 });
    parts.forEach(([v, col], i) => { const ww = w * (v / total) * clamp(u ?? 1); if (ww > 0.5) el('rect', { x: cx, y, width: ww, height: h, fill: col, opacity: o.op ?? 0.85, rx: 2 }); cx += w * (v / total) * clamp(u ?? 1); }); }
  const keycap = (cx, cy, s, down, o) => { o = o || {}; const d = down ? 3 : 0;
    el('rect', { x: cx - 22, y: cy - 20 + 4, width: 44, height: 40, rx: 8, fill: GRID });
    el('rect', { x: cx - 22, y: cy - 20 + d, width: 44, height: 40, rx: 8, fill: down ? ACCBG : PANEL, stroke: down ? ACC : INK, 'stroke-width': 2 });
    mono(cx, cy + 6 + d, s, { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: down ? ACC : INK });
    if (o.label) tx(cx, cy + 44, o.label, { 'font-size': 13.5, 'text-anchor': 'middle', fill: down ? ACC : MUT, 'font-weight': 700 }); };

  // ---------- 1. ps — 스냅샷 한 장 ----------
  const PS_COLS = [['USER', 30], ['PID', 122], ['%CPU', 178], ['%MEM', 240], ['VSZ', 302], ['RSS', 392], ['TTY', 470], ['STAT', 540], ['COMMAND', 600]];
  const PS_ROWS = [
    ['root', '1', '0.0', '0.1', '171968', '13540', '?', 'Ss', '/sbin/init'],
    ['root', '142', '0.0', '0.0', '0', '0', '?', 'I<', '[kworker]'],
    ['edgar', '1234', '5.2', '3.1', '524288', '65000', 'pts/0', 'S+', '/usr/bin/zsh'],
    ['www-data', '2345', '12.0', '8.5', '1048576', '130000', '?', 'Sl', 'nginx: worker'],
  ];
  const TY = 84, RH = 34;   // 머리글 y, 줄 간격
  function psFrame(w) { el('rect', { x: 16, y: TY - 24, width: w || 730, height: RH * 5 + 12, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 }); }
  function psAux(c, o) { o = o || {}; const { k, u } = c;
    mono(20, 38, '$ ps aux | head', { 'font-size': 15, 'font-weight': 700, fill: ACC });
    psFrame();
    (o.bands || []).forEach(([i, col], n) => band(PS_COLS[i][1], TY - 18, tw(PS_ROWS[3][i].length > PS_COLS[i][0].length ? PS_ROWS[3][i] : PS_COLS[i][0], 14), RH * 5 - 4, E(u, 0.2 + n * 0.25, 0.8 + n * 0.25), col));
    trow(TY, PS_COLS, PS_COLS.map((x) => x[0]), { fill: MUT, fw: 700 });
    PS_ROWS.forEach((r, i) => { const op = k === 0 ? fade(u, 0.3 + i * 0.25, 0.3) : 1, hot = i === 3 && o.hot;
      if (hot) el('rect', { x: 22, y: TY + RH * (i + 1) - 22, width: 718, height: 30, rx: 6, fill: 'none', stroke: ACC, 'stroke-width': 2, opacity: op });
      trow(TY + RH * (i + 1), PS_COLS, r, { op, bold: (j) => hot && (o.boldCols || []).includes(j), col: (j) => (hot && (o.boldCols || []).includes(j) ? ACC : null) }); }); }
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { psAux(c, { hot: u > 1.4, boldCols: [2] });
      // 셔터: 표 전체를 한 번 하얗게 비춘다
      const fl = seg(u, 1.4, 1.9); if (fl > 0 && fl < 1) el('rect', { x: 16, y: TY - 24, width: 730, height: RH * 5 + 12, rx: 10, fill: PANEL, opacity: 0.85 * (1 - fl) });
      // 오른쪽: 카메라와 시간 축
      const s = pop(u, 1.3); card(850, 120, 120, 80, { rx: 12, s, fill: SOFT });
      el('circle', { cx: 850, cy: 124, r: 22 * s, fill: PANEL, stroke: INK, 'stroke-width': 3 }); el('rect', { x: 815, y: 72, width: 26 * s, height: 10, rx: 3, fill: INK });
      sub(850, 192, '찍는 순간 한 장', fade(u, 1.6), { 'font-size': 14, fill: INK, 'font-weight': 700 });
      el('line', { x1: 60, y1: 330, x2: 900, y2: 330, stroke: GRID, 'stroke-width': 3 });
      el('circle', { cx: 300, cy: 330, r: 9 * pop(u, 1.5), fill: ACC });
      tx(300, 310, 'ps 실행', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.6) });
      el('line', { x1: 312, y1: 330, x2: lerp(312, 880, E(u, 1.9, 2.6)), y2: 330, stroke: OFF, 'stroke-width': 3, 'stroke-dasharray': '6 6' });
      tx(600, 362, '그 뒤의 변화는 다시 실행해야 보인다', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 2.0) });
      return; }
    if (k === 1 || k === 2) {
      const sets = k === 1 ? [[0, INFOBG], [1, INFOBG], [2, ACCBG], [3, ACCBG]] : [[4, WARNBG], [5, ACCBG], [6, INFOBG], [7, INFOBG]];
      psAux(c, { bands: sets, hot: true, boldCols: k === 1 ? [2, 3] : [4, 5, 6, 7] });
      if (k === 1) { const L = [['USER', '실행 사용자', 0], ['PID', '식별 번호', 1], ['%CPU', 'CPU 비율', 2], ['%MEM', 'RAM 비율', 3]];
        L.forEach(([a, b, i], n) => { const x = 110 + n * 180, s = pop(u, 0.9 + n * 0.2), cx0 = PS_COLS[i][1] + 14;
          grow(cx0, TY + RH * 4 + 16, x, 270, E(u, 0.8 + n * 0.2, 1.1 + n * 0.2), MUT, { plain: true, sw: 1.5 });
          card(x, 290, 160, 46, { rx: 10, s, stroke: i >= 2 ? ACC : INFO, text: a + '  ' + b, fs: 14, mono: false }); });
        tx(40, 360, 'nginx worker', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
        hbar(200, 346, 260, 12.0, 100, { u: E(u, 1.7, 2.3), text: '%CPU 12.0' }); hbar(560, 346, 260, 8.5, 100, { u: E(u, 1.8, 2.4), col: INFO, text: '%MEM 8.5' });
        sub(480, 402, '둘 다 비율이다. 차지한 메모리 양은 RSS 열이 말해 준다', fade(u, 2.2), { 'font-size': 14 }); return; }
      // k === 2 : VSZ 와 RSS 막대, TTY · STAT
      const g = E(u, 0.9, 1.9), W = 560;
      tx(40, 288, 'VSZ', { 'font-size': 15, 'font-weight': 800, fill: WARN, opacity: fade(u, 0.8) });
      el('rect', { x: 110, y: 272, width: W * g, height: 22, rx: 4, fill: WARNBG, stroke: WARN, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
      mono(110 + W * g + 10, 289, '1,048,576 KB ≈ 1 GB 예약', { 'font-size': 14, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.7) });
      tx(40, 330, 'RSS', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.0) });
      el('rect', { x: 110, y: 314, width: W * (130000 / 1048576) * g, height: 22, rx: 4, fill: ACC });
      mono(110 + W * (130000 / 1048576) + 12, 331, '130,000 KB ≈ 127 MB 실제 RAM', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.8) });
      pill(250, 386, 'TTY ?  →  터미널 없음 = 데몬', INFO, pop(u, 2.0), { fs: 14 });
      pill(640, 386, 'STAT Sl  →  상태 문자 + 접미사', INFO, pop(u, 2.2), { fs: 14 });
      return; }
    if (k === 3) { // ps -ef 와 프로세스 트리
      const CO = [['UID', 30], ['PID', 104], ['PPID', 164], ['C', 226], ['STIME', 254], ['TTY', 322], ['TIME', 384], ['CMD', 474]];
      mono(20, 38, '$ ps -ef | head', { 'font-size': 15, 'font-weight': 700, fill: ACC });
      el('rect', { x: 16, y: TY - 24, width: 586, height: RH * 3 + 12, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      band(164, TY - 18, 36, RH * 3 - 4, E(u, 0.5, 1.0), ACCBG);
      trow(TY, CO, CO.map((x) => x[0]), { fill: MUT, fw: 700, col: (i) => (i === 2 ? ACC : MUT) });
      [['root', '1', '0', '0', 'May18', '?', '00:00:08', '/sbin/init'], ['edgar', '1234', '1230', '0', '10:00', 'pts/0', '00:01:23', '/usr/bin/zsh']].forEach((r, i) =>
        trow(TY + RH * (i + 1), CO, r, { op: fade(u, 0.2 + i * 0.2), col: (j) => (j === 2 ? ACC : null), bold: (j) => j === 2 }));
      tx(30, 236, '%CPU 대신 PPID(부모 PID)가 보인다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.9) });
      tx(30, 262, 'ps -ef --forest로 부모-자식을 트리로 그릴 수 있다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.1) });
      // 트리: init → … → 1230 → fork → 1234 → exec zsh
      const X = 790;
      card(X, 64, 210, 40, { rx: 10, text: 'PID 1  /sbin/init', fs: 14.5, mono: true, s: pop(u, 0.4) });
      el('line', { x1: X, y1: 84, x2: X, y2: lerp(84, 132, E(u, 0.6, 1.0)), stroke: OFF, 'stroke-width': 2.5, 'stroke-dasharray': '4 5' });
      card(X, 152, 210, 40, { rx: 10, text: 'PID 1230  (부모)', fs: 14.5, mono: true, s: pop(u, 0.8), stroke: INK });
      const sp = E(u, 1.2, 1.8), cy = lerp(152, 262, sp);
      if (sp > 0) { el('line', { x1: X, y1: 172, x2: X, y2: cy - 20, stroke: ACC, 'stroke-width': 2.5 });
        tx(X - 60, 212, 'fork', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.8) });
        const ex = seg(u, 2.0, 2.4);
        card(X, cy, 210, 40, { rx: 10, text: ex < 0.5 ? 'PID 1234  (복사본)' : 'PID 1234  /usr/bin/zsh', fs: 14.5, mono: true, stroke: ACC, fill: ACCBG, color: ACC }); }
      if (u > 2.0) { pill(X, 322, 'exec: 프로그램을 zsh로 갈아 끼움', ACC, pop(u, 2.0), { fs: 13.5 }); }
      sub(X, 370, 'PID는 그대로, 내용만 바뀐다', fade(u, 2.3), { 'font-size': 14, fill: INK });
      return; }
    if (k === 4) { // --sort 로 줄이 다시 선다 + 옵션 여섯 개
      const CO = [['PID', 40], ['%CPU', 112], ['%MEM', 184], ['COMMAND', 256]], order = [2, 3, 1, 0];   // 원래 자리 → 정렬 뒤 자리
      mono(20, 38, '$ ps aux --sort=-%cpu | head', { 'font-size': 15, 'font-weight': 700, fill: ACC });
      el('rect', { x: 16, y: TY - 24, width: 400, height: RH * 5 + 12, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      trow(TY, CO, CO.map((x) => x[0]), { fill: MUT, fw: 700, col: (i) => (i === 1 ? ACC : MUT) });
      const m = E(u, 0.5, 1.5);
      PS_ROWS.forEach((r, i) => { const y = lerp(TY + RH * (i + 1), TY + RH * (order[i] + 1), m);
        trow(y, CO, [r[1], r[2], r[3], r[8]], { col: (j) => (j === 1 && i === 3 ? ACC : null), bold: (j) => j === 1 }); });
      const OPT = [['--forest', '부모-자식 트리'], ['| grep nginx', '이름으로 거르기'], ['-p 1234', 'PID 하나만'], ['--sort=-%cpu', 'CPU 큰 순'], ['--sort=-%mem', '메모리 큰 순'], ['-o pid,user,cmd', '열 직접 고르기']];
      OPT.forEach(([a, b], i) => { const y = 74 + i * 52, s = pop(u, 0.7 + i * 0.22), on = i === 3 || i === 4;
        card(680, y, 470 - 30, 42, { rx: 21, s, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, sw: on ? 2.2 : 1.5 });
        mono(480, y + 5, a, { 'font-size': 14.5, 'font-weight': 700, fill: on ? ACC : INK, opacity: s > 0.5 ? 1 : 0 });
        tx(880, y + 5, b, { 'font-size': 14, fill: MUT, 'text-anchor': 'end', opacity: s > 0.5 ? 1 : 0 }); });
      sub(216, 300, '정렬 두 개만 외워도 대부분 해결', fade(u, 2.0), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
      return; }
    // k === 5 : pgrep 과 상위 5개
    terminal(20, 40, 380, 150, [['$ pgrep nginx', null], ['2345', null], ['$ pgrep -f "python.*app.py"', null]], lerp(0, 3, E(u, 0.2, 1.4)), { title: 'PID만' });
    sub(210, 220, '이름으로 PID만 바로 얻는다', fade(u, 1.0), { 'font-size': 14.5, fill: INK, 'font-weight': 700 });
    const L = ['$ ps aux --sort=-%cpu | head -6', 'USER  PID   %CPU  COMMAND', 'www-data 2345 12.0 nginx: worker', 'edgar 1234  5.2  /usr/bin/zsh', 'root  1     0.0  /sbin/init', '…'];
    terminal(430, 40, 510, 232, L, lerp(0, 6, E(u, 0.6, 2.0)), { title: '상위 5개' });
    const br = fade(u, 2.0);
    el('path', { d: 'M918,104 h10 v150 h-10', fill: 'none', stroke: WARN, 'stroke-width': 2.5, opacity: br });
    tx(690, 304, 'head -6 = 머리글 1줄 + 프로세스 5줄', { 'font-size': 15, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: br });
    banner(480, 372, 'ps aux 한 장 + grep · sort 조합이 기본', pop(u, 2.3)); }

  // ---------- 2. top — 실시간 ----------
  const TOP = [
    ['top - 10:15:32 up 5 days,  2:43,  3 users,  load average: ', ['0.45, 0.32, 0.28', null]],
    ['Tasks: 245 total,   2 running, 243 sleeping,   0 stopped,   0 zombie'],
    ['%Cpu(s):  4.5 us,  1.2 sy,  0.0 ni, 94.0 id,  0.3 wa,  0.0 hi,  0.0 si,  0.0 st'],
    ['MiB Mem :  15823.0 total,   2048.0 free,   8192.0 used,   5583.0 buff/cache'],
    ['MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   7234.0 avail Mem'],
  ];
  const PROC = [[' 5678', 'edgar   ', '4194304', '524288', ' 45.2', ' 3.2', '12:34.56', 'java'], [' 1234', 'www-data', '1048576', '130000', ' 12.0', ' 0.8', ' 5:42.10', 'nginx'], [' 4321', 'postgres', ' 524288', ' 65000', '  3.5', ' 0.4', ' 2:11.34', 'postgres']];
  const TX = 28, TY0 = 66, LH = 23;
  function topScreen(c, o) { o = o || {}; const { u } = c, per = o.period || 3;
    scr(12, 20, 676, 300, 'top');
    // 갱신 고리: 한 바퀴 = 갱신 주기
    const fr = (o.fast ? (c.u % per) / per : (c.u % 3) / 3);
    clock(660, 38, 11, fr, ACC); mono(640, 43, o.fast ? '1s' : '3s', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'end', 'font-weight': 700 });
    const show = o.head ?? 5;
    TOP.slice(0, Math.ceil(show)).forEach((ln, i) => { const op = i === Math.ceil(show) - 1 && show % 1 ? show % 1 : 1, hi = (o.hl || {})[i];
      const parts = hi ? hi : ln.map((p) => (typeof p === 'string' ? p : [p[0], ACC, { 'font-weight': 700 }]));
      sline(TX, TY0 + i * LH, parts, op); });
    if (o.rows) { const hcol = o.sortMem ? 5 : 4;
      sline(TX, TY0 + 6 * LH, ['  PID USER      PR  NI    VIRT    RES    SHR S  ', ['%CPU', hcol === 4 ? ACC : TERM, { 'font-weight': 700 }], '  ', ['%MEM', hcol === 5 ? ACC : TERM, { 'font-weight': 700 }], '     TIME+ COMMAND'], 1);
      PROC.slice(0, Math.ceil(o.rows)).forEach((p, i) => { const res = o.res ? [p[3], WARN, { 'font-weight': 700 }] : p[3];
        sline(TX, TY0 + (7 + i) * LH, [p[0] + ' ' + p[1] + '  20   0 ' + p[2] + ' ', res, '  12000 S  ', [p[4], i === 0 ? ACC : TERM, { 'font-weight': i === 0 ? 700 : 400 }], '  ' + p[5] + '  ' + p[6] + ' ' + p[7]], i === Math.ceil(o.rows) - 1 && o.rows % 1 ? o.rows % 1 : 1); }); } }
  const RX = 708;   // 오른쪽 이름표 자리
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { const h = lerp(0, 5, E(u, 0.2, 2.0)); topScreen(c, { head: h });
      ['① 켜진 지 5일 · 사용자 3', '② load average 세 숫자', '③ CPU 시간 비율', '④ 메모리', '⑤ swap'].forEach((s, i) => {
        const op = fade(u, 0.4 + i * 0.36); tx(RX, TY0 + i * LH + 1, s, { 'font-size': 14, 'font-weight': 700, fill: i === 1 ? ACC : INK, opacity: op }); });
      tx(RX, 210, '위 다섯 줄 = 시스템 전체', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 2.1) });
      tx(RX, 236, '3초마다 다시 그린다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.3) });
      banner(350, 372, 'SSH 접속 직후 위 다섯 줄부터 읽는다', pop(u, 2.4)); return; }
    if (k === 1) { topScreen(c, { rows: lerp(0, 3, E(u, 0.2, 1.2)), res: u > 1.4 });
      tx(RX, 226, 'RES 524288 KB', { 'font-size': 15, 'font-weight': 800, fill: WARN, class: 'mono', opacity: fade(u, 1.4) });
      tx(RX, 250, '= ps의 RSS (실메모리)', { 'font-size': 14, fill: INK, opacity: fade(u, 1.6) });
      tx(RX, 66, '%CPU 큰 순으로', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.4) });
      tx(RX, 90, '저절로 줄 선다', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.5) });
      [['java', 45.2], ['nginx', 12.0], ['postgres', 3.5]].forEach(([n, v], i) => { const y = 352 + i * 22;
        mono(110, y + 4, n, { 'font-size': 14, 'text-anchor': 'end', fill: i ? INK : ACC, 'font-weight': 700, opacity: fade(u, 1.8) });
        hbar(122, y - 9, 380, v, 50, { u: E(u, 1.8 + i * 0.15, 2.5), col: i ? OFF : ACC, text: v.toFixed(1) + '%', h: 15 }); });
      return; }
    if (k === 2) { topScreen(c, { hl: {
        0: ['top - 10:15:32 up 5 days,  2:43,  3 users,  load average: ', ['0.45, 0.32, 0.28', ACC, { 'font-weight': 700 }]],
        2: ['%Cpu(s):  4.5 us,  1.2 sy,  0.0 ni, 94.0 id,  ', ['0.3 wa', WARN, { 'font-weight': 700 }], ',  0.0 hi,  0.0 si,  0.0 st'],
        4: ['MiB Swap:   2048.0 total,   2048.0 free,      ', ['0.0 used', GOOD, { 'font-weight': 700 }], '.   7234.0 avail Mem'] } });
      // load 세 막대
      const L = [['1분', 0.45], ['5분', 0.32], ['15분', 0.28]];
      L.forEach(([n, v], i) => { const x = RX + 20 + i * 76, hh = 120 * v * E(u, 0.3 + i * 0.15, 1.0 + i * 0.15);
        el('rect', { x: x - 18, y: 190 - hh, width: 36, height: hh, rx: 4, fill: ACC, opacity: 0.85 });
        mono(x, 182 - 120 * v, v.toFixed(2), { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, fill: ACC, opacity: fade(u, 1.0 + i * 0.15) });
        tx(x, 212, n, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT }); });
      el('line', { x1: RX - 4, y1: 190, x2: RX + 200, y2: 190, stroke: MUT, 'stroke-width': 1.5 });
      tx(RX, 66, 'load average', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.2) });
      // CPU 쌓인 막대: us sy id wa
      tx(30, 352, '%Cpu', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      stack(90, 338, 600, 20, [[4.5, ACC], [1.2, BAD], [94.0, SOFT], [0.3, WARN]], 100, E(u, 1.3, 2.1));
      [['us 4.5 사용자', ACC, 90], ['sy 1.2 커널', BAD, 250], ['id 94.0 쉼', MUT, 420], ['wa 0.3 IO 대기', WARN, 560]].forEach(([s, col, x], i) =>
        tx(x, 382, s, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: fade(u, 1.8 + i * 0.12) }));
      pill(830, 350, 'swap 0 사용 = 좋음', GOOD, pop(u, 2.3), { fs: 14 }); return; }
    if (k === 3) { // P · M · k · 1
      const at = [0.3, 0.9, 1.5, 2.1], on = at.map((a) => u >= a && u < a + 0.5), last = at.filter((a) => u >= a).length - 1;
      topScreen(c, { rows: 3, sortMem: last >= 1 });
      [['P', 'CPU 순'], ['M', '메모리 순'], ['k', 'kill'], ['1', '코어별'], ['q', '나가기']].forEach(([s, l], i) =>
        keycap(RX + 26 + (i % 3) * 78, 92 + Math.floor(i / 3) * 110, s, i < 4 && on[i], { label: l }));
      const msg = ['P: %CPU 열 기준 정렬 (기본)', 'M: %MEM 열 기준으로 다시 정렬', 'k: PID를 묻고 시그널을 보낸다', '1: %Cpu 줄이 코어마다 한 줄로'][Math.max(0, last)];
      if (last >= 0) tx(350, 370, msg, { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC });
      return; }
    if (k === 4) { // 옵션: -d 1 로 갱신이 빨라진다
      topScreen(c, { rows: 3, fast: u > 1.0, period: 1 });
      [['-u edgar', '이 사용자만'], ['-p 1234,5678', '이 PID만'], ['-d 1', '1초마다 갱신'], ['-n 1 -b', '한 번 찍고 끝']].forEach(([a, b], i) => { const y = 70 + i * 50, s = pop(u, 0.3 + i * 0.3), on = (i === 2 && u > 1.0) || (i === 3 && u > 1.9);
        card(RX + 112, y, 220, 40, { rx: 20, s, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL });
        mono(RX + 14, y + 5, a, { 'font-size': 14, 'font-weight': 700, fill: on ? ACC : INK, opacity: s > 0.5 ? 1 : 0 });
        tx(RX + 212, y + 5, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: s > 0.5 ? 1 : 0 }); });
      // -n 1 -b: 종이 한 장이 나온다
      const p = E(u, 1.9, 2.6); if (p > 0) { const y = lerp(300, 336, p);
        el('rect', { x: RX + 20, y, width: 200, height: 60, rx: 4, fill: PANEL, stroke: INK, 'stroke-width': 1.8 });
        [0, 1, 2].forEach((j) => el('line', { x1: RX + 34, y1: y + 16 + j * 14, x2: RX + 200 - j * 30, y2: y + 16 + j * 14, stroke: OFF, 'stroke-width': 3 }));
        mono(RX + 120, y + 78, 'top -n 1 -b > top.txt', { 'font-size': 13.5, 'text-anchor': 'middle', fill: INK, opacity: p }); }
      tx(350, 372, u > 1.0 ? '갱신 고리가 3초 → 1초로 빨라졌다' : '기본 갱신 주기는 3초', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: u > 1.0 ? ACC : MUT });
      return; }
    // k === 5 : load 는 코어 수 기준
    tx(40, 48, 'load = 실행 중(R) + 기다리는(D) 작업 수의 평균', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.1) });
    const cores = 4, x0 = 140, lw = 300;
    tx(40, 84, '4코어 서버', { 'font-size': 15, 'font-weight': 700, fill: MUT, opacity: fade(u, 0.2) });
    const lv = u < 1.4 ? 0.45 * E(u, 0.3, 1.1) : lerp(0.45, 4.0, E(u, 1.4, 2.1));
    for (let i = 0; i < cores; i++) { const y = 104 + i * 40, f = clamp(lv - i);
      tx(x0 - 14, y + 20, '코어 ' + (i + 1), { 'font-size': 14, 'text-anchor': 'end', fill: MUT });
      el('rect', { x: x0, y, width: lw, height: 28, rx: 6, fill: SOFT, stroke: GRID });
      if (f > 0) el('rect', { x: x0, y, width: lw * f, height: 28, rx: 6, fill: lv >= 3.99 ? WARN : ACC, opacity: 0.85 }); }
    mono(x0 + lw + 20, 186, 'load ' + lv.toFixed(2), { 'font-size': 20, 'font-weight': 800, fill: lv >= 3.99 ? WARN : ACC });
    mono(x0 + lw + 20, 212, '= 4코어의 ' + Math.round((lv / 4) * 100) + '%', { 'font-size': 15, fill: INK, 'font-weight': 700 });
    tx(40, 300, '코어 수를 넘으면 그만큼 줄을 서서 기다린다', { 'font-size': 15, fill: MUT, opacity: fade(u, 2.2) });
    // 추세: 1분 vs 15분
    const ax = axes(640, 92, 260, 150, { x: [0, 2], y: [0, 0.5], yt: [0, 0.25, 0.5] });
    const pts = [[0, 0.28], [1, 0.32], [2, 0.45]];
    line(ax, pts, E(u, 0.4, 1.4), ACC); if (u > 1.0) pts.forEach(([a, b]) => el('circle', { cx: ax.X(a), cy: ax.Y(b), r: 5, fill: ACC }));
    ['15분', '5분', '1분'].forEach((s, i) => tx(ax.X(i), 268, s, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT }));
    tx(770, 78, '0.28 → 0.32 → 0.45', { 'font-size': 14, class: 'mono', 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.2) });
    tx(770, 304, '1분 > 15분 이면 늘어나는 중', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
    tx(770, 328, '1분 < 15분 이면 줄어드는 중', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.7) });
    banner(480, 382, '4코어에서 load 4.0이면 꽉 찬 것', pop(u, 2.4)); }

  // ---------- 3. htop ----------
  // htop 비슷한 밝은 화면 (막대 길이는 예시)
  function htopScreen(c, o) { o = o || {}; const x = 16, y = 20, w = 620, h = 330;
    el('rect', { x, y, width: w, height: h, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: o.op ?? 1 });
    if ((o.op ?? 1) < 0.2) return;
    const cpu = [[0.30, 0.12], [0.22, 0.30], [0.45, 0.06], [0.15, 0.08]];
    cpu.forEach(([us, sy], i) => { const yy = y + 18 + i * 22;
      mono(x + 14, yy + 13, String(i), { 'font-size': 13.5, fill: MUT });
      el('rect', { x: x + 34, y: yy, width: 240, height: 15, rx: 3, fill: SOFT, stroke: GRID });
      el('rect', { x: x + 34, y: yy, width: 240 * us, height: 15, fill: GOOD, opacity: 0.85 }); el('rect', { x: x + 34 + 240 * us, y: yy, width: 240 * sy, height: 15, fill: BAD, opacity: 0.85 }); });
    tx(x + 14, y + 124, 'Mem', { 'font-size': 13.5, fill: MUT }); el('rect', { x: x + 52, y: y + 112, width: 222, height: 15, rx: 3, fill: SOFT, stroke: GRID });
    el('rect', { x: x + 52, y: y + 112, width: 222 * 0.23, height: 15, fill: GOOD, opacity: 0.85 }); el('rect', { x: x + 52 + 222 * 0.23, y: y + 112, width: 222 * 0.05, height: 15, fill: INFO, opacity: 0.85 }); el('rect', { x: x + 52 + 222 * 0.28, y: y + 112, width: 222 * 0.62, height: 15, fill: WARN, opacity: 0.85 });
    tx(x + 300, y + 34, 'Tasks · Load average · Uptime', { 'font-size': 13.5, fill: MUT });
    tx(x + 300, y + 56, '(오른쪽 위 요약)', { 'font-size': 13.5, fill: OFF });
    tx(x + w - 14, y + 124, '예시 화면', { 'font-size': 13.5, fill: OFF, 'text-anchor': 'end' });
    // 목록
    el('rect', { x: x + 2, y: y + 140, width: w - 4, height: 22, fill: o.headCol || GOODBG });
    mono(x + 14, y + 156, '  PID USER     CPU% MEM%  Command', { 'font-size': 13.5, 'font-weight': 700, fill: INK });
    const tree = o.tree || 0, rows = [['3001', 'chrome', 0], ['3010', 'chrome --type=renderer', 1], ['3011', 'chrome --type=gpu-process', 1], ['5678', 'java', 0], ['1234', 'nginx: master', 0], ['2345', 'nginx: worker', 1]];
    rows.forEach(([pid, cmd, lv], i) => { const yy = y + 182 + i * 22, ind = lv * 26 * tree;
      mono(x + 14, yy, pid.padStart(5) + ' edgar', { 'font-size': 13.5, fill: INK });
      if (lv && tree > 0) mono(x + 236, yy, '└─', { 'font-size': 13.5, fill: ACC, opacity: tree });
      mono(x + 236 + ind, yy, cmd, { 'font-size': 13.5, fill: lv && tree > 0.5 ? ACC : INK }); });
    // 함수 키 줄
    const F = ['F1Help', 'F2Setup', 'F3Search', 'F4Filter', 'F5Tree', 'F6SortBy', 'F9Kill', 'F10Quit'];
    let fx = x + 8; F.forEach((s, i) => { const hot = (o.fk || []).includes(i), wv = tw(s, 13.5) + 8;
      el('rect', { x: fx, y: y + h - 28, width: wv, height: 22, rx: 3, fill: hot ? ACC : SOFT });
      mono(fx + 4, y + h - 12, s, { 'font-size': 13.5, fill: hot ? PANEL : INK, 'font-weight': hot ? 700 : 400 }); fx += wv + 4; }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { const L = [['$ sudo apt install htop', 'Ubuntu / Debian'], ['$ sudo dnf install htop', 'RHEL / Fedora'], ['$ brew install htop', 'macOS']];
      L.forEach(([a, b], i) => { const y = 70 + i * 70, s = pop(u, 0.3 + i * 0.35);
        card(300, y, 520, 52, { rx: 10, s, fill: SOFT, stroke: GRID });
        mono(60, y + 6, a.slice(0, Math.round(a.length * E(u, 0.4 + i * 0.35, 0.9 + i * 0.35))), { 'font-size': 16, 'font-weight': 700, fill: INK });
        tx(540, y + 6, b, { 'font-size': 14, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 0.8 + i * 0.35) }); });
      tx(300, 300, '기본으로 깔려 있지 않다', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.6) });
      const s = pop(u, 1.9); card(780, 190, 260 * s, 200 * s, { rx: 10, stroke: INK, sw: 2 });
      if (s > 0.6) { mono(780, 120, '$ htop', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
        [0, 1, 2, 3].forEach((i) => { el('rect', { x: 680, y: 140 + i * 20, width: 200, height: 12, rx: 3, fill: SOFT }); el('rect', { x: 680, y: 140 + i * 20, width: [70, 110, 50, 140][i] * E(u, 2.0, 2.6), height: 12, rx: 3, fill: GOOD, opacity: 0.85 }); });
        sub(780, 250, '설치 뒤 실행', 1, { 'font-size': 14 }); }
      return; }
    if (k === 1) { htopScreen(c, { tree: E(u, 1.6, 2.2) });
      const F = [['컬러', 120], ['마우스 클릭', 160], ['가로 스크롤', 200], ['코어별 CPU 바', 70], ['트리뷰', 255], ['F키 메뉴', 330]];
      F.forEach(([s, y], i) => { const sc = pop(u, 0.3 + i * 0.25), on = i === 3 || i === 4;
        pill(800, 56 + i * 52, s, on ? ACC : INK, sc, { fs: 15 });
        grow(800 - tw(s, 15) / 2 - 16, 56 + i * 52, 640, y, E(u, 0.5 + i * 0.25, 0.9 + i * 0.25), on ? ACC : OFF, { plain: true, sw: 1.5 }); });
      tx(326, 395, '긴 명령줄도 잘리지 않고 끝까지 보인다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 2) { const at = [0.3, 1.0, 1.7, 2.3], cur = at.filter((a) => u >= a).length - 1, idx = [4, 5, 6, 7];
      htopScreen(c, { fk: cur >= 0 ? [idx[cur]] : [], tree: cur >= 0 ? 1 : 0 });
      const D = [['F5', '트리뷰 켜고 끄기', '부모 아래로 자식이 들여쓰기 된다'], ['F6', '정렬 열 고르기', 'CPU% · MEM% · TIME …'], ['F9', 'kill', '시그널을 골라서 보낸다'], ['F10', '나가기', 'q도 된다']];
      D.forEach(([a, b, d], i) => { const y = 66 + i * 76, on = i === cur, op = u >= at[i] ? 1 : 0.25;
        card(800, y, 270, 64, { rx: 10, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, sw: on ? 2.5 : 1.5, op });
        mono(680, y + 1, a, { 'font-size': 17, 'font-weight': 800, fill: on ? ACC : INK, opacity: op });
        tx(728, y - 4, b, { 'font-size': 15, 'font-weight': 700, opacity: op }); tx(728, y + 18, d, { 'font-size': 13.5, fill: MUT, opacity: op }); });
      tx(326, 395, '외우지 않아도 화면 맨 아래에 늘 적혀 있다', { 'font-size': 15, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.5) }); return; }
    if (k === 3) { // CPU 바 색
      tx(40, 52, 'CPU 바 한 줄을 크게', { 'font-size': 16, 'font-weight': 800 });
      const segs = [[0.06, INFO, '파랑', '낮은 우선순위 (nice > 0)'], [0.34, GOOD, '초록', '사용자 코드 (user)'], [lerp(0.12, 0.42, E(u, 1.8, 2.5)), BAD, '빨강', '커널 (system)'], [0.05, ACC, '청록', '가상화 대기 (steal)']];
      let x = 60; const W = 840, g = E(u, 0.2, 1.2);
      el('rect', { x: 60, y: 76, width: W, height: 44, rx: 6, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
      segs.forEach(([v, col], i) => { const ww = W * v * clamp(g * 4 - i); if (ww > 0) el('rect', { x, y: 76, width: ww, height: 44, fill: col, opacity: 0.85 }); x += W * v * clamp(g * 4 - i); });
      segs.forEach(([, col, n, d], i) => { const y = 170 + i * 46, op = fade(u, 0.6 + i * 0.25);
        el('rect', { x: 80, y: y - 16, width: 26, height: 20, rx: 4, fill: col, opacity: op });
        tx(120, y, n, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: op }); tx(180, y, d, { 'font-size': 15, opacity: op }); });
      tx(560, 196, '빨강이 커지면', { 'font-size': 17, 'font-weight': 800, fill: BAD, opacity: fade(u, 2.0) });
      tx(560, 224, '시스템 콜 · IO 쪽을 먼저 의심', { 'font-size': 15, opacity: fade(u, 2.2) });
      sub(480, 400, '막대 길이는 예시. 상세 모드에서는 IRQ · IO 대기 색이 더 붙는다', fade(u, 2.4)); return; }
    if (k === 4) { // 메모리 바 착시
      tx(40, 52, 'Mem 바', { 'font-size': 16, 'font-weight': 800 });
      const W = 840, g = E(u, 0.2, 1.3), parts = [[0.23, GOOD, '초록 = 사용 중'], [0.05, INFO, '파랑 = 버퍼'], [0.62, WARN, '주황 = 캐시']];
      el('rect', { x: 60, y: 76, width: W, height: 44, rx: 6, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
      let x = 60; parts.forEach(([v, col]) => { el('rect', { x, y: 76, width: W * v * g, height: 44, fill: col, opacity: 0.85 }); x += W * v * g; });
      mono(60 + W * 0.9 * g + 10, 104, '90%', { 'font-size': 18, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.2) });
      tx(480, 200, '거의 꽉 찼다?', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.3) });
      const h = fade(u, 1.8); el('rect', { x: 60 + W * 0.28, y: 72, width: W * 0.62, height: 52, rx: 6, fill: 'none', stroke: GOOD, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: h });
      tx(60 + W * 0.59, 150, '캐시는 필요하면 바로 비워 준다', { 'font-size': 15, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: h });
      parts.forEach(([, col, s], i) => tx(120 + i * 260, 240, s, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: fade(u, 0.8 + i * 0.2) }));
      banner(480, 330, '실제로 쓰는 양은 초록 부분뿐', pop(u, 2.3)); return; }
    if (k === 5) { // free -h
      const L = ['$ free -h', '        total   used   free  shared  buff/cache  available', 'Mem:     15Gi  3.5Gi  2.1Gi   128Mi       9.4Gi       11Gi', 'Swap:   2.0Gi     0B  2.0Gi'];
      terminal(20, 20, 640, 132, L, lerp(0, 4, E(u, 0.2, 1.0)), { fs: 14 });
      const W = 760, x0 = 80, y = 210, g = E(u, 1.0, 1.8);
      stack(x0, y, W, 34, [[3.5, GOOD], [9.4, WARN], [2.1, SOFT]], 15, g);
      mono(x0 + W * 3.5 / 15 / 2, y + 22, 'used 3.5', { 'font-size': 14, 'text-anchor': 'middle', fill: PANEL, 'font-weight': 700, opacity: fade(u, 1.6) });
      mono(x0 + W * (3.5 + 4.7) / 15, y + 22, 'buff/cache 9.4', { 'font-size': 14, 'text-anchor': 'middle', fill: PANEL, 'font-weight': 700, opacity: fade(u, 1.7) });
      mono(x0 + W * (12.9 + 1.05) / 15, y + 22, 'free 2.1', { 'font-size': 14, 'text-anchor': 'middle', fill: INK, opacity: fade(u, 1.8) });
      const b = E(u, 1.9, 2.4), bx0 = x0 + W * 3.5 / 15 + 6, bx1 = x0 + W - 2;
      el('path', { d: `M${bx0},${y + 46} v12 H${lerp(bx0, bx1, b)} v-12`, fill: 'none', stroke: ACC, 'stroke-width': 3, opacity: b > 0 ? 1 : 0 });
      tx((bx0 + bx1) / 2, y + 84, 'available 11Gi = 지금 바로 쓸 수 있는 양', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      tx(x0 + 10, y + 130, 'free 2.1Gi만 보면 모자라 보이지만, 판단 기준은 available이다', { 'font-size': 15, fill: MUT, opacity: fade(u, 2.4) }); return; }
    // k === 6 : 실무 진단 순서
    card(110, 200, 150, 60, { rx: 12, text: 'SSH 접속', fs: 16, s: pop(u, 0.2) });
    grow(186, 200, 262, 200, E(u, 0.4, 0.7), INK);
    card(340, 200, 150, 60, { rx: 12, text: 'htop 1차 진단', fs: 16, stroke: ACC, color: ACC, fill: ACCBG, s: pop(u, 0.6) });
    const R2 = [['load > 코어 수', '어떤 작업이 몰렸나 조사'], ['CPU 95% 고정', '폭주 프로세스 의심'], ['swap 사용이 늘어남', '메모리 부족']];
    R2.forEach(([a, b], i) => { const y = 80 + i * 120, s = pop(u, 1.0 + i * 0.4);
      grow(416, 200, 520, y, E(u, 0.9 + i * 0.4, 1.2 + i * 0.4), MUT);
      card(640, y, 230, 56, { rx: 10, text: a, fs: 15, stroke: WARN, s });
      grow(756, y, 790, y, E(u, 1.3 + i * 0.4, 1.5 + i * 0.4), MUT);
      tx(800, y + 5, b, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4 + i * 0.4) }); }); }

  // ---------- 4. 핵심 열 깊게 ----------
  function stateNode(cx, cy, s, name, col, sc, o) { o = o || {}; const g = R.G(cx, cy, sc ?? 1);
    el('circle', { cx: 0, cy: 0, r: 30, fill: o.fill || PANEL, stroke: col, 'stroke-width': 3 }, g);
    tx(0, 9, s, { 'font-size': 26, 'font-weight': 800, 'text-anchor': 'middle', fill: col, class: 'mono' }, g);
    tx(0, 52, name, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: col }, g); }
  function arc(x1, y1, x2, y2, bend, u, col, label, lop) { if (u <= 0) return; const mx = (x1 + x2) / 2 + bend[0], my = (y1 + y2) / 2 + bend[1];
    const n = 24, pts = []; for (let i = 0; i <= n * clamp(u); i++) { const s = i / n; pts.push([(1 - s) * (1 - s) * x1 + 2 * (1 - s) * s * mx + s * s * x2, (1 - s) * (1 - s) * y1 + 2 * (1 - s) * s * my + s * s * y2]); }
    el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: col, 'stroke-width': 2.2, 'marker-end': u > 0.98 ? (col === BAD ? 'url(#ra-ahr)' : col === ACC ? 'url(#ra-ahb)' : 'url(#ra-ah)') : null });
    if (label && u > 0.9) tx(0.25 * x1 + 0.5 * mx + 0.25 * x2, 0.25 * y1 + 0.5 * my + 0.25 * y2, label, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', fill: col, opacity: lop ?? 1 }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { // 8코어 격자, 250%
      tx(40, 48, '%CPU 100% = 코어 하나를 꽉 채움', { 'font-size': 17, 'font-weight': 800 });
      const v = lerp(0, 2.5, E(u, 0.4, 1.8));
      for (let i = 0; i < 8; i++) { const x = 60 + (i % 4) * 120, y = 80 + Math.floor(i / 4) * 120, f = clamp(v - i);
        el('rect', { x, y, width: 100, height: 100, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 2 });
        if (f > 0) el('rect', { x, y: y + 100 * (1 - f), width: 100, height: 100 * f, rx: 10, fill: ACC, opacity: 0.85 });
        mono(x + 50, y + 56, 'CPU' + i, { 'font-size': 14, 'text-anchor': 'middle', fill: f > 0.55 ? PANEL : MUT, 'font-weight': 700 }); }
      mono(620, 120, 'edgar 1234', { 'font-size': 15, fill: MUT });
      mono(620, 160, Math.round(v * 100) + '%', { 'font-size': 34, 'font-weight': 800, fill: ACC });
      tx(620, 196, '= ' + v.toFixed(1) + ' 코어 사용', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      tx(620, 250, '8코어면 상한 800%', { 'font-size': 16, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.9) });
      tx(620, 276, '250 / 800 = 전체의 31%', { 'font-size': 15, class: 'mono', opacity: fade(u, 2.1) });
      sub(300, 340, '표시 기준: top · htop 기본(Irix 모드)도 코어당 100%', fade(u, 2.3), { 'font-size': 14 }); return; }
    if (k === 1) { // VSZ 와 RSS
      tx(40, 48, '가상 주소 공간 (VSZ 8GB)', { 'font-size': 16, 'font-weight': 800, fill: WARN });
      const x0 = 40, W = 640, g = E(u, 0.2, 1.0);
      el('rect', { x: x0, y: 64, width: W * g, height: 70, rx: 8, fill: WARNBG, stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '6 5' });
      [['코드', 0.03], ['데이터', 0.08], ['라이브러리 매핑', 0.25], ['예약만 한 힙', 0.55], ['스택', 0.92]].forEach(([s, f], i) =>
        tx(x0 + W * f + 6, 90, s, { 'font-size': 13.5, fill: WARN, 'font-weight': 600, opacity: fade(u, 0.6 + i * 0.12) }));
      // 실제로 쓰인 페이지 (전체의 1/8)
      const pages = [0.02, 0.05, 0.09, 0.12, 0.3, 0.33, 0.58, 0.6, 0.62, 0.95];
      pages.forEach((f, i) => { const op = fade(u, 1.0 + i * 0.06); el('rect', { x: x0 + W * f, y: 104, width: W / 80 * 1.0, height: 22, rx: 2, fill: ACC, opacity: op }); });
      tx(40, 166, '진하게 칠한 칸만 실제 RAM에 올라 있다', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.5) });
      // RAM
      card(820, 110, 180, 120, { rx: 10, stroke: ACC, sw: 2.5, s: pop(u, 0.8) }); lbl(820, 70, 'RAM', fade(u, 0.9), { fill: ACC });
      const fill = E(u, 1.6, 2.4); el('rect', { x: 740, y: 160 - 90 * fill * 0.5, width: 160, height: 90 * fill * 0.5, rx: 6, fill: ACC, opacity: 0.8 });
      for (let i = 0; i < 4; i++) dot([[x0 + W * pages[i * 2], 115], [730, 140]], seg(u, 1.4 + i * 0.15, 2.0 + i * 0.15), ACC, 5);
      mono(820, 200, 'RSS 1GB', { 'font-size': 18, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      tx(480, 262, 'Java VM이 8GB 주소를 잡아도 실제로 먹은 건 1GB', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      banner(480, 340, 'VSZ가 커도 놀라지 말고 RSS를 본다', pop(u, 2.5)); return; }
    if (k === 2) { // 실제 STAT 출력
      const L = ['$ ps -eo pid,stat,comm | head', '  PID STAT COMMAND', '    1 Ss   /sbin/init', '  142 I<   [kworker]', ' 1234 S+   bash', ' 5678 R+   python', ' 9999 Z    [defunct]'];
      terminal(16, 20, 420, 210, L, lerp(0, 7, E(u, 0.2, 1.4)), { fs: 14.5 });
      zone(456, 20, 488, 290, 'WSL Ubuntu에서 직접 만든 상태', { fill: SOFT });
      const W = [['sleep 300 &', 'S+', '잠자며 기다림', INFO], ['kill -STOP <pid>', 'T+', '멈춤', WARN], ['while :; do :; done &', 'R+', '%CPU 100', ACC], ['fork 뒤 wait 안 한 자식', 'Z+', '[python3] <defunct>', BAD]];
      W.forEach(([a, s, d, col], i) => { const y = 74 + i * 56, op = fade(u, 1.2 + i * 0.3);
        mono(474, y, a, { 'font-size': 14, fill: INK, opacity: op });
        mono(474, y + 24, 'STAT ' + s, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: op });
        tx(600, y + 24, d, { 'font-size': 14, fill: MUT, opacity: op }); });
      sub(700, 330, 'PID · 시각은 환경마다 다르다 (예시)', fade(u, 2.3));
      tx(226, 270, '상태 문자 + 접미사가 붙어 나온다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(226, 296, '9999는 좀비(Z)', { 'font-size': 15, fill: BAD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); return; }
    if (k === 3) { // 상태 기계
      const P = { R: [480, 200], S: [200, 110], D: [200, 300], T: [760, 110], Z: [760, 300] };
      stateNode(...P.R, 'R', '실행 / 실행 대기', ACC, pop(u, 0.1));
      arc(P.R[0] - 30, P.R[1] - 16, P.S[0] + 30, P.S[1] + 6, [0, -30], E(u, 0.3, 0.7), INFO, '이벤트 기다림');
      stateNode(...P.S, 'S', '잠 (깨울 수 있음)', INFO, pop(u, 0.5));
      arc(P.R[0] - 30, P.R[1] + 16, P.D[0] + 30, P.D[1] - 6, [0, 30], E(u, 0.8, 1.2), BAD, '디스크 · NFS 대기');
      stateNode(...P.D, 'D', '깨울 수 없는 잠', BAD, pop(u, 1.0), { fill: BADBG });
      arc(P.R[0] + 30, P.R[1] - 16, P.T[0] - 30, P.T[1] + 6, [0, -30], E(u, 1.3, 1.7), WARN, 'SIGSTOP · Ctrl+Z');
      stateNode(...P.T, 'T', '멈춤', WARN, pop(u, 1.5));
      arc(P.R[0] + 30, P.R[1] + 16, P.Z[0] - 30, P.Z[1] - 6, [0, 30], E(u, 1.8, 2.2), BAD, '종료, 부모가 wait 전');
      stateNode(...P.Z, 'Z', '좀비', BAD, pop(u, 2.0), { fill: BADBG });
      tx(480, 404, '정상은 R과 S. D와 Z가 보이면 파고든다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.4) }); return; }
    if (k === 4) { // 접미사 조립
      tx(40, 48, '상태 문자 뒤에 접미사가 붙는다', { 'font-size': 17, 'font-weight': 800 });
      const SUF = [['s', '세션 리더', 'Ss  /sbin/init'], ['+', '포그라운드', 'S+  bash'], ['l', '멀티스레드', 'Sl  nginx: worker'], ['N', '낮은 우선순위 (nice > 0)', 'SN'], ['<', '높은 우선순위 (nice < 0)', 'I<  [kworker]']];
      SUF.forEach(([s, d, ex], i) => { const y = 90 + i * 60, a = 0.3 + i * 0.38, m = E(u, a, a + 0.4);
        card(90, y, 52, 46, { rx: 8, text: ex[0] === 'I' ? 'I' : 'S', fs: 22, mono: true, stroke: INFO, color: INFO, s: pop(u, a - 0.1) });
        card(lerp(260, 150, m), y, 46, 46, { rx: 8, text: s, fs: 22, mono: true, stroke: ACC, color: ACC, fill: ACCBG, s: pop(u, a) });
        tx(200, y + 6, d, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, a + 0.3) });
        mono(560, y + 6, ex, { 'font-size': 15, fill: MUT, opacity: fade(u, a + 0.35) }); });
      return; }
    // k === 5 : D 와 Z 는 대처가 다르다
    zone(20, 24, 450, 330, 'D 상태: 커널 안에서 IO를 기다림', { fill: BADBG, color: BAD });
    zone(490, 24, 450, 330, 'Z 상태: 이미 끝난 껍데기', { fill: SOFT, color: BAD });
    // D: 프로세스 ↔ 디스크 사이 자물쇠
    card(110, 140, 120, 56, { rx: 10, text: 'stuck-job\nD', fs: 15, stroke: BAD, color: BAD, mono: true });
    R.dbIcon(360, 140, 'NFS · 디스크', { stroke: MUT, s: 0.8 });
    R.lock(235, 140, true, BAD, 1.1);
    const ka = seg(u, 0.4, 1.2); if (ka > 0 && ka < 1) { const x = ka < 0.6 ? lerp(110, 110, 0) : 110; fly(110, 300, 110, 180, ka * 1.6, 'kill -9', { fill: BAD }); }
    if (u > 1.2) { tx(110, 230, '대기 중이라 시그널을 못 받는다', { 'font-size': 14, 'font-weight': 700, fill: BAD, 'text-anchor': 'start', opacity: fade(u, 1.2) }); }
    tx(40, 300, '해결: 디바이스 · 마운트 복구 (대개 재부팅)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
    // Z: 부모 → 좀비, 부모 정리 → init 이 거둔다
    const kp = E(u, 1.0, 1.6), gone = E(u, 2.0, 2.6);
    card(600, 100, 140, 50, { rx: 10, text: '부모 PID', fs: 15, mono: false, stroke: kp > 0.5 ? OFF : INK, color: kp > 0.5 ? OFF : INK, dash: kp > 0.5 ? '5 4' : null });
    if (kp > 0.5) cross(600, 100, 14, pop(u, 1.3));
    card(lerp(820, 820, 0), 100, 140, 50, { rx: 10, text: 'PID 1 init', fs: 15, stroke: ACC, color: ACC, s: pop(u, 1.6) });
    el('line', { x1: 600, y1: 126, x2: 680, y2: 196, stroke: kp > 0.5 ? OFF : INK, 'stroke-width': 2 });
    if (u > 1.7) grow(810, 126, 730, 196, E(u, 1.7, 2.0), ACC);
    card(700, 220, 150, 50, { rx: 10, text: '[python3] Z', fs: 15, mono: true, stroke: BAD, color: BAD, op: 1 - gone, dash: '5 4' });
    tx(700, 290, gone > 0.5 ? 'init이 wait 해서 사라짐' : 'PID 자리만 차지', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: gone > 0.5 ? GOOD : BAD });
    tx(510, 330, '해결: 부모를 정리하면 init이 거둬 간다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
    banner(480, 392, 'D는 장치 문제, Z는 부모 문제', pop(u, 2.5)); }

  // ---------- 5. 진단 시나리오 ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { // uptime load 추세, 8코어
      mono(40, 44, '$ uptime  →  load average: 8.45, 5.32, 2.28', { 'font-size': 16, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.1) });
      const ax = axes(110, 80, 520, 270, { x: [0, 2], y: [0, 10], yt: [0, 2, 4, 6, 8, 10], grid: true, yl: 'load' });
      const ly = ax.Y(8); el('line', { x1: 110, y1: ly, x2: 630, y2: ly, stroke: BAD, 'stroke-width': 2.2, 'stroke-dasharray': '8 6', opacity: fade(u, 0.3) });
      tx(636, ly + 5, '8코어 = 꽉 참', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.4) });
      const pts = [[0, 2.28], [1, 5.32], [2, 8.45]]; line(ax, pts, E(u, 0.6, 1.8), WARN, { sw: 3 });
      pts.forEach(([a, b], i) => { if (u > 0.8 + i * 0.5) { el('circle', { cx: ax.X(a), cy: ax.Y(b), r: 6, fill: WARN }); mono(ax.X(a) - 10, ax.Y(b) - 14, b.toFixed(2), { 'font-size': 15, 'font-weight': 800, fill: WARN, 'text-anchor': 'end' }); } });
      ['15분', '5분', '1분'].forEach((s, i) => tx(ax.X(i), 372, s, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT }));
      tx(800, 200, '1분 > 5분', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 2.0) });
      tx(800, 228, '지금 나빠지는 중', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      banner(800, 300, '전체 먼저, 개별은 그다음', pop(u, 2.4)); return; }
    if (k === 1) { // %CPU vs TIME
      const L = ['$ ps aux --sort=-%cpu | head -5', 'USER  PID %CPU %MEM    TIME  COMMAND', 'app  5678 95.2  12.3   4:23  python worker.py'];
      terminal(16, 20, 560, 120, L, lerp(0, 3, E(u, 0.1, 0.8)), { fs: 14.5 });
      // 속도계 (%CPU) 와 주행계 (TIME)
      const v = 95.2 * E(u, 0.9, 1.6), a0 = Math.PI, a = Math.PI + Math.PI * (v / 100), cx = 200, cy = 320, r = 110;
      el('path', { d: `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`, fill: 'none', stroke: SOFT, 'stroke-width': 22 });
      el('path', { d: `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`, fill: 'none', stroke: BAD, 'stroke-width': 22 });
      mono(cx, cy - 20, v.toFixed(1) + '%', { 'font-size': 26, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD });
      tx(cx, cy + 30, '%CPU = 얼마나 빨리 쓰나', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
      const sec = Math.round(263 * E(u, 1.2, 2.2)), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, '0');
      card(700, 250, 260, 90, { rx: 12, stroke: WARN, sw: 2.5, fill: WARNBG });
      mono(700, 264, mm + ':' + ss, { 'font-size': 34, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN });
      tx(700, 330, 'TIME = 지금까지 쓴 CPU 시간', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
      tx(700, 120, '둘 다 크다 = 오래 폭주해 왔다', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.3) });
      sub(700, 150, 'top에서는 같은 값이 TIME+ 열(1/100초까지)', fade(u, 2.5)); return; }
    if (k === 2) { // 추가: ps %CPU 는 평균, top 은 직전 구간 (WSL 실행 결과)
      tx(40, 44, '3초 바쁘게 돈 뒤 잠든 python3를 지켜봤다', { 'font-size': 16, 'font-weight': 800 });
      tx(40, 68, 'WSL Ubuntu 실행 결과 (PID는 예시)', { 'font-size': 13.5, fill: MUT });
      const ax = axes(110, 96, 520, 240, { x: [0, 8], y: [0, 100], xt: [0, 1, 2, 3, 4, 5, 6, 7, 8], yt: [0, 50, 100], grid: true, xl: '경과(초)', yl: '%CPU' });
      // 실제 사용: 0~3초 100, 그 뒤 0
      line(ax, [[0, 100], [3, 100], [3, 0], [8, 0]], E(u, 0.3, 1.0), OFF, { sw: 3, dash: '7 5' });
      const ps = []; for (let s = 0.2; s <= 8.001; s += 0.2) ps.push([s, (100 * Math.min(s, 3)) / s]);
      line(ax, ps, E(u, 0.9, 2.0), ACC, { sw: 3 });
      if (u > 1.4) { el('circle', { cx: ax.X(2.8), cy: ax.Y(99.6), r: 7, fill: ACC }); mono(ax.X(2.8) + 10, ax.Y(99.6) + 22, 'ps 99.6', { 'font-size': 15, 'font-weight': 800, fill: ACC }); }
      if (u > 2.0) { el('circle', { cx: ax.X(8), cy: ax.Y(37.5), r: 7, fill: ACC }); mono(ax.X(8) - 10, ax.Y(37.5) - 12, 'ps 37.5', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'end' }); }
      if (u > 2.3) { el('circle', { cx: ax.X(8), cy: ax.Y(0), r: 7, fill: WARN }); mono(ax.X(8) - 10, ax.Y(0) - 12, 'top 0.0', { 'font-size': 15, 'font-weight': 800, fill: WARN, 'text-anchor': 'end' }); }
      tx(668, 140, '점선: 실제로 쓴 CPU', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.6) });
      tx(668, 170, 'ps %CPU = TIME ÷ 경과', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.2) });
      mono(668, 194, '3초 ÷ 8초 = 37.5%', { 'font-size': 14.5, fill: ACC, opacity: fade(u, 2.1) });
      tx(668, 232, 'top %CPU = 직전 갱신 구간', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.3) });
      tx(668, 290, '"지금" 값은 top으로 본다', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 2.5) }); return; }
    if (k === 3) { // 명령줄 인자
      const L = ['$ ps -p 5678 -o pid,user,etime,cmd', '  PID USER     ELAPSED CMD', ' 5678 app      04:23   python worker.py --infinite-loop'];
      terminal(16, 30, 640, 130, L, lerp(0, 3, E(u, 0.1, 1.0)), { fs: 15 });
      const hx = 16 + 16 + tw(' 5678 app      04:23   python worker.py ', 15), s = fade(u, 1.3);
      el('rect', { x: hx - 4, y: 30 + 44 + 2 * 22 - 18, width: tw('--infinite-loop', 15) + 8, height: 24, rx: 4, fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: s });
      grow(hx + 60, 136, 560, 230, E(u, 1.4, 1.9), BAD);
      card(560, 260, 300, 58, { rx: 10, text: '원인: 무한 루프 옵션', fs: 16, stroke: BAD, color: BAD, fill: BADBG, s: pop(u, 1.9) });
      tx(40, 230, 'htop: P 정렬 + F5 트리 → 부모 확인', { 'font-size': 15, opacity: fade(u, 0.9) });
      tx(40, 256, 'ps -o etime,cmd → 실행 시간 · 전체 명령줄', { 'font-size': 15, opacity: fade(u, 1.1) });
      banner(480, 370, '명령줄 인자까지 봐야 원인이 드러난다', pop(u, 2.4)); return; }
    if (k === 4) { // free + swap
      const L = ['$ free -h', '       total   used   free  buff/cache  available', 'Mem:    15Gi  13.5Gi  0.2Gi   1.3Gi       1.0Gi', 'Swap:   2.0Gi  1.8Gi  0.2Gi'];
      terminal(16, 20, 600, 130, L, lerp(0, 4, E(u, 0.1, 0.9)), { fs: 14.5 });
      const x0 = 120, W = 740;
      tx(40, 214, 'Mem', { 'font-size': 15, 'font-weight': 700 }); stack(x0, 196, W, 28, [[13.5, BAD], [1.3, WARN], [0.2, SOFT]], 15, E(u, 0.9, 1.6));
      mono(x0 + W * 13.5 / 30, 216, 'used 13.5Gi', { 'font-size': 14.5, 'text-anchor': 'middle', fill: PANEL, 'font-weight': 700, opacity: fade(u, 1.5) });
      tx(40, 286, 'Swap', { 'font-size': 15, 'font-weight': 700 }); stack(x0, 268, W * 2 / 15, 28, [[1.8, BAD], [0.2, SOFT]], 2, E(u, 1.4, 2.0));
      mono(x0 + W * 2 / 15 + 14, 288, '2.0Gi 중 1.8Gi 사용', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.9) });
      tx(x0 + W, 250, 'available 1.0Gi', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.7) });
      banner(480, 360, 'swap이 늘기 시작하면 이미 늦은 편', pop(u, 2.3)); return; }
    if (k === 5) { // RSS 7GB java
      const L = ['$ ps aux --sort=-%mem | head -5', 'USER  PID %MEM     RSS  COMMAND', 'java 1234 45.0 7340032  java -Xmx8G ...'];
      terminal(16, 20, 600, 120, L, lerp(0, 3, E(u, 0.1, 0.8)), { fs: 14.5 });
      const x0 = 120, W = 740, g = E(u, 0.9, 1.7);
      tx(40, 226, 'RAM 15Gi', { 'font-size': 15, 'font-weight': 700 });
      el('rect', { x: x0, y: 200, width: W, height: 40, rx: 6, fill: SOFT, stroke: GRID });
      el('rect', { x: x0, y: 200, width: W * 0.45 * g, height: 40, rx: 6, fill: BAD, opacity: 0.85 });
      mono(x0 + 16, 226, 'java RSS 7340032 KB ≈ 7GB', { 'font-size': 15, 'font-weight': 800, fill: PANEL, opacity: fade(u, 1.5) });
      mono(x0 + W * 0.45 + 12, 226, '%MEM ' + (45.0 * g).toFixed(1), { 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.0) });
      tx(480, 300, '-Xmx 설정이 맞는지, 누수인지 확인할 차례', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      banner(480, 362, '메모리 범인은 %MEM 정렬 + RSS로 찾는다', pop(u, 2.4)); return; }
    if (k === 6) { // D stuck-job 과 좀비 143
      card(170, 110, 220, 70, { rx: 12, stroke: BAD, sw: 2.5, fill: BADBG, s: pop(u, 0.2) });
      mono(170, 104, 'stuck-job', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD }); mono(170, 128, 'STAT D', { 'font-size': 15, 'text-anchor': 'middle', fill: BAD });
      fly(170, 300, 170, 150, seg(u, 0.4, 1.1), 'kill -9', { fill: BAD });
      if (u > 1.1) tx(170, 196, '안 먹힌다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD });
      tx(170, 236, '마운트 복구 또는 재부팅', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      const n = Math.round(143 * E(u, 0.6, 2.2));
      for (let i = 0; i < n; i++) el('circle', { cx: 430 + (i % 13) * 37, cy: 60 + Math.floor(i / 13) * 26, r: 9, fill: OFF, stroke: BAD, 'stroke-width': 1.5 });
      mono(430 + 6 * 37, 370, '$ ps aux | grep defunct | wc -l  →  ' + n, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD });
      tx(668, 402, '좀비가 쌓이면 부모가 wait()를 안 하는 것', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); return; }
    // k === 7 : 매일 쓰는 여섯 줄
    const L = [['ps aux --sort=-%cpu | head', 'CPU 상위'], ['ps aux --sort=-%mem | head', 'MEM 상위'], ['ps -ef --forest', '트리'], ['pgrep -f "uvicorn"', 'PID만'], ['pidof nginx', '이름 → PID'], ['top -p $(pgrep -d, nginx)', '그 프로세스만 top']];
    L.forEach(([a, b], i) => { const y = 58 + i * 52, s = pop(u, 0.2 + i * 0.25);
      card(440, y, 760, 42, { rx: 10, s, fill: i < 2 ? ACCBG : PANEL, stroke: i < 2 ? ACC : GRID });
      mono(80, y + 5, '$ ' + a, { 'font-size': 15, 'font-weight': 700, fill: i < 2 ? ACC : INK, opacity: s > 0.5 ? 1 : 0 });
      tx(800, y + 5, b, { 'font-size': 14.5, fill: MUT, 'text-anchor': 'end', opacity: s > 0.5 ? 1 : 0 }); });
    tx(480, 392, '%CPU와 TIME을 같이 보고, 다음은 kill과 시그널', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }

  const quiz = [
    { q: 'ps aux를 한 번 실행한 뒤 프로세스 상태가 바뀌면 화면은 어떻게 되는가?',
      o: ['3초마다 새 값으로 바뀐다', '그대로다. 다시 실행해야 새 값이 보인다', '바뀐 줄만 깜빡이며 갱신된다'], a: 1,
      why: 'ps는 실행한 순간의 목록을 한 번 찍고 끝난다. 계속 갱신되는 화면은 top이나 htop이다.' },
    { q: '4코어 서버의 load average가 0.45, 0.32, 0.28일 때 맞는 해석은 무엇인가?',
      o: ['코어 4개의 11%쯤 쓰고 있고 조금씩 늘어나는 중이다', 'CPU를 45% 쓰고 있다', '부하가 줄어드는 중이다'], a: 0,
      why: 'load는 코어 수와 견준다. 0.45 ÷ 4는 약 11%이고, 1분 값 0.45가 15분 값 0.28보다 크니 늘어나는 추세다.' },
    { q: 'htop의 메모리 바가 90% 차 보이는데 대부분이 주황색이다. 판단은 무엇인가?',
      o: ['메모리가 곧 바닥나니 프로세스를 줄인다', '주황은 캐시라 필요하면 비워 주므로 아직 여유가 있다', 'swap을 늘려야 한다'], a: 1,
      why: '주황은 캐시다. 실제로 쓸 수 있는 양은 free -h의 available로 보며, 예시에서는 15Gi 중 11Gi 였다.' },
    { q: 'kill -9를 보내도 사라지지 않는 STAT D 프로세스를 어떻게 다루는가?',
      o: ['부모 프로세스를 kill 한다', 'kill -9를 여러 번 더 보낸다', '기다리는 디스크나 NFS 마운트를 복구한다'], a: 2,
      why: 'D는 커널 안에서 IO를 기다리는 중이라 시그널을 받지 못한다. 부모를 정리하는 방법은 좀비(Z)에 쓴다.' },
    { q: '3초 바쁘게 돈 뒤 잠든 프로세스를 8초째에 ps로 보면 %CPU가 37.5로 나온다. 이유는 무엇인가?',
      o: ['ps의 %CPU는 시작 이후 평균(쓴 CPU 시간 ÷ 경과 시간)이기 때문이다', '잠든 프로세스도 CPU를 37.5% 쓰기 때문이다', 'top과 ps가 서로 다른 코어를 재기 때문이다'], a: 0,
      why: 'ps는 TIME 3초를 경과 8초로 나눈 37.5%를 보여 준다. 같은 순간 top은 직전 구간 값인 0.0 이었다.' },
  ];

  const summary = [
    'ps는 실행한 순간을 한 번 찍고, top과 htop은 몇 초마다 다시 그린다.',
    '%CPU는 코어 하나가 100%라서 8코어 서버에서는 800%까지 오른다.',
    '메모리는 VSZ가 아니라 RSS를, 남은 양은 free가 아니라 available을 본다.',
    'STAT의 D는 장치를 고쳐야 하고 Z는 부모를 정리해야 사라진다.',
  ];
  const review = [
    { q: '서버가 느리다는 연락을 받았다. uptime은 8.45, 5.32, 2.28이고 코어는 8개다. 다음으로 할 일은?',
      o: ['free -h로 캐시를 비운다', 'ps aux --sort=-%cpu로 CPU를 가장 많이 쓰는 프로세스를 찾는다', '전부 kill -9 한다'], a: 1,
      why: 'load가 코어 수에 거의 닿았고 1분 값이 가장 크니 지금 부하가 몰리는 중이다. 전체를 봤으면 다음은 개별 프로세스다.' },
    { q: 'top에서 어떤 java의 VIRT가 8GB, RES가 1GB로 보인다. 이 프로세스가 실제로 먹은 RAM은?',
      o: ['8GB', '9GB', '1GB'], a: 2,
      why: 'VIRT(VSZ)는 예약한 주소 공간까지 센 값이고, RES(RSS)가 실제 RAM에 올라 있는 크기다.' },
    { q: 'ps로 보니 [defunct] 프로세스가 143개 쌓여 있다. 가장 먼저 확인할 것은?',
      o: ['디스크나 NFS가 멈췄는지', '좀비들의 부모 PID가 무엇이고 wait를 하고 있는지', 'swap 사용량'], a: 1,
      why: '좀비는 이미 끝났는데 부모가 거둬 가지 않은 것이다. ps -eo pid,ppid,stat로 부모를 찾아 정리하면 init이 거둬 간다.' },
  ];

  R.page({ title: '프로세스 모니터', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
