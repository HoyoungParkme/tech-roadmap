/* II-1-2 권한 chmod / chown / umask — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, card, mono, sub, pill, banner, grow, fly, dot, zone, terminal, cross, check, person, lock } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const GC = [INFO, GOOD, WARN];            // owner · group · other 색
  const GN = ['소유자 (u)', '그룹 (g)', '기타 (o)'];

  // 권한 10글자 칸. o.w 칸 폭, o.style(i, ch) → {stroke, fill, color, s, op}
  function permX(x, i, w) { return x + i * (w + 4) + (i >= 1 ? 12 : 0) + (i >= 4 ? 12 : 0) + (i >= 7 ? 12 : 0); }
  function perm(x, y, s, o) { o = o || {}; const w = o.w || 40, h = o.h || 46;
    [...s].forEach((ch, i) => { const g = i === 0 ? -1 : Math.floor((i - 1) / 3), st = (o.style && o.style(i, ch)) || {};
      card(permX(x, i, w) + w / 2, y + h / 2, w, h, { rx: 6, text: ch, fs: o.fs || 20, mono: true, fw: 700, sw: st.sw || 2,
        stroke: st.stroke || (g < 0 ? MUT : GC[g]), fill: st.fill, color: st.color || (ch === '-' ? OFF : INK), s: st.s, op: st.op }); });
    return { cx: (i) => permX(x, i, w) + w / 2, gx: (g) => permX(x, 1 + g * 3, w) + (3 * w + 8) / 2, right: permX(x, 9, w) + w }; }
  const oct = (s3) => [...s3].reduce((a, ch, j) => a + (ch !== '-' && ch !== 'S' && ch !== 'T' ? [4, 2, 1][j] : 0), 0);
  // 그룹 밑 괄호와 이름표
  function braces(p, y, u, t0, o) { o = o || {}; [0, 1, 2].forEach((g) => { const cx = p.gx(g), half = 66, a = E(u, t0 + g * 0.25, t0 + 0.4 + g * 0.25);
      if (a <= 0) return; el('path', { d: `M${cx - half},${y} v8 h${half * 2} v-8`, fill: 'none', stroke: GC[g], 'stroke-width': 2.5, opacity: a });
      if (o.label !== false) tx(cx, y + 30, (o.names || GN)[g], { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GC[g], opacity: a }); }); }
  const title = (s, y) => tx(480, y || 34, s, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 14, fill: MUT, opacity: op ?? 1 }, a || {}));
  // 소유자·그룹 이름표가 붙은 파일 카드
  function owned(cx, cy, name, own, grp, o) { o = o || {}; const s = o.s ?? 1;
    card(cx, cy, o.w || 200, 44, { rx: 8, text: name, fs: 15, mono: true, stroke: o.stroke || INK, s, op: o.op });
    pill(cx - 46, cy + 40, own, o.oc || INFO, s, { mono: true, fs: 13.5 }); pill(cx + 50, cy + 40, grp, o.gc || GOOD, s, { mono: true, fs: 13.5 }); }

  // ---------- 1. rwx 읽기 ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) {
      const L = ['-rwxr-xr--  1 edgar dev  1234 Mar 5 app.sh', 'drwxr-xr-x  4 edgar dev  4096 Mar 5 project/', 'lrwxrwxrwx  1 edgar dev    20 Mar 5 vim -> /usr/bin/vim'];
      mono(60, 70, '$ ls -l', { 'font-size': 17, 'font-weight': 700 });
      L.forEach((s, i) => { const y = 130 + i * 56, cw = 17 * 0.6; mono(60, y, s, { 'font-size': 17, opacity: fade(u, 0.2 + i * 0.2) });
        const a = E(u, 0.9 + i * 0.25, 1.4 + i * 0.25); if (a > 0) { el('rect', { x: 54, y: y - 22, width: 10 * cw * a + 18, height: 32, rx: 6, fill: 'none', stroke: ACC, 'stroke-width': 2.5 });
          el('rect', { x: 56, y: y - 20, width: cw + 6, height: 28, rx: 4, fill: INFOBG, opacity: E(u, 1.8, 2.1) }); } });
      tx(60, 330, '맨 앞 10글자 = 종류 1자 + 권한 9자', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 1.8) });
      note(60, 360, '이 10글자만 읽으면 종류와 권한이 다 나온다 (크기·날짜는 예시)', fade(u, 2.2));
      return; }
    if (k === 1) {
      const p = perm(80, 60, 'drwxr-xr-x', { style: (i) => (i === 0 ? { stroke: INFO, fill: INFOBG, sw: 3 } : { op: 0.35 }) });
      tx(p.cx(0), 140, '첫 글자 = 종류', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INFO });
      const T = [['-', '일반 파일', 'app.sh'], ['d', '디렉터리', 'project/'], ['l', '심볼릭 링크', 'vim -> /usr/bin/vim'], ['b', '블록 장치', '/dev/sda'], ['c', '문자 장치', '/dev/tty'], ['s', '소켓', ''], ['p', '이름 있는 파이프', 'FIFO']];
      T.forEach(([ch, a, b], i) => { const y = 74 + i * 44, s = pop(u, 0.2 + i * 0.2), cur = Math.min(6, Math.floor(E(u, 0.2, 2.2) * 7)) === i;
        card(630, y, 40, 36, { rx: 6, text: ch, fs: 18, mono: true, stroke: cur ? INFO : GRID, fill: cur ? INFOBG : null, s });
        tx(665, y + 5, a, { 'font-size': 15, 'font-weight': 700, opacity: s }); mono(800, y + 5, b, { 'font-size': 13.5, fill: MUT, opacity: s }); });
      note(80, 200, '권한은 그 뒤 9글자부터 읽는다', fade(u, 1.6), { 'font-weight': 700, fill: INK, 'font-size': 15 });
      return; }
    if (k === 2) {
      const p = perm(220, 70, '-rwxr-xr--', { style: (i) => (i === 0 ? { op: 0.4 } : { s: pop(u, 0.1 + i * 0.06) }) });
      braces(p, 128, u, 0.6);
      [['edgar', 0], ['dev 그룹 사람들', 1], ['그 밖의 모두', 2]].forEach(([n, g], i) => { const s = pop(u, 1.4 + i * 0.25);
        person(p.gx(g), 250, null, { s, stroke: GC[g] }); tx(p.gx(g), 306, n, { 'text-anchor': 'middle', 'font-size': 14, opacity: s });
        mono(p.gx(g), 336, ['rwx', 'r-x', 'r--'][g], { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: GC[g], opacity: s }); });
      note(480, 390, 'r 읽기 · w 쓰기 · x 실행. 세 글자씩 끊어 읽는다', fade(u, 2.3), { 'text-anchor': 'middle' });
      return; }
    if (k === 3) {
      title('같은 비트, 대상에 따라 다른 뜻');
      zone(60, 60, 400, 290, '파일', { stroke: GRID, color: INK }); zone(500, 60, 400, 290, '디렉터리', { stroke: INFO, color: INFO });
      const rows = [['r', '내용 읽기', 'cat, less', '항목 목록 보기', 'ls'], ['w', '내용 고치기', 'vim, > 리다이렉트', '항목 추가 · 삭제', 'touch, rm'], ['x', '실행', './app.sh', '안으로 들어가기', 'cd, 경로 지나가기']];
      rows.forEach(([b, f, fc, d, dc], i) => { const y = 120 + i * 78, s = pop(u, 0.3 + i * 0.4), hot = i > 0;
        [[80, f, fc, GRID], [520, d, dc, hot ? WARN : GRID]].forEach(([x, a, cc, col], j) => {
          card(x + 28, y + 10, 42, 42, { rx: 6, text: b, fs: 20, mono: true, stroke: col, s }); tx(x + 64, y + 6, a, { 'font-size': 16, 'font-weight': 700, opacity: s, fill: j && hot ? WARN : INK });
          mono(x + 64, y + 30, cc, { 'font-size': 14, fill: MUT, opacity: s }); }); });
      note(480, 386, '디렉터리의 w가 있으면 안의 파일을 지울 수 있다', fade(u, 2.0), { 'text-anchor': 'middle', 'font-weight': 700, fill: WARN });
      return; }
    if (k === 4) {
      const off = E(u, 0.2, 0.7);
      perm(60, 40, off < 0.5 ? 'drwx------' : 'drw-------', { w: 34, h: 40, fs: 17, style: (i) => (i === 3 && off > 0.5 ? { stroke: BAD, fill: BADBG } : {}) });
      mono(560, 66, '$ chmod 600 project/', { 'font-size': 16, 'font-weight': 700 });
      note(560, 94, 'x를 떼고 r은 남긴다', fade(u, 0.6));
      const lines = ['$ ls project/', ['file.txt', 'var(--good)'], '$ ls -l project/', ["ls: cannot access 'project/file.txt': Permission denied", 'var(--bad)'], '-????????? ? ? ? ?            ? file.txt', '$ cd project/', ['bash: cd: project/: Permission denied', 'var(--bad)'], '$ cat project/file.txt', ['cat: project/file.txt: Permission denied', 'var(--bad)']];
      terminal(40, 120, 600, 290, lines, 1 + 8 * E(u, 0.6, 2.4), { lh: 26, fs: 13.5 });
      tx(670, 190, '이름은 보인다 (r)', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.0) });
      tx(670, 240, '자세한 정보는 ?', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.5) });
      tx(670, 290, '들어가지도, 읽지도 못한다', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
      note(670, 330, 'x가 없으면 안쪽 파일에 닿지 못한다', fade(u, 2.3));
      note(670, 356, '출력은 WSL에서 실행한 것', fade(u, 2.4), { 'font-size': 13.5 });
      return; }
    // k5 stat
    terminal(40, 40, 880, 170, ['$ stat app.sh', '  File: app.sh', '  Size: 1234        Blocks: 8', 'Access: (0754/-rwxr-xr--)  Uid: ( 1000/   edgar)   Gid: ( 1001/     dev)', 'Modify: 2026-03-05 10:00:00'], 1 + 4 * E(u, 0.1, 0.9), { lh: 26, fs: 14 });
    el('rect', { x: 110, y: 145, width: 196, height: 26, rx: 4, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 1.0) });
    const p = perm(300, 250, '-rwxr-xr--', { w: 36, h: 40, fs: 18, style: (i) => (i === 0 ? { op: 0.4 } : { s: pop(u, 1.1) }) });
    [0, 1, 2].forEach((g) => { const s = pop(u, 1.5 + g * 0.25); mono(p.gx(g), 330, String([7, 5, 4][g]), { 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: GC[g], opacity: s });
      tx(p.gx(g), 356, ['4+2+1', '4+1', '4'][g], { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: s }); });
    tx(110, 310, '8진수', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) }); mono(110, 336, '0754', { 'font-size': 22, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.5) });
    note(700, 330, '번호·크기·시각은 예시', fade(u, 2.2));
  }

  // ---------- 2. chmod ----------
  function bits3(x, y, s3, sc, o) { o = o || {}; [...'rwx'].forEach((b, j) => { const on = s3[j] !== '-';
      card(x + j * 50, y, 44, 40, { rx: 6, text: on ? b : '-', fs: 18, mono: true, stroke: on ? (o.col || ACC) : GRID, fill: on ? (o.bg || ACCBG) : null, color: on ? INK : OFF, s: sc }); }); }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) {
      title('r = 4, w = 2, x = 1을 더한다');
      [['4', 'r'], ['2', 'w'], ['1', 'x']].forEach(([w, b], j) => mono(150 + j * 50, 76, w, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: ACC }));
      const R7 = [['rwx', '4+2+1'], ['rw-', '4+2'], ['r-x', '4+1'], ['r--', '4'], ['-wx', '2+1'], ['--x', '1'], ['---', '0']];
      R7.forEach(([s3, f], i) => { const y = 108 + i * 44, sc = pop(u, 0.2 + i * 0.25);
        bits3(150, y, s3, sc); mono(330, y + 6, f, { 'font-size': 16, fill: MUT, opacity: sc }); mono(450, y + 7, '= ' + oct(s3), { 'font-size': 20, 'font-weight': 800, fill: ACC, opacity: sc }); });
      card(720, 200, 320, 120, { rx: 12, stroke: ACC, s: pop(u, 2.0), text: '세 자리 숫자 = 세 묶음\n755 = rwx r-x r-x', fs: 17, fw: 700 });
      return; }
    if (k === 1) {
      title('외워 둘 값');
      const V = [['755', '-rwxr-xr-x', 'script.sh 실행 파일', GOOD], ['644', '-rw-r--r--', 'config.yml 설정', GOOD], ['600', '-rw-------', 'id_rsa 비밀 키', INFO], ['700', 'drwx------', '~/.ssh 폴더', INFO], ['777', '-rwxrwxrwx', '모두가 모든 것을', BAD]];
      V.forEach(([n, s, d, col], i) => { const y = 66 + i * 68, sc = pop(u, 0.2 + i * 0.35);
        mono(70, y + 30, n, { 'font-size': 26, 'font-weight': 800, fill: col, opacity: sc });
        perm(150, y + 6, s, { w: 30, h: 36, fs: 16, style: () => ({ s: sc }) });
        tx(620, y + 30, d, { 'font-size': 15, 'font-weight': 700, opacity: sc, fill: i === 4 ? BAD : INK }); });
      note(620, 400, '777은 거의 항상 잘못된 해결책', fade(u, 2.0), { fill: BAD, 'font-weight': 700 });
      return; }
    if (k === 2) {
      title('심볼 모드 = 대상 + 연산 + 권한');
      const cols = [['u', 'g', 'o', 'a'], ['+', '-', '='], ['r', 'w', 'x']], pick = [0, 0, 2], names = ['대상', '연산', '권한'];
      cols.forEach((arr, ci) => { const x = 170 + ci * 230; tx(x + 70, 84, names[ci], { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: MUT });
        arr.forEach((ch, j) => { const sel = j === pick[ci] && u > 0.6 + ci * 0.4; card(x + 20 + j * 46 - (arr.length === 3 ? -23 : 0), 130, 40, 40, { rx: 6, text: ch, fs: 19, mono: true, stroke: sel ? ACC : GRID, fill: sel ? ACCBG : null, s: pop(u, 0.1 + ci * 0.15) }); });
        fly(x + 20 + pick[ci] * 46 + (ci > 0 ? 23 : 0), 130, 410 + ci * 70, 250, seg(u, 0.7 + ci * 0.4, 1.2 + ci * 0.4), cols[ci][pick[ci]], { mono: true, stay: true }); });
      mono(480, 312, 'chmod u+x script.sh', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, opacity: fade(u, 2.0) });
      [['g-w', '그룹의 쓰기 빼기'], ['o=r', '기타는 정확히 r만'], ['a+r', '모두에게 읽기']].forEach(([a, b], i) => { mono(200 + i * 240, 370, a, { 'font-size': 17, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.2 + i * 0.1) }); tx(250 + i * 240, 370, b, { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2 + i * 0.1) }); });
      return; }
    if (k === 3) {
      const a = E(u, 0.5, 0.9), b = E(u, 1.5, 1.9);
      mono(80, 70, '$ chmod u+x config.yml', { 'font-size': 16, 'font-weight': 700 });
      perm(80, 90, a < 0.5 ? '-rw-r--r--' : '-rwxr--r--', { style: (i) => (i === 3 && a > 0.5 ? { fill: ACCBG, stroke: ACC, sw: 3, s: 1 + R.bump(u, 0.7) } : {}) });
      mono(620, 122, a < 0.5 ? '644' : '744', { 'font-size': 30, 'font-weight': 800, fill: a < 0.5 ? INK : ACC });
      note(700, 120, 'x 한 칸만 켜진다', fade(u, 0.9));
      mono(80, 220, '$ chmod o= config.yml', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      if (u > 1.2) { perm(80, 240, b < 0.5 ? '-rwxr--r--' : '-rwxr-----', { style: (i) => (i >= 7 && b > 0.5 ? { stroke: BAD, fill: BADBG } : {}) });
        mono(620, 272, b < 0.5 ? '744' : '740', { 'font-size': 30, 'font-weight': 800, fill: b < 0.5 ? INK : BAD }); note(700, 270, '기타 권한 전부 끄기', fade(u, 1.9)); }
      note(80, 370, '숫자 모드는 전체를 덮어쓰고, 심볼 모드는 말한 칸만 건드린다', fade(u, 2.2), { 'font-weight': 700, fill: INK, 'font-size': 15 });
      return; }
    if (k === 4) {
      title('-R로 아래까지: 대문자 X는 디렉터리에만 x');
      const T = [['proj/', 0, 'd'], ['sub/', 1, 'd'], ['f', 1, 'f'], ['g', 2, 'f']];
      tx(470, 82, 'chmod -R 755', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, class: 'mono' });
      tx(760, 82, 'chmod -R u+rwX,go+rX,go-w', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, class: 'mono' });
      T.forEach(([n, ind, ty], i) => { const y = 130 + i * 60, a = E(u, 0.4 + i * 0.25, 0.8 + i * 0.25), b = E(u, 1.3 + i * 0.25, 1.7 + i * 0.25);
        mono(80 + ind * 30, y, n, { 'font-size': 17, 'font-weight': 700, fill: ty === 'd' ? INFO : INK });
        mono(470, y, a > 0.5 ? (ty === 'd' ? 'rwxr-xr-x' : 'rwxr-xr-x') : '…', { 'font-size': 17, 'text-anchor': 'middle', fill: ty === 'f' && a > 0.5 ? BAD : INK });
        mono(760, y, b > 0.5 ? (ty === 'd' ? 'rwxr-xr-x' : 'rw-r--r--') : '…', { 'font-size': 17, 'text-anchor': 'middle', fill: b > 0.5 ? GOOD : INK }); });
      note(470, 380, '일반 파일까지 실행 가능', fade(u, 1.4), { 'text-anchor': 'middle', fill: BAD, 'font-weight': 700 });
      note(760, 380, '디렉터리 755 · 파일 644', fade(u, 2.4), { 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700 });
      return; }
    if (k === 5) {
      const fix = E(u, 1.6, 2.0);
      const F = [['~/.ssh/', 'drwx------', '700'], ['id_rsa', fix > 0.5 ? '-rw-------' : '-rw-r--r--', fix > 0.5 ? '600' : '644'], ['id_rsa.pub', '-rw-r--r--', '644'], ['authorized_keys', '-rw-------', '600']];
      F.forEach(([n, s, o], i) => { const y = 60 + i * 56, bad = i === 1 && fix < 0.5;
        perm(60, y, s, { w: 28, h: 36, fs: 15, style: (j) => (bad && j >= 4 && s[j] !== '-' ? { stroke: BAD, fill: BADBG } : {}) });
        mono(450, y + 24, o, { 'font-size': 18, 'font-weight': 800, fill: bad ? BAD : i === 1 ? GOOD : INK }); mono(510, y + 24, n, { 'font-size': 16, 'font-weight': 700 }); });
      card(480, 300, 820, 46, { rx: 10, stroke: BAD, fill: BADBG, text: "Permissions 0644 for '/home/edgar/.ssh/id_rsa' are too open.", fs: 14.5, mono: true, color: BAD, s: pop(u, 0.5), op: 1 - 0.6 * fix });
      mono(480, 370, '$ chmod 600 ~/.ssh/id_rsa', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4) });
      note(480, 398, '그룹·기타에 권한이 하나라도 있으면 ssh는 그 키를 쓰지 않는다', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    // k6 docroot
    title('docroot: 디렉터리 755, 파일 644');
    const T = [['/var/www/html/', 0, 'd'], ['index.html', 1, 'f'], ['css/', 1, 'd'], ['site.css', 2, 'f'], ['img/', 1, 'd'], ['logo.png', 2, 'f']];
    T.forEach(([n, ind, ty], i) => { const y = 82 + i * 46, a = E(u, 0.2, 0.6), b = ty === 'f' ? E(u, 1.0 + i * 0.2, 1.3 + i * 0.2) : 0;
      mono(80 + ind * 30, y, n, { 'font-size': 16, 'font-weight': 700, fill: ty === 'd' ? INFO : INK });
      mono(520, y, a < 0.5 ? '…' : b > 0.5 ? '644' : '755', { 'font-size': 18, 'font-weight': 800, fill: b > 0.5 ? GOOD : ty === 'f' && a > 0.5 ? WARN : INK }); });
    pill(780, 110, 'chmod -R 755 /var/www/html', INK, pop(u, 0.2), { mono: true, fs: 13.5 });
    pill(780, 170, 'find … -type f -exec chmod 644 {} \\;', GOOD, pop(u, 0.9), { mono: true, fs: 13.5 });
    note(560, 380, '파일 이름은 예시. 파일만 골라 644로 되돌린다', fade(u, 2.2));
  }

  // ---------- 3. chown ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 0) {
      const s = '-rw-r--r-- 1 edgar dev 1234 Mar 5 file.txt', fs = 22, cw = fs * 0.6, x0 = 150;
      let at = 0; s.split(' ').forEach((w) => { mono(x0 + at * cw, 140, w, { 'font-size': fs, 'font-weight': 700 }); at += w.length + 1; });
      [[13, 18, '소유자 (owner)', INFO], [19, 22, '그룹 (group)', GOOD]].forEach(([a, b, n, col], i) => { const ea = E(u, 0.4 + i * 0.4, 0.9 + i * 0.4); if (ea <= 0) return;
        el('rect', { x: x0 + a * cw - 4, y: 112, width: (b - a) * cw + 8, height: 38, rx: 6, fill: 'none', stroke: col, 'stroke-width': 3, opacity: ea });
        grow(x0 + (a + b) / 2 * cw, 154, x0 + (a + b) / 2 * cw, 196 + i * 40, ea, col, { plain: true }); tx(x0 + (a + b) / 2 * cw, 216 + i * 40, n, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: col, opacity: ea }); });
      note(480, 330, '권한(rwx)과 소유권(user:group)은 따로 바뀐다', fade(u, 1.8), { 'text-anchor': 'middle', 'font-weight': 700, fill: INK, 'font-size': 16 });
      return; }
    if (k === 1) {
      const C3 = [['sudo chown alice file.txt', '소유자만'], ['sudo chown alice:dev file.txt', '소유자 + 그룹'], ['sudo chown :dev file.txt', '그룹만 (앞에 콜론)'], ['sudo chgrp dev file.txt', '그룹만 (전용 명령)']];
      const cur = Math.min(3, Math.floor(E(u, 0.2, 2.2) * 4));
      C3.forEach(([a, b], i) => { const y = 80 + i * 56, on = i === cur;
        if (on) el('rect', { x: 40, y: y - 24, width: 470, height: 40, rx: 6, fill: ACCBG });
        mono(52, y, a, { 'font-size': 15, 'font-weight': on ? 700 : 400, fill: i <= cur ? INK : MUT }); tx(380, y, b, { 'font-size': 14, fill: MUT }); });
      const own = cur >= 0 ? 'alice' : 'edgar', grp = 'dev';
      owned(730, 150, 'file.txt', cur >= 0 && u > 0.4 ? own : 'edgar', grp, { s: 1 });
      note(730, 260, '콜론 앞 = 소유자, 뒤 = 그룹', fade(u, 1.0), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700 });
      note(730, 288, '소유자를 바꾸려면 root 권한이 필요하다', fade(u, 1.4), { 'text-anchor': 'middle' });
      return; }
    if (k === 2) {
      mono(60, 60, '$ sudo chown -R www-data:www-data /var/www/html', { 'font-size': 16, 'font-weight': 700 });
      const T = [['html/', 0], ['index.html', 1], ['css/', 1], ['site.css', 2]];
      T.forEach(([n, ind], i) => { const y = 120 + i * 70, ch = E(u, 0.4 + i * 0.35, 0.7 + i * 0.35) > 0.5;
        owned(170 + ind * 70, y, n, ch ? 'www-data' : 'edgar', ch ? 'www-data' : 'edgar', { w: 160, oc: ch ? ACC : INFO, gc: ch ? ACC : GOOD });
        if (i) dot([[100, 120], [100 + ind * 70, y]], seg(u, 0.2 + i * 0.35, 0.5 + i * 0.35), ACC, 6); });
      card(720, 180, 360, 120, { rx: 12, stroke: GRID, s: pop(u, 1.8), text: '서비스 계정에게 넘기는 것이 표준\nwww-data (nginx)\npostgres (/var/lib/postgresql)', fs: 15 });
      return; }
    if (k === 3) {
      title('도커 볼륨: 호스트에 이름 없는 UID가 남는다');
      const fix = E(u, 1.4, 1.9);
      ['data/', 'data/app.db', 'data/cache'].forEach((n, i) => owned(250, 100 + i * 90, n, fix > 0.5 ? 'edgar' : '999', fix > 0.5 ? 'edgar' : '999', { w: 200, oc: fix > 0.5 ? INFO : WARN, gc: fix > 0.5 ? GOOD : WARN, s: pop(u, 0.2 + i * 0.2) }));
      note(560, 120, '컨테이너 안의 사용자 UID 999로 만들어진 파일', fade(u, 0.6), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(560, 148, '호스트에 999 계정이 없으면 이름 대신 숫자로 보인다', fade(u, 0.9));
      mono(560, 230, '$ sudo chown -R $USER:$USER data/', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.2) });
      note(560, 260, '$USER = 지금 사용자 (예: edgar)', fade(u, 1.6));
      note(560, 360, 'UID는 예시 값', fade(u, 2.2), { 'font-size': 13.5 });
      return; }
    if (k === 4) {
      const fix = E(u, 1.2, 1.7);
      mono(60, 60, '$ sudo git clone …', { 'font-size': 16, 'font-weight': 700, fill: BAD });
      ['repo/', 'repo/README.md', 'repo/src/'].forEach((n, i) => owned(220, 110 + i * 80, n, fix > 0.5 ? 'edgar' : 'root', fix > 0.5 ? 'edgar' : 'root', { w: 220, oc: fix > 0.5 ? INFO : BAD, gc: fix > 0.5 ? GOOD : BAD, s: pop(u, 0.2 + i * 0.15) }));
      mono(60, 380, '$ sudo chown -R $USER:$USER repo/', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.0) });
      terminal(480, 70, 450, 120, ['$ id', 'uid=1000(edgar) gid=1000(edgar)', 'groups=1000(edgar),27(sudo),999(docker)'], 1 + 2 * E(u, 1.6, 2.2), { lh: 26, fs: 14 });
      note(480, 230, 'id로 내 UID · GID · 소속 그룹을 본다 (예시 값)', fade(u, 2.2));
      note(480, 262, 'sudo로 받은 저장소는 root 소유가 된다', fade(u, 0.6), { fill: BAD, 'font-weight': 700 });
      return; }
    if (k === 5) {
      const fields = (y, parts, names, t0) => { let x = 60; parts.forEach((p, i) => { const w = Math.max(44, p.length * 10.2 + 18), s = pop(u, t0 + i * 0.15);
          card(x + w / 2, y, w, 40, { rx: 6, text: p, fs: 16, mono: true, stroke: GC[i % 3], s });
          tx(x + w / 2, y + 42, names[i], { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: s }); x += w + (i < parts.length - 1 ? 18 : 0);
          if (i < parts.length - 1) mono(x - 12, y + 6, ':', { 'font-size': 18, 'font-weight': 800, fill: MUT, opacity: s }); }); };
      tx(60, 70, '/etc/passwd 한 줄 = 사용자 하나', { 'font-size': 15, 'font-weight': 700 });
      fields(112, ['edgar', 'x', '1000', '1000', 'Edgar,,,', '/home/edgar', '/bin/bash'], ['이름', '암호 자리', 'UID', 'GID', '설명', '홈', '셸'], 0.2);
      tx(60, 230, '/etc/group 한 줄 = 그룹 하나', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      if (u > 1.2) fields(272, ['sudo', 'x', '27', 'edgar'], ['그룹', '암호 자리', 'GID', '구성원'], 1.3);
      note(60, 380, '누가 그룹에 속했는지는 마지막 칸에 있다', fade(u, 2.3), { fill: INK, 'font-weight': 700 });
      return; }
    // k6 usermod + 서버 표준
    const ap = E(u, 0.5, 1.0);
    mono(60, 60, '$ sudo usermod -aG docker $USER', { 'font-size': 16, 'font-weight': 700 });
    mono(60, 110, 'docker:x:999:', { 'font-size': 20 }); mono(60 + 13 * 12, 110, 'edgar', { 'font-size': 20, 'font-weight': 800, fill: GOOD, opacity: ap });
    note(60, 146, '-a를 빼면 다른 보조 그룹이 빠지고 docker만 남는다', fade(u, 1.1), { fill: WARN, 'font-weight': 700 });
    note(60, 172, 'newgrp docker로 재로그인 없이 바로 적용', fade(u, 1.3));
    mono(60, 240, '$ sudo chown -R deploy:deploy /opt/app', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
    mono(60, 270, '$ sudo chmod -R u=rwX,g=rX,o= /opt/app', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
    const z = E(u, 1.8, 2.2);
    if (u > 1.6) perm(560, 220, z > 0.5 ? 'drwxr-x---' : 'drwxr-xr-x', { w: 32, h: 38, fs: 16, style: (i) => (i >= 7 && z > 0.5 ? { stroke: BAD, fill: BADBG } : {}) });
    note(560, 300, '디렉터리 예: 기타는 아무것도 못 한다', fade(u, 2.2));
  }

  // ---------- 4. umask ----------
  function row9(x, y, s9, o) { o = o || {}; [...s9].forEach((ch, i) => { const g = Math.floor(i / 3), st = (o.style && o.style(i, ch)) || {};
      card(x + i * 34 + g * 8 + 15, y, 30, 36, { rx: 5, text: ch, fs: 16, mono: true, stroke: st.stroke || (ch === '-' ? GRID : GC[g]), fill: st.fill, color: st.color || (ch === '-' ? OFF : INK), s: st.s, op: st.op }); }); }
  const toS9 = (o3) => [...o3].map((d) => ['r', 'w', 'x'].map((b, j) => (+d & [4, 2, 1][j] ? b : '-')).join('')).join('');
  const andNot = (a, m) => [...a].map((d, i) => String(+d & ~+m[i] & 7)).join('');
  function calc(x, y, base, mask, u, t0, o) { o = o || {}; const res = andNot(base, mask), rs = toS9(res), bs = toS9(base), ms = toS9(mask), k = E(u, t0 + 0.6, t0 + 1.2);
    mono(x, y + 6, base, { 'font-size': 20, 'font-weight': 800 }); row9(x + 62, y, bs);
    mono(x, y + 54, mask, { 'font-size': 20, 'font-weight': 800, fill: BAD, opacity: fade(u, t0) }); if (u > t0) row9(x + 62, y + 48, ms.replace(/[rwx]/g, '●'), { style: (i, ch) => (ch === '●' ? { stroke: BAD, fill: BADBG, color: BAD, s: pop(u, t0 + i * 0.02) } : { op: 0.4 }) });
    el('line', { x1: x, y1: y + 76, x2: x + 62 + 9 * 34 + 16, y2: y + 76, stroke: INK, 'stroke-width': 2, opacity: fade(u, t0 + 0.5) });
    if (u > t0 + 0.5) { row9(x + 62, y + 102, k > 0.5 ? rs : bs, { style: (i) => (ms[i] !== '-' && bs[i] !== '-' ? { stroke: k > 0.5 ? BAD : GRID, op: k > 0.5 ? 0.9 : 0.5 } : {}) });
      mono(x, y + 108, k > 0.5 ? res : '…', { 'font-size': 22, 'font-weight': 800, fill: GOOD }); }
    if (o.label) tx(x + 62, y - 28, o.label, { 'font-size': 14.5, 'font-weight': 700, fill: MUT }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) {
      terminal(40, 40, 420, 150, ['$ umask', '0022', '$ umask -S', 'u=rwx,g=rx,o=rx'], 1 + 3 * E(u, 0.1, 1.0), { lh: 26, fs: 15 });
      [['0', '특수 비트', MUT], ['0', '소유자', INFO], ['2', '그룹', GOOD], ['2', '기타', WARN]].forEach(([d, n, col], i) => { const x = 560 + i * 95, s = pop(u, 1.0 + i * 0.2);
        card(x, 110, 70, 80, { rx: 10, text: d, fs: 36, mono: true, stroke: col, s }); tx(x, 172, n, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: col, opacity: s }); });
      note(560, 230, '2 = w. 그룹과 기타에게서 쓰기를 뺀다는 뜻', fade(u, 1.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(40, 240, 'WSL Ubuntu에서 실제로 나온 값', fade(u, 1.2));
      note(40, 320, 'umask는 셸마다 들고 있는 값이고, 새로 만드는 파일의 권한을 정한다', fade(u, 2.3), { fill: INK, 'font-size': 15 });
      return; }
    if (k === 1) {
      calc(90, 90, '666', '022', u, 0.3, { label: '새 파일: 666에서 시작' });
      calc(510, 90, '777', '022', u, 1.0, { label: '새 디렉터리: 777에서 시작' });
      note(480, 300, '빨간 칸(umask에 켜진 비트)을 끈다', fade(u, 1.8), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700, 'font-size': 16 });
      note(480, 330, '파일은 666에서 시작하니 x가 기본으로 붙지 않는다', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    if (k === 2) {
      title('umask 값별 결과 (WSL 실행)');
      const T = [['022', '644', '755', '일반'], ['002', '664', '775', '그룹 협업'], ['027', '640', '750', '보안 강화'], ['077', '600', '700', '본인 전용']];
      ['umask', '파일', '디렉터리', ''].forEach((h, j) => tx(90 + j * 120, 74, h, { 'font-size': 14, 'font-weight': 700, fill: MUT }));
      T.forEach((r, i) => { const y = 112 + i * 44, s = pop(u, 0.2 + i * 0.2), hot = i === 2;
        if (hot) el('rect', { x: 76, y: y - 26, width: 470, height: 38, rx: 6, fill: WARNBG, opacity: s });
        r.forEach((v, j) => (j < 3 ? mono : tx)(90 + j * 120, y, v, { 'font-size': j < 3 ? 19 : 15, 'font-weight': j < 3 ? 800 : 600, fill: j === 0 ? BAD : j < 3 ? GOOD : MUT, opacity: s })); });
      card(760, 160, 300, 150, { rx: 12, stroke: WARN, s: pop(u, 1.3) });
      if (u > 1.3) { tx(760, 116, '027을 666에서 빼면?', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 });
        mono(760, 156, '666 − 027 = 637', { 'text-anchor': 'middle', 'font-size': 19, fill: BAD, 'text-decoration': 'line-through', opacity: fade(u, 1.5) });
        mono(760, 196, '비트 끄기 = 640', { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.9) });
        tx(760, 226, '빼기가 아니라 끄기다', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) }); }
      return; }
    if (k === 3) {
      terminal(40, 40, 560, 200, ['$ umask 022', '$ touch a.txt && ls -l a.txt', '-rw-r--r-- 1 edgar dev ... a.txt', '$ mkdir mydir && ls -ld mydir', 'drwxr-xr-x 2 edgar dev ... mydir'], 1 + 4 * E(u, 0.1, 1.6), { lh: 28, fs: 15 });
      [['a.txt', '644', 0.9], ['mydir/', '755', 1.6]].forEach(([n, v, t0], i) => { const s = pop(u, t0); card(780, 90 + i * 100, 220, 70, { rx: 10, stroke: GOOD, s }); mono(700, 96 + i * 100, n, { 'font-size': 17, 'font-weight': 700, opacity: s }); mono(860, 98 + i * 100, v, { 'font-size': 26, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end', opacity: s }); });
      note(40, 300, '헷갈리면 직접 만들어 보고 ls -l로 확인한다', fade(u, 2.1), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(40, 328, '결과 권한은 WSL에서 확인 (소유자·그룹 이름은 예시)', fade(u, 2.3));
      return; }
    if (k === 4) {
      calc(90, 90, '666', '077', u, 0.3, { label: 'umask 077 · 새 파일' });
      calc(510, 90, '777', '077', u, 0.9, { label: 'umask 077 · 새 디렉터리' });
      note(480, 300, '그룹과 기타의 비트가 모두 꺼진다', fade(u, 1.9), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700, 'font-size': 16 });
      note(480, 330, '비밀 파일만 다루는 계정에 쓴다', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    if (k === 5) {
      title('umask는 셸 하나의 값이다');
      [['셸 1', 'umask 027', '0027', WARN, 0.2], ['새 셸 (설정 없음)', '', '0022', MUT, 0.9], ['새 셸 (~/.bashrc에 적음)', 'umask 027', '0027', GOOD, 1.6]].forEach(([n, cmd, v, col, t0], i) => { const x = 170 + i * 310, s = pop(u, t0);
        card(x, 190, 270, 170, { rx: 12, stroke: col, s }); if (s < 0.5) return;
        tx(x, 130, n, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: col });
        if (cmd) mono(x, 175, '$ ' + cmd, { 'text-anchor': 'middle', 'font-size': 15 });
        mono(x, 235, v, { 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: col }); });
      card(790, 340, 260, 46, { rx: 10, stroke: GOOD, text: '~/.bashrc · umask 027', fs: 15, mono: true, s: pop(u, 1.9) });
      note(60, 360, '설정 파일에 적지 않으면 셸을 닫는 순간 사라진다', fade(u, 2.2), { fill: INK, 'font-weight': 700 });
      return; }
    // k6 시스템 기본값과 협업 폴더
    title('기본값은 어디서 오나');
    [['/etc/login.defs · pam_umask', '로그인 세션 기본 (예시: UMASK 022)'], ['~/.bashrc', '내 셸에서 덮어쓰기'], ['systemd: UMask=0027', '서비스 하나에만 적용']].forEach(([a, b], i) => { const y = 90 + i * 74, s = pop(u, 0.2 + i * 0.35);
      card(270, y, 400, 58, { rx: 10, stroke: GRID, s }); mono(90, y - 4, a, { 'font-size': 15, 'font-weight': 700, opacity: s }); tx(90, y + 18, b, { 'font-size': 13.5, fill: MUT, opacity: s }); });
    note(70, 330, 'WSL의 Ubuntu 26.04 login.defs에는 UMASK 줄이 없고 기본 022가 쓰였다', fade(u, 1.4), { 'font-size': 13.5 });
    mono(560, 100, '$ sudo chmod 2775 /srv/team', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
    perm(560, 130, 'drwxrwsr-x', { w: 30, h: 36, fs: 15, style: (i) => (i === 6 ? { stroke: BAD, fill: BADBG, s: pop(u, 1.8) } : { s: pop(u, 1.6) }) });
    note(560, 210, 'umask 002 + setgid 폴더 = 그룹 협업', fade(u, 2.0), { fill: INK, 'font-weight': 700 });
    note(560, 236, 's는 다음 장면에서', fade(u, 2.2));
  }

  // ---------- 5. 특수 비트 ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) {
      mono(480, 90, 'chmod ', { 'text-anchor': 'end', 'font-size': 30, 'font-weight': 800 }); mono(480, 90, '0', { 'font-size': 30, 'font-weight': 800, fill: BAD }); mono(500, 90, '755', { 'font-size': 30, 'font-weight': 800 });
      el('rect', { x: 476, y: 62, width: 26, height: 38, rx: 4, fill: 'none', stroke: BAD, 'stroke-width': 3, opacity: fade(u, 0.3) });
      [['4', 'setuid', '실행하면 파일 주인 권한'], ['2', 'setgid', '그룹 권한 · 폴더면 그룹 물려주기'], ['1', 'sticky', '내 파일만 지울 수 있다']].forEach(([d, n, b], i) => { const x = 200 + i * 280, s = pop(u, 0.7 + i * 0.3);
        grow(489, 104, x, 160, seg(u, 0.5 + i * 0.3, 0.9 + i * 0.3), BAD, { plain: true });
        card(x, 210, 230, 100, { rx: 12, stroke: BAD, s }); mono(x - 80, 206, d, { 'font-size': 30, 'font-weight': 800, fill: BAD, opacity: s });
        tx(x - 50, 200, n, { 'font-size': 17, 'font-weight': 800, opacity: s }); tx(x - 50, 226, b, { 'font-size': 13.5, fill: MUT, opacity: s }); });
      note(480, 320, '9비트 앞에 3비트가 더 있다. 755는 사실 0755', fade(u, 1.9), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700, 'font-size': 16 });
      note(480, 350, '합치면 12비트', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    if (k === 1) {
      R.spans(40, 60, [['-rw', {}], ['s', { fill: BAD }], ['r-xr-x 1 root root 93640 … /usr/bin/passwd', {}]], { 'font-size': 17, 'font-weight': 700 });
      tx(40, 92, 'owner의 x 자리에 s (크기는 WSL 예시)', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 0.5) });
      person(110, 230, 'edgar', { s: pop(u, 0.6) });
      card(420, 230, 240, 90, { rx: 12, stroke: BAD, s: pop(u, 1.0), text: 'passwd 실행 중\n권한 = root (파일 주인)', fs: 15 });
      grow(150, 230, 296, 230, seg(u, 0.8, 1.1), MUT);
      card(780, 230, 200, 70, { rx: 12, stroke: GRID, text: '/etc/shadow', fs: 16, mono: true, s: pop(u, 1.4) });
      lock(780, 300, u < 1.9, u < 1.9 ? MUT : GOOD, pop(u, 1.4));
      dot([[545, 230], [680, 230]], seg(u, 1.7, 2.2), BAD, 7);
      note(480, 380, '일반 사용자가 자기 암호를 바꿀 수 있는 이유가 이 s다', fade(u, 2.3), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700 });
      return; }
    if (k === 2) {
      terminal(40, 40, 520, 230, ['$ chmod 4755 myprog && ls -l myprog', '-rwsr-xr-x … myprog', '$ chmod 4644 myprog && ls -l myprog', '-rwSr--r-- … myprog', '$ find / -perm -4000 -type f 2>/dev/null', '/usr/bin/passwd', '/usr/bin/su  …'], 1 + 6 * E(u, 0.1, 1.8), { lh: 26, fs: 14 });
      card(760, 100, 300, 90, { rx: 12, stroke: BAD, s: pop(u, 0.8), text: '소문자 s = setuid + x\n대문자 S = setuid만 (x 없음)', fs: 15 });
      card(760, 230, 300, 90, { rx: 12, stroke: WARN, s: pop(u, 1.6), text: '새 스크립트에는 쓰지 않는다\n권한 상승 통로, 주기 점검 대상', fs: 15 });
      note(40, 320, 's / S 출력은 WSL 실행, find 결과는 예시', fade(u, 2.2));
      note(40, 350, '요즘은 setuid 대신 sudo로 권한을 준다', fade(u, 2.4), { fill: INK, 'font-weight': 700 });
      return; }
    if (k === 3) {
      mono(60, 60, '$ sudo chown root:devs /srv/team', { 'font-size': 16, 'font-weight': 700 });
      mono(60, 92, '$ sudo chmod 2775 /srv/team', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3) });
      const on = E(u, 0.8, 1.2);
      perm(150, 140, on > 0.5 ? 'drwxrwsr-x' : 'drwxrwxr-x', { style: (i) => (i === 6 && on > 0.5 ? { stroke: BAD, fill: BADBG, sw: 3 } : {}) });
      tx(150 + 6 * 44 + 24 + 20, 222, 'group의 x 자리에 s', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) });
      card(480, 320, 560, 70, { rx: 12, stroke: GOOD, s: pop(u, 1.7), text: '이 폴더 안에서 새로 만든 파일은\n폴더의 그룹(devs)을 물려받는다', fs: 15.5 });
      return; }
    if (k === 4) {
      title('alice가 파일을 만들면 그룹은?');
      zone(60, 70, 380, 260, '~alice/ (보통 폴더)', { stroke: GRID }); zone(520, 70, 380, 260, '/srv/team/ (setgid)', { stroke: BAD });
      person(140, 200, 'alice', { s: pop(u, 0.2) }); person(600, 200, 'alice', { s: pop(u, 0.2) });
      const m = E(u, 0.6, 1.2);
      if (m > 0) { owned(300, 190, 'note.txt', 'alice', 'alice', { w: 160, s: m }); owned(760, 190, 'file.txt', 'alice', 'devs', { w: 160, s: m, gc: BAD }); }
      note(300, 300, '자기 기본 그룹', fade(u, 1.5), { 'text-anchor': 'middle' }); note(760, 300, '폴더 그룹 devs로 통일', fade(u, 1.5), { 'text-anchor': 'middle', fill: BAD, 'font-weight': 700 });
      note(480, 380, '누가 만들든 그룹이 같으니 서로 읽고 쓸 수 있다 (WSL에서 그룹 상속 확인)', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    if (k === 5) {
      mono(60, 60, '$ ls -ld /tmp', { 'font-size': 16, 'font-weight': 700 });
      perm(60, 80, 'drwxrwxrwt', { w: 34, h: 40, fs: 17, style: (i) => (i === 9 ? { stroke: BAD, fill: BADBG, sw: 3, s: pop(u, 0.4) } : {}) });
      tx(560, 106, 'other의 x 자리에 t = sticky', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.6) });
      zone(60, 160, 840, 220, '/tmp (모두 쓸 수 있다)', { stroke: GRID });
      owned(220, 240, 'a.log', 'alice', 'alice', { w: 140, s: pop(u, 0.8) }); owned(460, 240, 'b.log', 'bob', 'bob', { w: 140, s: pop(u, 1.0) });
      person(720, 250, 'bob', { s: pop(u, 1.2) });
      const tr = seg(u, 1.4, 2.0); fly(690, 250, 240, 240, tr, 'rm a.log', { mono: true, fill: BAD });
      if (u > 2.0) { cross(220, 240, 14, pop(u, 2.0)); tx(220, 330, 'Operation not permitted', { 'text-anchor': 'middle', 'font-size': 14, fill: BAD, class: 'mono', opacity: fade(u, 2.1) }); }
      note(560, 350, '자기 파일만 지울 수 있다 (1777)', fade(u, 2.3), { fill: INK, 'font-weight': 700 });
      return; }
    // k6 한 줄 정리
    title('특수 비트는 chmod의 첫 자리');
    [['4755', '-rwsr-xr-x', 'setuid', '/usr/bin/passwd'], ['2755', '-rwxr-sr-x', 'setgid', '/srv/team/ (폴더는 2775)'], ['1777', 'drwxrwxrwt', 'sticky', '/tmp']].forEach(([n, s, nm, w], i) => { const y = 74 + i * 96, sc = pop(u, 0.2 + i * 0.45), pos = [3, 6, 9][i];
      mono(60, y + 30, n, { 'font-size': 26, 'font-weight': 800, fill: BAD, opacity: sc });
      perm(170, y + 6, s, { w: 30, h: 38, fs: 16, style: (j) => (j === pos ? { stroke: BAD, fill: BADBG, s: sc } : { s: sc }) });
      tx(630, y + 22, nm, { 'font-size': 17, 'font-weight': 800, opacity: sc }); mono(630, y + 46, w, { 'font-size': 14, fill: MUT, opacity: sc }); });
  }

  const quiz = [
    { q: '권한이 drw------- 인 디렉터리에서 ls와 cd는 어떻게 되는가?',
      o: ['ls로 이름은 보이지만 cd는 Permission denied가 난다', '둘 다 된다. r과 w가 있으니까', '둘 다 막힌다. 디렉터리는 r이 아무 뜻이 없다'], a: 0,
      why: '디렉터리의 r은 목록, x는 진입이다. WSL에서 chmod 600 project/ 뒤 ls는 file.txt를 보였고 cd는 거부됐다.' },
    { q: 'chmod u+x를 644 파일에 쓰면 결과 권한은 무엇인가?',
      o: ['755', '744', '711'], a: 1,
      why: '심볼 모드는 말한 칸만 바꾼다. 소유자 칸에 x 하나가 켜져 rw- 가 rwx가 되어 744다.' },
    { q: 'chown :dev file.txt는 무엇을 바꾸는가?',
      o: ['소유자와 그룹을 둘 다 dev로', '소유자를 dev로', '그룹만 dev로'], a: 2,
      why: '콜론 앞이 소유자, 뒤가 그룹이다. 앞을 비우면 그룹만 바뀌고 chgrp dev file.txt와 같다.' },
    { q: 'umask가 027일 때 touch로 만든 새 파일의 권한은 무엇인가?',
      o: ['640', '637', '750'], a: 0,
      why: '666에서 umask에 켜진 비트를 끈다. 빼기로 계산한 637이 아니라 640이고, WSL 실행 결과도 640 이었다.' },
    { q: '/tmp의 권한 drwxrwxrwt에서 마지막 t가 막는 일은 무엇인가?',
      o: ['다른 사용자가 /tmp에 파일을 만드는 일', '남이 만든 파일을 내가 지우는 일', '/tmp 안의 파일을 실행하는 일'], a: 1,
      why: 'sticky 비트가 걸린 디렉터리는 누구나 쓸 수 있어도 지우기는 자기 파일만 된다.' },
  ];

  const summary = [
    'ls -l의 첫 10글자는 종류 1자와 소유자·그룹·기타의 rwx 세 묶음이다.',
    'chmod 숫자는 r=4, w=2, x=1을 더한 값이고 심볼 모드는 말한 칸만 바꾼다.',
    '새 파일은 666, 새 디렉터리는 777에서 umask 비트를 꺼서 정해진다. 027이면 640이다.',
    'setuid·setgid·sticky는 chmod 첫 자리 4·2·1이고 passwd의 s, /tmp의 t로 보인다.',
  ];
  const review = [
    { q: '협업 폴더를 만들었는데 팀원이 만든 파일을 서로 고치지 못한다. 먼저 손볼 것은?',
      o: ['폴더에 chmod 777을 준다', '폴더에 setgid(2775)를 걸고 umask를 002로 맞춘다', '모든 파일의 소유자를 root로 바꾼다'], a: 1,
      why: 'setgid 폴더는 새 파일이 폴더 그룹을 물려받게 하고, umask 002는 그룹 쓰기 비트를 남긴다. 777은 원인을 덮을 뿐이다.' },
    { q: 'ssh 접속에서 "Permissions 0644 for id_rsa are too open" 이 떴다. 알맞은 조치는?',
      o: ['chmod 600 ~/.ssh/id_rsa', 'chmod 755 ~/.ssh/id_rsa', 'chown root ~/.ssh/id_rsa'], a: 0,
      why: '개인키에 그룹·기타 권한이 있으면 ssh가 그 키를 쓰지 않는다. 본인만 읽고 쓰는 600으로 바꾼다.' },
    { q: 'chmod -R 755 project/를 했더니 모든 텍스트 파일이 실행 가능해졌다. 원래 의도대로 하려면?',
      o: ['chmod -R 644 project/로 다시 돌린다', 'chmod -R u+rwX,go+rX,go-w project/로 대문자 X를 쓴다', 'umask를 077로 바꾼다'], a: 1,
      why: '대문자 X는 디렉터리에만 x를 붙인다. -R 644는 디렉터리의 x까지 지워 cd를 막는다.' },
  ];

  R.page({ title: '권한 비트와 소유권', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
