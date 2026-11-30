/* I-1-1 Linux란 / kernel vs shell — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, check, cross, terminal } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const N = (v) => Math.round(v).toLocaleString('en-US');
  const typed = (s, u, a, b) => s.slice(0, Math.round(s.length * seg(u, a, b)));

  // 층 하나: 아래에서 i 번째. (x, w) 가로 자리, o.ghost 면 점선 빈 칸
  function layer(i, x, w, name, note, col, o) { o = o || {}; const y = (o.y0 ?? 372) - i * 56 + (o.dy || 0), h = 46, op = o.op ?? 1;
    el('rect', { x, y: y - h / 2, width: w, height: h, rx: 8, fill: o.ghost ? 'none' : o.fill || PANEL, stroke: col, 'stroke-width': o.hot ? 3 : 2, 'stroke-dasharray': o.ghost ? '6 5' : null, opacity: op });
    tx(x + 16, y + 6, name, { 'font-size': 15.5, 'font-weight': 800, fill: o.ghost ? MUT : col, opacity: op });
    if (note) tx(x + w - 14, y + 6, note, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: op, class: o.mono ? 'mono' : null });
    return y; }
  const UB = [['하드웨어', 'CPU · RAM · 디스크', MUT], ['Linux 커널', '1991 · Linus Torvalds', ACC], ['GNU 도구', 'bash · ls · cp', INFO], ['패키지 관리', 'apt', WARN], ['데스크탑', 'GNOME', GOOD]];

  // 1. Linux = 커널: 터미널에서 커널이 직접 적은 글을 읽고, 배포판이 그 위에 쌓인다
  function s1(t, c) { const { k, u } = c, SX = 40, SW = 400;
    const T = [['$ cat /proc/version'], ['Linux version 6.5.0-generic (gcc 13.2.0)'], ['$ uname -a'], ['Linux ubuntu-host 6.5.0-generic … x86_64'], ['$ cat /etc/os-release'], ['VERSION="22.04.3 LTS (Jammy Jellyfish)"']];
    // 왼쪽 층: 하드웨어·커널은 처음부터, 나머지는 k2 점선 → k3 쌓기
    layer(0, SX, SW, ...UB[0], { op: k === 0 ? fade(u, 0.1) : 1 });
    layer(1, SX, SW, ...UB[1], { hot: k <= 1 || k === 4, fill: ACCBG, op: k === 0 ? fade(u, 0.3) : 1 });
    for (let i = 2; i < 5; i++) {
      if (k === 2) layer(i, SX, SW, UB[i][0], null, MUT, { ghost: true, op: fade(u, 1.2 + (i - 2) * 0.2) });
      if (k === 3) { const f = E(u, 0.2 + (i - 2) * 0.45, 0.7 + (i - 2) * 0.45); if (f > 0) layer(i, SX, SW, ...UB[i], { dy: (1 - f) * -60, op: f }); else layer(i, SX, SW, UB[i][0], null, MUT, { ghost: true }); }
      if (k === 4) layer(i, SX, SW, ...UB[i], { hot: i === 2 });
    }
    tx(SX, 52, k >= 3 ? 'Ubuntu 22.04 = 이 다섯 층 전체' : '진짜 Linux는 이 한 층', { 'font-size': 15, 'font-weight': 700, fill: k >= 3 ? INK : ACC });
    if (k <= 2) {
      terminal(490, 40, 450, 186, T, k === 0 ? 1 + 1 * seg(u, 0.4, 1.4) : k === 1 ? 3 + 1 * seg(u, 0.3, 1.3) : 5 + 1 * seg(u, 0.3, 1.3), { title: 'bash' });
      sub(715, 246, '버전·호스트 이름은 예시다 (환경마다 다르다)', 1, { 'font-size': 13.5 });
    }
    if (k === 0) { dot([[SX + SW, 316], [470, 316], [470, 106], [505, 106]], seg(u, 1.4, 2.4), ACC, 7);
      tx(490, 300, '/proc/version은 디스크에 없다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      tx(490, 324, '커널이 읽는 순간 만들어 주는 글이다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }
    if (k === 1) { [['커널 이름', 'Linux'], ['릴리스', '6.5.0-generic'], ['아키텍처', 'x86_64']].forEach(([a, b], i) => {
        const x = 560 + i * 140, f = seg(u, 1.2 + i * 0.3, 1.9 + i * 0.3);
        if (f < 1) fly(700, 150, x, 300, f, b, { mono: true });
        else { pill(x, 300, b, ACC, 1, { mono: true, fs: 14 }); sub(x, 334, a, 1, { 'font-size': 14 }); } });
      tx(715, 380, '배포판 이름은 한 글자도 없다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); }
    if (k === 2) { const s1 = pop(u, 1.3), s2 = pop(u, 1.7);
      card(600, 300, 200, 54, { text: '/proc/version', mono: true, fs: 14.5, stroke: ACC, color: ACC, s: s1 });
      sub(600, 346, '커널이 만든다', s1);
      card(830, 300, 210, 54, { text: '/etc/os-release', mono: true, fs: 14.5, stroke: WARN, color: WARN, s: s2 });
      sub(830, 346, '디스크의 텍스트 파일', s2);
      grow(500, 300, SX + SW + 6, 316, E(u, 1.6, 2.1), ACC);
      grow(724, 292, SX + SW + 6, 200, E(u, 2.0, 2.5), MUT, { dash: '5 5' }); }
    if (k === 3) { const RX = 520, RW = 400, RB = [['하드웨어', 'CPU · RAM · 디스크', MUT], ['Linux 커널', '같은 커널', ACC], ['GNU 도구', 'bash · ls · cp', INFO], ['패키지 관리', 'dnf', WARN], ['기업용 패키지', 'RHEL 지원', GOOD]];
      tx(RX, 52, 'CentOS · RHEL', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
      RB.forEach((r, i) => { const f = seg(u, 1.4 + i * 0.15, 1.8 + i * 0.15); if (f > 0) layer(i, RX, RW, ...r, { op: f, fill: i === 1 ? ACCBG : null }); });
      el('line', { x1: SX + SW, y1: 316, x2: RX, y2: 316, stroke: ACC, 'stroke-width': 2.5, 'stroke-dasharray': '4 4', opacity: fade(u, 2.2) });
      el('rect', { x: 444, y: 120, width: 72, height: 30, rx: 6, fill: PANEL, opacity: fade(u, 2.3) });
      tx(480, 141, '위만 다름', { 'font-size': 14, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); }
    if (k === 4) { const a = pop(u, 0.3), b = pop(u, 0.8);
      card(600, 120, 220, 92, { rx: 12, stroke: ACC, sw: 2.5, fill: ACCBG, s: a }); tx(600, 112, '① 커널의 일', { 'font-size': 17, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: a }); sub(600, 138, '프로세스 · 메모리 · I/O · 파일', a, { 'font-size': 14 });
      card(830, 120, 200, 92, { rx: 12, stroke: INFO, sw: 2.5, fill: INFOBG, s: b }); tx(830, 112, '② 셸로 부리기', { 'font-size': 17, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle', opacity: b }); sub(830, 138, '명령 해석 · 실행', b, { 'font-size': 14 });
      grow(SX + SW + 4, 316, 560, 168, E(u, 1.2, 1.7), ACC); grow(SX + SW + 4, 260, 790, 168, E(u, 1.4, 1.9), INFO);
      const bu = E(u, 1.8, 2.4); el('path', { d: `M 712 120 Q 715 ${120 - 46 * bu} 728 120`, fill: 'none', stroke: INK, 'stroke-width': 3, opacity: bu });
      tx(715, 230, '둘을 잇는 다리 = syscall', { 'font-size': 15.5, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      sub(715, 256, 'Step 2 커널 · Step 3 셸 · Step 5 syscall', fade(u, 2.3), { 'font-size': 14 }); }
  }

  // 2. 커널의 네 가지 일: 왼쪽 목록이 하나씩 켜지고 오른쪽에 그 일을 크게 그린다
  const JOBS = ['① 스케줄링', '② 메모리', '③ 디바이스 I/O', '④ 파일 시스템'];
  function jobList(k, u) { JOBS.forEach((s, i) => { const y = 78 + i * 62, on = i === k, done = i < k || k === 4;
      card(120, y, 180, 46, { rx: 10, stroke: on ? ACC : done ? GOOD : GRID, fill: on ? ACCBG : PANEL, sw: on ? 2.5 : 1.5 });
      tx(44, y + 6, s, { 'font-size': 15, 'font-weight': 700, fill: on ? ACC : done ? INK : MUT });
      if (done) check(192, y, 9, k === 4 ? pop(u, 0.2 + i * 0.15) : 1); });
    pill(120, 340, 'ls /tmp', INK, 1, { mono: true, fs: 15 }); sub(120, 376, '명령 한 번에 넷 다 돈다', 1, { 'font-size': 14 }); }
  function s2(t, c) { const { k, u } = c, X0 = 260;
    jobList(k, u);
    zone(X0, 30, 680, 370, null, { fill: SOFT });
    if (k === 0) { tx(X0 + 20, 62, '실행 큐 (run queue)', { 'font-size': 15, 'font-weight': 700 });
      const q = ['bash', 'sshd', 'cron'], cols = [INFO, WARN, GOOD];
      q.forEach((n, i) => card(X0 + 80 + i * 110, 104, 96, 40, { text: n, mono: true, fs: 14.5, stroke: cols[i], color: cols[i] }));
      const f = seg(u, 0.3, 1.0);
      if (f < 1) fly(X0 + 560, 60, X0 + 410, 104, f, 'ls', { mono: true });
      else { card(X0 + 410, 104, 96, 40, { text: 'ls', mono: true, fs: 14.5, stroke: ACC, color: ACC, sw: 2.5 }); pill(X0 + 540, 104, 'PID 배정', ACC, pop(u, 1.0), { fs: 14 }); }
      tx(X0 + 20, 196, 'CPU 코어 하나의 시간', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.1) });
      const order = [0, 3, 1, 3, 2, 0, 3, 1, 3, 2, 3, 0], all = [INFO, WARN, GOOD, ACC], done = E(u, 1.2, 2.6) * order.length;
      order.forEach((p, i) => { const w = clamp(done - i); if (w <= 0) return; el('rect', { x: X0 + 20 + i * 52, y: 214, width: 48 * w, height: 40, rx: 4, fill: all[p], opacity: p === 3 ? 1 : 0.55 }); });
      el('line', { x1: X0 + 20, y1: 270, x2: X0 + 20 + 624, y2: 270, stroke: MUT, 'stroke-width': 1.8 });
      tx(X0 + 644, 290, '시간 →', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      tx(X0 + 20, 330, 'CFS 스케줄러가 시간을 잘게 나눠 돌아가며 준다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(X0 + 20, 356, '코어가 하나여도 동시에 도는 것처럼 보인다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 1) { const proc = [['bash', INFO, 60], ['ls', ACC, 196]], frames = 8;
      tx(X0 + 500, 62, '실제 RAM (물리 페이지)', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle' });
      for (let i = 0; i < frames; i++) el('rect', { x: X0 + 430, y: 76 + i * 36, width: 140, height: 30, rx: 4, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      const map = { bash: [1, 4, 6], ls: [0, 3, 7] };
      proc.forEach(([n, col, y0], pi) => { const s = pop(u, 0.2 + pi * 0.3);
        tx(X0 + 30, y0 + 22, n, { 'font-size': 16, 'font-weight': 800, class: 'mono', fill: col, opacity: s });
        tx(X0 + 30, y0 + 44, '가상 주소', { 'font-size': 13.5, fill: MUT, opacity: s });
        map[n].forEach((fi, j) => { const py = y0 + 8 + j * 34, f = E(u, 0.6 + pi * 0.4 + j * 0.15, 1.1 + pi * 0.4 + j * 0.15);
          el('rect', { x: X0 + 130, y: py, width: 90, height: 28, rx: 4, fill: PANEL, stroke: col, 'stroke-width': 2, opacity: s });
          mono(X0 + 175, py + 19, 'page ' + j, { 'font-size': 13.5, 'text-anchor': 'middle', fill: col, opacity: s });
          if (f > 0) { const ty = 76 + fi * 36 + 15; el('line', { x1: X0 + 222, y1: py + 14, x2: lerp(X0 + 222, X0 + 428, f), y2: lerp(py + 14, ty, f), stroke: col, 'stroke-width': 2, opacity: 0.8 });
            if (f >= 1) el('rect', { x: X0 + 432, y: 78 + fi * 36, width: 136, height: 26, rx: 3, fill: col, opacity: 0.35 }); } }); });
      tx(X0 + 30, 340, '페이지 테이블', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      tx(X0 + 30, 364, '= 프로세스마다 따로 있는 주소 번역표', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.7) });
      const g = seg(u, 1.9, 2.5); if (g > 0) { el('line', { x1: X0 + 222, y1: 286, x2: lerp(X0 + 222, X0 + 400, g), y2: lerp(286, 76 + 4 * 36 + 15, g), stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' });
        if (g >= 1) { cross(X0 + 400, 76 + 4 * 36 + 15, 10, pop(u, 2.5)); tx(X0 + 590, 240, 'ls가 bash 칸에', { 'font-size': 14, fill: BAD, 'font-weight': 700 }); tx(X0 + 590, 262, '닿으면 막힌다', { 'font-size': 14, fill: BAD, 'font-weight': 700 }); } }
      return; }
    if (k === 2) { const st = [['ls', 'user', INK], ['VFS', '커널', ACC], ['block layer', '커널', ACC], ['I/O 스케줄러', '커널', ACC], ['NVMe 드라이버', '커널', ACC]], x = X0 + 200;
      st.forEach(([n, z, col], i) => { const y = 64 + i * 64, s = pop(u, 0.1 + i * 0.15);
        card(x, y, 210, 44, { text: n, mono: i === 0, fs: 15, stroke: col, color: col, fill: i ? ACCBG : PANEL, s });
        if (i < st.length - 1) grow(x, y + 24, x, y + 40, E(u, 0.3 + i * 0.15, 0.5 + i * 0.15), MUT); });
      el('line', { x1: X0 + 40, y1: 96, x2: X0 + 400, y2: 96, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' });
      tx(X0 + 410, 101, 'user / kernel 경계', { 'font-size': 14, fill: BAD, 'font-weight': 700 });
      R.dbIcon(X0 + 560, 330, 'SSD', { s: 0.9 });
      grow(x + 108, 320, X0 + 512, 326, E(u, 1.0, 1.3), MUT);
      dot([[x, 64], [x, 320], [X0 + 512, 326]], seg(u, 1.0, 1.9), ACC, 7);
      if (u > 1.9) fly(X0 + 520, 300, x - 140, 64, seg(u, 1.9, 2.6), '/tmp 블록', { mono: true, fill: INK });
      tx(X0 + 470, 180, '앱은 디스크를 직접 못 만진다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
      tx(X0 + 470, 204, '드라이버까지의 길은 전부 커널 안', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.6) }); return; }
    if (k === 3) { const s = pop(u, 0.2);
      card(X0 + 130, 110, 190, 70, { rx: 10, stroke: ACC, fill: ACCBG, s }); tx(X0 + 130, 104, '/tmp의 inode', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: s });
      mono(X0 + 130, 128, 'drwxrwxrwt', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 700, opacity: s });
      grow(X0 + 228, 110, X0 + 330, 110, E(u, 0.6, 1.0), MUT);
      tx(X0 + 340, 72, '데이터 블록 = 이름 목록', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.9) });
      ['file1', 'file2'].forEach((n, i) => { const f = seg(u, 1.0 + i * 0.3, 1.4 + i * 0.3); if (f <= 0) return;
        el('rect', { x: X0 + 340, y: 88 + i * 40, width: 180 * f, height: 32, rx: 5, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
        mono(X0 + 356, 110 + i * 40, n, { 'font-size': 15, opacity: f }); });
      tx(X0 + 30, 236, '권한 검사', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      const bits = 'rwxrwxrwx'.split(''), gl = ['주인', '그룹', '그 밖'];
      bits.forEach((b, i) => { const f = pop(u, 1.7 + i * 0.06), hot = i === 6 && u > 2.2;
        card(X0 + 50 + i * 46 + Math.floor(i / 3) * 14, 280, 40, 40, { text: b, mono: true, fs: 16, stroke: hot ? GOOD : GRID, color: hot ? GOOD : INK, sw: hot ? 2.5 : 1.5, s: f }); });
      gl.forEach((g, i) => sub(X0 + 96 + i * 152, 320, g, fade(u, 1.9)));
      tx(X0 + 30, 366, 'ls가 읽으려면 r 비트가 켜져 있어야 한다', { 'font-size': 14.5, fill: GOOD, 'font-weight': 700, opacity: fade(u, 2.3) });
      tx(X0 + 640, 366, '파일 = 커널이 블록 위에 씌운 이름', { 'font-size': 14, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 2.5) }); return; }
    // k4: /proc/meminfo
    terminal(X0 + 20, 46, 330, 130, ['$ cat /proc/meminfo | head -3', 'MemTotal:  16384000 kB', 'MemFree:    2048000 kB', 'MemAvailable: 8192000 kB'], 1 + 3 * seg(u, 0.2, 1.2), { fs: 14 });
    [['MemTotal', 16384000, INK], ['MemFree', 2048000, WARN], ['MemAvailable', 8192000, GOOD]].forEach(([n, v, col], i) => { const y = 214 + i * 48;
      tx(X0 + 30, y + 15, n, { 'font-size': 14.5, 'font-weight': 700, class: 'mono' });
      R.hbar(X0 + 170, y, 380, v, 16384000, { u: E(u, 0.8 + i * 0.3, 1.6 + i * 0.3), col, h: 20, text: N(v * E(u, 0.8 + i * 0.3, 1.6 + i * 0.3)) + ' kB' }); });
    sub(X0 + 470, 380, '16GB 머신 예시 값', 1, { 'font-size': 13.5 });
    tx(X0 + 380, 80, '/proc는 커널 상태를', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
    tx(X0 + 380, 104, '파일처럼 보여 주는 창', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
    tx(X0 + 380, 136, 'free 명령도 이 파일을 읽는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) }); }

  // 3. 셸 = 통역사: 한 줄이 입력 → 토큰 → 확장 → 명령 찾기 → fork/exec → $? 로 흘러간다
  const STG = ['입력', '토큰화', '확장', '명령 찾기', 'fork · exec', '결과 · $?'];
  function track(k, u) { STG.forEach((s, i) => { const x = 90 + i * 156, on = i === k, done = i < k;
      if (i) el('line', { x1: x - 156 + 58, y1: 46, x2: x - 58, y2: 46, stroke: done || on ? ACC : GRID, 'stroke-width': 2.5 });
      card(x, 46, 116, 36, { rx: 18, text: s, fs: 14.5, fw: 700, stroke: on ? ACC : done ? GOOD : GRID, color: on ? PANEL : done ? GOOD : MUT, fill: on ? ACC : PANEL, sw: 2 }); }); }
  function kband(lit, txt, u) { el('rect', { x: 20, y: 372, width: 920, height: 38, rx: 8, fill: lit ? ACCBG : SOFT, stroke: lit ? ACC : 'none', 'stroke-width': 2 });
    tx(40, 397, '커널', { 'font-size': 15, 'font-weight': 800, fill: lit ? ACC : MUT }); tx(100, 397, txt, { 'font-size': 14, fill: lit ? INK : MUT }); }
  function s3(t, c) { const { k, u } = c;
    track(k, u);
    if (k === 0) { const s = 'ls -la /etc', sh = typed(s, u, 0.3, 1.6);
      el('rect', { x: 180, y: 120, width: 600, height: 84, rx: 12, fill: INK });
      mono(214, 174, '$ ' + sh, { 'font-size': 30, fill: PANEL, 'font-weight': 700 });
      if (Math.floor(u * 3) % 2 === 0) el('rect', { x: 214 + R.tw('$ ' + sh, 30) + 4, y: 148, width: 14, height: 32, fill: ACC });
      tx(480, 250, '여기까지는 글자 11개일 뿐이다', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      tx(480, 278, '처음 받는 쪽은 셸(bash)이다', { 'font-size': 15, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      kband(false, '아직 아무것도 모른다', u); return; }
    if (k === 1) { const tok = ['ls', '-la', '/etc'], xs = [300, 480, 660], sp = E(u, 0.3, 1.3);
      tok.forEach((w, i) => { const x0 = 330 + [0, 55, 132][i], x = lerp(x0, xs[i], sp);
        card(x, 150, 120, 52, { text: w, mono: true, fs: 22, stroke: i ? INFO : ACC, color: i ? INFO : ACC, sw: lerp(0, 2.5, sp) });
        mono(x, 206, 'argv[' + i + ']', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.3 + i * 0.2) }); });
      sub(480, 246, '공백이 경계다. 공백 자체는 버려진다', fade(u, 1.0), { 'font-size': 14.5 });
      card(480, 300, 360, 44, { text: '명령 이름 = argv[0] = "ls"', fs: 15, stroke: ACC, color: ACC, s: pop(u, 1.9) });
      kband(false, '아직 아무것도 모른다', u); return; }
    if (k === 2) { const row = [['echo', 'echo'], ['~', '/home/edgar'], ['$HOME', '/home/edgar'], ['*.txt', 'a.txt b.txt']];
      tx(70, 112, '$ echo ~ $HOME *.txt', { 'font-size': 15, 'font-weight': 700, class: 'mono' }); tx(890, 112, 'WSL Ubuntu에서 실행', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      let x = 70; row.forEach(([a, b], i) => { const f = i ? E(u, 0.5 + i * 0.45, 0.9 + i * 0.45) : 1, s = f < 0.5 ? a : b, w = Math.max(tw(a, 17), tw(b, 17) * E(u, 0.5 + i * 0.45, 0.9 + i * 0.45)) + 30, hot = i && f > 0.5;
        card(x + w / 2, 160, w, 48, { text: s, mono: true, fs: 17, stroke: hot ? WARN : GRID, color: hot ? WARN : INK, sw: hot ? 2.5 : 1.5, s: 1 - Math.sin(f * Math.PI) * 0.12 });
        if (i) mono(x + w / 2, 206, a, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.5 + i * 0.45) });
        x += w + 14; });
      tx(70, 262, '$ echo "*.txt"', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 2.0) });
      card(310, 258, 110, 40, { text: '*.txt', mono: true, fs: 16, stroke: INFO, color: INFO, s: pop(u, 2.1) });
      tx(380, 264, '따옴표 안은 그대로 간다', { 'font-size': 14.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 2.2) });
      tx(70, 330, '명령이 받는 argv는 확장이 끝난 결과다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.4) });
      kband(false, '아직 아무것도 모른다', u); return; }
    if (k === 3) { const dirs = ['/usr/local/sbin', '/usr/local/bin', '/usr/sbin', '/usr/bin', '/sbin', '/bin'], hit = 3, scan = lerp(-0.5, hit + 0.4, E(u, 0.3, 1.8));
      tx(40, 104, '$PATH를 앞에서부터 하나씩', { 'font-size': 15, 'font-weight': 700 });
      dirs.forEach((d, i) => { const x = 40 + i * 150, w = 140, done = scan > i + 0.5, col = i === hit && done ? GOOD : done ? BAD : i > hit ? OFF : INK;
        el('rect', { x, y: 122, width: w, height: 48, rx: 8, fill: i === hit && done ? GOODBG : PANEL, stroke: col, 'stroke-width': 2 });
        mono(x + w / 2, 152, d, { 'font-size': 14, 'text-anchor': 'middle', fill: col, 'font-weight': 700 });
        if (done) { if (i === hit) check(x + w / 2, 194, 10); else cross(x + w / 2, 194, 8); } });
      el('rect', { x: 40 + clamp(scan, 0, hit) * 150 - 4, y: 116, width: 148, height: 60, rx: 10, fill: 'none', stroke: ACC, 'stroke-width': 3, opacity: u < 2 ? 1 : 0.3 });
      pill(480, 254, '/usr/bin/ls', GOOD, pop(u, 1.9), { mono: true, fs: 17 });
      tx(40, 316, 'type cd → builtin', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 2.2) });
      tx(270, 316, 'cd 같은 내장 명령은 PATH를 찾지 않는다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.2) });
      tx(40, 344, '없는 이름이면 command not found', { 'font-size': 14.5, fill: BAD, opacity: fade(u, 2.4) });
      kband(false, '아직 아무것도 모른다', u); return; }
    if (k === 4) { const fk = E(u, 0.3, 0.9), ex = E(u, 1.1, 1.7);
      card(230, 150, 200, 70, { rx: 12, stroke: INFO, fill: INFOBG, sw: 2.5 }); tx(230, 144, 'bash (부모)', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO }); sub(230, 168, 'waitpid로 기다림', fade(u, 1.8), { fill: INFO });
      const cx = lerp(230, 650, fk), cy = lerp(262, 150, fk); if (fk > 0) { const nm = ex > 0.5 ? 'ls (자식)' : 'bash (자식)', col = ex > 0.5 ? ACC : INFO;
        card(cx, cy, 200, 70, { rx: 12, stroke: col, fill: ex > 0.5 ? ACCBG : INFOBG, sw: 2.5, s: 1 - Math.sin(ex * Math.PI) * 0.2 }); tx(cx, cy - 6, nm, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: col });
        sub(cx, cy + 18, ex > 0.5 ? '프로그램이 통째로 바뀜' : '부모의 복사본', 1, { fill: col }); }
      [['clone (= fork)', 380, 0.3], ['execve', 650, 1.1], ['wait4', 230, 1.8]].forEach(([n, x, a]) => { const g = E(u, a, a + 0.5);
        grow(x, 196, x, 366, g, ACC); if (g > 0) pill(x, 290, n, ACC, pop(u, a + 0.3), { mono: true, fs: 14.5, fill: PANEL }); });
      kband(true, '처음으로 셸이 커널을 부른다 · 자식에게 새 PID', u); return; }
    // k5: 결과
    terminal(60, 96, 470, 230, [['$ ls -la /etc'], ['drwxr-xr-x  ... apt'], ['-rw-r--r--  ... hosts'], ['-rw-r--r--  ... passwd'], ['$ echo $?'], ['0'], ['$ ▌']], 1 + 6 * seg(u, 0.2, 2.0), { fs: 14 });
    sub(295, 346, '파일 목록은 줄인 예시', 1);
    fly(640, 120, 560, 230, seg(u, 1.0, 1.7), '$? = 0', { mono: true, stay: true });
    tx(600, 300, '없는 파일이면 ls는 2', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
    tx(600, 326, '없는 명령이면 셸이 127', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) });
    sub(700, 352, '둘 다 WSL Ubuntu에서 확인', fade(u, 2.2));
    kband(true, 'strace로 clone · execve · wait4를 볼 수 있다', u); }

  // 4. user space / kernel space: 위아래 두 띠와 그 사이 벽, 그리고 주소 공간 기둥
  const WALL = 214;
  function bands(u0, k) { const g = k === 0 ? E(u0, 0.2, 1.0) : 1;
    el('rect', { x: 480 - 450 * g, y: 34, width: 900 * g, height: 160, rx: 12, fill: INFOBG, stroke: INFO, 'stroke-width': 2 });
    el('rect', { x: 480 - 450 * g, y: 234, width: 900 * g, height: 160, rx: 12, fill: ACCBG, stroke: ACC, 'stroke-width': 2 });
    el('line', { x1: 30, y1: WALL, x2: 30 + 900 * g, y2: WALL, stroke: BAD, 'stroke-width': 3.5, 'stroke-dasharray': '10 6' });
    tx(50, 62, 'User mode · Ring 3', { 'font-size': 16, 'font-weight': 800, fill: INFO, opacity: g });
    tx(50, 262, 'Kernel mode · Ring 0', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: g }); }
  function crossed(n, u, a) { card(860, WALL, 120, 34, { rx: 17, fill: PANEL, stroke: BAD, sw: 2 }); mono(860, WALL + 5, '경계 ' + n + '번', { 'font-size': 14.5, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' }); }
  function drop(x, u, a, label, col) { const f = E(u, a, a + 0.7), y = lerp(110, 310, f); if (f <= 0) return;
    el('line', { x1: x, y1: 110, x2: x, y2: y, stroke: col || ACC, 'stroke-width': 2.5 }); pill(x, y, label, col || ACC, 1, { mono: true, fs: 14.5, fill: PANEL }); }
  function s4(t, c) { const { k, u } = c;
    if (k <= 3) { bands(u, k);
      if (k === 0) { [['자기 가상 메모리만 만진다', 90], ['장치를 직접 못 만진다', 116]].forEach(([s, y], i) => tx(50, y + 20, s, { 'font-size': 15, opacity: fade(u, 1.0 + i * 0.25) }));
        [['모든 명령 · 모든 메모리', 290], ['모든 장치 (디스크 · 네트워크)', 316]].forEach(([s, y], i) => tx(50, y + 20, s, { 'font-size': 15, opacity: fade(u, 1.5 + i * 0.25) }));
        R.person(700, 100, '우리 앱', { s: fade(u, 1.0) }); server(700, 320, u);
        tx(480, WALL - 10, '권한 분리는 CPU 하드웨어가 강제한다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
        return; }
      if (k === 1) { const v = Math.round(tween(10, 20, u, 1.2));
        mono(60, 130, 'int x = 10;  x = x * 2;', { 'font-size': 17, 'font-weight': 700 });
        tx(440, 112, 'CPU 레지스터', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
        card(500, 140, 120, 48, { text: 'x = ' + v, mono: true, fs: 20, stroke: INFO, color: INFO, s: 1 + R.bump(u, 1.2) });
        tx(600, 148, '레지스터 안에서 끝', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
        tx(50, 330, '잠자는 중', { 'font-size': 18, 'font-weight': 800, fill: MUT, opacity: fade(u, 0.6) });
        tx(50, 356, '순수 계산은 경계를 넘지 않는다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.8) });
        crossed(0, u); return; }
      if (k === 2) { mono(60, 130, 'char *p = malloc(1024*1024*1024);', { 'font-size': 16, 'font-weight': 700 });
        drop(560, u, 0.4, 'mmap(… 1GB …)');
        const back = seg(u, 1.4, 2.1); if (back > 0) fly(700, 310, 700, 120, back, 'p = 0x7f…', { mono: true, fill: INK, stay: true });
        tx(50, 330, '주소 공간을 내어 준다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
        tx(50, 356, 'glibc는 큰 요청을 mmap으로 바꾼다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) });
        crossed(1, u); return; }
      mono(60, 116, 'write(1, "hello\\n", 6);', { 'font-size': 16, 'font-weight': 700 }); mono(60, 148, 'free(p);', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      drop(470, u, 0.3, 'write'); drop(700, u, 1.3, 'munmap', WARN);
      R.browser(270, 330, 140, 60, null, { s: fade(u, 0.8) }); mono(270, 342, 'hello', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(50, 300, '화면 쓰기', { 'font-size': 15, 'font-weight': 700 }); tx(50, 380, '메모리 반납', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
      crossed(u > 1.6 ? 3 : 2, u); return; }
    // k4·k5: 주소 공간 기둥 (눈금은 실제 비율이 아니다)
    const X = 330, W = 250, top = 36;
    const seg4 = [['Kernel space', 36, 96, ACC, ACCBG], ['(쓰지 않는 주소)', 132, 60, GRID, SOFT], ['User space', 192, 196, INFO, INFOBG]];
    seg4.forEach(([n, y, h, col, bg], i) => { const s = k === 4 ? fade(u, 0.1 + i * 0.25) : 1;
      el('rect', { x: X, y, width: W, height: h, fill: bg, stroke: col, 'stroke-width': 2, opacity: s });
      if (!(k === 5 && i === 2)) tx(X + W / 2, y + h / 2 + 6, n, { 'font-size': 15.5, 'font-weight': 800, fill: i === 1 ? MUT : col, 'text-anchor': 'middle', opacity: s }); });
    [['0xFFFFFFFFFFFFFFFF', 36], ['0xFFFF800000000000', 132], ['0x00007FFFFFFFFFFF', 192], ['0x0000000000400000', 388]].forEach(([a, y], i) =>
      mono(X - 10, y + 5, a, { 'font-size': 13.5, 'text-anchor': 'end', fill: i === 1 ? BAD : MUT, 'font-weight': i === 1 ? 800 : 400, opacity: k === 4 ? fade(u, 0.3 + i * 0.15) : 1 }));
    tx(X + W + 16, 74, 'Ring 0', { 'font-size': 15, 'font-weight': 700, fill: ACC }); tx(X + W + 16, 300, 'Ring 3', { 'font-size': 15, 'font-weight': 700, fill: INFO });
    sub(X + W / 2, 412, 'x86_64 · 칸 크기는 실제 비율이 아니다', 1);
    if (k === 4) { const g = E(u, 1.2, 1.9);
      el('path', { d: `M ${X + W + 60} 280 C ${X + W + 120} 230, ${X + W + 120} 120, ${lerp(X + W + 100, X + W - 20, g)} ${lerp(200, 84, g)}`, fill: 'none', stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', opacity: g > 0 ? 1 : 0 });
      if (g >= 1) { cross(X + W - 20, 84, 12, pop(u, 1.9)); pill(800, 150, 'Segmentation Fault', BAD, pop(u, 2.1), { mono: true, fs: 15 }); }
      tx(700, 330, '경계를 어기면 그 프로세스만 죽는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) });
      tx(700, 354, '시스템은 계속 돈다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.4) }); return; }
    const parts = [['Stack ↓', 210, 30, INFO], ['Heap ↑', 296, 30, WARN], ['BSS / Data', 334, 22, MUT], ['Text (code)', 360, 24, INK]];
    parts.forEach(([n, y, h, col], i) => { const s = pop(u, 0.2 + i * 0.3); el('rect', { x: X + 20, y, width: W - 40, height: h, rx: 5, fill: PANEL, stroke: col, 'stroke-width': 2, opacity: s });
      tx(X + W / 2, y + h / 2 + 5, n, { 'font-size': 14, 'font-weight': 700, fill: col, 'text-anchor': 'middle', opacity: s }); });
    grow(X + W / 2 + 80, 244, X + W / 2 + 80, 262, E(u, 1.4, 2.0), INFO); grow(X + W / 2 + 80, 294, X + W / 2 + 80, 276, E(u, 1.4, 2.0), WARN);
    tx(X + W + 90, 230, '스택은 위에서 아래로', { 'font-size': 14.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.5) });
    tx(X + W + 90, 330, '힙은 아래에서 위로', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.7) });
    tx(X + W + 90, 372, '코드·데이터는 고정 자리', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.9) }); }
  function server(cx, cy, u) { R.server(cx, cy - 20, null, { s: 0.8, op: fade(u, 1.5) }); sub(cx, cy + 38, '디스크 · NIC · RAM', fade(u, 1.6)); }

  // 5. syscall: printf 가 libc 를 거쳐 번호 1번 write 가 되고, strace 로 경계 통과를 하나씩 본다
  function regs(u, a) { [['rax', '1', 'write 번호'], ['rdi', '1', 'fd (stdout)'], ['rsi', '"hi\\n"', '버퍼'], ['rdx', '3', '바이트 수']].forEach(([r, v, d], i) => { const y = 92 + i * 54, f = seg(u, a + i * 0.25, a + i * 0.25 + 0.3);
      mono(500, y + 6, r, { 'font-size': 16, 'font-weight': 800, fill: MUT });
      card(610, y, 120, 40, { text: f > 0.5 ? v : '', mono: true, fs: 17, stroke: f > 0.5 ? ACC : GRID, color: ACC, sw: 2 });
      tx(690, y + 6, d, { 'font-size': 14, fill: MUT, opacity: f }); }); }
  function tl(items, u, a, o) { o = o || {}; const y0 = 210;
    el('line', { x1: 30, y1: y0, x2: 930, y2: y0, stroke: BAD, 'stroke-width': 3, 'stroke-dasharray': '9 6' });
    tx(40, 196, 'user', { 'font-size': 14, fill: INFO, 'font-weight': 700 }); tx(40, 236, 'kernel', { 'font-size': 14, fill: ACC, 'font-weight': 700 });
    items.forEach(([n, r], i) => { const x = 140 + i * (o.gap || 150), f = E(u, a + i * 0.3, a + i * 0.3 + 0.35); if (f <= 0) return;
      el('line', { x1: x, y1: 120, x2: x, y2: lerp(120, 300, f), stroke: ACC, 'stroke-width': 2.5 });
      tx(x, 108, n, { 'font-size': 15, 'font-weight': 800, class: 'mono', 'text-anchor': 'middle' });
      if (f >= 1) mono(x, 324, r, { 'font-size': 14.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700 }); }); }
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { const st = [['printf("hi\\n")', '내 코드', INK], ['printf 서식 만들기', 'libc', INFO], ['write(1, "hi\\n", 3)', 'libc', INFO], ['sys_write', '커널', ACC]];
      el('line', { x1: 120, y1: 274, x2: 840, y2: 274, stroke: BAD, 'stroke-width': 3, 'stroke-dasharray': '9 6', opacity: fade(u, 1.5) });
      tx(850, 279, '경계', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.5) });
      st.forEach(([n, z, col], i) => { const y = 60 + i * 86 + (i === 3 ? 20 : 0), s = pop(u, 0.2 + i * 0.5);
        card(420, y, 300, 50, { text: n, mono: true, fs: 16, stroke: col, color: col, fill: i === 3 ? ACCBG : PANEL, s }); tx(600, y + 6, z, { 'font-size': 14.5, fill: MUT, 'font-weight': 700, opacity: s });
        if (i) dot([[420, y - 61 - (i === 3 ? 20 : 0)], [420, y - 26]], seg(u, i * 0.5, i * 0.5 + 0.4), col, 6); });
      tx(60, 380, '우리는 printf만 알면 된다. 경계는 libc 뒤에 숨어 있다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 1) { tx(500, 54, '레지스터에 번호와 인자를 담고', { 'font-size': 15, 'font-weight': 700 });
      regs(u, 0.2);
      const sw = E(u, 1.6, 2.2);
      card(200, 150, 200, 54, { text: 'syscall', mono: true, fs: 20, stroke: INK, s: pop(u, 1.4) }); sub(200, 194, 'CPU 명령 하나', pop(u, 1.4));
      el('rect', { x: 110, y: 250, width: 180, height: 40, rx: 20, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
      el('circle', { cx: lerp(130, 270, sw), cy: 270, r: 16, fill: sw > 0.5 ? ACC : INFO });
      tx(110, 316, 'Ring 3', { 'font-size': 14.5, 'font-weight': 700, fill: INFO }); tx(290, 316, 'Ring 0', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, 'text-anchor': 'end' });
      tx(500, 340, '번호 1번 = write (x86_64)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
      tx(500, 366, '커널이 fd 1 (터미널)에 3바이트를 쓴다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.4) }); return; }
    if (k === 2) { terminal(60, 60, 560, 150, [['$ strace -e write echo hi'], ['write(1, "hi\\n", 3)                = 3', '#fbbf24'], ['hi'], ['+++ exited with 0 +++']], 1 + 3 * seg(u, 0.3, 1.6), { fs: 15 });
      sub(340, 232, 'strace 출력 예시 (이 PC의 WSL에는 strace가 없다)', 1);
      card(780, 120, 200, 64, { rx: 10, stroke: ACC, fill: ACCBG, s: pop(u, 1.8) }); tx(780, 116, '반환값 3', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: pop(u, 1.8) }); sub(780, 140, '실제로 쓴 바이트 수', pop(u, 1.8));
      grow(700, 118, 620, 104, E(u, 2.0, 2.4), ACC);
      tx(60, 300, '이상하게 멈추면 strace를 건다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.2) });
      tx(60, 326, '어느 syscall에서 막혔는지 바로 보인다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.4) }); return; }
    if (k === 3) { tx(40, 54, '$ strace ls /tmp  · 준비 단계', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
      tl([['execve', '= 0'], ['brk', '0x556…'], ['mmap', '0x7f3…']], u, 0.3, { gap: 170 });
      tx(40, 380, '프로그램을 올리고 메모리를 잡는 데 이미 경계를 여러 번 넘는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 4) { tx(40, 54, '$ strace ls /tmp  · 실행 단계', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
      tl([['openat', 'fd 3'], ['getdents64', '248'], ['close', '0'], ['write', '12'], ['exit_group', '?']], u, 0.2, { gap: 165 });
      tx(40, 366, 'fd 표', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
      R.cells(100, 342, ['stdin', 'stdout', 'stderr', '/tmp'], { w: 76, h: 36, fs: 14, style: (i) => i === 3 ? { stroke: ACC, color: ACC, op: u < 1.1 ? fade(u, 0.5) : u > 1.4 ? 0.25 : 1, dash: u > 1.4 ? '4 4' : null } : { stroke: GRID } });
      tx(450, 366, '열기 · 읽기 · 닫기 · 쓰기, I/O의 네 박자', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    // k5: 한 줄 vs 경계 통과 여러 번
    card(170, 120, 220, 70, { text: '$ ls /tmp', mono: true, fs: 22, stroke: INK, s: pop(u, 0.2) }); sub(170, 180, '사람이 친 것은 한 줄', pop(u, 0.2), { 'font-size': 14.5 });
    const kinds = [['execve', '로드'], ['mmap', '메모리'], ['openat', '열기'], ['getdents64', '항목 읽기'], ['write', '출력'], ['exit_group', '종료']];
    kinds.forEach(([n, d], i) => { const y = 70 + i * 44, s = pop(u, 0.6 + i * 0.2);
      grow(290, 120, 470, y, E(u, 0.5 + i * 0.2, 0.8 + i * 0.2), MUT, { plain: true });
      pill(560, y, n, ACC, s, { mono: true, fs: 14.5 }); tx(680, y + 5, d, { 'font-size': 14.5, fill: MUT, opacity: s }); });
    tx(60, 360, 'x86_64 커널 6.6의 번호표는 0~453, 실제 syscall은 약 360개', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
    tx(60, 386, '이 다리 말고 두 세계를 잇는 길은 없다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.3) }); }

  const quiz = [
    { q: 'Ubuntu 22.04에서 cat /proc/version을 쳤다. 여기 찍히는 것은 무엇인가?',
      o: ['Ubuntu라는 배포판의 버전', '지금 돌고 있는 커널이 스스로 적은 버전', '디스크에 저장된 설치 기록'], a: 1,
      why: '/proc/version은 디스크 파일이 아니라 커널이 만들어 주는 글이다. 배포판 이름은 /etc/os-release에 따로 있다.' },
    { q: 'ls /tmp를 실행할 때 디스크에서 /tmp 내용을 읽어 오는 길은 어디에 있는가?',
      o: ['ls 프로그램 안에 디스크 드라이버가 들어 있다', '셸이 디스크를 대신 읽어 준다', '커널 안의 block layer와 드라이버를 거친다'], a: 2,
      why: '앱은 디스크를 직접 못 만진다. 요청은 VFS, block layer, I/O 스케줄러, NVMe 드라이버 순으로 커널 안에서 내려간다.' },
    { q: 'echo *.txt에서 *.txt를 a.txt b.txt로 바꾸는 것은 누구인가?',
      o: ['셸', 'echo 프로그램', '커널의 파일 시스템'], a: 0,
      why: '확장은 명령을 찾기 전에 셸이 한다. echo는 이미 바뀐 a.txt, b.txt를 argv로 받는다.' },
    { q: 'C 프로그램에서 x = x * 2만 계산하는 동안 user와 kernel의 경계는 몇 번 넘는가?',
      o: ['한 번', '0번', '계산할 때마다 두 번'], a: 1,
      why: '순수 계산은 CPU 레지스터 안에서 끝난다. 메모리를 받거나 화면에 쓰는 순간에만 syscall로 경계를 넘는다.' },
    { q: 'strace -e write echo hi의 결과 write(1, "hi\\n", 3) = 3에서 마지막 3은 무엇인가?',
      o: ['syscall 번호', '파일 디스크립터 번호', '실제로 쓴 바이트 수'], a: 2,
      why: '= 뒤는 반환값이다. write는 쓴 바이트 수를 돌려주고, "hi\\n"은 3바이트다. write의 번호는 1번이다.' },
  ];

  const summary = [
    'Linux는 커널 한 층이고 Ubuntu, CentOS는 그 위에 도구와 패키지를 얹은 배포판이다.',
    '커널은 CPU 시간, 메모리, 장치 I/O, 파일 시스템을 나눠 주고 /proc로 상태를 보여 준다.',
    '셸은 한 줄을 토큰으로 나누고 확장한 뒤 PATH에서 명령을 찾아 fork와 exec로 실행한다.',
    '앱은 Ring 3에 갇혀 있어서 메모리, 출력, 파일이 필요할 때마다 syscall로 커널에 부탁한다.',
  ];
  const review = [
    { q: '스크립트에서 ls *.log를 돌렸더니 "No such file"이 났다. *.log 파일은 하나도 없다. 무슨 일이 일어난 것인가?',
      o: ['ls가 와일드카드를 잘못 해석했다', '셸이 확장할 파일이 없어 *.log를 글자 그대로 넘겼다', '커널이 파일 시스템 권한을 거부했다'], a: 1,
      why: '와일드카드는 셸이 푼다. 맞는 파일이 없으면 bash는 *.log를 그대로 argv에 넣고, ls는 그런 이름을 못 찾는다.' },
    { q: '어떤 프로그램이 커널 주소 0xFFFF800000000000 위를 읽으려 했다. 그다음 벌어지는 일은?',
      o: ['그 프로세스만 Segmentation Fault로 죽는다', '시스템 전체가 멈춘다', '커널이 값을 복사해 돌려준다'], a: 0,
      why: 'Ring 3 코드는 커널 영역에 직접 닿을 수 없고, 위반한 프로세스 하나만 끝난다. 경계 덕분에 앱이 죽어도 시스템은 산다.' },
    { q: '명령 하나가 어디서 멈춰 응답이 없다. 셸 수준이 아니라 커널과 주고받는 지점을 보려면 먼저 무엇을 쓰는가?',
      o: ['which로 실행 파일 경로를 본다', 'cat /etc/os-release로 배포판을 본다', 'strace로 어느 syscall에서 멈췄는지 본다'], a: 2,
      why: 'strace는 프로그램이 부른 syscall과 반환값을 줄마다 보여 준다. 마지막으로 찍힌 호출이 막힌 지점이다.' },
  ];

  RA.page({ title: 'Linux 커널과 셸', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
