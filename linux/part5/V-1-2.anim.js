/* V-1-2 로그 journalctl — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 아래쪽 어두운 판은 그 beat 의 출력 예시(STEPS 의 recent), 위쪽은 그 줄들이 어떤 거름망·시간 창·파일 회전을 거쳐 나왔는지.
 * 숫자: 페이지 데이터와 WSL Ubuntu(systemd 259)에서 돌려 본 결과만. 시각·PID·용량은 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, bump, tw, tween, card, spans, mono, sub, lbl, pill, banner, grow, fly, dot, zone, terminal, cross, check, lock, clock } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통 ----------
  const LV = (l) => /ERROR|CRIT|곧 삭제/.test(l) ? BAD : /WARN|회전|sig/.test(l) ? WARN : /INFO|활성|boot/.test(l) ? GOOD : /json|iso|cat|conf/.test(l) ? INFO : MUT;
  // 아래 출력 판: rows = STEPS 의 recent
  function outPanel(c, o) { o = o || {}; const rows = c.beat.recent || [], x = 20, y = o.y ?? 262, h = o.h ?? 148, u = c.u;
    el('rect', { x, y, width: 920, height: h, rx: 10, fill: INK });
    mono(x + 16, y + 21, o.title || '출력 예시', { 'font-size': 13.5, fill: OFF });
    const tsw = Math.max(...rows.map((r) => tw(r.ts, 13.5))) + 18;
    rows.forEach((r, i) => { const yy = y + 50 + i * 32, a = seg(u, (o.t0 ?? 0.3) + i * 0.3, (o.t0 ?? 0.3) + 0.4 + i * 0.3); if (a <= 0) return;
      const xx = x + 16 + (1 - a) * 14, bw = tw(r.lvl, 13) + 16, col = LV(r.lvl), dim = o.dim && o.dim(r, i);
      mono(xx, yy, r.ts, { 'font-size': 13.5, fill: OFF, opacity: a * (dim ? 0.35 : 1) });
      el('rect', { x: xx + tsw, y: yy - 15, width: bw, height: 21, rx: 4, fill: col, opacity: a * (dim ? 0.3 : 1) });
      mono(xx + tsw + bw / 2, yy + 0, r.lvl, { 'font-size': 13, fill: PANEL, 'font-weight': 700, 'text-anchor': 'middle', opacity: a * (dim ? 0.4 : 1) });
      mono(xx + tsw + bw + 12, yy, r.src, { 'font-size': 13.5, fill: '#5eead4', opacity: a * (dim ? 0.35 : 1) });
      mono(xx + tsw + bw + 24 + tw(r.src, 13.5), yy, r.msg, { 'font-size': 13.5, fill: dim ? OFF : PANEL, opacity: a * (dim ? 0.5 : 1), 'text-decoration': dim ? 'line-through' : null }); }); }
  // 로그 줄을 막대로 (글자 없이): 색 = 서비스
  const UC = { myapp: ACC, nginx: INFO, cron: OFF, sshd: WARN, redis: BAD, kernel: MUT };
  function bar(x, y, w, unit, op) { el('rect', { x, y, width: w, height: 13, rx: 3, fill: UC[unit] || OFF, opacity: op ?? 1 }); }
  function cmd(x, y, s, sc, col) { return pill(x, y, s, col || ACC, sc ?? 1, { mono: true, fs: 13.5 }); }
  const ex = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: op ?? 1 }, a || {}));

  // ---------- 1. journalctl -u ----------
  const MIX = ['nginx', 'myapp', 'cron', 'sshd', 'myapp', 'nginx', 'myapp', 'cron'];
  function s1(t, c) { const { k, u } = c;
    if (k !== 6) outPanel(c);
    if (k === 0) { MIX.forEach((s, i) => { const y = 30 + i * 26; bar(40, y, 150, s); mono(200, y + 11, s, { 'font-size': 13.5, fill: MUT }); });
      el('path', { d: 'M 300 40 L 460 100 L 460 150 L 300 210 Z', fill: ACCBG, stroke: ACC, 'stroke-width': 2, opacity: fade(u, 0.2) });
      mono(380, 130, '-u myapp', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.2) });
      MIX.forEach((s, i) => { if (s !== 'myapp') return; const n = MIX.slice(0, i).filter((x) => x === 'myapp').length, a = seg(u, 0.5 + n * 0.3, 1.2 + n * 0.3);
        if (a > 0) bar(lerp(40, 560, E(a, 0, 1)), lerp(30 + i * 26, 90 + n * 30, E(a, 0, 1)), 150, s); });
      tx(740, 110, '그 서비스 줄만 남는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    if (k === 1) { card(200, 120, 300, 180, { rx: 10, stroke: GRID, fill: SOFT });
      mono(70, 60, 'journalctl -u myapp', { 'font-size': 13.5, 'font-weight': 700 }); for (let i = 0; i < 4; i++) bar(70, 76 + i * 22, 220 - i * 30, 'myapp', 0.7);
      mono(70, 196, ':', { 'font-size': 16, 'font-weight': 800, fill: WARN }); tx(90, 196, 'less가 키 입력을 기다린다', { 'font-size': 13.5, fill: WARN, opacity: fade(u, 0.5) });
      if (u > 0.8) cross(330, 120, 14, pop(u, 0.8));
      const P = [['journalctl … --no-pager', 520], ['| grep', 720], ['| awk', 850]];
      P.forEach(([s, x], i) => cmd(x, 120, s, pop(u, 1.0 + i * 0.2), i ? INFO : ACC));
      for (let i = 0; i < 5; i++) dot([[610, 120], [690, 120], [750, 120], [820, 120]], seg(u, 1.4 + i * 0.2, 2.4 + i * 0.2), ACC, 5);
      tx(680, 180, '표준 출력으로 그대로 흐른다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }
    if (k === 2) { const B = [['-2', 60, 230], ['-1', 300, 470], ['0 (현재)', 540, 900]];
      B.forEach(([n, a, b], i) => { el('rect', { x: a, y: 70, width: (b - a) * E(u, 0.1 + i * 0.2, 0.6 + i * 0.2), height: 46, rx: 8, fill: i === 2 ? ACCBG : SOFT, stroke: i === 1 ? WARN : GRID, 'stroke-width': i === 1 ? 2.4 : 1.5 });
        mono((a + b) / 2, 99, '부팅 ' + n, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.4 + i * 0.2) });
        if (i < 2) { mono(b + 35, 99, '⟲', { 'font-size': 20, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.6) }); } });
      const sel = [['옵션 없음 = 저장된 전부', 60, 900, 150, MUT, 1.0], ['-b = 현재 부팅', 540, 900, 186, ACC, 1.4], ['-b -1 = 직전 부팅', 300, 470, 222, WARN, 1.8]];
      sel.forEach(([s, a, b, y, col, t0]) => { const g = seg(u, t0, t0 + 0.4); if (g <= 0) return; el('line', { x1: a, y1: y - 18, x2: lerp(a, b, g), y2: y - 18, stroke: col, 'stroke-width': 3 });
        tx(a, y, s, { 'font-size': 13.5, 'font-weight': 700, fill: col, opacity: g }); }); }
    if (k === 3) { [['myapp', 70, ACC, [[300, 'WARN']]], ['nginx', 150, INFO, [[340, 'ERROR'], [350, 'ERROR']]]].forEach(([n, y, col, ev]) => {
        mono(40, y + 5, '-u ' + n, { 'font-size': 14, 'font-weight': 700, fill: col }); el('line', { x1: 140, y1: y, x2: 560, y2: y, stroke: GRID, 'stroke-width': 2 });
        ev.forEach(([x, l], j) => { const a = pop(u, 0.3 + j * 0.15 + (n === 'nginx' ? 0.3 : 0)); el('circle', { cx: x + j * 30, cy: y, r: 9 * a, fill: LV(l) }); }); });
      grow(600, 110, 680, 110, seg(u, 1.0, 1.4), ACC);
      el('line', { x1: 700, y1: 110, x2: 920, y2: 110, stroke: GRID, 'stroke-width': 2, opacity: fade(u, 1.3) });
      [['WARN', 740], ['ERROR', 800], ['ERROR', 830]].forEach(([l, x], i) => { const a = pop(u, 1.5 + i * 0.2); el('circle', { cx: x, cy: 110, r: 9 * a, fill: LV(l) }); });
      tx(810, 150, '한 줄의 시간순', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
      tx(480, 220, '뒷단 느린 쿼리 1초 뒤 앞단 502. 원인과 증상이 한 화면에 붙는다', { 'font-size': 14, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); }
    if (k === 4) { const F = [['(기본) short', 'May 19 14:00:00 host uvicorn[12345]: started'], ['-o short-iso', '2026-05-19T14:00:00+0900 host uvicorn[12345]: started'], ['-o cat', 'started'], ['-o json', '{"MESSAGE":"started","_PID":"12345","_HOSTNAME":"host",…}']];
      F.forEach(([a, b], i) => { const y = 50 + i * 46, s = seg(u, 0.2 + i * 0.4, 0.6 + i * 0.4);
        el('rect', { x: 30, y: y - 18, width: 900 * s, height: 34, rx: 6, fill: i === 3 ? INFOBG : SOFT });
        mono(46, y + 4, a, { 'font-size': 14, 'font-weight': 700, fill: i === 3 ? INFO : INK, opacity: s }); mono(200, y + 4, b, { 'font-size': 13.5, opacity: s }); });
      ex(930, 236, '같은 한 줄 · 시각과 PID는 예시', fade(u, 2.0), { 'text-anchor': 'end' }); }
    if (k === 5) { const n = 7, cut = E(u, 1.4, 2.0);
      for (let i = 0; i < n; i++) { const old = i < 4, x = 40 + i * 62, gone = old ? cut : 0;
        el('rect', { x, y: 60 + gone * 40, width: 54, height: 70, rx: 6, fill: old ? SOFT : ACCBG, stroke: old ? GRID : ACC, 'stroke-width': 1.6, opacity: 1 - gone * 0.85 });
        if (old && u > 1.4) cross(x + 27, 95, 9, (1 - gone * 0.6)); }
      tx(40, 160, '오래된 아카이브', { 'font-size': 13.5, fill: MUT }); tx(474, 160, '최근', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'end' });
      cmd(240, 210, '--vacuum-time=7d', pop(u, 1.2), BAD);
      const mb = tween(320.4, 120, u < 1.4 ? 0 : u - 1.4, 0.8);
      mono(560, 80, 'journalctl --disk-usage', { 'font-size': 14, 'font-weight': 700 });
      el('rect', { x: 560, y: 100, width: 360, height: 28, rx: 6, fill: SOFT }); el('rect', { x: 560, y: 100, width: 360 * mb / 320.4, height: 28, rx: 6, fill: ACC });
      mono(560, 154, (u < 1.6 ? '320.4M' : '약 ' + Math.round(mb) + 'M'), { 'font-size': 18, 'font-weight': 800, fill: ACC });
      ex(920, 154, '예시 (이 WSL은 275.7M)', fade(u, 0.5), { 'text-anchor': 'end' });
      sub(740, 210, '--vacuum-size=500M은 용량 기준으로 자른다', fade(u, 2.2)); }
    if (k === 6) { const reb = seg(u, 1.4, 2.0);
      [['/var/log/journal/', '디스크', 'persistent', 240, GOOD], ['/run/log/journal/', '메모리', 'volatile', 720, WARN]].forEach(([p, kind, st, x, col], i) => {
        card(x, 120, 380, 150, { rx: 12, stroke: col, sw: 2.2, s: pop(u, 0.2 + i * 0.3) });
        mono(x, 70, p, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.3 + i * 0.3) });
        tx(x, 94, kind + ' · Storage=' + st, { 'font-size': 13.5, fill: col, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.4 + i * 0.3) });
        for (let j = 0; j < 5; j++) { const lost = i === 1 ? reb : 0; bar(x - 150, 112 + j * 18, 300, 'myapp', (1 - lost) * fade(u, 0.5 + j * 0.1) * 0.8); } });
      if (u > 1.4) { banner(480, 222, '재부팅', pop(u, 1.4)); }
      if (u > 2.0) { check(240, 222, 12, pop(u, 2.0)); cross(720, 222, 12, pop(u, 2.0)); }
      sub(480, 250, '-b -1로 지난 부팅을 보려면 디스크에 남아 있어야 한다', fade(u, 2.3)); outPanel(c, { title: '저장 위치 (journald.conf의 Storage=)' }); }
  }

  // ---------- 2. -f / -n ----------
  function tape(u, o) { o = o || {}; const n = 16, w = 46, x0 = 40, y = 120;
    for (let i = 0; i < n; i++) el('rect', { x: x0 + i * (w + 4), y, width: w, height: 34, rx: 4, fill: i >= 10 ? ACCBG : SOFT, stroke: GRID, 'stroke-width': 1.2 });
    if (o.last) { const a = seg(u, o.last, o.last + 0.5); el('path', { d: `M ${x0 + 10 * (w + 4)} 104 V 96 H ${lerp(x0 + 10 * (w + 4), x0 + 16 * (w + 4) - 4, a)} V 104`, fill: 'none', stroke: ACC, 'stroke-width': 2.5 });
      tx(x0 + 13 * (w + 4), 86, '마지막 100줄 (-n 100)', { 'font-size': 14, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: a }); }
    if (o.follow) { const a = seg(u, o.follow, o.follow + 1.2), xe = x0 + 16 * (w + 4);
      for (let i = 0; i < 3; i++) { const g = clamp(a * 3 - i); if (g > 0) el('rect', { x: xe + i * 30, y, width: 24, height: 34, rx: 4, fill: ACC, opacity: g }); }
      grow(xe - 10, 180, xe + 90, 180, a, ACC); tx(xe + 90, 206, '-f 새 줄을 계속 (Ctrl+C로 끝)', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, 'text-anchor': 'end', opacity: a }); } }
  function s2(t, c) { const { k, u } = c;
    outPanel(c);
    if (k === 0) { tape(u, { last: 0.3, follow: 1.3 }); tx(40, 60, '-n은 꼬리를 자르고, -f는 끝에서 기다린다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.2) }); }
    if (k === 1) { tape(u, { last: 0.1, follow: 0.6 }); cmd(260, 220, 'journalctl -u myapp -fn 100', pop(u, 1.6));
      tx(40, 60, '지난 100줄로 맥락을 잡고, 그 자리에서 이어 본다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) }); }
    if (k === 2) { [['myapp', 60, ACC], ['redis', 120, BAD]].forEach(([n, y, col], i) => { mono(40, y + 5, n, { 'font-size': 14, 'font-weight': 700, fill: col }); for (let j = 0; j < 6; j++) { const x = 120 + j * 60 + i * 22; el('circle', { cx: x, cy: y, r: 6, fill: col, opacity: fade(u, 0.2 + j * 0.1) }); } });
      mono(40, 196, '14:01:24.118204', { 'font-size': 18, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.0) }); el('rect', { x: 40 + tw('14:01:24', 18), y: 178, width: tw('.118204', 18) * seg(u, 1.2, 1.6), height: 24, rx: 4, fill: INFO, opacity: 0.18 });
      tx(40, 226, '--output=short-precise는 마이크로초까지 찍는다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.4) });
      for (let i = 0; i < 18; i++) { const a = seg(u, 1.6 + i * 0.04, 1.8 + i * 0.04); if (a > 0) bar(560 + (i % 3) * 120, 50 + Math.floor(i / 3) * 24, 110, ['nginx', 'cron', 'sshd', 'myapp', 'kernel', 'redis'][i % 6], a); }
      tx(740, 210, 'journalctl -f만 치면 온 시스템이 쏟아진다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }
    if (k === 3 || k === 4) { const L = k === 3 ? [['INFO', 'Retrying in 1s...', 0], ['ERROR', 'DB connection lost', 1], ['INFO', 'Health check OK', 0], ['ERROR', 'error: timeout after 30s', 1]] : [['WARN', 'DB connection retry 1/5', 1], ['INFO', 'GET /health 200', 0], ['CRIT', 'CRITICAL: pool exhausted', 1], ['ERROR', 'DB connection lost', 1]];
      L.forEach(([l, m, keep], i) => { const y = 50 + i * 40, d = !keep && u > 1.2; el('rect', { x: 40, y: y - 15, width: 60, height: 21, rx: 4, fill: LV(l), opacity: d ? 0.25 : fade(u, 0.1 + i * 0.1) });
        mono(70, y, l, { 'font-size': 13, fill: PANEL, 'font-weight': 700, 'text-anchor': 'middle', opacity: d ? 0.3 : 1 });
        mono(114, y, m, { 'font-size': 13.5, fill: d ? OFF : INK, 'text-decoration': d ? 'line-through' : null, opacity: fade(u, 0.1 + i * 0.1) });
        if (keep && u > 1.2) check(380, y - 4, 8, pop(u, 1.2 + i * 0.1)); });
      if (k === 3) { cmd(640, 70, '| grep -i error', pop(u, 0.6), INFO);
        ['Error', 'ERROR', 'error'].forEach((s, i) => { mono(560 + i * 90, 140, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4 + i * 0.2) }); check(560 + i * 90 + tw(s, 15) + 12, 135, 7, pop(u, 1.5 + i * 0.2)); });
        tx(640, 200, '-i가 없으면 대소문자가 다른 줄을 놓친다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
      if (k === 4) { mono(470, 60, 'journalctl … | grep -E "ERROR|WARN|CRITICAL"', { 'font-size': 13.5, opacity: fade(u, 0.4) });
        card(700, 150, 420, 76, { rx: 10, stroke: ACC, fill: ACCBG, s: pop(u, 1.4) }); mono(510, 142, 'journalctl -u myapp -g "DB connection"', { 'font-size': 13.5, 'font-weight': 700, opacity: fade(u, 1.5) });
        tx(510, 168, 'journalctl 안에서 거른다 · 파이프 없음', { 'font-size': 13.5, fill: ACC, opacity: fade(u, 1.6) });
        sub(700, 215, '패턴이 모두 소문자면 대소문자를 가리지 않는다', fade(u, 2.1)); } }
    if (k === 5) { el('line', { x1: 60, y1: 150, x2: 900, y2: 150, stroke: GRID, 'stroke-width': 3 });
      ['배포', '1분', '2분', '3분', '4분', '5분'].forEach((s, i) => { const x = 60 + i * 168; el('line', { x1: x, y1: 144, x2: x, y2: 156, stroke: MUT, 'stroke-width': 2 }); tx(x, 178, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
      el('rect', { x: 60, y: 140, width: 840 * E(u, 0.2, 2.4), height: 20, rx: 6, fill: ACC, opacity: 0.25 });
      cmd(330, 80, 'journalctl -u myapp -fn 50 -g "ERROR|WARN" &', pop(u, 0.2));
      [[0.4, 'INFO', 0.3], [0.69, 'WARN', 1.0], [2.1, 'ERROR', 1.6]].forEach(([m, l, a]) => { const x = 60 + m * 168; el('circle', { cx: x, cy: 150, r: 9 * pop(u, a), fill: LV(l) }); });
      tx(480, 226, '& 로 뒤에 두고, 5분 지켜보는 데까지가 배포다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
  }

  // ---------- 3. 시간 필터 ----------
  // 시각 문자열 "HH:MM" → 축 위 x (13:40 ~ 15:10)
  const TX = (s) => { const [h, m] = s.split(':').map(Number); return 60 + ((h * 60 + m) - (13 * 60 + 40)) / 90 * 840; };
  function axisT(u) { el('line', { x1: 60, y1: 150, x2: 900, y2: 150, stroke: MUT, 'stroke-width': 2 });
    ['13:40', '14:00', '14:20', '14:40', '15:00'].forEach((s) => { el('line', { x1: TX(s), y1: 145, x2: TX(s), y2: 155, stroke: MUT, 'stroke-width': 2 }); mono(TX(s), 176, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); }
  function win(a, b, u, t0, col, label) { const g = E(u, t0, t0 + 0.6); if (g <= 0) return; el('rect', { x: TX(a), y: 120, width: (TX(b) - TX(a)) * g, height: 60, rx: 6, fill: col || ACC, opacity: 0.15 });
    el('rect', { x: TX(a), y: 120, width: (TX(b) - TX(a)) * g, height: 60, rx: 6, fill: 'none', stroke: col || ACC, 'stroke-width': 2 });
    if (label) tx((TX(a) + TX(b)) / 2, 108, label, { 'font-size': 14, 'font-weight': 700, fill: col || ACC, 'text-anchor': 'middle', opacity: g }); }
  function evs(c, u, t0) { (c.beat.recent || []).forEach((r, i) => { if (!/^\d\d:\d\d$/.test(r.ts)) return; el('circle', { cx: TX(r.ts), cy: 150, r: 8 * pop(u, t0 + i * 0.2), fill: LV(r.lvl) }); }); }
  const PR = ['emerg', 'alert', 'crit', 'err', 'warning', 'notice', 'info', 'debug'];
  function ladder(u, cut, t0, lo) { PR.forEach((s, i) => { const x = 60 + i * 110, on = i <= cut && i >= (lo ?? 0), a = seg(u, t0 + i * 0.08, t0 + 0.3 + i * 0.08);
    card(x + 48, 80, 100, 50, { rx: 8, stroke: on ? BAD : GRID, fill: on ? BADBG : PANEL, sw: on ? 2.2 : 1.4, op: a });
    mono(x + 48, 76, String(i), { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: on ? BAD : MUT, opacity: a }); mono(x + 48, 96, s, { 'font-size': 13.5, 'text-anchor': 'middle', fill: on ? BAD : MUT, opacity: a }); }); }
  function s3(t, c) { const { k, u } = c;
    outPanel(c);
    if (k === 0) { axisT(u); el('line', { x1: TX('14:05'), y1: 60, x2: TX('14:05'), y2: 190, stroke: INK, 'stroke-width': 2.5 }); mono(TX('14:05'), 52, '지금 14:05 (예시)', { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700 });
      win('13:55', '14:05', u, 0.4, ACC, ''); grow(TX('14:05') - 4, 210, TX('13:55'), 210, seg(u, 0.4, 1.0), ACC); tx(TX('13:55') - 6, 215, '"10 min ago"', { 'font-size': 14, class: 'mono', 'font-weight': 700, fill: ACC, 'text-anchor': 'end', opacity: fade(u, 0.8) });
      el('rect', { x: 60, y: 120, width: TX('13:55') - 60, height: 44, fill: SOFT, opacity: 0.7 * fade(u, 1.0) }); tx(160, 108, '그 이전은 버린다', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      evs(c, u, 1.3); }
    if (k === 1) { axisT(u); win('14:00', '15:00', u, 0.3, ACC, '--since "2026-05-19 14:00" --until "… 15:00"'); evs(c, u, 1.2); }
    if (k === 2) { el('line', { x1: 60, y1: 150, x2: 900, y2: 150, stroke: MUT, 'stroke-width': 2 }); mono(900, 176, '지금', { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT });
      [['30 sec ago', 890, 60], ['1 hour ago', 760, 100], ['2 days ago', 520, 60], ['1 week ago', 300, 100], ['monday 9:00', 140, 60]].forEach(([s, x, y], i) => { const a = pop(u, 0.2 + i * 0.35);
        el('line', { x1: x, y1: y + 14, x2: x, y2: 150, stroke: ACC, 'stroke-width': 2, 'stroke-dasharray': '4 4', opacity: fade(u, 0.2 + i * 0.35) }); el('circle', { cx: x, cy: 150, r: 6 * a, fill: ACC });
        cmd(Math.min(x, 860 - tw(s, 13.5) / 2), y, s, a); });
      tx(480, 222, '"last week" 는 받지 않는다 (실험: Failed to parse)', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }
    if (k === 3) { ladder(u, 3, 0.2); tx(60, 160, '-p err = 3 이하 (숫자가 작을수록 심각)', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.2) });
      tx(60, 190, '앱이 stderr로 쓴 줄은 기본이 info(6)라 여기에 안 걸린다', { 'font-size': 14, opacity: fade(u, 1.8) });
      tx(60, 214, '앞에 <3> 을 붙여 쓰면 err로 남는다 (실험)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.1) }); }
    if (k === 4) { axisT(u); win('14:22', '14:52', u, 0.2, ACC, '--since "30 min ago"');
      evs(c, u, 1.0); tx(860, 108, '+ -p err', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.2) }); }
    if (k === 5) { const B = [['-2', 'Fri 2026-05-15'], ['-1', 'Sat 2026-05-16'], ['0', 'Tue 2026-05-19']];
      B.forEach(([n, d], i) => { const x = 60 + i * 290, s = pop(u, 0.2 + i * 0.3); card(x + 130, 110, 260, 80, { rx: 10, stroke: i === 2 ? ACC : GRID, fill: i === 2 ? ACCBG : PANEL, s });
        mono(x + 20, 100, 'IDX ' + n, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.3) }); mono(x + 20, 128, d, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.3 + i * 0.3) });
        if (i < 2) mono(x + 275, 116, '⟲', { 'font-size': 20, fill: MUT, 'text-anchor': 'middle' }); });
      ex(900, 180, '날짜는 예시', 1, { 'text-anchor': 'end' }); cmd(480, 214, 'journalctl -b -1 -u myapp', pop(u, 1.6), WARN); }
  }

  // ---------- 4. /var/log ----------
  const VL = [['syslog', 0], ['syslog.1', 0], ['syslog.2.gz', 0], ['auth.log', 1], ['kern.log', 2], ['dmesg', 2], ['nginx/', 3], ['postgresql/', 3], ['journal/', 4]];
  function varlog(k, u, hot) { mono(40, 40, '/var/log/', { 'font-size': 15, 'font-weight': 800 });
    VL.forEach(([n, g], i) => { const y = 64 + i * 20, on = hot.includes(n), d = /\/$/.test(n);
      if (on) el('rect', { x: 52, y: y - 15, width: 180, height: 20, rx: 4, fill: ACCBG });
      mono(62, y, (d ? '▸ ' : '  ') + n, { 'font-size': 13.5, fill: on ? ACC : d ? INK : MUT, 'font-weight': on ? 800 : 500 }); });
    sub(140, 274 - 20, '이 WSL에서 ls 한 일부', 1); }
  function s4(t, c) { const { k, u } = c;
    outPanel(c, { y: 270, h: 140 });
    const hot = [['syslog'], ['auth.log'], ['dmesg', 'kern.log'], ['nginx/', 'postgresql/'], ['auth.log'], ['kern.log', 'dmesg']][k];
    varlog(k, u, hot);
    const X = 300;
    if (k === 0) { [['Debian · Ubuntu', '/var/log/syslog'], ['RHEL · CentOS', '/var/log/messages']].forEach(([a, b], i) => { const s = pop(u, 0.3 + i * 0.4); card(X + 150 + i * 320, 90, 290, 70, { rx: 10, stroke: i ? INFO : ACC, s });
        tx(X + 150 + i * 320, 82, a, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: s }); mono(X + 150 + i * 320, 106, b, { 'font-size': 14, fill: i ? INFO : ACC, 'text-anchor': 'middle', opacity: s }); });
      tx(X + 310, 160, '이름만 다르고 역할은 같다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      for (let i = 0; i < 4; i++) dot([[X + 30, 210], [X + 600, 210]], seg(u, 1.4 + i * 0.2, 2.4 + i * 0.2), [OFF, ACC, INFO, WARN][i], 6);
      tx(X + 30, 240, '커널 · cron · 데몬 메시지가 한 파일로', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) }); }
    if (k === 1) { person(X + 60, 110, 'ssh 접속', { stroke: WARN }); person(X + 60, 210, 'sudo 실행', { stroke: INFO });
      grow(X + 100, 110, X + 300, 150, seg(u, 0.4, 1.0), WARN); grow(X + 100, 200, X + 300, 160, seg(u, 0.7, 1.3), INFO);
      card(X + 400, 155, 180, 60, { rx: 10, stroke: ACC, sw: 2.4, s: pop(u, 1.0) }); mono(X + 400, 160, 'auth.log', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      sub(X + 400, 206, 'RHEL은 /var/log/secure', fade(u, 1.6)); tx(X + 320, 248, '보안 사고 때 가장 먼저 연다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
    if (k === 2) { mono(X + 20, 80, '[12345.678901] EXT4-fs error …', { 'font-size': 14, opacity: fade(u, 0.2) }); ex(X + 600, 80, '예시', fade(u, 0.2), { 'text-anchor': 'end' });
      tx(X + 20, 108, '부팅 후 흐른 초', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.5) });
      grow(X + 60, 120, X + 60, 160, seg(u, 0.9, 1.3), ACC); cmd(X + 140, 140, 'dmesg -T', pop(u, 0.9));
      mono(X + 20, 196, '[Tue May 19 14:02:11 2026] EXT4-fs error …', { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.4) });
      tx(X + 20, 232, '사람이 읽는 시각으로 바뀐다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    if (k === 3) { [['nginx/', ['access.log', 'error.log']], ['postgresql/', ['postgresql-14-main.log']], ['myapp/', ['app.log']]].forEach(([d, fs], i) => { const x = X + 20 + i * 210, s = pop(u, 0.2 + i * 0.4);
        card(x + 90, 80, 180, 36, { rx: 8, text: '/var/log/' + d, fs: 13.5, mono: true, stroke: i === 2 ? ACC : INK, s });
        fs.forEach((f, j) => mono(x + 10, 130 + j * 24, '└ ' + f, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.5 + i * 0.4 + j * 0.15) })); });
      tx(X + 320, 220, '큰 서비스는 자기 폴더에, 내 앱도 /var/log/앱이름/', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); }
    if (k === 4) { const F = ['10.0.0.7', '-', '-', '[19/May/2026:14:09:55', '+0900]', '"POST', '/orders', 'HTTP/1.1"', '502'];
      let x = X + 10; F.forEach((f, i) => { const w = tw(f, 13.5) + 12, on = i === 8, a = fade(u, 0.1 + i * 0.08);
        el('rect', { x, y: 70, width: w, height: 30, rx: 4, fill: on ? BADBG : SOFT, stroke: on ? BAD : GRID, 'stroke-width': on ? 2.2 : 1, opacity: a });
        mono(x + w / 2, 90, f, { 'font-size': 13.5, 'text-anchor': 'middle', fill: on ? BAD : INK, 'font-weight': on ? 800 : 500, opacity: a });
        mono(x + w / 2, 120, '$' + (i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: on ? BAD : MUT, opacity: fade(u, 1.0 + i * 0.05) }); x += w + 4; });
      cmd(X + 200, 170, "awk '$9 >= 500' access.log", pop(u, 1.6), BAD); ex(X + 600, 240, '줄은 nginx 기본 형식 예시', fade(u, 1.8), { 'text-anchor': 'end' }); }
    if (k === 5) { proc(X + 120, 110, 'uvicorn', 'PID 4211 (예시)', u > 1.0); if (u > 1.0) cross(X + 120, 110, 18, pop(u, 1.0));
      card(X + 420, 110, 300, 60, { rx: 10, stroke: BAD, fill: BADBG, s: pop(u, 0.6) }); mono(X + 420, 104, 'Out of memory: Killed process', { 'font-size': 13.5, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700, opacity: fade(u, 0.7) }); tx(X + 420, 126, '커널이 남긴 증거 (dmesg)', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.8) });
      tx(X + 320, 200, '앱 로그가 조용한데 죽었다면 커널 쪽을 본다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      sub(X + 320, 228, 'out of memory = 메모리, i/o error = 디스크', fade(u, 2.0)); }
  }
  function proc(cx, cy, name, pid, dead) { const g = card(cx, cy, 160, 52, { rx: 10, stroke: dead ? BAD : INK, sw: 2.2, op: dead ? 0.4 : 1 }); tx(0, -3, name, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, class: 'mono' }, g); tx(0, 17, pid, { 'text-anchor': 'middle', 'font-size': 13.5, class: 'mono', fill: MUT }, g); }
  const person = R.person;

  // ---------- 5. logrotate ----------
  // 파일 회전: names 를 위에서 아래로, 상태별 색
  function files(x, y, list, u, t0) { list.forEach(([n, st], i) => { const a = seg(u, t0 + i * 0.15, t0 + 0.35 + i * 0.15), col = st === 'live' ? GOOD : st === 'rot' ? WARN : st === 'gz' ? MUT : BAD;
    el('rect', { x, y: y + i * 34 - 16, width: 230, height: 28, rx: 6, fill: st === 'live' ? GOODBG : st === 'del' ? BADBG : SOFT, stroke: col, 'stroke-width': 1.6, opacity: a });
    mono(x + 12, y + i * 34 + 3, n, { 'font-size': 14, 'font-weight': 700, fill: col, opacity: a, 'text-decoration': st === 'del' ? 'line-through' : null }); }); }
  function s5(t, c) { const { k, u } = c;
    outPanel(c, { y: 270, h: 140 });
    if (k === 0) { card(170, 90, 260, 70, { rx: 10, stroke: ACC, s: pop(u, 0.2) }); mono(170, 84, 'logrotate.timer', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.3) }); mono(170, 106, 'OnCalendar=daily', { 'font-size': 13.5, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      clock(170, 200, 28, seg(u, 0.4, 1.4), ACC, '하루 한 번');
      card(480, 90, 260, 70, { rx: 10, stroke: OFF, dash: '5 4', s: pop(u, 0.8) }); mono(480, 84, '/etc/cron.daily/logrotate', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.9) }); tx(480, 106, 'systemd가 있으면 건너뜀', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      [['/etc/logrotate.conf', '전역 기본값'], ['/etc/logrotate.d/*', '서비스별']].forEach(([a, b], i) => { const s = pop(u, 1.4 + i * 0.3); card(800, 70 + i * 80, 260, 60, { rx: 10, stroke: INFO, s }); mono(800, 64 + i * 80, a, { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, opacity: s }); tx(800, 86 + i * 80, b, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: s }); });
      sub(480, 244, '이 WSL Ubuntu에서 본 그대로: timer가 돌리고 cron 스크립트는 exit 0', fade(u, 2.0)); }
    if (k === 1 || k === 2) { const L = k === 1 ? [['access.log', 'live'], ['access.log.1', 'rot'], ['access.log.2.gz', 'gz'], ['…', 'gz'], ['access.log.14.gz', 'gz']] : [['access.log  (새 빈 파일)', 'live'], ['access.log.1', 'rot']];
      files(40, 60, L, u, 0.2);
      if (k === 1) { tx(300, 98, '← delaycompress: .1은 아직 원문', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.2) }); tx(300, 132, '← compress: 그 뒤로 gzip', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.4) });
        tx(300, 200, '← rotate 14: 열네 개까지 보관', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.6) });
        R.snippet(640, 40, ['/var/log/nginx/*.log {', '    daily', '    rotate 14', '    compress', '    delaycompress', '}'], { fs: 13.5, op: fade(u, 0.3) }); }
      if (k === 2) { card(560, 80, 170, 56, { rx: 10, text: 'nginx', fs: 15, mono: true, stroke: INK, s: 1 });
        const re = u > 1.6; grow(560, 108, re ? 280 : 290, re ? 60 : 94, seg(u, 0.2, 0.6), re ? GOOD : WARN, { dash: re ? null : '5 4' });
        tx(640, 170, re ? '새 access.log를 연다' : '이름이 바뀐 .1에 계속 쓴다', { 'font-size': 14, 'font-weight': 700, fill: re ? GOOD : WARN, opacity: fade(u, 0.5) });
        fly(880, 40, 640, 80, seg(u, 0.9, 1.6), 'kill -USR1', { mono: true, fill: WARN });
        tx(300, 218, 'create 0640 www-data adm로 새 파일을 만든 뒤 postrotate가 알린다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.9) }); } }
    if (k === 3) { const O = [['daily', '주기'], ['rotate 14', '보관 개수'], ['compress', 'gzip'], ['delaycompress', '.1은 원문'], ['missingok', '없어도 OK'], ['notifempty', '비면 건너뜀'], ['create 0640', '새 파일 권한'], ['postrotate', '후처리']];
      O.forEach(([a, b], i) => { const x = 40 + (i % 4) * 225, y = 70 + Math.floor(i / 4) * 80, s = pop(u, 0.2 + i * 0.2); card(x + 100, y, 200, 60, { rx: 10, stroke: i < 2 ? ACC : GRID, s });
        mono(x + 100, y - 4, a, { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', fill: i < 2 ? ACC : INK, opacity: s }); tx(x + 100, y + 18, b, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: s }); });
      tx(480, 236, 'daily × rotate 14 = 2주 보관', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 2.1) }); }
    if (k === 4 || k === 5) { const L = ['/var/log/myapp/*.log {', '    daily', '    rotate 7', '    compress', '    missingok', '    notifempty', '    create 0640 app app', '    postrotate', '        systemctl reload myapp || true', '    endscript', '}'];
      const hi = k === 4 ? [0, 1, 2, 6] : [7, 8, 9];
      L.forEach((s, i) => { const y = 44 + i * 20, on = hi.includes(i); if (on) el('rect', { x: 30, y: y - 14, width: 400 * seg(u, 0.2 + hi.indexOf(i) * 0.2, 0.6 + hi.indexOf(i) * 0.2), height: 19, rx: 3, fill: ACCBG });
        mono(40, y, s, { 'font-size': 13.5, fill: on ? ACC : INK, 'font-weight': on ? 700 : 500 }); });
      mono(560, 40, '/etc/logrotate.d/myapp', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      if (k === 4) { person(560, 130, 'app', { stroke: ACC }); grow(600, 130, 700, 130, seg(u, 1.2, 1.6), ACC); card(790, 130, 170, 50, { rx: 8, text: 'myapp.log 쓰기', fs: 14, stroke: ACC, s: pop(u, 1.6) });
        tx(740, 200, 'create 소유자가 앱 계정이어야 회전 뒤에도 쓴다', { 'font-size': 13.5, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 2.0) }); }
      if (k === 5) { cmd(700, 90, 'systemctl reload myapp', pop(u, 0.8)); if (u > 1.4) { cross(860, 90, 10, pop(u, 1.4)); }
        grow(700, 112, 700, 160, seg(u, 1.6, 2.0), GOOD); pill(700, 180, '|| true → 회전은 끝까지', GOOD, pop(u, 2.0), { fs: 13.5 });
        sub(700, 226, 'reload를 못 하는 앱이면 copytruncate를 검토한다', fade(u, 2.3)); } }
    if (k === 6) { terminal(30, 30, 430, 220, ['$ logrotate -d -s state myapp.conf', ['rotating pattern: …/*.log after 1 days', 'var(--panel)'], ['  empty log files are not rotated,', 'var(--panel)'], ['  (3 rotations), old logs are removed', 'var(--panel)'], ['(아무 파일도 바뀌지 않음)', 'var(--off)']], 1 + seg(u, 0.2, 1.0) * 4, { title: '실험: /tmp에서 rotate 3', fs: 13.5 });
      const runs = [['myapp.log', 'myapp.log.1'], ['myapp.log', 'myapp.log.1', 'myapp.log.2.gz'], ['myapp.log', 'myapp.log.1', 'myapp.log.2.gz', 'myapp.log.3.gz'], ['myapp.log', 'myapp.log.1', 'myapp.log.2.gz', 'myapp.log.3.gz']];
      runs.forEach((r, i) => { const a = seg(u, 1.1 + i * 0.35, 1.4 + i * 0.35), x = 490 + i * 115; mono(x, 44, '-f #' + (i + 1), { 'font-size': 13.5, 'font-weight': 700, opacity: a });
        r.forEach((f, j) => { const st = j === 0 ? GOOD : j === 1 ? WARN : MUT; el('rect', { x, y: 56 + j * 30, width: 108, height: 24, rx: 4, fill: SOFT, stroke: st, 'stroke-width': 1.4, opacity: a }); mono(x + 6, 73 + j * 30, f.replace('myapp.log', 'm.log'), { 'font-size': 13.5, fill: st, opacity: a }); }); });
      tx(720, 200, '네 번째부터는 .3.gz 다음 것이 지워져 넷만 남는다', { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.5) });
      sub(720, 226, '(m.log = myapp.log을 줄여 씀)', fade(u, 2.5)); }
  }

  const quiz = [
    { q: '옵션 없이 journalctl -u myapp를 쳤을 때 보이는 범위는 무엇인가?',
      o: ['현재 부팅의 로그만', '저장된 모든 부팅의 로그', '최근 100줄만'], a: 1,
      why: '부팅을 좁히는 것은 -b다. 실험에서도 옵션 없이 치자 첫 줄이 15번 전 부팅 날짜였다.' },
    { q: '사고가 난 서비스에 붙었을 때 가장 먼저 치기 좋은 형태는 무엇인가?',
      o: ['journalctl -f', 'journalctl -u myapp -n 100', 'journalctl -u myapp -fn 100'], a: 2,
      why: '-n 100으로 직전 맥락을 보고 -f로 그 자리에서 새 줄을 따라간다. -u 없이 -f만 치면 온 시스템 로그가 쏟아진다.' },
    { q: '앱이 stderr로 "DB connection lost" 를 찍었는데 journalctl -p err에 보이지 않는다. 이유는 무엇인가?',
      o: ['stderr 줄은 기본 우선순위가 info(6)라서', 'journalctl은 stderr를 저장하지 않아서', '-p err는 시스템 로그만 보여서'], a: 0,
      why: 'journal은 stderr 줄도 저장하지만 우선순위는 기본 info다. <3> 접두사나 로깅 라이브러리 연동이 있어야 err로 남는다.' },
    { q: 'nginx 기본 access.log에서 5xx 응답만 뽑는 awk 조건은 무엇인가?',
      o: ["awk '$9 >= 500'", "awk '$1 >= 500'", "awk '$5 >= 500'"], a: 0,
      why: '공백으로 자르면 상태 코드가 9번째 필드다. 1번째는 접속한 IP다.' },
    { q: 'logrotate 설정에 delaycompress가 있을 때 회전 직후 access.log.1은 어떤 상태인가?',
      o: ['바로 gzip으로 압축된다', '삭제된다', '압축하지 않은 원문으로 남는다'], a: 2,
      why: '가장 최근에 넘긴 .1은 아직 프로세스가 쓰고 있을 수 있어 한 번 미룬다. 실험에서도 .1 만 원문이고 .2부터 .gz 였다.' },
  ];

  const summary = [
    'journalctl -u로 한 서비스의 로그만 고르고, -fn 100으로 맥락과 새 줄을 같이 본다.',
    '--since로 시간을 자르고 -p err로 심각도를 좁힌다. stderr 줄은 기본이 info다.',
    '/var/log의 텍스트 로그는 grep, awk로 바로 캐고, 커널 쪽 원인은 dmesg에 남는다.',
    'logrotate는 하루 한 번 파일을 돌려 압축하고 rotate 개수만큼만 남긴다.',
  ];
  const review = [
    { q: '새벽에 서버가 재부팅됐다. 재부팅 전 myapp 로그가 journalctl -b -1에 하나도 없다. 먼저 의심할 것은?',
      o: ['journal이 /run/log/journal 메모리에만 저장되고 있었다', 'myapp이 로그를 stdout으로 썼다', '-b -1은 현재 부팅을 뜻한다'], a: 0,
      why: '메모리 저장(volatile)이면 재부팅과 함께 사라진다. /var/log/journal에 디스크로 남아야 지난 부팅을 볼 수 있다.' },
    { q: '배포 뒤 30분 동안의 에러만 장애 보고서에 붙이려 한다. 알맞은 한 줄은?',
      o: ['journalctl -f | grep error', 'journalctl -u myapp --since "30 min ago" -p err', 'tail -n 30 /var/log/syslog'], a: 1,
      why: '시간으로 먼저 자르고 레벨로 좁히면 같은 명령으로 다시 뽑아도 같은 근거가 나온다.' },
    { q: 'logrotate가 돌고 나서 nginx의 새 access.log가 계속 0바이트다. 먼저 볼 곳은?',
      o: ['rotate 숫자', 'compress 줄', 'postrotate의 USR1 신호'], a: 2,
      why: 'reopen 신호가 없으면 nginx는 이름이 바뀐 .1 파일에 계속 쓴다. postrotate가 돌았는지부터 본다.' },
  ];

  R.page({ title: '로그 따라가기', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
