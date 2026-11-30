/* II-2-2 sed / awk / cut / sort / uniq / jq — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, card, mono, pill, grow, fly, dot, zone, terminal, cross, check, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const CW = 9.6;   // 16px 고정폭 글자 폭 어림

  const title = (s, y) => tx(480, y || 34, s, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 14, fill: MUT, opacity: op ?? 1 }, a || {}));
  const outL = (v) => String(v || '').split(/\\n|\n/);
  // 한 줄을 필드 칸으로. parts 문자열 배열, sep 구분자. o.st(i) → { stroke, fill, color, op, dy, s }, o.num 번호 표시
  function fields(x, y, parts, sep, o) { o = o || {}; const fs = o.fs || 16, cw = fs * 0.6, xs = []; let cx = x;
    parts.forEach((p, i) => { const w = Math.max(o.minW || 30, p.length * cw + 16), st = (o.st && o.st(i)) || {};
      xs.push(cx + w / 2);
      card(cx + w / 2, y + (st.dy || 0), w, 38, { rx: 6, text: p === '' ? '∅' : p, fs, mono: true, stroke: st.stroke || GRID, fill: st.fill, color: st.color || (p === '' ? OFF : INK), op: st.op, s: st.s });
      if (o.num) mono(cx + w / 2, y - 28, String(i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: st.stroke && st.stroke !== GRID ? st.stroke : MUT, opacity: st.op ?? 1 });
      cx += w; if (i < parts.length - 1 && sep != null) { mono(cx + 7, y + 6, sep, { 'font-size': fs, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle', opacity: o.sepOp ?? 1 }); cx += 14; } });
    return { xs, end: cx }; }
  const PW = ['edgar', 'x', '1000', '1000', 'Edgar,,,', '/home/edgar', '/bin/bash'];

  // ---------- 1. cut ----------
  function s1(t, c) { const { k, u, beat } = c;
    if (k === 0) {
      mono(480, 120, 'cut -d DELIM -f FIELDS [FILE]', { 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800 });
      [['-d', '구분자 (delimiter)', 'cut -d: …', 330, INFO], ['-f', '필드 번호', '… -f1,6,7', 600, ACC]].forEach(([a, b, ex, x, col], i) => { const s = pop(u, 0.4 + i * 0.4);
        grow(x - (i ? 0 : 100), 136, x, 200, seg(u, 0.3 + i * 0.4, 0.6 + i * 0.4), col, { plain: true });
        card(x, 250, 230, 96, { rx: 12, stroke: col, s }); mono(x - 90, 240, a, { 'font-size': 24, 'font-weight': 800, fill: col, opacity: s });
        tx(x - 40, 236, b, { 'font-size': 15, 'font-weight': 700, opacity: s }); mono(x - 40, 262, ex, { 'font-size': 14, fill: MUT, opacity: s }); });
      note(480, 360, '이 두 글자만 알면 cut은 끝난다', fade(u, 1.8), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700, 'font-size': 16 });
      return; }
    if (k === 1) {
      title('/etc/passwd 한 줄을 : 로 자르면');
      const sp = E(u, 0.3, 1.0);
      if (sp < 0.5) mono(60, 140, PW.join(':'), { 'font-size': 18, 'font-weight': 700 });
      else var F1 = fields(40, 130, PW, ':', { num: true, st: (i) => ({ s: pop(u, 0.5 + i * 0.08) }) });
      const names = ['이름', '암호 자리', 'UID', 'GID', '설명', '홈', '셸'];
      if (sp > 0.5) { const f = F1; names.forEach((n, i) => tx(f.xs[i], 186, n, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.2 + i * 0.1) })); }
      note(60, 260, '구분자 = :  ·  필드 7개 (1 = 이름, 7 = 셸)', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 16 });
      note(60, 290, '자르기 전에 몇 번이 무엇인지부터 본다', fade(u, 2.2));
      return; }
    if (k === 2 || k === 3) {
      const keep = k === 2 ? [0] : [0, 5, 6], d = E(u, 0.5, 1.2);
      mono(40, 60, '$ cut -d: -f' + (k === 2 ? '1' : '1,6,7') + ' /etc/passwd', { 'font-size': 16, 'font-weight': 700 });
      fields(40, 120, PW, ':', { num: true, sepOp: 1 - d, st: (i) => (keep.includes(i) ? { stroke: ACC, fill: ACCBG } : { op: 1 - d, dy: d * 40 }) });
      const rows = k === 2 ? ['root', 'daemon', 'edgar'] : ['root:/root:/bin/bash', 'daemon:/usr/sbin:/usr/sbin/nologin', 'edgar:/home/edgar:/bin/bash'];
      terminal(40, 220, 560, 150, ['$ cut -d: -f' + (k === 2 ? '1' : '1,6,7') + ' passwd.txt'].concat(rows), 1 + 3 * E(u, 1.3, 2.2), { lh: 26, fs: 14.5 });
      if (k === 2) note(640, 270, '사용자 목록을 뽑는 관용구', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      else { note(640, 260, '고른 필드를 원래 구분자로 잇는다', fade(u, 1.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
        mono(640, 300, '-f7,1 → root:/bin/bash', { 'font-size': 15, fill: WARN, 'font-weight': 700, opacity: fade(u, 2.2) }); note(640, 326, '번호를 거꾸로 써도 원래 순서로 나온다', fade(u, 2.3)); }
      note(640, 392, '세 줄 예시 파일로 WSL에서 실행', fade(u, 2.4), { 'font-size': 13.5 });
      return; }
    if (k === 4) {
      mono(40, 60, '$ cut -d: -f1-3', { 'font-size': 16, 'font-weight': 700 });
      fields(40, 110, PW, ':', { st: (i) => (i < 3 ? { stroke: ACC, fill: ACCBG, s: pop(u, 0.2 + i * 0.15) } : { op: 0.35 }) });
      mono(40, 172, 'edgar:x:1000', { 'font-size': 17, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.9) });
      mono(40, 240, '$ cut -d: -f1,7 --output-delimiter=" → "', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.1) });
      const j = E(u, 1.4, 2.0);
      card(140, 300, 120, 40, { rx: 6, text: 'edgar', fs: 16, mono: true, stroke: ACC, s: pop(u, 1.3) });
      card(400, 300, 140, 40, { rx: 6, text: '/bin/bash', fs: 16, mono: true, stroke: ACC, s: pop(u, 1.3) });
      mono(270, 306, j > 0.5 ? '→' : ':', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: j > 0.5 ? WARN : MUT, opacity: fade(u, 1.3) });
      note(560, 306, '입력은 :, 출력은 " → "', fade(u, 2.0), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(560, 332, '두 구분자를 따로 정할 수 있다 (GNU cut)', fade(u, 2.2));
      return; }
    if (k === 5) {
      mono(60, 70, '$ echo "20260519" | cut -c1-4', { 'font-size': 17, 'font-weight': 700 });
      [...'20260519'].forEach((ch, i) => { const keep = i < 4, d = E(u, 0.9, 1.5);
        card(140 + i * 56, 170 + (keep ? 0 : d * 60), 48, 52, { rx: 6, text: ch, fs: 24, mono: true, stroke: keep ? ACC : GRID, fill: keep ? ACCBG : null, op: keep ? 1 : 1 - d, s: pop(u, 0.2 + i * 0.06) });
        mono(140 + i * 56, 128, String(i + 1), { 'font-size': 14, fill: keep ? ACC : MUT, 'text-anchor': 'middle', opacity: fade(u, 0.5) }); });
      mono(660, 186, '→ 2026', { 'font-size': 28, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.5) });
      note(60, 300, '-c는 몇 번째 글자부터 몇 번째까지', fade(u, 1.8), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(60, 326, '구분자가 없는 고정 폭 데이터를 자른다. echo "abcdef" | cut -c2-4 → bcd', fade(u, 2.1));
      return; }
    // k6 한계
    const parts = ['', '', '', 'a', '', '', '', 'b', '', '', 'c'];
    mono(40, 60, '$ echo "   a    b   c" | cut -d" " -f2', { 'font-size': 16, 'font-weight': 700 });
    fields(40, 120, parts, '␣', { minW: 34, num: true, st: (i) => (i === 1 ? { stroke: BAD, fill: BADBG, s: pop(u, 0.4 + i * 0.05) } : { s: pop(u, 0.2 + i * 0.05) }) });
    note(40, 190, '공백 하나하나가 구분자라 빈 필드가 줄줄이 생긴다', fade(u, 1.0), { fill: INK, 'font-weight': 700, 'font-size': 15 });
    mono(40, 222, '결과: (빈 줄)', { 'font-size': 16, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.3) });
    card(480, 310, 640, 70, { rx: 12, stroke: GOOD, s: pop(u, 1.8) });
    mono(190, 304, "awk '{print $1, $2, $3}'  →  a b c", { 'font-size': 17, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.9) });
    note(190, 330, '공백이 들쭉날쭉하면 awk의 자리다 (둘 다 WSL 실행)', fade(u, 2.1));
  }

  // ---------- 2. sed ----------
  function swap(x, y, before, find, rep, u, t0, o) { o = o || {}; const fs = o.fs || 22, cw = fs * 0.6, at = before.indexOf(find), m = E(u, t0, t0 + 0.6);
    const pre = before.slice(0, at), post = before.slice(at + find.length), A = { 'font-size': fs, 'font-weight': 700 };
    // 처음과 끝은 한 줄 텍스트(글자 폭 어림 없이 붙어 있게), 바뀌는 동안만 조각으로 움직인다
    if (m <= 0) { R.spans(x, y, [[pre, {}], [find, { fill: BAD }], [post, {}]], A); return; }
    if (m >= 1) { R.spans(x, y, [[pre, {}], [rep, { fill: ACC, 'font-weight': 800 }], [post, {}]], A); return; }
    mono(x, y, pre, { 'font-size': fs, 'font-weight': 700 });
    const fx = x + pre.length * cw;
    if (m < 1) mono(fx, y - m * 30, find, { 'font-size': fs, 'font-weight': 700, fill: BAD, opacity: 1 - m, 'text-decoration': m > 0 ? 'line-through' : null });
    if (m > 0) mono(fx, y + (1 - m) * 30, rep, { 'font-size': fs, 'font-weight': 800, fill: ACC, opacity: m });
    mono(fx + lerp(find.length, rep.length, m) * cw, y, post, { 'font-size': fs, 'font-weight': 700 }); }
  function s2(t, c) { const { k, u, beat } = c;
    if (k === 0) {
      mono(60, 70, "$ echo \"Hello world\" | sed 's/world/Linux/'", { 'font-size': 16, 'font-weight': 700 });
      [['s', '명령', INK], ['/world/', '찾을 것', BAD], ['Linux/', '바꿀 것', ACC]].forEach(([a, b, col], i) => { const x = 220 + i * 200, s = pop(u, 0.2 + i * 0.25);
        card(x, 150, 160, 70, { rx: 10, stroke: col, s }); mono(x, 148, a, { 'font-size': 19, 'font-weight': 800, fill: col, 'text-anchor': 'middle', opacity: s }); tx(x, 172, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: s }); });
      swap(260, 280, 'Hello world', 'world', 'Linux', u, 1.0, { fs: 28 });
      note(260, 340, '줄을 흘려 보내며 찾은 곳만 바꾼다 (WSL 실행)', fade(u, 2.0));
      return; }
    if (k === 1) {
      mono(60, 60, "a a a  | sed 's/a/b/'", { 'font-size': 16, 'font-weight': 700 });
      [...'a a a'].forEach((ch, i) => { if (ch === ' ') return; const first = i === 0, on = first ? E(u, 0.3, 0.6) > 0.5 : false;
        card(100 + i * 28, 110, 40, 40, { rx: 6, text: on ? 'b' : 'a', fs: 20, mono: true, stroke: on ? ACC : GRID }); });
      note(260, 116, '플래그 없으면 줄마다 첫 매칭만', fade(u, 0.6), { fill: INK, 'font-weight': 700 });
      mono(60, 190, "a a a  | sed 's/a/b/g'", { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.8) });
      [0, 2, 4].forEach((i, j) => { const on = E(u, 1.0 + j * 0.2, 1.2 + j * 0.2) > 0.5; card(100 + i * 28, 240, 40, 40, { rx: 6, text: on ? 'b' : 'a', fs: 20, mono: true, stroke: on ? ACC : GRID, s: pop(u, 0.8) }); });
      note(260, 246, 'g = 줄 안의 전부', fade(u, 1.6), { fill: INK, 'font-weight': 700 });
      mono(560, 120, "sed 's/hello/Hi/gI'", { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.5) });
      ['Hello', 'hello', 'HELLO'].forEach((w, i) => { const on = E(u, 1.8 + i * 0.15, 2.0 + i * 0.15) > 0.5; card(600 + i * 110, 180, 100, 40, { rx: 6, text: on ? 'Hi' : w, fs: 18, mono: true, stroke: on ? ACC : GRID, s: pop(u, 1.5) }); });
      note(560, 250, 'I = 대소문자 무시 (GNU sed)', fade(u, 2.2));
      note(60, 360, 'g를 빼먹어 첫 매칭만 바뀌는 실수가 가장 흔하다', fade(u, 2.3), { fill: WARN, 'font-weight': 700, 'font-size': 15 });
      return; }
    if (k === 2) {
      const doc = (x, y, host, hot) => { card(x, y, 260, 110, { rx: 10, stroke: hot ? WARN : GRID }); tx(x - 116, y - 34, 'config.yml', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
        mono(x - 110, y + 2, 'host: ' + host, { 'font-size': 16, fill: hot ? WARN : INK, 'font-weight': hot ? 800 : 400 }); mono(x - 110, y + 30, 'port: 8080', { 'font-size': 16 }); };
      zone(30, 50, 430, 330, "sed 's/localhost/0.0.0.0/' config.yml", { stroke: GRID, color: INK });
      doc(245, 170, 'localhost', false);
      terminal(60, 260, 370, 90, ['host: 0.0.0.0', 'port: 8080'], 2 * E(u, 0.4, 0.9), { lh: 24, fs: 14 });
      note(245, 372, '화면에만 바뀌어 나오고 파일은 그대로', fade(u, 1.0), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700 });
      zone(500, 50, 430, 330, "sed -i 's/localhost/0.0.0.0/' …", { stroke: WARN, color: WARN });
      const m = E(u, 1.3, 1.9); doc(715, 170, m > 0.5 ? '0.0.0.0' : 'localhost', m > 0.5);
      note(715, 300, '파일이 그 자리에서 바뀐다', fade(u, 1.9), { 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, 'font-size': 15 });
      note(715, 330, '되돌릴 수 없으니 먼저 -i 없이 본다', fade(u, 2.2), { 'text-anchor': 'middle' });
      return; }
    if (k === 3) {
      mono(40, 60, "$ sed -i.bak 's/8080/9090/' config.yml", { 'font-size': 16, 'font-weight': 700 });
      const m = E(u, 0.4, 1.0);
      card(200, 150, 260, 90, { rx: 10, stroke: GOOD, text: 'config.yml\nport: ' + (m > 0.5 ? '9090' : '8080'), fs: 16, mono: true });
      card(520, 150, 260, 90, { rx: 10, stroke: GRID, text: 'config.yml.bak\nport: 8080', fs: 16, mono: true, s: pop(u, 0.9) });
      note(370, 230, '원본은 .bak으로 남는다 (WSL 실행)', fade(u, 1.2), { 'text-anchor': 'middle' });
      mono(40, 300, "$ echo \"/usr/local/bin\" | sed 's|/usr|/opt|'", { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.3) });
      if (u > 1.4) swap(60, 352, '/usr/local/bin', '/usr', '/opt', u, 1.6, { fs: 22 });
      note(500, 352, '경로에는 / 대신 | 를 구분자로', fade(u, 2.1), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      return; }
    if (k === 4) {
      mono(40, 60, "$ echo \"name=edgar\" | sed -E 's/^(name)=(.+)$/\\2 → \\1/'", { 'font-size': 15, 'font-weight': 700 });
      const p = fields(140, 140, ['name', '=', 'edgar'], null, { fs: 22, st: (i) => (i === 1 ? { stroke: GRID } : { stroke: i === 0 ? INFO : ACC, fill: i === 0 ? INFOBG : ACCBG, s: pop(u, 0.3 + i * 0.2) }) });
      mono(p.xs[0], 102, '\\1', { 'font-size': 18, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      mono(p.xs[2], 102, '\\2', { 'font-size': 18, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
      fly(p.xs[2], 150, 210, 270, seg(u, 1.1, 1.7), 'edgar', { mono: true, stay: true });
      fly(p.xs[0], 150, 420, 270, seg(u, 1.3, 1.9), 'name', { mono: true, fill: INFO, stay: true });
      mono(315, 276, '→', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      note(560, 160, '괄호로 묶은 부분을 \\1, \\2로 다시 쓴다', fade(u, 0.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(560, 186, '-E = 확장 정규식. 없으면 ( ) { }를 \\ 로 막아야 한다', fade(u, 1.2));
      note(140, 340, '결과 edgar → name (WSL 실행)', fade(u, 2.2));
      return; }
    if (k === 5) {
      const L = [['# comment', 'c'], ['host: 0.0.0.0', 'k'], ['', 'e'], ['port: 9090', 'k']];
      mono(40, 60, "$ sed '/^#/d;/^$/d' config.yml", { 'font-size': 16, 'font-weight': 700 });
      L.forEach(([s, ty], i) => { const y = 110 + i * 50, del = ty !== 'k' && E(u, 0.6 + i * 0.2, 1.0 + i * 0.2);
        card(240, y, 340, 40, { rx: 6, text: s || '(빈 줄)', fs: 16, mono: true, stroke: ty === 'k' ? GOOD : del ? BAD : GRID, color: s ? INK : OFF, op: 1 - 0.7 * (del || 0) });
        if (del > 0.5) cross(430, y, 9); });
      note(40, 330, 'd = 그 줄 지우기. 주석과 빈 줄을 걸러 내는 관용구', fade(u, 1.6), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      card(740, 170, 300, 150, { rx: 12, stroke: INFO, s: pop(u, 1.4), text: "sed -n '5,10p' file\n5~10번째 줄만\n\nsed -n '/ERROR/p' app.log\nERROR가 든 줄만", fs: 14.5 });
      note(40, 360, '-n으로 자동 출력을 끄고 p로 고른 줄만 찍는다', fade(u, 2.0));
      return; }
    // k6 실무 3종
    title('실무에서 손이 가는 세 가지');
    mono(60, 90, "find . -name \"*.py\" -exec sed -i 's/print(/logger.info(/g' {} +", { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.1) });
    if (u > 0.3) swap(80, 130, 'print("start")', 'print(', 'logger.info(', u, 0.4, { fs: 18 });
    mono(60, 200, "sed -E 's/([0-9]{1,3}\\.){3}[0-9]{1,3}/X.X.X.X/g' access.log", { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.9) });
    if (u > 1.0) swap(80, 240, '192.168.1.10 - GET /', '192.168.1.10', 'X.X.X.X', u, 1.2, { fs: 18 });
    mono(60, 310, "sed -i 's/\\r$//' file.txt", { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.7) });
    const cr = E(u, 2.0, 2.4);
    mono(80, 350, 'a', { 'font-size': 18, opacity: fade(u, 1.8) }); card(120, 344, 36, 30, { rx: 4, text: '\\r', fs: 15, mono: true, stroke: BAD, op: 1 - cr, s: pop(u, 1.8) }); card(lerp(160, 120, cr), 344, 36, 30, { rx: 4, text: '\\n', fs: 15, mono: true, stroke: GRID, s: pop(u, 1.8) });
    note(240, 350, '윈도우 줄바꿈 CRLF를 LF로', fade(u, 2.2));
    note(620, 240, '로그 익명화', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); note(620, 130, '파일 일괄 치환', fade(u, 1.0), { fill: INK, 'font-weight': 700 });
  }

  // ---------- 3. awk ----------
  function s3(t, c) { const { k, u, beat } = c;
    if (k === 0) {
      const PS = ['edgar', '1234', '0.0', '0.1', '10432', '5120', 'pts/0', 'Ss', '10:00', '0:00', '/usr/bin/zsh'];
      mono(40, 54, "$ ps aux | awk '{print $1, $2, $11}'", { 'font-size': 16, 'font-weight': 700 });
      const f = fields(30, 120, PS, null, { fs: 14.5, minW: 28, num: true, st: (i) => ([0, 1, 10].includes(i) ? { stroke: ACC, fill: ACCBG, s: pop(u, 0.2 + i * 0.05) } : { s: pop(u, 0.2 + i * 0.05) }) });
      [0, 1, 10].forEach((i, j) => mono(f.xs[i], 168, '$' + (i + 1), { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.9 + j * 0.15) }));
      mono(40, 240, 'edgar 1234 /usr/bin/zsh', { 'font-size': 20, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.4) });
      [['$0', '줄 전체'], ['NF', '필드 수 (여기서 11)'], ['NR', '지금 몇 번째 줄']].forEach(([a, b], i) => { mono(60 + i * 300, 320, a, { 'font-size': 20, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.8 + i * 0.2) }); tx(110 + i * 300, 320, b, { 'font-size': 14.5, opacity: fade(u, 1.8 + i * 0.2) }); });
      note(40, 380, 'ps 한 줄 값은 예시', fade(u, 2.3), { 'font-size': 13.5 });
      return; }
    if (k === 1) {
      mono(40, 60, "$ echo \"   a    b   c\" | awk '{print $1, $2, $3}'", { 'font-size': 15, 'font-weight': 700 });
      const sp = E(u, 0.3, 0.9);
      mono(60, 110, '␣␣␣a␣␣␣␣b␣␣␣c', { 'font-size': 20, fill: MUT, opacity: 1 - sp });
      fields(60, 104, ['a', 'b', 'c'], null, { fs: 20, st: (i) => ({ stroke: ACC, fill: ACCBG, op: sp, s: lerp(0.6, 1, sp) }) });
      note(300, 110, '공백 덩어리 하나를 구분자 하나로 본다', fade(u, 0.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      mono(40, 210, "$ awk -F: '{print $1, $7}' /etc/passwd", { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      if (u > 1.2) fields(40, 260, PW, ':', { fs: 15, st: (i) => (i === 0 || i === 6 ? { stroke: ACC, fill: ACCBG } : { op: 0.4 }) });
      mono(40, 340, 'edgar /bin/bash', { 'font-size': 18, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.0) });
      note(360, 340, '-F로 구분자를 : 나 , 로 바꾼다 (WSL 실행)', fade(u, 2.2));
      return; }
    if (k === 2) {
      mono(40, 54, "$ ps aux | awk '$3 > 50.0 {print $1, $2, $3}'", { 'font-size': 16, 'font-weight': 700 });
      const rows = [['app', '5678', '95.2', 'python worker.py'], ['web', '1111', '3.1', 'nginx'], ['db', '2222', '12.0', 'postgres']];
      card(520, 190, 150, 70, { rx: 12, stroke: ACC, fill: ACCBG, text: '$3 > 50.0', fs: 17, mono: true, color: ACC });
      rows.forEach((r, i) => { const y = 120 + i * 64, ok = +r[2] > 50, m = E(u, 0.4 + i * 0.4, 0.9 + i * 0.4);
        R.spans(40, y, [[r[0] + '  ' + r[1] + '  ', {}], [r[2], { fill: ok ? ACC : WARN, 'font-weight': 800, 'text-decoration': 'underline' }], ['  ' + r[3], {}]], { 'font-size': 16, fill: ok ? INK : MUT, opacity: 1 - 0.5 * m });
        if (m > 0 && m < 1) dot([[360, y - 6], [445, 190]], m, ok ? ACC : OFF, 6);
        if (m >= 1 && !ok) cross(380, y - 6, 8);
        if (m >= 1 && ok) mono(620 + 80, 140, 'app 5678 95.2', { 'font-size': 18, 'font-weight': 800, fill: ACC }); });
      note(40, 340, '{ } 앞의 조건이 참인 줄에만 동작한다', fade(u, 1.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(40, 368, "awk '/ERROR|FATAL/ {print NR\": \"$0}'처럼 정규식도 조건이 된다 (값은 예시)", fade(u, 2.2));
      return; }
    if (k === 3) {
      mono(40, 54, "$ ls -l | awk 'BEGIN {sum=0} {sum+=$5} END {print \"Total:\", sum}'", { 'font-size': 14.5, 'font-weight': 700 });
      card(140, 150, 180, 56, { rx: 10, stroke: INFO, text: 'BEGIN\nsum = 0', fs: 15, s: pop(u, 0.2) });
      const rows = [['-rw-r--r-- 1 e e', '100', 'a'], ['-rw-r--r-- 1 e e', '250', 'b']];
      rows.forEach(([p, v, n], i) => { const y = 130 + i * 50, s = pop(u, 0.5 + i * 0.5);
        mono(300, y, p + ' ', { 'font-size': 15, fill: MUT, opacity: s }); card(300 + 17 * 9 + 34, y - 5, 56, 30, { rx: 5, text: v, fs: 15, mono: true, stroke: ACC, s }); mono(300 + 17 * 9 + 70, y, '… ' + n, { 'font-size': 15, fill: MUT, opacity: s });
        fly(487, y - 5, 780, 150, seg(u, 0.8 + i * 0.5, 1.3 + i * 0.5), '+' + v, { mono: true }); });
      const sum = u < 1.3 ? 0 : u < 1.8 ? 100 : 350;
      card(780, 150, 180, 80, { rx: 12, stroke: ACC, s: pop(u, 0.4) }); tx(780, 132, 'sum', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' });
      mono(780, 168, String(sum), { 'font-size': 30, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      card(480, 300, 360, 56, { rx: 10, stroke: GOOD, text: 'END → Total: 350', fs: 18, mono: true, color: GOOD, s: pop(u, 2.1) });
      note(480, 370, 'BEGIN은 읽기 전 한 번, END는 다 읽은 뒤 한 번 (두 줄짜리 작은 예, WSL 실행)', fade(u, 2.3), { 'text-anchor': 'middle' });
      return; }
    if (k === 4) {
      mono(40, 54, "$ awk '{sum[$1]+=$2} END {for (k in sum) print k, sum[k]}' sales.txt", { 'font-size': 14.5, 'font-weight': 700 });
      const rows = [['apple', 5], ['banana', 3], ['apple', 2]];
      const bucket = { apple: [690, 150], banana: [690, 290] };
      rows.forEach(([n, v], i) => { const y = 130 + i * 70, s = pop(u, 0.2 + i * 0.2);
        card(120, y, 110, 40, { rx: 6, text: n, fs: 16, mono: true, stroke: n === 'apple' ? ACC : INFO, s }); card(220, y, 50, 40, { rx: 6, text: String(v), fs: 16, mono: true, s });
        fly(240, y, bucket[n][0] + 40, bucket[n][1], seg(u, 0.6 + i * 0.45, 1.1 + i * 0.45), '+' + v, { mono: true, fill: n === 'apple' ? ACC : INFO }); });
      const a = u < 1.1 ? 0 : u < 2.0 ? 5 : 7, b = u < 1.55 ? 0 : 3;
      [['apple', a, ACC], ['banana', b, INFO]].forEach(([n, v, col]) => { const [x, y] = bucket[n]; card(x, y, 220, 76, { rx: 12, stroke: col });
        mono(x - 90, y + 6, 'sum["' + n + '"]', { 'font-size': 15, fill: col }); mono(x + 90, y + 8, String(v), { 'font-size': 28, 'font-weight': 800, fill: col, 'text-anchor': 'end' }); });
      note(40, 380, 'SQL의 GROUP BY 한 줄. for-in 순서는 정해져 있지 않다 (gawk·mawk 순서가 달랐다)', fade(u, 2.2));
      return; }
    // k5 다섯 형태
    title('awk는 다섯 형태를 섞어 쓰는 것이 전부');
    [["awk '{print $N}'", 'N번째 컬럼'], ["awk -F: '{…}'", '구분자 바꾸기'], ["awk '/regex/ {…}'", '맞는 줄에만'], ["awk '$N > X {…}'", '조건'], ["awk 'BEGIN{} {} END{}'", '합계 · 평균']].forEach(([a, b], i) => { const y = 76 + i * 46, s = pop(u, 0.2 + i * 0.2);
      mono(90, y, a, { 'font-size': 17, 'font-weight': 800, fill: ACC, opacity: s }); tx(420, y, b, { 'font-size': 15, opacity: s }); });
    terminal(90, 310, 780, 90, ["$ awk '{print $1}' access.log | sort | uniq -c | sort -nr | head", '    523 192.168.1.10   (예시)'], 1 + E(u, 1.4, 1.9), { lh: 26, fs: 14 });
  }

  // ---------- 4. sort / uniq ----------
  const LIST = ['banana', 'apple', 'cherry', 'apple'];
  function rowsAt(items, u, from, to, t0, o) { o = o || {}; const m = E(u, t0, t0 + 0.9);
    items.forEach((s, i) => { const y = lerp(90 + from[i] * 54, 90 + to[i] * 54, m), st = (o.st && o.st(s, i)) || {};
      card(o.x || 200, y, o.w || 200, 42, { rx: 8, text: s, fs: 18, mono: true, stroke: st.stroke || (s === 'apple' ? ACC : GRID), fill: st.fill, op: st.op, s: st.s }); }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) {
      mono(60, 50, '$ cat list.txt', { 'font-size': 16, 'font-weight': 700 });
      LIST.forEach((s, i) => { mono(80, 96 + i * 54, String(i + 1), { 'font-size': 14, fill: MUT }); });
      rowsAt(LIST, u, [0, 1, 2, 3], [0, 1, 2, 3], 0, { st: (s, i) => ({ s: pop(u, 0.2 + i * 0.2), fill: s === 'apple' && u > 1.2 ? ACCBG : null }) });
      if (u > 1.3) { el('path', { d: `M310,144 C360,144 360,252 310,252`, fill: 'none', stroke: ACC, 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }); }
      note(400, 200, 'apple이 2번과 4번 줄에 떨어져 있다', fade(u, 1.4), { fill: INK, 'font-weight': 700, 'font-size': 16 });
      note(400, 228, '이 상태로는 uniq이 중복을 못 찾는다', fade(u, 1.8));
      return; }
    if (k === 1) {
      mono(60, 50, '$ sort list.txt', { 'font-size': 16, 'font-weight': 700 });
      rowsAt(LIST, u, [0, 1, 2, 3], [2, 0, 3, 1], 0.4);
      note(400, 200, '사전순으로 줄을 세우면 같은 값이 붙는다', fade(u, 1.5), { fill: INK, 'font-weight': 700, 'font-size': 16 });
      note(400, 228, '이제 uniq이 일할 수 있다', fade(u, 1.9));
      return; }
    if (k === 2) {
      title('옵션에 따라 순서가 달라진다 (WSL 실행)');
      const col = (x, head, items, t0, hl) => { tx(x, 80, head, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', class: 'mono', opacity: fade(u, t0) });
        items.forEach((s, i) => card(x, 120 + i * 50, 100, 40, { rx: 6, text: s, fs: 17, mono: true, stroke: hl ? ACC : GRID, s: pop(u, t0 + 0.1 + i * 0.1) })); };
      col(150, 'sort', ['1', '10', '2'], 0.2, false); col(380, 'sort -n', ['1', '2', '10'], 0.7, true); col(610, 'sort -h', ['500', '1K', '2M'], 1.2, true);
      note(150, 290, '글자로 비교해 10이 2 앞', fade(u, 0.6), { 'text-anchor': 'middle', fill: WARN, 'font-weight': 700 });
      note(380, 290, '숫자로 비교', fade(u, 1.0), { 'text-anchor': 'middle' }); note(610, 290, '사람 단위 크기', fade(u, 1.5), { 'text-anchor': 'middle' });
      [['-r', '거꾸로'], ['-t: -k3', ': 로 나눈 3번 필드 기준'], ['-u', '정렬 + 중복 제거']].forEach(([a, b], i) => { mono(760, 130 + i * 50, a, { 'font-size': 16, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.8 + i * 0.15) }); tx(760, 152 + i * 50, b, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.8 + i * 0.15) }); });
      return; }
    if (k === 3) {
      zone(30, 50, 430, 330, 'uniq list.txt (정렬 전)', { stroke: GRID, color: INK });
      LIST.forEach((s, i) => card(160, 110 + i * 54, 160, 40, { rx: 8, text: s, fs: 17, mono: true, stroke: s === 'apple' ? ACC : GRID }));
      for (let i = 0; i < 3; i++) { const on = E(u, 0.3 + i * 0.3, 0.6 + i * 0.3); if (on > 0) { el('path', { d: `M245,${112 + i * 54} C275,${112 + i * 54} 275,${166 + i * 54} 245,${166 + i * 54}`, fill: 'none', stroke: MUT, 'stroke-width': 2, opacity: on }); mono(285, 144 + i * 54, '≠', { 'font-size': 18, fill: MUT, opacity: on }); } }
      note(245, 360, '4줄 그대로 (바로 윗줄과만 비교)', fade(u, 1.3), { 'text-anchor': 'middle', fill: WARN, 'font-weight': 700 });
      zone(500, 50, 430, 330, 'sort list.txt | uniq', { stroke: ACC, color: ACC });
      const m = E(u, 1.5, 2.1); ['apple', 'apple', 'banana', 'cherry'].forEach((s, i) => { const y = 110 + (i === 0 ? 0 : i === 1 ? (1 - m) * 54 : (i - m) * 54);
        card(630, y, 160, 40, { rx: 8, text: s, fs: 17, mono: true, stroke: s === 'apple' ? ACC : GRID, op: i === 1 ? 1 - m : 1 }); });
      note(715, 360, 'apple 두 줄이 하나로', fade(u, 2.1), { 'text-anchor': 'middle', fill: ACC, 'font-weight': 700 });
      return; }
    if (k === 4 || k === 5) {
      const rows = [['2', 'apple'], ['1', 'banana'], ['1', 'cherry']], to = k === 5 ? [0, 2, 1] : [0, 1, 2], m = k === 5 ? E(u, 0.4, 1.3) : 0;
      mono(60, 50, k === 4 ? '$ sort list.txt | uniq -c' : '$ sort list.txt | uniq -c | sort -nr', { 'font-size': 16, 'font-weight': 700 });
      rows.forEach(([n, s], i) => { const y = lerp(110 + i * 60, 110 + to[i] * 60, m), cnt = k === 4 ? pop(u, 0.4 + i * 0.25) : 1;
        card(250, y, 160, 44, { rx: 8, text: s, fs: 18, mono: true, stroke: s === 'apple' ? ACC : GRID });
        card(140, y, 56, 44, { rx: 8, text: n, fs: 20, mono: true, stroke: WARN, color: WARN, s: cnt }); });
      if (k === 4) { note(400, 140, '앞에 붙은 개수가 다음 정렬의 열쇠가 된다', fade(u, 1.4), { fill: INK, 'font-weight': 700, 'font-size': 15 }); note(400, 168, '출력: "      2 apple" 꼴 (WSL 실행)', fade(u, 1.7)); }
      else { note(400, 140, '-n 숫자 · -r 큰 것부터 = 빈도순', fade(u, 1.4), { fill: INK, 'font-weight': 700, 'font-size': 15 });
        note(400, 168, '개수가 같으면 줄 전체를 거꾸로 비교해 cherry가 banana 위', fade(u, 1.8));
        mono(400, 230, 'sort | uniq -c | sort -nr', { 'font-size': 20, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.1) }); note(400, 258, '이 한 줄을 통째로 외운다', fade(u, 2.3)); }
      return; }
    // k6 상태 코드 분포
    mono(40, 50, "$ awk '{print $9}' access.log | sort | uniq -c | sort -nr", { 'font-size': 15, 'font-weight': 700 });
    const D = [['200', 3245, GOOD], ['304', 428, INFO], ['404', 52, WARN], ['500', 3, BAD]];
    D.forEach(([code, n, col], i) => { const y = 110 + i * 62; mono(80, y + 14, code, { 'font-size': 20, 'font-weight': 800, fill: col });
      hbar(150, y, 600, n, 3245, { h: 22, col, u: E(u, 0.3 + i * 0.2, 1.2 + i * 0.2), text: n.toLocaleString('en-US') }); });
    note(40, 390, '액세스 로그의 9번째 칸이 상태 코드 (개수는 페이지 예시)', fade(u, 2.0));
  }

  // ---------- 5. jq ----------
  // JSON 나무: nodes [[label, depth, kind]] kind: 'k' key, 'v' value, 'hit'
  function jtree(x, y, nodes, u, hit, o) { o = o || {};
    nodes.forEach(([s, d], i) => { const yy = y + i * 34, h = hit && hit(i);
      mono(x + d * 28, yy, s, { 'font-size': o.fs || 16, fill: h ? ACC : INK, 'font-weight': h ? 800 : 400, opacity: o.op ? o.op(i) : 1 });
      if (h) el('rect', { x: x + d * 28 - 6, y: yy - 20, width: s.length * (o.fs || 16) * 0.6 + 12, height: 28, rx: 5, fill: 'none', stroke: ACC, 'stroke-width': 2 }); }); }
  function s5(t, c) { const { k, u, beat } = c;
    if (k === 0) {
      terminal(40, 50, 430, 120, ['$ jq --version', ['bash: jq: command not found', 'var(--bad)']], 1 + E(u, 0.2, 0.6), { lh: 28, fs: 15 });
      note(40, 200, '기본 설치가 아니다 (이 WSL에도 없었다)', fade(u, 0.7), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      terminal(500, 50, 430, 120, ['$ sudo apt install jq', '$ jq --version', 'jq-1.6   (예시)'], 1 + 2 * E(u, 1.0, 1.8), { lh: 28, fs: 15 });
      note(500, 200, '버전은 배포판마다 다르다', fade(u, 1.9));
      note(40, 300, '컨테이너 이미지에는 대개 없으니 서버에 들어가면 먼저 확인한다', fade(u, 2.2), { fill: INK, 'font-size': 15 });
      return; }
    if (k === 1) {
      mono(40, 60, '{"name":"edgar","age":30}', { 'font-size': 18, 'font-weight': 700 });
      const p = E(u, 0.3, 0.9);
      mono(40, 110, '| jq .', { 'font-size': 16, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.2) });
      jtree(60, 160, [['{', 0], ['"name": "edgar",', 1], ['"age": 30', 1], ['}', 0]], u, null, { op: (i) => fade(u, 0.4 + i * 0.15) });
      mono(520, 110, '| jq .name', { 'font-size': 16, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.2) });
      if (u > 1.3) { el('rect', { x: 60 + 28 - 6, y: 194 - 20, width: 17 * 9.6 + 12, height: 28, rx: 5, fill: 'none', stroke: ACC, 'stroke-width': 2 }); fly(400, 194, 620, 190, seg(u, 1.4, 2.0), '"edgar"', { mono: true, stay: true }); }
      note(40, 340, 'jq . = 들여쓰기해서 보기 (디버깅 첫 수단)', fade(u, 0.9), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(520, 260, '.name = 그 필드만. 문자열이라 따옴표가 붙는다', fade(u, 2.0));
      note(40, 380, 'jq는 이 PC에서 실행하지 못했다. 출력은 jq 문법대로 적은 예시', fade(u, 2.3), { 'font-size': 13.5 });
      return; }
    if (k === 2) {
      mono(40, 50, '$ jq -r .user.address.city user.json', { 'font-size': 16, 'font-weight': 700 });
      const nodes = [['user', 0], ['name: "edgar"', 1], ['address', 1], ['city: "Seoul"', 2]];
      const path = [0, 2, 3], step = Math.floor(E(u, 0.3, 1.6) * 3.99);
      jtree(80, 110, nodes, u, (i) => path.indexOf(i) >= 0 && path.indexOf(i) <= step);
      ['.user', '.address', '.city'].forEach((s, i) => mono(460 + i * 110, 110, s, { 'font-size': 18, 'font-weight': 800, fill: i <= step - 1 || (i === 0 && step >= 0) ? ACC : OFF }));
      const r = E(u, 1.8, 2.3);
      mono(520, 230, r > 0.5 ? 'Seoul' : '"Seoul"', { 'font-size': 32, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.6) });
      note(520, 270, '-r = 따옴표 없는 raw 출력', fade(u, 2.2), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(520, 296, '셸 변수로 받을 때는 늘 -r', fade(u, 2.4));
      return; }
    if (k === 3) {
      mono(40, 50, "$ jq -r '.[].name' users.json", { 'font-size': 16, 'font-weight': 700 });
      card(250, 140, 420, 90, { rx: 12, stroke: GRID }); mono(50, 115, '[', { 'font-size': 20, 'font-weight': 800 }); mono(440, 175, ']', { 'font-size': 20, 'font-weight': 800 });
      [['{"name":"edgar","age":30}', 0], ['{"name":"alice","age":25}', 1]].forEach(([s, i]) => { const m = E(u, 0.5 + i * 0.4, 1.1 + i * 0.4);
        mono(lerp(70, 70, m), lerp(130 + i * 30, 260 + i * 50, m), s, { 'font-size': 15, fill: m > 0.5 ? INFO : INK });
        mono(560, 270 + i * 50, ['edgar', 'alice'][i], { 'font-size': 22, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.4 + i * 0.3) }); grow(330, 266 + i * 50, 540, 266 + i * 50, seg(u, 1.2 + i * 0.3, 1.5 + i * 0.3), ACC); });
      note(560, 160, '.[] = 배열을 원소 하나씩 흘려보낸다', fade(u, 0.8), { fill: INK, 'font-weight': 700, 'font-size': 15 });
      note(560, 186, '.[0].name이면 첫 번째만 (edgar)', fade(u, 1.0));
      return; }
    if (k === 4) {
      mono(40, 50, "$ jq -c '.[] | select(.age > 28)' users.json", { 'font-size': 15, 'font-weight': 700 });
      [['edgar', 30], ['alice', 25]].forEach(([n, a], i) => { const y = 110 + i * 56, ok = a > 28, m = E(u, 0.4 + i * 0.3, 0.8 + i * 0.3);
        card(200, y, 300, 44, { rx: 8, text: `{"name":"${n}","age":${a}}`, fs: 15, mono: true, stroke: ok ? ACC : GRID, op: ok ? 1 : 1 - 0.6 * m });
        if (!ok && m > 0.5) cross(370, y, 8); });
      mono(420, 115, '→ {"name":"edgar","age":30}', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.0) });
      mono(40, 250, "$ jq -c '.[] | {fullname: .name, year: (2026 - .age)}' users.json", { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.3) });
      outL(beat.output).forEach((s, i) => mono(60, 296 + i * 30, s, { 'font-size': 16, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.7 + i * 0.25) }));
      note(520, 310, '2026 − 30 = 1996, 2026 − 25 = 2001', fade(u, 2.1), { fill: INK, 'font-weight': 700 });
      note(520, 336, 'select로 거르고 { }로 다시 조립한다', fade(u, 2.3));
      note(40, 396, '-c = 한 줄씩 출력 (jq를 실행하지 못해 문법대로 적은 예시)', fade(u, 2.4), { 'font-size': 13.5 });
      return; }
    if (k === 5) {
      mono(40, 50, "$ kubectl get pods -o json | jq -r '.items[] | select(.status.phase==\"Running\") | .metadata.name'", { 'font-size': 13.5, 'font-weight': 700 });
      [['nginx-abc', 'Running'], ['api-xyz', 'Running'], ['batch-q1', 'Pending']].forEach(([n, ph], i) => { const y = 120 + i * 70, ok = ph === 'Running', m = E(u, 0.4 + i * 0.35, 0.8 + i * 0.35);
        card(230, y, 340, 54, { rx: 10, stroke: ok ? GOOD : GRID, op: ok ? 1 : 1 - 0.5 * m });
        mono(80, y - 4, '.metadata.name: "' + n + '"', { 'font-size': 14.5, opacity: ok ? 1 : 1 - 0.5 * m }); mono(80, y + 18, '.status.phase: "' + ph + '"', { 'font-size': 14.5, fill: ok ? GOOD : WARN, opacity: ok ? 1 : 1 - 0.5 * m });
        if (ok && m > 0) dot([[400, y], [600, 130 + (i) * 44]], m, GOOD, 6); if (!ok && m > 0.5) cross(420, y, 9); });
      terminal(620, 90, 310, 110, ['nginx-abc', 'api-xyz'], 2 * E(u, 0.9, 1.6), { lh: 28, fs: 16 });
      note(620, 250, 'docker inspect · aws CLI도', fade(u, 2.0), { fill: INK, 'font-weight': 700 }); note(620, 276, '-o json + jq로 다룬다', fade(u, 2.1));
      note(40, 390, 'pod 이름과 상태는 예시', fade(u, 2.3), { 'font-size': 13.5 });
      return; }
    // k6 도구 고르기
    title('데이터 모양에 맞춰 도구를 고른다');
    [['표 · 공백 · 구분자', 'cut / awk', INK], ['JSON', 'jq', ACC], ['YAML', 'yq', INFO], ['XML', 'xq (yq -p xml)', WARN]].forEach(([a, b, col], i) => { const x = 150 + i * 220, s = pop(u, 0.2 + i * 0.3);
      card(x, 140, 190, 110, { rx: 12, stroke: col, s }); tx(x, 128, a, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: s }); mono(x, 162, b, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: col, opacity: s }); });
    terminal(130, 260, 700, 100, ["$ yq '.spec.containers[0].image' deployment.yaml", 'nginx:1.25   (예시)'], 1 + E(u, 1.5, 2.0), { lh: 28, fs: 15 });
    note(480, 392, 'cut/sed/awk + sort/uniq + jq를 파이프로 잇는다', fade(u, 2.3), { 'text-anchor': 'middle', fill: INK, 'font-weight': 700 });
  }

  const quiz = [
    { q: 'echo "   a    b   c" | cut -d" " -f2가 빈 줄을 내는 이유는 무엇인가?',
      o: ['cut은 공백을 구분자로 쓸 수 없어서', '공백 하나하나가 구분자라 2번 필드가 빈 값이어서', '-f2는 두 번째 글자를 뜻해서'], a: 1,
      why: '앞쪽 공백 세 개 사이에 빈 필드가 생긴다. 들쭉날쭉한 공백은 awk가 한 덩어리로 다룬다.' },
    { q: "echo \"a a a\" | sed 's/a/b/'의 결과는 무엇인가?",
      o: ['b b b', 'b a a', 'a a b'], a: 1,
      why: 'g 플래그가 없으면 줄마다 첫 매칭만 바꾼다. s/a/b/g 여야 b b b가 된다.' },
    { q: "awk '{sum[$1]+=$2} END {…}'에 apple 5, banana 3, apple 2를 넣으면 apple의 합은?",
      o: ['5', '2', '7'], a: 2,
      why: '첫 컬럼을 키로 쓰는 연관 배열에 값이 쌓인다. apple은 5+2 = 7, banana는 3이다.' },
    { q: '정렬하지 않은 banana, apple, cherry, apple에 uniq만 쓰면 결과는 어떤가?',
      o: ['네 줄이 그대로 나온다', 'apple이 하나로 줄어 세 줄이 된다', '알파벳순으로 정렬된다'], a: 0,
      why: 'uniq은 바로 윗줄과만 비교한다. apple이 2번·4번에 떨어져 있어 중복으로 보지 못한다.' },
    { q: "jq -r '.[].name'이 하는 일은 무엇인가?",
      o: ['배열의 첫 원소 이름만 뽑는다', '배열 원소를 하나씩 흘려 name을 따옴표 없이 찍는다', '배열의 길이를 센다'], a: 1,
      why: '.[]는 배열을 원소 스트림으로 바꾸고 .name이 각 원소에 적용된다. -r은 따옴표를 뺀다.' },
  ];

  const summary = [
    'cut은 고정된 구분자로 나뉜 줄에서 필드나 글자 위치를 골라낸다.',
    "sed는 줄을 흘려 보내며 s/찾기/바꾸기/로 고치고, -i를 붙이면 파일이 바뀐다.",
    'awk는 공백 덩어리로 필드를 나누고 조건, 합계, 그룹별 합계까지 한 줄에 한다.',
    'uniq은 이웃한 줄만 보니 sort와 짝으로 쓰고, JSON은 jq로 다룬다.',
  ];
  const review = [
    { q: 'ps aux 출력에서 PID만 뽑으려고 cut -d" " -f2를 썼더니 빈 줄만 나온다. 어떻게 바꿀까?',
      o: ["awk '{print $2}'로 바꾼다", 'cut -c2로 바꾼다', "sed 's/ //g'로 공백을 지운 뒤 cut 한다"], a: 0,
      why: 'ps 출력은 공백 개수가 들쭉날쭉하다. awk는 공백 덩어리를 구분자 하나로 보니 $2가 바로 PID다.' },
    { q: '액세스 로그에서 가장 많이 접속한 IP 순위를 보려 한다. 알맞은 파이프는?',
      o: ["awk '{print $1}' access.log | uniq -c | sort -nr", "awk '{print $1}' access.log | sort | uniq -c | sort -nr", "sort -nr access.log | uniq"], a: 1,
      why: 'uniq -c는 이웃한 줄만 세므로 먼저 sort로 같은 IP를 붙여야 한다. 그다음 개수로 sort -nr 한다.' },
    { q: "설정 파일 여러 개에 sed -i 's/8080/9090/g'를 돌리려 한다. 가장 먼저 할 일은?",
      o: ['g 플래그를 빼서 실수를 줄인다', 'awk로 바꿔 같은 치환을 한다', '-i 없이 한 파일에 돌려 화면 출력을 확인한다'], a: 2,
      why: '-i는 파일을 그 자리에서 바꿔 되돌릴 수 없다. 먼저 출력만 보거나 -i.bak으로 원본을 남긴다.' },
  ];

  R.page({ title: '줄을 자르고 바꾸고 세는 도구', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
