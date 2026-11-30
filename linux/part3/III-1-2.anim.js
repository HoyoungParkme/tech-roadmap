/* III-1-2 시그널 + kill — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, lock, terminal, snippet, person } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공용 도우미 ----------
  // 시그널 봉투: 번호 + 이름
  function env(cx, cy, num, name, col, s) { if ((s ?? 1) <= 0.02) return; const g = R.G(cx, cy, s ?? 1), w = tw(num + ' ' + name, 15) + 34;
    el('rect', { x: -w / 2, y: -17, width: w, height: 34, rx: 5, fill: col, stroke: 'none' }, g);
    el('path', { d: `M${-w / 2},-17 L0,2 L${w / 2},-17`, fill: 'none', stroke: PANEL, 'stroke-width': 1.5, opacity: 0.6 }, g);
    tx(0, 6, num + ' ' + name, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: PANEL, class: 'mono' }, g); }
  // 봉투가 경로를 따라 날아감
  function envFly(route, u, num, name, col) { if (u <= 0 || u >= 1) return; const segs = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1])), tot = segs.reduce((a, b) => a + b, 0);
    let d = E(u, 0, 1) * tot, i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
    const k = segs[i] ? d / segs[i] : 0; env(lerp(route[i][0], route[i + 1][0], k), lerp(route[i][1], route[i + 1][1], k), num, name, col); }
  // 프로세스 상자. o.handler: 왼쪽 귀(핸들러) 표시, o.dead, o.stop, o.s
  function proc(cx, cy, pid, name, o) { o = o || {}; const s = o.s ?? 1; if (s <= 0.02) return; const col = o.dead ? OFF : o.col || INK;
    const g = R.G(cx, cy, s, o.op);
    el('rect', { x: -85, y: -42, width: 170, height: 84, rx: 12, fill: o.dead ? SOFT : PANEL, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': o.dead ? '6 5' : null }, g);
    tx(0, -12, 'PID ' + pid, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: col, class: 'mono' }, g);
    tx(0, 14, name, { 'font-size': 14, 'text-anchor': 'middle', fill: o.dead ? OFF : MUT, 'font-weight': 600 }, g);
    if (o.handler) { el('rect', { x: -112, y: -20, width: 30, height: 40, rx: 6, fill: o.handlerOff ? SOFT : ACCBG, stroke: o.handlerOff ? OFF : ACC, 'stroke-width': 2 }, g);
      tx(-97, 6, 'H', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: o.handlerOff ? OFF : ACC }, g); }
    if (o.stop) { el('rect', { x: 60, y: -36, width: 6, height: 18, fill: WARN }, g); el('rect', { x: 70, y: -36, width: 6, height: 18, fill: WARN }, g); }
    return g; }
  function kernelBand(x, w, op) { el('rect', { x, y: 30, width: w, height: 360, rx: 14, fill: INFOBG, opacity: op ?? 1 });
    tx(x + w / 2, 56, '커널', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO, opacity: op ?? 1 }); }
  function shellBox(cx, cy, s, o) { o = o || {}; card(cx, cy, 150, 70, { rx: 12, s, fill: INK, stroke: 'none' });
    if ((s ?? 1) > 0.5) { mono(cx - 58, cy + 5, '$', { 'font-size': 18, 'font-weight': 800, fill: ACC }); mono(cx - 38, cy + 5, o.cmd || 'kill 1234', { 'font-size': 14, fill: PANEL }); }
    if (o.label !== false) tx(cx, cy + 56, o.label || '셸', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle' }); }

  // ---------- 1. SIGTERM ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { const L = ['kill 1234', 'kill -15 1234', 'kill -TERM 1234', 'kill -SIGTERM 1234'];
      L.forEach((s, i) => { const y = 90 + i * 64, sc = pop(u, 0.2 + i * 0.2);
        card(150, y, 230, 46, { rx: 10, s: sc, fill: i ? PANEL : ACCBG, stroke: i ? GRID : ACC });
        mono(150, y + 5, '$ ' + s, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: i ? INK : ACC, opacity: sc > 0.5 ? 1 : 0 });
        grow(268, y, 430, 186, E(u, 0.9 + i * 0.1, 1.3 + i * 0.1), i ? OFF : ACC, { plain: true }); });
      env(500, 186, 15, 'SIGTERM', ACC, pop(u, 1.4));
      envFly([[500, 186], [740, 186]], seg(u, 1.9, 2.5), 15, 'SIGTERM', ACC);
      proc(820, 186, 1234, '받는 프로세스', { s: pop(u, 0.4), handler: true });
      tx(500, 250, '번호를 안 적으면 15번', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.6) });
      sub(500, 274, '네 줄은 모두 같은 명령', fade(u, 1.8), { 'font-size': 14.5 });
      return; }
    if (k === 1) { kernelBand(400, 160);
      shellBox(150, 130, pop(u, 0.1));
      envFly([[230, 130], [480, 130], [480, 130], [690, 130]], seg(u, 0.2, 1.1), 15, 'SIGTERM', ACC);
      const hit = u > 1.1; proc(800, 130, 1234, hit ? '핸들러 실행 중' : 'app', { handler: true, col: hit ? ACC : INK, dead: u > 2.5 });
      const L = ['진행 중 요청 끝내기', 'DB 커넥션 close', '캐시 flush', '임시 파일 정리'];
      L.forEach((s, i) => { const y = 214 + i * 38, a = 1.2 + i * 0.3, done = u > a + 0.25;
        el('rect', { x: 680, y: y - 15, width: 240, height: 30, rx: 6, fill: done ? GOODBG : SOFT, opacity: fade(u, a - 0.1) });
        tx(714, y + 5, s, { 'font-size': 14.5, fill: done ? GOOD : MUT, 'font-weight': 700, opacity: fade(u, a - 0.1) });
        if (done) check(696, y, 7); });
      pill(480, 360, '정리 다 하고 스스로 exit 0', GOOD, pop(u, 2.5), { fs: 15 });
      tx(150, 240, '커널이 시그널을 전달만 하고', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.8) });
      tx(150, 264, '끝내는 건 앱 자신이다', { 'font-size': 14.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.0) });
      return; }
    if (k === 2) { // 핸들러 있음 / 없음 (WSL 실행 결과)
      zone(20, 24, 440, 330, '핸들러 없음', { fill: SOFT });
      zone(500, 24, 440, 330, '핸들러 등록', { fill: ACCBG, color: ACC });
      snippet(40, 52, ['import time', 'time.sleep(100)'], { op: fade(u, 0.2), w: 400 });
      snippet(520, 52, ['def handler(signum, frame):', '    print("SIGTERM 받음 -> cleanup")', '    sys.exit(0)', 'signal.signal(signal.SIGTERM, handler)'], { op: fade(u, 0.3), w: 400, fs: 13.5 });
      env(240, 186, 15, 'SIGTERM', ACC, pop(u, 0.7)); env(720, 210, 15, 'SIGTERM', ACC, pop(u, 0.9));
      const a = E(u, 1.1, 1.6);
      if (a > 0) { proc(240, 270, 'python3', '기본 동작: 바로 종료', { dead: true, s: a }); }
      if (a > 0) { proc(720, 290, 'python3', 'cleanup 후 종료', { col: GOOD, s: a, handler: true }); }
      mono(240, 340, 'exit 143', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.9) });
      mono(720, 346, 'exit 0', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 2.0) });
      sub(480, 400, 'WSL Ubuntu에서 python3로 실행한 결과', fade(u, 2.2)); return; }
    if (k === 3) { // systemctl / docker 의 대기 시간
      const x0 = 200, W = 640, X = (s) => x0 + (W * s) / 90;
      el('line', { x1: x0, y1: 330, x2: x0 + W, y2: 330, stroke: MUT, 'stroke-width': 1.8 });
      [0, 10, 30, 60, 90].forEach((s) => { el('line', { x1: X(s), y1: 330, x2: X(s), y2: 336, stroke: MUT }); mono(X(s), 354, s + '초', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); });
      const rows = [['systemctl stop', 90, 'TimeoutStopSec'], ['docker stop', 10, '-t로 변경'], ['k8s 파드 삭제', 30, 'grace period']];
      rows.forEach(([n, s, d], i) => { const y = 90 + i * 76, g = E(u, 0.3 + i * 0.4, 1.4 + i * 0.4);
        tx(30, y + 6, n, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.2 + i * 0.4) });
        el('circle', { cx: X(0), cy: y, r: 8, fill: ACC, opacity: fade(u, 0.3 + i * 0.4) });
        el('rect', { x: X(0) + 8, y: y - 6, width: Math.max(0, (X(s) - X(0) - 16) * g), height: 12, rx: 6, fill: WARNBG, stroke: WARN, 'stroke-width': 1.2 });
        if (g > 0.98) { el('circle', { cx: X(s), cy: y, r: 8, fill: BAD }); mono(X(s) + (s === 90 ? -12 : 14), y - 14, 'SIGKILL', { 'font-size': 13.5, 'font-weight': 800, fill: BAD, 'text-anchor': s === 90 ? 'end' : 'start' }); }
        mono(X(0) + 14, y - 14, 'SIGTERM', { 'font-size': 13.5, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.4 + i * 0.4) });
        tx(X(s) + (s === 90 ? 0 : 90), y + 30, s + '초 기다림 · ' + d, { 'font-size': 13.5, fill: MUT, 'text-anchor': s === 90 ? 'end' : 'start', opacity: fade(u, 1.2 + i * 0.4) }); });
      banner(480, 395, 'SIGTERM 먼저, 시간이 지나도 살아 있으면 SIGKILL', pop(u, 2.3)); return; }
    // k === 4 : kill 0 은 전달 성공일 뿐
    terminal(20, 30, 420, 200, ['$ kill 1234', '$ echo $?', '0', '$ kill -0 1234; echo $?', '0      # 아직 살아 있다'], lerp(0, 5, E(u, 0.2, 1.6)), { fs: 15 });
    proc(700, 110, 1234, u < 2.0 ? '정리하는 중…' : '종료', { handler: true, dead: u >= 2.0, col: ACC });
    if (u > 2.0) cross(700, 110, 16, pop(u, 2.0));
    terminal(500, 200, 440, 110, ['$ kill -0 1234; echo $?', '1      # 이제 없다'], lerp(0, 2, E(u, 2.1, 2.6)), { fs: 15 });
    tx(230, 270, 'kill의 0 = "전달했다"', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.0) });
    tx(230, 298, '"죽었다" 가 아니다', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
    sub(480, 380, 'kill -0은 시그널 없이 살아 있는지만 본다 (WSL 실행 결과: 살아 있으면 0, 없으면 1)', fade(u, 2.4)); }

  // ---------- 2. SIGKILL ----------
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { kernelBand(380, 180);
      shellBox(140, 200, 1, { cmd: 'kill -9 1234' });
      envFly([[220, 200], [470, 200]], seg(u, 0.2, 0.9), 9, 'SIGKILL', BAD);
      env(470, 200, 9, 'SIGKILL', BAD, u > 0.9 && u < 1.4 ? 1 : 0);
      const gone = E(u, 1.4, 2.0);
      proc(780, 200, 1234, 'app', { handler: true, handlerOff: u > 1.0, s: 1 - gone * 0.15, dead: gone > 0.5 });
      if (u > 1.0) cross(683, 200, 12, pop(u, 1.0));
      if (u > 1.0) tx(683, 250, '핸들러 건너뜀', { 'font-size': 14, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle' });
      grow(560, 200, 692, 200, E(u, 1.2, 1.5), BAD);
      tx(470, 270, '앱을 거치지 않고 커널이 바로 끝낸다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      mono(780, 290, 'exit 137', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.1) });
      sub(780, 316, '= 128 + 9', fade(u, 2.2)); return; }
    if (k === 1) { // 15 와 9 비교 + 락 파일 실험
      const rows = [['핸들러 실행', 1, 0], ['정리 코드', 1, 0], ['파일 flush', 1, 0], ['DB 커넥션 close', 1, 0]];
      tx(380, 52, 'SIGTERM 15', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' }); tx(560, 52, 'SIGKILL 9', { 'font-size': 16, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' });
      rows.forEach(([n], i) => { const y = 92 + i * 46, a = 0.3 + i * 0.3;
        el('rect', { x: 60, y: y - 20, width: 580, height: 38, rx: 6, fill: i % 2 ? PANEL : SOFT, opacity: fade(u, a - 0.1) });
        tx(80, y + 5, n, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, a - 0.1) });
        check(380, y, 9, pop(u, a)); cross(560, y, 9, pop(u, a + 0.12)); });
      zone(670, 40, 270, 220, 'WSL 실험: 락 파일', { fill: SOFT });
      mono(690, 96, "trap '정리; rm app.lock' TERM", { 'font-size': 13.5, opacity: fade(u, 1.4) });
      mono(690, 132, 'kill -TERM → 락 지워짐', { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.7) });
      mono(690, 168, 'kill -KILL → 락 남음', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) });
      mono(690, 204, 'trap … KILL은 무시됨', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
      banner(480, 330, '-9는 확실히 끝내는 대신 뒷정리를 포기한다', pop(u, 2.5)); return; }
    if (k === 2) { // Z 와 D 는 -9 도 안 듣는다
      const bounce = (cx, a) => { const p = seg(u, a, a + 0.9); if (p <= 0) return; const x = p < 0.5 ? lerp(cx - 250, cx - 110, p * 2) : lerp(cx - 110, cx - 170, (p - 0.5) * 2); env(x, 170, 9, 'SIGKILL', BAD, p < 1 ? 1 : 0.6); };
      zone(20, 24, 450, 300, 'Z 좀비: 이미 죽은 껍데기', { fill: SOFT, color: BAD });
      zone(490, 24, 450, 300, 'D: 커널 안에서 IO 대기', { fill: BADBG, color: BAD });
      proc(360, 170, 9999, '[defunct]', { dead: true }); bounce(360, 0.3);
      proc(830, 170, 4321, 'NFS 읽는 중', { col: BAD }); lock(745, 170, true, BAD, 1); bounce(830, 0.8);
      tx(245, 280, '해결: 부모를 정리한다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(715, 280, '해결: 장치 복구, 대개 재부팅', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      banner(480, 380, '-9가 안 먹으면 ps -o stat부터 본다', pop(u, 2.3)); return; }
    if (k === 3) { // stop_app: TERM → 1초씩 10번 확인 → KILL
      mono(40, 50, 'stop_app 1234', { 'font-size': 17, 'font-weight': 800, fill: ACC });
      env(110, 140, 15, 'SIGTERM', ACC, pop(u, 0.2));
      const n = Math.floor(lerp(0, 10, E(u, 0.5, 2.0)));
      for (let i = 0; i < 10; i++) { const x = 230 + i * 52, on = i < n;
        el('circle', { cx: x, cy: 140, r: 18, fill: on ? WARNBG : SOFT, stroke: on ? WARN : GRID, 'stroke-width': 2 });
        mono(x, 145, String(i + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: on ? WARN : OFF, 'font-weight': 700 }); }
      tx(490, 196, 'kill -0으로 1초마다 확인 (최대 10초)', { 'font-size': 15, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 0.6) });
      env(820, 140, 9, 'SIGKILL', BAD, pop(u, 2.1));
      tx(820, 196, '그래도 살아 있으면', { 'font-size': 14.5, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.1) });
      tx(480, 270, '중간에 kill -0이 실패하면(이미 끝났으면) 바로 return 0', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      banner(480, 350, '정중하게 → 기다림 → 최후의 -9', pop(u, 2.5)); return; }
    // k === 4 : 관리 도구가 대신 한다
    const T = [['systemctl stop myapp', 'TimeoutStopSec 90초'], ['docker stop mycontainer', '기본 10초'], ['pkill -TERM -f "python.*worker"', '패턴으로 TERM']];
    T.forEach(([a, b], i) => { const y = 80 + i * 92, s = pop(u, 0.2 + i * 0.4);
      card(480, y, 820, 72, { rx: 12, s, stroke: i < 2 ? ACC : GRID, fill: i < 2 ? ACCBG : PANEL });
      if (s > 0.5) { mono(90, y + 6, '$ ' + a, { 'font-size': 16, 'font-weight': 700, fill: i < 2 ? ACC : INK });
        if (i < 2) { const xs = 640; ['TERM', '대기', 'KILL'].forEach((w, j) => { pill(xs + j * 90, y - 10, w, j === 2 ? BAD : j ? WARN : ACC, pop(u, 0.5 + i * 0.4 + j * 0.15), { fs: 13.5 }); }); tx(730, y + 24, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }
        else tx(860, y + 6, b, { 'font-size': 14, fill: MUT, 'text-anchor': 'end' }); } });
    tx(480, 380, '운영에서는 -9를 직접 치기 전에 관리 도구부터', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }

  // ---------- 3. SIGHUP ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { // 터미널 끊김
      R.browser(110, 160, 150, 100, '내 노트북', {});
      const cut = u > 0.9;
      el('line', { x1: 190, y1: 160, x2: cut ? 300 : 430, y2: 160, stroke: INK, 'stroke-width': 3 });
      if (cut) { el('line', { x1: 340, y1: 160, x2: 430, y2: 160, stroke: OFF, 'stroke-width': 3, 'stroke-dasharray': '6 6' }); cross(320, 160, 13, pop(u, 0.9)); tx(320, 130, 'SSH 끊김', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' }); }
      zone(440, 40, 500, 300, '서버', { fill: SOFT });
      proc(570, 160, 'bash', '로그인 셸', { col: u > 1.6 ? OFF : INK, dead: u > 1.9 });
      envFly([[340, 100], [570, 100]], seg(u, 1.0, 1.6), 1, 'SIGHUP', WARN);
      proc(820, 160, 'python', '셸의 잡', { dead: u > 2.4 });
      envFly([[660, 220], [820, 220]], seg(u, 1.8, 2.4), 1, 'SIGHUP', WARN);
      tx(690, 280, '기본 동작은 종료', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.4) });
      sub(480, 390, 'Hang UP: 원래는 "전화선이 끊겼다" 는 신호', fade(u, 0.4), { 'font-size': 14.5 }); return; }
    if (k === 1) { // 데몬은 reload 로 쓴다 + trap 실험
      proc(220, 150, 1000, 'nginx: master', { handler: true, col: ACC });
      envFly([[40, 60], [130, 120]], seg(u, 0.2, 0.8), 1, 'SIGHUP', WARN);
      const r = E(u, 0.9, 1.9), cx = 420, cy = 150;
      el('rect', { x: cx - 40, y: cy - 50, width: 80, height: 100, rx: 6, fill: PANEL, stroke: INK, 'stroke-width': 2 });
      [0, 1, 2, 3].forEach((i) => el('line', { x1: cx - 26, y1: cy - 30 + i * 18, x2: cx + 26 - (i % 2) * 14, y2: cy - 30 + i * 18, stroke: i < Math.round(r * 4) ? ACC : OFF, 'stroke-width': 4 }));
      tx(cx, cy + 74, 'nginx.conf 다시 읽기', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      grow(310, 150, 376, 150, E(u, 0.8, 1.0), ACC);
      tx(220, 250, 'PID 1000 그대로', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 1.8) });
      zone(540, 40, 400, 250, 'WSL: 셸 스크립트도 trap으로 같은 일', { fill: SOFT });
      mono(556, 96, "trap 'echo HUP 받음: 설정 다시 읽기' HUP", { 'font-size': 13.5, opacity: fade(u, 1.2) });
      mono(556, 136, '$ kill -HUP <pid>', { 'font-size': 14, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.5) });
      mono(556, 168, 'HUP 받음: 설정 다시 읽기', { 'font-size': 14, opacity: fade(u, 1.8) });
      mono(556, 200, 'STAT S+ (살아 있음)', { 'font-size': 14, fill: GOOD, 'font-weight': 700, opacity: fade(u, 2.0) });
      banner(480, 360, '종료 대신 reload. 표준이 아니라 관례다', pop(u, 2.4)); return; }
    if (k === 2) { // nginx -t 후 HUP
      terminal(20, 30, 460, 120, ['$ sudo nginx -t', 'nginx: configuration test successful'], lerp(0, 2, E(u, 0.2, 1.0)), { fs: 14.5 });
      if (u > 1.0) check(460, 120, 12, pop(u, 1.0));
      const C3 = ['sudo kill -HUP 1000', 'sudo nginx -s reload', 'sudo systemctl reload nginx'];
      C3.forEach((s, i) => { const y = 210 + i * 56, sc = pop(u, 1.2 + i * 0.25);
        card(220, y, 380, 44, { rx: 10, s: sc, stroke: GRID }); mono(220, y + 5, '$ ' + s, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: sc > 0.5 ? 1 : 0 });
        grow(412, y, 640, 270, E(u, 1.6 + i * 0.15, 2.0 + i * 0.15), WARN, { plain: i !== 1 }); });
      proc(750, 270, 1000, 'nginx: master', { col: ACC });
      env(750, 180, 1, 'SIGHUP', WARN, pop(u, 2.2));
      tx(750, 360, '셋 다 같은 일', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      tx(720, 80, '문법 검증은 건너뛰지 않는다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.1) }); return; }
    if (k === 3) { // 무중단 worker 교체
      proc(480, 70, 1000, 'master (그대로)', { col: ACC, s: 0.85 });
      const nw = E(u, 0.8, 1.4), old = E(u, 1.6, 2.4);
      [[200, '1001'], [340, '1002']].forEach(([x, p], i) => { proc(x, 230, p, old > 0.9 ? '종료' : '옛 설정', { dead: old > 0.9, s: 0.8, op: 1 - old * 0.4 });
        for (let j = 0; j < 3; j++) dot([[x - 220 + 140 * 0, 230 + (j - 1) * 20], [x - 70, 230 + (j - 1) * 20]], (t * 0.5 + j / 3) % 1 * (1 - old), OFF, 5); });
      [[620, '1003'], [760, '1004']].forEach(([x, p]) => { proc(x, 230, p, '새 설정', { col: GOOD, s: 0.8 * nw }); });
      grow(480, 106, 620, 190, nw, GOOD); grow(480, 106, 760, 190, nw, GOOD);
      tx(270, 320, '처리 중인 요청을 끝내고 빠진다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.6) });
      tx(690, 320, '새 요청은 여기로', { 'font-size': 14.5, 'text-anchor': 'middle', fill: GOOD, 'font-weight': 700, opacity: fade(u, 1.3) });
      banner(480, 380, 'master는 그대로, worker만 교체: 다운타임 0', pop(u, 2.4)); return; }
    // k === 4 : 내 잡 지키기 — WSL 실험 결과
    tx(40, 44, '터미널이 끊길 때(셸에 SIGHUP) 각 잡은?', { 'font-size': 16, 'font-weight': 800 });
    tx(40, 68, 'WSL Ubuntu, 가짜 터미널(script) 안의 대화형 bash에서 실행', { 'font-size': 13.5, fill: MUT });
    const J = [['sleep 1000 &', false], ['nohup sleep 1001 &', true], ['sleep 1002 & disown', true], ['sleep 1003 & disown -h', true]];
    J.forEach(([s, live], i) => { const y = 112 + i * 56, a = 0.3 + i * 0.3, res = u > 1.6;
      card(260, y, 420, 44, { rx: 10, s: pop(u, a), stroke: res ? (live ? GOOD : BAD) : GRID, fill: res ? (live ? GOODBG : BADBG) : PANEL });
      mono(70, y + 5, '$ ' + s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, a + 0.1) });
      envFly([[900, y], [490, y]], seg(u, 1.0 + i * 0.05, 1.6 + i * 0.05), 1, 'HUP', WARN);
      if (res) { (live ? check : cross)(500, y, 10, pop(u, 1.6 + i * 0.1)); tx(530, y + 5, live ? '살아남음' : '죽음', { 'font-size': 15, 'font-weight': 800, fill: live ? GOOD : BAD }); } });
    tx(620, 358, 'exit로 나가면? (huponexit 꺼짐) 넷 다 살아 있었다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.3) });
    tx(780, 300, 'tmux는 셸째로 떼어 둔다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 2.1) }); }

  // ---------- 4. kill 실전 ----------
  const SIGS = ['HUP', 'INT', 'QUIT', 'ILL', 'TRAP', 'ABRT', 'BUS', 'FPE', 'KILL', 'USR1', 'SEGV', 'USR2', 'PIPE', 'ALRM', 'TERM', 'STKFLT', 'CHLD', 'CONT', 'STOP', 'TSTP'];
  function sigGrid(u, o) { o = o || {}; SIGS.forEach((s, i) => { const n = i + 1, x = 70 + (i % 5) * 120, y = 70 + Math.floor(i / 5) * 76, hot = (o.hot || []).includes(n), sc = o.pop ? pop(u, 0.1 + i * 0.05) : 1;
      card(x + 50, y, 108, 58, { rx: 8, s: sc, stroke: hot ? (o.col && o.col(n)) || ACC : GRID, fill: hot ? ((o.bg && o.bg(n)) || ACCBG) : PANEL, sw: hot ? 2.4 : 1.4 });
      if (sc > 0.5) { mono(x + 10, y - 8, String(n), { 'font-size': 14, 'font-weight': 800, fill: hot ? (o.col && o.col(n)) || ACC : MUT });
        mono(x + 50, y + 16, s, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': hot ? 800 : 400, fill: hot ? INK : MUT }); }
      if (o.shield && sc > 0.5) { const no = n === 9 || n === 19; if (no) cross(x + 92, y - 10, 7, pop(u, 1.2)); else el('path', { d: `M${x + 86},${y - 20} h12 v8 q0,8 -6,11 q-6,-3 -6,-11 z`, fill: GOOD, opacity: fade(u, 0.6 + i * 0.03) }); } }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { sigGrid(u, { pop: true, hot: [1, 2, 9, 15, 18, 19, 20] });
      mono(700, 40, '$ kill -l', { 'font-size': 16, 'font-weight': 800, fill: ACC });
      [['1 HUP', '끊김 · reload'], ['2 INT', 'Ctrl+C'], ['9 KILL', '강제 종료'], ['15 TERM', '정상 종료 (기본)'], ['19 STOP', '멈춤 (못 막음)'], ['20 TSTP', 'Ctrl+Z'], ['18 CONT', '다시 움직이기']].forEach(([a, b], i) => {
        const y = 80 + i * 40, op = fade(u, 1.3 + i * 0.15); mono(700, y, a, { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: op }); tx(790, y, b, { 'font-size': 14, opacity: op }); });
      return; }
    if (k === 1) { const L = ['kill -9 1234', 'kill -KILL 1234', 'kill -SIGKILL 1234', 'kill -s KILL 1234'];
      L.forEach((s, i) => { const y = 90 + i * 64, sc = pop(u, 0.2 + i * 0.25); card(180, y, 280, 46, { rx: 10, s: sc, stroke: GRID }); mono(180, y + 5, '$ ' + s, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: sc > 0.5 ? 1 : 0 });
        grow(322, y, 560, 190, E(u, 1.0 + i * 0.1, 1.4 + i * 0.1), BAD, { plain: true }); });
      env(650, 190, 9, 'SIGKILL', BAD, pop(u, 1.6));
      tx(650, 250, '표기만 다르고 같은 시그널', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); return; }
    if (k === 2) { // 여러 PID
      shellBox(140, 200, 1, { cmd: 'kill -9 …', label: 'kill -9 1234 5678 9012' });
      [1234, 5678, 9012].forEach((p, i) => { const y = 90 + i * 110; proc(780, y, p, 'worker', { s: 0.85, dead: u > 1.6 + i * 0.15 });
        envFly([[220, 200], [690, y]], seg(u, 0.4 + i * 0.15, 1.5 + i * 0.15), 9, 'KILL', BAD); });
      mono(140, 330, 'kill $(pgrep -f "python worker")', { 'font-size': 14, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 2.0) });
      sub(140, 354, 'pgrep 결과를 그대로 넘겨도 된다', fade(u, 2.1)); return; }
    if (k === 3) { // 포트 점유
      terminal(20, 24, 560, 130, ['$ lsof -i :3000', 'COMMAND  PID  USER   FD   TYPE   NAME', 'node    1234  edgar  18u  IPv6   *:3000 (LISTEN)'], lerp(0, 3, E(u, 0.1, 0.9)), { fs: 14.5 });
      const port = (cx, cy, busy) => { card(cx, cy, 120, 70, { rx: 10, stroke: busy ? BAD : GOOD, fill: busy ? BADBG : GOODBG, text: ':3000', fs: 20, mono: true, color: busy ? BAD : GOOD }); };
      port(780, 90, u < 2.1);
      tx(780, 150, u < 2.1 ? 'node 1234가 잡고 있음' : '비었다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: u < 2.1 ? BAD : GOOD });
      card(300, 250, 520, 52, { rx: 10, s: pop(u, 1.1), fill: ACCBG, stroke: ACC });
      mono(300, 256, '$ kill -9 $(lsof -t -i :3000)', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.2) });
      envFly([[560, 250], [740, 110]], seg(u, 1.5, 2.1), 9, 'KILL', BAD);
      sub(300, 300, 'lsof -t는 PID만 찍는다', fade(u, 1.5), { 'font-size': 14 });
      banner(480, 380, '"port already in use" 의 표준 해법', pop(u, 2.4)); return; }
    if (k === 4) { // 막을 수 있는 것과 없는 것
      sigGrid(u, { hot: [9, 19], col: () => BAD, bg: () => BADBG, shield: true });
      tx(700, 60, '방패 = 핸들러·trap 가능', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.6) });
      tx(700, 90, '9와 19 만 불가', { 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.2) });
      zone(690, 120, 254, 200, 'WSL: python에서 등록 시도', { fill: SOFT });
      mono(704, 176, 'signal(SIGKILL, h)', { 'font-size': 13.5, opacity: fade(u, 1.5) });
      mono(704, 200, '→ OSError Errno 22', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.7) });
      mono(704, 240, 'signal(SIGSTOP, h)', { 'font-size': 13.5, opacity: fade(u, 1.9) });
      mono(704, 264, '→ OSError Errno 22', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.1) });
      tx(816, 300, 'Invalid argument', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      banner(360, 392, '커널이 직접 처리하는 두 시그널', pop(u, 2.4)); return; }
    // k === 5 : 종료 코드 128 + n — 막대: 회색 128 + 색 n
    const x0 = 220, W = 560, X = (v) => x0 + (W * v) / 150;
    const P = [[143, 'SIGTERM', 15, ACC], [137, 'SIGKILL', 9, BAD], [130, 'SIGINT', 2, INFO], [129, 'SIGHUP', 1, WARN]];
    tx(40, 44, '시그널로 끝난 sleep의 종료 코드 (WSL, wait $! 로 받음)', { 'font-size': 16, 'font-weight': 800 });
    P.forEach(([v, n, s, col], i) => { const y = 96 + i * 62, a = 0.3 + i * 0.35, g = E(u, a, a + 0.6);
      mono(200, y + 6, n, { 'font-size': 15, 'font-weight': 800, fill: col, 'text-anchor': 'end', opacity: fade(u, a) });
      el('rect', { x: x0, y: y - 14, width: (X(128) - x0) * g, height: 28, rx: 4, fill: OFF, opacity: 0.6 });
      if (g > 0.9) el('rect', { x: X(128), y: y - 14, width: (X(v) - X(128)) * E(u, a + 0.5, a + 0.8), height: 28, rx: 4, fill: col });
      if (g > 0.3) mono(x0 + 12, y + 6, '128', { 'font-size': 14, 'font-weight': 700, fill: INK });
      mono(X(v) + 12, y + 6, v + ' = 128 + ' + s, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: fade(u, a + 0.8) }); });
    tx(480, 360, '죽은 이유가 종료 코드에 남는다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
    sub(480, 392, 'INT 130은 잡 제어(set -m)를 켠 경우. 스크립트의 & 잡은 SIGINT를 무시했다', fade(u, 2.4)); }

  // ---------- 5. pkill / killall ----------
  const PL = [['425', 'nginx', 'nginx: master process'], ['426', 'nginx-exporter', 'nginx-exporter --web.listen'], ['1234', 'python', 'python /opt/app/worker.py --queue email'], ['5678', 'python', 'python /opt/app/worker.py --queue sms'], ['77', 'sshd', 'sshd: /usr/sbin/sshd -D']];
  function plist(u, hit, o) { o = o || {}; PL.forEach(([p, n, cmd], i) => { const y = 120 + i * 50, h = hit(i), dead = h && u > (o.killAt ?? 2.0);
      el('rect', { x: 400, y: y - 20, width: 540, height: 40, rx: 8, fill: h ? (dead ? SOFT : BADBG) : PANEL, stroke: h ? BAD : GRID, 'stroke-width': h ? 2 : 1.2 });
      mono(416, y + 5, p.padStart(4), { 'font-size': 14, fill: dead ? OFF : MUT });
      mono(470, y + 5, o.full ? cmd : n, { 'font-size': 14.5, 'font-weight': 700, fill: dead ? OFF : h ? BAD : INK, 'text-decoration': dead ? 'line-through' : null });
      if (h && u > (o.envAt ?? 1.2) && !dead) env(900, y, 15, '', BAD, 0.6); }); }
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { card(190, 150, 300, 60, { rx: 12, fill: ACCBG, stroke: ACC, s: pop(u, 0.1) }); mono(190, 156, '$ pkill nginx', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      tx(190, 220, 'PID를 찾는 단계가 없다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      tx(190, 246, '시그널 생략 = SIGTERM', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.8) });
      tx(400, 80, '프로세스 이름 목록', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      plist(u, (i) => i < 2 && u > 0.9);
      mono(190, 320, 'pkill -9 nginx · pkill -HUP nginx', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 1) { // -f 는 명령줄 전체
      tx(40, 60, '-f 없이: 이름만 본다', { 'font-size': 15, 'font-weight': 700 });
      card(480, 100, 880, 44, { rx: 8, stroke: GRID }); mono(60, 106, 'python', { 'font-size': 16, 'font-weight': 800, fill: ACC }); mono(160, 106, '/opt/app/worker.py --queue email', { 'font-size': 16, fill: OFF });
      tx(40, 186, '-f 붙이면: 명령줄 전체를 본다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8) });
      card(480, 226, 880, 44, { rx: 8, stroke: ACC, s: pop(u, 0.9) });
      const full = 'python /opt/app/worker.py --queue email'; mono(60, 232, full, { 'font-size': 16, fill: INK, opacity: fade(u, 1.0) });
      const m = E(u, 1.3, 2.0), w = tw('python /opt/app/worker', 16);
      el('rect', { x: 56, y: 212, width: w * m, height: 28, rx: 4, fill: WARN, opacity: 0.28 });
      mono(60, 300, '$ pkill -f "python.*worker"', { 'font-size': 17, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.2) });
      tx(560, 300, '"python" 다음 아무 글자, 그 뒤 "worker"', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 2.0) });
      banner(480, 380, '실무에서 가장 자주 쓰는 형태', pop(u, 2.4)); return; }
    if (k === 2) { // 인자로 하나만
      const a = u < 1.4;
      card(190, 120, 320, 52, { rx: 10, stroke: a ? BAD : GRID, fill: a ? BADBG : PANEL }); mono(190, 126, '$ pkill python', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: a ? BAD : OFF });
      tx(190, 170, '둘 다 맞는다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: BAD, opacity: a ? fade(u, 0.5) : 0.3 });
      card(190, 250, 320, 52, { rx: 10, s: pop(u, 1.4), stroke: ACC, fill: ACCBG }); mono(190, 256, '$ pkill -f "queue email"', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.5) });
      tx(190, 300, '1234 만 맞는다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.8) });
      plist(u, (i) => (u < 1.4 ? (i === 2 || i === 3) && u > 0.4 : i === 2), { full: true, killAt: 9, envAt: 0.5 }); return; }
    if (k === 3) { // pkill vs killall — WSL 실행 결과
      zone(20, 24, 440, 290, 'pgrep -l nginx (부분 일치)', { fill: SOFT });
      zone(500, 24, 440, 290, 'killall nginx (정확 일치)', { fill: SOFT });
      [['425', 'nginx'], ['426', 'nginx-exporter']].forEach(([p, n], i) => { const y = 90 + i * 60;
        card(240, y, 380, 44, { rx: 8, s: pop(u, 0.3 + i * 0.2), stroke: BAD, fill: BADBG }); mono(70, y + 5, p + '  ' + n, { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.4 + i * 0.2) });
        const hit = i === 0; card(720, y, 380, 44, { rx: 8, s: pop(u, 1.0 + i * 0.2), stroke: hit ? BAD : GRID, fill: hit ? BADBG : PANEL });
        mono(550, y + 5, p + '  ' + n, { 'font-size': 15, 'font-weight': hit ? 700 : 400, fill: hit ? BAD : MUT, opacity: fade(u, 1.1 + i * 0.2) }); });
      mono(720, 236, 'Killed nginx(425)', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.8) });
      tx(240, 236, '이름 안 어디든 nginx', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
      sub(480, 352, 'WSL Ubuntu에서 python3를 nginx · nginx-exporter 이름으로 복사해 띄운 결과 (PID는 예시)', fade(u, 2.1));
      banner(480, 396, 'killall은 이름이 똑같은 것만', pop(u, 2.4)); return; }
    if (k === 4) { // "py" 과매칭
      card(190, 90, 320, 56, { rx: 12, stroke: BAD, fill: BADBG }); mono(190, 96, '$ pkill -9 -f "py"', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD });
      ['python worker.py', 'pylint', 'pyenv', 'mypy', 'happy-backup.sh'].forEach((s, i) => { const y = 70 + i * 56, hit = u > 0.6 + i * 0.25;
        card(700, y, 340, 44, { rx: 8, stroke: hit ? BAD : GRID, fill: hit ? BADBG : PANEL });
        mono(550, y + 5, s, { 'font-size': 15, 'font-weight': 700, fill: hit ? BAD : INK }); if (hit) cross(850, y, 9, pop(u, 0.6 + i * 0.25)); });
      tx(190, 190, '무관한 것까지 쓸려 간다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.6) });
      card(190, 290, 320, 56, { rx: 12, stroke: GOOD, fill: GOODBG, s: pop(u, 2.0) }); mono(190, 296, '$ pgrep -af "py"', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 2.1) });
      tx(190, 344, '먼저 목록부터 본다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: GOOD, opacity: fade(u, 2.2) }); return; }
    // k === 5 : 5원칙
    const L = [['SIGTERM 먼저', 'kill · pkill 기본', ACC], ['안 죽으면 SIGKILL', '-9는 마지막', BAD], ['reload는 SIGHUP', 'nginx · sshd', WARN], ['패턴은 확인 후', 'pgrep -af로 먼저', INFO], ['운영은 관리 도구', 'systemctl · docker · kubectl', GOOD]];
    L.forEach(([a, b, col], i) => { const y = 60 + i * 66, s = pop(u, 0.2 + i * 0.3);
      card(480, y, 640, 54, { rx: 12, s, stroke: col, sw: 2.2 });
      if (s > 0.5) { mono(200, y + 7, String(i + 1), { 'font-size': 20, 'font-weight': 800, fill: col }); tx(240, y + 6, a, { 'font-size': 17, 'font-weight': 800 }); tx(770, y + 6, b, { 'font-size': 14.5, fill: MUT, 'text-anchor': 'end' }); } }); }

  const quiz = [
    { q: '시그널 번호 없이 kill 1234를 실행하면 어떤 시그널이 가는가?',
      o: ['SIGKILL(9)', 'SIGTERM(15)', 'SIGHUP(1)'], a: 1,
      why: 'kill의 기본은 SIGTERM이다. kill -15, kill -TERM, kill -SIGTERM과 같은 명령이다.' },
    { q: 'trap으로 락 파일을 지우게 해 둔 스크립트에 kill -9를 보내면 락 파일은 어떻게 되는가?',
      o: ['그대로 남는다', 'trap이 실행되어 지워진다', '커널이 대신 지워 준다'], a: 0,
      why: 'SIGKILL은 앱을 거치지 않고 커널이 끝내서 정리 코드가 돌지 않는다. WSL 실험에서도 TERM은 락을 지웠고 KILL은 남겼다.' },
    { q: 'nginx 설정을 바꾸고 kill -HUP을 master에 보내면 무슨 일이 일어나는가?',
      o: ['nginx가 종료된다', 'master가 새 설정으로 새 worker를 띄우고 옛 worker는 요청을 끝낸 뒤 빠진다', '모든 연결이 끊기고 다시 시작된다'], a: 1,
      why: 'nginx는 SIGHUP을 reload로 쓴다. master PID는 그대로이고 worker만 바뀌어 다운타임이 없다.' },
    { q: '앱이 핸들러를 등록해서 막을 수 없는 시그널 두 개는 무엇인가?',
      o: ['SIGTERM과 SIGINT', 'SIGHUP과 SIGTSTP', 'SIGKILL과 SIGSTOP'], a: 2,
      why: '9 번과 19 번은 커널이 직접 처리한다. python에서 등록하려 하면 OSError(Errno 22)가 났다.' },
    { q: '같은 서버에 nginx와 nginx-exporter가 떠 있다. nginx만 끄려면 무엇을 쓰는가?',
      o: ['killall nginx', 'pkill nginx', 'pkill -f nginx'], a: 0,
      why: 'pkill은 이름에 nginx가 들어간 것을 모두 잡는다. killall은 이름이 정확히 같은 것만 대상으로 한다.' },
  ];

  const summary = [
    'kill은 시그널을 보낼 뿐이고 번호를 안 쓰면 SIGTERM(15)이 간다.',
    'SIGTERM은 앱이 정리하고 나가게 하고, SIGKILL(9)은 커널이 정리 없이 끝낸다.',
    'SIGKILL과 SIGSTOP은 trap이나 핸들러로 막을 수 없다.',
    '시그널로 죽은 프로세스의 종료 코드는 128 + 번호라서 TERM은 143, KILL은 137이다.',
  ];
  const review = [
    { q: '배포 스크립트 로그에 앱 종료 코드가 137로 찍혔고 임시 파일이 남아 있다. 가장 그럴듯한 원인은?',
      o: ['앱이 SIGTERM을 받고 정상 종료했다', '앱이 SIGHUP을 받고 설정을 다시 읽었다', '누군가 SIGKILL을 보내 정리 코드가 돌지 못했다'], a: 2,
      why: '137은 128 + 9라서 SIGKILL로 끝났다는 뜻이다. SIGKILL은 핸들러를 거치지 않으니 임시 파일이 남는다.' },
    { q: 'SSH로 접속해 python job.py & 로 띄웠는데 연결이 끊긴 뒤 job이 사라졌다. 다음에는 어떻게 띄우는가?',
      o: ['kill -9로 미리 보호한다', 'nohup으로 감싸거나 띄운 뒤 disown 한다', 'kill -HUP을 먼저 보내 둔다'], a: 1,
      why: '연결이 끊기면 셸이 받은 SIGHUP을 잡에 전달한다. nohup이나 disown으로 띄운 잡은 WSL 실험에서도 살아남았다.' },
    { q: 'kill 1234의 종료 코드가 0 이었는데 몇 초 뒤에도 ps에 1234가 보인다. 먼저 할 일은?',
      o: ['정리 중일 수 있으니 기다리며 kill -0으로 확인하고, 그래도 살아 있으면 -9를 쓴다', 'kill 명령이 실패했으니 다시 실행한다', '곧바로 서버를 재부팅한다'], a: 0,
      why: 'kill의 0은 전달 성공일 뿐이다. SIGTERM을 받은 앱은 정리할 시간이 필요하므로 stop_app처럼 확인하며 기다린다.' },
  ];

  R.page({ title: '시그널 전달', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
