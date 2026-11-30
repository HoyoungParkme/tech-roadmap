/* II-1-1 ls / cp / mv / rm / find / grep — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, terminal, cross, check } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 지역 도우미 ----------
  const lines = (v) => (Array.isArray(v) ? v : String(v || '').split(/\\n|\n/));
  // 디렉터리 항목 표: 이름 → inode 번호. rows [{ n, i, hot, gone, op, col }]
  function dirT(x, y, w, title, rows, o) { o = o || {}; const rh = o.rh || 34, h = 36 + rows.length * rh + 6;
    el('rect', { x, y, width: w, height: h, rx: 10, fill: PANEL, stroke: o.stroke || GRID, 'stroke-width': 1.6 });
    tx(x + 14, y + 23, title, { 'font-size': 14, 'font-weight': 700, fill: o.tc || MUT });
    if (o.ino !== false) tx(x + w - 14, y + 23, 'inode', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    rows.forEach((r, i) => { const yy = y + 36 + i * rh, op = r.op ?? 1; if (op <= 0.01) return;
      if (r.hot) el('rect', { x: x + 6, y: yy + 2, width: w - 12, height: rh - 4, rx: 6, fill: r.hotFill || ACCBG, opacity: op });
      mono(x + 16, yy + rh / 2 + 5, r.n, { 'font-size': 15, 'font-weight': 700, fill: r.gone ? OFF : r.col || INK, opacity: op, 'text-decoration': r.gone ? 'line-through' : null });
      if (r.i != null) mono(x + w - 16, yy + rh / 2 + 5, String(r.i), { 'font-size': 15, fill: r.gone ? OFF : r.icol || ACC, 'text-anchor': 'end', opacity: op }); });
    return { ry: (i) => y + 36 + i * rh + rh / 2, h }; }
  // inode 상자: 번호, 링크 수, 데이터 블록
  function inode(cx, cy, ino, links, data, o) { o = o || {}; const w = o.w || 180, h = o.h || 96, s = o.s ?? 1, op = o.op ?? 1;
    const g = R.G(cx, cy, s, op);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: PANEL, stroke: o.stroke || ACC, 'stroke-width': 2.2 }, g);
    tx(-w / 2 + 12, -h / 2 + 22, 'inode ' + ino, { 'font-size': 15, 'font-weight': 800, fill: o.stroke || ACC, class: 'mono' }, g);
    if (links != null) tx(w / 2 - 12, -h / 2 + 22, 'links ' + links, { 'font-size': 14, 'font-weight': 700, fill: o.lcol || INK, class: 'mono', 'text-anchor': 'end' }, g);
    el('rect', { x: -w / 2 + 10, y: -h / 2 + 34, width: w - 20, height: h - 44, rx: 6, fill: SOFT }, g);
    tx(0, -h / 2 + 34 + (h - 44) / 2 + 5, data, { 'font-size': 14, fill: o.dcol || INK, class: 'mono', 'text-anchor': 'middle' }, g);
    return g; }
  function blocks(x, y, n, fill, o) { o = o || {}; for (let i = 0; i < n; i++) { const op = o.op ? o.op(i) : 1; if (op <= 0.01) continue;
    el('rect', { x: x + (i % (o.cols || 6)) * 22, y: y + Math.floor(i / (o.cols || 6)) * 22 + (o.dy ? o.dy(i) : 0), width: 18, height: 18, rx: 3, fill: fill, opacity: op }); } }
  const title = (s, y) => tx(480, y || 34, s, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
  const ex = (x, y, s) => tx(x, y, s || '예시 값', { 'font-size': 13.5, fill: MUT, 'font-style': 'italic' });

  // ---------- 1. ls ----------
  const LA = ['$ ls -la', 'total 32', 'drwxr-xr-x 4 edgar edgar 4096 Mar  5 10:00 .', 'drwxr-xr-x 8 edgar edgar 4096 Mar  4 09:30 ..',
    '-rw-r--r-- 1 edgar edgar 1234 Mar  5 09:45 file1.txt', 'drwxr-xr-x 2 edgar edgar 4096 Mar  5 09:55 src'];
  function s1(t, c) { const { k, u, beat } = c;
    if (k === 0) {
      const ents = ['.', '..', '.hidden', 'README.md', 'file1.txt', 'file2.txt', 'src'];
      zone(560, 40, 360, 330, '디렉터리 안의 항목 (예시)');
      ents.forEach((n, i) => { const y = 92 + i * 38, hid = n.startsWith('.'), s = pop(u, 0.15 + i * 0.1);
        card(660, y, 160, 30, { rx: 6, text: n, fs: 15, mono: true, stroke: hid ? OFF : INK, color: hid ? OFF : INK, s });
        if (hid) tx(758, y + 5, '점(.)으로 시작 → 숨김', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) });
        else dot([[580, y], [500, y], [470, 120]], seg(u, 0.6 + i * 0.12, 1.4 + i * 0.12), ACC, 5); });
      terminal(40, 60, 420, 150, ['$ ls', 'file1.txt  file2.txt  README.md  src'], u < 0.6 ? 1 : 1 + clamp((u - 0.9) / 0.8));
      tx(40, 250, '이름만, 한 줄로', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.8) });
      tx(40, 276, '권한 · 크기 · 숨김 파일은 안 나온다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) });
      return; }
    if (k === 1) {
      terminal(30, 30, 600, 196, LA, k === 1 ? 1 + 5 * E(u, 0.1, 1.4) : 6, { lh: 25 });
      if (u > 1.4) { el('rect', { x: 36, y: 103, width: 500, height: 50, rx: 4, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 1.5) }); }
      card(790, 90, 260, 62, { rx: 10, stroke: INFO, text: '-l = long\n권한 · 소유자 · 크기 · 시간', fs: 14.5, s: pop(u, 1.6) });
      card(790, 180, 260, 62, { rx: 10, stroke: ACC, text: '-a = all\n. 과 .. , 숨김 항목까지', fs: 14.5, s: pop(u, 1.9) });
      grow(658, 180, 545, 128, seg(u, 2.0, 2.5), ACC);
      tx(30, 270, '. = 지금 디렉터리,  .. = 부모 디렉터리', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
      ex(30, 296, '출력 값(크기·시각·이름)은 예시');
      return; }
    if (k === 2) {
      const row = 'drwxr-xr-x 4 edgar edgar 4096 Mar  5 10:00 .', fs = 22, cw = fs * 0.6, x0 = 190, y0 = 130;
      mono(x0, y0, row, { 'font-size': fs, 'font-weight': 700 });
      const segs = [[0, 10, '종류 + 권한', INFO], [11, 12, '링크 수', WARN], [13, 18, '소유자', GOOD], [19, 24, '그룹', GOOD], [25, 29, '크기(바이트)', ACC], [30, 42, '수정 시각', MUT], [43, 44, '이름', INK]];
      segs.forEach(([a, b, name, col], i) => { const xa = x0 + a * cw, xb = x0 + b * cw, mid = (xa + xb) / 2, ut = 0.2 + i * 0.3, low = i % 2 === 1, ly = low ? 262 : 200;
        el('line', { x1: xa, y1: y0 + 10, x2: lerp(xa, xb, E(u, ut, ut + 0.3)), y2: y0 + 10, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' });
        grow(mid, y0 + 14, mid, ly - 22, seg(u, ut + 0.2, ut + 0.45), col, { plain: true, sw: 1.6 });
        pill(mid, ly, name, col, pop(u, ut + 0.3), { fs: 14 }); });
      tx(480, 340, '첫 칸 하나만 읽어도 종류와 권한이 나온다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.3) });
      tx(480, 366, 'd = 디렉터리, 뒤 9글자 = rwx 세 묶음 (II-1-2)', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.4) });
      return; }
    if (k === 3) {
      card(190, 110, 280, 120, { rx: 12, stroke: INFO });
      tx(70, 82, '-h : 사람이 읽는 단위', { 'font-size': 15, 'font-weight': 700 });
      const v = E(u, 0.4, 1.2);
      mono(190, 138, v < 0.5 ? '4096' : '4.0K', { 'font-size': 30, 'font-weight': 800, fill: v < 0.5 ? INK : INFO, 'text-anchor': 'middle' });
      tx(190, 160, '4096 ÷ 1024 = 4.0K', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(520, 82, '-t : 시간순 (최신 먼저)  ·  -r : 뒤집기', { 'font-size': 15, 'font-weight': 700 });
      const rows = [['app.log', '3.0M', 'Mar  5'], ['old.log', '1.2K', 'Mar  4']], sw = E(u, 1.2, 2.0);
      rows.forEach(([n, sz, d], i) => { const y = lerp(116 + i * 44, 116 + (1 - i) * 44, sw);
        card(690, y, 330, 36, { rx: 8, stroke: i === 1 ? WARN : GRID });
        mono(540, y + 5, n, { 'font-size': 15, 'font-weight': 700 }); mono(680, y + 5, sz, { 'font-size': 15 }); mono(760, y + 5, d, { 'font-size': 15, fill: MUT }); });
      tx(690, 200, sw < 0.5 ? '-t: app.log이 위' : '-r을 더하면 오래된 것이 위', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' });
      terminal(40, 236, 880, 140, ['$ ' + beat.cmd].concat(lines(beat.output)), 1 + 2 * E(u, 1.8, 2.5), { lh: 26 });
      return; }
    if (k === 4) {
      zone(40, 40, 420, 230, '~/.bashrc', { stroke: GRID });
      ["alias ls='ls --color=auto'", "alias ll='ls -la --color=auto'", "alias la='ls -A --color=auto'", "alias l='ls -CF --color=auto'"].forEach((s, i) => {
        const p = E(u, 0.2 + i * 0.25, 0.5 + i * 0.25); if (p <= 0) return; mono(60, 92 + i * 40, s.slice(0, Math.round(s.length * p)), { 'font-size': 15, fill: i === 1 ? ACC : INK, 'font-weight': i === 1 ? 700 : 400 }); });
      tx(40, 300, '파일에 적어 두어야 다음 로그인에도 남는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
      pill(700, 70, '$ ll', INK, pop(u, 1.3), { mono: true, fs: 16 });
      fly(700, 70, 700, 140, seg(u, 1.5, 2.1), 'ls -la --color=auto', { mono: true, stay: true });
      if (u > 1.9) { [['drwxr-xr-x ... .', INFO], ['drwxr-xr-x ... ..', INFO], ['-rw-r--r-- ... file1.txt', INK], ['drwxr-xr-x ... src', INFO]].forEach(([s, col], i) =>
        mono(560, 196 + i * 28, s, { 'font-size': 15, fill: col, 'font-weight': col === INFO ? 700 : 400, opacity: fade(u, 2.0 + i * 0.1) }));
        tx(560, 330, '--color=auto : 디렉터리는 색으로 구분', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.4) }); }
      return; }
    // k5: ls -la | grep ^d
    const src = LA.slice(2), passes = (s) => s.startsWith('d');
    tx(40, 44, '$ ls -la', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
    card(480, 210, 120, 140, { rx: 12, stroke: ACC, fill: ACCBG }); tx(480, 205, 'grep ^d', { 'font-size': 16, 'font-weight': 800, fill: ACC, class: 'mono', 'text-anchor': 'middle' });
    tx(480, 228, 'd로 시작하는 줄', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
    src.forEach((s, i) => { const y = 90 + i * 40, short = s.slice(0, 10) + ' … ' + s.split(' ').pop(), ok = passes(s), ut = 0.3 + i * 0.35, m = E(u, ut, ut + 0.6);
      mono(40, y, short, { 'font-size': 15, fill: ok ? INK : MUT, opacity: 1 - m * (ok ? 0.6 : 0.3) });
      if (m > 0 && m < 1) dot([[230, y - 5], [420, 210]], m, ok ? ACC : OFF, 6);
      if (!ok && m >= 1) cross(300, y - 5, 9);
      if (ok && m >= 1) mono(600, 120 + [0, 1, 0, 2][i] * 40, short, { 'font-size': 15, 'font-weight': 700, fill: ACC }); });
    pill(800, 290, '| wc -l → 3', INK, pop(u, 2.0), { mono: true, fs: 15 });
    tx(600, 340, 'eza --tree : 트리로 보는 대체 도구', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.3) });
  }

  // ---------- 2. cp / mv ----------
  function s2(t, c) { const { k, u } = c;
    if (k === 0) {
      const add = E(u, 0.3, 0.9), d = dirT(40, 60, 280, '~/work (디렉터리)', [{ n: 'file1.txt', i: 35 }, { n: 'file2.txt', i: 36, op: add, hot: true }]);
      inode(560, 120, 35, 1, 'hello'); inode(560, 250, 36, 1, add > 0.5 ? (u > 1.8 ? 'hello' : '…') : '', { s: pop(u, 0.5), stroke: GOOD });
      grow(320, d.ry(0), 470, 120, 1, ACC); grow(320, d.ry(1), 470, 250, seg(u, 0.8, 1.2), GOOD);
      dot([[560, 140], [560, 230]], seg(u, 1.1, 1.8), ACC, 7);
      tx(680, 115, '원본 그대로', { 'font-size': 14, fill: MUT });
      tx(680, 246, '새 inode + 데이터 한 벌 더', { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.8) });
      pill(480, 360, 'cp file1.txt file2.txt   마지막 인자 = 목적지', INK, pop(u, 2.0), { mono: true, fs: 14 });
      ex(40, 200, 'inode 번호는 예시');
      return; }
    if (k === 1) {
      terminal(40, 30, 880, 96, ['$ cp src dst', ["cp: -r not specified; omitting directory 'src'", 'var(--bad)']], 1 + E(u, 0.2, 0.7));
      const tree = (x, name, sp, col) => { card(x, 190, 110, 36, { rx: 8, text: name, fs: 15, mono: true, stroke: col, s: sp });
        ['a.txt', 'b.txt'].forEach((f, i) => { grow(x, 208, x - 60 + i * 120, 262, sp >= 1 ? 1 : 0, col, { plain: true }); card(x - 60 + i * 120, 280, 96, 34, { rx: 8, text: f, fs: 14.5, mono: true, stroke: col, s: sp }); }); };
      tree(240, 'src/', 1, INK);
      const sp = E(u, 1.1, 1.8);
      if (u > 1.0) { pill(480, 190, '$ cp -r src dst', ACC, pop(u, 1.0), { mono: true, fs: 14.5 }); dot([[300, 190], [660, 190]], seg(u, 1.1, 1.8), ACC, 7); }
      if (sp > 0) tree(720, 'dst/', sp, ACC);
      tx(480, 370, '디렉터리는 -r을 줘야 안쪽까지 따라 들어가 복사한다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      return; }
    if (k === 2) {
      title('복사본에 무엇이 따라가나 (예시)');
      const col = [['원본 file1.txt', ['644', 'edgar', '09:45'], INK], ['cp로 만든 것', ['644', 'edgar', '지금 시각'], WARN], ['cp -a로 만든 것', ['644', 'edgar', '09:45'], GOOD]];
      col.forEach(([name, v, cc], i) => { const x = 170 + i * 310, s = pop(u, 0.2 + i * 0.4);
        card(x, 180, 260, 190, { rx: 12, stroke: cc, s }); if (s < 0.5) return;
        tx(x, 112, name, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: cc });
        ['권한', '소유자', '수정 시각'].forEach((f, j) => { tx(x - 105, 155 + j * 40, f, { 'font-size': 14, fill: MUT });
          mono(x + 105, 155 + j * 40, v[j], { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'end', fill: (i === 1 && j === 2) ? WARN : INK, opacity: fade(u, 0.4 + i * 0.4 + j * 0.1) }); }); });
      tx(480, 320, '-p는 권한·시간을, -a는 그것에 재귀·링크까지 지킨다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      tx(480, 348, '-u는 목적지보다 새 파일만, -i는 덮어쓰기 전에 묻기, -v는 진행 출력', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) });
      tx(480, 376, '백업이면 cp -a', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 2.4) });
      return; }
    if (k === 3) {
      const r = E(u, 0.4, 1.2), nm = r < 0.5 ? 'old.txt' : 'new.txt';
      const d = dirT(40, 60, 300, '~/work', [{ n: nm, i: 35, hot: r > 0.5 }, { n: 'a.log', i: 41, op: 1 - E(u, 1.5, 2.1) }, { n: 'b.log', i: 42, op: 1 - E(u, 1.6, 2.2) }]);
      inode(520, 100, 35, 1, 'old', { w: 150, h: 80 });
      grow(340, d.ry(0), 445, 100, 1, ACC);
      pill(200, 210, '$ mv old.txt new.txt', INK, pop(u, 0.2), { mono: true, fs: 14 });
      tx(400, 236, '이름 칸만 바뀌고 inode 35 그대로', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.1) });
      const d2y = 250; dirT(620, 180, 300, '/var/log/old/', [{ n: 'a.log', i: 41, op: E(u, 1.9, 2.3) }, { n: 'b.log', i: 42, op: E(u, 2.0, 2.4) }]);
      fly(250, d.ry(1), 700, 236, seg(u, 1.5, 2.1), 'a.log', { mono: true }); fly(250, d.ry(2), 700, 270, seg(u, 1.6, 2.2), 'b.log', { mono: true });
      pill(770, 140, '$ mv *.log /var/log/old/', INK, pop(u, 1.4), { mono: true, fs: 14 });
      tx(40, 390, '이동과 이름 변경이 같은 명령이다 (inode 번호는 WSL 실행값, 환경마다 다름)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.3) });
      return; }
    if (k === 4) {
      zone(30, 50, 430, 330, '같은 파일시스템: mv project-old project-new', { stroke: GOOD });
      zone(500, 50, 430, 330, '다른 파일시스템: 복사 후 삭제', { stroke: WARN });
      const r = E(u, 0.3, 0.6);
      card(245, 120, 240, 40, { rx: 8, text: r < 0.5 ? 'project-old → inode 36' : 'project-new → inode 36', fs: 15, mono: true, stroke: r < 0.5 ? INK : GOOD });
      blocks(110, 170, 18, ACC);
      tx(245, 270, '데이터 블록은 한 칸도 안 움직인다', { 'font-size': 14.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 0.7) });
      mono(245, 330, '≈ ms', { 'font-size': 26, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
      sub(245, 356, '1TB라도 같다', fade(u, 1.0));
      tx(540, 92, '디스크 A', { 'font-size': 14, 'font-weight': 700 }); tx(740, 92, '디스크 B', { 'font-size': 14, 'font-weight': 700 });
      const mv = Math.floor(18 * E(u, 0.4, 2.2));
      blocks(540, 110, 18, ACC, { op: (i) => (i < mv ? 0.15 : 1), cols: 6 });
      blocks(740, 110, 18, ACC, { op: (i) => (i < mv ? 1 : 0.08), cols: 6 });
      if (mv < 18) dot([[680, 140], [740, 140]], (t * 1.7) % 1, ACC, 5);
      tx(715, 270, '새 inode가 생기고 원본은 지워진다', { 'font-size': 14.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.6) });
      mono(715, 330, '용량만큼', { 'font-size': 24, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      sub(715, 356, 'mv가 오래 걸리면 df로 디스크를 확인', fade(u, 2.2));
      return; }
    if (k === 5) {
      const ov = E(u, 1.2, 1.8);
      const d = dirT(40, 60, 280, '~/work', [{ n: 'a.txt', i: 43, op: 1 - ov }, { n: 'b.txt', i: ov > 0.5 ? 43 : 44, hot: ov > 0.5, hotFill: BADBG }]);
      inode(560, 105, 43, 1, 'a의 내용', { w: 170, h: 80 });
      inode(560, 225, 44, ov > 0.5 ? 0 : 1, 'b의 내용', { w: 170, h: 80, stroke: ov > 0.5 ? BAD : ACC, op: 1 - 0.6 * ov });
      grow(320, d.ry(0), 474, 105, 1 - ov, ACC); grow(320, d.ry(1), 474, ov > 0.5 ? 105 : 225, 1, ov > 0.5 ? BAD : ACC);
      pill(180, 210, '$ mv a.txt b.txt', INK, pop(u, 0.2), { mono: true, fs: 14 });
      tx(660, 290, '묻지 않고 b.txt를 덮어쓴다', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.7), 'text-anchor': 'middle' });
      card(480, 340, 560, 46, { rx: 10, stroke: GOOD, s: pop(u, 2.0), text: "mv -i : mv: overwrite 'b.txt'?   ·   mv -n : 덮어쓰지 않음", fs: 14.5, mono: false });
      tx(40, 400, 'mv * /tmp/는 지금 폴더의 항목을 전부 옮긴다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.4) });
      return; }
    // k6 trash-cli
    card(160, 170, 150, 60, { rx: 10, text: 'file.txt', fs: 16, mono: true, s: 1 - 0.3 * E(u, 0.4, 0.9) });
    const tr = E(u, 0.5, 1.3), back = E(u, 1.6, 2.3);
    card(560, 120, 280, 90, { rx: 12, stroke: GOOD, text: '휴지통\n~/.local/share/Trash', fs: 14.5 });
    card(560, 300, 280, 70, { rx: 12, stroke: BAD, dash: '6 5', text: 'rm : 휴지통 없이 사라짐', fs: 14.5, color: BAD });
    fly(230, 160, 450, 120, tr, '$ trash file.txt', { mono: true, stay: back <= 0 });
    if (back > 0) fly(450, 140, 160, 236, back, '$ trash-restore', { mono: true, fill: GOOD, stay: true });
    blocks(470, 330, 6, OFF, { op: () => 1 - fade(u, 1.0), dy: (i) => E(u, 0.8 + i * 0.05, 1.6) * 20 });
    tx(160, 290, '되돌릴 길을 남긴다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 2.4) });
    tx(160, 316, '(trash-cli 설치 필요)', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.4) });
  }

  // ---------- 3. rm ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 0) {
      const g = E(u, 0.3, 0.9);
      const d = dirT(30, 50, 250, '~/work', [{ n: 'file.txt', i: 50, gone: g > 0.5 }]);
      inode(170, 220, 50, g > 0.5 ? 0 : 1, '', { w: 200, h: 90, stroke: g > 0.5 ? OFF : ACC, op: 1 - 0.5 * E(u, 1.0, 1.4) });
      blocks(90, 238, 8, ACC, { cols: 8, op: () => 1 - E(u, 1.0, 1.6), dy: (i) => E(u, 1.0 + i * 0.05, 1.7) * 60 });
      tx(30, 360, '$ rm file.txt : 이름이 지워지고 links 1 → 0', { 'font-size': 14.5, 'font-weight': 700, class: 'mono', opacity: fade(u, 1.0) });
      tx(30, 386, '데이터 블록이 풀려나고 휴지통도 없다', { 'font-size': 14, fill: BAD, opacity: fade(u, 1.3) });
      terminal(360, 40, 570, 96, ['$ rm dir/', ["rm: cannot remove 'dir/': Is a directory", 'var(--bad)']], 1 + E(u, 0.6, 1.0));
      // rm -r: 잎부터 지우고 디렉터리는 마지막에
      const nodes = [['dir/', 645, 190, 2.4], ['a.txt', 520, 280, 1.6], ['sub/', 770, 280, 2.1], ['b.txt', 770, 360, 1.85]];
      nodes.forEach(([n, x, y, tg], i) => { const gone = E(u, tg, tg + 0.3); card(x, y, 104, 34, { rx: 8, text: n, fs: 14.5, mono: true, stroke: gone > 0.5 ? OFF : INK, color: gone > 0.5 ? OFF : INK, op: 1 - 0.7 * gone }); if (gone > 0.5) cross(x + 60, y - 14, 7); });
      [[645, 207, 520, 263], [645, 207, 770, 263], [770, 297, 770, 343]].forEach(([a, b, c2, d2]) => el('line', { x1: a, y1: b, x2: c2, y2: d2, stroke: GRID, 'stroke-width': 2 }));
      pill(860, 190, '$ rm -r dir/', ACC, pop(u, 1.3), { mono: true, fs: 14 });
      return; }
    if (k === 1) {
      zone(30, 40, 440, 330, '$ rm -i file.txt', { stroke: GOOD, color: INK });
      zone(490, 40, 440, 330, '$ rm -f nonexistent.txt', { stroke: BAD, color: INK });
      card(250, 140, 380, 54, { rx: 12, stroke: GOOD, text: "rm: remove regular file 'file.txt'?", fs: 14.5, mono: true, s: pop(u, 0.4) });
      const blink = Math.floor(t * 2) % 2 === 0; if (u > 0.8) el('rect', { x: 240, y: 186, width: 12, height: 22, fill: blink ? INK : 'none' });
      tx(250, 250, '사람이 y를 쳐야 지운다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      tx(250, 278, "alias rm='rm -i'로 늘 묻게", { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', class: 'mono', opacity: fade(u, 1.3) });
      card(710, 140, 300, 54, { rx: 12, stroke: GRID, text: '(아무 출력 없음)  exit 0', fs: 15, mono: true, s: pop(u, 0.8) });
      tx(710, 250, '없는 파일이어도 에러가 안 난다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.4) });
      tx(710, 278, '-rf는 확인도 경고도 건너뛴다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
      tx(480, 400, '운영 서버에는 -i 별칭을 깔아 둔다 (exit 값은 WSL 실행 확인)', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      return; }
    if (k === 2) {
      title('사고는 셸이 명령을 펼치는 순간 난다');
      // (1) 빈 변수
      const e1 = E(u, 0.4, 1.0);
      mono(60, 100, 'rm -rf ', { 'font-size': 20, 'font-weight': 700 });
      mono(60 + 7 * 12, 100, '$UNSET_VAR', { 'font-size': 20, 'font-weight': 700, fill: BAD, opacity: 1 - e1 });
      mono(60 + 7 * 12 + lerp(10, 0, e1) * 12, 100, '/*', { 'font-size': 20, 'font-weight': 700, fill: e1 > 0.5 ? BAD : INK });
      tx(480, 100, e1 > 0.5 ? '→ 변수가 비면 rm -rf /* 가 된다' : '', { 'font-size': 15, 'font-weight': 700, fill: BAD });
      // (2) 공백 하나
      const e2 = E(u, 1.1, 1.6);
      mono(60, 200, 'rm -rf', { 'font-size': 20, 'font-weight': 700 });
      card(lerp(190, 180, e2) + 30, 193, 80, 34, { rx: 8, text: '/home', fs: 17, mono: true, stroke: e2 > 0.5 ? BAD : 'none', fill: e2 > 0.5 ? BADBG : 'none', color: e2 > 0.5 ? BAD : INK });
      card(lerp(285, 310, e2) + 40, 193, 110, 34, { rx: 8, text: '/username', fs: 17, mono: true, stroke: e2 > 0.5 ? WARN : 'none', fill: 'none' });
      tx(480, 200, e2 > 0.5 ? '→ 인자 두 개: /home 전체가 지워진다' : '', { 'font-size': 15, 'font-weight': 700, fill: BAD });
      // (3) 루트
      mono(60, 300, 'sudo rm -rf /', { 'font-size': 20, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.8) });
      tx(480, 300, '→ 시스템 전체', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
      tx(480, 380, '막는 법: 변수는 "따옴표", 스크립트 첫 줄에 set -u', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 2.3) });
      return; }
    if (k === 3) {
      title('rm -rf를 조건문으로 감싼다');
      const run = (y, val, ok, t0) => {
        card(140, y, 200, 44, { rx: 8, text: 'TARGET=' + val, fs: 14.5, mono: true, stroke: INK });
        card(400, y, 150, 44, { rx: 8, text: '[ -n "$TARGET" ]', fs: 14, mono: true, stroke: GRID, s: pop(u, t0) });
        card(600, y, 150, 44, { rx: 8, text: '[ -d "$TARGET" ]', fs: 14, mono: true, stroke: GRID, s: pop(u, t0 + 0.2), op: ok ? 1 : 0.35 });
        card(820, y, 170, 44, { rx: 8, text: 'rm -rf "$TARGET"', fs: 14, mono: true, stroke: ok ? GOOD : GRID, s: pop(u, t0 + 0.4), op: ok ? 1 : 0.35 });
        grow(240, y, 324, y, seg(u, t0, t0 + 0.3), MUT); if (ok) { grow(476, y, 524, y, seg(u, t0 + 0.4, t0 + 0.6), MUT); grow(676, y, 734, y, seg(u, t0 + 0.6, t0 + 0.8), GOOD); }
        dot(ok ? [[240, y], [735, y]] : [[240, y], [325, y]], seg(u, t0 + 0.2, t0 + 1.2), ok ? GOOD : BAD, 7);
        if (!ok) { cross(400, y - 40, 10, pop(u, t0 + 1.1)); tx(400, y + 46, '비어 있으면 여기서 멈춘다', { 'font-size': 14, fill: BAD, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, t0 + 1.2) }); }
        else check(820, y - 40, 11, pop(u, t0 + 1.1)); };
      run(130, '"/var/log/old"', true, 0.2); run(270, '""', false, 1.0);
      tx(480, 390, 'set -u를 켜면 정의 안 된 변수를 쓰는 순간 스크립트가 멈춘다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      return; }
    if (k === 4) {
      title('지운 뒤에는 무슨 일이 생기나');
      tx(60, 80, '디스크 블록', { 'font-size': 15, 'font-weight': 700 });
      for (let i = 0; i < 24; i++) { const x = 60 + (i % 12) * 34, y = 96 + Math.floor(i / 12) * 34, was = i % 3 !== 2, freed = was && E(u, 0.3, 0.8) > 0.5, reused = was && i % 2 === 0 && E(u, 1.3 + i * 0.02, 1.6 + i * 0.02) > 0.5;
        el('rect', { x, y, width: 28, height: 28, rx: 4, fill: reused ? WARN : freed ? SOFT : was ? ACC : SOFT, stroke: freed && !reused ? ACC : 'none', 'stroke-dasharray': '3 3' }); }
      tx(60, 192, '빈 칸으로 표시된 블록에 새 데이터가 덮어써진다', { 'font-size': 14, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.5) });
      card(700, 120, 360, 110, { rx: 12, stroke: GRID, text: 'ext4: extundelete (운이 좋으면)\nbtrfs / zfs: 스냅샷이 있으면 복구\n그 밖에는 사실상 불가', fs: 14.5, s: pop(u, 1.8) });
      card(250, 300, 380, 70, { rx: 12, stroke: GRID, text: 'find big_dir/ -delete\n파일이 아주 많으면 rm -rf보다 빠를 때가 있다', fs: 14.5, s: pop(u, 0.6) });
      card(700, 300, 360, 70, { rx: 12, stroke: GOOD, text: '답은 하나: rm 전에 백업', fs: 16, fw: 800, color: GOOD, s: pop(u, 2.2) });
      return; }
    // k5 실무 룰
    title('실무 순서: 확인 → 옮겨 두기 → 하루 뒤 삭제');
    const st = [['ls old_logs/', '무엇이 지워질지 본다', INK], ['mv old_logs/ ~/later/', '바로 지우지 않는다', WARN], ['하루 뒤 확인', '문제 없으면', MUT], ['rm -rfv 옮긴 폴더', '-v로 지운 것을 남긴다', BAD]];
    el('line', { x1: 110, y1: 140, x2: lerp(110, 850, E(u, 0.2, 2.0)), y2: 140, stroke: GRID, 'stroke-width': 4 });
    st.forEach(([a, b, col], i) => { const x = 110 + i * 247, s = pop(u, 0.3 + i * 0.45);
      el('circle', { cx: x, cy: 140, r: 12 * s, fill: col }); mono(x, 108, String(i + 1), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: s });
      tx(x, 186, a, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', class: 'mono', opacity: fade(u, 0.4 + i * 0.45) });
      tx(x, 210, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.5 + i * 0.45) }); });
    terminal(170, 250, 620, 130, ['$ rm -rfv old_logs/', "removed 'old_logs/2024-01/a.log'", "removed directory 'old_logs/2024-01'", "removed directory 'old_logs/'"], 1 + 3 * E(u, 2.0, 2.6), { lh: 24 });
  }

  // ---------- 4. find ----------
  // 예시 트리: [이름, 들여쓰기, 크기, 수정 경과일, 경로]
  const TREE = [['.', 0, '', '', '.'], ['app.log', 1, '8K', 2, './app.log'], ['notes.md', 1, '3K', 5, './notes.md'], ['data/', 1, '', '', ''], ['dump.sql', 2, '50M', 40, './data/dump.sql'],
    ['logs/', 1, '', '', ''], ['app.log', 2, '12M', 1, './logs/app.log'], ['tmp/', 1, '', '', './tmp'], ['a.tmp', 2, '0', 9, './tmp/a.tmp'], ['b.tmp', 2, '0', 9, './tmp/b.tmp'], ['c.tmp', 2, '0', 9, './tmp/c.tmp'],
    ['var/log/nginx/', 1, '', '', ''], ['access.log', 2, '4M', 10, './var/log/nginx/access.log']];
  const MB = { '8K': 0.008, '3K': 0.003, '50M': 50, '12M': 12, '0': 0, '4M': 4 };
  function ftree(u, test, o) { o = o || {}; const y0 = 70, rh = 25.5, scan = E(u, 0.3, 1.7) * TREE.length;
    tx(40, 52, '예시 트리', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 }); tx(400, 52, '크기', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: o.size ? 1 : 0.6, 'font-weight': o.size ? 700 : 400 });
    tx(500, 52, '수정', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: o.time ? 1 : 0.6, 'font-weight': o.time ? 700 : 400 });
    TREE.forEach(([n, ind, sz, d, p], i) => { const y = y0 + i * rh, dir = n.endsWith('/') || n === '.', gone = o.gone && o.gone(p) ? o.gone(p) : 0;
      const hit = test && !dir && sz !== '' && test(n, MB[sz], d) && scan > i, hitDir = o.dirHit && o.dirHit(p) && scan > i;
      if (hit || hitDir) el('rect', { x: 34, y: y - 17, width: 480, height: rh - 3, rx: 5, fill: ACCBG });
      mono(46 + ind * 22, y, n, { 'font-size': 14.5, 'font-weight': dir ? 700 : 400, fill: gone > 0.5 ? OFF : hit || hitDir ? ACC : dir ? INFO : INK, 'text-decoration': gone > 0.5 ? 'line-through' : null });
      if (sz !== '') { mono(400, y, sz, { 'font-size': 14, 'text-anchor': 'end', fill: o.size ? INK : MUT, opacity: gone > 0.5 ? 0.3 : 1 }); mono(500, y, d + '일 전', { 'font-size': 14, 'text-anchor': 'end', fill: o.time ? INK : MUT, opacity: gone > 0.5 ? 0.3 : 1 }); } });
    if (scan < TREE.length) el('circle', { cx: 28, cy: y0 - 5 + Math.min(scan, TREE.length - 0.01) * rh, r: 6, fill: ACC }); }
  function fout(cmd, out, u, y) { terminal(545, y || 60, 390, 40 + 24 * (out.length + 1) + 6, ['$ ' + cmd].concat(out), 1 + out.length * E(u, 0.6, 1.9), { lh: 24, fs: 13.5 }); }
  function s4(t, c) { const { k, u, beat } = c;
    const out = lines(beat.output);
    if (k === 0) {
      ftree(u, (n) => n.endsWith('.log'));
      fout('find . -name "*.log"', out, u);
      [['경로', '.', INFO], ['조건', '-name "*.log"', ACC], ['액션', '(생략 = 출력)', MUT]].forEach(([a, b, col], i) => { const x = 610 + i * 0, y = 220 + i * 50;
        pill(600, y, a, col, pop(u, 1.6 + i * 0.2), { fs: 14 }); mono(650, y + 5, b, { 'font-size': 14.5, fill: col, opacity: fade(u, 1.7 + i * 0.2) }); });
      tx(545, 382, '패턴은 따옴표로. 아니면 셸이 먼저 펼친다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.3) });
      return; }
    if (k === 1) {
      ftree(u, (n, mb) => mb > 10, { size: true });
      fout('find . -type f -size +10M', out, u);
      [['-type f / d / l', '파일 · 디렉터리 · 링크'], ['+10M', '10MB 초과'], ['-1k', '1KB 미만'], ['0', '정확히 빈 파일']].forEach(([a, b], i) => {
        mono(560, 200 + i * 40, a, { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.4 + i * 0.2) }); tx(720, 200 + i * 40, b, { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5 + i * 0.2) }); });
      return; }
    if (k === 2) {
      ftree(u, (n, mb, d) => d < 7, { time: true });
      fout(beat.cmd, out.map((s) => s.split(' ')[0]), u);
      mono(560, 230, '-mtime -7', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.5) }); tx(680, 230, '7일 안에 수정', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) });
      mono(560, 266, '-mtime +30', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.7) }); tx(680, 266, '30일 넘게 그대로', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.7) });
      mono(560, 302, '-perm 644', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.9) }); tx(680, 302, '권한이 정확히 644', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.9) });
      mono(560, 338, '-user edgar', { 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.1) }); tx(680, 338, '소유자로 고르기', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) });
      tx(545, 390, '디렉터리 줄은 -type f로 뺐다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.3) });
      return; }
    if (k === 3) {
      ftree(u, (n, mb, d) => n.endsWith('.log') && mb > 10 && d < 7, { size: true, time: true });
      const st = [['-name "*.log"', 3], ['-size +10M', 1], ['-mtime -7', 1]];
      st.forEach(([a, n], i) => { const y = 90 + i * 70, s = pop(u, 0.3 + i * 0.4);
        card(690, y, 250, 50, { rx: 10, stroke: ACC, s }); mono(590, y + 5, a, { 'font-size': 15, 'font-weight': 700, opacity: s });
        mono(800, y + 6, String(Math.round(lerp(i ? st[i - 1][1] : 13, n, E(u, 0.5 + i * 0.4, 1.1 + i * 0.4)))), { 'font-size': 18, 'font-weight': 800, fill: ACC, 'text-anchor': 'end', opacity: s });
        if (i < 2) grow(690, y + 26, 690, y + 44, seg(u, 0.6 + i * 0.4, 0.8 + i * 0.4), MUT); });
      tx(690, 320, '나열한 조건은 모두 AND', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      mono(690, 350, out[0], { 'font-size': 14.5, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      tx(690, 380, '"또는" 은 -o로 따로 쓴다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      return; }
    if (k === 4) {
      ftree(u, (n) => n.endsWith('.tmp'), { gone: (p) => (p.endsWith('.tmp') ? E(u, 1.8, 2.1) : 0) });
      zone(545, 50, 390, 150, '-exec rm {} \\;  파일마다 프로세스', { stroke: WARN, color: INK });
      ['rm ./tmp/a.tmp', 'rm ./tmp/b.tmp', 'rm ./tmp/c.tmp'].forEach((s, i) => pill(740, 96 + i * 34, s, WARN, pop(u, 0.5 + i * 0.25), { mono: true, fs: 13.5 }));
      zone(545, 215, 390, 120, '-delete  프로세스 없이 find가 직접', { stroke: GOOD, color: INK });
      mono(740, 275, '(출력 없음)', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(740, 302, 'tmp/*.tmp 3개가 사라진다', { 'font-size': 14, fill: GOOD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      tx(545, 372, '먼저 액션 없이 돌려 목록부터 확인한다', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.3) });
      return; }
    // k5 실전
    ftree(u, (n, mb, d) => n.endsWith('.log') && d < 7, { gone: (p) => (p.endsWith('.tmp') ? 1 : 0), dirHit: (p) => p === './tmp' && u > 1.9 });
    fout(beat.cmd, out, u);
    [['-size +100M', '디스크 정리'], ['-mtime -1', '어제 바뀐 파일'], ['-type d -empty', '빈 디렉터리 → ./tmp'], ['-perm -o+w', '아무나 쓰는 파일 점검']].forEach(([a, b], i) => { const x = 640 + (i % 2) * 190, y = 220 + Math.floor(i / 2) * 82, s = pop(u, 1.2 + i * 0.25);
      card(x, y, 180, 66, { rx: 10, stroke: i === 2 ? ACC : GRID, s }); mono(x, y - 6, a, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: s, fill: i === 2 ? ACC : INK }); tx(x, y + 18, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: s }); });
  }

  // ---------- 5. grep / rg ----------
  const LOG = ['INFO server start', 'DEBUG pool size=10', 'error: connection refused', 'INFO retry 1', 'WARN slow query 1200ms', 'ERROR timeout', 'DEBUG retry ok', 'INFO done'];
  function logView(u, hit, o) { o = o || {}; const x = 40, y = 56, rh = 34;
    zone(x - 10, y - 30, 470, LOG.length * rh + 44, 'app.log (예시)', { stroke: GRID });
    const scan = E(u, 0.3, 1.5) * LOG.length;
    if (o.ctx) { const [a, b] = o.ctx, op = fade(u, 1.6); el('rect', { x: x - 4, y: y + a * rh - 4, width: 456, height: (b - a + 1) * rh, rx: 6, fill: 'none', stroke: WARN, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', opacity: op }); }
    LOG.forEach((s, i) => { const yy = y + i * rh, h = hit(s, i) && scan > i, dim = o.dim && o.dim(s, i);
      if (h) el('rect', { x: x - 2, y: yy, width: 452, height: rh - 6, rx: 5, fill: ACCBG });
      mono(x + 6, yy + 19, String(i + 1), { 'font-size': 14, fill: MUT }); mono(x + 34, yy + 19, s, { 'font-size': 15, fill: h ? ACC : dim ? OFF : INK, 'font-weight': h ? 700 : 400 }); });
    if (scan < LOG.length) el('rect', { x: x - 2, y: y + scan * rh - 2, width: 452, height: 3, fill: ACC }); }
  function s5(t, c) { const { k, u, beat } = c;
    if (k === 0) {
      logView(u, (s) => s.includes('error'));
      terminal(540, 56, 390, 110, ['$ grep "error" app.log', 'error: connection refused'], 1 + E(u, 1.4, 1.8));
      tx(540, 210, '6번 줄 ERROR는 안 걸린다', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.8) });
      tx(540, 236, '대소문자를 그대로 비교하기 때문', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.9) });
      pill(700, 300, '$ grep "error" *.log   여러 파일', INK, pop(u, 2.2), { mono: true, fs: 13.5 });
      return; }
    if (k === 1) {
      logView(u, (s) => /error/i.test(s));
      terminal(540, 56, 390, 120, ['$ grep -in "error" app.log'].concat(lines(beat.output)), 1 + 2 * E(u, 1.4, 2.0));
      [['-v DEBUG', '6줄 (DEBUG 2줄 빼고)'], ['-c error', '1'], ['-l error *.log', 'app.log (파일 이름만)']].forEach(([a, b], i) => {
        mono(550, 230 + i * 44, a, { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.8 + i * 0.2) }); mono(720, 230 + i * 44, b, { 'font-size': 14.5, opacity: fade(u, 1.9 + i * 0.2) }); });
      tx(550, 380, '값은 이 예시 파일로 WSL에서 돌린 결과', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.3) });
      return; }
    if (k === 6) {
      title('grep -r 대신 rg를 쓰면 달라지는 것');
      [['재귀가 기본', '-r을 안 붙여도 하위 폴더까지'], ['.gitignore 인식', 'node_modules를 안 뒤진다'], ['컬러 + 파일별 묶음', '결과가 읽기 쉽다'], ['병렬 검색', '큰 저장소에서 더 빠르다'], ['--type 언어 필터', '-t py처럼 언어로 좁힌다']].forEach(([a, b], i) => {
        const y = 80 + i * 52, s = pop(u, 0.2 + i * 0.25); check(80, y, 10, s);
        tx(104, y + 6, a, { 'font-size': 16, 'font-weight': 700, opacity: s }); tx(330, y + 6, b, { 'font-size': 14, fill: MUT, opacity: s }); });
      terminal(560, 70, 370, 150, ['$ rg "TODO|FIXME" --type=py -n', '$ rg -i "password" --type=conf'], 1 + E(u, 1.4, 2.0), { lh: 28, fs: 13.5 });
      tx(560, 260, '| 로 여러 패턴을 한 번에', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(560, 286, '설정 파일에 남은 비밀번호 흔적 점검', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
      tx(480, 380, 'rg는 따로 설치한다 (sudo apt install ripgrep)', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.4) });
      return; }
    if (k === 2 || k === 5) {
      const files = [['src/main.py', '42: # TODO: refactor', 'py'], ['src/utils.py', '88: # TODO: handle edge case', 'py'], ['docs/notes.md', '3: TODO 정리', 'md'], ['node_modules/lib/x.js', '7: // TODO', 'js']];
      const skipNm = k !== 2 || true, onlyPy = k >= 5;
      files.forEach(([f, l, ext], i) => { const y = 70 + i * 62, nm = f.startsWith('node_modules'), skip = nm || (onlyPy && ext !== 'py'), ut = 0.3 + i * 0.3;
        card(170, y, 260, 44, { rx: 8, text: f, fs: 14.5, mono: true, stroke: skip ? OFF : INK, color: skip ? OFF : INK, s: pop(u, ut) });
        if (skip) { cross(318, y, 8, pop(u, ut + 0.3)); tx(334, y + 5, nm ? (k === 2 ? '--exclude-dir' : '.gitignore') : '-t py 아님', { 'font-size': 13.5, fill: MUT, opacity: fade(u, ut + 0.3) }); }
        else { dot([[300, y], [520, 70 + (i) * 40]], seg(u, ut + 0.3, ut + 0.8), ACC, 6); mono(540, 75 + i * 40, (k === 2 ? './' : '') + f + ':' + l, { 'font-size': 14, fill: ACC, opacity: fade(u, ut + 0.8) }); } });
      if (k === 2) { pill(700, 300, '$ grep -rn "TODO" .', INK, pop(u, 0.1), { mono: true, fs: 14 }); tx(540, 350, '-r 하위 폴더 전부 · --include="*.py" 로 좁히기', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }
      if (k === 5) { card(170, 330, 220, 56, { rx: 8, text: '.gitignore\nnode_modules/', fs: 14, mono: true, stroke: WARN, s: pop(u, 0.2) });
        pill(700, 300, '$ rg -t py "TODO"', ACC, pop(u, 0.1), { mono: true, fs: 14 }); tx(540, 350, '재귀가 기본, .gitignore를 알아서 건너뛴다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) }); }
      ex(540, 392, '파일·줄 번호는 예시');
      return; }
    if (k === 3) {
      logView(u, (s) => /error|warn/.test(s), { ctx: [0, 4] });
      terminal(540, 56, 390, 210, ['$ grep -E "error|warn" -C 2 app.log', LOG[0], LOG[1], 'error: connection refused', LOG[3], LOG[4]], 1 + 5 * E(u, 1.5, 2.3), { lh: 25, fs: 13.5 });
      tx(540, 300, '-C 2 : 걸린 줄의 앞뒤 2줄까지', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.7) });
      tx(540, 326, 'WARN은 대문자라 warn에 안 걸린다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) });
      tx(540, 352, '-A 뒤만, -B 앞만, -i를 더하면 둘 다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
      return; }
    // k4: ps aux | grep nginx
    const ps = [['root', '1234', 'nginx: master process', 1], ['postgres', '880', 'postgres: writer', 0], ['www-data', '1250', 'nginx: worker process', 1], ['edgar', '2001', 'grep nginx', 2], ['root', '512', 'sshd: listener', 0]];
    tx(40, 44, '$ ps aux (예시)', { 'font-size': 15, 'font-weight': 700, class: 'mono' });
    card(560, 200, 120, 120, { rx: 12, stroke: ACC, fill: ACCBG, text: 'grep\nnginx', fs: 16, mono: true, color: ACC });
    ps.forEach(([us, pid, cmd, ok], i) => { const y = 90 + i * 52, ut = 0.3 + i * 0.3, m = E(u, ut, ut + 0.6), sline = us.padEnd(9) + pid.padEnd(6) + cmd;
      mono(40, y, sline, { 'font-size': 14.5, fill: ok ? INK : MUT, opacity: 1 - 0.5 * m });
      if (m > 0 && m < 1) dot([[430, y - 5], [500, 200]], m, ok ? ACC : OFF, 6);
      if (ok && m >= 1) { const yy = 120 + (ok === 2 ? 2 : i === 0 ? 0 : 1) * 40; mono(640, yy, sline, { 'font-size': 14.5, fill: ok === 2 ? WARN : ACC, 'font-weight': 700 }); } });
    tx(640, 280, 'grep 자기 자신의 줄도 걸린다', { 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.0) });
    tx(640, 306, '| wc -l을 붙이면 개수만', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
    tx(640, 332, 'docker logs api | grep -i error도 같은 꼴', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.4) });
  }

  const quiz = [
    { q: 'ls -la 출력에서 맨 위 두 줄의 . 과 .. 은 무엇인가?',
      o: ['숨김 파일 두 개의 이름', '지금 디렉터리와 그 부모 디렉터리', '링크 수와 크기 표시'], a: 1,
      why: '-a는 점으로 시작하는 항목까지 보여 준다. . 은 지금 디렉터리, .. 은 부모 디렉터리다.' },
    { q: '같은 파일시스템 안에서 mv old.txt new.txt를 하면 무엇이 바뀌는가?',
      o: ['디렉터리 항목의 이름만 바뀌고 inode 번호는 그대로다', '데이터를 새 블록에 복사하고 원본을 지운다', '새 inode가 생기고 링크 수가 2가 된다'], a: 0,
      why: 'WSL에서 mv 전후 ls -i가 둘 다 35였다. 데이터를 옮기지 않으니 1TB 파일도 즉시 끝난다.' },
    { q: 'TARGET 변수가 비어 있을 때 rm -rf $TARGET/* 는 어떻게 되는가?',
      o: ['빈 경로라 아무것도 지우지 않는다', 'rm -rf /* 로 펼쳐져 루트 아래를 지운다', '셸이 자동으로 실행을 막는다'], a: 1,
      why: '셸은 변수를 먼저 펼친다. 빈 문자열이 되면 /* 만 남는다. [ -n "$TARGET" ] 검사나 set -u로 막는다.' },
    { q: 'find . -name "*.log" -size +10M -mtime -7은 어떤 파일을 고르는가?',
      o: ['세 조건 중 하나라도 맞는 파일', '세 조건을 모두 만족하는 파일', '.log 파일 중 크기가 가장 큰 것 하나'], a: 1,
      why: '조건을 나열하면 AND다. 예시 트리에서는 3개였던 .log가 크기 조건에서 1개로 줄었다.' },
    { q: 'grep "error" app.log가 6번 줄의 "ERROR timeout" 을 놓친 이유는 무엇인가?',
      o: ['grep은 첫 번째 매칭만 찾기 때문', '대소문자를 구분해 비교하기 때문', '줄 맨 앞에 있는 단어는 건너뛰기 때문'], a: 1,
      why: 'grep은 기본적으로 대소문자를 구분한다. -i를 주면 3번과 6번 줄이 함께 나온다.' },
  ];

  const summary = [
    'ls는 이름만 보여 주고, ls -la는 숨김 항목과 권한·크기·시각까지 펼친다.',
    'cp는 새 inode에 데이터를 한 벌 더 만들고, mv는 같은 파일시스템이면 이름만 바꾼다.',
    'rm에는 휴지통이 없다. 변수와 공백이 섞인 rm -rf는 조건문으로 감싼다.',
    'find는 경로·조건·액션으로 파일을 찾고, grep과 rg는 파일 안의 줄을 찾는다.',
  ];
  const review = [
    { q: '1TB 디렉터리를 mv 했더니 몇 분째 끝나지 않는다. 먼저 의심할 것은?',
      o: ['mv에 -v를 안 붙여서 느리다', '원본과 목적지가 다른 파일시스템이라 실제 복사가 일어나고 있다', 'inode 번호가 바뀌는 데 시간이 걸린다'], a: 1,
      why: '같은 파일시스템이면 이름만 바뀌어 즉시 끝난다. 오래 걸리면 df로 두 경로의 디스크가 다른지 본다.' },
    { q: '7일 넘은 임시 파일을 지우는 find를 처음 돌릴 때 안전한 순서는?',
      o: ['-delete를 붙여 바로 돌리고 결과를 본다', '액션 없이 돌려 목록을 확인한 뒤 -delete를 붙인다', 'rm -rf로 폴더째 지운 뒤 다시 만든다'], a: 1,
      why: '-delete는 되돌릴 수 없다. 같은 조건으로 먼저 목록을 보면 엉뚱한 파일이 섞였는지 알 수 있다.' },
    { q: 'ps aux | grep nginx 결과에 nginx가 꺼져 있는데도 한 줄이 나왔다. 그 줄은 무엇일 가능성이 큰가?',
      o: ['grep nginx 명령 자기 자신의 프로세스', '좀비가 된 nginx 마스터 프로세스', 'ps가 잘못 읽은 빈 줄'], a: 0,
      why: 'grep도 실행 중인 프로세스라 ps 목록에 "grep nginx" 로 찍히고, 그 줄에 nginx가 들어 있어 걸린다.' },
  ];

  R.page({ title: '파일 명령이 디렉터리와 inode에 하는 일', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
