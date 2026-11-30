/* IV-2-2 tar / gzip / rsync — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 파일 = 작은 타일. tar = 타일을 상자 하나에 묶기(크기 그대로), gzip = 상자를 눌러 줄이기. rsync = 두 폴더 판 사이에 달라진 타일만 옮기기.
 * GB·MB 단위 크기와 시간은 페이지의 예시 값이다. 바이트 단위 값과 tar·gzip·rsync 의 출력 문구는 WSL Ubuntu(GNU tar 1.35, rsync 3.4.1)에서 직접 확인했다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, pill, banner, grow, fly, dot, zone, cross, check, lock, terminal, server } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG, HL } = C;
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {}));
  const term = (x, y, w, h, lines, shown, o) => terminal(x, y, w, h, lines, shown, Object.assign({ title: 'WSL Ubuntu', fs: 13.5, lh: 21 }, o || {}));

  // ---------- 공용 ----------
  function tiles(x, y, n, cols, o) { o = o || {}; for (let i = 0; i < n; i++) { const st = o.style ? o.style(i) : {};
      el('rect', { x: x + (i % cols) * 22 + (st.dx || 0), y: y + Math.floor(i / cols) * 22 + (st.dy || 0), width: 17, height: 17, rx: 3, fill: st.fill || o.fill || INFOBG, stroke: st.stroke || o.stroke || INFO, 'stroke-width': 1.5, opacity: st.op ?? o.op ?? 1 }); } }
  function folder(x, y, w, h, name, o) { o = o || {}; const col = o.stroke || INK, op = o.op ?? 1;
    el('path', { d: `M${x},${y + 12} v${h - 12} h${w} v${-(h - 12)} h${-w * 0.55} l-10,-12 h${-(w * 0.45 - 10)} Z`, fill: o.fill || PANEL, stroke: col, 'stroke-width': 2.2, opacity: op, 'stroke-dasharray': o.dash });
    if (name) mono(x + 8, y + h + 22, name, { 'font-size': 14.5, 'font-weight': 800, fill: col, opacity: op }); }
  // 아카이브 상자: w 가 줄면 "눌린" 모양
  function box(cx, cy, w, h, name, o) { o = o || {}; const col = o.stroke || ACC, g = R.G(cx, cy, o.s ?? 1, o.op ?? 1);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill: o.fill || ACCBG, stroke: col, 'stroke-width': 2.5 }, g);
    el('line', { x1: -w / 2, y1: -h / 2 + 16, x2: w / 2, y2: -h / 2 + 16, stroke: col, 'stroke-width': 1.5 }, g);
    if (name) mono(0, h / 2 + 22, name, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: col }, g);
    if (o.size) mono(0, 8, o.size, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: col }, g); }
  function letters(x, y, ls, on, o) { o = o || {}; ls.forEach(([ch, s], i) => { const lit = on > i, cx = x + i * 92;
    card(cx, y, 64, 52, { rx: 10, stroke: lit ? ACC : GRID, fill: lit ? ACCBG : PANEL, sw: 2.2, text: ch, fs: 22, mono: true, color: lit ? ACC : MUT, s: 1 + (o.bumpAt ? R.bump(o.u, o.bumpAt[i]) : 0) });
    if (s) tx(cx, y + 48, s, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: lit ? ACC : MUT }); }); }
  function sizeBars(x, y, rows, u0, o) { o = o || {}; const W = o.w || 420, max = o.max || Math.max(...rows.map((r) => r[1]));
    rows.forEach(([n, v, txt, col], i) => { const yy = y + i * (o.gap || 46), g = E(u0, 0.2 + i * 0.25, 0.8 + i * 0.25);
      mono(x, yy + 18, n, { 'font-size': 14.5, 'font-weight': 700 });
      el('rect', { x: x + (o.lw || 150), y: yy, width: Math.max(2, W * v / max * g), height: 24, rx: 4, fill: col || ACC, opacity: 0.85 });
      mono(x + (o.lw || 150) + Math.max(2, W * v / max * g) + 8, yy + 18, txt, { 'font-size': 14.5, 'font-weight': 800, fill: col || ACC, opacity: fade(u0, 0.7 + i * 0.25) }); }); }

  // ---------- 1. tar -czvf ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { mono(30, 44, '$ tar -czvf logs.tar.gz logs/', { 'font-size': 18, 'font-weight': 800 });
      const at = [0.3, 1.0, 1.6, 2.1]; letters(390, 100, [['c', '묶기'], ['z', 'gzip'], ['v', '목록 출력'], ['f', '결과 파일']], at.filter((a) => u > a).length, { u, bumpAt: at });
      folder(40, 190, 200, 150, 'logs/  12,000개 · 2.4 GB'); const into = E(u, 0.4, 1.0);
      tiles(60, 220, 24, 8, { style: (i) => ({ dx: into * (560 - (i % 8) * 18), dy: into * (40 - Math.floor(i / 8) * 22 + Math.floor(i / 8) * 4), op: 1 - 0.85 * into }) });
      const sq = E(u, 1.0, 1.5), bw = lerp(190, 80, sq);
      if (u > 0.9) box(620, 270, bw, 110, u > 1.5 ? 'logs.tar.gz' : 'logs.tar', { size: u > 1.5 ? '320 MB' : '2.4 GB', s: pop(u, 0.9) });
      ['logs/', 'logs/2026-05-19/', 'logs/2026-05-19/app.log', '…'].forEach((s, i) => mono(740, 200 + i * 24, s, { 'font-size': 14, fill: MUT, opacity: fade(u, 1.7 + i * 0.1) }));
      pill(620, 390, '약 7.5배 작아짐 (예시)', ACC, pop(u, 2.3), { fs: 14 }); return; }
    if (k === 1) { mono(30, 44, '$ tar -czf backup.tar.gz /etc /home/app /var/log', { 'font-size': 17, 'font-weight': 800 });
      mono(30, 76, 'v를 빼면 진행 출력이 없다 (스크립트용)', { 'font-size': 15, fill: MUT, opacity: fade(u, 0.3) });
      ['/etc', '/home/app', '/var/log'].forEach((n, i) => { const y = 120 + i * 92; folder(40, y, 120, 60, n, { s: 1 });
        const g = E(u, 0.6 + i * 0.3, 1.2 + i * 0.3); grow(170, y + 36, 560, 250, g, ACC, { sw: 2.4 });
        dot([[170, y + 36], [560, 250]], g > 0 && g < 1 ? g : 0, ACC, 6); });
      box(660, 250, 130, 110, 'backup.tar.gz', { size: '520 MB', s: pop(u, 1.8) });
      sub(660, 360, '3.1 GB · 18,400개가 파일 하나로 (예시)', fade(u, 2.1), { 'font-size': 14.5 }); return; }
    if (k === 2) { mono(30, 44, "$ tar -czvf src.tar.gz --exclude='node_modules' --exclude='*.log' src/", { 'font-size': 15.5, 'font-weight': 800 });
      folder(40, 90, 300, 200, 'src/  880 MB'); const drop = E(u, 0.5, 1.4);
      tiles(60, 120, 6, 6, { fill: ACCBG, stroke: ACC });
      tiles(60, 146, 42, 12, { fill: WARNBG, stroke: WARN, style: () => ({ dy: drop * 230, op: 1 - drop }) });
      tx(200, 300 + drop * 60, 'node_modules', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, class: 'mono', fill: WARN, opacity: 1 - 0.4 * drop });
      if (drop > 0.5) cross(320, 360, 12, pop(u, 1.3));
      grow(360, 150, 560, 150, E(u, 1.4, 1.8), ACC); box(660, 160, 90, 90, 'src.tar.gz', { size: '12 MB', s: pop(u, 1.8) });
      sizeBars(420, 290, [['포함', 880, '880 MB', OFF], ['제외', 12, '12 MB', ACC]], u, { w: 300, lw: 70 });
      note(420, 400, '다시 받으면 되는 것은 뺀다 (예시 값)', fade(u, 2.3)); return; }
    if (k === 3) { mono(30, 44, '$ tar -c?vf logs.tar.? logs/', { 'font-size': 18, 'font-weight': 800 });
      const opts = [['z', '.gz', 'gzip', 320, INFO], ['j', '.bz2', 'bzip2', 240, WARN], ['J', '.xz', 'xz', 190, GOOD], ['--zstd', '.zst', 'zstd', 300, ACC]];
      const cur = Math.min(3, Math.floor(lerp(0, 3.99, E(u, 0.2, 2.0))));
      card(150, 110, 120, 52, { rx: 10, stroke: opts[cur][4], fill: PANEL, sw: 2.5, text: opts[cur][0], fs: 22, mono: true, color: opts[cur][4] });
      tx(150, 160, '이 자리만 바꾼다', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT });
      opts.forEach(([o, ext, n, v, col], i) => { const y = 200 + i * 46, g = i <= cur ? 1 : 0;
        mono(40, y + 18, n + '  ' + ext, { 'font-size': 15, 'font-weight': 700, opacity: g ? 1 : 0.3 });
        el('rect', { x: 200, y, width: 420 * v / 320 * g, height: 24, rx: 4, fill: col, opacity: 0.85 });
        if (g) mono(210 + 420 * v / 320, y + 18, v + ' MB', { 'font-size': 14.5, 'font-weight': 800, fill: col }); });
      note(700, 220, '작게 = xz', fade(u, 2.0), { fill: GOOD }); note(700, 250, '빠르게 = zstd', fade(u, 2.1), { fill: ACC }); note(700, 280, '어디서나 = gzip', fade(u, 2.2), { fill: INFO });
      sub(750, 380, '2.4 GB 로그 기준 예시', fade(u, 2.3)); return; }
    // k4: 묶기만, 그리고 -t (WSL 실측)
    mono(30, 40, '$ tar -cf logs.tar logs/  ·  tar -czf logs.tar.gz logs/', { 'font-size': 16, 'font-weight': 800 });
    sizeBars(30, 64, [['logs/ (파일 2개)', 12775, '12,775 B', OFF], ['logs.tar', 20480, '20,480 B', WARN], ['logs.tar.gz', 1422, '1,422 B', ACC]], u, { w: 400, lw: 170, gap: 40 });
    note(30, 210, '묶기만 하면 줄지 않는다. 512바이트 블록 단위라 오히려 늘었다', fade(u, 1.2), { fill: WARN });
    term(20, 230, 920, 170, ['$ tar -tzvf logs.tar.gz', 'drwxr-xr-x edgar/edgar       0 2026-11-30 16:23 logs/', 'drwxr-xr-x edgar/edgar       0 2026-11-30 16:23 logs/2026-05-19/', '-rw-r--r-- edgar/edgar     991 2026-11-30 16:23 logs/2026-05-19/error.log', '-rw-r--r-- edgar/edgar   11784 2026-11-30 16:23 logs/2026-05-19/app.log'], lerp(0, 5, E(u, 1.5, 2.4)));
    }

  // ---------- 2. tar -xzvf ----------
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { mono(30, 44, '$ tar -xzvf logs.tar.gz', { 'font-size': 18, 'font-weight': 800 });
      const sw = E(u, 0.2, 0.6); card(380, 38, 50, 44, { rx: 8, stroke: ACC, fill: ACCBG, text: sw > 0.5 ? 'x' : 'c', fs: 22, mono: true, color: ACC, s: 1 + R.bump(u, 0.4) });
      tx(440, 46, 'c → x 한 글자', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: sw });
      folder(570, 160, 300, 170, './logs/  12,000개 · 2.4 GB', { op: fade(u, 0.8) });
      box(200, 230, 90, 100, 'logs.tar.gz', { size: '320 MB' }); const out = E(u, 0.8, 1.8);
      tiles(170, 210, 24, 8, { style: (i) => ({ dx: out * (430 + (i % 8) * 8), dy: out * (-20 + Math.floor(i / 8) * 6), op: Math.min(1, out * 3) }) });
      sub(480, 400, '현재 디렉터리에 풀린다 (크기는 예시)', fade(u, 2.2), { 'font-size': 15 }); return; }
    if (k === 1) { mono(30, 44, '$ tar -xzvf logs.tar.gz -C /var/log/restore/', { 'font-size': 17, 'font-weight': 800 });
      box(120, 160, 90, 90, 'logs.tar.gz'); grow(180, 160, 420, 160, E(u, 0.3, 0.8), ACC);
      folder(440, 100, 260, 120, '/var/log/restore/logs/', { stroke: ACC, op: fade(u, 0.6) });
      note(730, 150, '풀 곳을 정한다', fade(u, 0.9), { fill: ACC });
      term(20, 270, 640, 130, ['$ tar -xzf logs.tar.gz -C nodir', 'tar: nodir: Cannot open: No such file or directory', 'tar: Error is not recoverable: exiting now', '$ echo $?   →  2'], lerp(0, 4, E(u, 1.3, 2.2)));
      note(690, 320, '-C 디렉터리는 미리 있어야 한다', fade(u, 2.2), { fill: BAD }); return; }
    if (k === 2) { const F = [['-xzvf', '.gz'], ['-xjvf', '.bz2'], ['-xJvf', '.xz'], ['--zstd -xvf', '.zst']];
      F.forEach(([o, e], i) => { const cx = 140 + i * 225; card(cx, 90, 190, 64, { rx: 10, stroke: GRID, s: pop(u, 0.2 + i * 0.2), text: 'tar ' + o + '\n' + e, fs: 15, mono: true }); });
      term(20, 170, 600, 130, ['$ tar -xvf logs.tar.gz -C r1     # z를 안 적었다', 'logs/', 'logs/2026-05-19/error.log', 'logs/2026-05-19/app.log'], lerp(0, 4, E(u, 1.0, 1.9)));
      check(650, 235, 14, pop(u, 2.0)); note(680, 242, '형식을 알아서 알아본다', fade(u, 2.0), { fill: GOOD });
      sub(30, 340, '-a(--auto-compress)는 만들 때 확장자로 압축기를 고르는 옵션이다', fade(u, 2.3), { 'font-size': 14.5, 'text-anchor': 'start' });
      sub(30, 372, '그래도 z·j·J를 적어 두면 읽는 사람에게 의도가 분명하다', fade(u, 2.4), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 3) { mono(30, 44, '$ tar -xzvf logs.tar.gz logs/2026-05-19/error.log', { 'font-size': 16, 'font-weight': 800 });
      const M = ['logs/2026-05-18/app.log', 'logs/2026-05-18/error.log', 'logs/2026-05-19/app.log', 'logs/2026-05-19/error.log', '… 12,000개'];
      el('rect', { x: 30, y: 70, width: 380, height: 190, rx: 10, fill: ACCBG, stroke: ACC, 'stroke-width': 2 }); mono(44, 92, 'logs.tar.gz 안', { 'font-size': 14, fill: ACC, 'font-weight': 700 });
      M.forEach((s, i) => mono(48, 122 + i * 30, s, { 'font-size': 14.5, 'font-weight': i === 3 ? 800 : 500, fill: i === 3 ? ACC : MUT }));
      fly(240, 212, 620, 160, seg(u, 0.5, 1.3), 'error.log', { mono: true, stay: true });
      sizeBars(470, 230, [['전부 풀기', 2400, '2.4 GB', OFF], ['하나만', 18, '18 MB', ACC]], u, { w: 280, lw: 100, gap: 36 });
      term(20, 300, 920, 100, ['$ tar -xzf logs.tar.gz logs/2026-05-19/eror.log   # 오타', 'tar: logs/2026-05-19/eror.log: Not found in archive', 'tar: Exiting with failure status due to previous errors   (종료 코드 2)'], lerp(0, 3, E(u, 1.6, 2.4)));
      return; }
    if (k === 4) { term(20, 30, 920, 170, ['$ tar -tzvf unknown.tar.gz | head', 'drwxr-xr-x edgar/edgar       0 2026-11-30 16:23 logs/', 'drwxr-xr-x edgar/edgar       0 2026-11-30 16:23 logs/2026-05-19/', '-rw-r--r-- edgar/edgar     991 2026-11-30 16:23 logs/2026-05-19/error.log'], lerp(0, 4, E(u, 0.2, 1.2)));
      R.dbIcon(200, 300, '디스크', { s: 0.8 }); pill(200, 390, '변경 없음', GOOD, pop(u, 1.5), { fs: 14 });
      note(360, 270, 't는 목록만 찍고 아무것도 쓰지 않는다', fade(u, 1.4)); note(360, 310, '출처 모르는 아카이브는 무조건 -t 먼저', fade(u, 1.9), { fill: ACC });
      sub(360, 350, '권한 · 소유자 · 크기 · 경로를 미리 본다', fade(u, 2.2), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    // k5: ../ 함정과 -p
    term(20, 30, 600, 150, ['$ tar -tvf evil.tar', '-rw-r--r-- edgar/edgar  4 ... ../x', '$ tar -xvf evil.tar', "tar: ../x: Member name contains '..'", 'tar: Exiting with failure status ...   (2)'], lerp(0, 5, E(u, 0.2, 1.3)));
    folder(680, 50, 220, 120, '풀 곳 (안전)', { stroke: GOOD }); cross(790, 50, 14, pop(u, 1.3));
    tx(790, 226, '../x는 밖으로 못 나간다', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.4) });
    mono(30, 240, '$ sudo tar -xpzvf etc-backup.tar.gz -C /', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 1.6) });
    [['-p 없이', 'rw-r-----  →  umask에 따라 바뀔 수 있다', MUT], ['-p', 'rw-r-----  →  rw-r-----  그대로', GOOD]].forEach(([a, b, col], i) => {
      mono(40, 290 + i * 40, a, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: fade(u, 1.8 + i * 0.3) }); mono(160, 290 + i * 40, b, { 'font-size': 15, fill: col, opacity: fade(u, 1.8 + i * 0.3) }); });
    sub(480, 400, '시스템 디렉터리 복원은 sudo + -p. 권한이 날아가면 서비스가 안 뜬다', fade(u, 2.3), { 'font-size': 14.5 }); }

  // ---------- 3. gzip / bzip2 / xz / zstd ----------
  function doc(x, y, name, size, o) { o = o || {}; const col = o.stroke || INK, op = o.op ?? 1, w = o.w || 110, h = o.h || 130;
    el('path', { d: `M${x},${y} h${w - 20} l20,20 v${h - 20} h${-w} Z`, fill: o.fill || PANEL, stroke: col, 'stroke-width': 2.2, opacity: op });
    for (let i = 0; i < Math.min(5, Math.floor((h - 40) / 16)); i++) el('line', { x1: x + 14, y1: y + 32 + i * 16, x2: x + w - 18, y2: y + 32 + i * 16, stroke: GRID, 'stroke-width': 3, opacity: op });
    mono(x + w / 2, y + h + 22, name, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: col, opacity: op });
    if (size) mono(x + w / 2, y + h + 44, size, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: op }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { mono(30, 44, '$ gzip app.log', { 'font-size': 18, 'font-weight': 800 });
      const sq = E(u, 0.5, 1.4); doc(90, 90, 'app.log', '1.2 GB', { op: 1 - sq, stroke: u > 1.3 ? OFF : INK });
      if (u > 0.9) doc(lerp(90, 400, sq), lerp(90, 140, sq), 'app.log.gz', '120 MB', { stroke: ACC, fill: ACCBG, w: lerp(110, 70, sq), h: lerp(130, 80, sq) });
      if (u > 1.4) { cross(145, 155, 16, pop(u, 1.4)); note(60, 320, '원본은 사라지고 .gz 하나만 남는다', fade(u, 1.5), { fill: BAD }); }
      term(560, 60, 380, 150, ['$ ls app2.log*', 'app2.log', '$ gzip app2.log; ls app2.log*', 'app2.log.gz', '$ gzip logs', 'gzip: logs is a directory -- ignored'], lerp(0, 6, E(u, 0.6, 2.2)));
      note(560, 260, '디렉터리는 못 누른다 → tar와 같이 쓴다', fade(u, 2.2), { 'font-size': 14.5 }); return; }
    if (k === 1) { mono(30, 44, '$ gzip -k app.log   ·   gzip -9 app.log', { 'font-size': 17, 'font-weight': 800 });
      doc(60, 80, 'app.log', '1.2 GB', { s: 1 }); doc(220, 110, 'app.log.gz', '', { stroke: ACC, fill: ACCBG, w: 70, h: 80, op: fade(u, 0.5) });
      check(190, 100, 12, pop(u, 0.7)); note(60, 290, '-k : 원본도 남긴다', fade(u, 0.8), { fill: ACC });
      for (let lv = 1; lv <= 9; lv++) { const x = 420 + (lv - 1) * 56, on = (u < 1.4 ? 6 : 9) === lv;
        card(x, 120, 44, 44, { rx: 8, text: String(lv), fs: 17, mono: true, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, color: on ? ACC : MUT, s: on ? 1 + R.bump(u, 1.4) : 1 }); }
      tx(420, 172, '1 빠름', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' }); tx(868, 172, '9 최강', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' }); tx(700, 88, '기본 6', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' });
      const sz = Math.round(lerp(120, 108, E(u, 1.4, 2.0))); mono(640, 250, sz + ' MB', { 'font-size': 30, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      sub(640, 300, '레벨을 올리면 시간은 크게 늘고 크기는 조금 준다', fade(u, 2.1), { 'font-size': 15 }); sub(640, 330, '대체로 기본 6이 답 (예시 값)', fade(u, 2.3), { 'font-size': 14.5 }); return; }
    if (k === 2) { mono(30, 44, '$ gunzip app.log.gz', { 'font-size': 17, 'font-weight': 800 });
      const g = E(u, 0.3, 1.0); doc(60, 80, 'app.log.gz', '120 MB', { stroke: ACC, fill: ACCBG, w: 70, h: 80, op: 1 - g }); if (g > 0.3) doc(190, 70, 'app.log', '1.2 GB', { op: g });
      note(30, 300, 'gunzip = gzip -d : 실제로 되돌린다', fade(u, 1.0));
      mono(480, 44, '$ zcat app2.log.gz | head -2', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 1.1) });
      doc(500, 80, 'app2.log.gz', '그대로', { stroke: ACC, fill: ACCBG, w: 70, h: 80, op: fade(u, 1.1) });
      term(620, 80, 320, 120, ['2026-05-19 12:00:1 INFO request ok …', '2026-05-19 12:00:2 INFO request ok …'], lerp(0, 2, E(u, 1.4, 2.0)), { title: 'stdout' });
      for (let i = 0; i < 3; i++) dot([[575, 120], [620, 120]], u > 1.4 && u < 2.2 ? (t + i / 3) % 1 : 0, ACC, 5);
      note(480, 300, 'zcat = gunzip -c : 파일은 건드리지 않고 내용만 흘린다', fade(u, 2.0), { 'font-size': 14.5, fill: ACC }); return; }
    if (k === 3) { const T3 = [['gzip', 'zcat', 'gunzip', '120 MB', INFO], ['bzip2', 'bzcat', 'bunzip2', '90 MB', WARN], ['xz', 'xzcat', 'unxz', '70 MB', GOOD], ['zstd', 'zstdcat', 'unzstd', '115 MB', ACC]];
      ['누르기', '보기', '풀기', '1.2 GB →'].forEach((h, j) => tx(260 + j * 170, 50, h, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: MUT }));
      T3.forEach((r, i) => { const y = 80 + i * 46, at = 0.2 + i * 0.3; r.slice(0, 4).forEach((s, j) => mono(260 + j * 170, y + 18, s, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': j === 3 ? 600 : 800, fill: j === 3 ? MUT : r[4], opacity: fade(u, at + j * 0.05) })); });
      note(30, 300, 'xxx · xxxcat · unxxx 세 개가 한 세트', fade(u, 1.5));
      sizeBars(470, 280, [['app2.log', 11784, '11,784 B', OFF], ['.gz', 1080, '1,080 B', INFO], ['.xz', 560, '560 B', GOOD]], u, { w: 260, lw: 90, gap: 34 });
      sub(30, 340, '오른쪽: WSL에서 같은 줄이 반복되는 로그를 눌러 본 실측', fade(u, 2.2), { 'font-size': 14, 'text-anchor': 'start' }); sub(30, 370, '왼쪽 MB 값은 1.2 GB 로그 예시', fade(u, 2.3), { 'font-size': 14, 'text-anchor': 'start' }); return; }
    if (k === 4) { mono(30, 44, '$ zstd -19 --long=27 -T0 app.log', { 'font-size': 18, 'font-weight': 800 });
      tx(40, 100, 'CPU 코어', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      for (let i = 0; i < 8; i++) { const on = u > 0.5 + (i === 0 ? 0 : 0.6); card(70 + i * 70, 150, 54, 54, { rx: 8, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, s: on ? 1 + R.bump(u, 1.1) : 1 });
        if (on) el('rect', { x: 52 + i * 70, y: 168, width: 36 * ((t * 1.3 + i * 0.2) % 1), height: 8, rx: 2, fill: ACC }); }
      note(640, 140, '-T0 : 코어를 전부 쓴다', fade(u, 1.2), { fill: ACC }); note(640, 172, '-19 : 높은 압축 레벨', fade(u, 1.4));
      sizeBars(40, 240, [['zstd (기본 -3)', 115, '115 MB · 4초', INFO], ['zstd -19 -T0', 75, '75 MB', ACC]], u, { w: 360, lw: 170 });
      sub(480, 370, '백업 서버에서 가장 크게 체감되는 옵션 (값은 예시)', fade(u, 2.3), { 'font-size': 15 }); return; }
    // k5: 산점도
    const ax = R.axes(90, 50, 520, 290, { x: [0, 100], y: [0, 130], xt: [0, 25, 50, 75, 100], yt: [0, 60, 120], xl: '압축 시간 (초)', yl: '결과 크기 (MB)', grid: true });
    const P5 = [['gzip -6', 12, 120, INFO], ['bzip2 -6', 45, 90, WARN], ['xz -6', 90, 70, GOOD], ['zstd -3', 4, 115, ACC], ['zstd -19', 25, 75, ACC]];
    P5.forEach(([n, x, y, col], i) => { const s = pop(u, 0.3 + i * 0.3); el('circle', { cx: ax.X(x), cy: ax.Y(y), r: 9 * s, fill: col, opacity: 0.9 });
      mono(ax.X(x) + 14, ax.Y(y) + (i === 3 ? 20 : -10), n, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: fade(u, 0.4 + i * 0.3) }); });
    el('circle', { cx: ax.X(4), cy: ax.Y(115), r: 20, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 2.0) });
    note(660, 120, 'zstd -3 : 빠르고 충분히 작다', fade(u, 2.0), { fill: ACC }); note(660, 156, 'gzip : 어디서나 풀린다', fade(u, 2.2), { fill: INFO });
    sub(780, 300, '같은 1 GB 로그 비교 (예시)', fade(u, 2.3)); }

  // ---------- 4. rsync ----------
  function treeBox(x, y, title, rows, o) { o = o || {}; zone(x, y, o.w || 250, o.h || 180, title, { fill: SOFT, op: o.op });
    rows.forEach(([s, col, deco], i) => mono(x + 18, y + 52 + i * 26, s, { 'font-size': 14.5, 'font-weight': 700, fill: col || INK, 'text-decoration': deco || null, opacity: o.op ?? 1 })); }
  const SRC = [['a.txt'], ['b.txt'], ['sub/c.txt']];
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { treeBox(30, 40, 'src/', SRC); const g = E(u, 0.4, 1.4);
      treeBox(330, 40, 'dst/', SRC.map(([s], i) => [s, ACC, null]).slice(0, Math.floor(g * 3.99)));
      for (let i = 0; i < 3; i++) dot([[200, 92 + i * 26], [350, 92 + i * 26]], seg(u, 0.4 + i * 0.3, 0.9 + i * 0.3), ACC, 6);
      term(620, 30, 320, 190, ['$ rsync -av src/ dst/', 'sending incremental file list', 'created directory dst', './', 'a.txt', 'b.txt', 'sub/c.txt'], lerp(0, 7, E(u, 0.3, 1.8)), { lh: 20 });
      [['a', '재귀 + 권한 + 링크 + 시각 보존'], ['v', '옮긴 목록을 보여 준다']].forEach(([l, s], i) => { mono(40, 280 + i * 36, '-' + l, { 'font-size': 18, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.8 + i * 0.2) }); tx(80, 280 + i * 36, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8 + i * 0.2) }); });
      sub(620, 280, '첫 회는 전부 보낸다 (페이지 예시: 4,200개 · 120 MB)', fade(u, 2.2), { 'font-size': 14, 'text-anchor': 'start' }); return; }
    if (k === 1) { mono(30, 44, '$ rsync -av src/ dst/', { 'font-size': 17, 'font-weight': 800, fill: ACC }); mono(500, 44, '$ rsync -av src dst2', { 'font-size': 17, 'font-weight': 800, fill: WARN, opacity: fade(u, 0.9) });
      treeBox(30, 70, 'dst/', [['a.txt', ACC], ['b.txt', ACC], ['sub/c.txt', ACC]], { w: 400, op: fade(u, 0.3) });
      treeBox(500, 70, 'dst2/', [['src/a.txt', WARN], ['src/b.txt', WARN], ['src/sub/c.txt', WARN]], { w: 400, op: fade(u, 1.1) });
      note(30, 300, 'src/  = 안의 내용물만', fade(u, 0.6), { fill: ACC }); note(500, 300, 'src  = 디렉터리째로 (dst2/src/…)', fade(u, 1.4), { fill: WARN });
      banner(480, 370, '슬래시 한 글자로 결과 경로가 달라진다 (WSL 실행 결과)', pop(u, 2.0)); return; }
    if (k === 2 || k === 3) { const dry = k === 2;
      treeBox(30, 40, 'src/', [['a.txt'], ['b.txt  (바뀜)', WARN], ['sub/c.txt']]);
      const gone = !dry && u > 1.5;
      treeBox(330, 40, 'dst/', [['a.txt'], ['b.txt', !dry && u > 1.0 ? ACC : WARN], ['sub/c.txt'], ...(gone ? [] : [['old.log', BAD, u > 1.0 ? 'line-through' : null], ['stale.tmp', BAD, u > 1.0 ? 'line-through' : null]])], { h: 190 });
      term(620, 30, 320, 210, [dry ? '$ rsync -av --delete -n src/ dst/' : '$ rsync -avh --delete src/ dst/', 'sending incremental file list', ['deleting stale.tmp', BAD], ['deleting old.log', BAD], './', 'b.txt', dry ? 'total size is 7 ... (DRY RUN)' : 'sent 205 bytes  received 70 bytes'], lerp(0, 7, E(u, 0.3, 1.6)), { lh: 20 });
      if (dry) { note(30, 290, '--dry-run(-n): 할 일만 보여 주고 아무것도 안 바꾼다', fade(u, 1.7), { fill: WARN }); sub(30, 322, 'dst에는 old.log · stale.tmp가 그대로 있다', fade(u, 2.0), { 'font-size': 14.5, 'text-anchor': 'start' });
        note(30, 370, '--delete를 처음 쓰는 날은 반드시 -n부터', fade(u, 2.3), { fill: BAD }); }
      else { note(30, 290, '바뀐 b.txt만 보내고, src에 없는 두 파일은 지웠다', fade(u, 1.8), { fill: ACC }); sub(30, 322, '되돌릴 수 없다. -h는 크기를 읽기 쉽게, -P는 진행률 + 이어받기', fade(u, 2.1), { 'font-size': 14.5, 'text-anchor': 'start' });
        sub(30, 360, '페이지 예시: 120 MB 중 2.1 MB만 전송', fade(u, 2.3), { 'font-size': 14.5, 'text-anchor': 'start' }); }
      return; }
    if (k === 4) { mono(30, 44, "$ rsync -av --exclude='.git/' --exclude='*.pyc' src/ dst/", { 'font-size': 15.5, 'font-weight': 800 });
      treeBox(30, 70, 'src/', [['app.py'], ['.git/', OFF, 'line-through'], ['util.pyc', OFF, 'line-through'], ['README.md']], { h: 160 });
      cross(250, 148, 9, pop(u, 0.6)); cross(250, 174, 9, pop(u, 0.8));
      mono(30, 290, '$ rsync -avz src/ user@10.0.0.42:/backup/src/', { 'font-size': 15.5, 'font-weight': 800, opacity: fade(u, 1.0) });
      server(820, 160, '10.0.0.42', { s: 0.85, op: fade(u, 1.0) }); el('line', { x1: 300, y1: 150, x2: 750, y2: 150, stroke: GRID, 'stroke-width': 3, 'stroke-dasharray': '8 6', opacity: fade(u, 1.0) });
      for (let i = 0; i < 4; i++) { const f = (t * 0.6 + i / 4) % 1; if (u > 1.2) card(lerp(320, 730, f), 150, 22, 14, { rx: 3, stroke: 'none', fill: ACC }); }
      tx(520, 128, 'z = 눌러서 보낸다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.3) });
      sub(480, 350, '-z는 네트워크 전송에서만 이득. 로컬 복사에는 CPU만 쓴다', fade(u, 2.1), { 'font-size': 15 }); return; }
    // k5: cp vs rsync
    const ch = (i) => [7, 23, 41, 66, 88].includes(i);
    [['cp -r', 30, (i) => ({ fill: ACCBG, stroke: ACC, op: u > 0.3 + i * 0.012 ? 1 : 0.15 }), '매번 1만 개 전부'], ['rsync -av', 500, (i) => ch(i) ? { fill: WARNBG, stroke: WARN, op: u > 1.4 ? 1 : 0.5 } : { fill: SOFT, stroke: GRID }, '바뀐 5개만']].forEach(([n, x, st, s], j) => {
      mono(x, 50, n, { 'font-size': 18, 'font-weight': 800, fill: j ? WARN : ACC }); tiles(x, 70, 100, 20, { style: st });
      note(x, 330, s, fade(u, j ? 1.6 : 1.3), { fill: j ? WARN : ACC }); });
    sub(30, 370, '타일 하나 = 100개 · 1만 개 중 5개가 바뀐 예시', fade(u, 1.8), { 'font-size': 14, 'text-anchor': 'start' });
    sub(500, 370, '기본은 크기와 수정 시각을 비교한다 (-c면 체크섬까지)', fade(u, 2.1), { 'font-size': 14, 'text-anchor': 'start' }); }

  // ---------- 5. scp · rsync over ssh ----------
  const L5 = [150, 210], R5 = [810, 210];
  function hosts(o) { o = o || {}; server(L5[0], L5[1], '내 PC', { s: 0.85 }); server(R5[0], R5[1], o.remote || '10.0.0.42', { s: 0.85 });
    el('rect', { x: 230, y: 196, width: 500, height: 28, rx: 14, fill: SOFT, stroke: GRID, 'stroke-width': 2 }); lock(480, 210, true, MUT, 0.8);
    tx(480, 250, 'SSH', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: MUT }); }
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { mono(30, 44, '$ scp build.tar.gz user@10.0.0.42:/tmp/', { 'font-size': 18, 'font-weight': 800 });
      tx(150, 80, '로컬 파일', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.3) }); tx(600, 80, '원격호스트:경로', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.5) });
      hosts(); fly(230, 170, 730, 170, seg(u, 0.7, 1.8), 'build.tar.gz 85 MB', { mono: true, stay: true });
      note(30, 340, '파일 하나, 한 번이면 scp가 가장 짧다', fade(u, 1.9));
      sub(30, 372, 'OpenSSH 9부터 scp는 안에서 SFTP로 동작한다', fade(u, 2.2), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 1) { const rows = [['scp -r build/ user@10.0.0.42:/var/www/', '디렉터리째', '→'], ['scp user@10.0.0.42:/var/log/app.log .', '방향 바꾸기', '←'], ['scp -P 2222 file user@host:/path', '포트 (대문자 P)', '→']];
      rows.forEach(([s, d, dir], i) => { const y = 70 + i * 90, at = 0.2 + i * 0.6;
        mono(30, y, '$ ' + s, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, at) });
        const a = dir === '→' ? [60, 680] : [680, 60]; grow(a[0], y + 30, a[1], y + 30, E(u, at + 0.2, at + 0.6), i === 1 ? INFO : ACC); tx(780, y + 36, d, { 'font-size': 15, 'font-weight': 700, fill: i === 1 ? INFO : ACC, opacity: fade(u, at + 0.4) }); });
      card(480, 360, 620, 50, { rx: 10, stroke: WARN, fill: WARNBG, s: pop(u, 2.0), text: 'scp의 -P가 포트, 소문자 -p는 시각·권한 보존', fs: 15, color: WARN }); return; }
    if (k === 2) { mono(30, 44, '$ rsync -avzP build/ user@10.0.0.42:/var/www/', { 'font-size': 17, 'font-weight': 800 });
      [['a', '보존'], ['v', '진행'], ['z', '압축'], ['P', '이어받기']].forEach(([l, s], i) => { card(110 + i * 110, 100, 60, 44, { rx: 8, text: l, fs: 20, mono: true, stroke: ACC, color: ACC, s: pop(u, 0.2 + i * 0.15) }); tx(110 + i * 110, 142, s, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.3 + i * 0.15) }); });
      hosts(); for (let i = 0; i < 3; i++) dot([[230, 210], [730, 210]], u > 0.9 && u < 2.0 ? (t * 0.8 + i / 3) % 1 : 0, WARN, 6);
      sizeBars(150, 290, [['scp -r', 450, '450 MB 전부', OFF], ['rsync 2회째', 12, '12 MB만', ACC]], u, { w: 420, lw: 130, gap: 40 });
      sub(820, 390, '값은 예시', fade(u, 2.3)); return; }
    if (k === 3) { mono(30, 44, '$ rsync -avzP user@10.0.0.42:/var/log/ ./logs/', { 'font-size': 17, 'font-weight': 800 });
      hosts(); fly(730, 170, 230, 170, seg(u, 0.4, 1.4), '/var/log/  1.8 GB', { mono: true, fill: INFO, stay: true });
      R.spans(30, 320, [['$ rsync -avzP -e ', {}], ['"ssh -p 2222 -i ~/.ssh/deploy_key"', { fill: u > 1.9 ? ACC : INK }], [' build/ deploy@host:/var/www/', {}]], { 'font-size': 14.5, 'font-weight': 800, opacity: fade(u, 1.5) });
      note(30, 370, 'rsync는 SSH를 모른다. 포트·키는 전부 -e 안에 적는다', fade(u, 2.1), { fill: ACC }); return; }
    if (k === 4) { mono(30, 44, '$ ssh-keygen -t ed25519 -C "deploy@example.com"', { 'font-size': 16, 'font-weight': 800 });
      mono(30, 72, '$ ssh-copy-id deploy@10.0.0.42', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.0) });
      hosts(); card(150, 320, 170, 44, { rx: 8, text: 'id_ed25519 (비밀)', fs: 14, mono: true, stroke: BAD, color: BAD, s: pop(u, 0.4) }); lock(60, 320, true, BAD, pop(u, 0.4));
      fly(150, 150, 810, 150, seg(u, 1.1, 1.9), 'id_ed25519.pub', { mono: true, stay: true });
      card(810, 320, 210, 44, { rx: 8, text: 'authorized_keys', fs: 14, mono: true, stroke: GOOD, color: GOOD, s: pop(u, 1.9) });
      mono(480, 310, "password: ****", { 'text-anchor': 'middle', 'font-size': 16, fill: MUT, 'text-decoration': u > 2.1 ? 'line-through' : null });
      note(480, 400, '이제 cron · CI의 scp · rsync가 사람 없이 돈다', fade(u, 2.3), { 'text-anchor': 'middle' }); return; }
    // k5: 압축 스트림 배포
    mono(30, 40, '$ tar -czf - dist/ \\', { 'font-size': 16, 'font-weight': 800 }); mono(30, 66, '    | ssh prod@web "cd /var/www && tar -xzf - && pm2 reload all"', { 'font-size': 16, 'font-weight': 800 });
    hosts({ remote: 'web' }); for (let i = 0; i < 6; i++) { const f = (t * 0.6 + i / 6) % 1; if (u > 0.4 && u < 2.0) card(lerp(250, 710, f), 210, 18, 14, { rx: 3, stroke: 'none', fill: ACC }); }
    tx(480, 180, 'tar 결과가 파이프로 바로 흐른다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.5) });
    [['풀기', 1.4], ['reload', 2.0]].forEach(([s, at], i) => pill(810, 300 + i * 44, s, GOOD, pop(u, at), { fs: 14 }));
    note(30, 330, '중간 임시 파일이 없다', fade(u, 1.2)); note(30, 362, '전송 + 해제 + 재기동이 한 줄', fade(u, 1.6), { fill: ACC }); }

  const quiz = [
    { q: 'tar -czvf에서 압축을 맡는 글자는 무엇인가?',
      o: ['c', 'z', 'f'], a: 1,
      why: 'c는 묶기, z는 gzip 압축, v는 목록 출력, f는 결과 파일 이름이다. z를 빼면 묶기만 해서 WSL에서는 오히려 12,775 B가 20,480 B로 늘었다.' },
    { q: '아카이브 안의 파일 이름을 하나 잘못 적고 tar -xzf로 풀면 어떻게 되나?',
      o: ['아무 말 없이 끝난다', '비슷한 이름의 파일을 대신 푼다', '"Not found in archive" 를 내고 종료 코드 2로 끝난다'], a: 2,
      why: 'GNU tar는 없는 멤버를 찾으면 그 이름을 알려 주고 실패 상태로 끝난다. 이름은 -tzvf 목록에서 그대로 복사해 쓴다.' },
    { q: 'gzip app.log를 실행한 뒤 남는 파일은 무엇인가?',
      o: ['app.log.gz만', 'app.log와 app.log.gz 둘 다', 'app.log만'], a: 0,
      why: 'gzip은 원본을 압축본으로 바꿔 놓는다. 원본도 남기려면 -k를 붙인다.' },
    { q: 'rsync -av src dst2처럼 src 끝에 슬래시가 없으면 a.txt는 어디에 생기나?',
      o: ['dst2/a.txt', 'dst2/src/a.txt', 'src/dst2/a.txt'], a: 1,
      why: '슬래시가 없으면 디렉터리 자체를 옮겨 dst2/src/ 아래에 생긴다. src/로 쓰면 안의 내용물만 dst2/에 들어간다.' },
    { q: 'scp로 2222번 포트의 서버에 파일을 보낼 때 맞는 옵션은 무엇인가?',
      o: ['-p 2222', '-P 2222', '-e 2222'], a: 1,
      why: 'scp는 대문자 -P가 포트다. 소문자 -p는 시각·권한 보존이고, -e로 ssh 옵션을 넘기는 것은 rsync 쪽이다.' },
  ];
  const summary = [
    'tar는 여러 파일을 하나로 묶기만 하고, 크기를 줄이는 것은 z·j·J 같은 압축기 몫이다.',
    'gzip은 원본을 .gz로 바꿔 놓는다. 원본을 남기려면 -k, 풀지 않고 보려면 zcat을 쓴다.',
    'rsync는 크기와 수정 시각을 비교해 바뀐 파일만 보내고, src/와 src는 결과 경로가 다르다.',
    '--delete는 대상에만 있는 파일을 지우므로 -n으로 먼저 결과를 본다.',
  ];
  const review = [
    { q: '매일 rsync -av --delete /home/app /backup/로 백업했더니 /backup/app/ 아래에 쌓였다. /backup/ 바로 아래에 두려면?',
      o: ['--delete를 뺀다', '-z를 붙인다', '원본을 /home/app/처럼 슬래시로 끝낸다'], a: 2,
      why: '끝 슬래시가 없으면 디렉터리째 옮겨 /backup/app/이 생긴다. /home/app/로 쓰면 안의 내용물만 /backup/에 들어간다.' },
    { q: '받은 deploy.tar.gz의 출처를 모른다. 풀기 전에 먼저 할 일은?',
      o: ['sudo tar -xpzvf로 /에 바로 푼다', 'tar -tzvf로 안의 경로와 권한을 본다', 'gzip -d로 .tar로 바꾼다'], a: 1,
      why: '-t는 디스크에 아무것도 쓰지 않고 목록만 보여 준다. ../ 같은 수상한 경로나 엉뚱한 권한을 여기서 거른다.' },
    { q: '로그 디렉터리를 줄이려고 gzip logs/를 쳤더니 "is a directory -- ignored" 가 나왔다. 맞는 방법은?',
      o: ['tar -czf logs.tar.gz logs/로 묶으면서 누른다', 'gzip -9 logs/로 레벨을 올린다', 'rsync -z로 복사한다'], a: 0,
      why: 'gzip은 파일 하나만 누른다. 디렉터리는 tar로 묶으면서 z로 gzip을 같이 건다.' },
  ];

  R.page({ title: '묶기 · 누르기 · 맞추기', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
