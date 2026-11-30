/* I-2-1 셸 종류 — bash / zsh / fish — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, check, cross, terminal, spans } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const typed = (s, u, a, b) => s.slice(0, Math.round(s.length * seg(u, a, b)));

  // 프롬프트 한 줄: 검은 띠 위에 프롬프트(색) + 입력 + 회색 제안
  function prompt(x, y, w, ps, cmd, o) { o = o || {}; const fs = o.fs || 18;
    el('rect', { x, y: y - 26, width: w, height: 44, rx: 10, fill: INK, opacity: o.op ?? 1 });
    const parts = [[ps, { fill: o.pcol || '#4ade80', 'font-weight': 700 }], [cmd || '', { fill: 'var(--panel)' }]];
    if (o.ghost) parts.push([o.ghost, { fill: '#8a8578' }]);
    spans(x + 16, y + 2, parts, { 'font-size': fs, opacity: o.op ?? 1 }); }
  function file(x, y, name, o) { o = o || {}; card(x, y, o.w || 170, 40, { rx: 6, text: name, mono: true, fs: o.fs || 15, stroke: o.col || INK, color: o.col || INK, dash: o.dash, s: o.s, op: o.op, fill: o.fill }); }

  // 1. bash
  function s1(t, c) { const { k, u } = c, P = 'edgar@server:~$ ';
    if (k === 0) { prompt(60, 70, 840, P, typed('bash --version', u, 0.2, 0.9));
      mono(76, 122, 'GNU bash, version 5.2.21(1)-release', { 'font-size': 16, opacity: fade(u, 1.0) });
      sub(820, 122, '예시 (이 PC의 WSL은 5.3.9)', fade(u, 1.0), { 'text-anchor': 'end' });
      const g = E(u, 1.2, 2.3), X = (y) => 120 + (y - 1989) * 21;
      el('line', { x1: X(1989), y1: 260, x2: lerp(X(1989), X(2024), g), y2: 260, stroke: INK, 'stroke-width': 3 });
      [[1989, 'bash 1.0', 'GNU의 sh 후속', MUT], [2009, 'bash 4.0', '연관 배열 생김', WARN], [2022, 'bash 5.2', '', ACC]].forEach(([y, a, b, col]) => { const on = clamp((g * 35 - (y - 1989)) * 0.5);
        el('circle', { cx: X(y), cy: 260, r: 9 * on, fill: col }); lbl(X(y), 236, a, on, { fill: col, class: 'mono' }); mono(X(y), 290, String(y), { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: on });
        if (b) sub(X(y), 314, b, on, { 'font-size': 14 }); });
      tx(480, 380, '오래된 서버면 버전부터 본다. 4 미만이면 연관 배열이 없다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); return; }
    if (k === 1) { prompt(60, 60, 400, P, 'echo $SHELL', { fs: 16 }); mono(76, 108, '/bin/bash', { 'font-size': 17, 'font-weight': 700, fill: INFO });
      prompt(500, 60, 400, P, 'echo $0', { fs: 16, op: fade(u, 0.6) }); mono(516, 108, '-bash', { 'font-size': 17, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.8) });
      card(260, 210, 380, 92, { rx: 12, stroke: INFO, fill: INFOBG, s: pop(u, 1.0) }); tx(260, 200, '계정에 등록된 로그인 셸', { 'font-size': 16, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle', opacity: pop(u, 1.0) }); sub(260, 226, '/etc/passwd 마지막 칸', pop(u, 1.0), { 'font-size': 14 });
      card(700, 210, 380, 92, { rx: 12, stroke: ACC, fill: ACCBG, s: pop(u, 1.4) }); tx(700, 200, '지금 실제로 도는 셸', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: pop(u, 1.4) }); sub(700, 226, '앞의 - 는 로그인 셸 표시', pop(u, 1.4), { 'font-size': 14 });
      grow(260, 120, 260, 162, E(u, 0.9, 1.2), INFO); grow(700, 120, 700, 162, E(u, 1.3, 1.6), ACC);
      tx(480, 330, 'bash 안에서 zsh를 띄우면 $SHELL은 그대로, $0 만 바뀐다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); return; }
    if (k === 2) { card(480, 210, 150, 64, { text: 'bash', mono: true, fs: 26, stroke: ACC, color: ACC, fill: ACCBG, sw: 3, s: pop(u, 0.1) });
      const env = [['Ubuntu · Debian', true], ['RHEL · Amazon Linux', true], ['CI 러너', true], ['클라우드 VM', true], ['Docker (ubuntu 등)', true], ['Alpine 이미지', false]];
      env.forEach(([n, ok], i) => { const a = -Math.PI / 2 + i * Math.PI / 3, x = 480 + Math.cos(a) * 330, y = 210 + Math.sin(a) * 150, s = pop(u, 0.4 + i * 0.25);
        grow(480 + Math.cos(a) * 80, 210 + Math.sin(a) * 36, x - Math.cos(a) * 92, y - Math.sin(a) * 22, E(u, 0.3 + i * 0.25, 0.6 + i * 0.25), ok ? GOOD : WARN, { plain: true });
        card(x, y, 184, 42, { text: n, fs: 14.5, stroke: ok ? GOOD : WARN, color: ok ? INK : WARN, s }); if (ok) check(x + 104, y - 18, 8, s); else pill(x, y + 36, 'sh만 있다', WARN, s, { fs: 13.5 }); });
      tx(480, 412, 'POSIX sh 스크립트도 대부분 돈다', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 3) { const rows = [['SSH로 로그인', '~/.bash_profile', '로그인할 때 한 번', WARN], ['새 터미널 창', '~/.bashrc', '열 때마다', ACC]];
      rows.forEach(([a, f, w, col], i) => { const y = 90 + i * 110, s = pop(u, 0.2 + i * 0.5);
        pill(140, y, a, INK, s, { fs: 15 }); grow(240, y, 340, y, E(u, 0.4 + i * 0.5, 0.8 + i * 0.5), col);
        file(440, y, f, { col, w: 190, s }); tx(560, y + 6, w, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: s }); });
      file(440, 310, '~/.bash_history', { col: MUT, w: 190, s: pop(u, 1.4) }); tx(560, 316, '친 명령이 쌓인다', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.5) });
      for (let i = 0; i < 4; i++) el('rect', { x: 352 + i * 4, y: 340 + i * 6, width: 176, height: 4, rx: 2, fill: OFF, opacity: fade(u, 1.6 + i * 0.15) });
      tx(60, 400, 'alias가 안 먹으면 어느 파일에 넣었는지부터 본다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 4) { const H = ['git status', 'docker compose up -d', 'apt install nginx', 'ls -la'];
      tx(60, 52, 'history (예시)', { 'font-size': 14.5, fill: MUT, 'font-weight': 700 });
      H.forEach((h, i) => { const hit = i === 1 && u > 1.0; el('rect', { x: 60, y: 66 + i * 38, width: 330, height: 32, rx: 5, fill: hit ? ACCBG : PANEL, stroke: hit ? ACC : GRID, 'stroke-width': hit ? 2 : 1.2 });
        mono(76, 88 + i * 38, h, { 'font-size': 15, fill: hit ? ACC : INK, 'font-weight': hit ? 700 : 400 }); });
      prompt(440, 90, 490, '(reverse-i-search)`' + typed('dock', u, 0.3, 0.9) + "': ", u > 1.0 ? 'docker compose up -d' : '', { fs: 15, pcol: '#fbbf24' });
      pill(560, 150, 'Ctrl + R', INK, pop(u, 0.2), { fs: 15 });
      prompt(440, 250, 490, '$ ', 'sudo !!', { fs: 16, op: fade(u, 1.6) });
      grow(690, 278, 690, 312, E(u, 2.0, 2.3), ACC); mono(450, 340, 'sudo ls -la', { 'font-size': 16, 'font-weight': 700, fill: ACC, opacity: fade(u, 2.2) });
      tx(690, 340, '!! = 바로 앞 명령', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.3) }); return; }
    prompt(60, 70, 560, P, 'git ch', { fs: 17 });
    [0.5, 1.2].forEach((a, i) => pill(700 + i * 110, 70, 'Tab', i ? ACC : MUT, pop(u, a), { fs: 15 }));
    ['checkout', 'cherry', 'cherry-pick'].forEach((w, i) => mono(76 + i * 170, 120, w, { 'font-size': 16, opacity: fade(u, 1.4 + i * 0.1) }));
    tx(700, 124, '두 번 눌러야 후보가 나온다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.5) });
    tx(60, 210, '프롬프트 꾸미기는 PS1을 직접 쓴다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
    mono(60, 246, "PS1='\\u@\\h:\\w\\$ '", { 'font-size': 18, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.9) });
    tx(60, 300, '오타를 쳐도 실행하기 전엔 아무 표시가 없다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
    tx(60, 380, '대신 어디서나 동작한다. 스크립트는 bash로 쓴다', { 'font-size': 15.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 2.4) }); }

  // 2. zsh + oh-my-zsh: 프롬프트가 한 단계씩 자란다
  const ZP = ['% ', '➜ ~ ', '➜ ~/project (main ✗) '];
  function s2(t, c) { const { k, u } = c, lv = k === 0 ? 0 : k === 1 ? 1 : 2;
    prompt(60, 62, 840, ZP[lv], k === 3 ? typed('git st', u, 1.4, 1.8) : k === 4 ? typed('ll', u, 0.3, 0.6) : k === 5 ? typed('source ~/.zshrc', u, 0.2, 0.8) : '', { ghost: k === 3 && u > 1.8 ? 'atus' : null, pcol: lv ? '#4ade80' : 'var(--panel)' });
    if (k === 0) { [['Ubuntu', '$ sudo apt install zsh'], ['macOS', 'Catalina(2019)부터 기본 셸']].forEach(([a, b], i) => { const y = 160 + i * 70, s = pop(u, 0.4 + i * 0.4);
        pill(130, y, a, INK, s, { fs: 15 }); tx(230, y + 6, b, { 'font-size': 15.5, class: i ? null : 'mono', opacity: s }); });
      mono(60, 320, 'zsh 5.9', { 'font-size': 18, 'font-weight': 800, opacity: fade(u, 1.4) }); sub(190, 320, '버전은 예시', fade(u, 1.4));
      tx(480, 380, '맨몸 zsh의 프롬프트는 % 하나뿐이다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    if (k === 1) { const mv = E(u, 0.4, 1.2);
      file(lerp(200, 520, mv), lerp(170, 170, mv), mv > 0.5 ? '.zshrc.pre-oh-my-zsh' : '.zshrc', { col: MUT, w: 230 });
      file(200, 170, '.zshrc', { col: ACC, w: 140, s: pop(u, 1.3) }); file(200, 240, '~/.oh-my-zsh/', { col: ACC, w: 190, s: pop(u, 1.5) });
      tx(660, 214, '기존 설정은 백업된다', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      tx(60, 330, '설치 스크립트 한 줄이 ~/.zshrc를 자기 것으로 바꾼다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 2) { mono(60, 340, 'ZSH_THEME="powerlevel10k/powerlevel10k"', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.2) });
      const bx = 76 + tw('➜ ~/project ', 18); el('rect', { x: bx - 4, y: 40, width: tw('(main ✗)', 18) + 8, height: 34, rx: 6, fill: 'none', stroke: WARN, 'stroke-width': 2.5, opacity: fade(u, 0.9) });
      grow(bx + 40, 86, bx + 40, 220, E(u, 1.1, 1.5), WARN);
      card(bx + 40, 250, 280, 58, { rx: 10, stroke: WARN, s: pop(u, 1.5) }); tx(bx + 40, 246, 'main = 지금 브랜치', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: pop(u, 1.5) }); tx(bx + 40, 268, '✗ = 커밋 안 한 변경', { 'font-size': 14.5, fill: WARN, 'text-anchor': 'middle', opacity: pop(u, 1.5) });
      tx(60, 390, 'git status를 안 쳐도 상태가 보인다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 3) { mono(60, 140, 'plugins=(', { 'font-size': 16, 'font-weight': 700 });
      ['git', 'docker', 'kubectl', 'zsh-autosuggestions', 'zsh-syntax-highlighting'].forEach((p, i) => { const f = seg(u, 0.2 + i * 0.2, 0.6 + i * 0.2), x = 70 + [0, 70, 170, 290, 520][i];
        if (f > 0) pill(lerp(x + 300, x + 40 + tw(p, 14) / 2, f), 186, p, i >= 3 ? ACC : INFO, 1, { mono: true, fs: 14 }); });
      mono(60, 236, ')', { 'font-size': 16, 'font-weight': 700 });
      grow(440, 98, 360, 82, E(u, 1.9, 2.2), MUT); tx(450, 112, '회색 제안 · → 키로 받는다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) });
      prompt(60, 310, 380, ZP[2], '', { fs: 15, op: fade(u, 2.2) }); spans(60 + 16 + tw(ZP[2], 15), 312, [['gti', { fill: '#f87171', 'font-weight': 700 }]], { 'font-size': 15, opacity: fade(u, 2.3) });
      tx(470, 316, '없는 명령은 치는 동안 빨갛게', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.4) });
      sub(700, 370, '뒤의 두 플러그인은 따로 clone 해야 켜진다', fade(u, 2.4)); return; }
    if (k === 4) { [['ll', 'ls -la'], ['gs', 'git status'], ['gc', 'git commit'], ['k', 'kubectl']].forEach(([a, b], i) => { const y = 140 + i * 52, f = E(u, 0.4 + i * 0.3, 0.8 + i * 0.3);
        mono(80, y + 6, a, { 'font-size': 18, 'font-weight': 800, fill: ACC }); grow(130, y, 130 + 120 * f, y, f, MUT);
        mono(270, y + 6, b, { 'font-size': 17, opacity: f }); });
      card(720, 200, 300, 110, { rx: 12, stroke: GOOD, s: pop(u, 1.8) }); tx(720, 190, '~/.bashrc에 넣어도', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: pop(u, 1.8) }); tx(720, 216, '똑같이 동작한다', { 'font-size': 15, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: pop(u, 1.8) }); return; }
    if (k === 5) { [['브랜치 표시', 0], ['회색 제안', 1], ['Tab 한 번에 메뉴', 2], ['틀린 명령 빨강', 3]].forEach(([n, i]) => { const x = 140 + i * 225, on = u > 1.0 + i * 0.3;
        el('circle', { cx: x, cy: 200, r: 26, fill: on ? GOOD : SOFT, stroke: on ? GOOD : GRID, 'stroke-width': 2 }); if (on) check(x, 200, 11, pop(u, 1.0 + i * 0.3));
        tx(x, 256, n, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: on ? INK : MUT }); });
      tx(480, 340, '터미널을 다시 열지 않아도 바로 반영된다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); return; }
    // k6: 대가
    tx(60, 140, '셸 시작 시간 (예시)', { 'font-size': 15, 'font-weight': 700 });
    [['bash', 0.05, MUT], ['zsh + oh-my-zsh', 0.25, WARN]].forEach(([n, v, col], i) => { const y = 170 + i * 50;
      tx(60, y + 16, n, { 'font-size': 15, 'font-weight': 700, class: 'mono' }); el('rect', { x: 260, y, width: 1200 * v * E(u, 0.3 + i * 0.3, 1.2 + i * 0.3), height: 24, rx: 4, fill: col }); });
    mono(580, 236, '+0.2s', { 'font-size': 18, 'font-weight': 800, fill: WARN, opacity: fade(u, 1.5) });
    [['내 노트북', true], ['운영 서버', false]].forEach(([n, ok], i) => { const x = 300 + i * 360; card(x, 340, 260, 54, { rx: 10, stroke: ok ? GOOD : MUT, s: pop(u, 1.7 + i * 0.3) });
      tx(x - 40, 346, n, { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: pop(u, 1.7 + i * 0.3) }); tx(x + 70, 346, ok ? 'zsh' : '보통 없음', { 'font-size': 15, 'font-weight': 700, fill: ok ? GOOD : MUT, 'text-anchor': 'middle', opacity: pop(u, 1.7 + i * 0.3) }); }); }

  // 3. fish
  function s3(t, c) { const { k, u } = c, FP = k === 0 ? 'user ~> ' : 'user@host ~/project (main)> ';
    if (k <= 1) prompt(60, 62, 840, FP, k === 1 ? typed('git ', u, 0.4, 0.7) : '', { ghost: k === 1 && u > 0.9 ? 'push origin main' : null, pcol: '#38bdf8' });
    if (k === 0) { mono(60, 140, '$ sudo apt install fish', { 'font-size': 16, opacity: fade(u, 0.2) }); mono(60, 176, 'fish, version 3.7.0', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.6) }); sub(320, 176, '버전은 예시', fade(u, 0.6));
      tx(560, 160, '설정 파일', { 'font-size': 15, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.0) }); mono(560, 226, '0줄', { 'font-size': 48, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.2) });
      tx(480, 330, 'zsh는 얹어야 쓸 만해지고, fish는 그 상태가 기본값', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); return; }
    if (k === 1) { const F = ['회색 제안', '문법 색깔', 'Tab 메뉴', 'git 브랜치 프롬프트'];
      tx(160, 140, 'zsh', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle' }); tx(640, 140, 'fish', { 'font-size': 16, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle' });
      ['oh-my-zsh', 'theme', 'autosuggestions', 'syntax-highlighting', 'git'].forEach((p, i) => pill(160, 178 + i * 40, p, MUT, pop(u, 0.4 + i * 0.12), { mono: true, fs: 13.5 }));
      F.forEach((f, i) => { const y = 178 + i * 46, s = pop(u, 1.2 + i * 0.2); check(560, y, 9, s); tx(580, y + 5, f, { 'font-size': 15.5, 'font-weight': 700, opacity: s }); });
      tx(160, 390, '설치 · 설정이 필요', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); tx(640, 390, '처음부터 켜져 있다', { 'font-size': 14.5, fill: INFO, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 2) { const L = [['FOO=bar', '에러: fish는 set을 쓰라고 한다', BAD, 'x'], ['export FOO=bar', '돈다 · set -gx를 부르는 호환용 함수', WARN, 'o'], ['set -gx FOO bar', 'fish 본래 문법', GOOD, 'o']];
      L.forEach(([cmd, d, col, m], i) => { const y = 80 + i * 76, s = pop(u, 0.2 + i * 0.5);
        prompt(60, y, 380, '> ', cmd, { fs: 17, pcol: '#38bdf8', op: s }); if (m === 'x') cross(470, y - 4, 10, s); else check(470, y - 4, 11, s);
        tx(500, y + 2, d, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: s }); });
      [['-g', 'global (전역)'], ['-x', 'export (자식에게 넘김)']].forEach(([f, d], i) => { mono(80 + i * 330, 340, f, { 'font-size': 20, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.9 + i * 0.2) }); tx(120 + i * 330, 340, d, { 'font-size': 15, opacity: fade(u, 1.9 + i * 0.2) }); });
      sub(480, 400, 'fish 문서 기준 · 이 PC에는 fish가 없어 실행해 보지 못했다', fade(u, 2.2)); return; }
    if (k === 3) { tx(60, 66, 'bash의 $PATH = 콜론으로 이은 문자열 하나', { 'font-size': 15, 'font-weight': 700 });
      card(330, 108, 540, 44, { text: '/usr/local/bin:/usr/bin:/bin', mono: true, fs: 17, stroke: MUT, s: pop(u, 0.2) });
      tx(60, 196, 'fish의 $PATH = 리스트', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.7) });
      const ext = E(u, 1.5, 2.2);
      ['/usr/local/bin', '/usr/bin', '/bin'].forEach((p, i) => { const s = pop(u, 0.8 + i * 0.15), w = tw(p, 16) + 30 + tw('/extra', 16) * ext, x = 60 + [0, 230, 420][i] + w / 2;
        card(x, 238, w, 44, { text: p + (ext > 0.5 ? '/extra' : ''), mono: true, fs: 16, stroke: INFO, color: INFO, s }); });
      mono(60, 320, '> echo $PATH/extra', { 'font-size': 17, 'font-weight': 700, opacity: fade(u, 1.3) });
      tx(380, 320, '요소마다 /extra가 붙는다', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.2) }); return; }
    if (k === 4 || k === 5) { const B = k === 4 ? ['if [ "$x" = "1" ]; then', '  echo ok', 'fi'] : ['for f in *.txt; do', '  cat $f', 'done'], Fi = k === 4 ? ['if test "$x" = "1"', '    echo ok', 'end'] : ['for f in *.txt', '    cat $f', 'end'];
      const bad = k === 4 ? ['[', ']', '; then', 'fi'] : ['; do', 'done'];
      zone(40, 40, 430, 220, 'bash · zsh', { fill: SOFT }); zone(490, 40, 430, 220, 'fish', { fill: INFOBG, color: INFO });
      B.forEach((l, i) => mono(64, 104 + i * 40, l, { 'font-size': 18, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.15) }));
      Fi.forEach((l, i) => mono(514, 104 + i * 40, l, { 'font-size': 18, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.8 + i * 0.15) }));
      bad.forEach((b, i) => pill(110 + i * 110, 300, b, BAD, pop(u, 1.5 + i * 0.15), { mono: true, fs: 15 }));
      tx(40, 352, 'fish에서는 쓸 수 없는 조각', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.8) });
      if (k === 4) tx(500, 330, 'test … end로 닫는다', { 'font-size': 15.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.1) });
      else { tx(500, 310, '설정은 한곳에', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); mono(500, 340, '~/.config/fish/config.fish', { 'font-size': 16, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.1) });
        sub(700, 372, '.bashrc가 아니라 ~/.config 아래. 백업 때 빠뜨리기 쉽다', fade(u, 2.3)); }
      return; }
    // k6: 고르는 법
    card(480, 70, 300, 50, { text: '셸로 무엇을 하나?', fs: 17, stroke: INK, s: pop(u, 0.2) });
    [['손으로 치기만', 'fish', INFO, 240], ['스크립트도 같은 문법으로', 'zsh', ACC, 720]].forEach(([q, a, col, x], i) => { const g = E(u, 0.5 + i * 0.5, 1.0 + i * 0.5);
      grow(480, 96, x, 170, g, col); pill(x, 196, q, col, pop(u, 0.9 + i * 0.5), { fs: 15 });
      card(x, 290, 150, 70, { text: a, mono: true, fs: 26, stroke: col, color: col, sw: 3, s: pop(u, 1.3 + i * 0.5) }); });
    tx(480, 390, 'zsh는 bash 문법과 대부분 같다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); }

  // 4. 호환성
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { const g = E(u, 0.2, 1.2);
      el('circle', { cx: lerp(380, 330, g), cy: 200, r: 130, fill: ACCBG, stroke: ACC, 'stroke-width': 2.5, opacity: 0.8 }); el('circle', { cx: lerp(380, 480, g), cy: 200, r: 130, fill: INFOBG, stroke: INFO, 'stroke-width': 2.5, opacity: 0.7 });
      tx(270, 140, 'bash', { 'font-size': 20, 'font-weight': 800, class: 'mono', fill: ACC }); tx(510, 140, 'zsh', { 'font-size': 20, 'font-weight': 800, class: 'mono', fill: INFO });
      ['for · while', '[[ ]] 조건', '함수 · alias'].forEach((s, i) => tx(405, 190 + i * 28, s, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0 + i * 0.2) }));
      el('circle', { cx: 790, cy: 200, r: 90, fill: SOFT, stroke: MUT, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', opacity: fade(u, 1.0) }); tx(790, 206, 'fish', { 'font-size': 20, 'font-weight': 800, class: 'mono', fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(60, 372, 'zsh만 다른 곳: 배열이 1부터, 따옴표 없는 $var를 쪼개지 않는다', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.0) }); return; }
    if (k === 1) { [['bash', ['0', '1', '2'], ACC], ['zsh', ['1', '2', '3'], WARN], ['fish', ['1', '2', '3'], INFO]].forEach(([n, ix, col], r) => { const y = 80 + r * 92;
        mono(60, y + 28, n, { 'font-size': 18, 'font-weight': 800, fill: col });
        R.cells(180, y, ['a', 'b', 'c'], { w: 70, h: 44, style: () => ({ stroke: col, s: pop(u, 0.2 + r * 0.3) }) });
        ix.forEach((v, i) => mono(215 + i * 76, y + 66, '[' + v + ']', { 'font-size': 15, 'text-anchor': 'middle', fill: col, 'font-weight': 700, opacity: fade(u, 0.6 + r * 0.3) })); });
      tx(500, 60, '첫 원소 꺼내기', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
      [['${arr[0]}', ACC], ['$arr[1]', WARN], ['$arr[1]', INFO]].forEach(([s, col], i) => mono(500, 108 + i * 92, s, { 'font-size': 17, 'font-weight': 700, fill: col, opacity: fade(u, 1.6 + i * 0.2) }));
      tx(500, 380, 'fish는 변수 선언 · 조건문 · 인덱스가 모두 다르다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { el('rect', { x: 340, y: 50, width: 280, height: 150, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 }); mono(356, 76, 'deploy.sh', { 'font-size': 14, fill: MUT });
      mono(356, 110, '#!/bin/bash', { 'font-size': 19, 'font-weight': 800, fill: ACC }); mono(356, 142, 'set -e', { 'font-size': 16, fill: MUT }); mono(356, 170, '…', { 'font-size': 16, fill: MUT });
      ['zsh', 'fish', 'bash'].forEach((s, i) => { const x = 160 + i * 320, s0 = pop(u, 0.3 + i * 0.2); pill(x, 280, s + ' 사용자', INK, s0, { fs: 14.5 }); grow(x, 262, 480, 206, E(u, 0.6 + i * 0.2, 1.0 + i * 0.2), MUT); });
      card(480, 360, 260, 50, { text: '실행은 언제나 /bin/bash', mono: false, fs: 16, stroke: ACC, color: ACC, sw: 2.5, s: pop(u, 1.6) });
      mono(660, 110, '#!/usr/bin/env bash', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.1) }); tx(660, 136, 'PATH에서 bash 찾기', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 3 || k === 4) { const B = k === 3 ? ['for i in 1 2 3; do', '  echo "Number: $i"', 'done'] : ['greet() {', '  echo "Hello, $1"', '}'], F = k === 3 ? ['for i in 1 2 3', '  echo "Number: $i"', 'end'] : ['function greet', '  echo "Hello, $argv[1]"', 'end'];
      zone(40, 40, 430, 200, 'bash · zsh', { fill: SOFT }); zone(490, 40, 430, 200, 'fish', { fill: INFOBG, color: INFO });
      B.forEach((l, i) => mono(64, 100 + i * 40, l, { 'font-size': 17, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.15) }));
      F.forEach((l, i) => mono(514, 100 + i * 40, l, { 'font-size': 17, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.7 + i * 0.15) }));
      const pair = k === 3 ? [['do … done', 'end']] : [['name() { }', 'function … end'], ['$1', '$argv[1]']];
      pair.forEach(([a, b], i) => { const y = 300 + i * 50; pill(200, y, a, ACC, pop(u, 1.4 + i * 0.3), { mono: true, fs: 15 }); grow(300, y, 600, y, E(u, 1.6 + i * 0.3, 2.0 + i * 0.3), MUT); pill(700, y, b, INFO, pop(u, 1.9 + i * 0.3), { mono: true, fs: 15 }); });
      if (k === 3) tx(480, 380, '줄 수는 같아도 서로 돌지 않는다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      return; }
    if (k === 5) { [['GitHub Actions  run:', 'bash'], ['Dockerfile  RUN', '/bin/sh -c'], ['k8s initContainer', 'sh · bash'], ['AWS UserData', 'bash 스크립트']].forEach(([a, b], i) => { const y = 80 + i * 64, s = pop(u, 0.2 + i * 0.3);
        card(260, y, 380, 48, { text: a, fs: 15.5, stroke: INK, s }); grow(452, y, 560, y, E(u, 0.4 + i * 0.3, 0.7 + i * 0.3), MUT); pill(680, y, b, ACC, s, { mono: true, fs: 15 }); });
      tx(60, 380, '사람이 없는 곳은 bash 아니면 sh. 로컬 fish 명령이 CI에서 깨지는 이유', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    [['손으로 치는 셸', 'zsh · fish 취향대로', INFO, 150], ['파일로 남기는 스크립트', '#!/bin/bash', ACC, 290]].forEach(([a, b, col, y], i) => { const s = pop(u, 0.3 + i * 0.6);
      card(480, y, 720, 90, { rx: 14, stroke: col, sw: 3, s }); tx(180, y + 7, a, { 'font-size': 19, 'font-weight': 800, opacity: s });
      tx(800, y + 8, b, { 'font-size': 21, 'font-weight': 800, fill: col, 'text-anchor': 'end', class: i ? 'mono' : null, opacity: s }); }); }

  // 5. chsh
  const PASSWD = ['edgar', 'x', '1000', '1000', 'Edgar,,,', '/home/edgar'], PL = ['이름', '암호', 'UID', 'GID', '설명', '홈', '로그인 셸'];
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { prompt(60, 80, 600, '$ ', typed('echo $SHELL', u, 0.2, 0.8)); mono(76, 132, '/bin/bash', { 'font-size': 20, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.0) });
      el('path', { d: 'M 720 160 h 180 v 110 h -180 z', fill: WARNBG, stroke: WARN, 'stroke-width': 2, opacity: fade(u, 1.5) }); tx(810, 196, '메모', { 'font-size': 15, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      mono(810, 230, '/bin/bash', { 'font-size': 16, 'text-anchor': 'middle', opacity: fade(u, 1.7) }); fly(160, 130, 810, 230, seg(u, 1.1, 1.7), '/bin/bash', { mono: true, fill: INFO });
      tx(60, 330, '되돌릴 때 이 값이 필요하다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.1) }); return; }
    if (k === 1) { tx(60, 54, '$ cat /etc/shells', { 'font-size': 16, 'font-weight': 700, class: 'mono' });
      ['/bin/sh', '/bin/bash', '/usr/bin/bash', '/bin/zsh', '/usr/bin/zsh', '/usr/bin/fish'].forEach((l, i) => { const hot = i >= 3, y = 90 + i * 40, s = seg(u, 0.2 + i * 0.15, 0.5 + i * 0.15);
        el('rect', { x: 60, y: y - 4, width: 300 * s, height: 32, rx: 5, fill: hot ? GOODBG : PANEL, stroke: hot ? GOOD : GRID });
        mono(76, y + 18, l, { 'font-size': 16, 'font-weight': hot ? 800 : 400, fill: hot ? GOOD : INK, opacity: s }); });
      tx(420, 150, '여기 있는 경로만', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.4) }); tx(420, 176, '로그인 셸이 될 수 있다', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.4) });
      sub(640, 260, '이 PC WSL의 목록에는 zsh · fish가 없다 (설치 안 됨)', fade(u, 2.0)); return; }
    if (k === 2) { card(180, 120, 160, 54, { text: 'bash', mono: true, fs: 20, stroke: INFO, color: INFO });
      const go = E(u, 0.3, 0.8), back = E(u, 1.7, 2.3);
      if (go > 0) { grow(260, 120, 420, 120, go, ACC); card(500, 120, 160, 54, { text: 'zsh', mono: true, fs: 20, stroke: ACC, color: ACC, s: pop(u, 0.7), op: 1 - back * 0.7 }); }
      tx(500, 80, '자식 셸로 띄워 본다', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
      if (back > 0) { el('path', { d: `M 500 150 Q 340 ${150 + 90 * back} 190 150`, fill: 'none', stroke: GOOD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }); pill(340, 240, 'exit', GOOD, pop(u, 1.8), { mono: true, fs: 15 }); }
      tx(60, 340, '문제가 있어도 exit 하면 원래 셸이다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 3) { prompt(60, 80, 600, '$ ', typed('chsh -s /bin/zsh', u, 0.2, 0.8));
      mono(76, 140, 'Password: ' + '*'.repeat(Math.round(8 * seg(u, 1.0, 1.8))), { 'font-size': 18, 'font-weight': 700, opacity: fade(u, 1.0) });
      lock(560, 140, u);
      tx(60, 230, '계정 설정을 바꾸는 일이라 비밀번호를 묻는다', { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.9) });
      tx(60, 258, '다른 사용자의 셸은 sudo가 있어야 바꾼다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.1) });
      tx(60, 330, '열려 있는 이 터미널은 그대로 bash다', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.4) }); return; }
    if (k === 4) { tx(60, 54, '$ grep $USER /etc/passwd', { 'font-size': 16, 'font-weight': 700, class: 'mono' });
      const fl = E(u, 1.4, 2.0); let x = 40;
      PASSWD.concat([fl > 0.5 ? '/bin/zsh' : '/bin/bash']).forEach((f, i) => { const w = tw(f, 16) + 24, last = i === 6, s = pop(u, 0.2 + i * 0.12);
        card(x + w / 2, 120, w, 44, { text: f, mono: true, fs: 16, stroke: last ? (fl > 0.5 ? ACC : INFO) : GRID, color: last ? (fl > 0.5 ? ACC : INFO) : INK, sw: last ? 2.5 : 1.5, s: last ? s * (1 - Math.sin(fl * Math.PI) * 0.3) : s });
        sub(x + w / 2, 166, PL[i], s, { 'font-size': 13.5 }); x += w + (i < 6 ? 14 : 0); if (i < 6) mono(x - 7, 126, ':', { 'font-size': 18, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle' }); });
      tx(60, 260, 'chsh가 실제로 고친 것은 이 한 칸', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(60, 290, '적용은 다음 로그인부터 (SSH 다시 접속)', { 'font-size': 15, fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 5) { prompt(60, 70, 600, '$ ', 'chsh -s /usr/local/bin/fish', { fs: 16 });
      mono(76, 122, 'chsh: /usr/local/bin/fish is an invalid shell', { 'font-size': 16, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.4) });
      const add = seg(u, 1.2, 1.8);
      zone(60, 170, 400, 200, '/etc/shells', { fill: SOFT });
      ['/bin/bash', '/bin/zsh', '/usr/bin/fish'].forEach((l, i) => mono(80, 220 + i * 34, l, { 'font-size': 15 }));
      if (add > 0) mono(80, 220 + 3 * 34, '/usr/local/bin/fish', { 'font-size': 15, 'font-weight': 800, fill: GOOD, opacity: add });
      tx(500, 260, '직접 빌드한 셸은 목록에 없다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.9) });
      tx(500, 290, '한 줄 추가 (sudo) 후 다시 chsh', { 'font-size': 15, fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.8) }); if (u > 2.1) check(860, 284, 11, pop(u, 2.1)); return; }
    [['root 계정 셸은 바꾸지 않는다', BAD, false], ['바꾸기 전에 새 셸을 먼저 띄워 본다', GOOD, true]].forEach(([s, col, ok], i) => { const y = 80 + i * 60, sc = pop(u, 0.2 + i * 0.3);
      if (ok) check(80, y, 10, sc); else cross(80, y, 9, sc); tx(110, y + 6, s, { 'font-size': 16, 'font-weight': 700, opacity: sc }); });
    tx(60, 230, '잘못 바꿨다면', { 'font-size': 15, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.0) });
    ['다른 계정 · 콘솔', 'chsh -s /bin/bash', '다시 로그인'].forEach((s, i) => { const x = 170 + i * 300; card(x, 290, 240, 50, { text: s, mono: i === 1, fs: 15.5, stroke: i === 1 ? ACC : INK, color: i === 1 ? ACC : INK, s: pop(u, 1.2 + i * 0.35) });
      if (i) grow(x - 170, 290, x - 124, 290, E(u, 1.1 + i * 0.35, 1.3 + i * 0.35), MUT); }); }
  function lock(x, y, u) { R.lock(x, y, true, WARN, pop(u, 1.0) * 1.6); }

  const quiz = [
    { q: 'bash로 로그인한 뒤 zsh를 쳐서 들어갔다. 이때 echo $SHELL과 echo $0의 결과는 무엇인가?',
      o: ['/bin/bash와 zsh', '/bin/zsh와 zsh', '/bin/bash와 -bash'], a: 0,
      why: '$SHELL은 로그인할 때 정해진 등록 셸 값이 그대로 남고, $0은 지금 실행 중인 셸 이름이다.' },
    { q: 'oh-my-zsh에 zsh-autosuggestions를 plugins 목록에 적었는데 회색 제안이 안 나온다. 가장 흔한 원인은?',
      o: ['zsh 버전이 너무 높아서', '플러그인을 따로 clone하지 않았다', 'alias가 겹쳐서'], a: 1,
      why: 'git, docker처럼 oh-my-zsh에 들어 있는 플러그인과 달리 autosuggestions와 syntax-highlighting은 따로 받아야 켜진다.' },
    { q: 'fish에서 FOO=bar를 치면 어떻게 되는가?',
      o: ['bash처럼 변수가 생긴다', '자동으로 export까지 된다', '에러가 나고 set을 쓰라고 안내한다'], a: 2,
      why: 'fish의 변수 문법은 set이다. 전역으로 내보내려면 set -gx FOO bar를 쓴다.' },
    { q: 'fish를 쓰는 사람이 #!/bin/bash로 시작하는 deploy.sh를 ./deploy.sh로 실행했다. 어느 셸이 스크립트를 해석하는가?',
      o: ['bash', 'fish', 'sh'], a: 0,
      why: '첫 줄의 shebang이 해석기를 정한다. 사용자가 무슨 셸을 쓰든 /bin/bash가 실행한다.' },
    { q: 'chsh -s /bin/zsh를 실행했을 때 실제로 바뀌는 것은 무엇인가?',
      o: ['지금 열린 터미널의 셸', '/etc/shells의 목록', '/etc/passwd의 그 계정 줄 마지막 칸'], a: 2,
      why: 'chsh는 /etc/passwd의 로그인 셸 칸만 고친다. 그래서 열린 터미널은 그대로고 다음 로그인부터 적용된다.' },
  ];

  const summary = [
    'bash는 거의 모든 서버와 CI에 있어서 스크립트를 쓰기에 가장 안전한 셸이다.',
    'zsh는 oh-my-zsh 테마와 플러그인을 얹어 쓰고, fish는 설정 없이 제안과 색칠이 켜져 있다.',
    'fish는 set, test, end를 쓰는 다른 문법이라 bash 스니펫을 그대로 붙이면 깨진다.',
    '스크립트는 #!/bin/bash로 고정하고, 로그인 셸은 /etc/shells 목록에서 골라 chsh로 바꾼다.',
  ];
  const review = [
    { q: '노트북 fish에서 잘 돌던 명령 줄을 GitHub Actions의 run:에 그대로 넣었더니 문법 에러가 났다. 먼저 의심할 것은?',
      o: ['Actions 러너의 fish 버전이 낮다', 'run:은 기본이 bash라 fish 문법을 모른다', '네트워크가 끊겼다'], a: 1,
      why: 'CI처럼 사람이 없는 곳은 bash나 sh로 돈다. set -gx, test … end 같은 fish 문법은 거기서 해석되지 않는다.' },
    { q: 'bash용 스크립트를 zsh로 직접 돌렸더니 ${arr[0]}이 비어 나왔다. 이유로 알맞은 것은?',
      o: ['zsh 배열은 기본이 1부터라 첫 원소가 arr[1]이다', 'zsh에는 배열이 없다', '변수 이름이 예약어라서'], a: 0,
      why: 'bash와 zsh는 대부분 같지만 배열 번호가 다르다. 스크립트에 #!/bin/bash를 두면 이런 차이를 피한다.' },
    { q: '/usr/local/bin/fish를 직접 빌드해 chsh로 지정하려니 invalid shell이 나왔다. 다음 순서로 알맞은 것은?',
      o: ['root 계정의 셸부터 바꿔 본다', '/etc/passwd를 손으로 고친다', '/etc/shells에 경로를 추가하고 띄워 본 뒤 chsh 한다'], a: 2,
      why: 'chsh는 /etc/shells에 있는 경로만 받는다. 등록한 뒤 새 셸을 먼저 실행해 보고 바꾸면 로그인이 막힐 일이 없다.' },
  ];

  RA.page({ title: '셸 비교 (bash · zsh · fish)', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
