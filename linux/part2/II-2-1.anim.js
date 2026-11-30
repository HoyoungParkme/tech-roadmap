/* II-2-1 hard link vs symbolic link — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, pill, grow, fly, dot, zone, terminal, cross, check } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 디렉터리 항목 표: 이름 → inode. rows [{ n, i, hot, gone, op, col, icol }]
  function dirT(x, y, w, title, rows, o) { o = o || {}; const rh = o.rh || 36;
    el('rect', { x, y, width: w, height: 40 + rows.length * rh + 6, rx: 10, fill: PANEL, stroke: o.stroke || GRID, 'stroke-width': 1.6 });
    tx(x + 14, y + 24, title, { 'font-size': 14, 'font-weight': 700, fill: MUT }); tx(x + w - 14, y + 24, 'inode', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    rows.forEach((r, i) => { const yy = y + 40 + i * rh, op = r.op ?? 1; if (op <= 0.01) return;
      if (r.hot) el('rect', { x: x + 6, y: yy + 2, width: w - 12, height: rh - 4, rx: 6, fill: r.hotFill || ACCBG, opacity: op });
      mono(x + 16, yy + rh / 2 + 5, r.n, { 'font-size': 15, 'font-weight': 700, fill: r.gone ? OFF : r.col || INK, opacity: op, 'text-decoration': r.gone ? 'line-through' : null });
      mono(x + w - 16, yy + rh / 2 + 5, String(r.i), { 'font-size': 15, fill: r.gone ? OFF : r.icol || ACC, 'text-anchor': 'end', opacity: op }); });
    return { ry: (i) => y + 40 + i * rh + rh / 2, r: x + w }; }
  // inode 상자: 번호 · 종류 · 링크 수 · 데이터
  function inode(cx, cy, ino, links, data, o) { o = o || {}; const w = o.w || 210, h = o.h || 104, g = R.G(cx, cy, o.s ?? 1, o.op ?? 1), col = o.stroke || ACC;
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: PANEL, stroke: col, 'stroke-width': 2.4, 'stroke-dasharray': o.dash }, g);
    tx(-w / 2 + 12, -h / 2 + 22, 'inode ' + ino, { 'font-size': 15, 'font-weight': 800, fill: col, class: 'mono' }, g);
    if (links != null) tx(w / 2 - 12, -h / 2 + 22, 'links ' + links, { 'font-size': 14, 'font-weight': 700, fill: o.lcol || INK, class: 'mono', 'text-anchor': 'end' }, g);
    if (o.kind) tx(-w / 2 + 12, -h / 2 + 42, o.kind, { 'font-size': 13.5, fill: MUT }, g);
    const top = -h / 2 + (o.kind ? 52 : 34); el('rect', { x: -w / 2 + 10, y: top, width: w - 20, height: h / 2 - top - 10, rx: 6, fill: o.dfill || SOFT }, g);
    String(data).split('\n').forEach((s, i, a) => tx(0, (top + h / 2 - 10) / 2 + (i - (a.length - 1) / 2) * 19 + 5, s, { 'font-size': 14.5, fill: o.dcol || INK, class: 'mono', 'text-anchor': 'middle' }, g));
    return { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 }; }
  const title = (s, y) => tx(480, y || 34, s, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 14, fill: MUT, opacity: op ?? 1 }, a || {}));
  const exNote = (op) => note(40, 404, 'inode 번호는 예시 (WSL에서는 51·52 같은 값이 나왔다)', op, { 'font-size': 13.5 });

  // ---------- 1. hard link ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) {
      const add = E(u, 0.6, 1.1);
      const d = dirT(40, 70, 300, '디렉터리 ~/', [{ n: 'original.txt', i: 12345 }, { n: 'hard.txt', i: 12345, op: add, hot: true }]);
      const b = inode(640, 130, 12345, add > 0.5 ? 2 : 1, 'hello', { kind: '일반 파일' });
      grow(d.r, d.ry(0), b.l, 120, 1, ACC); grow(d.r, d.ry(1), b.l, 140, seg(u, 1.0, 1.5), ACC);
      mono(40, 300, '$ ln original.txt hard.txt', { 'font-size': 18, 'font-weight': 700, opacity: fade(u, 0.2) });
      note(40, 332, '-s 없이 ln = hard link. 이름 줄 하나만 늘고 inode는 그대로', fade(u, 1.6), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      exNote(fade(u, 2.0));
      return; }
    if (k === 1) {
      terminal(40, 40, 880, 130, ['$ ls -li', '12345 -rw-r--r--  2 edgar dev  6 ... original.txt', '12345 -rw-r--r--  2 edgar dev  6 ... hard.txt'], 1 + 2 * E(u, 0.1, 0.8), { lh: 28, fs: 16 });
      tx(40, 200, '첫 칸 12345 = inode 번호, 두 줄이 같다', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.1) });
      tx(40, 228, '권한 다음 칸 2 = 링크 수', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.5) });
      const L = tween(1, 2, u, 1.0);
      mono(620, 290, 'links ' + (u < 1.6 ? '1' : '2'), { 'font-size': 34, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      note(620, 324, '이 파일을 부르는 이름이 2개', fade(u, 1.9), { 'text-anchor': 'middle' });
      note(40, 300, 'ls -li의 첫 칸이 inode 번호', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      exNote(fade(u, 2.2));
      return; }
    if (k === 2) {
      const d = dirT(40, 70, 300, '디렉터리 ~/', [{ n: 'original.txt', i: 12345 }, { n: 'hard.txt', i: 12345 }]);
      const w = E(u, 0.4, 1.0);
      const b = inode(640, 150, 12345, 2, w > 0.5 ? 'hello\nworld' : 'hello', { kind: '일반 파일', h: 140 });
      grow(d.r, d.ry(0), b.l, 130, 1, ACC); grow(d.r, d.ry(1), b.l, 170, 1, ACC);
      fly(200, 30, 640, 170, seg(u, 0.2, 0.8), '>> world', { mono: true });
      mono(40, 260, '$ echo "world" >> original.txt', { 'font-size': 16, 'font-weight': 700 });
      mono(40, 292, '$ cat hard.txt', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      dot([[d.r, d.ry(1)], [b.l, 170], [640, 180]], seg(u, 1.3, 2.0), WARN, 7);
      mono(40, 326, 'hello', { 'font-size': 16, opacity: fade(u, 2.0) }); mono(40, 350, 'world', { 'font-size': 16, fill: ACC, 'font-weight': 700, opacity: fade(u, 2.0) });
      note(480, 400, '데이터가 하나뿐이라 동기화가 아니라 같은 파일이다 (WSL에서 확인)', fade(u, 2.3), { 'text-anchor': 'middle' });
      return; }
    if (k === 3) {
      title('이름은 디렉터리에, 데이터와 링크 수는 inode에');
      zone(30, 60, 340, 220, '디렉터리 항목 (이름표)', { stroke: GRID });
      zone(520, 60, 410, 300, 'inode (파일의 실체)', { stroke: ACC, color: ACC });
      [['"original.txt"', 120], ['"hard.txt"', 200]].forEach(([n, y], i) => { const s = pop(u, 0.2 + i * 0.25); card(200, y, 260, 46, { rx: 8, text: n + ' → 12345', fs: 15, mono: true, s }); grow(330, y, 560, 160, seg(u, 0.6 + i * 0.25, 1.0 + i * 0.25), ACC); });
      [['번호 12345', INK], ['links: 2', WARN], ['권한 · 소유자 · 시각', MUT], ['데이터 블록 → hello world', ACC]].forEach(([s, col], i) => tx(560, 130 + i * 48, s, { 'font-size': 16, 'font-weight': 700, fill: col, opacity: fade(u, 1.0 + i * 0.25) }));
      note(30, 320, '이름 쪽에는 이름과 번호뿐이다', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      exNote(fade(u, 2.3));
      return; }
    if (k === 4) {
      const g = E(u, 0.3, 0.8), f = E(u, 1.9, 2.4);
      const d = dirT(40, 70, 300, '디렉터리 ~/', [{ n: 'original.txt', i: 12345, gone: g > 0.5 }, { n: 'hard.txt', i: 12345, gone: f > 0.5 }]);
      const L = f > 0.5 ? 0 : g > 0.5 ? 1 : 2;
      const b = inode(640, 150, 12345, L, f > 0.5 ? '(블록 해제)' : 'hello\nworld', { kind: '일반 파일', h: 140, lcol: WARN, stroke: f > 0.5 ? OFF : ACC, dcol: f > 0.5 ? OFF : INK });
      grow(d.r, d.ry(0), b.l, 130, 1 - g, ACC); grow(d.r, d.ry(1), b.l, 170, 1 - f, ACC);
      mono(40, 260, '$ rm original.txt', { 'font-size': 16, 'font-weight': 700 });
      mono(40, 290, '$ cat hard.txt   → hello world', { 'font-size': 16, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.0) });
      mono(40, 320, '$ rm hard.txt', { 'font-size': 16, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.7) });
      note(480, 270, 'rm은 이름 하나를 지우고 링크 수를 1 줄인다', fade(u, 0.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(480, 298, '0이 되는 순간 inode와 데이터가 풀린다', fade(u, 2.2), { fill: BAD, 'font-weight': 700, 'font-size': 15 });
      return; }
    // k5 대용량, 제약
    title('100GB 파일도 즉시, 디스크 0');
    const d = dirT(40, 60, 380, '이름', [{ n: 'huge_video.mp4', i: 12345 }, { n: 'backup/huge_video.mp4', i: 12345, op: E(u, 0.3, 0.7), hot: true }], { rh: 34 });
    inode(620, 110, 12345, u > 0.7 ? 2 : 1, '100GB', { w: 180, h: 84 });
    grow(420, d.ry(0), 530, 100, 1, ACC); grow(420, d.ry(1), 530, 120, seg(u, 0.6, 1.0), ACC);
    tx(780, 100, '디스크 사용량', { 'font-size': 14, fill: MUT }); el('rect', { x: 780, y: 110, width: 150, height: 18, rx: 4, fill: SOFT }); el('rect', { x: 780, y: 110, width: 90, height: 18, rx: 4, fill: ACC });
    note(780, 150, '그대로', fade(u, 1.0), { fill: GOOD, 'font-weight': 700 });
    zone(40, 230, 420, 150, '안 되는 것 1: 디렉터리', { stroke: BAD, color: BAD });
    mono(60, 300, 'ln mydir copy_dir', { 'font-size': 16, opacity: fade(u, 1.3) }); cross(300, 296, 10, pop(u, 1.5)); note(60, 340, 'Step 5에서 이유를 본다', fade(u, 1.6));
    zone(500, 230, 430, 150, '안 되는 것 2: 다른 파일시스템', { stroke: BAD, color: BAD });
    card(590, 310, 120, 50, { rx: 8, text: '디스크 A', fs: 15, s: pop(u, 1.7) }); card(840, 310, 120, 50, { rx: 8, text: '디스크 B', fs: 15, s: pop(u, 1.7) });
    grow(650, 310, lerp(650, 740, E(u, 1.9, 2.3)), 310, 1, BAD, { plain: true }); if (u > 2.3) cross(745, 310, 10);
    note(715, 360, 'inode 번호는 그 파일시스템 안에서만 뜻이 있다', fade(u, 2.4), { 'text-anchor': 'middle', 'font-size': 13.5 });
  }

  // ---------- 2. symbolic link ----------
  function s2(t, c) { const { k, u } = c;
    if (k <= 2) {
      const add = k === 0 ? E(u, 0.4, 0.9) : 1;
      const d = dirT(30, 60, 290, '디렉터리 ~/', [{ n: 'app-v1.txt', i: 12345 }, { n: 'app-current', i: 67890, op: add, hot: k === 0, col: INFO, icol: INFO }]);
      const appended = k === 2 && u > 1.6;
      const a = inode(560, 120, 12345, 1, appended ? 'v1\nv1.5' : 'v1', { kind: '일반 파일', h: 116 });
      const b = inode(560, 300, 67890, 1, '"app-v1.txt"', { kind: '심볼릭 링크 · 내용 = 경로', stroke: INFO, s: k === 0 ? pop(u, 0.6) : 1, h: 110 });
      grow(d.r, d.ry(0), a.l, 110, 1, ACC); grow(d.r, d.ry(1), b.l, 290, k === 0 ? seg(u, 0.9, 1.3) : 1, INFO);
      el('path', { d: `M${b.r},300 C${b.r + 120},300 ${b.r + 140},${d.ry(0)} 320,${d.ry(0) - 30}`, fill: 'none', stroke: INFO, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: k === 0 ? fade(u, 1.5) : 1 });
      note(820, 230, '경로로 다시 찾아간다', k === 0 ? fade(u, 1.6) : 1, { fill: INFO, 'font-weight': 700 });
      if (k === 0) { mono(30, 290, '$ ln -s app-v1.txt app-current', { 'font-size': 16, 'font-weight': 700 }); note(30, 320, '대상 먼저, 새 이름은 두 번째', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); note(30, 346, '새 inode가 하나 더 생긴다', fade(u, 2.1)); }
      if (k === 1) { [...'app-v1.txt'].forEach((ch, i) => card(52 + i * 26, 300, 22, 30, { rx: 4, text: ch, fs: 15, mono: true, stroke: INFO, s: pop(u, 0.3 + i * 0.08) }));
        mono(52, 360, 'lrwxrwxrwx 1 … 10 … app-current -> app-v1.txt', { 'font-size': 14, opacity: fade(u, 1.3) });
        note(52, 388, '첫 글자 l, 크기 10 = 경로 글자 수 (WSL에서 10 확인)', fade(u, 1.7), { fill: INK, 'font-weight': 700 }); mono(330, 306, '10글자', { 'font-size': 15, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.2) }); }
      if (k === 2) { dot([[d.r, d.ry(1)], [b.l, 290], [b.r, 300], [b.r + 120, 200], [320, d.ry(0) - 30], [a.l, 110]], seg(u, 0.2, 1.4), WARN, 7);
        mono(30, 300, '$ cat app-current       → v1', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
        mono(30, 330, '$ echo "v1.5" >> app-current', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
        note(30, 360, '쓰기도 원본 app-v1.txt에 들어간다', fade(u, 1.8), { fill: ACC, 'font-weight': 700 }); }
      return; }
    if (k === 3) {
      title('/opt/app: current 화살표만 옮긴다');
      const V = ['app-v1.0', 'app-v1.1', 'app-v2.0'];
      V.forEach((v, i) => card(220 + i * 260, 290, 200, 60, { rx: 10, text: v + '/', fs: 17, mono: true, stroke: i === 2 && u > 1.2 ? GOOD : GRID }));
      card(480, 140, 200, 54, { rx: 27, text: 'current', fs: 18, mono: true, stroke: INFO, fill: INFOBG });
      const m = E(u, 0.6, 1.4), tx0 = lerp(480, 740, m);
      grow(480, 167, tx0, 256, 1, INFO);
      mono(480, 80, '$ ln -sfn app-v2.0 /opt/app/current', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      note(480, 370, '-s 심볼릭 · -f 있던 링크 덮기 · -n 디렉터리 링크 안으로 안 들어가기', fade(u, 1.8), { 'text-anchor': 'middle' });
      note(480, 400, '파일은 하나도 안 움직이니 전환이 한순간이다', fade(u, 2.1), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700 });
      return; }
    if (k === 4) {
      title('/usr/bin의 체인 (예시)');
      [['python', INFO], ['python3', INFO], ['python3.11', GOOD]].forEach(([n, col], i) => { const x = 160 + i * 320, s = pop(u, 0.2 + i * 0.4);
        card(x, 160, 230, 64, { rx: 12, text: '/usr/bin/' + n, fs: 15, mono: true, stroke: col, fill: i === 2 ? GOODBG : null, s });
        tx(x, 214, i < 2 ? 'l (링크)' : '- 진짜 실행 파일', { 'text-anchor': 'middle', 'font-size': 14, fill: col, 'font-weight': 700, opacity: s });
        if (i < 2) grow(x + 116, 160, x + 204, 160, seg(u, 0.5 + i * 0.4, 0.9 + i * 0.4), INFO); });
      dot([[45, 160], [800, 160]], seg(u, 1.4, 2.2), WARN, 7);
      note(480, 290, '마지막 하나만 진짜 바이너리. update-alternatives로 고른다', fade(u, 1.9), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(480, 320, 'WSL Ubuntu 26.04에서는 python3 → python3.14이고 python 링크는 없었다', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    // k5 절대·상대, 디렉터리 링크
    zone(30, 50, 440, 170, '절대 경로', { stroke: GOOD, color: GOOD });
    mono(50, 110, 'ln -s /opt/app/current ~/myapp', { 'font-size': 15, 'font-weight': 700 }); note(50, 142, '링크를 어디로 옮겨도 같은 곳', fade(u, 0.5));
    zone(490, 50, 440, 170, '상대 경로', { stroke: WARN, color: WARN });
    mono(510, 110, 'ln -s ../shared/lib lib', { 'font-size': 15, 'font-weight': 700 }); note(510, 142, '링크가 있는 곳 기준으로 푼다', fade(u, 0.7)); note(510, 168, '폴더를 통째로 옮길 때 편하다', fade(u, 0.9));
    card(200, 310, 200, 54, { rx: 10, text: '~/logs', fs: 17, mono: true, stroke: INFO, fill: INFOBG, s: pop(u, 1.2) });
    card(680, 310, 240, 54, { rx: 10, text: '/var/log/myapp/', fs: 17, mono: true, stroke: INK, s: pop(u, 1.4) });
    grow(300, 310, 560, 310, seg(u, 1.4, 1.9), INFO);
    mono(480, 386, '$ cd ~/logs   → /var/log/myapp 안으로', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
    note(480, 270, '디렉터리에도 걸 수 있다', fade(u, 1.6), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700 });
  }

  // ---------- 3. ln vs ln -s ----------
  function both(u, o) { o = o || {};
    const d = dirT(30, 60, 270, '디렉터리', [{ n: o.orig || 'file.txt', i: 111, gone: o.moved }, ...(o.moved ? [{ n: 'moved.txt', i: 111, hot: true }] : []), { n: o.hn || 'linkA', i: 111 }, { n: o.sn || 'linkB', i: 222, col: INFO, icol: INFO }], { rh: 34 });
    const n = o.moved ? 4 : 3;
    const a = inode(560, 100, 111, 2, o.data || 'data', { w: 190, h: 86 });
    const b = inode(560, 250, 222, 1, '"' + (o.orig || 'file.txt') + '"', { w: 190, h: 86, stroke: INFO });
    grow(300, d.ry(0), a.l, 90, o.moved ? 0 : 1, ACC); if (o.moved) grow(300, d.ry(1), a.l, 95, 1, ACC);
    grow(300, d.ry(n - 2), a.l, 110, 1, ACC); grow(300, d.ry(n - 1), b.l, 250, 1, INFO);
    return { d, a, b }; }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) {
      both(u, {});
      mono(700, 90, '$ ln    file.txt linkA', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.2) }); note(700, 116, '같은 inode 111', fade(u, 0.6), { fill: ACC, 'font-weight': 700 });
      mono(700, 240, '$ ln -s file.txt linkB', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) }); note(700, 266, '새 inode 222 + 경로', fade(u, 1.4), { fill: INFO, 'font-weight': 700 });
      note(30, 380, '모양은 같고 -s 한 글자만 다르다 (inode 번호는 예시)', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      return; }
    if (k === 1) {
      title('inode를 나눠 쓰는가가 모든 차이의 뿌리');
      const T = [['', 'hard (ln)', 'symbolic (ln -s)'], ['내부 구조', '같은 inode', '새 inode + 경로'], ['ls -l 첫 글자', '-', 'l'], ['다른 파일시스템', '안 됨', '된다'], ['디렉터리', '안 됨', '된다']];
      T.forEach((r, i) => { const y = 84 + i * 56, s = i === 0 ? 1 : pop(u, 0.2 + i * 0.35);
        if (i) el('rect', { x: 120, y: y - 30, width: 720, height: 48, rx: 6, fill: i === 1 ? ACCBG : SOFT, opacity: s });
        r.forEach((v, j) => tx(240 + j * 250 - (j === 0 ? 100 : 0), y, v, { 'font-size': i === 0 ? 15 : 16, 'font-weight': i === 0 || j === 0 ? 800 : 600, fill: i === 0 ? MUT : j === 0 ? INK : v === '안 됨' ? BAD : v === '된다' ? GOOD : INK, 'text-anchor': j === 0 ? 'start' : 'middle', opacity: s })); });
      return; }
    if (k === 2) {
      title('원본을 지우거나 옮기면 갈린다');
      zone(40, 60, 420, 280, 'hard', { stroke: ACC, color: ACC }); zone(500, 60, 420, 280, 'symbolic', { stroke: INFO, color: INFO });
      const g = E(u, 0.4, 0.9);
      card(250, 130, 220, 44, { rx: 8, text: 'file.txt', fs: 16, mono: true, stroke: g > 0.5 ? OFF : INK, color: g > 0.5 ? OFF : INK }); if (g > 0.5) cross(370, 130, 9);
      card(250, 210, 220, 44, { rx: 8, text: 'linkA → 111', fs: 16, mono: true, stroke: GOOD });
      note(250, 290, '데이터는 살아 있다', fade(u, 1.2), { 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700, 'font-size': 15 });
      card(710, 130, 220, 44, { rx: 8, text: 'file.txt', fs: 16, mono: true, stroke: g > 0.5 ? OFF : INK, color: g > 0.5 ? OFF : INK }); if (g > 0.5) cross(830, 130, 9);
      card(710, 210, 220, 44, { rx: 8, text: 'linkB → "file.txt"', fs: 16, mono: true, stroke: g > 0.5 ? BAD : INFO });
      note(710, 290, '가리킬 곳이 없어진다', fade(u, 1.4), { 'text-anchor': 'middle', fill: BAD, 'font-weight': 700, 'font-size': 15 });
      note(480, 386, '그래도 실무에서 쓰는 쪽은 거의 다 symbolic이다', fade(u, 2.1), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700, 'font-size': 15 });
      return; }
    if (k === 3) {
      terminal(40, 40, 880, 150, ['$ ln    original.txt hardL.txt', '$ ln -s original.txt softL.txt', '$ ls -li', '111 -rw-r--r-- 2 edgar dev  5 ... hardL.txt', '111 -rw-r--r-- 2 edgar dev  5 ... original.txt', '222 lrwxrwxrwx 1 edgar dev 12 ... softL.txt -> original.txt'], 1 + 5 * E(u, 0.1, 1.2), { lh: 19, fs: 14 });
      [['111', ACC, 'hardL · original 같은 번호', 0], ['2', WARN, 'hard 쪽만 링크 수 2', 1], ['12', INFO, '"original.txt" 12글자', 2]].forEach(([v, col, s, i]) => { const x = 170 + i * 310, sc = pop(u, 1.4 + i * 0.3);
        card(x, 280, 250, 100, { rx: 12, stroke: col, s: sc }); mono(x, 280, v, { 'font-size': 32, 'font-weight': 800, fill: col, 'text-anchor': 'middle', opacity: sc }); tx(x, 312, s, { 'font-size': 14, 'text-anchor': 'middle', opacity: sc }); });
      note(40, 400, '번호는 예시. WSL에서는 54 · 54 · 55, 링크 수와 크기 12는 같았다', fade(u, 2.3), { 'font-size': 13.5 });
      return; }
    if (k === 4) {
      const m = E(u, 0.3, 0.8);
      const { a, b } = both(u, { orig: 'original.txt', hn: 'hardL.txt', sn: 'softL.txt', moved: m > 0.5 });
      mono(700, 70, '$ mv original.txt moved.txt', { 'font-size': 14.5, 'font-weight': 700 });
      dot([[300, 168], [a.l, 110]], seg(u, 1.0, 1.5), GOOD, 7);
      mono(700, 140, '$ cat hardL.txt → data', { 'font-size': 14.5, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4) });
      dot([[300, 202], [b.l, 250], [b.r, 250]], seg(u, 1.5, 2.0), BAD, 7);
      if (u > 2.0) cross(b.r + 20, 250, 10);
      mono(30, 330, 'cat: softL.txt: No such file or directory', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.1) });
      note(30, 360, 'softL은 "original.txt" 라는 이름을 들고 있어 찾지 못한다 (WSL 실행 출력)', fade(u, 2.3));
      return; }
    // k5 관용구
    title('헷갈리면 ln -s. 함께 외울 관용구');
    [['ln -s file linkname', '새 링크 만들기'], ['ln -sf file linkname', '있던 링크를 덮어쓰기'], ['ln -sfn dir linkname', '디렉터리 링크를 덮어쓰기 (안에 만들지 않게)']].forEach(([a, b], i) => { const y = 100 + i * 80, s = pop(u, 0.2 + i * 0.4);
      card(480, y, 760, 62, { rx: 10, stroke: INFO, s }); mono(130, y + 6, a, { 'font-size': 18, 'font-weight': 800, fill: INFO, opacity: s }); tx(470, y + 6, b, { 'font-size': 15, opacity: s }); });
    note(480, 370, 'hard link는 rsync --link-dest 백업이나 cp 대신 즉시 미러링 같은 특수한 경우에', fade(u, 1.8), { 'text-anchor': 'middle' });
  }

  // ---------- 4. broken link ----------
  function s4(t, c) { const { k, u } = c;
    if (k <= 1) {
      const g = k === 1 ? E(u, 0.3, 0.8) : 0;
      const d = dirT(40, 70, 300, '디렉터리 ~/', [{ n: 'app-current', i: 67890, col: g > 0.5 ? BAD : INFO, icol: INFO }, { n: 'app-v1.txt', i: 12345, gone: g > 0.5, op: k === 0 ? 1 : 1 }]);
      inode(640, 110, 67890, 1, '"app-v1.txt"', { kind: '심볼릭 링크', stroke: INFO, h: 100 });
      inode(640, 290, 12345, g > 0.5 ? 0 : 1, g > 0.5 ? '(해제됨)' : 'v1', { stroke: g > 0.5 ? OFF : ACC, dcol: g > 0.5 ? OFF : INK, h: 90, dash: g > 0.5 ? '6 5' : null });
      grow(340, d.ry(0), 535, 110, 1, INFO); grow(340, d.ry(1), 535, 290, 1 - g, ACC);
      el('path', { d: 'M745,110 C840,110 860,200 345,152', fill: 'none', stroke: g > 0.5 ? BAD : INFO, 'stroke-width': 2, 'stroke-dasharray': '6 5' });
      if (k === 0) { mono(40, 230, '$ ls -l app-current', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.5) }); mono(40, 258, 'app-current -> app-v1.txt', { 'font-size': 15, fill: INFO, opacity: fade(u, 0.9) });
        dot([[340, d.ry(0)], [535, 110], [745, 110], [345, 152], [535, 290]], seg(u, 1.0, 2.2), GOOD, 7); note(40, 300, '대상이 살아 있으면 정상', fade(u, 2.2), { fill: GOOD, 'font-weight': 700, 'font-size': 15 }); }
      if (k === 1) { mono(40, 230, '$ rm app-v1.txt', { 'font-size': 15, 'font-weight': 700 });
        mono(40, 258, '$ cat app-current', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
        mono(40, 286, 'cat: app-current: No such file or directory', { 'font-size': 14, fill: BAD, opacity: fade(u, 1.4) });
        if (u > 1.4) cross(345, 152, 10);
        note(40, 330, '링크 파일은 그대로, 가리키는 이름만 사라졌다', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 15 });
        note(40, 356, 'ls에서는 빨간색으로 보인다', fade(u, 2.1)); }
      return; }
    if (k === 2) {
      terminal(40, 40, 600, 250, ['$ readlink app-current', 'app-v1.txt', '$ readlink -f app-current', '/home/edgar/app-v1.txt', '$ readlink -e app-current; echo $?', '1', '$ [ -e app-current ] && echo OK || echo BROKEN', ['BROKEN', 'var(--bad)']], 1 + 7 * E(u, 0.1, 2.0), { lh: 25, fs: 14 });
      [['readlink', '적혀 있는 경로 그대로', INFO], ['-f', '절대경로로 푼다. 대상이 없어도 찍힌다', WARN], ['-e', '대상이 없으면 실패', BAD], ['test -e', '대상 기준으로 본다', BAD]].forEach(([a, b, col], i) => { const y = 70 + i * 66, s = pop(u, 0.5 + i * 0.4);
        mono(670, y, a, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: s }); tx(670, y + 24, b, { 'font-size': 13.5, fill: MUT, opacity: s }); });
      note(40, 330, '스크립트에서는 test -e로 링크가 살아 있는지 본다', fade(u, 2.2), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(40, 356, 'WSL 실행 결과 (경로의 /home/edgar 부분은 환경마다 다름)', fade(u, 2.4));
      return; }
    if (k === 3) {
      const T = [['./app-current', 'l → (없음)', 1], ['./app.sh', '-', 0], ['./tmp/', 'd', 0], ['./tmp/other-broken', 'l → /nonexistent', 1], ['./current', 'l → app-v2.0', 0]];
      const del = E(u, 1.8, 2.3);
      T.forEach(([n, ty, br], i) => { const y = 80 + i * 52, hit = br && E(u, 0.4 + i * 0.2, 0.6 + i * 0.2) > 0.5;
        if (hit) el('rect', { x: 34, y: y - 22, width: 460, height: 36, rx: 6, fill: BADBG, opacity: 1 - del });
        mono(46, y, n, { 'font-size': 16, 'font-weight': 700, fill: br && del > 0.5 ? OFF : INK, 'text-decoration': br && del > 0.5 ? 'line-through' : null });
        mono(320, y, ty, { 'font-size': 14.5, fill: br ? BAD : MUT, opacity: br && del > 0.5 ? 0.3 : 1 }); });
      el('circle', { cx: 26, cy: 76 + E(u, 0.3, 1.4) * 4 * 52, r: 6, fill: ACC, opacity: u < 1.5 ? 1 : 0 });
      terminal(540, 60, 390, 150, ['$ find . -xtype l', './app-current', './tmp/other-broken', '$ find . -xtype l -delete'], 1 + 3 * E(u, 0.5, 1.9), { lh: 26, fs: 14 });
      note(540, 250, '-xtype l = 링크를 따라가 봤더니', fade(u, 1.0), { fill: INK, 'font-weight': 700, 'font-size': 15 }); note(540, 276, '여전히 링크인 것 = 대상이 없는 링크', fade(u, 1.2));
      note(540, 330, '정상 링크(current)는 남는다 (WSL에서 확인)', fade(u, 2.3), { fill: GOOD, 'font-weight': 700 });
      return; }
    if (k === 4) {
      title('상대 경로는 링크가 있는 폴더에서 푼다');
      const m = E(u, 0.9, 1.5);
      const tree = (x, y, items) => items.forEach(([n, ind, col], i) => mono(x + ind * 26, y + i * 32, n, { 'font-size': 16, 'font-weight': 700, fill: col || INK }));
      zone(40, 60, 400, 230, '옮기기 전', { stroke: GOOD, color: GOOD });
      tree(70, 110, [['/', 0], ['opt/', 1, INFO], ['mylib -> ../shared/lib', 2, INFO], ['shared/lib/', 1], ['backup/', 1]]);
      note(70, 270, '/opt/../shared/lib = /shared/lib', 1, { fill: GOOD, 'font-weight': 700, class: 'mono' });
      zone(520, 60, 400, 230, '$ mv /opt /backup/', { stroke: BAD, color: BAD, op: m });
      if (m > 0.3) { tree(550, 110, [['/', 0], ['backup/', 1], ['opt/', 2, INFO], ['mylib -> ../shared/lib', 3, BAD], ['shared/lib/', 1]]);
        note(550, 270, '/backup/opt/../shared/lib은 없다', fade(u, 1.6), { fill: BAD, 'font-weight': 700, class: 'mono' }); }
      dot([[450, 180], [510, 180]], seg(u, 0.6, 1.0), INFO, 7);
      note(480, 340, '빌드 폴더를 rm -rf 해도 그 안을 가리키던 링크가 조용히 깨진다', fade(u, 2.0), { 'text-anchor': 'middle' });
      note(480, 368, '같은 구조를 /tmp 아래에 만들어 WSL에서 확인했다', fade(u, 2.3), { 'text-anchor': 'middle', 'font-size': 13.5 });
      return; }
    // k5 절대 경로 + 바로 검증
    title('절대 경로로 걸고, 만든 직후 확인한다');
    mono(80, 110, '$ ln -s /opt/shared/lib /etc/myapp/lib', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.2) });
    note(80, 140, '/etc/myapp을 옮겨도 가리키는 곳은 그대로', fade(u, 0.6));
    terminal(80, 180, 800, 110, ['$ ln -s src/file.txt link.txt', '$ test -e link.txt && echo "OK" || echo "BROKEN!"', ['OK', 'var(--good)']], 1 + 2 * E(u, 0.9, 1.8), { lh: 26, fs: 15 });
    if (u > 1.8) check(860, 250, 14, pop(u, 1.8));
    note(80, 340, '만든 순간 한 번 검사하면 조용한 실패를 막는다', fade(u, 2.1), { fill: INK, 'font-weight': 700, 'font-size': 15 });
  }

  // ---------- 5. 디렉터리 hard link 금지 ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) {
      terminal(40, 50, 880, 110, ['$ mkdir mydir', '$ ln mydir copy_dir', ['ln: mydir: hard link not allowed for directory', 'var(--bad)']], 1 + 2 * E(u, 0.2, 1.0), { lh: 26, fs: 16 });
      card(480, 260, 500, 90, { rx: 12, stroke: BAD, s: pop(u, 1.3), text: '권한 문제가 아니다\nroot라도 디렉터리 hard link는 만들 수 없다', fs: 16 });
      note(480, 360, 'WSL의 GNU ln 실행 출력', fade(u, 2.0), { 'text-anchor': 'middle' });
      return; }
    if (k === 1) {
      title('허용하면 트리가 고리가 된다');
      const P = { a: [240, 120], b: [240, 260], x: [640, 120], c: [640, 260] };
      [['a', '/a/'], ['b', 'b/ (→ /x/)'], ['x', '/x/'], ['c', 'c/ (→ /a/)']].forEach(([k2, n], i) => card(P[k2][0], P[k2][1], 170, 50, { rx: 10, text: n, fs: 16, mono: true, stroke: i % 2 ? BAD : INK, s: pop(u, 0.2 + i * 0.15) }));
      grow(240, 145, 240, 233, seg(u, 0.5, 0.8), MUT); grow(640, 145, 640, 233, seg(u, 0.6, 0.9), MUT);
      grow(325, 260, 555, 130, seg(u, 0.9, 1.3), BAD); grow(555, 270, 325, 135, seg(u, 1.1, 1.5), BAD);
      if (u > 1.5) dot([[240, 120], [240, 260], [640, 120], [640, 260], [240, 120]], (t * 0.6) % 1, WARN, 8);
      mono(480, 340, '/a/b/c/b/c/b/c/…', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.7) });
      note(480, 374, 'ls -R, find가 끝나지 않고 fsck는 트리를 검증할 수 없다', fade(u, 2.0), { 'text-anchor': 'middle' });
      return; }
    if (k === 2 || k === 3) {
      const sub = k === 3 && u > 1.3;
      const d = dirT(40, 60, 300, 'mydir 안의 항목', [{ n: '.', i: 100, hot: true }, { n: '..', i: 99 }, ...(sub ? [{ n: 'sub/', i: 101, hot: true, hotFill: WARNBG }] : [])]);
      inode(620, 110, 100, sub ? 3 : 2, 'mydir', { kind: '디렉터리', h: 110, lcol: WARN });
      inode(620, 300, 99, null, '부모 디렉터리', { kind: '', stroke: MUT, h: 90 });
      grow(340, d.ry(0), 515, 110, 1, ACC); grow(340, d.ry(1), 515, 300, 1, MUT);
      if (k === 2) { note(40, 230, '. = 자기 자신, .. = 부모', fade(u, 0.8), { fill: INK, 'font-weight': 700, 'font-size': 16 }); note(40, 258, '커널이 만들어 주는 hard link 두 개', fade(u, 1.2));
        note(40, 404, 'inode 번호는 예시', fade(u, 1.8), { 'font-size': 13.5 }); }
      if (k === 3) { tx(40, 260, 'links 2 = 부모 안의 "mydir" 항목 + 자기 안의 .', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.3) });
        mono(40, 300, '$ mkdir mydir/sub', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
        tx(40, 334, 'sub의 .. 도 mydir를 가리켜 links 3', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.6) });
        note(40, 366, 'WSL(/tmp)에서 stat으로 2 → 3 확인. btrfs처럼 다르게 세는 파일시스템도 있다', fade(u, 2.1), { 'font-size': 13.5 }); }
      return; }
    if (k === 4) {
      card(200, 120, 220, 56, { rx: 10, text: '~/nginx-logs', fs: 17, mono: true, stroke: INFO, fill: INFOBG });
      card(680, 120, 260, 56, { rx: 10, text: '/var/log/nginx/', fs: 17, mono: true });
      grow(310, 120, 548, 120, seg(u, 0.2, 0.7), INFO);
      mono(80, 60, '$ ln -s /var/log/nginx ~/nginx-logs', { 'font-size': 15, 'font-weight': 700 });
      terminal(80, 190, 800, 150, ['$ cd ~/nginx-logs', '$ pwd', '/home/edgar/nginx-logs', '$ pwd -P', '/var/log/nginx'], 1 + 4 * E(u, 0.7, 2.0), { lh: 22, fs: 15 });
      note(80, 380, 'pwd는 링크 경로를, pwd -P는 실제 위치를 보여 준다 (WSL에서 같은 동작 확인)', fade(u, 2.2));
      return; }
    // k5 bind mount
    title('디렉터리를 두 곳에서 똑같이: bind mount');
    const T = (x, n) => { card(x, 130, 220, 50, { rx: 10, text: n, fs: 17, mono: true, stroke: GOOD }); ['a.csv', 'b.csv'].forEach((f, i) => mono(x - 60, 190 + i * 28, f, { 'font-size': 15, opacity: fade(u, 0.6) })); };
    T(260, '/data'); if (u > 0.8) T(700, '/mnt/data2');
    mono(480, 290, '$ sudo mount --bind /data /mnt/data2', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.4) });
    note(480, 322, '심볼릭이 아니라 같은 디렉터리가 두 자리에 보인다 (파일 이름은 예시)', fade(u, 1.4), { 'text-anchor': 'middle' });
    [['파일', 'hard · symbolic 둘 다'], ['디렉터리', 'symbolic (또는 bind mount)'], ['다른 파일시스템', 'symbolic만']].forEach(([a, b], i) => { const x = 180 + i * 300; tx(x, 372, a, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.8 + i * 0.2) }); tx(x, 396, b, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.8 + i * 0.2) }); });
  }

  const quiz = [
    { q: 'hard.txt를 hard link로 만든 뒤 original.txt를 rm 하면 어떻게 되는가?',
      o: ['hard.txt도 함께 사라진다', 'hard.txt로 여전히 같은 내용을 읽고 링크 수는 1이 된다', 'hard.txt가 깨진 링크가 된다'], a: 1,
      why: 'rm은 이름 하나를 지우고 링크 수를 줄인다. 링크 수가 0이 되어야 데이터가 풀린다.' },
    { q: 'ls -l에서 app-current -> app-v1.txt의 크기가 10으로 나오는 이유는 무엇인가?',
      o: ['원본 파일 크기를 그대로 보여 주기 때문', '링크 파일에 담긴 경로 "app-v1.txt" 가 10글자이기 때문', '심볼릭 링크는 늘 10바이트를 쓰기 때문'], a: 1,
      why: '심볼릭 링크는 경로 문자열을 내용으로 갖는 별도 파일이다. WSL에서도 크기 10이 나왔다.' },
    { q: 'hardL.txt와 softL.txt를 건 뒤 원본을 mv로 이름을 바꾸면 무엇이 깨지는가?',
      o: ['softL.txt만 깨진다', 'hardL.txt만 깨진다', '둘 다 깨진다'], a: 0,
      why: 'hard는 inode를 직접 가리켜 이름 변경과 상관없다. soft는 옛 이름을 들고 있어 No such file이 난다.' },
    { q: '대상을 잃은 링크만 골라 지우는 명령은 무엇인가?',
      o: ['find . -type l -delete', 'find . -xtype l -delete', 'readlink -f . | xargs rm'], a: 1,
      why: '-type l은 정상 링크까지 고른다. -xtype l은 따라가도 여전히 링크인 것, 곧 대상이 없는 링크만 고른다.' },
    { q: '새로 만든 빈 디렉터리의 링크 수가 2인 이유는 무엇인가?',
      o: ['부모 안의 이름 항목과 자기 안의 . 이 같은 inode를 가리켜서', '. 과 .. 이 둘 다 자기 자신을 가리켜서', '디렉터리는 언제나 링크 수 2로 고정이라서'], a: 0,
      why: '부모에 있는 "mydir" 항목과 mydir/. 이 둘 다 mydir의 inode다. 하위 디렉터리를 만들면 그 .. 때문에 3이 된다.' },
  ];

  const summary = [
    '파일의 실체는 inode이고, 디렉터리에는 이름과 inode 번호만 적혀 있다.',
    'hard link는 같은 inode에 이름을 하나 더 붙여 링크 수를 늘린다.',
    'symbolic link는 경로 문자열을 담은 별도 파일이라 원본이 사라지면 깨진다.',
    '디렉터리 hard link는 트리에 고리를 만들어 금지되고 . 과 .. 만 예외다.',
  ];
  const review = [
    { q: 'current 링크로 배포 버전을 바꿨더니 몇 서버에서 ls가 빨갛게 나온다. 먼저 의심할 것은?',
      o: ['링크의 inode 번호가 바뀌었다', '그 서버에 링크가 가리키는 app-v2.0 경로가 없다', 'current의 링크 수가 0이 되었다'], a: 1,
      why: '심볼릭 링크는 경로만 들고 있다. 대상 경로가 없으면 링크는 남아도 깨진 상태가 되고 test -e로 확인할 수 있다.' },
    { q: '100GB 파일의 백업본을 같은 디스크 안에 디스크를 더 쓰지 않고 남기고 싶다. 알맞은 방법은?',
      o: ['cp -a로 복사한다', 'ln -s로 백업 폴더에 링크를 건다', 'ln으로 백업 폴더에 hard link를 건다'], a: 2,
      why: 'hard link는 같은 inode에 이름만 더해 즉시 끝나고 원본 이름을 지워도 데이터가 남는다. 단 내용을 고치면 둘 다 바뀐다.' },
    { q: '/opt를 /backup/ 아래로 옮겼더니 ../shared/lib를 가리키던 링크가 깨졌다. 다시는 이런 일이 없게 하려면?',
      o: ['링크를 절대 경로로 다시 만든다', 'hard link로 디렉터리를 잇는다', 'ln -sfn 대신 ln -s를 쓴다'], a: 0,
      why: '상대 경로는 링크가 있는 폴더 기준이라 깊이가 바뀌면 다른 곳을 가리킨다. 절대 경로는 링크를 옮겨도 같은 곳이다.' },
  ];

  R.page({ title: '이름 · inode · 링크', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
