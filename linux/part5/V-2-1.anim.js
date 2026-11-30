/* V-2-1 bash 스크립트 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 왼쪽은 실제로 도는 줄, 오른쪽은 셸이 들고 있는 변수 표·분기·반복 칸·함수 틀, 아래 터미널은 출력.
 * 출력과 종료 코드는 코드 블록을 WSL Ubuntu(bash 5.3) /tmp/linux-5 에서 실제로 돌린 값. 날짜·시각은 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, bump, tw, tween, card, spans, mono, sub, lbl, pill, banner, grow, fly, dot, zone, terminal, cross, check, lock, kvTable, cells, tokens } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통 ----------
  // 스크립트 줄: hi 줄은 띠가 차오른다
  function script(x, y, lines, u, o) { o = o || {}; const lh = o.lh || 22, w = o.w || 420, hi = o.hi || lines.map((_, i) => i);
    el('rect', { x, y, width: w, height: lines.length * lh + 18, rx: 8, fill: SOFT, stroke: GRID, 'stroke-width': 1.4 });
    lines.forEach((s, i) => { const yy = y + 22 + i * lh, j = hi.indexOf(i), a = j < 0 ? 1 : seg(u, (o.t0 ?? 0.1) + j * (o.dt ?? 0.25), (o.t0 ?? 0.1) + 0.35 + j * (o.dt ?? 0.25));
      if (j >= 0) el('rect', { x: x + 4, y: yy - 15, width: (w - 8) * a, height: lh - 2, rx: 4, fill: ACCBG });
      spans(x + 14, yy, tokens(s), { 'font-size': o.fs || 14, opacity: j < 0 ? 0.55 : 0.3 + 0.7 * a }); }); }
  // 터미널 출력: lines 는 문자열 또는 [글, 색]. t0 부터 dt 간격으로 한 줄씩
  function out(x, y, w, h, lines, u, t0, o) { o = o || {}; terminal(x, y, w, h, lines, clamp((u - t0) / (o.dt || 0.3), 0, lines.length), { title: o.title || 'bash (실행 결과)', fs: 13.5, lh: o.lh || 21 }); }
  const P = (s) => [s, 'var(--panel)'], ER = (s) => [s, '#fca5a5'];
  // 종료 코드 램프
  function rc(cx, cy, code, s) { const ok = code === 0; const g = card(cx, cy, 104, 40, { rx: 20, fill: ok ? GOODBG : BADBG, stroke: ok ? GOOD : BAD, sw: 2, s: s ?? 1 });
    tx(0, 5, '$? = ' + code, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, class: 'mono', fill: ok ? GOOD : BAD }, g); return g; }
  function vt(x, y, w, rows, o) { kvTable(x, y, w, rows, Object.assign({ title: '셸 변수', rh: 30, kw: 120 }, o || {})); }
  const ex = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: op ?? 1 }, a || {}));

  // ---------- 1. 변수 ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { script(20, 20, ['NAME="hong"', 'PORT=8080', '# NAME = "hong"   ← 공백'], u, { hi: [0, 1] });
      vt(500, 20, 420, [['NAME', 'hong', { hot: u > 0.5, op: fade(u, 0.4) }], ['PORT', '8080', { hot: u > 0.8, op: fade(u, 0.7) }]]);
      out(20, 250, 920, 150, ['$ NAME = "hong"', ER('bash: NAME: command not found'), '$ echo $?', P('127')], u, 1.3);
      tx(700, 160, '= 앞뒤에 공백이 있으면', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); tx(700, 186, 'NAME이라는 명령을 찾는다', { 'font-size': 15, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
    if (k === 1) { const R2 = [['"값은 $NAME"', '값은 hong', ACC], ["'값은 $NAME'", '값은 $NAME', WARN]];
      vt(640, 20, 280, [['NAME', 'hong', { hot: true }]]);
      R2.forEach(([a, b, col], i) => { const y = 60 + i * 90, g = seg(u, 0.5 + i * 0.7, 1.0 + i * 0.7);
        mono(40, y, 'echo ' + a, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.7) });
        grow(300, y - 5, 360, y - 5, g, col); mono(380, y, b, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: g });
        tx(40, y + 26, i ? '작은따옴표: 글자 그대로' : '큰따옴표: 변수가 풀린다', { 'font-size': 13.5, fill: MUT, opacity: g }); });
      if (u > 0.9) fly(780, 60, 410, 54, seg(u, 0.6, 1.0), 'hong', { mono: true });
      out(20, 250, 920, 150, ['$ echo "${NAME}_log"', P('hong_log'), '$ echo \'값은 $NAME\'', P('값은 $NAME')], u, 1.6, { dt: 0.25 }); }
    if (k === 2) { script(20, 20, ['NOW=$(date +"%F %T")', 'echo "현재: $NOW"'], u, { hi: [0] });
      card(200, 150, 220, 50, { rx: 10, text: 'date +"%F %T"', fs: 15, mono: true, stroke: INFO, s: pop(u, 0.4) });
      grow(310, 150, 520, 150, seg(u, 0.9, 1.4), INFO); fly(310, 150, 700, 128, seg(u, 1.0, 1.6), '2026-08-31 09:00:00', { mono: true, fill: INFO });
      vt(500, 20, 420, [['NAME', 'hong'], ['PORT', '8080'], ['NOW', u > 1.6 ? '2026-08-31 09:00:00' : '', { hot: u > 1.6 }]]);
      ex(920, 150, '값은 실행 시각 (예시)', fade(u, 1.7), { 'text-anchor': 'end' });
      tx(40, 250, '$( ) 안 명령을 먼저 돌리고, 그 출력을 값으로 넣는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
      mono(40, 290, 'NOW=`date`', { 'font-size': 15, fill: MUT, 'text-decoration': 'line-through', opacity: fade(u, 2.2) }); tx(160, 290, '백틱은 중첩이 어려워 쓰지 않는다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.2) }); }
    if (k === 3) { script(20, 20, ['A=3', 'B=4', 'SUM=$((A + B))', 'let C=A*B'], u, { hi: [2, 3], t0: 0.6, dt: 0.6 });
      vt(500, 20, 420, [['A', '3'], ['B', '4'], ['SUM', u > 1.0 ? '7' : '', { hot: u > 1.0 }], ['C', u > 1.6 ? '12' : '', { hot: u > 1.6 }]]);
      tx(40, 210, '$(( )) 안에서는 $ 없이 이름만 써도 숫자다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.9) });
      out(20, 260, 920, 140, ['$ echo "$SUM"', P('7'), '$ echo "$C"', P('12')], u, 1.0, { dt: 0.35 }); }
    if (k === 4) { vt(20, 20, 440, [['N', '5', { ttl: '-i 정수' }], ['CONST', '42', { ttl: '-r 잠금', ttlCol: BAD }], ['ARR', '(a b c)', { ttl: '-a 배열' }], ['MAP', '[key1]=val1', { ttl: '-A 해시' }]].map((r, i) => [r[0], r[1], Object.assign({ op: fade(u, 0.2 + i * 0.25) }, r[2])]));
      lock(484, 104, true, BAD, pop(u, 0.6));
      cells(520, 50, ['a', 'b', 'c'], { index: true, w: 60, style: (i) => ({ s: pop(u, 0.8 + i * 0.15), stroke: ACC }) }); tx(520, 40, 'ARR', { 'font-size': 14, 'font-weight': 700, class: 'mono' });
      out(20, 230, 920, 170, ['$ declare -r CONST=42; CONST=1', ER('bash: CONST: readonly variable'), '$ echo $?', P('1')], u, 1.4); }
    if (k === 5) { zone(30, 20, 400, 200, '부모 셸', { fill: SOFT }); zone(520, 20, 400, 200, '자식 프로세스 (bash -c …)', { fill: ACCBG, color: ACC });
      mono(60, 80, 'A=1', { 'font-size': 16, 'font-weight': 700 }); mono(60, 120, 'export B=2', { 'font-size': 16, 'font-weight': 700, fill: ACC });
      fly(180, 116, 640, 116, seg(u, 0.5, 1.2), 'B=2', { mono: true, stay: true }); mono(560, 80, 'A=[]', { 'font-size': 16, fill: MUT, opacity: fade(u, 1.2) }); if (u > 1.2) cross(640, 75, 8, 1);
      tx(60, 190, 'export 한 것만 넘어간다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.3) });
      const D = [['${V:-guest}', '비었으면 guest를 쓴다 (대입 없음)'], ['${V:=guest}', '비었으면 guest를 넣고 쓴다'], ['${V:?must set}', '비었으면 에러로 끝낸다']];
      D.forEach(([a, b], i) => { const y = 262 + i * 46, s = seg(u, 1.6 + i * 0.25, 2.0 + i * 0.25); el('rect', { x: 30, y: y - 20, width: 900 * s, height: 36, rx: 6, fill: i === 2 ? BADBG : SOFT });
        mono(46, y + 3, a, { 'font-size': 15, 'font-weight': 700, opacity: s }); tx(230, y + 3, b, { 'font-size': 14, opacity: s }); if (i === 2) mono(910, y + 3, 'bash: V: must set', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'end', opacity: s }); }); }
    if (k === 6) { const S = [...'hello world'];
      cells(60, 60, S, { w: 52, index: true, fs: 16, style: (i) => ({ stroke: i < 5 && u > 1.0 ? ACC : GRID, fill: i < 5 && u > 1.0 ? ACCBG : null, op: u > 1.8 && i < 6 ? 0.25 : 1 }) });
      mono(60, 40, 'STR="hello world"', { 'font-size': 15, 'font-weight': 700 });
      const R3 = [['${#STR}', '11', 0.4], ['${STR:0:5}', 'hello', 1.0], ['${STR#hello }', 'world', 1.8]];
      R3.forEach(([a, b, t0], i) => { const y = 180 + i * 50, s = pop(u, t0); card(330, y, 520, 40, { rx: 8, stroke: i === 1 ? ACC : GRID, s }); mono(110, y + 5, a, { 'font-size': 16, 'font-weight': 700, opacity: s }); mono(420, y + 5, '→ ' + b, { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: s }); });
      tx(480, 360, '외부 명령 없이 변수 확장만으로 자른다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }
  }

  // ---------- 2. if ----------
  // 조건 마름모 → 참/거짓 갈래
  function diamond(cx, cy, s, sc) { const g = R.G(cx, cy, sc ?? 1); el('path', { d: 'M 0 -38 L 150 0 L 0 38 L -150 0 Z', fill: PANEL, stroke: INK, 'stroke-width': 2.2 }, g); tx(0, 5, s, { 'text-anchor': 'middle', 'font-size': 14, class: 'mono', 'font-weight': 700 }, g); return g; }
  function s2(t, c) { const { k, u } = c;
    if (k === 0 || k === 1) { const cond = k === 0 ? '[[ "$USER" == "root" ]]' : '[[ -f /etc/hosts ]]', ok = k === 1;
      diamond(250, 90, cond, pop(u, 0.2)); rc(250, 170, ok ? 0 : 1, pop(u, 0.8));
      grow(250, 192, 150, 260, seg(u, 1.1, 1.5), ok ? ACC : OFF); grow(250, 192, 350, 260, seg(u, 1.1, 1.5), ok ? OFF : ACC);
      card(150, 290, 170, 50, { rx: 10, text: 'then', fs: 15, stroke: ok ? GOOD : GRID, fill: ok ? GOODBG : PANEL, s: pop(u, 1.4) });
      card(350, 290, 170, 50, { rx: 10, text: k === 0 ? 'fi (아무것도 안 함)' : 'else', fs: 14, stroke: ok ? GRID : WARN, s: pop(u, 1.4) });
      tx(560, 70, 'if는 명령의 종료 코드를 본다', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.5) });
      tx(560, 98, '0이면 then, 아니면 else (없으면 fi로)', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.7) });
      out(540, 140, 400, 130, k === 0 ? ['$ echo $USER', P('app   (예시: root가 아닌 계정)'), ['(root가 아니라 출력 없음)', 'var(--off)']] : ['$ bash step2-if.sh', P('/etc/hosts 있음')], u, 1.8); }
    if (k === 2 || k === 3) { const inp = k === 2 ? 'restart' : 'foo', C3 = ['start', 'stop', 'restart'];
      pill(110, 40, '$1 = ' + inp, ACC, pop(u, 0.1), { mono: true, fs: 14 });
      C3.forEach((s, i) => { const y = 100 + i * 70, hit = inp === s, a = 0.4 + i * 0.4, on = u > a;
        card(250, y, 300, 46, { rx: 10, text: (i ? 'elif' : 'if') + ' [[ "$STATUS" == "' + s + '" ]]', fs: 13.5, mono: true, stroke: on ? (hit ? GOOD : BAD) : GRID, fill: hit && on ? GOODBG : PANEL });
        if (on) (hit ? check : cross)(420, y, 9, pop(u, a));
        if (hit && on) { grow(400, y, 560, y, seg(u, a, a + 0.4), GOOD); mono(580, y + 5, 'systemctl ' + s + ' myapp', { 'font-size': 14, fill: GOOD, 'font-weight': 700, opacity: fade(u, a + 0.3) }); } });
      if (k === 3) { const a = 1.6; card(250, 310, 300, 46, { rx: 10, text: 'else → 사용법 + exit 1', fs: 14, stroke: WARN, fill: WARNBG, s: pop(u, a) });
        out(520, 250, 420, 150, ['$ bash step2-if.sh foo', P('사용법: step2-if.sh {start|stop|restart}'), '$ echo $?', P('1')], u, 1.9, { dt: 0.25 }); }
      else tx(600, 320, '위에서부터 처음 참인 하나만 돈다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    if (k === 4) { const O = [['-eq', '5', '=='], ['-lt', '10', '<'], ['-gt', '0', '>'], ['-le', '5', '<='], ['-ge', '5', '>='], ['-ne', '0', '!=']];
      O.forEach(([op, r, m], i) => { const x = 40 + (i % 3) * 300, y = 60 + Math.floor(i / 3) * 70, s = pop(u, 0.2 + i * 0.2);
        card(x + 130, y, 260, 50, { rx: 10, stroke: GOOD, s }); mono(x + 20, y + 5, '[[ 5 ' + op + ' ' + r + ' ]]', { 'font-size': 15, 'font-weight': 700, opacity: s }); tx(x + 230, y + 5, '참', { 'font-size': 15, 'font-weight': 800, fill: GOOD, opacity: s }); });
      card(480, 260, 600, 80, { rx: 10, stroke: BAD, fill: BADBG, s: pop(u, 1.6) });
      mono(200, 252, '[[ 10 < 9 ]]  → 참', { 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.7) });
      tx(200, 280, '< 와 == 는 글자 순서로 비교한다. 숫자는 -lt, -eq', { 'font-size': 14, opacity: fade(u, 1.9) });
      ex(940, 380, 'N=5 · 결과는 실행해서 확인', fade(u, 2.2), { 'text-anchor': 'end' }); }
    if (k === 5) { const R4 = [['[[ -z "$EMPTY" ]]', '비어 있음 → 참', GOOD], ['[[ -n "$NAME" ]]', '값 있음 → 참', GOOD], ['[[ "app.log" == *.log ]]', '글롭 매칭', INFO], ['[[ "10.0.0.1" =~ ^[0-9]+\\.[0-9]+ ]]', '정규식 매칭', INFO]];
      R4.forEach(([a, b, col], i) => { const y = 60 + i * 60, s = seg(u, 0.2 + i * 0.4, 0.6 + i * 0.4); el('rect', { x: 30, y: y - 22, width: 900 * s, height: 44, rx: 8, fill: i < 2 ? SOFT : INFOBG });
        mono(48, y + 5, a, { 'font-size': 15, 'font-weight': 700, opacity: s }); tx(910, y + 5, b, { 'font-size': 14, 'font-weight': 700, fill: col, 'text-anchor': 'end', opacity: s }); check(620, y, 8, s); });
      tx(480, 330, '글롭과 =~ 는 [[ ]] 안에서만 된다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
    if (k === 6) { const F = [['-e', '있다'], ['-f', '보통 파일'], ['-d', '디렉토리'], ['-r', '읽기 가능'], ['-w', '쓰기 가능'], ['-x', '실행 가능'], ['-s', '크기 > 0']];
      F.forEach(([a, b], i) => { const x = 40 + (i % 4) * 225, y = 70 + Math.floor(i / 4) * 100, s = pop(u, 0.2 + i * 0.2);
        card(x + 100, y, 200, 70, { rx: 10, stroke: i < 3 ? ACC : INFO, s }); mono(x + 100, y - 4, a, { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: i < 3 ? ACC : INFO, opacity: s }); tx(x + 100, y + 22, b, { 'font-size': 14, 'text-anchor': 'middle', opacity: s }); });
      tx(480, 320, '배포 스크립트는 시작 전에 파일부터 확인한다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
    if (k === 7) { mono(40, 60, 'mkdir -p /var/log/myapp', { 'font-size': 15, 'font-weight': 700 }); rc(400, 55, 1, pop(u, 0.6));
      grow(470, 55, 540, 55, seg(u, 0.8, 1.1), BAD); mono(560, 60, '|| { echo "권한 없음"; exit 1; }', { 'font-size': 15, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.0) });
      mono(40, 140, '[[ -f config.json ]] && echo "OK" || echo "없음"', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.3) });
      tx(40, 175, '성공하면 && 뒤, 실패하면 || 뒤', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.5) });
      out(20, 220, 920, 180, ['$ bash if_rest.sh   # root가 아닌 계정', ER('mkdir: cannot create directory ‘/var/log/myapp’: Permission denied'), P('권한 없음'), '$ echo $?', P('1')], u, 1.6, { dt: 0.25 }); }
  }

  // ---------- 3. 반복 ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { const L = ['apple', 'banana', 'cherry'], at = Math.min(2, Math.floor(seg(u, 0.4, 2.2) * 3));
      cells(60, 60, L, { w: 130, style: (i) => ({ stroke: i === at ? ACC : GRID, fill: i === at ? ACCBG : null, s: i === at ? 1 + bump(u, 0.4 + i * 0.6) : 1 }) });
      mono(60, 40, 'for fruit in apple banana cherry', { 'font-size': 15, 'font-weight': 700 });
      vt(560, 40, 360, [['fruit', L[at], { hot: true }]], { title: '이번 회차' });
      out(20, 200, 920, 200, ['$ bash step3-loop.sh', P('I like apple'), P('I like banana'), P('I like cherry')], u, 0.4, { dt: 0.6 }); }
    if (k === 1) { mono(40, 50, 'for log in logs/*.log', { 'font-size': 15, 'font-weight': 700 });
      grow(140, 64, 140, 104, seg(u, 0.3, 0.7), ACC); cells(60, 110, ['a.log', 'my app.log'], { w: 160, style: (i) => ({ s: pop(u, 0.7 + i * 0.2), stroke: ACC }) });
      tx(420, 140, '셸이 실제 파일 이름으로 편다', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(60, 210, 'gzip -k "$log"', { 'font-size': 15, class: 'mono', 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.4) }); tx(280, 210, '→ "my app.log" 한 덩어리', { 'font-size': 14, fill: GOOD, opacity: fade(u, 1.4) });
      tx(60, 245, 'gzip -k $log', { 'font-size': 15, class: 'mono', 'font-weight': 700, fill: BAD, opacity: fade(u, 1.8) }); tx(280, 245, '→ "my" 와 "app.log" 두 개로 갈린다', { 'font-size': 14, fill: BAD, opacity: fade(u, 1.8) });
      out(20, 280, 920, 120, ['$ ls logs', P('a.log  a.log.gz  my app.log  my app.log.gz')], u, 2.0); }
    if (k === 2) { mono(40, 50, 'for user in $(cat users.txt)', { 'font-size': 15, 'font-weight': 700 }); cells(60, 70, ['kim', 'lee'], { w: 90, style: (i) => ({ s: pop(u, 0.3 + i * 0.2) }) });
      tx(300, 100, '출력을 공백마다 잘라 돈다', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.6) });
      mono(40, 180, 'for ((i=0; i<5; i++))', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
      cells(60, 200, [0, 1, 2, 3, 4], { w: 56, style: (i) => ({ s: pop(u, 1.2 + i * 0.15), stroke: ACC, fill: ACCBG }) });
      tx(420, 230, '0부터 4까지 5회', { 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 2.0) });
      ex(940, 400, 'useradd는 echo로 바꿔 돌렸다', fade(u, 2.2), { 'text-anchor': 'end' }); }
    if (k === 3) { mono(40, 50, '{1..10}', { 'font-size': 16, 'font-weight': 800 }); cells(60, 70, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { w: 70, gap: 8, style: (i) => ({ s: pop(u, 0.2 + i * 0.08) }) });
      mono(40, 180, '{0..100..10}', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.0) }); cells(60, 200, [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], { w: 64, gap: 6, style: (i) => ({ s: pop(u, 1.1 + i * 0.08), stroke: ACC }) });
      tx(60, 300, '세 번째 값은 증가폭. 10회와 11회다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) }); }
    if (k === 4) { script(20, 20, ['count=0', 'while [[ $count -lt 5 ]]; do', '    echo "count = $count"', '    ((count++))', 'done'], u, { hi: [1, 3], dt: 0.4 });
      const n = Math.min(5, Math.floor(seg(u, 0.4, 2.4) * 6));
      cells(500, 60, [0, 1, 2, 3, 4, 5], { w: 60, style: (i) => ({ stroke: i < n ? ACC : i === 5 && n >= 5 ? BAD : GRID, fill: i < n ? ACCBG : null }) });
      tx(500, 140, 'count', { 'font-size': 14, class: 'mono', fill: MUT }); if (n >= 5) { cross(500 + 5 * 66 + 30, 82, 10, pop(u, 2.2)); tx(860, 140, '5 -lt 5 거짓', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 2.2) }); }
      out(20, 200, 920, 200, ['$ bash step3-loop.sh', P('count = 0'), P('count = 1'), P('count = 2'), P('count = 3'), P('count = 4')], u, 0.4, { dt: 0.4 }); }
    if (k === 5) { const tries = [['000', 0.3], ['000', 0.9], ['200', 1.5]];
      tries.forEach(([code, a], i) => { const x = 120 + i * 260; card(x, 90, 180, 60, { rx: 10, stroke: code === '200' ? GOOD : WARN, s: pop(u, a) });
        mono(x, 86, 'curl → ' + code, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: code === '200' ? GOOD : WARN, opacity: fade(u, a) }); tx(x, 108, code === '200' ? 'break' : 'sleep 1', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, a) });
        if (i < 2) grow(x + 95, 90, x + 165, 90, seg(u, a + 0.3, a + 0.5), MUT); });
      tx(60, 190, '탈출 조건이 없으면 영원히 돈다', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
      out(20, 220, 920, 180, [P('waiting...'), P('waiting...'), ['(세 번째에 200 → break)', 'var(--off)']], u, 0.6, { dt: 0.6, title: 'curl을 흉내 낸 실행 (세 번째에 200)' }); ex(930, 210, '예시: 서버 없이 흉내', fade(u, 0.6), { 'text-anchor': 'end' }); }
    if (k === 6 || k === 7) { if (k === 6) { mono(40, 50, 'urls.txt', { 'font-size': 14, 'font-weight': 700, fill: MUT }); ['https://a.example', '  https://b.example/x y'].forEach((s, i) => { const y = 80 + i * 32; el('rect', { x: 40, y: y - 20, width: 300, height: 28, rx: 4, fill: SOFT }); mono(50, y, s.replace(/ /g, '·'), { 'font-size': 14 }); dot([[340, y - 6], [480, y - 6]], seg(u, 0.4 + i * 0.5, 1.0 + i * 0.5), ACC, 6); });
        card(640, 95, 300, 70, { rx: 10, text: 'while IFS= read -r line', fs: 14, mono: true, stroke: ACC, s: pop(u, 0.2) });
        tx(40, 180, 'IFS= 라서 앞 공백(·)이 그대로 남는다. -r은 \\ 를 그대로 둔다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.5) });
        out(20, 220, 920, 180, ['$ bash step3-loop.sh', P('처리: https://a.example'), P('처리:   https://b.example/x y')], u, 0.8, { dt: 0.5 }); }
      if (k === 7) { zone(30, 20, 420, 180, '바깥 셸: n=0', { fill: SOFT }); zone(500, 20, 430, 180, '파이프 뒤 while = 서브셸', { fill: WARNBG, color: WARN });
        mono(530, 80, 'n=$((n+1))  → 1, 2', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.5) }); grow(500, 150, 300, 150, seg(u, 1.0, 1.5), BAD, { dash: '5 4' }); if (u > 1.5) cross(280, 150, 10, pop(u, 1.5));
        tx(480, 240, '서브셸에서 바꾼 값은 끝나면 사라진다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
        out(20, 270, 920, 130, ['$ n=0; printf "a\\nb\\n" | while read -r x; do n=$((n+1)); done; echo "n=$n"', P('n=0')], u, 1.9, { dt: 0.4 }); } }
    if (k === 8) { const shown = [1, 2, 4, 5, 6];
      cells(40, 70, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { w: 78, gap: 8, style: (i) => { const v = i + 1, a = seg(u, 0.2 + i * 0.2, 0.4 + i * 0.2);
        return { op: v > 7 ? 0.3 : 0.3 + 0.7 * a, stroke: v === 3 ? WARN : v === 7 ? BAD : shown.includes(v) && a > 0 ? GOOD : GRID, fill: shown.includes(v) && a >= 1 ? GOODBG : null, dash: v > 7 ? '4 4' : null }; } });
      tx(40 + 2 * 86 + 39, 150, 'continue', { 'font-size': 14, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', class: 'mono', opacity: fade(u, 0.7) });
      tx(40 + 6 * 86 + 39, 150, 'break', { 'font-size': 14, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', class: 'mono', opacity: fade(u, 1.5) });
      out(20, 200, 920, 200, ['$ bash step3-loop.sh', P('1'), P('2'), P('4'), P('5'), P('6')], u, 0.4, { dt: 0.35 }); }
  }

  // ---------- 4. 함수 ----------
  function fbox(x, y, w, h, title, o) { o = o || {}; el('rect', { x, y, width: w, height: h, rx: 12, fill: o.fill || PANEL, stroke: o.stroke || ACC, 'stroke-width': 2.2, 'stroke-dasharray': o.dash, opacity: o.op ?? 1 }); mono(x + 14, y + 24, title, { 'font-size': 15, 'font-weight': 800, fill: o.stroke || ACC, opacity: o.op ?? 1 }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { fbox(40, 30, 380, 120, 'greet() { … }'); mono(60, 90, 'echo "Hello, $1!"', { 'font-size': 15 });
      fly(700, 60, 220, 90, seg(u, 0.5, 1.2), '"Hong" → $1', { mono: true }); mono(560, 60, 'greet "Hong"', { 'font-size': 16, 'font-weight': 700 });
      tx(560, 100, '괄호 없이 공백으로 넘긴다', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.4) });
      out(20, 200, 920, 200, ['$ bash step4-function.sh', P('Hello, Hong!')], u, 1.3, { dt: 0.4 }); }
    if (k === 1 || k === 7) { const f = k === 1 ? ['add() { … }', 'local result=$(( $1 + $2 ))', 'echo "$result"'] : ['get_user() { … }', '', 'echo "hong"'];
      fbox(40, 30, 420, 140, f[0]); if (f[1]) mono(60, 90, f[1], { 'font-size': 14 }); mono(60, 130, f[2], { 'font-size': 14, fill: ACC, 'font-weight': 700 });
      fly(300, 126, 700, 80, seg(u, 0.6, 1.3), k === 1 ? '7' : 'hong', { mono: true, stay: true });
      mono(560, 50, k === 1 ? 'SUM=$(add 3 4)' : 'ME=$(get_user)', { 'font-size': 16, 'font-weight': 700 });
      vt(560, 120, 360, [[k === 1 ? 'SUM' : 'ME', u > 1.3 ? (k === 1 ? '7' : 'hong') : '', { hot: u > 1.3 }]]);
      tx(40, 230, '값은 echo로 내보내고 $( )로 받는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      tx(40, 260, k === 1 ? 'return으로는 7 같은 값을 못 돌려준다 (종료 코드만)' : '함수 안 echo는 전부 값이 된다. 로그는 >&2로 뺀다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.9) }); }
    if (k === 2) { const A = [['$0', 'step4-function.sh', BAD], ['$1', 'a'], ['$2', 'b'], ['$#', '3'], ['$@', 'a b c (각각)'], ['$*', 'a b c (한 덩어리)']];
      mono(40, 50, 'show_args a b c', { 'font-size': 16, 'font-weight': 700 });
      A.forEach(([a, b, col], i) => { const x = 40 + (i % 3) * 300, y = 100 + Math.floor(i / 3) * 70, s = pop(u, 0.2 + i * 0.2); card(x + 135, y, 270, 52, { rx: 10, stroke: col || ACC, s });
        mono(x + 20, y + 6, a, { 'font-size': 18, 'font-weight': 800, fill: col || ACC, opacity: s }); mono(x + 70, y + 6, b, { 'font-size': 14, opacity: s }); });
      tx(40, 260, '$0은 함수 이름이 아니라 스크립트 이름이다', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) });
      out(20, 290, 920, 110, ['$ f "a b" c   # "$@" 와 "$*" 를 각각 돌면', P('[a b] [c]   <a b c>')], u, 2.0, { dt: 0.3 }); }
    if (k === 3 || k === 4) { const loc = k === 4;
      zone(30, 20, 420, 210, '스크립트 (바깥)', { fill: SOFT }); vt(50, 60, 380, [['NAME', loc ? 'outside' : (u > 1.4 ? 'changed' : 'outside'), { hot: !loc && u > 1.4 }]], { title: '전역 변수' });
      fbox(500, 20, 430, 210, loc ? 'local_demo()' : 'global_demo()', { fill: loc ? ACCBG : PANEL });
      mono(520, 90, loc ? 'local NAME="inside"' : 'NAME="changed"', { 'font-size': 15, 'font-weight': 700, fill: loc ? ACC : BAD });
      if (loc) { vt(520, 120, 380, [['NAME', 'inside', { hot: true, op: fade(u, 0.6) }]], { title: '이 함수 안에서만' }); tx(240, 200, '바깥 값은 그대로', { 'font-size': 14, fill: GOOD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }
      else { grow(560, 100, 300, 88, seg(u, 0.8, 1.4), BAD); tx(240, 200, '함수가 바깥 NAME을 덮어썼다', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }
      out(20, 260, 920, 140, ['$ bash step4-function.sh', P(loc ? 'outside' : 'changed')], u, 1.8); }
    if (k === 5 || k === 6) { const n = k === 5 ? null : 4;
      fbox(40, 30, 420, 170, 'is_even() { … }'); mono(60, 80, 'if (( $1 % 2 == 0 ))', { 'font-size': 14 }); mono(80, 120, 'return 0   # 참', { 'font-size': 14, fill: GOOD, 'font-weight': 700 }); mono(80, 160, 'return 1   # 거짓', { 'font-size': 14, fill: BAD, 'font-weight': 700 });
      if (k === 5) { el('rect', { x: 520, y: 60, width: 380 * E(u, 0.3, 1.2), height: 24, rx: 6, fill: SOFT }); mono(520, 110, '0', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.6) }); mono(900, 110, '255', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', opacity: fade(u, 0.6) });
        tx(710, 150, 'return이 낼 수 있는 값은 종료 코드 0 ~ 255', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
        rc(600, 230, 0, pop(u, 1.4)); tx(670, 236, '= 참 (성공)', { 'font-size': 14, fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.5) }); rc(600, 290, 1, pop(u, 1.7)); tx(670, 296, '= 거짓 (실패)', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.8) }); }
      else { mono(520, 60, 'if is_even 4; then', { 'font-size': 16, 'font-weight': 700 }); rc(600, 120, 0, pop(u, 0.8)); grow(600, 142, 600, 190, seg(u, 1.0, 1.4), GOOD);
        card(600, 220, 160, 46, { rx: 10, text: '짝수', fs: 16, stroke: GOOD, fill: GOODBG, s: pop(u, 1.4) });
        tx(700, 125, '[[ ]] 없이 함수 이름을 그대로', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.6) });
        out(20, 280, 920, 120, ['$ bash step4-function.sh', P('짝수')], u, 1.8); } }
    if (k === 8) { const L = [['log_info  "시작"', 'stdout', GOOD, '[16:26:51] INFO  시작'], ['log_warn  "메모리 80%"', 'stderr', WARN, '[16:26:51] WARN  메모리 80%'], ['log_error "DB 연결 실패"', 'stderr + exit 1', BAD, '[16:26:51] ERROR DB 연결 실패']];
      L.forEach(([a, ch, col, o], i) => { const y = 60 + i * 60, s = seg(u, 0.2 + i * 0.5, 0.6 + i * 0.5); mono(40, y, a, { 'font-size': 15, 'font-weight': 700, opacity: s });
        grow(300, y - 5, 400, y - 5, s, col); pill(480, y - 5, ch, col, s, { mono: true, fs: 13.5 }); mono(580, y, o, { 'font-size': 13.5, fill: col, opacity: s }); });
      ex(930, 250, '시각은 실행 때마다 다르다', fade(u, 1.5), { 'text-anchor': 'end' });
      out(20, 270, 920, 130, ['$ bash step4-function.sh 2>/dev/null; echo $?', P('[16:26:51] INFO  시작'), P('1')], u, 1.8, { dt: 0.3 }); }
  }

  // ---------- 5. set -euo pipefail ----------
  function sw(x, y, name, on, s, d) { const g = card(x, y, 200, 64, { rx: 12, stroke: on ? ACC : GRID, sw: 2.2, fill: on ? ACCBG : PANEL, s });
    el('rect', { x: -80, y: -12, width: 40, height: 24, rx: 12, fill: on ? ACC : OFF }, g); el('circle', { cx: on ? -52 : -68, cy: 0, r: 9, fill: PANEL }, g);
    tx(-28, -4, name, { 'font-size': 15, 'font-weight': 800, class: 'mono', fill: on ? ACC : MUT }, g); tx(-28, 16, d, { 'font-size': 13.5, fill: MUT }, g); }
  function s5(t, c) { const { k, u } = c;
    if (k === 0 || k === 1) { mono(40, 50, 'set -euo pipefail', { 'font-size': 20, 'font-weight': 800 });
      [['-e', '실패하면 멈춤'], ['-u', '없는 변수 = 에러'], ['pipefail', '파이프 중간 실패'], ['-x', '줄마다 출력']].forEach(([a, b], i) => sw(140 + i * 225, 140, a, i < 3 ? u > 0.4 + i * 0.4 : k === 1 && u > 0.6, 1, b));
      if (k === 0) tx(480, 240, '세 가지를 한 줄로 켠다. -x는 꺼 둔다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
      if (k === 1) out(20, 220, 920, 180, ['$ bash -x deploy.sh', ['+ cd /opt/myapp', '#fde68a'], ['+ rsync -av --delete dist/ /var/www/', '#fde68a'], ['(+ 로 시작하는 줄이 stderr로 나온다)', 'var(--off)']], u, 1.0, { title: 'set -x 출력 모양 (명령은 예시)' }); }
    if (k === 2) { [['-e 없음', false, ['$ bash -c \'cd /not-exist; echo "다음 줄 실행됨: $(pwd)"\'', ER('cd: /not-exist: No such file or directory'), P('다음 줄 실행됨: /tmp/linux-5/bash')]], ['set -e', true, ['$ bash -c \'set -e; cd /not-exist; echo "안 보여야 함"\'', ER('cd: /not-exist: No such file or directory'), '$ echo $?', P('1')]]].forEach(([n, on, L], i) => {
        tx(40, 40 + i * 190, n, { 'font-size': 15, 'font-weight': 800, fill: on ? GOOD : BAD });
        out(20, 52 + i * 190, 920, 160, L, u, 0.2 + i * 1.0, { dt: 0.3, lh: 22 }); });
      if (u > 0.9 && u < 2.6) tx(920, 40, 'rm -rf * 였다면 엉뚱한 곳이 지워진다', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 0.9) }); }
    if (k === 3) { [['-u 없음', ['$ USER_DIR=/opt/app; echo "rm -rf $USR_DIR/*"', P('rm -rf /*')]], ['set -u', ['$ set -u; USER_DIR=/opt/app; echo "rm -rf $USR_DIR/*"', ER('bash: USR_DIR: unbound variable')]]].forEach(([n, L], i) => {
        tx(40, 40 + i * 190, n, { 'font-size': 15, 'font-weight': 800, fill: i ? GOOD : BAD }); out(20, 52 + i * 190, 920, 140, L, u, 0.2 + i * 1.0, { dt: 0.4 }); });
      tx(920, 40, '오타 하나가 루트 삭제로 번진다 (실험은 echo로)', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 0.8) }); }
    if (k === 4) { const S3 = [['cat /no/huge.log', 1], ['grep ERROR', 1], ['head', 0]];
      S3.forEach(([n, code], i) => { const x = 160 + i * 300; card(x, 80, 240, 50, { rx: 10, text: n, fs: 15, mono: true, stroke: code ? BAD : GOOD, s: pop(u, 0.2 + i * 0.2) }); mono(x, 130, 'exit ' + code, { 'font-size': 14, 'text-anchor': 'middle', fill: code ? BAD : GOOD, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.2) }); if (i < 2) grow(x + 122, 80, x + 176, 80, 1, MUT); });
      mono(40, 190, 'PIPESTATUS = 1 1 0', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.1) });
      rc(560, 185, 0, pop(u, 1.3)); tx(625, 190, '기본: 마지막 head의 것', { 'font-size': 14, opacity: fade(u, 1.3) }); rc(560, 240, 1, pop(u, 1.8)); tx(625, 245, 'pipefail: 중간 실패도 실패', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.8) });
      out(20, 280, 920, 120, ['$ cat /no/huge.log | grep ERROR | head; echo "status=$?"', P('status=0   (pipefail을 켜면 status=1)')], u, 2.1, { dt: 0.3 }); }
    if (k === 5) { mono(40, 60, 'set -e; count=0', { 'font-size': 16, 'font-weight': 700 });
      mono(40, 110, '((count++))', { 'font-size': 18, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.3) }); tx(220, 110, '식의 값이 0 → 종료 코드 1 → 스크립트 끝', { 'font-size': 14, fill: BAD, opacity: fade(u, 0.6) }); rc(820, 104, 1, pop(u, 0.8));
      mono(40, 180, 'count=$((count + 1))', { 'font-size': 18, 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.3) }); tx(330, 180, '대입은 늘 0이라 안전', { 'font-size': 14, fill: GOOD, opacity: fade(u, 1.5) }); rc(820, 174, 0, pop(u, 1.5));
      out(20, 230, 920, 170, ["$ bash -c 'set -e; count=0; ((count++)); echo \"여기 옴\"'; echo $?", P('1'), "$ bash -c 'set -e; count=0; count=$((count + 1)); echo \"안전 count=$count\"'", P('안전 count=1')], u, 1.7, { dt: 0.25 }); }
    if (k === 6) { const st = u < 0.6 ? 0 : u < 1.4 ? 1 : 2;
      card(170, 80, 260, 70, { rx: 10, stroke: ACC, s: pop(u, 0.1) }); mono(170, 76, 'TMP=$(mktemp -d)', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 700 }); tx(170, 98, '/tmp/tmp.XXXX (예시)', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
      card(500, 80, 260, 70, { rx: 10, stroke: WARN, s: pop(u, 0.5) }); mono(500, 86, 'trap cleanup EXIT', { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 700, fill: WARN });
      if (st >= 1) { card(820, 80, 200, 70, { rx: 10, stroke: BAD, s: pop(u, 0.6) }); tx(820, 86, '에러로 끝나도', { 'font-size': 14, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700 }); }
      if (st >= 2) { grow(720, 120, 560, 180, seg(u, 1.4, 1.8), WARN); card(500, 200, 260, 50, { rx: 10, text: 'cleanup → rm -rf "$TMP"', fs: 14, mono: true, stroke: GOOD, s: pop(u, 1.8) }); }
      out(20, 260, 920, 140, ["$ bash -c 'set -e; trap cleanup EXIT; trap cleanup ERR; false'", P('정리 중...'), P('정리 중...   ← ERR까지 걸면 두 번 돈다')], u, 2.0, { dt: 0.25 }); }
    if (k === 7 || k === 8) { const L = ['#!/usr/bin/env bash', 'set -euo pipefail', "IFS=$'\\n\\t'", '', 'readonly SCRIPT_DIR="$(cd "$(dirname …)" && pwd)"', 'readonly LOG_FILE="/var/log/myapp/$(date +%F).log"', 'log() { echo "[$(date +%T)] $*" | tee -a "$LOG_FILE"; }', '', 'main() {', '    log "시작"', '    log "끝"', '}', 'main "$@"'];
      script(20, 14, L, u, { hi: k === 7 ? [0, 1, 2, 4, 5, 6] : [8, 9, 10, 11, 12], lh: 21, w: 560, fs: 13.5, dt: 0.2 });
      if (k === 7) [['shebang', 0], ['안전 모드', 1], ['단어는 줄·탭에서만 자른다', 2], ['바뀌지 않을 경로는 잠근다', 4]].forEach(([s, r], i) => { tx(600, 36 + r * 21 + 4, '← ' + s, { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.4) }); });
      if (k === 8) { tx(600, 36 + 12 * 21 + 4, '← 유일한 진입점', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.2) });
        out(600, 40, 340, 150, ['$ bash step5-set-e.sh', P('[16:26:51] 시작'), P('[16:26:51] 끝'), P('정리 중...')], u, 1.4, { dt: 0.3, title: '실행 (LOG_FILE은 /tmp로)' }); } }
    if (k === 9) { out(20, 30, 920, 170, ['$ shellcheck deploy.sh', P('In deploy.sh line 7:'), P('rm -rf $TMP/*'), ['       ^--^ SC2086 (info): Double quote to prevent globbing and word splitting.', '#fde68a']], u, 0.3, { dt: 0.4, title: 'shellcheck 출력 모양 (예시 · 이 PC에는 설치돼 있지 않다)' });
      [['따옴표 빠짐', 'SC2086'], ['[ 와 [[ 혼용', ''], ['쓰지 않는 변수', 'SC2034']].forEach(([a, b], i) => { const s = pop(u, 1.4 + i * 0.3); card(170 + i * 310, 280, 280, 60, { rx: 10, stroke: ACC, s }); tx(170 + i * 310, 276, a, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: s }); if (b) mono(170 + i * 310, 298, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: s }); });
      tx(480, 370, '통과해야 운영에 올린다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) }); }
  }

  const quiz = [
    { q: 'NAME = "hong" 처럼 = 양쪽에 공백을 넣고 실행하면 bash는 무엇을 하는가?',
      o: ['NAME에 hong을 넣는다', 'NAME이라는 명령을 찾다가 command not found를 낸다', '공백을 무시하고 경고만 낸다'], a: 1,
      why: '공백이 있으면 대입이 아니라 명령 실행이다. 실제로 돌리면 "NAME: command not found" 가 나오고 종료 코드는 127 이었다.' },
    { q: 'bash의 if가 then으로 갈지 정하는 기준은 무엇인가?',
      o: ['조건 명령의 종료 코드가 0 인지', '조건 결과가 문자열 "true" 인지', '조건 안 숫자가 0보다 큰지'], a: 0,
      why: 'if는 뒤에 오는 명령의 종료 코드를 본다. [[ ]]도 명령이라 참이면 0을 돌려준다.' },
    { q: 'printf "a\\nb\\n" | while read -r x; do n=$((n+1)); done 뒤 바깥에서 echo $n을 하면? (처음 n=0)',
      o: ['2', '0', '1'], a: 1,
      why: '파이프 뒤 while은 서브셸에서 돈다. 그 안에서 바꾼 n은 끝나면 사라져 실행 결과도 n=0 이었다.' },
    { q: '함수 안에서 local 없이 NAME="changed" 를 하면 바깥 NAME은 어떻게 되는가?',
      o: ['그대로 남는다', '빈 값이 된다', 'changed로 바뀐다'], a: 2,
      why: 'bash 변수는 기본이 전역이다. local을 붙여야 함수 안에서만 유효하다.' },
    { q: 'set -e를 켠 스크립트에서 count=0 다음 ((count++)) 줄은 어떻게 되는가?',
      o: ['count가 1이 되고 다음 줄로 간다', '식의 값이 0이라 종료 코드 1, 스크립트가 거기서 끝난다', '문법 오류로 실행 전에 멈춘다'], a: 1,
      why: '(( ))는 식의 값이 0이면 종료 코드 1을 낸다. 후위 증가는 증가 전 값 0을 돌려주므로 set -e가 멈춘다.' },
  ];

  const summary = [
    '변수는 = 양쪽에 공백 없이 대입하고, 꺼낼 때는 "$NAME" 처럼 큰따옴표로 감싼다.',
    'if와 while은 명령의 종료 코드를 본다. 0이면 참이고 [[ ]]도 명령이다.',
    '함수는 값을 echo로 내보내고 $( )로 받는다. 안에서 쓰는 변수는 local로 가둔다.',
    'set -euo pipefail은 실패, 없는 변수, 파이프 중간 실패에서 스크립트를 멈춘다.',
  ];
  const review = [
    { q: '배포 스크립트에서 cd가 실패했는데 다음 줄 rm -rf * 가 그대로 돌았다. 맨 위에 먼저 넣을 것은?',
      o: ['set -e', 'set -x', "IFS=$'\\n\\t'"], a: 0,
      why: '기본 bash는 실패해도 다음 줄로 간다. -e가 있으면 cd 실패에서 바로 끝나 rm까지 가지 않는다.' },
    { q: '로그 파일 이름에 공백이 있는데 for f in *.log 안의 gzip $f가 파일을 못 찾는다. 고칠 곳은?',
      o: ['for를 while로 바꾼다', 'gzip "$f" 처럼 큰따옴표로 감싼다', 'set -u를 켠다'], a: 1,
      why: '따옴표가 없으면 "my app.log" 가 my와 app.log 두 낱말로 갈린다. 큰따옴표가 한 덩어리로 지킨다.' },
    { q: '함수가 계산 결과를 돌려주도록 return 42를 썼더니 $(func)가 비어 있다. 어떻게 고치는가?',
      o: ['return 다음에 exit를 붙인다', 'local로 결과를 선언한다', 'echo 42로 출력하고 $(func)로 받는다'], a: 2,
      why: 'return은 종료 코드만 바꾸고 아무것도 출력하지 않는다. 값은 echo로 내보내야 $( )가 잡는다.' },
  ];

  R.page({ title: 'bash 스크립트', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
