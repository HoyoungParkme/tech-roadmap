/* I-1-2 파일 시스템 계층 (FHS) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, check, cross, terminal } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const N = (v) => Math.round(v).toLocaleString('en-US');

  // 1. / 루트 한 그루: 코드의 ls / 출력 18개를 두 줄로
  const ROOT = [480, 62];
  const DIRS = ['bin', 'boot', 'dev', 'etc', 'home', 'lib', 'media', 'mnt', 'opt', 'proc', 'root', 'run', 'sbin', 'srv', 'sys', 'tmp', 'usr', 'var'];
  const dpos = (i) => [72 + (i % 9) * 102, i < 9 ? 160 : 222];
  const ROLE = { bin: ['명령', INFO], etc: ['설정', ACC], home: ['사용자', GOOD], usr: ['프로그램', INFO], var: ['변하는 데이터', WARN], tmp: ['임시', MUT], proc: ['커널 가상', BAD], sys: ['장치 가상', BAD], dev: ['장치 = 파일', BAD] };
  function rootTree(k, u, hot, o) { o = o || {};
    card(ROOT[0], ROOT[1], 56, 46, { text: '/', mono: true, fs: 24, stroke: INK, sw: 2.5, s: k === 0 ? pop(u, 0.1) : 1 });
    DIRS.forEach((d, i) => { if (o.row1 && i >= 9) return; const [x, y] = dpos(i), a = k === 0 ? 0.3 + i * 0.09 : -1, g = a < 0 ? 1 : E(u, a, a + 0.35), h = hot && hot.includes(d), dim = hot && !h;
      if (g <= 0) return;
      el('line', { x1: ROOT[0], y1: ROOT[1] + 23, x2: lerp(ROOT[0], x, g), y2: lerp(ROOT[1] + 23, y - 16, g), stroke: h ? (ROLE[d] || [0, ACC])[1] : GRID, 'stroke-width': h ? 2.2 : 1.2 });
      if (g >= 1 || a < 0) card(x, y, 88, 32, { text: d, mono: true, fs: 15, stroke: h ? (ROLE[d] || [0, ACC])[1] : GRID, color: dim ? OFF : h ? (ROLE[d] || [0, ACC])[1] : INK, sw: h ? 2.5 : 1.5, dash: o.ghost && o.ghost.includes(d) ? '5 4' : null, fill: h ? PANEL : null }); }); }
  function roleTags(list, u, a) { list.forEach((d, i) => { const [x, y] = dpos(DIRS.indexOf(d)), [r, col] = ROLE[d], s = pop(u, a + i * 0.3);
      pill(x, y + 38, r, col, s, { fs: 13.5 }); }); }
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { rootTree(0, u);
      const n = Math.round(lerp(0, 18, E(u, 0.3, 2.0)));
      mono(480, 300, '$ ls /  →  ' + n + '개', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle' });
      tx(480, 340, 'C:\\ D:\\ 같은 드라이브 문자 대신 / 하나에서 출발한다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      sub(480, 366, '/로 시작하면 절대 경로', fade(u, 2.3), { 'font-size': 14 }); return; }
    if (k === 1) { rootTree(1, u, ['bin', 'etc', 'home']); roleTags(['bin', 'etc', 'home'], u, 0.3);
      mono(70, 330, '/bin → usr/bin', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.6) });
      tx(260, 330, '요즘 Ubuntu는 링크 하나 (WSL Ubuntu 26.04에서 확인)', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.7) });
      tx(70, 370, '이름이 곧 역할이다. 아무 데나 두면 안 되는 이유', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 2) { rootTree(2, u, ['usr', 'var', 'tmp'], { ghost: ['tmp'] }); roleTags(['usr', 'var', 'tmp'], u, 0.3);
      const lg = E(u, 1.2, 2.4); for (let i = 0; i < 6; i++) el('rect', { x: 420, y: 340 - i * 12, width: 110, height: 9, rx: 2, fill: WARN, opacity: clamp(lg * 6 - i) * 0.8 });
      tx(420, 368, '/var는 자란다', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.2) });
      card(200, 318, 130, 44, { text: '/usr', mono: true, fs: 16, stroke: INFO, color: INFO, s: pop(u, 1.2) }); tx(200, 368, '거의 안 변한다', { 'font-size': 14.5, fill: INFO, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      const tg = 1 - E(u, 1.8, 2.6); card(720, 318, 130, 44, { text: '/tmp', mono: true, fs: 16, stroke: MUT, color: MUT, dash: '5 4', op: 0.25 + 0.75 * tg }); tx(720, 368, '재부팅하면 비워진다', { 'font-size': 14.5, fill: MUT, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) }); return; }
    if (k === 3) { rootTree(3, u, ['proc', 'sys', 'dev'], { ghost: ['proc', 'sys'] }); roleTags(['proc', 'sys', 'dev'], u, 0.3);
      R.dbIcon(180, 330, '디스크', { s: 0.8, stroke: MUT }); cross(180, 326, 18, pop(u, 1.2));
      tx(260, 326, '/proc와 /sys는 디스크에 한 바이트도 없다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.3) });
      tx(260, 352, '/dev/sda는 디스크 장치를 파일처럼 연 것', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.7) });
      tx(260, 384, '"모든 것은 파일" 이 가장 잘 보이는 곳', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.2) }); return; }
    // k4·k5: 마운트. 아래 디스크가 트리의 가지에 붙는다
    rootTree(4, u, k === 4 ? ['home', 'tmp', 'mnt'] : ['home'], { row1: k === 5 });
    const DK = [['sda1', 'ext4', '/', ROOT, ACC], ['sda2', 'ext4', '/home', dpos(4), GOOD], ['tmpfs', 'RAM', '/tmp', dpos(15), WARN], ['sdb1', 'vfat · USB', '/mnt/usb', dpos(7), INFO]];
    DK.forEach(([d, ty, m, [px, py], col], i) => { const x = 140 + i * 225, y = 350, lit = k === 5 && i === 1 && u > 1.6, g = k === 4 ? E(u, 0.4 + i * 0.4, 0.9 + i * 0.4) : 1;
      card(x, y, 150, 52, { rx: 8, stroke: lit ? GOOD : col, fill: lit ? GOODBG : PANEL, sw: lit ? 3 : 2, op: k === 5 && !lit ? 0.45 : 1 });
      tx(x, y - 3, d, { 'font-size': 16, 'font-weight': 800, class: 'mono', fill: col, 'text-anchor': 'middle', opacity: k === 5 && !lit ? 0.45 : 1 }); sub(x, y + 16, ty, k === 5 && !lit ? 0.45 : 1);
      if (k === 4 && g > 0) { const ty2 = py + (i === 0 ? 23 : 16); el('line', { x1: x, y1: y - 26, x2: lerp(x, px, g), y2: lerp(y - 26, ty2, g), stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
        if (g >= 1) mono(lerp(x, px, 0.5) + 8, lerp(y - 26, ty2, 0.5), m, { 'font-size': 14, 'font-weight': 700, fill: col }); } });
    if (k === 4) { const [ux, uy] = dpos(7); card(ux, uy + 46, 70, 30, { text: 'usb', mono: true, fs: 14, stroke: INFO, color: INFO, s: pop(u, 1.9) }); return; }
    const [hx, hy] = dpos(4); card(hx, hy + 50, 90, 32, { text: 'edgar', mono: true, fs: 15, stroke: GOOD, color: GOOD, s: pop(u, 0.2) });
    dot([[ROOT[0], ROOT[1] + 23], [hx, hy - 16], [hx, hy + 34]], seg(u, 0.4, 1.5), ACC, 8);
    pill(700, 60, 'cd /home/edgar', INK, pop(u, 0.2), { mono: true, fs: 15 });
    tx(560, 300, '경로만 썼는데 sda2가 알아서 불려 나온다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }

  // 2. 3대 디렉터리 /etc · /var · /usr
  const COL = [['/etc', '설정', ACC, 170], ['/var', '변하는 데이터', WARN, 480], ['/usr', '프로그램 + 라이브러리', INFO, 790]];
  function colHead(i, on, s) { const [n, d, col, x] = COL[i]; card(x, 54, 280, 50, { rx: 10, stroke: on ? col : GRID, fill: on ? PANEL : SOFT, sw: on ? 2.5 : 1.5, s });
    tx(x - 124, 61, n, { 'font-size': 19, 'font-weight': 800, class: 'mono', fill: on ? col : MUT, opacity: s ?? 1 }); tx(x + 124, 60, d, { 'font-size': 14, fill: MUT, 'text-anchor': 'end', opacity: s ?? 1 }); }
  function rows(i, list, u, a, o) { o = o || {}; const [, , col, x] = COL[i];
    list.forEach(([f, r], j) => { const y = 108 + j * 36, g = a == null ? 1 : seg(u, a + j * 0.18, a + j * 0.18 + 0.3); if (g <= 0) return;
      el('rect', { x: x - 140, y: y - 14, width: 280 * g, height: 30, rx: 5, fill: o.hot && o.hot(j) ? (o.hotBg || ACCBG) : PANEL, stroke: GRID, 'stroke-width': 1.2, opacity: o.op ?? 1 });
      mono(x - 130, y + 6, f, { 'font-size': 14.5, 'font-weight': 700, fill: o.hot && o.hot(j) ? col : INK, opacity: (o.op ?? 1) * g });
      if (r && o.roles) tx(x + 130, y + 6, r, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: (o.op ?? 1) * fade(u, o.roles + j * 0.18) }); }); }
  const ETC = [['passwd', '계정'], ['hosts', 'IP ↔ 이름'], ['hostname', '이 머신 이름'], ['resolv.conf', 'DNS'], ['fstab', '부팅 마운트'], ['ssh/sshd_config', 'SSH 서버'], ['nginx/nginx.conf', 'Nginx']];
  const VAR = [['log/', '로그'], ['log/syslog', ''], ['log/nginx/', ''], ['lib/', 'DB · 패키지 상태'], ['lib/mysql/', ''], ['cache/', '지워도 된다'], ['spool/', '메일 · 프린트 큐']];
  const USR = [['bin/', '일반 명령'], ['sbin/', '관리자 명령'], ['lib/', '공유 .so'], ['local/', '직접 설치분'], ['share/', '문서 · 폰트']];
  function s2(t, c) { const { k, u } = c;
    if (k === 4) { colHead(0, true); colHead(1, true); colHead(2, true);
      rows(0, ETC.slice(0, 5), u, null, { op: 1 - E(u, 0.4, 1.0) * 0.6 }); rows(1, VAR.slice(0, 5), u, null, { op: 1 - E(u, 0.6, 1.2) * 0.6 }); rows(2, USR, u, null, { op: 0.35 });
      fly(170, 160, 330, 352, seg(u, 0.5, 1.3), '/etc', { mono: true, stay: true }); fly(480, 160, 450, 352, seg(u, 0.8, 1.6), '/var', { mono: true, fill: WARN, stay: true });
      el('rect', { x: 250, y: 320, width: 300, height: 66, rx: 12, fill: 'none', stroke: GOOD, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: fade(u, 0.3) });
      tx(560, 360, '← 백업', { 'font-size': 17, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.4) });
      card(790, 352, 230, 54, { text: '재설치로 복구', fs: 16, stroke: INFO, color: INFO, s: pop(u, 1.8) });
      tx(480, 412, '못 되살리는 것은 설정과 데이터뿐', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    const on = k <= 1 ? 0 : k === 2 ? 1 : 2;
    [0, 1, 2].forEach((i) => colHead(i, i === on, i === on && k !== 1 ? pop(u, 0.1) : 1));
    if (k === 0) { rows(0, ETC.slice(0, 5).map(([f]) => [f]).concat([['ssh/'], ['nginx/']]), u, 0.3);
      pill(170, 380, '전부 사람이 읽는 텍스트', ACC, pop(u, 1.9), { fs: 14.5 });
      tx(480, 200, 'vim 하나로', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.1) }); tx(480, 226, '시스템 설정을 다 바꾼다', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 1) { el('rect', { x: 30, y: 82, width: 900, height: 270, rx: 12, fill: PANEL, stroke: ACC, 'stroke-width': 2 });
      ETC.forEach(([f, r], j) => { const y = 112 + j * 34, s = seg(u, 0.2 + j * 0.25, 0.5 + j * 0.25);
        mono(60, y + 6, '/etc/' + f, { 'font-size': 16, 'font-weight': 700, opacity: s }); grow(340, y, 340 + 120 * s, y, s, MUT, { plain: true });
        tx(480, y + 6, r, { 'font-size': 15, 'font-weight': 700, fill: j === 4 ? WARN : ACC, opacity: s }); });
      tx(600, 194, 'fstab', { 'font-size': 14.5, 'font-weight': 700, class: 'mono', fill: WARN, opacity: fade(u, 1.4) }); tx(660, 194, '= 부팅 때 무엇을 어디에 붙일지 적은 표', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.4) });
      tx(480, 390, '서버가 이상하면 hosts · resolv.conf · fstab부터', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); return; }
    if (k === 2) { rows(1, VAR, u, 0.2, { roles: 0.6, hot: (j) => j <= 4, hotBg: WARNBG });
      const g = E(u, 1.4, 2.6); [['log', 0.35], ['lib', 0.55]].forEach(([n, f], i) => { const x = 700 + i * 90;
        el('rect', { x, y: 360 - 200 * f * g, width: 56, height: 200 * f * g, rx: 4, fill: WARN, opacity: 0.75 }); mono(x + 28, 384, n, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700 }); });
      el('line', { x1: 680, y1: 360, x2: 900, y2: 360, stroke: MUT, 'stroke-width': 1.5 });
      tx(170, 200, '용량 경보가 뜨면', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); tx(170, 226, '/var/log · /var/lib부터', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 2.1) });
      sub(790, 410, '막대 길이는 예시', fade(u, 1.6)); return; }
    rows(2, USR, u, 0.2, { roles: 0.6, hot: (j) => j === 0 || j === 3, hotBg: INFOBG });
    tx(60, 320, '$ which ls', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 1.4) }); pill(330, 314, '/usr/bin/ls', INFO, pop(u, 1.6), { mono: true, fs: 14.5 }); tx(430, 320, '패키지로 깔린 것', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.7) });
    tx(60, 366, '직접 넣은 것', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); pill(330, 360, '/usr/local/bin/myapp', WARN, pop(u, 2.1), { mono: true, fs: 14.5 }); }

  // 3. /home 과 /tmp
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { terminal(40, 50, 420, 190, ['$ echo $HOME', '/home/edgar', '$ cd ~', '$ pwd', '/home/edgar'], 1 + 4 * seg(u, 0.2, 1.8), { fs: 15 });
      sub(250, 262, 'WSL Ubuntu에서 실제로 나온 값', 1);
      const nodes = [['/', 620, 80], ['home', 620, 170], ['edgar', 620, 260], ['tmp', 790, 170]];
      grow(620, 103, 620, 151, 1, GRID, { plain: true }); grow(620, 189, 620, 241, 1, GRID, { plain: true }); grow(640, 100, 780, 153, 1, GRID, { plain: true });
      nodes.forEach(([n, x, y]) => card(x, y, 90, 36, { text: n, mono: true, fs: 15, stroke: n === 'edgar' && u > 1.4 ? GOOD : GRID, color: n === 'edgar' && u > 1.4 ? GOOD : INK, sw: 2 }));
      const m = E(u, 0.9, 1.6), mx = lerp(790, 620, m), my = lerp(170, 260, m); el('circle', { cx: mx + 62, cy: my, r: 9, fill: ACC });
      tx(mx + 78, my + 5, '현재 위치', { 'font-size': 14, 'font-weight': 700, fill: ACC });
      tx(500, 350, '~ 는 셸이 $HOME으로 바꿔 주는 약어', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(500, 378, '스크립트에서는 $HOME이 더 안전하다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.2) }); return; }
    const VIS = ['Documents', 'Downloads', 'Desktop'], DOT = [['.bashrc', '셸 설정'], ['.ssh', '키'], ['.config', '앱 설정'], ['.cache', '캐시']];
    if (k === 1 || k === 2) { tx(40, 54, '/home/edgar', { 'font-size': 17, 'font-weight': 800, class: 'mono', fill: GOOD });
      VIS.forEach((n, i) => card(130 + i * 200, 110, 170, 42, { text: n, mono: true, fs: 15, stroke: INK, s: k === 1 ? pop(u, 0.2 + i * 0.15) : 1 }));
      const show = k === 1 ? 0.35 : lerp(0.35, 1, E(u, 0.3, 1.0));
      DOT.forEach(([n, r], i) => { const x = 130 + i * 200; card(x, 186, 170, 42, { text: n, mono: true, fs: 15, stroke: i === 1 && k === 2 ? BAD : INFO, color: INFO, dash: show < 0.9 ? '5 4' : null, op: k === 1 ? fade(u, 0.8 + i * 0.15) * show : show });
        sub(x, 226, r, k === 1 ? fade(u, 1.0 + i * 0.15) : 1); });
      if (k === 1) { tx(40, 300, '점(.)으로 시작하면 숨김 파일', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.7) });
        tx(40, 328, '설정을 옮길 때는 점파일만 챙기면 대부분 된다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) }); return; }
      mono(40, 286, '$ ls -la ~', { 'font-size': 15, 'font-weight': 700 });
      mono(40, 322, 'drwx------  .ssh', { 'font-size': 16, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0) });
      'rwx------'.split('').forEach((b, i) => card(380 + i * 40 + Math.floor(i / 3) * 12, 318, 34, 36, { text: b, mono: true, fs: 16, stroke: i < 3 ? GOOD : GRID, color: i < 3 ? GOOD : MUT, s: pop(u, 1.2 + i * 0.07) }));
      ['주인', '그룹', '그 밖'].forEach((g, i) => sub(420 + i * 132, 356, g, fade(u, 1.6)));
      tx(780, 316, '= 700', { 'font-size': 18, 'font-weight': 800, class: 'mono', fill: GOOD, opacity: fade(u, 1.9) });
      tx(40, 400, '느슨하면 ssh가 키 사용을 거부한다 (키 파일은 600)', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 3) { tx(40, 54, '$ ls /tmp', { 'font-size': 16, 'font-weight': 700, class: 'mono' });
      [['systemd-private-…', '서비스 전용 임시 폴더', MUT], ['vscode-sock', '소켓 파일', ACC], ['.X11-unix/', '화면 서버 소켓', ACC]].forEach(([n, r, col], i) => { const y = 106 + i * 60, s = pop(u, 0.3 + i * 0.3);
        card(220, y, 300, 44, { text: n, mono: true, fs: 15, stroke: col, color: col === MUT ? INK : col, s }); tx(390, y + 5, r, { 'font-size': 14.5, fill: MUT, opacity: s }); });
      card(640, 300, 140, 50, { text: '프로그램 A', fs: 15, s: pop(u, 1.3) }); card(860, 300, 140, 50, { text: '프로그램 B', fs: 15, s: pop(u, 1.3) });
      el('circle', { cx: 750, cy: 300, r: 16, fill: ACCBG, stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 1.5) }); mono(750, 340, '.sock', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.5) });
      for (let i = 0; i < 3; i++) dot([[710, 300], [734, 300]], ((t * 1.2 + i / 3) % 1) * (u > 1.6 ? 1 : 0), ACC, 4);
      for (let i = 0; i < 3; i++) dot([[766, 300], [790, 300]], ((t * 1.2 + i / 3 + 0.5) % 1) * (u > 1.6 ? 1 : 0), ACC, 4);
      tx(40, 330, '사람이 만든 파일은 거의 없다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
      tx(40, 356, '프로그램끼리 대화하는 공용 자리', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.1) }); return; }
    if (k === 4) { R.spans(40, 66, [['drwxrwxrw', { 'font-weight': 700 }], ['t', { fill: WARN, 'font-weight': 800, 'text-decoration': 'underline' }], ['  /tmp', { 'font-weight': 700 }]], { 'font-size': 17 });
      tx(40, 100, 't = sticky bit', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.4) });
      [['A의 파일 ← A', true], ['B의 파일 ← A', false]].forEach(([s, ok], i) => { const y = 150 + i * 50; tx(40, y + 5, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.3) });
        if (ok) check(230, y, 10, pop(u, 0.8)); else cross(230, y, 9, pop(u, 1.1)); });
      tx(40, 252, '누구나 쓰지만 남의 것은 못 지운다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.2) });
      el('rect', { x: 470, y: 50, width: 440, height: 190, rx: 12, fill: SOFT, stroke: GRID }); tx(490, 76, 'RAM', { 'font-size': 15, 'font-weight': 800 });
      tx(890, 76, 'tmpfs 8G (예시)', { 'font-size': 14, fill: MUT, 'text-anchor': 'end' });
      const wipe = E(u, 2.0, 2.6); ['xxx.sock', 'build-cache', 'unzip/'].forEach((n, i) => card(560 + i * 130, 150, 116, 42, { text: n, mono: true, fs: 14, stroke: WARN, op: (1 - wipe) * fade(u, 1.4 + i * 0.1) }));
      if (u > 2.0) { el('line', { x1: lerp(480, 900, wipe), y1: 100, x2: lerp(480, 900, wipe), y2: 220, stroke: BAD, 'stroke-width': 4 }); }
      pill(690, 300, '재부팅', BAD, pop(u, 1.9), { fs: 15 });
      tx(470, 360, '/tmp에 큰 파일을 쌓으면 메모리가 준다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    // k5: 재부팅을 지나도 남는가
    el('line', { x1: 560, y1: 50, x2: 560, y2: 330, stroke: BAD, 'stroke-width': 3, 'stroke-dasharray': '8 6' }); pill(560, 40, '재부팅', BAD, 1, { fs: 14 });
    [['/home/edgar', '작업물 · 코드', true, GOOD], ['/var/tmp', '보통 30일 뒤 정리', true, WARN], ['/tmp', '휘발', false, MUT]].forEach(([n, d, ok, col], i) => { const y = 110 + i * 86, g = E(u, 0.3 + i * 0.3, 1.6 + i * 0.3);
      mono(40, y + 6, n, { 'font-size': 17, 'font-weight': 800, fill: col }); tx(40, y + 30, d, { 'font-size': 14, fill: MUT });
      el('rect', { x: 240, y: y - 14, width: 300, height: 28, rx: 6, fill: col, opacity: 0.5 });
      if (ok) { el('rect', { x: 580, y: y - 14, width: 300 * g, height: 28, rx: 6, fill: col, opacity: 0.5 }); if (g >= 1) check(900, y, 10); }
      else if (u > 1.4) cross(600, y, 10, pop(u, 1.4)); });
    tx(40, 380, '코드와 DB 파일은 절대 /tmp에 두지 않는다', { 'font-size': 15.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.2) }); }

  // 4. /proc · /sys: 디스크 0바이트, 커널이 그 자리에서 만드는 파일
  function s4(t, c) { const { k, u } = c, b = c.beat;
    if (k === 0) { mono(40, 60, '$ mount | grep proc', { 'font-size': 15, 'font-weight': 700 });
      R.spans(40, 92, [['proc on /proc type '], ['proc', { fill: WARN, 'font-weight': 800, 'text-decoration': 'underline' }], [' (rw,nosuid,nodev,noexec,…)']], { 'font-size': 15, opacity: fade(u, 0.4) });
      tx(40, 150, '$ df -h / /proc   (WSL Ubuntu 실제 실행)', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 1.0) });
      [['/', '1007G', 6.9 / 1007, INK], ['/proc', '0', 0, WARN]].forEach(([m, sz, f, col], i) => { const y = 190 + i * 60;
        mono(40, y + 18, m, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: fade(u, 1.2 + i * 0.3) });
        el('rect', { x: 140, y, width: 500, height: 26, rx: 5, fill: SOFT, stroke: GRID, opacity: fade(u, 1.2 + i * 0.3) });
        el('rect', { x: 140, y, width: Math.max(i ? 0 : 6, 500 * f * E(u, 1.3, 2.0)), height: 26, rx: 5, fill: ACC, opacity: fade(u, 1.2 + i * 0.3) });
        mono(660, y + 18, '크기 ' + sz, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: fade(u, 1.4 + i * 0.3) }); });
      tx(40, 330, '파일처럼 보일 뿐 디스크에는 실체가 없다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.1) });
      sub(700, 330, '/의 크기는 환경마다 다르다', fade(u, 2.1)); return; }
    if (k === 1) { mono(40, 54, '$ cat /proc/cpuinfo', { 'font-size': 15, 'font-weight': 700 });
      for (let i = 0; i < 4; i++) { const s = pop(u, 0.3 + i * 0.3), x = 40 + i * 225;
        el('rect', { x, y: 80, width: 210, height: 130, rx: 8, fill: PANEL, stroke: i ? GRID : ACC, 'stroke-width': i ? 1.5 : 2.5, opacity: s });
        mono(x + 12, 106, 'processor : ' + i, { 'font-size': 14.5, 'font-weight': 700, fill: i ? MUT : ACC, opacity: s });
        if (!i) [['vendor_id', 'GenuineIntel'], ['cpu MHz', '2400.000'], ['model', 'i7-12700H']].forEach(([a, v], j) => { mono(x + 12, 134 + j * 24, a, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.7 + j * 0.2) }); mono(x + 198, 134 + j * 24, v, { 'font-size': 13.5, 'text-anchor': 'end', opacity: fade(u, 0.7 + j * 0.2) }); }); }
      tx(40, 252, '코어 수만큼 같은 블록이 반복된다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      sub(745, 238, '값은 예시 (이 PC는 AMD Ryzen 5 5600, 12개)', fade(u, 1.6));
      pill(160, 320, 'lscpu', INFO, pop(u, 2.0), { mono: true, fs: 16 }); grow(220, 320, 330, 320, E(u, 2.1, 2.4), INFO); tx(345, 326, '이 파일을 읽어 정리해 보여 준다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { mono(40, 54, '$ cat /proc/meminfo | head -3', { 'font-size': 15, 'font-weight': 700 });
      [['MemTotal', 16384000, INK], ['MemFree', 2048000, MUT], ['MemAvailable', 8192000, GOOD]].forEach(([n, v, col], i) => { const y = 92 + i * 56, g = E(u, 0.3 + i * 0.3, 1.2 + i * 0.3);
        mono(40, y + 15, n, { 'font-size': 15, 'font-weight': 700, fill: col });
        R.hbar(200, y, 460, v, 16384000, { u: g, col, h: 22, text: N(v * g) + ' kB' }); });
      sub(430, 268, '16GB 머신 예시 값', 1);
      card(170, 330, 220, 50, { text: 'free가 보여 주는 숫자', fs: 15, stroke: INFO, color: INFO, s: pop(u, 1.6) }); grow(280, 330, 380, 330, E(u, 1.8, 2.1), INFO); tx(395, 336, '= 이 파일', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(560, 336, '볼 값은 MemFree가 아니라 MemAvailable', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, opacity: fade(u, 2.3) }); return; }
    if (k === 3) { tx(40, 54, '/proc 아래 숫자 폴더 = 프로세스 하나 (PID는 이 PC의 예시)', { 'font-size': 15, 'font-weight': 700 });
      const pids = ['1', '154', '155', '156', '161', '166', '183', '187', '208', '222'];
      pids.forEach((p, i) => { const x = 60 + (i % 5) * 82, y = 92 + Math.floor(i / 5) * 48, s = pop(u, 0.1 + i * 0.06);
        card(x, y, 72, 36, { text: p, mono: true, fs: 15, stroke: i === 0 ? ACC : GRID, color: i === 0 ? ACC : INK, s }); });
      tx(40, 186, '/proc/1 = systemd (WSL Ubuntu에서 확인)', { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.9) });
      card(150, 260, 160, 44, { text: '/proc/self', mono: true, fs: 15, stroke: WARN, color: WARN, s: pop(u, 1.1) }); grow(232, 260, 310, 260, E(u, 1.3, 1.6), WARN); tx(320, 266, '나를 읽는 그 프로세스', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.5) });
      zone(500, 76, 430, 300, '/proc/self/', { fill: SOFT });
      ['cmdline', 'cwd', 'fd/', 'maps', 'status'].forEach((f, i) => { const s = pop(u, 1.2 + i * 0.12); card(570 + (i % 3) * 120, 128 + Math.floor(i / 3) * 50, 104, 36, { text: f, mono: true, fs: 14.5, stroke: i === 4 ? INK : GRID, s }); });
      ['Name:   cat', 'State:  R (running)', 'VmRSS:  2048 kB'].forEach((l, i) => mono(530, 270 + i * 28, l, { 'font-size': 15, opacity: fade(u, 1.8 + i * 0.2) }));
      sub(780, 360, 'VmRSS는 예시', fade(u, 2.3)); return; }
    if (k === 4 || k === 5) { const T = [['/sys', 80, 70], ['class', 220, 70], ['net', 360, 70], ['eth0', 500, 50], ['lo', 500, 100], ['wlan0', 500, 150], ['block', 220, 230], ['sda', 360, 230]];
      T.forEach(([n, x, y], i) => { const s = k === 4 ? pop(u, 0.2 + i * 0.15) : 1; card(x, y, 104, 36, { text: n, mono: true, fs: 15, stroke: n === 'eth0' || n === 'sda' ? ACC : INK, color: n === 'eth0' || n === 'sda' ? ACC : INK, s }); });
      [[132, 70, 168, 70], [272, 70, 308, 70], [412, 70, 448, 50], [412, 70, 448, 100], [412, 70, 448, 150], [132, 80, 168, 230], [272, 230, 308, 230]].forEach(([a, b2, c2, d], i) => grow(a, b2, c2, d, k === 4 ? E(u, 0.3 + i * 0.15, 0.6 + i * 0.15) : 1, MUT, { plain: true }));
      if (k === 4) { tx(620, 80, '장치를 종류별로 묶은 트리', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
        tx(620, 108, '/proc = 프로세스 · 커널', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.9) }); tx(620, 132, '/sys = 장치 · 드라이버', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) });
        sub(520, 196, '이 PC의 WSL에는 eth0 · lo만 있다', fade(u, 2.2)); return; }
      grow(552, 50, 640, 50, E(u, 0.2, 0.5), ACC); mono(650, 56, 'speed  1000', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 0.4) }); tx(800, 56, '1Gbps', { 'font-size': 15, fill: MUT, opacity: fade(u, 0.6) });
      grow(412, 230, 500, 230, E(u, 0.8, 1.1), ACC); const n = tween(0, 976773168, u, 1.0);
      mono(510, 236, 'size  ' + N(n), { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 0.9) });
      mono(510, 280, '× 512바이트 섹터', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.6) });
      mono(510, 314, '= 500,107,862,016 B  ≈ 500GB', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.0) });
      tx(40, 380, '장치 속성 하나 = 파일 하나. 일부는 echo로 쓰기도 된다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    // k6: 명령들의 정체
    [['ps', 0], ['top', 1], ['free', 2], ['lsblk', 3], ['lscpu', 4]].forEach(([n, i]) => { const y = 70 + i * 62, s = pop(u, 0.2 + i * 0.15); pill(150, y, n, INK, s, { mono: true, fs: 17 }); });
    card(700, 130, 230, 120, { rx: 12, stroke: ACC, fill: ACCBG, s: pop(u, 0.6) }); tx(700, 124, '/proc', { 'font-size': 22, 'font-weight': 800, class: 'mono', fill: ACC, 'text-anchor': 'middle', opacity: pop(u, 0.6) }); sub(700, 150, 'PID 폴더 · meminfo · cpuinfo', pop(u, 0.6));
    card(700, 320, 230, 90, { rx: 12, stroke: INFO, fill: INFOBG, s: pop(u, 0.8) }); tx(700, 316, '/sys/block', { 'font-size': 20, 'font-weight': 800, class: 'mono', fill: INFO, 'text-anchor': 'middle', opacity: pop(u, 0.8) });
    [[0, 110], [1, 130], [2, 150]].forEach(([i, ty]) => grow(200, 70 + i * 62, 582, ty, E(u, 1.0 + i * 0.2, 1.4 + i * 0.2), ACC));
    grow(210, 256, 582, 316, E(u, 1.6, 2.0), INFO); grow(210, 318, 582, 170, E(u, 1.8, 2.2), ACC);
    tx(480, 404, '마법이 아니라 파일을 읽어 정리해 주는 도구들', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); }

  // 5. FHS: 어느 배포판이든 같은 자리
  function mini(x, y, s, hot) { ['/etc', '/var', '/usr', '/home'].forEach((d, i) => { el('rect', { x: x - 50, y: y + i * 26, width: 100, height: 22, rx: 4, fill: hot === d ? ACCBG : PANEL, stroke: hot === d ? ACC : GRID, 'stroke-width': 1.5, opacity: s });
      mono(x, y + i * 26 + 16, d, { 'font-size': 13.5, 'text-anchor': 'middle', fill: hot === d ? ACC : INK, opacity: s }); }); }
  function crumb(parts, y, u, a, col) { let x = 60; parts.forEach((p, i) => { const s = pop(u, a + i * 0.3), w = tw(p, 17) + 26; card(x + w / 2, y, w, 40, { text: p, mono: true, fs: 17, stroke: i === parts.length - 1 ? col : GRID, color: i === parts.length - 1 ? col : INK, sw: 2, s });
      x += w; if (i < parts.length - 1) { grow(x + 2, y, x + 20, y, E(u, a + i * 0.3 + 0.2, a + i * 0.3 + 0.4), MUT); x += 26; } }); }
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { ['Ubuntu', 'CentOS', 'Amazon Linux', 'Alpine', 'Debian'].forEach((d, i) => { const x = 110 + i * 185, s = pop(u, 0.2 + i * 0.25);
        card(x, 160, 160, 190, { rx: 12, stroke: INK, sw: 2, s }); tx(x, 90, d, { 'font-size': 15.5, 'font-weight': 800, 'text-anchor': 'middle', opacity: s }); mini(x, 112, s); });
      tx(480, 310, 'FHS = Filesystem Hierarchy Standard', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(480, 340, 'Linux 재단이 관리하는 디렉터리 표준', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      tx(480, 380, '처음 보는 서버도 어디를 열지 안다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 1) { tx(60, 70, 'Q. Nginx 설정을 바꿔야 한다', { 'font-size': 17, 'font-weight': 800 });
      crumb(['/', 'etc', 'nginx', 'nginx.conf'], 140, u, 0.3, ACC);
      [['/etc/ssh/sshd_config', 'SSH'], ['/etc/hosts', '이름 ↔ IP']].forEach(([p, d], i) => { mono(60, 230 + i * 40, p, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.6 + i * 0.25) }); tx(360, 230 + i * 40, d, { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6 + i * 0.25) }); });
      tx(60, 350, '패키지로 깐 서비스는 /etc/<이름>/을 만든다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 2) { tx(60, 70, 'Q. 로그를 봐야 한다', { 'font-size': 17, 'font-weight': 800 });
      crumb(['/', 'var', 'log', 'nginx', 'access.log'], 140, u, 0.3, WARN);
      mono(60, 220, '$ tail -f /var/log/nginx/access.log', { 'font-size': 15, opacity: fade(u, 1.4) });
      card(720, 290, 260, 70, { rx: 10, stroke: INFO, fill: INFOBG, s: pop(u, 1.7) }); tx(720, 284, 'systemd 저널', { 'font-size': 16, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle', opacity: pop(u, 1.7) }); sub(720, 306, '파일 로그와 따로 보관', pop(u, 1.7));
      mono(60, 296, '$ journalctl -u nginx', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) }); grow(300, 290, 586, 290, E(u, 2.0, 2.4), INFO);
      tx(60, 370, '/var/log에 없으면 journalctl을 본다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 3) { [['/usr/bin', '패키지 매니저가 관리', INFO, ['ls', 'git', 'python3']], ['/usr/local/bin', '사람이 넣는 자리', WARN, ['myapp']]].forEach(([d, n, col, items], i) => { const y = 80 + i * 120;
        mono(60, y + 6, d, { 'font-size': 17, 'font-weight': 800, fill: col }); tx(60, y + 32, n, { 'font-size': 14, fill: MUT });
        el('rect', { x: 260, y: y - 20, width: 420, height: 60, rx: 8, fill: SOFT, stroke: col, 'stroke-width': 2 });
        items.forEach((it, j) => card(320 + j * 110, y + 10, 96, 36, { text: it, mono: true, fs: 15, stroke: col, color: col, s: i === 1 ? 1 : pop(u, 0.2 + j * 0.1) })); });
      fly(820, 60, 320, 210, seg(u, 0.5, 1.3), 'myapp', { mono: true, fill: WARN });
      mono(60, 330, '~/.ssh/', { 'font-size': 17, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.6) });
      ['id_rsa', 'id_rsa.pub', 'known_hosts'].forEach((f, i) => card(330 + i * 150, 324, 136, 36, { text: f, mono: true, fs: 14.5, stroke: GOOD, color: GOOD, s: pop(u, 1.7 + i * 0.15) }));
      tx(60, 400, '패키지 영역과 내 영역을 섞지 않는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 4) { mono(40, 60, '$ cat /proc/loadavg', { 'font-size': 15, 'font-weight': 700 });
      [['1분', 0.45], ['5분', 0.32], ['15분', 0.28]].forEach(([n, v], i) => { const g = E(u, 0.3 + i * 0.25, 1.0 + i * 0.25);
        el('rect', { x: 80 + i * 110, y: 260 - 300 * v * g, width: 70, height: 300 * v * g, rx: 4, fill: ACC, opacity: 0.8 });
        mono(115 + i * 110, 252 - 300 * v * g, v.toFixed(2), { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: g }); tx(115 + i * 110, 284, n, { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' }); });
      el('line', { x1: 70, y1: 260, x2: 400, y2: 260, stroke: MUT });
      mono(480, 60, '$ du -sh /var/log/* | sort -h | tail', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
      const vals = [3, 8, 1, 6, 4], srt = E(u, 1.4, 2.2), order = vals.map((v, i) => i).sort((a, b2) => vals[a] - vals[b2]);
      vals.forEach((v, i) => { const pos = order.indexOf(i), y = lerp(96 + i * 40, 96 + pos * 40, srt);
        el('rect', { x: 480, y, width: 40 * v, height: 28, rx: 4, fill: pos === 4 && srt > 0.9 ? BAD : WARN, opacity: fade(u, 1.1) }); });
      sub(640, 316, '막대는 예시 · 맨 아래가 용량 범인', fade(u, 2.0));
      tx(40, 380, '디스크가 찼다는 알람이면 /var/log부터 훑는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    const RULE = [['설정', '/etc', ACC], ['로그', '/var/log', WARN], ['명령', '/usr/bin', INFO], ['내 파일', '~ (/home)', GOOD], ['잠깐', '/tmp', MUT], ['프로세스', '/proc/<PID>', BAD]];
    RULE.forEach(([q, a, col], i) => { const x = 170 + (i % 3) * 310, y = 120 + Math.floor(i / 3) * 140, s = pop(u, 0.2 + i * 0.25);
      card(x, y, 280, 104, { rx: 12, stroke: col, sw: 2.5, s }); tx(x, y - 12, q + ' 이면', { 'font-size': 16, 'font-weight': 700, fill: MUT, 'text-anchor': 'middle', opacity: s });
      mono(x, y + 22, a, { 'font-size': 21, 'font-weight': 800, fill: col, 'text-anchor': 'middle', opacity: s }); });
    tx(480, 400, '5초 안에 떠올리면 된다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }

  const quiz = [
    { q: '새 USB 디스크를 꽂아 /mnt/usb에 마운트했다. 그 디스크의 파일은 어디서 보이는가?',
      o: ['새로 생긴 E: 같은 드라이브 문자 아래', '/ 트리 안의 /mnt/usb 폴더 아래', '/dev 아래에서만 보인다'], a: 1,
      why: 'Linux에는 드라이브 문자가 없다. 디스크는 정한 폴더에 붙어 하나의 / 트리 일부가 된다.' },
    { q: '서버를 재설치할 때 백업하지 않아도 되는 곳은 어디인가?',
      o: ['/etc', '/var', '/usr'], a: 2,
      why: '/usr의 프로그램과 라이브러리는 패키지를 다시 깔면 돌아온다. 설정(/etc)과 데이터(/var)는 되살릴 수 없다.' },
    { q: '/tmp가 drwxrwxrwt인데 다른 사용자가 만든 파일을 rm하면 어떻게 되는가?',
      o: ['sticky bit 때문에 지워지지 않는다', '누구나 쓰기 가능하니 지워진다', '재부팅 뒤에 지워진다'], a: 0,
      why: '끝의 t가 sticky bit다. 누구나 파일을 만들 수 있지만 지우는 것은 자기 파일만 된다.' },
    { q: 'df로 보면 /proc의 크기가 0이다. 그런데도 cat /proc/meminfo에 숫자가 나오는 이유는?',
      o: ['meminfo가 압축돼 있어서', '커널이 읽는 순간 내용을 만들어 주기 때문에', '메모리 정보가 /var에 따로 저장돼 있어서'], a: 1,
      why: '/proc는 디스크에 없는 가상 파일 시스템이다. free나 ps도 결국 커널이 만들어 주는 이 파일들을 읽는다.' },
    { q: 'systemd로 띄운 서비스의 로그가 /var/log에 없다. 다음으로 볼 곳은?',
      o: ['/etc/systemd 폴더', '/tmp 아래 임시 로그', 'journalctl -u <서비스>'], a: 2,
      why: 'systemd는 로그를 자체 저널에 보관한다. 파일 로그는 /var/log, 저널은 journalctl로 본다.' },
  ];

  const summary = [
    'Linux에는 드라이브 문자가 없고 모든 디스크와 장치가 / 한 그루 트리의 폴더로 붙는다.',
    '설정은 /etc, 자라는 데이터는 /var, 프로그램은 /usr에 둔다. 백업은 /etc와 /var면 된다.',
    '/home은 재부팅해도 남고 /tmp는 비워진다. sticky bit라서 남의 /tmp 파일은 못 지운다.',
    '/proc와 /sys는 디스크 크기가 0이다. ps와 free는 커널이 만든 이 파일을 읽을 뿐이다.',
  ];
  const review = [
    { q: '디스크 사용량 경보가 왔다. du로 먼저 훑어볼 곳으로 가장 알맞은 것은?',
      o: ['/var/log와 /var/lib', '/usr/bin', '/proc'], a: 0,
      why: '로그와 DB처럼 계속 자라는 데이터는 /var에 쌓인다. /proc는 디스크를 쓰지 않고 /usr는 거의 변하지 않는다.' },
    { q: '빌드 산출물을 /tmp에 두고 서버를 재부팅했더니 사라졌다. 재부팅을 버텨야 하는 임시 파일은 어디에 두는가?',
      o: ['/proc/self', '/var/tmp', '/sys/block'], a: 1,
      why: '/tmp는 재부팅 때 비워지고 tmpfs면 RAM에 있다. /var/tmp는 재부팅 뒤에도 남고 보통 30일쯤 지나 정리된다.' },
    { q: 'lsblk가 보여 주는 디스크 크기를 직접 확인하려고 cat /sys/block/sda/size를 했더니 976773168이 나왔다. 이 값을 읽는 법은?',
      o: ['바이트 수라서 약 1GB다', 'KB 단위라서 약 1TB다', '512바이트 섹터 수라서 약 500GB다'], a: 2,
      why: '/sys/block/<dev>/size는 512바이트 섹터 수다. 976773168 × 512는 약 500GB다.' },
  ];

  RA.page({ title: '디렉터리 트리 (FHS)', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
