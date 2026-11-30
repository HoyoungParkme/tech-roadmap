/* I-2-2 패키지 매니저 (apt / dnf / pacman / brew / snap) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, check, cross, terminal, spans } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const typed = (s, u, a, b) => s.slice(0, Math.round(s.length * seg(u, a, b)));
  // 패키지 상자: 꼭대기 띠가 있는 작은 상자
  function pkg(x, y, name, o) { o = o || {}; const w = o.w || Math.max(110, tw(name, 14.5) + 28), h = 46, col = o.col || INK, s = o.s ?? 1, op = o.op ?? 1;
    const g = R.G(x, y, s, op);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 6, fill: o.fill || PANEL, stroke: col, 'stroke-width': o.sw || 2, 'stroke-dasharray': o.dash }, g);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: 9, rx: 3, fill: col, opacity: 0.55 }, g);
    tx(0, 12, name, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', class: 'mono', fill: o.tcol || INK }, g); }
  function cmdline(x, y, w, cmd, u, a, b, o) { o = o || {}; el('rect', { x, y: y - 24, width: w, height: 40, rx: 8, fill: INK });
    spans(x + 14, y + 2, [['$ ', { fill: '#4ade80', 'font-weight': 700 }], [a == null ? cmd : typed(cmd, u, a, b), { fill: 'var(--panel)' }]], { 'font-size': o.fs || 16 }); }

  // 1. apt: 저장소 목록 → 설치 → 의존성 풀기 → 조회 → 지우기 → 콤보
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { cmdline(40, 50, 420, 'sudo apt update', u, 0.1, 0.6);
      R.server(140, 220, 'archive.ubuntu.com', { s: 0.9 });
      zone(560, 120, 370, 200, '/var/lib/apt/lists', { fill: SOFT });
      for (let i = 0; i < 8; i++) { const f = seg(u, 0.6 + i * 0.15, 1.0 + i * 0.15); if (f <= 0) continue;
        if (f < 1) fly(220, 200, 610 + (i % 4) * 85, 180 + Math.floor(i / 4) * 60, f, '목록', {}); else card(610 + (i % 4) * 85, 180 + Math.floor(i / 4) * 60, 70, 40, { rx: 4, text: '목록', fs: 13.5, stroke: INFO, color: INFO }); }
      tx(560, 350, '350 packages can be upgraded', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 2.0) }); sub(820, 376, '숫자는 예시', fade(u, 2.0));
      tx(40, 390, '설치는 아직 안 했다. 받아 온 것은 "무엇이 있는지" 목록뿐', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 1) { cmdline(40, 50, 420, 'sudo apt install nginx', u, 0.1, 0.6);
      pkg(480, 150, 'nginx', { col: ACC, s: pop(u, 0.6) });
      [['nginx-core', 300], ['nginx-common', 660]].forEach(([n, x], i) => { grow(480, 174, x, 230, E(u, 0.9 + i * 0.3, 1.3 + i * 0.3), MUT); pkg(x, 258, n, { col: INFO, s: pop(u, 1.2 + i * 0.3) }); });
      tx(480, 340, 'The following NEW packages will be installed:', { 'font-size': 14.5, class: 'mono', 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      tx(480, 366, 'nginx nginx-common nginx-core', { 'font-size': 15, 'font-weight': 800, class: 'mono', fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      sub(480, 400, 'Ubuntu 22.04 출력을 줄인 예시', fade(u, 2.1)); return; }
    if (k === 2) { tx(40, 46, '$ apt-cache depends nginx   (WSL Ubuntu 26.04 실제 실행)', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
      pkg(480, 100, 'nginx', { col: ACC });
      const D = ['libc6', 'libcrypt1', 'libpcre2-8-0', 'libssl3t64', 'zlib1g', 'nginx-common'];
      D.forEach((d, i) => { const x = 95 + i * 154, y = 220, inst = i < 5, f = E(u, 0.3 + i * 0.15, 0.7 + i * 0.15), judge = u > 1.3 + i * 0.12;
        grow(480, 124, x, y - 26, f, MUT);
        if (f >= 1) { pkg(x, y, d, { col: judge ? (inst ? MUT : ACC) : INK, w: 140, op: judge && inst ? 0.55 : 1 });
          if (judge) { if (inst) { check(x + 58, y - 30, 8); sub(x, y + 44, '이미 있음', 1, { 'font-size': 13.5 }); } else pill(x, y + 44, '새로 받음', ACC, pop(u, 1.9), { fs: 13.5 }); } } });
      cmdline(40, 336, 470, 'apt-get -s install nginx', u, null, null, { fs: 15 });
      mono(530, 340, '2 newly installed', { 'font-size': 18, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.2) });
      tx(40, 392, '-s는 계산만 한다. 이미 깔린 것은 빼고 모자란 것만 받는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.4) }); return; }
    if (k === 3) { cmdline(40, 50, 420, 'apt show nginx', u, 0.1, 0.5);
      [['Package', 'nginx'], ['Version', '1.18.0-6ubuntu14.4']].forEach(([a, b], i) => { mono(60, 110 + i * 32, a + ':', { 'font-size': 15, fill: MUT, opacity: fade(u, 0.6 + i * 0.2) }); mono(200, 110 + i * 32, b, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.2) }); });
      sub(560, 142, '22.04 예시', fade(u, 0.8));
      mono(60, 190, 'Depends:', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.0) });
      ['nginx-core', 'nginx-full', 'nginx-light'].forEach((n, i) => { const x = 280 + i * 230; pkg(x, 250, n, { col: i ? MUT : ACC, s: pop(u, 1.1 + i * 0.2), op: i ? 0.7 : 1 }); if (i) mono(x - 115, 256, '|', { 'font-size': 22, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.4) }); });
      tx(480, 320, '| 는 "이 중 하나면 된다"', { 'font-size': 15.5, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
      tx(40, 390, 'apt search로 이름을 찾고, apt show로 버전과 Depends를 먼저 본다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 4) { const parts = [['/usr/sbin/nginx', '프로그램', INFO], ['/etc/nginx/', '설정', WARN], ['nginx-common', '딸려 온 의존성', MUT]];
      [['remove', [0], 90], ['purge', [0, 1], 330], ['autoremove', [2], 570]].forEach(([cmd, del, x], j) => { const a = 0.3 + j * 0.7;
        mono(x, 60, 'apt ' + cmd, { 'font-size': 17, 'font-weight': 800, fill: j === 1 ? BAD : INK, opacity: fade(u, a) });
        parts.forEach(([p, d, col], i) => { const y = 110 + i * 70, gone = del.includes(i) && u > a + 0.4;
          card(x + 100, y, 200, 50, { rx: 8, stroke: gone ? OFF : col, color: gone ? OFF : INK, dash: gone ? '5 4' : null, op: fade(u, a) });
          mono(x + 100, y - 2, p, { 'font-size': 14, 'text-anchor': 'middle', fill: gone ? OFF : INK, 'text-decoration': gone ? 'line-through' : null, opacity: fade(u, a) });
          sub(x + 100, y + 17, d, fade(u, a)); }); });
      tx(40, 360, 'remove는 설정을 남기고, purge는 /etc까지 지운다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
      tx(40, 388, 'autoremove는 이제 아무도 안 쓰는 의존성을 치운다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.4) }); return; }
    const steps = [['apt update', '목록'], ['apt upgrade -y', '전부 최신'], ['apt install -y git curl vim', '도구 설치']];
    steps.forEach(([s, d], i) => { const x = 40 + [0, 210, 470][i], w = [180, 220, 410][i], s0 = pop(u, 0.2 + i * 0.4);
      card(x + w / 2, 120, w, 50, { text: s, mono: true, fs: 15, stroke: ACC, color: ACC, s: s0 }); sub(x + w / 2, 162, d, s0);
      if (i) mono(x - 15, 126, '&&', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: MUT, opacity: s0 }); });
    dot([[40, 200], [920, 200]], seg(u, 1.4, 2.4), ACC, 8);
    tx(40, 260, '-y = "계속할까요?" 에 미리 yes', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.5) });
    tx(40, 290, '&& = 앞이 성공해야 다음으로', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.8) });
    tx(40, 350, 'apt list --installed · --upgradable로 상태를 본다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.1) }); }

  // 2. yum / dnf
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { [['yum', ['CentOS 7', 'Amazon Linux 2'], MUT, 230], ['dnf', ['RHEL 8+ · CentOS 8+', 'Fedora', 'Amazon Linux 2023'], ACC, 680]].forEach(([n, ds, col, x], i) => {
        card(x, 80, 150, 56, { text: n, mono: true, fs: 24, stroke: col, color: col, sw: 3, s: pop(u, 0.2 + i * 0.6) });
        ds.forEach((d, j) => { const y = 170 + j * 56; grow(x, j ? y - 35 : 110, x, y - 21, E(u, 0.4 + i * 0.6 + j * 0.15, 0.7 + i * 0.6 + j * 0.15), col, { plain: true }); card(x, y, 240, 42, { text: d, fs: 15, stroke: col, s: pop(u, 0.6 + i * 0.6 + j * 0.15) }); }); });
      grow(320, 80, 590, 80, E(u, 1.6, 2.1), ACC); tx(455, 66, '후속', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      tx(480, 400, '이름만 다르고 서브커맨드는 같다. 서버 버전만 보면 된다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); return; }
    if (k === 1) { cmdline(40, 50, 420, 'sudo dnf install nginx', u, 0.1, 0.6);
      tx(40, 110, 'Dependencies resolved.', { 'font-size': 15, 'font-weight': 700, class: 'mono', fill: GOOD, opacity: fade(u, 0.7) });
      const cols = [['Package', 40], ['Arch', 260], ['Version', 420], ['Size', 640]], row = ['nginx', 'x86_64', '1.20.1-9.el9', '39 k'];
      el('line', { x1: 40, y1: 132, x2: lerp(40, 720, E(u, 0.8, 1.2)), y2: 132, stroke: INK, 'stroke-width': 2 });
      cols.forEach(([h, x], i) => { mono(x, 160, h, { 'font-size': 15, fill: MUT, 'font-weight': 700, opacity: fade(u, 1.0 + i * 0.1) }); mono(x, 196, row[i], { 'font-size': 16, 'font-weight': 700, fill: i ? INK : ACC, opacity: fade(u, 1.4 + i * 0.15) }); });
      el('line', { x1: 40, y1: 214, x2: lerp(40, 720, E(u, 1.8, 2.1)), y2: 214, stroke: INK, 'stroke-width': 2 });
      mono(40, 260, 'Is this ok [y/N]: ', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(40, 330, '무엇이 얼마나 깔리는지 표로 먼저 보여 주고 묻는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); sub(820, 196, 'RHEL 9 예시', fade(u, 1.6)); return; }
    if (k === 2) { cmdline(40, 50, 420, 'dnf info nginx', u, 0.1, 0.5);
      [['Name', 'nginx'], ['Version', '1.20.1'], ['Repository', 'appstream']].forEach(([a, b], i) => { mono(60, 110 + i * 32, a, { 'font-size': 15, fill: MUT, opacity: fade(u, 0.5 + i * 0.2) }); mono(220, 110 + i * 32, ': ' + b, { 'font-size': 15, 'font-weight': 700, fill: i === 2 ? ACC : INK, opacity: fade(u, 0.5 + i * 0.2) }); });
      [['BaseOS', 'OS 뼈대 (커널 · 셸 · 기본 도구)', INFO, 270], ['AppStream', '앱 · 언어 런타임 · 서버', ACC, 700]].forEach(([n, d, col, x], i) => {
        R.dbIcon(x - 140, 300, null, { s: 0.6, stroke: col, op: fade(u, 1.2 + i * 0.3) });
        tx(x - 90, 296, n, { 'font-size': 17, 'font-weight': 800, fill: col, opacity: fade(u, 1.2 + i * 0.3) }); tx(x - 90, 322, d, { 'font-size': 14, fill: MUT, opacity: fade(u, 1.3 + i * 0.3) }); });
      pkg(700, 220, 'nginx', { col: ACC, s: pop(u, 1.9) }); grow(700, 244, 640, 276, E(u, 2.0, 2.3), ACC);
      tx(40, 400, 'RHEL 계열 저장소는 두 갈래다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 3) { [['upgrade', 'upgrade'], ['remove', 'remove'], ['autoremove', 'autoremove'], ['makecache', 'update']].forEach(([d, a], i) => { const y = 70 + i * 54, s = pop(u, 0.2 + i * 0.2);
        card(200, y, 220, 42, { text: 'dnf ' + d, mono: true, fs: 15, stroke: ACC, color: ACC, s }); grow(312, y, 488, y, E(u, 0.3 + i * 0.2, 0.6 + i * 0.2), MUT); card(600, y, 220, 42, { text: 'apt ' + a, mono: true, fs: 15, stroke: INFO, color: INFO, s }); });
      tx(780, 76, '거의 1:1', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      mono(40, 330, 'dnf groupinstall "Development Tools"', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.5) });
      ['gcc', 'make', 'git', 'gdb'].forEach((n, i) => pkg(520 + i * 110, 326, n, { w: 96, col: WARN, s: pop(u, 1.8 + i * 0.12) }));
      tx(40, 390, '이름 하나로 묶음 설치는 dnf 쪽 기능 (묶음 구성은 예시)', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.3) }); return; }
    // k4: 외부 저장소 + rpm 직접 설치
    mono(40, 60, 'dnf config-manager --add-repo …/docker-ce.repo', { 'font-size': 15, 'font-weight': 700 });
    R.dbIcon(820, 80, null, { s: 0.55, stroke: INFO, op: pop(u, 0.4) }); tx(820, 130, 'docker-ce 저장소', { 'font-size': 14, fill: INFO, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.5) });
    [['rpm -ivh ./mypackage.rpm', false, 190], ['dnf localinstall ./mypackage.rpm', true, 320]].forEach(([cmd, ok, y], i) => { const a = 0.8 + i * 0.7;
      mono(40, y, cmd, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, a) });
      pkg(560, y - 6, 'mypackage', { col: ok ? GOOD : BAD, s: pop(u, a + 0.2) });
      pkg(760, y - 6, 'libfoo', { col: ok ? GOOD : BAD, dash: ok ? null : '5 4', s: pop(u, a + 0.4), w: 100 }); grow(620, y - 6, 708, y - 6, E(u, a + 0.4, a + 0.6), ok ? GOOD : BAD);
      if (ok) check(840, y - 30, 9, pop(u, a + 0.6)); else { cross(840, y - 30, 8, pop(u, a + 0.6)); tx(700, y + 36, '의존성 없음 → 실패', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, a + 0.6) }); } });
    sub(700, 400, 'libfoo는 설명용 이름', fade(u, 2.2)); }

  // 3. pacman
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { [['-S', 'Sync 설치', ACC], ['-R', 'Remove 삭제', BAD], ['-Q', 'Query 조회', INFO]].forEach(([f, d, col], i) => { const x = 170 + i * 310, s = pop(u, 0.2 + i * 0.3);
        card(x, 100, 110, 80, { text: f, mono: true, fs: 34, stroke: col, color: col, sw: 3, s }); tx(x, 170, d, { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: s }); });
      [['-Ss', 's = search', 170], ['-Syu', 'y = DB 동기화, u = 업그레이드', 480]].forEach(([f, d, x], i) => { const s = pop(u, 1.3 + i * 0.4);
        spans(x - 40, 270, [[f.slice(0, 2), { fill: ACC, 'font-weight': 800 }], [f.slice(2), { fill: WARN, 'font-weight': 800 }]], { 'font-size': 30, opacity: s }); tx(x - 40, 304, d, { 'font-size': 14.5, fill: MUT, opacity: s }); });
      tx(40, 390, '대문자가 동작, 뒤에 붙는 소문자가 옵션', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 1) { cmdline(40, 50, 420, 'sudo pacman -S nginx', u, 0.1, 0.6);
      mono(40, 110, 'resolving dependencies...', { 'font-size': 15, opacity: fade(u, 0.7) });
      pkg(200, 190, 'nginx-1.24.0-1', { col: ACC, s: pop(u, 1.0) }); mono(40, 260, 'Packages (1)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.1) });
      tx(480, 170, 'Total Download Size', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.3) });
      R.hbar(480, 190, 300, 1.2 * E(u, 1.4, 2.2), 1.2, { col: ACC, h: 22, text: (1.2 * E(u, 1.4, 2.2)).toFixed(1) + ' MiB' });
      tx(40, 360, 'rolling release라 받는 버전이 늘 최신 (버전은 예시)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 2) { cmdline(40, 50, 420, 'sudo pacman -Syu', u, 0.1, 0.5);
      [[':: Synchronizing package databases...', 0.6], [':: Starting full system upgrade...', 1.3]].forEach(([s, a], i) => mono(40, 110 + i * 30, s, { 'font-size': 15, opacity: fade(u, a) }));
      const X = (v) => 80 + v * 110; el('line', { x1: 60, y1: 270, x2: 900, y2: 270, stroke: INK, 'stroke-width': 3 });
      for (let v = 0; v < 8; v++) { const on = clamp((E(u, 0.6, 2.2) * 8) - v); el('circle', { cx: X(v), cy: 270, r: 8 * on, fill: v === 7 ? ACC : OFF }); }
      pill(X(7), 236, '지금', ACC, pop(u, 2.2), { fs: 14 }); tx(60, 310, '정해진 대형 릴리스 없이 계속 흐른다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6) });
      tx(40, 380, '일부만 올리면 깨진다. 항상 -Syu로 전체를 맞춘다', { 'font-size': 15.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.3) }); return; }
    if (k === 3) { const L = [['-R', '패키지만', 72, ACC], ['-Rs', '+ 안 쓰는 의존성', 116, WARN], ['-Rns', '+ 설정 파일까지', 160, BAD]];
      L.slice().reverse().forEach(([f, d, r, col], j) => { const i = 2 - j, g = E(u, 0.3 + i * 0.5, 0.8 + i * 0.5); el('circle', { cx: 300, cy: 214, r: r * g, fill: 'none', stroke: col, 'stroke-width': 3 }); });
      pkg(300, 214, 'nginx', { col: ACC });
      L.forEach(([f, d, r, col], i) => { const s = pop(u, 0.6 + i * 0.5); mono(600, 120 + i * 70, 'pacman ' + f, { 'font-size': 18, 'font-weight': 800, fill: col, opacity: s }); tx(600, 146 + i * 70, d, { 'font-size': 15, opacity: s }); });
      tx(600, 380, '-Qi 정보 · -Ql 파일 목록', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.2) }); return; }
    if (k === 4) { zone(40, 50, 380, 220, '공식 저장소 (core · extra)', { fill: INFOBG, color: INFO }); zone(500, 50, 420, 220, 'AUR (커뮤니티)', { fill: WARNBG, color: WARN });
      pkg(230, 160, 'nginx', { col: INFO, s: pop(u, 0.3) });
      el('rect', { x: 560, y: 100, width: 150, height: 120, rx: 6, fill: PANEL, stroke: WARN, 'stroke-width': 2, opacity: fade(u, 0.6) }); mono(575, 126, 'PKGBUILD', { 'font-size': 15, 'font-weight': 800, fill: WARN, opacity: fade(u, 0.6) });
      for (let i = 0; i < 4; i++) el('rect', { x: 575, y: 140 + i * 18, width: 110 - i * 15, height: 6, rx: 3, fill: OFF, opacity: fade(u, 0.7) });
      R.person(800, 150, '한 번 읽고 설치', { s: pop(u, 1.0) });
      mono(560, 250, 'yay -S google-chrome', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.3) });
      mono(40, 330, 'sudo pacman -Sc', { 'font-size': 17, 'font-weight': 700, opacity: fade(u, 1.7) });
      [0, 1, 2, 3].forEach((i) => pkg(360 + i * 120, 326, 'old', { w: 100, col: MUT, op: 1 - E(u, 2.0 + i * 0.1, 2.4 + i * 0.1) }));
      tx(40, 390, '오래된 캐시를 비운다', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.9) }); return; }
    cmdline(40, 50, 560, 'sudo pacman -Syu --noconfirm', u, 0.1, 0.6);
    tx(40, 110, '묻지 않고 전체 업그레이드 → 무인 업데이트', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8) });
    [['/etc/nginx/nginx.conf', '내가 고친 설정', INK], ['/etc/nginx/nginx.conf.pacnew', '새 버전 기본 설정', WARN]].forEach(([f, d, col], i) => { const y = 190 + i * 60, s = pop(u, 1.1 + i * 0.4);
      mono(60, y, f, { 'font-size': 16, 'font-weight': 700, fill: col, opacity: s }); tx(480, y, d, { 'font-size': 14.5, fill: MUT, opacity: s }); });
    tx(40, 320, '.pacnew는 사람이 직접 합쳐야 한다', { 'font-size': 15.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.9) });
    tx(40, 380, '그래서 서버보다 워크스테이션 · 데스크탑에 맞다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); }

  // 4. brew
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { cmdline(40, 50, 420, 'which brew', u, 0.1, 0.4);
      [['Apple Silicon (M1 · M2 · M3)', '/opt/homebrew/bin/brew', ACC], ['Intel Mac', '/usr/local/bin/brew', INFO], ['Linux', '/home/linuxbrew/.linuxbrew/bin/brew', GOOD]].forEach(([a, p, col], i) => { const y = 130 + i * 76, s = pop(u, 0.5 + i * 0.35);
        tx(40, y + 6, a, { 'font-size': 15.5, 'font-weight': 700, opacity: s }); grow(300, y, 360, y, E(u, 0.6 + i * 0.35, 0.9 + i * 0.35), col); mono(372, y + 6, p, { 'font-size': 16, 'font-weight': 700, fill: col, opacity: s }); });
      tx(40, 390, '기계마다 PATH가 갈린다. 설치 뒤 which로 확인한다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 1) { cmdline(40, 50, 420, 'brew install nginx', u, 0.1, 0.5); tx(480, 56, 'sudo 없음', { 'font-size': 16, 'font-weight': 800, fill: GOOD, opacity: fade(u, 0.6) });
      card(150, 200, 170, 90, { rx: 10, stroke: WARN, fill: WARNBG, s: pop(u, 0.6) }); tx(150, 194, 'bottle', { 'font-size': 17, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: pop(u, 0.6) }); sub(150, 218, '미리 빌드된 묶음', pop(u, 0.6));
      for (let i = 0; i < 6; i++) dot([[230, 190], [440, 190 + (i - 2.5) * 12]], seg(u, 1.0 + i * 0.1, 1.6 + i * 0.1), WARN, 5);
      zone(460, 120, 460, 170, '/opt/homebrew/Cellar/nginx/1.25.3', { fill: SOFT });
      mono(480, 190, '26 files', { 'font-size': 22, 'font-weight': 800, opacity: fade(u, 1.7) }); mono(680, 190, '2.3MB', { 'font-size': 22, 'font-weight': 800, opacity: fade(u, 1.8) });
      tx(480, 260, '사용자가 이 폴더의 주인이라 sudo가 필요 없다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) });
      tx(40, 360, '컴파일 없이 부어 넣기만 하니 빠르다 (버전은 예시)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { cmdline(40, 50, 420, 'brew search nginx', u, 0.1, 0.5);
      zone(40, 100, 420, 160, '==> Formulae  (명령줄 도구)', { fill: SOFT });
      ['nginx', 'nginx-full', 'nginx-mod-stream'].forEach((n, i) => mono(64, 156 + i * 30, n, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.15) }));
      zone(500, 100, 420, 160, 'Cask  (GUI 앱)', { fill: INFOBG, color: INFO });
      tx(524, 160, '검색 결과가 둘로 나뉜다', { 'font-size': 15, opacity: fade(u, 1.2) });
      mono(40, 320, 'nginx: stable 1.25.3 (bottled)', { 'font-size': 17, 'font-weight': 700, opacity: fade(u, 1.6) }); sub(560, 320, 'brew info nginx · 예시', fade(u, 1.6), { 'text-anchor': 'start' });
      tx(40, 380, 'bottled = 내 기계용 bottle이 준비돼 있다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) }); return; }
    if (k === 3) { [['brew update', '목록 (메타데이터)', INFO, 0.2], ['brew upgrade', '실제 패키지', ACC, 0.8], ['brew cleanup', '옛 버전 캐시 삭제', MUT, 1.4]].forEach(([cmd, d, col, a], i) => { const y = 80 + i * 90;
        card(200, y, 260, 54, { text: cmd, mono: true, fs: 17, stroke: col, color: col, sw: 2.5, s: pop(u, a) }); grow(340, y, 420, y, E(u, a + 0.2, a + 0.4), col); tx(440, y + 6, d, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, a + 0.3) });
        if (i === 2) ['1.25.1', '1.25.2'].forEach((v, j) => pkg(720 + j * 120, y, v, { w: 100, col: MUT, op: 1 - E(u, 1.8 + j * 0.2, 2.3 + j * 0.2) })); });
      tx(40, 390, 'update와 upgrade는 다른 명령이다. 순서대로 쓴다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 4) { cmdline(40, 50, 560, 'brew install --cask visual-studio-code', u, 0.1, 0.7);
      ['visual-studio-code', 'docker', 'google-chrome'].forEach((n, i) => { const x = 180 + i * 300; R.browser(x, 200, 220, 120, null, { s: pop(u, 0.8 + i * 0.3) }); mono(x, 212, n, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0 + i * 0.3) }); });
      tx(40, 340, 'GUI 앱도 명령 한 줄. 새 맥 세팅을 스크립트로 만든다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      sub(480, 380, '--cask는 macOS 전용', fade(u, 2.2)); return; }
    // k5: leaves · Brewfile
    pkg(150, 110, 'nginx', { col: ACC, s: pop(u, 0.2) }); pkg(420, 110, 'git', { col: ACC, s: pop(u, 0.3) });
    ['openssl', 'pcre2'].forEach((d, i) => { grow(150, 134, 80 + i * 140, 196, E(u, 0.4, 0.7), MUT, { plain: true }); pkg(80 + i * 140, 220, d, { col: MUT, s: pop(u, 0.6), w: 120 }); });
    tx(40, 290, 'brew list = 전부', { 'font-size': 15, 'font-weight': 700, class: 'mono', opacity: fade(u, 0.9) }); tx(40, 318, 'brew leaves = 직접 깐 것만 (위 두 개)', { 'font-size': 15, 'font-weight': 700, fill: ACC, class: 'mono', opacity: fade(u, 1.2) });
    el('rect', { x: 620, y: 70, width: 290, height: 170, rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: fade(u, 1.5) }); mono(636, 96, 'Brewfile', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) });
    ['brew "nginx"', 'brew "git"', 'cask "docker"'].forEach((l, i) => mono(636, 130 + i * 30, l, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.7 + i * 0.15) }));
    fly(400, 300, 760, 150, seg(u, 1.4, 1.9), 'brew bundle dump', { mono: true });
    tx(620, 290, 'brew bundle로 다른 맥에 그대로', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); }

  // 5. snap / flatpak
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { cmdline(40, 50, 420, 'snap version', u, 0.1, 0.5);
      [['snap', '2.61'], ['snapd', '2.61']].forEach(([a, b], i) => { mono(60, 110 + i * 32, a, { 'font-size': 16, fill: MUT, opacity: fade(u, 0.6 + i * 0.2) }); mono(200, 110 + i * 32, b, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.2) }); });
      sub(330, 142, '버전은 예시', fade(u, 0.9));
      card(700, 220, 300, 110, { rx: 12, stroke: ACC, fill: ACCBG, s: pop(u, 1.2) }); tx(700, 212, 'Ubuntu = snapd 기본 탑재', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: pop(u, 1.2) }); sub(700, 238, '이 PC의 WSL Ubuntu에도 /usr/bin/snap', pop(u, 1.2));
      tx(40, 390, 'apt · dnf는 배포판에 묶여 있다. snap은 그 울타리를 넘으려는 시도', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 1) { cmdline(40, 50, 560, 'sudo snap install code --classic', u, 0.1, 0.6);
      [['Name', 'Version', 'Rev'], ['core22', '20231101', '1033'], ['firefox', '120.0.1-2', '3626']].forEach((r, i) => r.forEach((v, j) => mono(60 + j * 200, 120 + i * 34, v, { 'font-size': 16, 'font-weight': i ? 700 : 400, fill: i === 1 ? WARN : i ? INK : MUT, opacity: fade(u, 0.8 + i * 0.25) })));
      tx(660, 160, 'core22 = 앱이 기대는 런타임', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.6) }); sub(780, 186, 'snap list · 값은 예시', fade(u, 1.6));
      tx(40, 300, '--classic', { 'font-size': 17, 'font-weight': 800, class: 'mono', fill: ACC, opacity: fade(u, 1.9) }); tx(160, 300, '샌드박스를 느슨하게 풀어 파일시스템에 닿게 한다', { 'font-size': 15, opacity: fade(u, 2.0) });
      tx(40, 360, '개발 도구는 대개 --classic이 필요하다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { card(200, 110, 280, 60, { text: 'snap refresh', mono: true, fs: 19, stroke: ACC, color: ACC, s: pop(u, 0.2) });
      const a = (t * 2) % (2 * Math.PI); el('path', { d: 'M 380 110 a 26 26 0 1 1 -1 -1', fill: 'none', stroke: ACC, 'stroke-width': 3, transform: `rotate(${a * 57.3} 380 110)`, opacity: fade(u, 0.4) });
      tx(200, 170, '기본으로 알아서 돈다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      mono(40, 260, 'flatpak remote-add --if-not-exists flathub …', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      R.dbIcon(820, 250, 'flathub', { s: 0.7, stroke: INFO, op: pop(u, 1.6) }); grow(640, 254, 770, 254, E(u, 1.7, 2.1), INFO);
      tx(40, 340, 'flatpak은 저장소 등록이 첫 단계', { 'font-size': 15.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.2) }); return; }
    if (k === 3) { cmdline(40, 50, 640, 'flatpak install flathub com.visualstudio.code', u, 0.1, 0.7);
      const P = [['com', '최상위 도메인'], ['visualstudio', '만든 곳'], ['code', '앱 이름']]; let x = 120;
      P.forEach(([p, d], i) => { const w = tw(p, 24) + 40, s = pop(u, 0.9 + i * 0.3); card(x + w / 2, 180, w, 60, { text: p, mono: true, fs: 24, stroke: INFO, color: INFO, sw: 2.5, s }); sub(x + w / 2, 236, d, s, { 'font-size': 14 });
        x += w; if (i < 2) { mono(x + 10, 190, '.', { 'font-size': 30, 'font-weight': 800, opacity: s }); x += 20; } });
      tx(40, 320, '역도메인 이름이 앱 ID다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.0) });
      mono(40, 360, 'flatpak run com.visualstudio.code', { 'font-size': 16, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.3) }); return; }
    if (k === 4) { zone(40, 50, 420, 270, 'apt: 라이브러리를 나눠 쓴다', { fill: SOFT });
      zone(500, 50, 420, 270, 'snap · flatpak: 앱마다 통째로', { fill: WARNBG, color: WARN });
      ['앱 A', '앱 B', '앱 C'].forEach((a, i) => { const x = 110 + i * 140; pkg(x, 120, a, { w: 100, col: INK, s: pop(u, 0.2) }); grow(x, 144, 250, 236, E(u, 0.4, 0.8), MUT, { plain: true }); });
      pkg(250, 260, 'libssl 하나', { col: GOOD, s: pop(u, 0.8), w: 150 });
      ['앱 A', '앱 B', '앱 C'].forEach((a, i) => { const x = 570 + i * 140, s = pop(u, 1.1 + i * 0.2); pkg(x, 120, a, { w: 100, col: WARN, s }); pkg(x, 190, 'libssl', { w: 100, col: WARN, s }); pkg(x, 260, '런타임', { w: 100, col: WARN, s }); });
      [['디스크 사용량 큼', 0], ['시작 0.5~2초 느림 (예시)', 1]].forEach(([s, i]) => tx(40 + i * 420, 370, s, { 'font-size': 15.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.9 + i * 0.25) })); return; }
    if (k === 5) { ['앱 A', '앱 B', '앱 C'].forEach((a, i) => { const x = 180 + i * 300, s = pop(u, 0.2 + i * 0.2);
        el('rect', { x: x - 110, y: 80, width: 220, height: 180, rx: 14, fill: 'none', stroke: GOOD, 'stroke-width': 3, 'stroke-dasharray': '8 5', opacity: s });
        pkg(x, 140, a, { w: 110, col: INK, s }); pkg(x, 205, i === 1 ? 'libssl 3.x' : 'libssl 1.1', { w: 120, col: i === 1 ? INFO : WARN, s }); lock(x + 86, 96, s); });
      tx(480, 300, '버전이 달라도 서로 부딪치지 않는다 (버전은 예시)', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      [['배포판이 달라도 같은 패키지', 0], ['샌드박스 보안', 1], ['자동 업데이트', 2]].forEach(([s, i]) => { check(90 + i * 300, 360, 9, pop(u, 1.8 + i * 0.2)); tx(110 + i * 300, 366, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8 + i * 0.2) }); }); return; }
    const M = [['서버 (Ubuntu · RHEL)', 'apt · dnf', ACC], ['macOS', 'brew', INFO], ['데스크탑 GUI 앱', 'snap · flatpak', WARN], ['진짜 격리가 필요하면', 'Docker · Podman', GOOD]];
    M.forEach(([a, b, col], i) => { const y = 70 + i * 76, s = pop(u, 0.2 + i * 0.35);
      tx(60, y + 6, a, { 'font-size': 17, 'font-weight': 700, opacity: s }); grow(370, y, 480, y, E(u, 0.3 + i * 0.35, 0.6 + i * 0.35), col);
      card(640, y, 260, 50, { text: b, mono: true, fs: 18, stroke: col, color: col, sw: 2.5, s }); });
    tx(480, 395, '서버는 apt · dnf로 충분하다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }
  function lock(x, y, s) { R.lock(x, y, true, GOOD, s); }

  const quiz = [
    { q: 'Ubuntu 26.04에서 apt-get -s install nginx를 하니 nginx와 nginx-common 두 개만 새로 깔린다고 나왔다. 의존성 6개 중 나머지는 왜 빠졌는가?',
      o: ['libc6 같은 나머지는 이미 설치돼 있어서', '-s 옵션이 의존성을 무시해서', 'nginx-common이 나머지를 포함해서'], a: 0,
      why: 'apt는 의존성을 따라가며 이미 있는 패키지는 건너뛴다. libc6, libssl3t64 같은 5개는 이미 깔려 있었다.' },
    { q: 'Amazon Linux 2023 서버에 nginx를 설치하려면 어떤 명령을 쓰는가?',
      o: ['sudo apt install nginx', 'sudo dnf install nginx', 'sudo pacman -S nginx'], a: 1,
      why: 'Amazon Linux 2는 yum, AL2023은 dnf를 쓴다. RHEL 계열이고 .rpm 패키지다.' },
    { q: 'pacman -Rns nginx에서 n과 s가 더해 지우는 것은 무엇인가?',
      o: ['다른 패키지가 쓰는 공유 라이브러리', 'AUR 캐시', '안 쓰게 된 의존성과 설정 파일'], a: 2,
      why: '-R은 패키지만, -Rs는 의존성까지, -Rns는 설정 파일까지 지운다.' },
    { q: 'macOS에서 brew update를 했는데 nginx 버전이 그대로다. 무엇을 빠뜨렸는가?',
      o: ['brew upgrade', 'sudo brew install', 'brew cleanup'], a: 0,
      why: 'update는 메타데이터만 새로 받고, 실제 패키지는 upgrade가 올린다. brew는 sudo 없이 쓴다.' },
    { q: 'snap이나 flatpak으로 깐 앱이 apt로 깐 앱보다 디스크를 더 쓰는 이유는?',
      o: ['압축을 안 해서', '앱마다 의존성과 런타임을 통째로 묶어 와서', '자동 업데이트 로그가 쌓여서'], a: 1,
      why: 'apt는 libssl 같은 라이브러리를 여러 앱이 나눠 쓰지만, snap과 flatpak은 앱마다 격리해 따로 가진다.' },
  ];

  const summary = [
    '패키지 매니저는 의존성을 따라가서 이미 깔린 것은 빼고 모자란 것만 받는다.',
    'Ubuntu는 apt, RHEL과 Amazon Linux 2023은 dnf, Arch는 pacman을 쓰고 명령 구조는 비슷하다.',
    'apt update와 brew update는 목록만 받는다. 실제 설치본을 올리는 것은 upgrade다.',
    'snap과 flatpak은 앱마다 의존성을 묶어 충돌을 없애는 대신 디스크와 시작 시간을 더 쓴다.',
  ];
  const review = [
    { q: '새 Ubuntu 서버에서 apt install nginx가 404 에러로 실패했다. 먼저 해 볼 것은?',
      o: ['sudo apt update로 패키지 목록을 새로 받는다', 'apt purge nginx로 설정을 지운다', 'snap install nginx로 바꾼다'], a: 0,
      why: '목록이 낡으면 이미 사라진 파일 주소를 가리켜 404가 난다. 설치 전에 apt update가 먼저다.' },
    { q: '설정을 잘못 고친 nginx를 지우고 다시 깔았는데 그 설정이 그대로 남아 있었다. 처음에 썼어야 할 명령은?',
      o: ['apt remove nginx', 'apt autoremove', 'apt purge nginx'], a: 2,
      why: 'remove는 /etc의 설정 파일을 남긴다. purge가 설정까지 지우므로 깨끗한 상태에서 다시 시작할 수 있다.' },
    { q: '사내 배포용 .rpm 파일을 rpm -ivh로 설치하니 의존성 부족으로 실패했다. 더 나은 방법은?',
      o: ['--nodeps로 의존성 검사를 끈다', 'dnf localinstall로 의존성까지 저장소에서 받게 한다', 'pacman -U로 설치한다'], a: 1,
      why: 'rpm은 파일 하나만 다루고 의존성을 받아 오지 않는다. dnf localinstall은 모자란 의존성을 저장소에서 찾아 같이 깐다.' },
  ];

  RA.page({ title: '패키지 매니저', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
