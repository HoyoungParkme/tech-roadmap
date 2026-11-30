/* IV-1-2 curl / wget / nc — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 요청·응답 = 봉투(상태 줄 · 헤더 · 본문), 화면에 찍히는 부분만 밝게. nc = 두 터미널 사이의 TCP 선.
 * 종료 코드(0·7·22·28), -v 의 * > < 표시, -d 의 기본 Content-Type, nc -zv 문구는 WSL Ubuntu 에서 localhost 로 확인했다.
 * api.example.com · 10.0.0.42 · 크기·속도는 페이지의 예시 값이다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, pill, banner, grow, fly, dot, zone,
    server, person, browser, cross, check, lock, clock, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG, HL } = C;

  const term = (x, y, w, h, lines, shown, o) => terminal(x, y, w, h, lines, shown, Object.assign({ title: 'bash', fs: 14, lh: 22 }, o || {}));
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {}));
  // 응답(또는 요청) 봉투: rows = [[글, 종류]] 종류 st 상태 줄 · h 헤더 · b 본문. o.lit = 밝게 할 종류들
  function env(x, y, w, rows, o) { o = o || {}; const lh = o.lh || 28, h = rows.length * lh + 46, lit = o.lit || 'st h b', op = o.op ?? 1;
    el('rect', { x, y, width: w, height: h, rx: 10, fill: PANEL, stroke: o.stroke || INK, 'stroke-width': 2, opacity: op });
    el('rect', { x, y, width: w, height: 30, rx: 10, fill: o.head || SOFT, opacity: op }); tx(x + 14, y + 21, o.title || '응답', { 'font-size': 14, 'font-weight': 700, fill: MUT, opacity: op });
    rows.forEach(([s, kd, ro], i) => { ro = ro || {}; const yy = y + 40 + i * lh, on = lit.includes(kd), rop = (ro.op ?? 1) * op;
      if (on && o.mark) el('rect', { x: x + 6, y: yy, width: w - 12, height: lh - 4, rx: 5, fill: kd === 'b' ? ACCBG : kd === 'st' ? INFOBG : WARNBG, opacity: rop });
      mono(x + 16, yy + lh / 2 + 3, s, { 'font-size': ro.fs || 14.5, 'font-weight': kd === 'st' ? 800 : 600, fill: on ? (ro.col || INK) : OFF, opacity: rop, 'text-decoration': ro.strike ? 'line-through' : null }); });
    return h; }
  const API = [860, 120];
  function apiSrv(o) { o = o || {}; server(API[0], API[1], o.name || 'api.example.com', { lamp: o.lamp || GOOD, s: 0.85 }); }
  // 요청이 가고 응답이 돌아오는 한 번
  function roundTrip(u, req, res, o) { o = o || {}; const y = o.y || 110;
    grow(490, y, 790, y, E(u, 0.2, 0.5), GRID, { plain: true, sw: 2 });
    fly(570, y - 18, 770, y - 18, seg(u, o.a ?? 0.3, (o.a ?? 0.3) + 0.7), req, { mono: true });
    fly(770, y + 18, 570, y + 18, seg(u, (o.a ?? 0.3) + 0.8, (o.a ?? 0.3) + 1.5), res, { mono: true, fill: o.resCol || INK }); }
  const RES = [['HTTP/2 200', 'st'], ['content-type: application/json', 'h'], ['content-length: 1234', 'h'], ['{"users":[...]}', 'b']];

  // ---------- 1. curl GET ----------
  function s1(t, c) { const { k, u } = c;
    if (k <= 1) { const i = k === 1; apiSrv(); roundTrip(u, 'GET /users', '200 · 1.2 KB');
      term(20, 40, 440, 210, i ? ['$ curl -i https://api.example.com/users', 'HTTP/2 200', 'content-type: application/json', 'content-length: 1234', '', '{"users":[...]}'] : ['$ curl https://api.example.com/users', '{"users":[...]}'], i ? 1 + 5 * E(u, 1.8, 2.4) : 1 + E(u, 1.8, 2.2));
      env(520, 200, 400, RES, { lit: i ? 'st h b' : 'b', mark: u > 1.8, title: '돌아온 응답', op: fade(u, 1.6) });
      note(20, 300, i ? '-i : 상태 줄 + 헤더 + 본문' : '메서드를 안 적으면 GET', fade(u, 2.0), { fill: ACC });
      sub(20, 330, i ? 'content-type이 기대와 다른지 여기서 잡는다' : '화면에는 본문만 찍힌다', fade(u, 2.3), { 'font-size': 15, 'text-anchor': 'start' });
      if (i) el('rect', { x: 524, y: 268, width: 392, height: 26, rx: 6, fill: 'none', stroke: WARN, 'stroke-width': 2.5, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { apiSrv(); roundTrip(u, 'HEAD /', '200 · 본문 0 B', { resCol: MUT });
      env(520, 200, 400, [['HTTP/2 200', 'st'], ['content-type: ...', 'h'], ['본문 없음 (0 B)', 'b', { strike: true, col: MUT }]], { lit: 'st h', mark: true, title: 'curl -I의 응답', op: fade(u, 1.6) });
      term(20, 40, 440, 200, ['$ curl -v http://127.0.0.1:18484/', '*   Trying 127.0.0.1:18484...', '> GET / HTTP/1.1', '> Host: 127.0.0.1:18484', '< HTTP/1.0 200 OK', '< Server: SimpleHTTP/0.6 ...'], lerp(0, 6, E(u, 0.3, 1.8)), { title: 'WSL · localhost' });
      [['*', '연결 · TLS 과정', MUT], ['>', '내가 보낸 요청', ACC], ['<', '서버가 준 응답', INFO]].forEach(([m, s, col], i) => { mono(30, 290 + i * 32, m, { 'font-size': 20, 'font-weight': 800, fill: col, opacity: fade(u, 1.8 + i * 0.2) }); tx(60, 290 + i * 32, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8 + i * 0.2) }); });
      sub(720, 390, '연결이 의심되면 -v, 형식이 의심되면 -i', fade(u, 2.4), { 'font-size': 15 }); return; }
    if (k === 3) { apiSrv(); roundTrip(u, 'GET /me', '200 · 340 B', { a: 1.6 });
      term(20, 40, 440, 120, ['$ curl -H "Authorization: Bearer eyJ..." \\', '       -H "Accept: application/json" \\', '       https://api.example.com/me'], lerp(0, 3, E(u, 0.2, 1.2)), { fs: 13.5 });
      const rq = [['GET /me', 'st'], ['Authorization: Bearer eyJ...', 'h', { op: fade(u, 0.5), col: ACC }], ['Accept: application/json', 'h', { op: fade(u, 0.9), col: ACC }]];
      env(40, 200, 400, rq, { title: '보내는 요청', mark: true, stroke: ACC });
      note(500, 250, '-H를 쓴 만큼 헤더가 붙는다', fade(u, 1.2));
      sub(500, 284, '인증 토큰은 거의 항상 이렇게 넣는다', fade(u, 1.4), { 'font-size': 15, 'text-anchor': 'start' });
      note(500, 340, '401이면 보낸 토큰과 -i로 본 헤더를 대조', fade(u, 2.2), { fill: WARN }); return; }
    if (k === 4) { mono(30, 50, '따옴표 없이', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.2) });
      const parts = [['curl https://api.example.com/search?q=linux', INK, '이 요청만 나간다'], ['&', BAD, '앞을 백그라운드로'], ['page=2', BAD, '셸 변수 대입']];
      let x = 30; parts.forEach(([s, col, lab], i) => { const w = tw(s, 15), at = 0.3 + i * 0.3;
        el('rect', { x: x - 4, y: 64, width: w + 8, height: 32, rx: 6, fill: i ? BADBG : SOFT, opacity: fade(u, at) });
        mono(x, 86, s, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: fade(u, at) });
        tx(x + w / 2, 122 + (i === 2 ? 26 : 0), lab, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: col, opacity: fade(u, at + 0.2) }); x += w + 18; });
      mono(30, 170, '따옴표로 감싸면', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.2) });
      el('rect', { x: 26, y: 184, width: 560, height: 32, rx: 6, fill: GOODBG, opacity: fade(u, 1.3) });
      mono(30, 206, 'curl "https://api.example.com/search?q=linux&page=2"', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.3) });
      mono(30, 266, '$ curl -s ... | jq .', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.7) });
      el('rect', { x: 30, y: 282, width: 330, height: 40, rx: 6, fill: SOFT, opacity: fade(u, 1.8) * (1 - E(u, 2.1, 2.4)) });
      mono(40, 307, '{"items":[{"id":1,"t":"a"}]}', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8) * (1 - E(u, 2.1, 2.4)) });
      const pj = ['{', '  "items": [', '    { "id": 1, "t": "a" }', '  ]', '}']; pj.forEach((s, i) => mono(620, 250 + i * 26, s, { 'font-size': 14.5, fill: ACC, opacity: fade(u, 2.1 + i * 0.05) }));
      sub(620, 400, '-s : 진행 표시줄을 꺼 파이프를 깨끗이', fade(u, 2.3), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    if (k === 5) { apiSrv(); roundTrip(u, 'GET /users', '200 · 1.2 KB');
      term(20, 40, 440, 110, ['$ curl -o users.json https://api.example.com/users', '(본문은 화면에 안 찍힌다)'], 1 + E(u, 1.8, 2.2), { fs: 13.5 });
      const g = E(u, 1.6, 2.2); el('path', { d: 'M 620 200 Q 620 300 520 320', fill: 'none', stroke: ACC, 'stroke-width': 3, 'stroke-dasharray': `${g * 260} 400`, 'marker-end': g > 0.95 ? 'url(#ra-ahb)' : null });
      card(470, 330, 110, 70, { rx: 6, stroke: ACC, fill: ACCBG, text: 'users.json', fs: 14, mono: true, color: ACC, s: pop(u, 2.0) });
      mono(240, 250, '-o users.json', { 'font-size': 17, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.4) }); sub(240, 278, '이름을 내가 정한다', fade(u, 0.6), { 'font-size': 15 });
      mono(240, 330, '-O', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); sub(240, 358, 'URL 끝의 파일명 그대로', fade(u, 1.2), { 'font-size': 15 }); return; }
    // k6: 옵션 여섯 개
    const O = [['-i', '헤더 포함'], ['-I', '헤더만 (HEAD)'], ['-v', '자세히 (디버깅)'], ['-s', '조용히 (진행 끔)'], ['-H', '헤더 붙이기'], ['-o', '파일로 저장']];
    O.forEach(([o, s], i) => { const cx = 170 + (i % 3) * 310, cy = 110 + Math.floor(i / 3) * 140, sc = pop(u, 0.2 + i * 0.25);
      card(cx, cy, 270, 104, { rx: 14, stroke: i < 2 ? INFO : i < 4 ? WARN : ACC, sw: 2.2, s: sc });
      mono(cx, cy - 6, 'curl ' + o, { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.25) });
      tx(cx, cy + 30, s, { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 0.4 + i * 0.25) }); });
    note(480, 390, '헤더 보기 두 개 · 소리 조절 두 개 · 요청과 출력 두 개', fade(u, 2.2), { 'text-anchor': 'middle' }); }

  // ---------- 2. curl POST ----------
  const BODY = '{"name":"Hong","age":30}';
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { apiSrv(); roundTrip(u, 'POST /api/users', '201 Created', { a: 1.4, resCol: GOOD });
      const rq = [['POST /api/users', 'st', { op: fade(u, 0.2) }], ['Content-Type: application/json', 'h', { op: fade(u, 0.5) }], ['Authorization: Bearer $TOKEN', 'h', { op: fade(u, 0.7) }], [BODY, 'b', { op: fade(u, 1.0), col: ACC }]];
      env(40, 170, 440, rq, { title: '보내는 요청', mark: true, stroke: ACC });
      [['-X POST', 0.2], ['-H 두 번', 0.6], ['-d 본문', 1.0]].forEach(([s, at], i) => pill(90 + i * 150, 120, s, ACC, pop(u, at), { mono: true, fs: 14.5 }));
      note(520, 300, '본문 24 바이트', fade(u, 1.6), { fill: ACC });
      sub(520, 334, 'Content-Type을 빼면 서버가 400을 주기 쉽다', fade(u, 2.1), { 'font-size': 15, 'text-anchor': 'start' }); return; }
    if (k === 1) { mono(30, 56, "$ curl -v -d 'name=hong' http://127.0.0.1:18484/", { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.2) });
      term(20, 76, 600, 150, ['> POST / HTTP/1.1', '> Content-Length: 9', '> Content-Type: application/x-www-form-urlencoded', "< HTTP/1.0 501 Unsupported method ('POST')"], lerp(0, 4, E(u, 0.4, 1.4)), { title: 'WSL · localhost' });
      el('rect', { x: 30, y: 107, width: 70, height: 24, rx: 4, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 1.5) });
      note(650, 120, '-X 없이도 POST로 나간다', fade(u, 1.5), { fill: ACC });
      el('rect', { x: 30, y: 151, width: 470, height: 24, rx: 4, fill: 'none', stroke: WARN, 'stroke-width': 2.5, opacity: fade(u, 1.9) });
      note(30, 270, '-d만 주면 Content-Type이 form-urlencoded다', fade(u, 1.9), { fill: WARN });
      note(30, 302, 'JSON을 보낼 때는 -H "Content-Type: application/json" 을 꼭 같이', fade(u, 2.2));
      sub(30, 346, '501은 python http.server가 POST를 받지 않아서 나온 응답이다', fade(u, 2.4), { 'font-size': 14, 'text-anchor': 'start' }); return; }
    if (k === 2) { card(110, 120, 130, 150, { rx: 8, stroke: ACC, fill: ACCBG, text: 'payload.json\n2.4 MB', fs: 15, mono: true, color: ACC, s: pop(u, 0.2) });
      for (let i = 0; i < 6; i++) dot([[180, 120], [460, 120]], (seg(u, 0.4, 1.8) * 1.4 + i / 6) % 1 * (u > 0.4 && u < 1.9 ? 1 : 0), ACC, 5);
      env(460, 50, 460, [['POST /api/bulk', 'st'], ['Content-Type: application/json', 'h'], ['(payload.json의 내용 2.4 MB)', 'b', { col: ACC }]], { title: 'curl ... -d @payload.json', mark: true, stroke: ACC });
      pill(780, 220, '202 Accepted', GOOD, pop(u, 1.8), { mono: true, fs: 14.5 });
      el('rect', { x: 30, y: 270, width: 900, height: 110, rx: 10, fill: BADBG, opacity: fade(u, 2.0) });
      mono(50, 304, "curl ... -d payload.json      # @ 를 빼먹으면", { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
      mono(50, 344, '본문 = "payload.json" 이라는 12글자 문자열', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.2) }); return; }
    if (k === 3) { env(30, 40, 430, [['POST /login', 'st'], ['Content-Type: application/', 'h'], ['   x-www-form-urlencoded', 'h'], ['user=hong&pass=secret%21%40%23', 'b', { col: ACC }]], { title: '--data-urlencode', mark: true, op: fade(u, 0.2) });
      env(500, 40, 430, [['POST /upload', 'st'], ['Content-Type: multipart/form-data', 'h'], ['--- part: file = photo.jpg', 'b', { col: ACC }], ['--- part: title = My Photo', 'b', { col: ACC }]], { title: '-F', mark: true, op: fade(u, 1.0) });
      note(30, 280, '! @ # 가 %21 %40 %23으로 바뀌어 나간다', fade(u, 0.8), { fill: ACC });
      note(500, 280, '-F "file=@./photo.jpg" 의 @ 가 파일 첨부', fade(u, 1.6), { fill: ACC });
      sub(480, 360, '특수문자가 든 값은 --data-urlencode로 넘겨야 서버가 제대로 받는다', fade(u, 2.2), { 'font-size': 15 }); return; }
    if (k === 4) { const M = [['PUT', '전체를 바꾼다', "-d '{\"age\":31}'"], ['PATCH', '일부만 고친다', "-d '{\"age\":31}'"], ['DELETE', '지운다', '본문 없음']];
      mono(480, 54, '/api/users/42', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, opacity: fade(u, 0.2) });
      M.forEach(([m, s, d], i) => { const cx = 170 + i * 310, at = 0.3 + i * 0.5;
        card(cx, 150, 270, 120, { rx: 14, stroke: i === 2 ? BAD : ACC, sw: 2.2, s: pop(u, at) });
        mono(cx, 130, '-X ' + m, { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: i === 2 ? BAD : ACC, opacity: fade(u, at + 0.1) });
        tx(cx, 164, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, at + 0.2) });
        mono(cx, 192, d, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, at + 0.2) }); });
      pill(480, 280, '204 No Content', GOOD, pop(u, 1.9), { mono: true, fs: 16 });
      sub(480, 330, '성공했지만 돌려줄 본문이 없다는 뜻', fade(u, 2.1), { 'font-size': 15 });
      sub(480, 370, 'PUT과 PATCH 중 무엇을 받는지는 서버 구현을 따른다', fade(u, 2.3), { 'font-size': 15 }); return; }
    if (k === 5) { mono(30, 56, "$ curl -s -o /dev/null -w '%{http_code}\\n' URL", { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.2) });
      env(40, 90, 380, RES, { lit: 'st h b', title: '응답', op: fade(u, 0.3) });
      const g = E(u, 0.9, 1.7); el('ellipse', { cx: 600, cy: 250, rx: 70, ry: 26, fill: INK, opacity: fade(u, 0.7) }); mono(600, 300, '/dev/null', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.7) });
      if (g > 0 && g < 1) card(lerp(230, 600, g), lerp(205, 250, g), 200 * (1 - g * 0.8), 26, { rx: 6, stroke: 'none', fill: OFF, text: g < 0.6 ? '헤더 + 본문' : '', fs: 13.5 });
      card(780, 150, 140, 70, { rx: 10, stroke: GOOD, sw: 2.5, text: '200', fs: 30, mono: true, color: GOOD, s: pop(u, 1.8) });
      sub(780, 210, '화면에 남는 것', fade(u, 1.9), { 'font-size': 14.5 });
      mono(30, 370, 'WSL에서: 있는 파일 → 200, 없는 경로 → 404', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.3) }); return; }
    // k6: --fail 과 종료 코드 (WSL localhost 에서 확인)
    mono(30, 50, '$ curl ... ; echo $?', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.2) });
    const rows = [['200 OK', '', '0', GOOD], ['404 Not Found', '', '0', WARN], ['404 Not Found', '--fail', '22', BAD], ['닫힌 포트', '', '7', BAD], ['응답 없음', '--max-time 1', '28', BAD]];
    tx(60, 92, '받은 것', { 'font-size': 14, fill: MUT, 'font-weight': 700 }); tx(330, 92, '옵션', { 'font-size': 14, fill: MUT, 'font-weight': 700 }); tx(560, 92, '종료 코드', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
    rows.forEach(([r, o, code, col], i) => { const y = 108 + i * 52, at = 0.3 + i * 0.35, hot = i === 1 || i === 2;
      el('rect', { x: 40, y, width: 620, height: 44, rx: 8, fill: hot ? (i === 1 ? WARNBG : BADBG) : PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: fade(u, at) });
      tx(60, y + 28, r, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, at) }); mono(330, y + 28, o, { 'font-size': 14.5, fill: ACC, opacity: fade(u, at) });
      card(600, y + 22, 70, 32, { rx: 8, text: code, fs: 17, mono: true, stroke: col, color: col, s: pop(u, at + 0.2) }); });
    note(700, 160, '기본 curl은 404·500을', fade(u, 1.0), { fill: WARN }); note(700, 188, '받아도 성공(0)으로 끝난다', fade(u, 1.1), { fill: WARN });
    note(700, 250, '--fail이면 22로 실패', fade(u, 1.6), { fill: BAD }); note(700, 278, '→ CI가 실패를 안다', fade(u, 1.7), { fill: BAD });
    sub(480, 395, 'WSL의 localhost에서 실제로 받은 종료 코드', fade(u, 2.3), { 'font-size': 14.5 }); }

  // ---------- 3. wget ----------
  function bar(x, y, w, f, o) { o = o || {}; el('rect', { x, y, width: w, height: 30, rx: 6, fill: SOFT, stroke: GRID });
    if (o.pre) el('rect', { x, y, width: w * o.pre, height: 30, rx: 6, fill: OFF });
    el('rect', { x: x + w * (o.pre || 0), y, width: Math.max(0, w * (f - (o.pre || 0))), height: 30, rx: 6, fill: o.col || ACC }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { const f = E(u, 0.4, 2.2); mono(30, 56, '$ wget https://example.com/release-v2.tar.gz', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.2) });
      mono(30, 110, 'release-v2.tar.gz', { 'font-size': 15, 'font-weight': 700 }); bar(30, 124, 620, f);
      mono(670, 146, Math.round(f * 100) + '%', { 'font-size': 18, 'font-weight': 800, fill: ACC }); mono(760, 146, Math.round(f * 120) + 'M', { 'font-size': 18, 'font-weight': 800 });
      mono(30, 190, '18MB/s', { 'font-size': 15, fill: MUT, opacity: fade(u, 0.6) }); mono(650, 190, f >= 1 ? 'in 7s' : '', { 'font-size': 15, fill: MUT, 'text-anchor': 'end' });
      card(820, 300, 150, 80, { rx: 8, stroke: ACC, fill: ACCBG, text: 'release-v2\n.tar.gz', fs: 14, mono: true, color: ACC, s: pop(u, 2.2) });
      note(30, 290, '원본 파일명 그대로 저장한다', fade(u, 1.0)); note(30, 322, '진행 표시줄이 기본으로 나온다', fade(u, 1.5), { fill: ACC });
      sub(30, 370, '크기·속도는 예시', fade(u, 2.0), { 'text-anchor': 'start' }); return; }
    if (k === 1) { const sw = E(u, 0.3, 0.8);
      mono(30, 52, '$ wget -O latest.tar.gz https://.../release-v2.tar.gz', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.1) });
      mono(40, 96, 'release-v2.tar.gz', { 'font-size': 16, fill: MUT, 'text-decoration': 'line-through', opacity: sw }); grow(230, 90, 300, 90, sw, ACC);
      mono(320, 96, 'latest.tar.gz', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: sw });
      mono(30, 170, '$ wget -c https://example.com/huge.iso', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.9) });
      const pre = 0.45; bar(30, 196, 700, u < 1.0 ? pre * fade(u, 0.9) : lerp(pre, 1, E(u, 1.3, 2.4)), { pre: u < 1.0 ? 0 : pre, col: u < 1.0 ? OFF : ACC });
      tx(30 + 700 * pre / 2, 252, '이미 받은 부분', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(30 + 700 * (pre + 1) / 2, 252, '남은 62 MB만', { 'text-anchor': 'middle', 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.3) });
      pill(840, 211, '206 Partial', INFO, pop(u, 1.3), { mono: true, fs: 14 });
      note(30, 330, '끊긴 파일을 처음부터 다시 받지 않는다', fade(u, 2.2)); return; }
    if (k === 2) { mono(30, 52, '$ wget --tries=5 --timeout=30 https://example.com/file', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.1) });
      for (let i = 0; i < 5; i++) { const at = 0.3 + i * 0.25, ok = i === 2; if (i > 2) { card(80 + i * 90, 110, 70, 44, { rx: 8, dash: '5 4', stroke: GRID, text: (i + 1) + '회', fs: 14, color: OFF, op: fade(u, at) }); continue; }
        card(80 + i * 90, 110, 70, 44, { rx: 8, stroke: ok ? GOOD : BAD, text: (i + 1) + '회', fs: 15, color: ok ? GOOD : BAD, s: pop(u, at) }); }
      sub(260, 160, '최대 5번, 한 번에 30초까지 기다린다 (3회째 성공은 예시)', fade(u, 1.0), { 'font-size': 14 });
      mono(30, 220, '$ wget -b -o wget.log https://example.com/big.tar.gz', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      mono(30, 248, 'Continuing in background, pid 3127.', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.4) });
      card(760, 260, 220, 140, { rx: 8, stroke: INK, s: pop(u, 1.6) }); mono(670, 214, 'wget.log', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.6) });
      ['  50K ....  1%', ' 100K ....  2%', ' 150K ....  3%'].forEach((s, i) => mono(670, 246 + i * 24, s, { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8 + i * 0.2) }));
      mono(30, 310, '$ tail -f wget.log', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      note(30, 360, 'SSH가 끊겨도 받기가 계속된다', fade(u, 2.3)); sub(30, 392, 'pid·진행 수치는 예시', fade(u, 2.4), { 'text-anchor': 'start' }); return; }
    if (k === 3) { const root = [300, 200];
      el('rect', { x: 40, y: 50, width: 160, height: 300, rx: 10, fill: BADBG, opacity: fade(u, 1.5) }); tx(120, 90, '상위 경로 /', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.5) });
      tx(120, 200, '--no-parent', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, class: 'mono', fill: BAD, opacity: fade(u, 1.6) }); cross(120, 250, 12, pop(u, 1.7));
      card(root[0], root[1], 110, 44, { rx: 8, text: '/docs/', fs: 15, mono: true, stroke: ACC, color: ACC, s: pop(u, 0.2) });
      for (let i = 0; i < 6; i++) { const ang = -0.9 + i * 0.36, x = root[0] + 200 * Math.cos(ang) + 40, y = root[1] + 160 * Math.sin(ang), at = 0.4 + i * 0.15;
        grow(root[0] + 56, root[1], x - 30, y, E(u, at, at + 0.3), GRID, { plain: true });
        card(x, y, 60, 30, { rx: 5, text: 'a' + (i + 1) + '.html', fs: 13.5, mono: true, s: pop(u, at + 0.2) }); }
      mono(640, 100, 'href="https://example.com/docs/a1.html"', { 'font-size': 14, fill: MUT, 'text-decoration': u > 2.0 ? 'line-through' : null, opacity: fade(u, 1.6) });
      mono(640, 130, 'href="a1.html"', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 2.0) });
      tx(640, 160, '--convert-links가 로컬에서 동작하게 바꾼다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) });
      mono(640, 260, Math.round(840 * E(u, 0.5, 2.2)) + ' 파일', { 'font-size': 26, 'font-weight': 800 }); mono(640, 296, Math.round(96 * E(u, 0.5, 2.2)) + ' MB', { 'font-size': 18, fill: MUT });
      sub(780, 360, '상대 서버에 부담을 준다. 범위를 좁힌다', fade(u, 2.3), { 'font-size': 14.5 }); return; }
    if (k === 4) { card(110, 180, 150, 230, { rx: 8, stroke: INK, s: pop(u, 0.2) }); mono(50, 92, 'urls.txt', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.2) });
      for (let i = 0; i < 7; i++) mono(52, 122 + i * 30, i < 6 ? 'https://…/' + (i + 1) : '… 12줄', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.3 + i * 0.08) });
      for (let i = 0; i < 4; i++) dot([[190, 120 + i * 50], [330, 180]], seg(u, 0.6 + i * 0.15, 1.3 + i * 0.15), ACC, 6);
      mono(330, 186, 'wget -i urls.txt', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.6) });
      [['--user=hong --password=…', 'Basic 인증'], ['--header="Authorization: Bearer $TOKEN"', '토큰 헤더 (CI 아티팩트 등)']].forEach(([s, l], i) => {
        const y = 290 + i * 56, at = 1.4 + i * 0.4; el('rect', { x: 320, y: y - 24, width: 620, height: 44, rx: 8, fill: SOFT, opacity: fade(u, at) });
        mono(334, y + 4, s, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, at) }); tx(930, y + 4, l, { 'font-size': 14, fill: MUT, 'text-anchor': 'end', opacity: fade(u, at + 0.1) }); }); return; }
    // k5: 역할 분담
    [[250, 'curl', ['API 호출', '헤더·상태 디버깅', '한 줄 만능'], INFO], [710, 'wget', ['큰 파일 다운로드', '-c 이어받기 · 재시도', '--mirror 미러링'], ACC]].forEach(([cx, n, L, col], i) => {
      card(cx, 190, 380, 250, { rx: 16, stroke: col, sw: 2.5, s: pop(u, 0.2 + i * 0.5) });
      mono(cx, 110, n, { 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 800, fill: col, opacity: fade(u, 0.3 + i * 0.5) });
      L.forEach((s, j) => tx(cx, 170 + j * 40, s, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600, opacity: fade(u, 0.5 + i * 0.5 + j * 0.15) })); });
    banner(480, 370, '겹치는 곳이 있어도 강점이 다르다', pop(u, 2.0)); }

  // ---------- 4. nc -l ----------
  function cable(u0, on, o) { o = o || {}; const y = 300; el('circle', { cx: 230, cy: y, r: 12, fill: on ? ACC : PANEL, stroke: on ? ACC : INK, 'stroke-width': 2.5 }); mono(230, y + 34, o.port || ':9999', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 });
    if (u0 > 0) el('line', { x1: lerp(730, 244, u0), y1: y, x2: 716, y2: y, stroke: on ? ACC : GRID, 'stroke-width': 4, 'stroke-dasharray': on ? null : '8 6' });
    el('circle', { cx: 730, cy: y, r: 12, fill: u0 > 0 ? INFO : PANEL, stroke: INFO, 'stroke-width': 2.5, opacity: o.cli ?? 1 }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { term(20, 40, 430, 160, ['$ nc -l 9999', '█'], 1 + (Math.floor(u * 2) % 2), { title: '서버 10.0.0.42' });
      cable(0, false, {}); pill(230, 250, 'LISTEN', GOOD, pop(u, 0.6), { mono: true, fs: 14 });
      mono(500, 90, 'nc -l -p 9999', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.0) }); tx(500, 118, '배포판에 따라 -p가 필요하다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.1) });
      tx(500, 150, '(WSL의 OpenBSD nc는 둘 다 된다)', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.2) });
      note(500, 220, '그 자리에서 TCP 서버가 뜬다', fade(u, 1.6), { fill: ACC }); sub(500, 252, '연결 하나를 받고 끝나는 일회용', fade(u, 2.0), { 'font-size': 15, 'text-anchor': 'start' }); return; }
    if (k === 1) { const cn = E(u, 0.6, 1.2);
      term(20, 40, 430, 160, ['$ nc -l 9999', 'hi', 'hello back'], 1 + E(u, 1.4, 1.6) + E(u, 2.0, 2.2), { title: '서버 10.0.0.42' });
      term(510, 40, 430, 160, ['$ nc 10.0.0.42 9999', 'hi', 'hello back'], 1 + E(u, 1.2, 1.4) + E(u, 2.2, 2.4), { title: '클라이언트' });
      cable(cn, cn >= 1);
      fly(700, 270, 260, 270, seg(u, 1.2, 1.6), 'hi', { mono: true, fill: INFO }); fly(260, 330, 700, 330, seg(u, 1.8, 2.2), 'hello back', { mono: true });
      note(480, 400, '연결되면 방화벽·라우팅에 문제가 없다는 증거', fade(u, 2.3), { 'text-anchor': 'middle' }); return; }
    if (k === 2) { const cn = E(u, 0.3, 0.6), close = E(u, 1.8, 2.2);
      term(20, 40, 430, 140, ['$ nc -l 9999 > got.txt', '$ wc -c < got.txt', '6'], 1 + 2 * E(u, 2.2, 2.5), { title: '서버' });
      term(510, 40, 430, 140, ['$ echo "hello" | nc -N 10.0.0.42 9999', '$'], 1 + E(u, 1.9, 2.1), { title: '클라이언트' });
      cable(close > 0.5 ? 0 : cn, close < 0.5); fly(700, 270, 260, 270, seg(u, 0.7, 1.6), 'hello\\n · 6 B', { mono: true, fill: INFO });
      if (close > 0.5) { cross(480, 300, 12, pop(u, 1.9)); note(480, 360, '보내고 바로 연결을 닫는다', fade(u, 2.0), { 'text-anchor': 'middle', fill: ACC }); }
      sub(480, 400, '-N이 없으면 연결이 안 닫혀 스크립트가 멈춘다 (WSL에서 실제로 멈췄다)', fade(u, 2.3), { 'font-size': 14 }); return; }
    if (k === 3) { term(20, 40, 430, 110, ['$ nc -l 9999 > received.tar.gz'], 1, { title: '서버' }); term(510, 40, 430, 110, ['$ nc 10.0.0.42 9999 < send.tar.gz'], 1, { title: '클라이언트' });
      cable(1, true); for (let i = 0; i < 8; i++) { const f = (t * 0.7 + i / 8) % 1; if (u > 0.3 && u < 2.3) el('rect', { x: lerp(700, 250, f) - 9, y: 291, width: 18, height: 18, rx: 3, fill: ACC }); }
      const mb = Math.round(120 * E(u, 0.3, 2.3)); mono(480, 380, mb + ' / 120 MB', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800 });
      card(120, 220, 160, 40, { rx: 6, text: 'received.tar.gz', fs: 13.5, mono: true, stroke: ACC, color: ACC, op: fade(u, 0.5) });
      card(840, 220, 150, 40, { rx: 6, text: 'send.tar.gz', fs: 13.5, mono: true, stroke: INFO, color: INFO });
      lock(480, 232, false, BAD, pop(u, 1.8)); tx(510, 238, '암호화 · 재시도 없음 → 사내망 임시용', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.9) }); return; }
    if (k === 4) { term(20, 40, 560, 140, ['$ while true; do', '>   echo -e "HTTP/1.1 200 OK\\n\\nHello!" | nc -l -p 8080', '> done'], lerp(0, 3, E(u, 0.2, 0.9)), { title: '서버', fs: 13.5 });
      browser(800, 140, 260, 160, '브라우저', { s: pop(u, 0.9) }); mono(690, 100, 'localhost:8080', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.0) });
      fly(670, 250, 300, 250, seg(u, 1.1, 1.5), 'GET /', { mono: true, fill: INFO }); fly(300, 290, 670, 290, seg(u, 1.6, 2.0), '200 OK · Hello!', { mono: true });
      mono(800, 170, 'Hello!', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: GOOD, opacity: fade(u, 2.0) });
      note(30, 370, '응답 한 번 → nc 종료 → while이 다시 띄운다', fade(u, 2.2)); sub(30, 400, '한 번에 한 명뿐이라 헬스체크 목업 용도', fade(u, 2.4), { 'text-anchor': 'start', 'font-size': 14.5 }); return; }
    if (k === 5) { el('rect', { x: 462, y: 210, width: 36, height: 180, rx: 4, fill: WARNBG, stroke: WARN, 'stroke-width': 2 }); tx(480, 200, '방화벽', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: WARN });
      term(20, 40, 430, 110, ['$ nc -l 9999'], 1, { title: '서버 10.0.0.42' });
      term(510, 40, 430, 130, ['$ nc -zv 10.0.0.42 9999', 'Connection to 10.0.0.42 9999 port [tcp/*] succeeded!'], 1 + E(u, 1.6, 2.2), { title: '클라이언트', fs: 13.5 });
      cable(0, false, {}); dot([[716, 300], [244, 300]], seg(u, 0.4, 1.4), INFO, 8); if (u > 1.4) { el('line', { x1: 244, y1: 300, x2: 716, y2: 300, stroke: GOOD, 'stroke-width': 4 }); check(480, 260, 12, pop(u, 1.4)); }
      note(480, 410, '"방화벽 열렸나요?" 는 말로 묻지 말고 두 줄로 확인한다', fade(u, 2.3), { 'text-anchor': 'middle' }); return; }
    // k6: 컨테이너 · Pod 안에서
    [[250, 'docker exec -it app', 'nc -zv google.com 443', '컨테이너'], [710, 'kubectl exec pod --', 'nc -zv service-name 80', 'Pod']].forEach(([cx, a, b, n], i) => {
      zone(cx - 200, 70, 400, 240, n + ' 의 네트워크 네임스페이스', { fill: i ? INFOBG : ACCBG, op: fade(u, 0.2 + i * 0.6) });
      mono(cx - 180, 140, a, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.6) });
      mono(cx - 180, 172, '  ' + b, { 'font-size': 15, 'font-weight': 700, fill: i ? INFO : ACC, opacity: fade(u, 0.5 + i * 0.6) });
      pill(cx, 250, 'reachable', GOOD, pop(u, 1.0 + i * 0.6), { mono: true, fs: 14 }); });
    note(480, 370, '안에서 친 결과는 그 컨테이너가 보는 네트워크 기준이다', fade(u, 2.2), { 'text-anchor': 'middle' }); }

  // ---------- 5. nc -zv ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { term(20, 40, 920, 110, ['$ nc -zv 10.0.0.42 5432', 'Connection to 10.0.0.42 5432 port [tcp/postgresql] succeeded!'], 1 + E(u, 1.8, 2.3));
      person(90, 270, '나'); R.dbIcon(820, 270, 'postgres :5432', { s: 0.9 });
      [['SYN', 0.4, 1, INFO], ['SYN-ACK', 0.9, -1, GOOD], ['ACK · 바로 닫기', 1.4, 1, INFO]].forEach(([s, at, d, col], i) => {
        const y = 220 + i * 40; fly(d > 0 ? 150 : 740, y, d > 0 ? 740 : 150, y, seg(u, at, at + 0.5), s, { mono: true, fill: col }); });
      note(240, 390, '-z : 데이터 없이 연결만', fade(u, 1.9), { fill: ACC }); note(560, 390, '-v : 결과를 글로', fade(u, 2.1), { fill: ACC }); return; }
    if (k === 1) { const L = [['DNS', 'google.com → IP', GOOD, true], ['TCP 443', '연결 성립', GOOD, true], ['TLS 인증서', 'nc는 보지 않는다', OFF, false]];
      mono(30, 56, '$ nc -zv google.com 443', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.1) });
      L.forEach(([a, b, col, ok], i) => { const cx = 170 + i * 310, at = 0.3 + i * 0.6;
        card(cx, 180, 250, 120, { rx: 14, stroke: col, sw: 2.5, s: pop(u, at), dash: ok ? null : '7 5' });
        tx(cx, 170, a, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: ok ? INK : MUT, opacity: fade(u, at + 0.1) });
        tx(cx, 202, b, { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, at + 0.2) });
        if (i < 2) { check(cx + 100, 132, 11, pop(u, at + 0.4)); grow(cx + 128, 180, cx + 180, 180, E(u, at + 0.4, at + 0.6), MUT); } });
      note(30, 310, 'DNS 실패와 포트 차단을 갈라 볼 수 있다', fade(u, 2.0));
      sub(30, 344, '인증서까지 보려면 openssl s_client나 curl -v', fade(u, 2.3), { 'font-size': 15, 'text-anchor': 'start' }); return; }
    if (k === 2) { mono(30, 52, '$ nc -zv 10.0.0.42 80-90', { 'font-size': 16, 'font-weight': 700 });
      for (let p = 80; p <= 90; p++) { const i = p - 80, at = 0.2 + i * 0.12, op = p === 80, x = 40 + i * 80;
        card(x + 32, 120, 64, 50, { rx: 8, text: String(p), fs: 16, mono: true, stroke: u > at ? (op ? GOOD : BAD) : GRID, fill: u > at ? (op ? GOODBG : BADBG) : PANEL, color: u > at ? (op ? GOOD : BAD) : MUT, s: 1 + R.bump(u, at) }); }
      ['Connection to 10.0.0.42 80 port [tcp/http] succeeded!', 'nc: connect to 10.0.0.42 port 81 (tcp) failed: Connection refused', 'nc: connect to 10.0.0.42 port 82 (tcp) failed: Connection refused', '…'].forEach((s, i) =>
        mono(40, 200 + i * 28, s, { 'font-size': 14, fill: i === 0 ? GOOD : i < 3 ? BAD : MUT, opacity: fade(u, 0.4 + i * 0.3) }));
      pill(260, 340, '1개 열림', GOOD, pop(u, 1.8), { fs: 15 }); pill(440, 340, '10개 refused', BAD, pop(u, 2.0), { fs: 15 });
      sub(700, 340, '문구 형식은 WSL의 OpenBSD nc 기준', fade(u, 2.2), { 'font-size': 14 }); return; }
    if (k === 3) { el('rect', { x: 560, y: 210, width: 30, height: 130, rx: 4, fill: WARNBG, stroke: WARN, 'stroke-width': 2 });
      [['refused', '서버가 바로 거절했다', BAD, 140], ['timed out', '아무 답이 없다', WARN, 290]].forEach(([s, d, col, y], i) => {
        mono(30, y - 50, i ? '$ nc -zv -w 2 unreachable.example 8080' : '$ nc -zv 10.0.0.42 81', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.8) });
        dot([[60, y], [i ? 560 : 760, y]], seg(u, 0.3 + i * 0.8, 0.8 + i * 0.8), INFO, 7);
        if (!i) { if (u > 0.8) el('rect', { x: 760, y: y - 26, width: 120, height: 52, rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 2 }); dot([[760, y], [60, y]], seg(u, 0.8, 1.2), BAD, 7); tx(820, y + 6, '서버', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.8) }); }
        else clock(680, y, 26, E(u, 1.2, 2.1), WARN, '-w 2');
        pill(240, y + 46, s, col, pop(u, i ? 2.1 : 1.2), { mono: true, fs: 14 }); tx(320, y + 51, d, { 'font-size': 14.5, 'font-weight': 700, fill: col, opacity: fade(u, i ? 2.2 : 1.3) }); });
      sub(480, 400, 'UDP(-u)는 답이 없어도 정상일 수 있어 결과를 그대로 믿지 않는다', fade(u, 2.4), { 'font-size': 14.5 }); return; }
    if (k === 4) { term(20, 40, 450, 200, ['$ until nc -z db 5432; do', '>   echo "Waiting for postgres..."; sleep 1', '> done; echo "DB is up!"', 'Waiting for postgres...', 'Waiting for postgres...', 'Waiting for postgres...', ['DB is up!', '#4ade80']], lerp(0, 7, E(u, 0.2, 2.2)), { fs: 13.5, lh: 20 });
      const up = u > 2.0; R.dbIcon(720, 150, up ? 'db:5432 열림' : 'db 기동 중', { stroke: up ? GOOD : OFF, s: 0.9 });
      for (let i = 0; i < 4; i++) { const at = 0.8 + i * 0.35; if (u > at) (i === 3 ? check : cross)(600 + i * 50, 290, 9, 1); }
      sub(675, 330, '1초마다 두드린다', fade(u, 0.9), { 'font-size': 14.5 });
      note(30, 300, 'sleep 10처럼 감으로 기다리지 않는다', fade(u, 2.2)); sub(30, 334, 'docker compose · CI 스크립트의 단골 패턴', fade(u, 2.4), { 'text-anchor': 'start', 'font-size': 15 }); return; }
    if (k === 5) { mono(250, 120, 'telnet host 80', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: MUT, 'text-decoration': 'line-through', opacity: fade(u, 0.2) });
      sub(250, 160, '기본 설치가 아닌 배포판이 많다', fade(u, 0.4), { 'font-size': 15 });
      grow(400, 112, 540, 112, E(u, 0.6, 1.0), ACC);
      mono(700, 120, 'nc -zv host 80', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.9) });
      sub(700, 160, '연결만 보고 바로 끝난다', fade(u, 1.1), { 'font-size': 15 });
      card(480, 280, 560, 80, { rx: 12, stroke: INFO, s: pop(u, 1.6), text: 'HTTP 응답 본문까지 보려면 curl', fs: 18, color: INFO }); return; }
    // k6: 도구 고르기
    const G = [['HTTP API 호출 · 응답 확인', 'curl', INFO], ['큰 파일 · 끊김 재개', 'wget', ACC], ['TCP 포트 점검 · 임시 서버', 'nc', WARN]];
    G.forEach(([q, tool, col], i) => { const y = 80 + i * 90, at = 0.2 + i * 0.5;
      el('rect', { x: 40, y: y - 30, width: 480, height: 60, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: fade(u, at) });
      tx(60, y + 6, q, { 'font-size': 17, 'font-weight': 700, opacity: fade(u, at) }); grow(530, y, 650, y, E(u, at + 0.2, at + 0.5), col);
      card(740, y, 160, 56, { rx: 12, stroke: col, sw: 2.5, text: tool, fs: 24, mono: true, color: col, s: pop(u, at + 0.4) }); });
    sub(480, 370, '사람이 읽기 좋은 HTTP 도구로 httpie(xh)도 있다', fade(u, 2.2), { 'font-size': 15 }); }

  const quiz = [
    { q: 'curl -i와 curl -I의 차이는 무엇인가?',
      o: ['-i는 헤더를 본문 앞에 붙여 보이고, -I는 HEAD로 헤더만 받는다', '-i는 HTTPS, -I는 HTTP 용이다', '-i는 요청 헤더, -I는 응답 헤더를 보인다'], a: 0,
      why: '-i는 상태 줄과 응답 헤더를 본문과 함께 찍고, -I는 메서드를 HEAD로 바꿔 본문 없이(0 B) 헤더만 받는다.' },
    { q: '헬스체크 스크립트에서 404를 받아도 종료 코드가 0 이었다. 실패로 잡히게 하려면 무엇을 붙이나?',
      o: ['-v', '-s', '--fail'], a: 2,
      why: '기본 curl은 HTTP 오류를 받아도 0으로 끝난다. WSL에서 --fail을 붙이자 같은 404가 종료 코드 22가 됐다.' },
    { q: 'wget -c가 하는 일은 무엇인가?',
      o: ['받은 파일을 압축한다', '끊긴 다운로드를 받은 지점부터 이어받는다', '같은 파일을 여러 번 받아 비교한다'], a: 1,
      why: '-c는 이미 받은 부분을 두고 남은 부분(예시의 62 MB)만 요청한다. 서버는 206 Partial Content로 답한다.' },
    { q: 'echo "hello" | nc 10.0.0.42 9999가 끝나지 않고 멈춰 있다. 무엇을 빠뜨렸나?',
      o: ['-N', '-l', '-z'], a: 0,
      why: '-N은 입력이 끝나면 연결을 닫는다. 없으면 상대가 닫을 때까지 연결이 남아 스크립트가 멈춘다.' },
    { q: 'nc -zv로 포트를 두드렸더니 "timed out" 이 나왔다. 가장 그럴듯한 상황은 무엇인가?',
      o: ['서버가 켜져 있고 그 포트가 닫혀 있다', '중간에서 패킷을 조용히 버린다 (방화벽 차단 등)', '포트가 열려 있다'], a: 1,
      why: '닫힌 포트는 서버가 바로 거절해 refused가 나온다. 아무 답이 없어 -w 시간을 넘기면 차단을 먼저 의심한다.' },
  ];
  const summary = [
    'curl은 기본으로 본문만 찍는다. -i로 헤더를, -v로 주고받은 과정을 본다.',
    '-d만 주면 POST가 되지만 형식은 form-urlencoded라서 JSON은 Content-Type을 같이 준다.',
    'curl은 404를 받아도 종료 코드 0이고, --fail을 붙이면 22로 실패한다.',
    '큰 파일과 이어받기는 wget -c, 포트가 열렸는지는 nc -zv로 본다.',
  ];
  const review = [
    { q: 'CI에서 curl https://api/health 단계가 늘 통과하는데 실제 서비스는 500을 내고 있었다. 먼저 고칠 것은?',
      o: ['curl에 -v를 붙인다', 'curl에 --fail을 붙여 HTTP 오류를 종료 코드로 바꾼다', 'wget으로 바꾼다'], a: 1,
      why: '기본 curl은 500을 받아도 0으로 끝나 CI가 성공으로 본다. --fail이면 22로 실패한다.' },
    { q: 'curl -d \'{"name":"Hong"}\' URL로 보냈더니 서버가 JSON을 못 읽었다. 먼저 의심할 것은?',
      o: ['Content-Type이 form-urlencoded로 나갔다', '메서드가 GET으로 나갔다', '본문이 비어 있었다'], a: 0,
      why: '-d는 POST로 보내지만 Content-Type을 application/x-www-form-urlencoded로 붙인다. -H "Content-Type: application/json" 을 같이 줘야 한다.' },
    { q: '앱 서버에서 DB 접속이 안 된다. nc -zv db 5432가 "Connection refused" 를 냈다. 다음으로 볼 것은?',
      o: ['방화벽 규칙부터 연다', 'DB 서버에서 5432가 LISTEN 중인지 ss -tlnp로 본다', 'curl -v로 TLS를 본다'], a: 1,
      why: 'refused는 패킷이 서버까지 가서 거절당한 것이다. 그 포트를 듣는 프로세스가 없거나 다른 주소로 열렸는지부터 본다.' },
  ];

  R.page({ title: 'HTTP · TCP 요청 보내 보기', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
