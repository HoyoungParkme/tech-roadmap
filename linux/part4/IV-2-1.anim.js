/* IV-2-1 파이프 + 리다이렉트 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 프로세스 상자에 구멍 셋(0 stdin · 1 stdout · 2 stderr). 리다이렉트 = 구멍에 꽂힌 선을 다른 곳으로 옮겨 꽂기.
 * 화면·파일에 남는 글은 WSL Ubuntu(bash 5)에서 ls d /nope 등으로 실제로 확인한 결과다(2>&1 순서, |&, noclobber, dash 의 &>). */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, pill, banner, grow, fly, dot, zone, cross, check, lock, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG, HL } = C;
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {}));
  const OUT = ACC, ERR = BAD;     // stdout 선 · stderr 선 색

  // ---------- 공용: 프로세스와 fd 세 개 ----------
  const P = { f0: [172, 180], f1: [352, 152], f2: [352, 210] };
  const T = { scr: [598, 90], file: [606, 300], nul: [466, 372], file2: [606, 360] };
  function bz(a, b, t) { const c1 = [a[0] + 110, a[1]], c2 = [b[0] - 110, b[1]], m = 1 - t;
    return [m * m * m * a[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * b[0], m * m * m * a[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * b[1]]; }
  function wire(a, b, col, g, o) { o = o || {}; if (g <= 0) return;
    el('path', { d: `M${a[0]},${a[1]} C${a[0] + 110},${a[1]} ${b[0] - 110},${b[1]} ${b[0]},${b[1]}`, pathLength: 1, 'stroke-dasharray': `${clamp(g)} 1`, fill: 'none', stroke: col, 'stroke-width': o.sw || 3.2, opacity: o.op ?? 1 }); }
  function flow(a, b, t, col, on, n) { if (!on) return; n = n || 4; for (let i = 0; i < n; i++) { const [x, y] = bz(a, b, (t * 0.6 + i / n) % 1); el('circle', { cx: x, cy: y, r: 5, fill: col }); } }
  function proc(name, o) { o = o || {}; card(262, 180, 176, 120, { rx: 12, stroke: INK, sw: 2.5, s: o.s });
    mono(262, 146, name, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
    [['f0', '0 stdin', INK, 'start', 186, 185], ['f1', '1 stdout', OUT, 'end', 338, 157], ['f2', '2 stderr', ERR, 'end', 338, 215]].forEach(([k, s, col, an, x, y]) => {
      el('circle', { cx: P[k][0], cy: P[k][1], r: 7, fill: PANEL, stroke: col, 'stroke-width': 3 }); mono(x, y, s, { 'font-size': 13.5, 'font-weight': 700, fill: col, 'text-anchor': an }); }); }
  function keyboard(o) { o = o || {}; el('rect', { x: 40, y: 164, width: 76, height: 34, rx: 6, fill: PANEL, stroke: INK, 'stroke-width': 2, opacity: o.op ?? 1 });
    for (let i = 0; i < 4; i++) el('rect', { x: 48 + i * 17, y: 172, width: 11, height: 8, rx: 2, fill: OFF, opacity: o.op ?? 1 });
    el('rect', { x: 56, y: 185, width: 44, height: 7, rx: 2, fill: OFF, opacity: o.op ?? 1 }); tx(78, 220, '키보드', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: o.op ?? 1 });
    wire([116, 180], P.f0, INK, 1, { sw: 2.4, op: o.op ?? 1 }); }
  const screen = (lines, shown) => terminal(600, 24, 340, 150, lines, shown, { title: '터미널 화면', fs: 13.5, lh: 21 });
  function doc(x, y, w, h, name, lines, o) { o = o || {}; const col = o.stroke || INK, op = o.op ?? 1;
    el('path', { d: `M${x},${y} h${w - 22} l22,22 v${h - 22} h${-w} Z`, fill: o.fill || PANEL, stroke: col, 'stroke-width': 2.2, opacity: op });
    mono(x, y - 8, name, { 'font-size': 14.5, 'font-weight': 800, fill: col, opacity: op });
    (lines || []).forEach((ln, i) => { const [s, c, lop] = Array.isArray(ln) ? ln : [ln]; mono(x + 12, y + 28 + i * 22, s, { 'font-size': 13.5, fill: c || INK, opacity: op * (lop ?? 1) }); });
    if (o.shield) { const g = R.G(x + w - 6, y + h - 10, o.shield.s ?? 1, o.shield.op ?? 1); el('path', { d: 'M0,-22 L18,-14 V2 Q18,16 0,24 Q-18,16 -18,2 V-14 Z', fill: WARNBG, stroke: WARN, 'stroke-width': 2.5, 'stroke-dasharray': o.shield.dash }, g); } }
  function hole(o) { o = o || {}; el('ellipse', { cx: 520, cy: 372, rx: 54, ry: 18, fill: INK, opacity: o.op ?? 1 }); mono(590, 378, '/dev/null', { 'font-size': 14, 'font-weight': 700, opacity: o.op ?? 1 }); }
  const cmd = (s, op) => mono(30, 50, '$ ' + s, { 'font-size': 17, 'font-weight': 800, opacity: op ?? 1 });
  const E1 = "ls: cannot access '/not-exist':", E2 = '  No such file or directory';
  const ETC = ['adduser.conf', 'alternatives', 'apt', 'bash.bashrc'];

  // ---------- 1. > 파일 ----------
  function s1(t, c) { const { k, u } = c;
    if (k <= 1) { const sw = E(u, 0.5, 1.1); cmd(k ? 'ls /etc /not-exist > files.txt' : 'ls /etc > files.txt', fade(u, 0.1)); keyboard(); proc('ls');
      wire(P.f1, T.scr, OUT, 1 - sw, { op: 1 - sw }); wire(P.f1, T.file, OUT, sw); wire(P.f2, T.scr, ERR, 1, { sw: 2.4 });
      flow(P.f1, T.file, t, OUT, u > 1.1);
      if (k === 1) flow(P.f2, T.scr, t, ERR, u > 1.1 && u < 2.0, 3);
      screen(k ? ['$ ls /etc /not-exist > files.txt', [E1, BAD], [E2, BAD]] : ['$ ls /etc > files.txt', '$'], k ? 1 + 2 * E(u, 1.4, 1.9) : 1 + E(u, 2.0, 2.2));
      doc(610, 230, 230, 140, 'files.txt', ETC.map((s, i) => [s, INK, fade(u, 1.2 + i * 0.2)]).concat([['…', MUT, fade(u, 2.0)]]).slice(0, 5));
      if (k === 0) { pill(110, 300, '>  =  1>', OUT, pop(u, 1.4), { mono: true, fs: 16 }); note(30, 350, '번호가 없으면 fd 1(stdout)만 옮긴다', fade(u, 1.8)); }
      else { note(30, 300, '에러는 fd 2라서 화면에 남는다', fade(u, 1.8), { fill: ERR }); note(30, 330, '파일에는 /etc 결과만', fade(u, 2.1), { fill: OUT }); }
      return; }
    if (k === 2 || k === 3) { const force = k === 3; cmd(force ? 'ls >| files.txt' : 'set -o noclobber; ls > files.txt', fade(u, 0.1)); keyboard(); proc('ls');
      const g = E(u, 0.4, 1.0); wire(P.f2, T.scr, ERR, 1, { sw: 2.4 });
      if (!force) { wire(P.f1, [lerp(P.f1[0], 560, g), lerp(P.f1[1], 290, g)], OUT, g > 0 ? 1 : 0); if (u > 1.0) cross(575, 300, 11, pop(u, 1.0)); flow(P.f2, T.scr, t, ERR, u > 1.2 && u < 2.0, 3); }
      else { wire(P.f1, T.file, OUT, g); flow(P.f1, T.file, t, OUT, u > 1.0 && u < 2.2); }
      screen(force ? ['$ ls >| files.txt', '$'] : ['$ set -o noclobber', '$ ls > files.txt', ['bash: files.txt: cannot overwrite', BAD], ['  existing file', BAD]], force ? 1 + E(u, 2.1, 2.3) : 2 + 2 * E(u, 1.3, 1.8));
      const nw = force ? E(u, 1.2, 1.8) : 0;
      doc(610, 230, 230, 140, 'files.txt', (force && nw > 0.5 ? ['README', 'dir1', 'notes.md'] : ETC).map((s) => [s, force && nw > 0.5 ? OUT : INK, force ? Math.abs(nw * 2 - 1) : 1]),
        { shield: { s: pop(u, force ? 0 : 0.3), dash: force ? '4 4' : null, op: force ? 0.6 : 1 } });
      if (!force) { note(30, 300, 'noclobber는 > 로 덮어쓰기를 거부한다', fade(u, 1.6), { fill: WARN }); sub(30, 330, '거부 메시지도 stderr로 화면에 나온다', fade(u, 2.0), { 'font-size': 14.5, 'text-anchor': 'start' }); }
      else { note(30, 300, '>| 는 noclobber를 뚫는다', fade(u, 1.4), { fill: OUT }); sub(30, 330, '"정말 덮어쓴다" 는 표시, 파이프가 아니다', fade(u, 1.9), { 'font-size': 14.5, 'text-anchor': 'start' }); }
      return; }
    // k4 · k5: /dev/null
    const wg = k === 5; cmd(wg ? 'wget large.iso > /dev/null' : 'ls /etc > /dev/null', fade(u, 0.1)); keyboard(); proc(wg ? 'wget' : 'ls');
    hole(); wire(P.f1, T.nul, OUT, E(u, 0.3, 0.9)); flow(P.f1, T.nul, t, OUT, u > 0.9 && u < 2.4);
    wire(P.f2, T.scr, ERR, 1, { sw: 2.4 }); if (wg) flow(P.f2, T.scr, t, ERR, u > 0.9, 3);
    const pr = Math.round(lerp(3, 45, E(u, 0.9, 2.4)));
    screen(wg ? ['$ wget large.iso > /dev/null', ['large.iso  ' + pr + '%[=====>     ]', BAD]] : ['$ ls /etc > /dev/null', '$'], wg ? 1 + E(u, 0.9, 1.1) : 1 + E(u, 1.8, 2.0));
    if (!wg) { note(610, 250, '쓰는 즉시 사라진다', fade(u, 1.2)); sub(610, 280, '되돌릴 방법이 없다', fade(u, 1.5), { 'font-size': 14.5, 'text-anchor': 'start' }); note(30, 300, '출력이 필요 없을 때 화면을 비운다', fade(u, 1.9)); }
    else { note(610, 250, '진행 표시줄은 stderr다', fade(u, 1.4), { fill: ERR }); sub(610, 280, '> /dev/null로는 안 사라진다', fade(u, 1.7), { 'font-size': 14.5, 'text-anchor': 'start' }); note(30, 300, '본문(stdout)만 버려졌다', fade(u, 2.0), { fill: OUT }); } }

  // ---------- 2. >> 추가 ----------
  function stack(x, y, name, rows, o) { o = o || {}; doc(x, y, 300, 34 + rows.length * 26 + 12, name, [], o);
    rows.forEach(([s, col, op, dy], i) => mono(x + 12, y + 34 + i * 26 + (dy || 0), s, { 'font-size': 14, fill: col || INK, opacity: op ?? 1 })); }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { cmd('echo "$(date) - 시작" >> app.log', fade(u, 0.1)); mono(30, 80, '$ echo "$(date) - 끝"   >> app.log', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 1.2) });
      keyboard(); proc('echo'); wire(P.f1, T.file, OUT, E(u, 0.2, 0.6)); flow(P.f1, T.file, t, OUT, u > 0.6 && u < 2.4, 3);
      const r = [['2026-05-19 14:00:01 - 시작', INK, fade(u, 0.9), -12 * (1 - E(u, 0.8, 1.1))], ['2026-05-19 14:00:02 - 끝', INK, fade(u, 1.9), -12 * (1 - E(u, 1.8, 2.1))]];
      stack(610, 250, 'app.log', r);
      pill(470, 300, '>>', OUT, pop(u, 0.6), { mono: true, fs: 18 }); note(30, 300, '끝에 붙인다, 앞 내용은 그대로', fade(u, 2.1)); sub(30, 330, '파일이 없으면 새로 만든다', fade(u, 2.3), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 1) { cmd('cat app.log', fade(u, 0.1)); proc('cat');
      stack(20, 290, 'app.log', [['2026-05-19 14:00:01 - 시작'], ['2026-05-19 14:00:02 - 끝']]);
      wire([170, 300], P.f0, INK, E(u, 0.3, 0.8), { sw: 2.6 }); flow([170, 300], P.f0, t, INK, u > 0.8 && u < 2.0, 3);
      wire(P.f1, T.scr, OUT, E(u, 0.6, 1.0)); flow(P.f1, T.scr, t, OUT, u > 1.0 && u < 2.2, 3);
      screen(['$ cat app.log', '2026-05-19 14:00:01 - 시작', '2026-05-19 14:00:02 - 끝'], 1 + 2 * E(u, 1.2, 1.9));
      note(610, 260, '두 번 실행이 순서대로 남았다', fade(u, 2.0)); sub(610, 290, '시간 순서로 쌓이는지 보는 습관', fade(u, 2.3), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 2) { cmd('echo "init" > app.log', fade(u, 0.1)); keyboard(); proc('echo'); wire(P.f1, T.file, BAD, E(u, 0.2, 0.6));
      const gone = E(u, 0.8, 1.6);
      stack(610, 250, 'app.log', gone < 1 ? [['2026-05-19 14:00:01 - 시작', OFF, 1 - gone, gone * 60], ['2026-05-19 14:00:02 - 끝', OFF, 1 - gone, gone * 40]] : [['init', BAD, fade(u, 1.6)]], { stroke: BAD });
      pill(470, 300, '>', BAD, pop(u, 0.4), { mono: true, fs: 18 });
      note(30, 300, '> 한 번이면 쌓은 로그가 통째로 사라진다', fade(u, 1.7), { fill: BAD }); sub(30, 330, '되돌릴 방법이 없다. 로그는 항상 >>', fade(u, 2.1), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 3) { mono(30, 48, 'TIMESTAMP=$(date +"%F %T")', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.1) });
      mono(30, 78, 'STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/health)', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.4) });
      mono(30, 108, 'echo "${TIMESTAMP} HTTP ${STATUS}" >> /var/log/health.log', { 'font-size': 15, 'font-weight': 700, fill: OUT, opacity: fade(u, 0.8) });
      const parts = [['2026-05-19 14:05:00', INFO], [' HTTP ', INK], ['200', GOOD]]; let x = 120, g = E(u, 1.2, 1.8);
      parts.forEach(([s, col]) => { const w = tw(s, 16); card(x + w / 2, lerp(170, 300, g), w + 10, 32, { rx: 6, stroke: col === INK ? 'none' : col, fill: PANEL, text: s, fs: 16, mono: true, color: col, s: pop(u, 0.9) }); x += w + 10; });
      sub(170, 220, 'date', fade(u, 1.0) * (1 - g), { 'font-size': 14 }); sub(330, 220, 'curl은 코드만', fade(u, 1.0) * (1 - g), { 'font-size': 14 });
      stack(560, 240, '/var/log/health.log', [['2026-05-19 14:03:00 HTTP 200', MUT], ['2026-05-19 14:04:00 HTTP 200', MUT], ['2026-05-19 14:05:00 HTTP 200', OUT, fade(u, 2.0)]]);
      note(30, 380, 'cron에 걸어 두면 1분마다 한 줄씩 쌓인다 (시각은 예시)', fade(u, 2.2)); return; }
    if (k === 4) { const B = ["cat >> README.md << 'EOF'", '', '## 새 섹션', '여기에 내용 추가', 'EOF'];
      B.forEach((s, i) => mono(30, 44 + i * 19, s, { 'font-size': 14, 'font-weight': i === 0 || i === 4 ? 800 : 600, fill: i === 0 || i === 4 ? INK : INFO, opacity: fade(u, 0.1 + i * 0.12) }));
      el('rect', { x: 24, y: 64, width: 210, height: 46, rx: 6, fill: 'none', stroke: INFO, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: fade(u, 0.8) });
      proc('cat'); grow(110, 116, 166, 174, E(u, 0.8, 1.2), INFO, { sw: 2.6 }); dot([[110, 116], [166, 174]], (t * 0.8) % 1 * (u > 1.2 && u < 2.2 ? 1 : 0), INFO, 5);
      wire(P.f1, T.file, OUT, E(u, 1.2, 1.6)); flow(P.f1, T.file, t, OUT, u > 1.6, 3);
      stack(610, 250, 'README.md', [['# 프로젝트', MUT], ['...', MUT], ['## 새 섹션', OUT, fade(u, 1.9)], ['여기에 내용 추가', OUT, fade(u, 2.0)]]);
      note(30, 300, 'EOF 까지가 통째로 stdin이 된다', fade(u, 1.4), { fill: INFO });
      mono(30, 340, "<< 'EOF' : $X가 글자 그대로", { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.1) });
      mono(30, 366, '<< EOF   : $X가 값으로 바뀐다', { 'font-size': 14.5, 'font-weight': 700, fill: MUT, opacity: fade(u, 2.3) }); return; }
    if (k === 5) { cmd('set -o noclobber; echo "ok" >> safe.log', fade(u, 0.1)); keyboard(); proc('echo');
      wire(P.f1, T.file, OUT, E(u, 0.4, 1.0)); flow(P.f1, T.file, t, OUT, u > 1.0 && u < 2.2, 3);
      stack(610, 250, 'safe.log', [['...', MUT], ['ok', OUT, fade(u, 1.4)]], { shield: { s: pop(u, 0.2), dash: '4 4', op: 0.7 } });
      check(575, 300, 11, pop(u, 1.2));
      note(30, 300, 'noclobber는 덮어쓰기만 막는다', fade(u, 1.5)); sub(30, 330, '>> 는 지우지 않으니 그대로 통과', fade(u, 1.9), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    // k6 (더한 beat): < 와 <<<
    const rows = [['wc -l < two.txt', '2', '파일 → stdin, 이름을 모른다', 0.2], ['wc -l two.txt', '2 two.txt', '인자로 주면 이름도 찍힌다', 0.9], ['tr a-z A-Z <<< "hello"', 'HELLO', '문자열 한 줄 → stdin', 1.6]];
    rows.forEach(([cm, out, why, at], i) => { const y = 60 + i * 110;
      mono(30, y, '$ ' + cm, { 'font-size': 17, 'font-weight': 800, opacity: fade(u, at) });
      const src = i === 2 ? '"hello"' : 'two.txt'; card(90, y + 46, 120, 36, { rx: 6, text: src, fs: 14.5, mono: true, stroke: i === 1 ? GRID : INFO, color: i === 1 ? MUT : INFO, s: pop(u, at + 0.1) });
      if (i !== 1) { grow(152, y + 46, 270, y + 46, E(u, at + 0.2, at + 0.5), INFO); mono(212, y + 38, i ? '<<<' : '<', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: INFO, opacity: fade(u, at + 0.2) }); mono(276, y + 51, 'fd 0', { 'font-size': 14, fill: INFO, opacity: fade(u, at + 0.4) }); }
      else { mono(212, y + 51, '인자', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, at + 0.2) }); }
      card(560, y + 30, 150, 40, { rx: 8, text: out, fs: 18, mono: true, stroke: OUT, color: OUT, s: pop(u, at + 0.4) });
      tx(660, y + 36, why, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, at + 0.5) }); });
    sub(480, 405, 'WSL에서 실행한 결과 (two.txt는 두 줄짜리 파일)', fade(u, 2.3), { 'font-size': 14 }); }

  // ---------- 3. 2> stderr ----------
  const PATHS = ['/etc/adduser.conf', '/etc/ld.so.conf'], DEN = ["find: '/root': Permission denied"];
  function s3(t, c) { const { k, u } = c;
    if (k <= 2) { const C3 = [['find / -name "*.conf" 2> errors.log', 'file', 'scr'], ['find / -name "*.conf" 1> /dev/null', 'scr', 'nul'], ['find / -name "*.conf" 2> /dev/null', 'nul', 'scr']][k];
      cmd(C3[0], fade(u, 0.1)); keyboard(); proc('find'); const g = E(u, 0.3, 0.9);
      const to2 = k === 0 ? T.file : k === 2 ? T.nul : T.scr, to1 = k === 1 ? T.nul : T.scr;
      if (k !== 0) hole();
      wire(P.f1, to1, OUT, k === 1 ? g : 1, { sw: 2.6 }); wire(P.f2, to2, ERR, k === 1 ? 1 : g, { sw: 2.6 });
      flow(P.f1, to1, t, OUT, u > 0.9, 3); flow(P.f2, to2, t + 0.3, ERR, u > 0.9, 3);
      const sc = k === 0 ? PATHS : k === 1 ? DEN.map((s) => [s, BAD]) : PATHS; screen(['$ ' + C3[0].slice(0, 30) + '…'].concat(sc), 1 + sc.length * E(u, 1.1, 1.8));
      if (k === 0) doc(610, 230, 300, 110, 'errors.log', DEN.map((s) => [s.slice(0, 26) + '…', BAD, fade(u, 1.3)]).concat([['Permission denied …', BAD, fade(u, 1.6)]]));
      const N = [['fd 2 만 파일로, 결과는 화면에', 'fd 번호: 0 stdin · 1 stdout · 2 stderr'], ['정상 결과를 버리면 에러만 남는다', '보기 싫은 쪽을 버리는 방식'], ['Permission denied가 산처럼 쌓일 곳이 조용해진다', '진짜 문제도 같이 사라진다. 원인을 알 때만']][k];
      note(30, 300, N[0], fade(u, 1.6), { 'font-size': 14.5 }); sub(30, 330, N[1], fade(u, 2.0), { 'font-size': 14.5, 'text-anchor': 'start', fill: k === 2 ? WARN : MUT }); return; }
    if (k === 3) { cmd('long_cmd > app.log 2> error.log', fade(u, 0.1)); keyboard(); proc('long_cmd');
      wire(P.f1, [606, 240], OUT, 1, { sw: 2.6 }); wire(P.f2, [606, 350], ERR, 1, { sw: 2.6 });
      const ev = [['1 시작', OUT], ['2 경고', ERR], ['3 처리', OUT], ['4 실패', ERR]], n = Math.floor(lerp(0, 4.99, E(u, 0.3, 2.0)));
      const A = ev.filter((e, i) => e[1] === OUT && i < n), B = ev.filter((e, i) => e[1] === ERR && i < n);
      doc(610, 200, 220, 90, 'app.log', A); doc(610, 320, 220, 90, 'error.log', B);
      ev.forEach(([s, col], i) => { if (i < n) card(70 + i * 80, 290, 70, 30, { rx: 6, text: s, fs: 13.5, stroke: col, color: col }); });
      note(30, 340, '두 파일로 나누면 섞여 있던 시간 순서를 잃는다', fade(u, 2.1), { 'font-size': 14.5 }); sub(30, 370, '순서가 필요하면 다음 장면의 2>&1', fade(u, 2.3), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 4) { cmd('long_cmd 2> >(tee error.log >&2)', fade(u, 0.1)); keyboard(); proc('long_cmd');
      card(470, 290, 90, 44, { rx: 8, text: 'tee', fs: 17, mono: true, stroke: ERR, color: ERR, s: pop(u, 0.4) });
      wire(P.f2, [425, 290], ERR, E(u, 0.4, 0.8), { sw: 2.6 }); wire([515, 290], T.scr, ERR, E(u, 0.9, 1.3), { sw: 2.6 }); wire([515, 290], [606, 330], ERR, E(u, 0.9, 1.3), { sw: 2.6 });
      wire(P.f1, T.scr, OUT, 1, { sw: 2.6 });
      flow([515, 290], T.scr, t, ERR, u > 1.3, 3); flow([515, 290], [606, 330], t, ERR, u > 1.3, 3);
      screen(['$ long_cmd 2> >(tee error.log >&2)', ['에러 한 줄', BAD]], 1 + E(u, 1.5, 1.8)); doc(610, 300, 230, 80, 'error.log', [['에러 한 줄', BAD, fade(u, 1.6)]]);
      note(30, 330, '>( ) 안 명령은 파일처럼 받는다', fade(u, 2.0), { 'font-size': 14.5 }); sub(30, 360, '화면에도, 파일에도 남는다 (bash 전용 문법)', fade(u, 2.2), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    // k5: 라벨 붙여 한 파일에
    mono(30, 44, "cmd > >(awk '{print \"[OUT]\",$0}' >> all.log) \\", { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.1) });
    mono(30, 68, "    2> >(awk '{print \"[ERR]\",$0}' >> all.log)", { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.3) });
    proc('cmd');
    card(470, 140, 110, 36, { rx: 8, text: 'awk [OUT]', fs: 14, mono: true, stroke: OUT, color: OUT, s: pop(u, 0.5) }); card(470, 236, 110, 36, { rx: 8, text: 'awk [ERR]', fs: 14, mono: true, stroke: ERR, color: ERR, s: pop(u, 0.7) });
    wire(P.f1, [415, 140], OUT, E(u, 0.5, 0.8), { sw: 2.6 }); wire(P.f2, [415, 236], ERR, E(u, 0.7, 1.0), { sw: 2.6 });
    wire([525, 140], [636, 200], OUT, E(u, 1.0, 1.3), { sw: 2.6 }); wire([525, 236], [636, 220], ERR, E(u, 1.0, 1.3), { sw: 2.6 });
    const L = [['[OUT] 시작', OUT], ['[ERR] 경고', ERR], ['[OUT] 처리', OUT], ['[ERR] 실패', ERR]];
    doc(640, 140, 260, 130, 'all.log', L.map(([s, col], i) => [s, col, fade(u, 1.4 + i * 0.2)]));
    note(30, 330, '한 파일에 모아도 출처를 가를 수 있다', fade(u, 2.2)); }

  // ---------- 4. 2>&1 ----------
  function tokens(toks, cur, u0) { let x = 30; toks.forEach((s, i) => { const w = tw(s, 17) + 22, on = i === cur, done = i < cur;
      el('rect', { x, y: 34, width: w, height: 38, rx: 8, fill: on ? ACCBG : done ? SOFT : PANEL, stroke: on ? ACC : GRID, 'stroke-width': on ? 2.5 : 1.5, opacity: u0 });
      mono(x + 11, 59, s, { 'font-size': 17, 'font-weight': 800, fill: on ? ACC : INK, opacity: u0 });
      if (on) el('path', { d: `M${x + w / 2 - 8},86 l8,-10 l8,10 Z`, fill: ACC }); x += w + 10; }); }
  // fd 표: dest = { 1: 'TTY' | 'file', 2: … }
  function fdtab(dest, o) { o = o || {}; const rows = [['0', 'stdin', 'TTY'], ['1', 'stdout', dest[1]], ['2', 'stderr', dest[2]]];
    tx(40, 118, 'fd 표', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    rows.forEach(([n, nm, d], i) => { const y = 128 + i * 56, hot = o.hot === i, col = i === 2 ? ERR : i === 1 ? OUT : INK;
      el('rect', { x: 30, y, width: 360, height: 46, rx: 8, fill: hot ? ACCBG : PANEL, stroke: hot ? ACC : GRID, 'stroke-width': hot ? 2.5 : 1.5 });
      mono(48, y + 30, n, { 'font-size': 20, 'font-weight': 800, fill: col }); mono(76, y + 29, nm, { 'font-size': 15, fill: col, 'font-weight': 700 });
      mono(200, y + 29, '→ ' + (d === 'file' ? (o.fname || 'deploy.log') : d === 'pipe' ? '파이프' : '터미널'), { 'font-size': 15, 'font-weight': 800, fill: d === 'TTY' ? MUT : col });
      if (i > 0) { const to = d === 'file' ? [596, 316] : d === 'pipe' ? [596, 316] : [596, 150]; el('line', { x1: 392, y1: y + 23, x2: to[0], y2: to[1] + (i === 2 ? 14 : -14), stroke: col, 'stroke-width': 2.6, 'marker-end': col === BAD ? 'url(#ra-ahr)' : 'url(#ra-ahb)', opacity: 0.85 }); } });
    terminal(600, 100, 340, 110, o.scr || [], (o.scr || []).length, { title: '터미널', fs: 13.5, lh: 21 });
    if (o.pipe) card(700, 316, 200, 56, { rx: 10, stroke: OUT, text: o.pipe, fs: 16, mono: true, color: OUT });
    else doc(600, 290, 300, 90, o.fname || 'deploy.log', o.file || []); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0 || k === 3) { const toks = ['./deploy.sh', '> deploy.log', '2>&1'], cur = u < 0.9 ? 1 : 2, d2 = u > 1.6 ? 'file' : 'TTY', d1 = u > 0.6 ? 'file' : 'TTY';
      tokens(toks, cur, 1);
      fdtab({ 1: d1, 2: d2 }, { hot: u < 0.9 ? 1 : 2, scr: d2 === 'TTY' && u > 2.0 ? [] : [], file: d2 === 'file' ? [['에러 줄 (stderr)', BAD, fade(u, 1.8)], ['진행 줄 (stdout)', OUT, fade(u, 1.9)]] : [] });
      note(30, 335, u < 0.9 ? '① stdout을 파일로' : '② stderr는 "지금 1번이 가리키는 곳" 으로', 1, { 'font-size': 15, fill: ACC });
      if (k === 0) sub(30, 400, 'WSL: ls d /nope > out 2>&1 → 화면 0줄, 파일에 에러 1줄 + 목록', fade(u, 2.2), { 'font-size': 14, 'text-anchor': 'start' });
      else sub(30, 400, '왼쪽부터 차례로 해석한다. 2>&1은 그 순간의 1번을 복사한다', fade(u, 2.2), { 'font-size': 14, 'text-anchor': 'start' }); return; }
    if (k === 4) { const toks = ['./deploy.sh', '2>&1', '> deploy.log'], cur = u < 0.9 ? 1 : 2, d1 = u > 1.4 ? 'file' : 'TTY';
      tokens(toks, cur, 1);
      fdtab({ 1: d1, 2: 'TTY' }, { hot: u < 0.9 ? 2 : 1, scr: u > 1.9 ? [['에러 줄 (stderr)', BAD]] : [], file: d1 === 'file' ? [['진행 줄 (stdout)', OUT, fade(u, 1.7)]] : [] });
      note(30, 335, u < 0.9 ? '① 2번이 1번(아직 터미널)을 복사' : '② 1번만 파일로 바뀐다', 1, { 'font-size': 15, fill: BAD });
      sub(30, 400, 'WSL: ls d /nope 2>&1 > out → 에러는 화면, 파일엔 목록만', fade(u, 2.2), { 'font-size': 14, 'text-anchor': 'start' }); return; }
    if (k === 1) { tokens(['./deploy.sh', '&> deploy.log'], 1, 1); fdtab({ 1: 'file', 2: 'file' }, { file: [['에러 줄 (stderr)', BAD, fade(u, 0.6)], ['진행 줄 (stdout)', OUT, fade(u, 0.7)]] });
      note(30, 335, 'bash에서는 &> 하나로 둘 다', fade(u, 0.9), { fill: ACC });
      sub(30, 400, 'sh(dash)는 & 와 > 로 쪼개 읽는다 → 백그라운드 실행 + 빈 파일 (WSL 확인)', fade(u, 1.8), { 'font-size': 14, 'text-anchor': 'start', fill: WARN }); return; }
    if (k === 2) { tokens(['./deploy.sh', '>> deploy.log', '2>&1'], 2, 1);
      const runs = Math.floor(lerp(1, 3.99, E(u, 0.4, 2.0))), L = [];
      for (let r = 0; r < runs; r++) L.push(['배포 ' + (r + 1) + '회째 로그', r === runs - 1 ? OUT : MUT]);
      fdtab({ 1: 'file', 2: 'file' }, { file: L });
      note(30, 335, '추가 모드: 실행할 때마다 쌓인다', fade(u, 0.6), { fill: ACC });
      sub(30, 400, '&>> deploy.log도 같은 뜻 (Bash 4 이상)', fade(u, 1.8), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 5) { tokens(['./deploy.sh', '2>&1', '| tee deploy.log'], u < 1.0 ? 2 : 1, 1);
      fdtab({ 1: 'pipe', 2: u > 1.0 ? 'pipe' : 'TTY' }, { pipe: 'tee deploy.log', scr: [] });
      note(600, 250, '파이프는 1번만 받는다', fade(u, 0.4), { fill: OUT });
      mono(30, 330, 'ls d /nope | wc -l    →  3   (에러는 화면으로 샘)', { 'font-size': 14.5, fill: BAD, opacity: fade(u, 1.2) });
      mono(30, 360, 'ls d /nope |& wc -l   →  4   (|& = 2>&1 |)', { 'font-size': 14.5, fill: GOOD, opacity: fade(u, 1.7) });
      sub(30, 400, 'WSL에서 센 줄 수', fade(u, 2.2), { 'text-anchor': 'start' }); return; }
    // k6: cron
    mono(30, 80, '0 3 * * *  /opt/backup.sh  >> /var/log/backup.log  2>&1', { 'font-size': 18, 'font-weight': 800, opacity: fade(u, 0.2) });
    [[175, '매일 03:00', INFO, 0.5], [330, '실행할 스크립트', INK, 0.8], [560, '추가 모드', OUT, 1.1], [760, '에러도 같은 곳', ERR, 1.4]].forEach(([x, s, col, at]) => {
      el('line', { x1: x, y1: 92, x2: x, y2: 120, stroke: col, 'stroke-width': 2, opacity: fade(u, at) }); tx(x, 142, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: col, opacity: fade(u, at) }); });
    card(260, 270, 380, 110, { rx: 12, stroke: WARN, s: pop(u, 1.7), text: 'cron은 출력이 있으면\n메일로 보내려 한다', fs: 16 });
    card(700, 270, 380, 110, { rx: 12, stroke: GOOD, s: pop(u, 2.0), text: '>> file 2>&1 로\n파일에 몰아넣는 것이 표준', fs: 16, color: GOOD }); }

  // ---------- 5. 파이프 ----------
  function stage(x, y, w, name, o) { o = o || {}; card(x + w / 2, y, w, 44, { rx: 10, stroke: o.col || INK, sw: 2.2, text: name, fs: o.fs || 15, mono: true, color: o.col || INK, s: o.s }); }
  function pipeLink(x1, x2, y, g, t, on) { if (g <= 0) return; el('rect', { x: x1, y: y - 7, width: (x2 - x1) * g, height: 14, rx: 7, fill: ACCBG, stroke: ACC, 'stroke-width': 1.5 });
    if (on) for (let i = 0; i < 3; i++) el('circle', { cx: lerp(x1, x2, (t * 0.8 + i / 3) % 1), cy: y, r: 4, fill: ACC }); }
  function s5(t, c) { const { k, u } = c;
    if (k <= 1) { const PS = [['root   1 /sbin/init', 0], ['app 812 python app.py', 1], ['app 905 python worker.py', 1], ['www 920 nginx: worker', 0], ['me 977 grep python', 2]];
      stage(30, 70, 150, 'ps aux', { s: pop(u, 0.1) }); pipeLink(180, 250, 70, E(u, 0.3, 0.6), t, u > 0.6); stage(250, 70, 170, 'grep python', { s: pop(u, 0.4) });
      if (k === 1) { pipeLink(420, 480, 70, E(u, 0.3, 0.6), t, u > 0.6); stage(480, 70, 180, 'grep -v grep', { s: pop(u, 0.5), col: ACC }); }
      PS.forEach(([s, kind], i) => { const y = 140 + i * 40, keep = kind > 0 && !(k === 1 && kind === 2 && u > 1.4);
        mono(40, y + 20, s, { 'font-size': 14.5, opacity: fade(u, 0.5 + i * 0.1) * (u > 1.0 && !keep ? 0.3 : 1), fill: kind === 2 ? WARN : INK, 'text-decoration': u > 1.0 && !keep ? 'line-through' : null });
        if (keep && u > 1.0) mono(560, y + 20, s, { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.1 + i * 0.1) }); });
      grow(330, 220, 540, 220, E(u, 0.9, 1.2), ACC);
      note(30, 380, k ? 'grep 자신도 ps 목록에 잡힌다 → 한 단 더' : '앞 명령의 stdout이 뒤 명령의 stdin이 된다', fade(u, 1.9), { 'font-size': 15 }); return; }
    if (k === 2) { stage(30, 60, 230, 'ps aux --sort=-%mem', { s: pop(u, 0.1) }); pipeLink(260, 320, 60, E(u, 0.3, 0.6), t, u > 0.6); stage(320, 60, 110, 'head -6', { s: pop(u, 0.4) });
      const M = ['USER  PID %MEM COMMAND', 'app   812 31.2 python', 'db    640 22.5 postgres', 'app   905 12.0 python', 'www   920  6.1 nginx', 'root  455  3.3 dockerd', 'root  301  1.0 sshd', 'root    1  0.4 init'];
      M.forEach((s, i) => { const cut = i >= 6 && u > 1.6; mono(40, 130 + i * 32, s, { 'font-size': 14.5, 'font-weight': i ? 600 : 800, fill: i ? (cut ? OFF : INK) : MUT, opacity: fade(u, 0.5 + i * 0.1) }); });
      const g = E(u, 1.4, 1.8); el('line', { x1: 30, y1: 312, x2: lerp(30, 400, g), y2: 312, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '8 5' });
      note(460, 150, '헤더 1줄 + 상위 5개 = 6', fade(u, 1.2)); note(460, 320, '여기서 잘린다', fade(u, 1.8), { fill: BAD });
      sub(460, 360, '자르면 앞 명령도 곧 끝난다. 큰 출력에도 빠르다', fade(u, 2.2), { 'font-size': 14.5, 'text-anchor': 'start' });
      sub(860, 400, 'PID·%MEM은 예시', fade(u, 2.3)); return; }
    if (k === 3) { const S = [["awk '{print $1}'", ['10.0.0.9', '10.0.0.7', '10.0.0.9', '10.0.0.5', '10.0.0.9', '10.0.0.7']], ['sort', ['10.0.0.5', '10.0.0.7', '10.0.0.7', '10.0.0.9', '10.0.0.9', '10.0.0.9']], ['uniq -c', ['1 10.0.0.5', '2 10.0.0.7', '3 10.0.0.9']], ['sort -rn', ['3 10.0.0.9', '2 10.0.0.7', '1 10.0.0.5']], ['head -10', ['3 10.0.0.9', '2 10.0.0.7', '1 10.0.0.5']]];
      S.forEach(([nm, rows], i) => { const x = 16 + i * 188, at = 0.2 + i * 0.4;
        stage(x, 50, 168, nm, { s: pop(u, at), fs: 14 }); if (i) pipeLink(x - 20, x, 50, E(u, at - 0.1, at), t, u > at);
        rows.forEach((s, j) => mono(x + 10, 104 + j * 26, s, { 'font-size': 14, fill: i === 4 ? ACC : INK, 'font-weight': i === 4 ? 800 : 500, opacity: fade(u, at + 0.15 + j * 0.03) })); });
      el('rect', { x: 20, y: 280, width: 920, height: 100, rx: 10, fill: WARNBG, opacity: fade(u, 2.0) });
      note(40, 312, 'uniq -c는 붙어 있는 같은 줄만 센다', fade(u, 2.0), { fill: WARN });
      mono(40, 348, 'sort를 빼면: 1 10.0.0.9 / 1 10.0.0.7 / 1 10.0.0.9 … 전부 1 (WSL 확인)', { 'font-size': 14.5, opacity: fade(u, 2.2) }); return; }
    if (k === 4) { const F = ['10.0.0.9', '-', '-', '[19/May]', '"GET', '/api', 'HTTP/1.1"', '502', '…'];
      mono(30, 50, "$ awk '$9 >= 500' access.log | head", { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.1) });
      let x = 30; F.forEach((s, i) => { const w = tw(s, 14.5) + 14, nine = i === 7;
        el('rect', { x, y: 70, width: w, height: 34, rx: 6, fill: nine ? WARNBG : SOFT, stroke: nine ? WARN : 'none', 'stroke-width': 2, opacity: fade(u, 0.3 + i * 0.05) });
        mono(x + 7, 93, s, { 'font-size': 14.5, 'font-weight': nine ? 800 : 500, fill: nine ? WARN : INK, opacity: fade(u, 0.3 + i * 0.05) });
        if (i < 8) mono(x + w / 2, 124, '$' + (i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: nine ? WARN : MUT, opacity: fade(u, 0.6) }); x += w + 6; });
      note(620, 100, '9번째 칸 = 상태 코드', fade(u, 0.9), { fill: WARN });
      mono(30, 210, '$ du -sh /var/* 2>/dev/null | sort -rh | head -10', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.2) });
      [['du', 30, 60], ['sort -rh', 200, 110], ['head -10', 420, 110]].forEach(([n, x, w], i) => { stage(x, 270, w, n, { s: pop(u, 1.3 + i * 0.2) }); if (i) pipeLink(x - 50, x, 270, E(u, 1.4 + i * 0.2, 1.6 + i * 0.2), t, u > 1.8); });
      wire([60, 292], [466, 372], ERR, E(u, 1.6, 2.0), { sw: 2.4 }); hole({ op: fade(u, 1.6) });
      note(620, 300, '권한 에러는 파이프에 안 탄다', fade(u, 2.0), { fill: ERR }); sub(620, 330, '그래서 2>/dev/null로 따로 버린다', fade(u, 2.2), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 5) { mono(30, 50, '$ find . -name "*.py" -exec wc -l {} + | tail -1', { 'font-size': 15.5, 'font-weight': 800, opacity: fade(u, 0.1) });
      ['  120 ./app.py', '   48 ./util.py', '  168 total'].forEach((s, i) => mono(60, 84 + i * 24, s, { 'font-size': 14.5, fill: i === 2 ? ACC : OFF, 'font-weight': i === 2 ? 800 : 500, opacity: fade(u, 0.3 + i * 0.15), 'text-decoration': i < 2 && u > 0.9 ? 'line-through' : null }));
      note(330, 132, 'tail -1 → 마지막 합계 줄만', fade(u, 0.9), { fill: ACC });
      mono(30, 200, '$ docker ps --filter status=exited -q | xargs -r docker rm', { 'font-size': 15.5, 'font-weight': 800, opacity: fade(u, 1.1) });
      ['a1b2', 'c3d4'].forEach((s, i) => card(80, 240 + i * 36, 70, 30, { rx: 6, text: s, fs: 14, mono: true, stroke: INFO, color: INFO, s: pop(u, 1.3 + i * 0.1) }));
      tx(80, 320, 'stdin', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.3) });
      grow(130, 258, 300, 258, E(u, 1.5, 1.8), ACC); mono(320, 264, 'docker rm a1b2 c3d4', { 'font-size': 17, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.8) });
      tx(320, 292, 'stdin이 명령의 인자가 된다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.9) });
      mono(30, 360, "빈 입력: xargs echo docker rm → 'docker rm' 실행 · xargs -r → 아무것도 안 함", { 'font-size': 14, fill: WARN, opacity: fade(u, 2.2) });
      sub(30, 392, 'WSL에서 확인, 파일·ID는 예시', fade(u, 2.4), { 'text-anchor': 'start' }); return; }
    // k6: 철학
    const tools = ['grep', 'awk', 'sed', 'sort', 'uniq', 'cut', 'xargs', 'tee', 'head', 'tail'];
    tools.forEach((s, i) => { const x = 60 + (i % 5) * 180, y = 110 + Math.floor(i / 5) * 90;
      card(x + 60, y, 120, 50, { rx: 10, stroke: ACC, text: s, fs: 18, mono: true, color: ACC, s: pop(u, 0.2 + i * 0.12) });
      if (i % 5 < 4) pipeLink(x + 120, x + 180, y, E(u, 0.3 + i * 0.12, 0.5 + i * 0.12), t, u > 1.5); });
    tx(480, 300, '한 가지 일을 잘하는 작은 프로그램을 파이프로 조립한다', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, opacity: fade(u, 1.6) });
    sub(480, 336, 'Doug McIlroy, 1978', fade(u, 1.9), { 'font-size': 14.5 });
    sub(480, 380, '이 10개는 손에 익혀 둔다 (자세히는 II-2-2 sed/awk/cut)', fade(u, 2.2), { 'font-size': 15 }); }

  const quiz = [
    { q: 'ls /etc /not-exist > files.txt를 실행하면 에러 메시지는 어디에 나타나나?',
      o: ['files.txt 안', '터미널 화면', '어디에도 남지 않는다'], a: 1,
      why: '> 는 fd 1(stdout)만 옮긴다. 에러는 fd 2(stderr)라 여전히 화면에 나오고, 파일에는 /etc 결과만 들어간다.' },
    { q: 'set -o noclobber를 켠 셸에서 그대로 통과하는 것은 무엇인가?',
      o: ['echo ok > app.log', 'echo ok >> app.log', '둘 다 거부된다'], a: 1,
      why: 'noclobber는 기존 파일을 > 로 덮어쓰는 것만 막는다. >> 는 지우지 않으므로 통과한다.' },
    { q: 'find / -name "*.conf" 2> /dev/null을 실행하면 화면에 무엇이 남나?',
      o: ['Permission denied 같은 에러만', '아무것도 남지 않는다', '찾은 경로(정상 결과)만'], a: 2,
      why: '2> /dev/null은 fd 2 만 버린다. fd 1은 그대로 화면이라 찾은 경로만 남는다.' },
    { q: 'cmd 2>&1 > file로 실행했더니 에러가 파일에 안 들어갔다. 이유는 무엇인가?',
      o: ['2>&1을 해석할 때 1번이 아직 터미널을 가리켰다', '2>&1은 bash에서 동작하지 않는다', 'file이 noclobber로 막혔다'], a: 0,
      why: '리다이렉트는 왼쪽부터 처리된다. 2>&1이 그 순간의 1번(터미널)을 복사했고, 그 뒤에 1번만 파일로 바뀌었다.' },
    { q: 'access.log에서 IP 별 접속 수를 셀 때 uniq -c 앞에 sort가 필요한 이유는 무엇인가?',
      o: ['uniq -c는 붙어 있는 같은 줄만 세기 때문에', 'sort가 없으면 uniq가 에러를 내서', '결과를 큰 순서로 보려고'], a: 0,
      why: '정렬하지 않으면 떨어져 있는 같은 IP를 따로 센다. WSL에서 sort를 빼자 모든 줄이 1로 나왔다.' },
  ];
  const summary = [
    '모든 프로세스는 fd 0 stdin, 1 stdout, 2 stderr를 갖고, > 는 1번만 파일로 옮긴다.',
    '>> 는 끝에 붙이고 > 는 통째로 덮어쓴다. 로그는 항상 >> 로 쌓는다.',
    '2>&1은 그 순간 1번이 가리키는 곳을 복사하므로 > file 2>&1 순서로 쓴다.',
    '파이프는 stdout만 다음 명령의 stdin으로 넘기고, 에러까지 넘기려면 |& 를 쓴다.',
  ];
  const review = [
    { q: 'cron에 /opt/backup.sh > /var/log/backup.log만 걸었더니 실패 원인이 로그에 없다. 어떻게 고치나?',
      o: ['>> /var/log/backup.log 2>&1로 바꾼다', '2>&1 > /var/log/backup.log로 바꾼다', '> /dev/null을 붙인다'], a: 0,
      why: '에러는 fd 2라 > 만으로는 파일에 안 간다. 2>&1을 뒤에 둬야 에러도 같은 파일로 가고, >> 로 지난 기록도 지킨다.' },
    { q: './deploy.sh | tee deploy.log로 남긴 로그에 에러 줄이 하나도 없다. 먼저 의심할 것은?',
      o: ['tee가 에러 줄을 걸러 냈다', '파이프가 stdout만 넘겨 에러는 화면으로 샜다', 'deploy.log가 noclobber로 막혔다'], a: 1,
      why: '파이프는 fd 1 만 연결한다. 2>&1 | tee 또는 |& tee로 합쳐야 에러도 tee에 들어간다.' },
    { q: '스크립트 첫 줄이 #!/bin/sh이고 그 안에 cmd &> out.log가 있다. Ubuntu에서 out.log가 비어 있었다. 원인은?',
      o: ['out.log를 >> 로 열어서', 'cmd가 stdout을 쓰지 않아서', 'dash가 &> 를 & 와 > 로 읽어 cmd를 백그라운드로 돌리고 빈 파일만 만들어서'], a: 2,
      why: 'Ubuntu의 /bin/sh는 dash다. &> 는 bash 문법이라 이식성이 필요하면 > out.log 2>&1로 쓴다.' },
  ];

  R.page({ title: '프로세스의 세 구멍 (fd 0·1·2)', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
