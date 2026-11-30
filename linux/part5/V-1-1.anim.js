/* V-1-1 systemd unit — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: unit 파일 줄이 실제로 채워지고, 그 줄이 만드는 것(부팅 순서, 실행 계정, 재시작, 심볼릭 링크, 캐시)을 옆에 그린다.
 * 숫자: 코드 주석과 STEPS 데이터, WSL Ubuntu(systemd 259)에서 systemctl --user 로 돌려 본 결과만. PID·시각은 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, bump, tw, tween, card, spans, mono, sub, lbl, pill, banner, grow, fly, dot, zone, terminal, cross, check, lock, clock } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통 ----------
  // unit 파일 한 줄 색칠: [섹션] / 키=값 / # 주석
  function ini(x, y, s, o) { o = o || {}; const fs = o.fs || 13.5, op = o.op ?? 1;
    if (!s) return;
    if (s[0] === '[') return mono(x, y, s, { 'font-size': fs, 'font-weight': 800, fill: ACC, opacity: op });
    if (s[0] === '#') return mono(x, y, s, { 'font-size': fs, fill: MUT, opacity: op });
    const i = s.indexOf('=');
    if (i < 0) return mono(x, y, s, { 'font-size': fs, fill: INK, opacity: op });
    return spans(x, y, [[s.slice(0, i), { fill: INK, 'font-weight': 700 }], ['=', { fill: MUT }], [s.slice(i + 1), { fill: o.vcol || INFO }]], { 'font-size': fs, opacity: op }); }
  // 파일 창: 위에 경로 띠
  function filePanel(x, y, w, h, name, o) { o = o || {};
    el('rect', { x, y, width: w, height: h, rx: 10, fill: PANEL, stroke: o.stroke || GRID, 'stroke-width': o.sw || 1.6, opacity: o.op ?? 1 });
    el('rect', { x, y, width: w, height: 28, rx: 10, fill: SOFT, opacity: o.op ?? 1 }); el('rect', { x, y: y + 18, width: w, height: 10, fill: SOFT, opacity: o.op ?? 1 });
    mono(x + 12, y + 19, name, { 'font-size': 13.5, fill: MUT, 'font-weight': 700, opacity: o.op ?? 1 }); }
  // 폴더·파일 이름표 (트리용)
  function node(x, y, s, o) { o = o || {}; const fs = o.fs || 14, w = tw(s, fs) + 22;
    el('rect', { x, y: y - 14, width: w, height: 26, rx: 6, fill: o.fill || PANEL, stroke: o.stroke || GRID, 'stroke-width': o.sw || 1.6, opacity: o.op ?? 1, 'stroke-dasharray': o.dash });
    mono(x + 11, y + 4, s, { 'font-size': fs, fill: o.color || INK, 'font-weight': o.fw || 600, opacity: o.op ?? 1 }); return w; }
  // 상태 알약 (inactive / active / failed …)
  function state(cx, cy, s, sc) { const col = /failed/.test(s) ? BAD : /activ(e|ating)|running/.test(s) && !/inactive/.test(s) ? GOOD : /restart|reload/.test(s) ? WARN : MUT;
    return pill(cx, cy, s, col, sc ?? 1, { mono: true, fs: 13.5, fill: col === GOOD ? GOODBG : col === BAD ? BADBG : col === WARN ? WARNBG : PANEL }); }
  // 프로세스 상자: 이름 + PID
  function proc(cx, cy, name, pid, o) { o = o || {}; const g = card(cx, cy, o.w || 150, 52, { rx: 10, stroke: o.stroke || INK, sw: 2.2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, pid ? -3 : 5, name, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, class: 'mono', fill: o.stroke || INK }, g);
    if (pid) tx(0, 17, pid, { 'text-anchor': 'middle', 'font-size': 13.5, class: 'mono', fill: MUT }, g); return g; }
  const ex = (x, y, s, op) => tx(x, y, s, { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: op ?? 1 });   // "예시" 표시

  // ---------- 1. 세 섹션 ----------
  const UNIT = [
    ['[Unit]', 0], ['Description=My FastAPI Web Application', 0], ['Documentation=https://docs.example.com/myapp', 0],
    ['After=network-online.target postgresql.service', 1], ['Wants=network-online.target', 1], ['', 1],
    ['[Service]', 2], ['Type=simple', 2], ['User=app', 2], ['Group=app', 2], ['WorkingDirectory=/opt/myapp', 2], ['EnvironmentFile=/etc/myapp/env', 2],
    ['ExecStart=/opt/myapp/venv/bin/uvicorn main:app …', 3], ['Restart=always', 3], ['RestartSec=5', 3], ['StandardOutput=journal', 3], ['StandardError=journal', 3], ['', 3],
    ['[Install]', 4], ['WantedBy=multi-user.target', 4]];
  function unitFile(k, u) { const x = 18, y = 12, LH = 17.4;
    filePanel(x, y, 478, 396, '/etc/systemd/system/myapp.service');
    let j = 0;
    UNIT.forEach(([s, g], i) => { if (g > k) return; const yy = y + 50 + i * LH, cur = g === k;
      const a = cur ? seg(u, 0.2 + j * 0.22, 0.5 + j * 0.22) : 1; if (cur && s) j++;
      if (cur && s) el('rect', { x: x + 6, y: yy - 13, width: (466) * a, height: LH, rx: 4, fill: ACCBG });
      ini(x + 16 + (1 - a) * 10, yy, s, { op: a }); }); }
  const SECS = [['[Unit]', '정체 · 의존성'], ['[Service]', '실행 방법'], ['[Install]', '부팅 연결']];
  function secChips(k, u) { const at = k <= 1 ? 0 : k <= 3 ? 1 : 2;
    SECS.forEach(([a, b], i) => { const cx = 590 + i * 150, on = i === at, done = i < at;
      card(cx, 386, 138, 46, { rx: 10, stroke: on ? ACC : done ? GOOD : GRID, sw: on ? 2.4 : 1.6, fill: on ? ACCBG : PANEL, dash: i > at ? '5 5' : null, s: on && seg(u, 0, 0.6) < 1 ? 1 + bump(u, 0) : 1 });
      mono(cx, 382, a, { 'font-size': 14, 'font-weight': 800, fill: on ? ACC : done ? GOOD : MUT, 'text-anchor': 'middle' });
      tx(cx, 400, i > at ? '아직 비어 있음' : b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); }
  function s1(t, c) { const { k, u } = c;
    unitFile(k, u); secChips(k, u);
    if (k === 0) { terminal(520, 40, 428, 120, ['$ systemctl status myapp', ['● myapp.service - My FastAPI Web Application', 'var(--panel)']], 1 + seg(u, 1.2, 2.2), { title: 'status 첫 줄' });
      fly(250, 76, 760, 116, seg(u, 0.4, 1.3), 'Description', { mono: true });
      tx(734, 200, 'Description이 status 화면의 제목이 된다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2) });
      sub(734, 226, '아직 무엇을 실행할지는 한 줄도 없다', fade(u, 2.2)); }
    if (k === 1) { const bars = [['network-online.target', 528, 720, 74, MUT], ['postgresql.service', 600, 772, 140, INFO], ['myapp.service', 776, 930, 206, ACC]];
      bars.forEach(([n, a, b, y, col], i) => { const g = E(u, 0.2 + i * 0.45, 0.9 + i * 0.45); if (g <= 0) return;
        mono(a, y - 8, n, { 'font-size': 13.5, 'font-weight': 700, fill: col, opacity: fade(u, 0.2 + i * 0.45) });
        el('rect', { x: a, y, width: (b - a) * g, height: 22, rx: 5, fill: col, opacity: 0.85 }); });
      el('line', { x1: 528, y1: 252, x2: 930, y2: 252, stroke: GRID, 'stroke-width': 1.6 }); tx(930, 272, '부팅 시간 →', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      grow(772, 164, 776, 204, seg(u, 1.5, 1.9), ACC); tx(762, 190, 'After: 그 뒤에 뜬다', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.7) });
      if (u > 2) el('path', { d: 'M 930 206 V 85 H 724', fill: 'none', stroke: MUT, 'stroke-width': 2, 'stroke-dasharray': '5 5', 'marker-end': 'url(#ra-ah)', opacity: fade(u, 2) });
      tx(940, 150, 'Wants', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', 'font-weight': 700, opacity: fade(u, 2.1) });
      tx(528, 312, 'After는 순서만 정한다. 꼭 있어야 하면 Requires를 함께 쓴다', { 'font-size': 13.5, fill: INK, opacity: fade(u, 2.3) }); }
    if (k === 2) { person(570, 92, 'app', { stroke: ACC });
      cross(640, 68, 9, pop(u, 1.9)); mono(652, 74, 'root', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.9) });
      [['실행 계정', 'User=app / Group=app'], ['작업 디렉토리', '/opt/myapp'], ['환경변수 파일', '/etc/myapp/env']].forEach(([a, b], i) => { const y = 170 + i * 46, g = E(u, 0.3 + i * 0.4, 0.9 + i * 0.4);
        el('rect', { x: 530, y: y - 18, width: 400 * g, height: 36, rx: 8, fill: i === 0 ? ACCBG : SOFT });
        tx(546, y + 5, a, { 'font-size': 14, 'font-weight': 700, opacity: g }); mono(670, y + 5, b, { 'font-size': 14, fill: INFO, opacity: g }); });
      tx(530, 318, 'User= 를 주면 그 계정의 권한만 갖는다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.1) }); }
    if (k === 3) { const dead = u > 1.3 && u < 2.1;
      proc(620, 90, 'uvicorn', 'PID 12345 (예시)', { stroke: dead ? BAD : ACC, op: dead ? 0.35 : 1, w: 170 });
      if (dead) cross(620, 90, 16, 1);
      R.dbIcon(860, 92, 'journal', { s: 0.8 });
      if (!dead) for (let i = 0; i < 3; i++) dot([[706, 84], [820, 84]], (u * 0.7 + i / 3) % 1, ACC, 5);
      tx(762, 70, 'stdout / stderr', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
      clock(620, 210, 26, seg(u, 1.3, 2.1), WARN, 'RestartSec=5');
      tx(680, 204, 'Restart=always', { 'font-size': 14, 'font-weight': 700, fill: WARN }); tx(680, 226, '죽으면 5초 뒤 다시 띄운다', { 'font-size': 13.5, fill: MUT });
      tx(530, 300, 'ExecStart는 절대 경로로 적는다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.2) });
      sub(734, 324, 'venv 안 명령은 systemd가 기본 경로에서 찾지 못한다', fade(u, 2.4)); }
    if (k === 4) { const x0 = 520;
      mono(x0, 62, '/etc/systemd/system/', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      node(x0 + 20, 96, 'myapp.service', { stroke: ACC, color: ACC });
      node(x0 + 20, 150, 'multi-user.target.wants/', { op: fade(u, 0.3) });
      node(x0 + 60, 204, 'myapp.service', { dash: '5 4', op: fade(u, 0.9), color: INFO, stroke: INFO });
      el('path', { d: `M ${x0 + 30} 110 V 150 M ${x0 + 30} 164 V 204 H ${x0 + 60}`, fill: 'none', stroke: GRID, 'stroke-width': 1.6 });
      const g = seg(u, 1.1, 1.9); if (g > 0) el('path', { d: `M ${x0 + 194} 204 C ${x0 + 300} 204, ${x0 + 300} 96, ${lerp(x0 + 300, x0 + 160, g)} 96`, fill: 'none', stroke: INFO, 'stroke-width': 2.2, 'marker-end': g > 0.97 ? 'url(#ra-ah)' : null });
      tx(x0 + 310, 160, '심볼릭 링크', { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.5) });
      tx(x0, 262, 'enable이 하는 일은 이 링크 하나를 만드는 것이다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.9) });
      sub(x0 + 214, 288, '부팅 때 multi-user.target이 wants/ 안의 것을 띄운다', fade(u, 2.2)); }
  }

  // ---------- 2. Type 과 Restart ----------
  const TYPES = ['simple', 'forking', 'oneshot', 'notify'];
  function typeChips(k, u) { TYPES.forEach((s, i) => { const on = (k === 0 && i === 0) || (k === 1 && i === 1) || (k === 2 && i >= 2), past = (k === 1 && i === 0) || (k === 2 && i < 2);
    pill(250 + i * 150, 388, 'Type=' + s, on ? ACC : past ? GOOD : OFF, on ? 1 + bump(u, 0.1) : 1, { mono: true, fs: 13.5, fill: on ? ACCBG : PANEL }); }); }
  function sysd(x, y, s) { return card(x, y, 120, 48, { rx: 10, text: 'systemd', fs: 15, fw: 800, stroke: INK, sw: 2.4, fill: SOFT, s }); }
  function life(x1, x2, y, u, col, o) { o = o || {}; if (u <= 0) return; el('line', { x1, y1: y, x2: lerp(x1, x2, clamp(u)), y2: y, stroke: col || ACC, 'stroke-width': o.sw || 6, 'stroke-linecap': 'round', opacity: o.op ?? 1, 'stroke-dasharray': o.dash }); }
  const RS = [['no', [0, 0, 0]], ['always', [1, 1, 1]], ['on-success', [1, 0, 0]], ['on-failure', [0, 1, 1]], ['on-abnormal', [0, 0, 1]]];
  function s2(t, c) { const { k, u } = c;
    if (k <= 2) typeChips(k, u);
    if (k === 0) { sysd(100, 130, pop(u, 0.1)); grow(162, 130, 262, 130, seg(u, 0.4, 0.8), MUT); sub(212, 118, 'ExecStart', fade(u, 0.5));
      proc(340, 130, 'uvicorn', 'PID 12345 (예시)', { s: pop(u, 0.8), w: 150 });
      life(420, 900, 130, seg(u, 1.1, 2.4), ACC);
      tx(660, 112, 'ExecStart가 띄운 그 프로세스가 계속 산다', { 'font-size': 14, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      tx(660, 160, 'Main PID = 이 프로세스', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      state(800, 236, 'active (running)', pop(u, 2.0)); sub(480, 290, 'uvicorn · gunicorn · node처럼 스스로 데몬이 되지 않는 앱', fade(u, 2.2)); }
    if (k === 1) { sysd(100, 110, 1); grow(162, 110, 262, 110, 1, MUT);
      proc(340, 110, 'nginx', '부모', { w: 120, op: u > 1.4 ? 0.4 : 1 }); life(402, 470, 110, seg(u, 0.2, 0.7), MUT, { sw: 5 });
      if (u > 1.4) cross(470, 110, 12, pop(u, 1.4));
      const f = seg(u, 0.6, 1.1); if (f > 0) el('path', { d: `M 440 112 Q 450 200 ${lerp(450, 500, f)} 200`, fill: 'none', stroke: ACC, 'stroke-width': 3 });
      life(500, 900, 200, seg(u, 1.0, 2.2), ACC); tx(520, 230, 'fork 한 자식이 서비스 본체', { 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.2) });
      tx(480, 82, '부모는 fork 후 바로 끝난다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) });
      node(640, 300, 'PIDFile=/var/run/myapp.pid', { stroke: WARN, color: WARN, op: fade(u, 1.8) }); grow(760, 286, 760, 210, seg(u, 2.0, 2.4), WARN);
      tx(640, 340, '이 파일로 본체 PID를 찾는다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.1) }); }
    if (k === 2) { sysd(100, 170, 1);
      tx(220, 84, 'oneshot', { 'font-size': 15, 'font-weight': 800, class: 'mono' }); life(330, 520, 80, seg(u, 0.2, 0.8), MUT);
      if (u > 0.8) check(536, 80, 9, pop(u, 0.8));
      state(650, 80, 'inactive', pop(u, 1.0)); sub(800, 85, '끝나면 이게 정상', fade(u, 1.1), { 'text-anchor': 'start' });
      sub(330, 116, 'RemainAfterExit=yes면 active로 남는다 · timer와 짝', fade(u, 1.2), { 'text-anchor': 'start' });
      tx(220, 230, 'notify', { 'font-size': 15, 'font-weight': 800, class: 'mono' }); life(330, 900, 226, seg(u, 1.2, 2.6), ACC);
      const up = seg(u, 1.7, 2.2); if (up > 0 && up < 1) fly(520, 226, 160, 190, up, 'READY=1', { mono: true });
      state(600, 280, u > 2.2 ? 'active' : 'activating', 1); sub(330, 330, '앱이 준비를 마치고 sd_notify로 알릴 때 active가 된다', fade(u, 2.3), { 'text-anchor': 'start' }); }
    if (k === 3) { const x0 = 250, y0 = 82, cw = 120, rh = 44;
      ['exit 0 (정상)', 'exit 1 (실패)', 'kill -9'].forEach((s, j) => tx(x0 + j * cw + cw / 2, y0 - 16, s, { 'font-size': 13.5, 'font-weight': 700, fill: MUT, 'text-anchor': 'middle' }));
      RS.forEach(([n, v], i) => { const y = y0 + i * rh, g = seg(u, 0.2 + i * 0.3, 0.6 + i * 0.3), on = n === 'on-failure';
        if (on && u > 1.9) el('rect', { x: 60, y: y - 4, width: x0 + 3 * cw - 50, height: rh - 2, rx: 8, fill: 'none', stroke: ACC, 'stroke-width': 2.5 });
        mono(x0 - 16, y + rh / 2 + 3, 'Restart=' + n, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', fill: on ? ACC : INK, opacity: g });
        v.forEach((b, j) => { const cx = x0 + j * cw + cw / 2, cy = y + rh / 2 - 2;
          el('rect', { x: cx - cw / 2 + 6, y: y + 2, width: cw - 12, height: rh - 10, rx: 6, fill: b ? GOODBG : SOFT, opacity: g });
          if (g > 0.5) (b ? check : cross)(cx, cy, 8, b ? 1 : 0.7); }); });
      clock(800, 150, 32, seg(u, 2.0, 2.8), WARN, 'RestartSec=5');
      tx(800, 230, '되살리기 전 5초 쉰다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      tx(800, 256, '보통은 on-failure', { 'font-size': 13.5, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }
    if (k === 4) { const ax = R.axes(110, 110, 720, 90, { x: [0, 60], y: [0, 1], xt: [0, 10, 20, 30, 40, 50, 60], xl: '초 (예시 시각)' });
      el('rect', { x: ax.X(0), y: 96, width: (ax.X(60) - ax.X(0)) * E(u, 0.1, 0.6), height: 8, rx: 4, fill: WARNBG });
      tx(ax.X(30), 88, 'StartLimitIntervalSec=60 · StartLimitBurst=5', { 'font-size': 13.5, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
      for (let i = 0; i < 6; i++) { const x = ax.X(i * 5.5), a = 0.5 + i * 0.3; if (u < a) continue;
        if (i < 5) { el('rect', { x: x - 3, y: 150, width: 18, height: 40, rx: 3, fill: GOOD, opacity: 0.8 }); cross(x + 6, 136, 6, pop(u, a + 0.15)); mono(x + 6, 175, String(i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: PANEL, 'font-weight': 700 }); }
        else { el('rect', { x: x - 3, y: 150, width: 18, height: 40, rx: 3, fill: 'none', stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '4 3' }); } }
      if (u > 2.0) { state(640, 170, 'failed', pop(u, 2.0)); mono(110, 280, 'Start request repeated too quickly.', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.1) }); }
      sub(480, 318, '여섯 번째 시작은 거절된다. 이 두 키는 [Unit] 섹션에 적는다', fade(u, 2.3));
      sub(480, 342, '([Service]에 두면 verify가 Unknown key로 무시한다고 알린다)', fade(u, 2.4)); }
    if (k === 5) { zone(330, 60, 300, 250, '', { fill: SOFT, stroke: ACC, sw: 2.5, rx: 18 });
      proc(480, 185, 'uvicorn', 'User=app', { w: 140, stroke: ACC });
      const P = [['/tmp', '전용 /tmp', 'PrivateTmp', 120, 90, GOOD], ['/usr · /etc', '읽기 전용', 'ProtectSystem', 120, 200, WARN], ['/home', '안 보임', 'ProtectHome', 120, 300, MUT],
        ['/var/log/myapp', '쓰기 허용', 'ReadWritePaths', 830, 120, GOOD], ['setuid', '권한 상승 막힘', 'NoNewPrivileges', 830, 250, BAD]];
      P.forEach(([p, d, key, x, y, col], i) => { const a = 0.2 + i * 0.35, s = pop(u, a); if (s <= 0) return;
        card(x, y, 190, 58, { rx: 10, stroke: col, sw: 2, s }); mono(x, y - 6, p, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, a) });
        tx(x, y + 16, d, { 'font-size': 13.5, fill: col, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, a) });
        mono(x, y + 44, key, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, a + 0.1) });
        grow(x < 480 ? x + 98 : x - 98, y, x < 480 ? 328 : 632, lerp(y, 185, 0.3), seg(u, a + 0.1, a + 0.4), col, { plain: true, dash: '4 4' }); });
      if (u > 2.0) { const s = pop(u, 2.0); card(480, 376, 560, 50, { rx: 8, stroke: BAD, sw: 1.8, fill: BADBG, s });
        mono(212, 372, 'PrivateTmp=true   # 격리된 /tmp', { 'font-size': 13.5, opacity: s }); mono(212, 392, '→ Failed to parse … ignoring  (줄 끝 주석은 값이 된다)', { 'font-size': 13.5, fill: BAD, 'font-weight': 700, opacity: s }); } }
  }

  // ---------- 3. systemctl 일상 명령 ----------
  const ST1 = ['● myapp.service - My FastAPI Web Application', '  Loaded: loaded (/etc/systemd/system/myapp.service; enabled)', '  Active: active (running) since Tue 2026-05-19 14:00:00 KST'];
  const ST2 = ['Main PID: 12345 (uvicorn)', '  Memory: 128.4M', '   Tasks: 5 (limit: 4915)', '  └─12345 /opt/myapp/venv/bin/uvicorn main:app', '', 'May 19 14:00:00 host uvicorn[12345]: INFO: started', 'May 19 14:00:01 host uvicorn[12345]: INFO: listening …'];
  function board(k, u, b) { // 오른쪽 위: 지금 실행 / 부팅 자동
    zone(560, 20, 380, 130, 'myapp.service', { fill: SOFT });
    const run = b.run, col = run ? GOOD : OFF;
    el('circle', { cx: 596, cy: 72, r: 11, fill: col }); tx(616, 77, '지금 실행', { 'font-size': 14, 'font-weight': 700 });
    mono(720, 77, b.runS, { 'font-size': 14, fill: run ? GOOD : MUT, 'font-weight': 700 });
    if (b.pid) mono(720, 98, b.pid, { 'font-size': 13.5, fill: MUT });
    if (b.link != null) { const on = b.link;
      el('path', { d: 'M 586 118 h 8 a 6 6 0 0 1 0 -12 h -4 M 606 112 h -8 a 6 6 0 0 1 0 12 h 4', fill: 'none', stroke: on ? INFO : OFF, 'stroke-width': 2.4 });
      tx(616, 121, '부팅 자동', { 'font-size': 14, 'font-weight': 700 }); mono(720, 121, on ? 'enabled' : 'disabled', { 'font-size': 14, 'font-weight': 700, fill: on ? INFO : MUT }); } }
  function s3(t, c) { const { k, u } = c, TW = 520;
    if (k === 0) { terminal(20, 20, TW, 160, ['$ sudo systemctl start myapp', ['(성공하면 아무것도 찍지 않는다)', 'var(--off)']], 1 + seg(u, 0.2, 0.9) + (u > 1.2 ? 1 : 0), { title: 'bash' });
      board(k, u, { run: u > 1.0, runS: u > 1.0 ? 'active (running)' : 'inactive', pid: u > 1.0 ? 'PID 12345 (예시)' : '' });
      if (u > 1.0) proc(750, 250, 'uvicorn', 'PID 12345 (예시)', { s: pop(u, 1.0), w: 180, stroke: GOOD });
      tx(750, 330, 'start는 지금만 띄운다. 재부팅하면 다시 내려가 있다', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 1.8) }); }
    if (k === 1) { terminal(20, 20, TW, 160, ['$ sudo systemctl stop myapp', '$ sudo systemctl restart myapp', '$ sudo systemctl reload myapp'], 0.5 + seg(u, 0, 2.2) * 2.5, { title: 'bash' });
      const ph = u < 0.8 ? 0 : u < 1.6 ? 1 : 2;
      board(k, u, { run: ph > 0, runS: ph === 0 ? 'inactive' : 'active (running)', pid: ph === 0 ? '' : 'PID 12346 (예시)' });
      [['stop', 210, '프로세스가 끝난다'], ['restart', 270, '죽이고 새로 띄운다 · 잠깐 끊김'], ['reload', 330, '같은 PID가 설정만 다시 읽는다']].forEach(([n, y, d], i) => { const a = 0.1 + i * 0.8, g = seg(u, a, a + 0.6);
        mono(40, y + 5, n, { 'font-size': 15, 'font-weight': 800, opacity: fade(u, a) });
        if (i === 0) { life(140, lerp(140, 300, g), y, 1, GOOD); if (g >= 1) cross(306, y, 8, 1); }
        if (i === 1) { life(140, 300, y, g, GOOD); if (g > 0.5) { cross(306, y, 8, 1); life(340, 520, y, (g - 0.5) * 2, GOOD); } }
        if (i === 2) { life(140, 520, y, g, GOOD); if (g > 0.5) { el('circle', { cx: 330, cy: y, r: 11, fill: WARN }); mono(330, y + 5, '↻', { 'font-size': 14, fill: PANEL, 'text-anchor': 'middle' }); } }
        tx(560, y + 5, d, { 'font-size': 14, fill: MUT, opacity: fade(u, a + 0.3) }); });
      sub(480, 385, 'reload는 ExecReload가 있는 서비스만 된다. 없으면 restart', fade(u, 2.4)); }
    if (k === 2 || k === 3) { const lines = ['$ systemctl status myapp'].concat(ST1.map((s) => [s, 'var(--panel)']), k === 3 ? ST2 : []);
      const shown = k === 2 ? 1 + seg(u, 0.2, 1.6) * 3 : 4 + seg(u, 0.2, 1.8) * 7;
      terminal(20, 20, 920, k === 2 ? 140 : 300, lines, shown, { title: 'systemctl status (예시)', fs: 13.5, lh: 21 });
      const marks = k === 2 ? [[1, 'unit 파일 경로 · enabled 여부'], [2, '지금 상태 · 시작 시각']] : [[4, '본체 PID'], [5, '메모리'], [9, '로그 꼬리 (journal)']];
      const base = k === 2 ? 0 : Math.max(0, Math.ceil(shown) - Math.floor((300 - 40) / 21));
      if (k === 2) marks.forEach(([row, s], i) => { const y = 64 + row * 21, a = 1.7 + i * 0.4;
        el('rect', { x: 28, y: y - 15, width: 904 * seg(u, a, a + 0.4), height: 20, rx: 4, fill: ACC, opacity: 0.3 });
        mono(40 + i * 440, 222, row === 1 ? 'Loaded' : 'Active', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, a) });
        tx(40 + i * 440, 248, s, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, a + 0.1) }); });
      if (k === 3) { tx(480, 360, 'Loaded가 enabled 인지, Active가 running 인지 먼저 본다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
        sub(480, 386, 'PID · 시각 · 호스트 이름은 환경마다 다르다', fade(u, 2.3)); } }
    if (k === 4) { terminal(20, 20, TW, 170, ['$ sudo systemctl enable --now myapp', ['Created symlink /etc/systemd/system/', 'var(--panel)'], ['  multi-user.target.wants/myapp.service', 'var(--panel)'], ['  → /etc/systemd/system/myapp.service.', 'var(--panel)']], 1 + seg(u, 0.3, 1.2) * 3, { title: 'bash', fs: 13.5 });
      board(k, u, { run: u > 1.4, runS: u > 1.4 ? 'active (running)' : 'inactive', pid: u > 1.4 ? 'PID 12345 (예시)' : '', link: u > 1.2 });
      node(40, 262, 'multi-user.target.wants/myapp.service', { stroke: INFO, color: INFO, dash: '5 4', op: fade(u, 0.8) });
      node(560, 262, '/etc/systemd/system/myapp.service', { stroke: ACC, color: ACC });
      grow(406, 262, 556, 262, seg(u, 1.0, 1.6), INFO);
      tx(480, 330, 'enable = 링크 만들기, --now = 거기에 start까지', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); }
    if (k === 5) { terminal(20, 20, TW, 150, ['$ sudo systemctl disable myapp', ["Removed '/etc/systemd/system/", 'var(--panel)'], ["  multi-user.target.wants/myapp.service'.", 'var(--panel)']], 1 + seg(u, 0.3, 1.0) * 2, { title: 'bash', fs: 13.5 });
      board(k, u, { run: true, runS: 'active (running)', pid: 'PID 12345 (예시)', link: u < 1.0 });
      if (u > 1.4) card(596, 72, 34, 34, { rx: 17, fill: 'none', stroke: GOOD, sw: 3, s: 1 + bump(u, 1.4) * 3 });
      node(40, 262, 'multi-user.target.wants/myapp.service', { stroke: OFF, color: OFF, dash: '5 4', op: 1 - fade(u, 1.0) * 0.7 });
      if (u > 1.0) cross(220, 262, 12, pop(u, 1.0));
      tx(480, 330, 'disable은 링크만 지운다. 도는 프로세스는 그대로다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      sub(480, 356, '같이 내리려면 disable --now', fade(u, 2.0)); }
    if (k === 6) { terminal(20, 20, 470, 380, ['$ systemctl is-active myapp', ['active', 'var(--panel)'], '$ echo $?', ['0', 'var(--panel)'], '$ systemctl is-enabled myapp', ['disabled', 'var(--panel)'], '$ echo $?', ['1', 'var(--panel)'], '$ systemctl list-units --type=service --failed', ['0 loaded units listed.', 'var(--panel)']], 1 + seg(u, 0.2, 2.0) * 9, { title: 'bash', fs: 13.5 });
      const rows = [['is-active', 'active', '0'], ['is-active', 'inactive', '3'], ['is-enabled', 'enabled', '0'], ['is-enabled', 'disabled', '1']];
      tx(720, 50, '대답과 종료 코드', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
      rows.forEach(([a, b, e], i) => { const y = 90 + i * 44, s = pop(u, 0.4 + i * 0.3);
        card(720, y, 380, 36, { rx: 8, stroke: e === '0' ? GOOD : GRID, s }); mono(546, y + 5, a, { 'font-size': 14, opacity: s }); mono(668, y + 5, b, { 'font-size': 14, 'font-weight': 700, opacity: s }); mono(890, y + 5, 'exit ' + e, { 'font-size': 14, 'text-anchor': 'end', fill: e === '0' ? GOOD : WARN, 'font-weight': 700, opacity: s }); });
      tx(720, 290, 'if systemctl is-active -q myapp; then …', { 'font-size': 14, class: 'mono', 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      sub(720, 316, '종료 코드라 스크립트 조건문에 바로 쓴다', fade(u, 2.0));
      sub(720, 356, '값은 WSL Ubuntu systemd 259에서 확인', fade(u, 2.2)); }
  }

  // ---------- 4. daemon-reload ----------
  const COLS = [['디스크 파일', 160], ['systemd 메모리', 480], ['실행 중 프로세스', 800]];
  function tag(cx, cy, v, s) { const nw = v === 'v2'; return card(cx, cy, 64, 30, { rx: 15, text: v, fs: 14, fw: 800, mono: true, fill: nw ? ACC : PANEL, color: nw ? PANEL : MUT, stroke: nw ? ACC : GRID, s }); }
  function layers(u, v, pid, o) { o = o || {};
    COLS.forEach(([n, x], i) => { card(x, 120, 230, 150, { rx: 12, stroke: i === o.hot ? ACC : GRID, sw: i === o.hot ? 2.6 : 1.6, fill: PANEL });
      tx(x, 70, n, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' }); });
    // 디스크: 파일 모양, 메모리: 칩, 프로세스: 상자
    el('path', { d: 'M 130 96 h 44 l 16 16 v 50 h -60 z', fill: SOFT, stroke: INK, 'stroke-width': 2 });
    el('rect', { x: 452, y: 98, width: 56, height: 56, rx: 6, fill: SOFT, stroke: INK, 'stroke-width': 2 }); for (let i = 0; i < 4; i++) { el('line', { x1: 444, y1: 108 + i * 12, x2: 452, y2: 108 + i * 12, stroke: INK, 'stroke-width': 2 }); el('line', { x1: 508, y1: 108 + i * 12, x2: 516, y2: 108 + i * 12, stroke: INK, 'stroke-width': 2 }); }
    proc(800, 126, 'uvicorn', pid, { w: 170, s: o.ps });
    v.forEach((vv, i) => tag(COLS[i][1] + (i === 0 ? 62 : i === 1 ? 70 : 0), i === 2 ? 178 : 168, vv, o.tagS && o.tagS[i])); }
  function s4(t, c) { const { k, u } = c;
    if (k <= 2) { const v = k === 0 ? [u > 0.8 ? 'v2' : 'v1', 'v1', 'v1'] : k === 1 ? ['v2', u > 1.2 ? 'v2' : 'v1', 'v1'] : ['v2', 'v2', u > 1.5 ? 'v2' : 'v1'];
      const pid = k === 2 && u > 1.5 ? 'PID 12346 (예시)' : 'PID 12345 (예시)';
      layers(u, v, pid, { hot: k, ps: k === 2 && u > 1.0 && u < 1.5 ? 0.6 : 1, tagS: [k === 0 ? 1 + bump(u, 0.8) * 2 : 1, k === 1 ? 1 + bump(u, 1.2) * 2 : 1, k === 2 ? 1 + bump(u, 1.5) * 2 : 1] });
      if (k === 0) { fly(60, 30, 150, 130, seg(u, 0.1, 0.8), 'vim', { mono: true, fill: INK });
        if (u > 1.3) { card(480, 260, 900, 56, { rx: 8, fill: WARNBG, stroke: WARN, sw: 1.8, s: pop(u, 1.3) });
          mono(44, 256, 'Warning: The unit file … of myapp.service changed on disk.', { 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.4) });
          mono(44, 276, "Run 'systemctl daemon-reload' to reload units.", { 'font-size': 13.5, fill: WARN, opacity: fade(u, 1.4) }); }
        tx(480, 330, '파일만 바뀌었다. systemd는 아직 옛 내용을 들고 있다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); }
      if (k === 1) { for (let i = 0; i < 4; i++) dot([[280, 120], [360, 120]], seg(u, 0.3 + i * 0.15, 1.1 + i * 0.15), ACC, 6);
        pill(320, 220, 'daemon-reload', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
        if (u > 1.5) cross(880, 176, 0, 0);
        tx(480, 300, '다시 읽기만 한다. 같은 PID가 옛 설정으로 계속 돈다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
        sub(480, 326, '실험: daemon-reload 뒤 RestartSec은 바뀌었고 MainPID는 그대로였다', fade(u, 2.1)); }
      if (k === 2) { for (let i = 0; i < 4; i++) dot([[600, 120], [700, 120]], seg(u, 0.2 + i * 0.15, 0.9 + i * 0.15), ACC, 6);
        pill(650, 220, 'restart', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
        ['파일 수정', 'daemon-reload', 'restart'].forEach((s, i) => { const s2 = pop(u, 1.7 + i * 0.25); card(250 + i * 230, 320, 190, 44, { rx: 22, text: (i + 1) + '. ' + s, fs: 14, stroke: ACC, fill: ACCBG, s: s2 }); if (i < 2) grow(347 + i * 230, 320, 383 + i * 230, 320, seg(u, 1.9 + i * 0.25, 2.1 + i * 0.25), ACC); }); } }
    if (k === 3) { mono(40, 50, '/etc/systemd/system/', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      node(60, 90, 'myapp.service', { stroke: INK }); lock(250, 92, true, MUT, 0.8); tx(272, 96, '원본은 그대로 둔다', { 'font-size': 13.5, fill: MUT });
      node(60, 150, 'myapp.service.d/', { op: fade(u, 0.4) });
      node(100, 206, 'override.conf', { stroke: ACC, color: ACC, op: fade(u, 0.9), s: 1 });
      el('path', { d: 'M 70 104 V 150 M 70 164 V 206 H 100', fill: 'none', stroke: GRID, 'stroke-width': 1.6, opacity: fade(u, 0.4) });
      terminal(500, 40, 440, 120, ['$ sudo systemctl edit myapp', ['(편집기가 열리고, 저장하면 daemon-reload)', 'var(--off)']], 1 + seg(u, 0.3, 1.2), { title: 'bash', fs: 13.5 });
      // 겹쳐 쌓이는 두 장
      const g = E(u, 1.3, 2.1);
      card(650, 280, 250, 90, { rx: 10, stroke: INK, fill: PANEL }); mono(540, 262, 'myapp.service', { 'font-size': 13.5, fill: MUT }); mono(540, 284, 'Environment= (없음)', { 'font-size': 13.5 });
      card(lerp(860, 700, g), lerp(350, 330, g), 250, 90, { rx: 10, stroke: ACC, sw: 2.4, fill: ACCBG, op: fade(u, 1.2) });
      mono(lerp(860, 700, g) - 110, lerp(350, 330, g) - 18, 'override.conf', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.2) });
      mono(lerp(860, 700, g) - 110, lerp(350, 330, g) + 4, 'PORT=8080 덮어씀', { 'font-size': 13.5, opacity: fade(u, 1.2) });
      tx(40, 300, '패키지 업데이트가 원본을 바꿔도', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.2) }); tx(40, 324, '덮어쓴 줄은 남는다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 4) { terminal(20, 20, 560, 380, ['$ systemctl cat myapp', ['# /etc/systemd/system/myapp.service', 'var(--off)'], ['[Unit]', 'var(--panel)'], ['Description=My FastAPI Web Application', 'var(--panel)'], ['…', 'var(--panel)'], '', ['# /etc/systemd/system/myapp.service.d/override.conf', 'var(--off)'], ['[Service]', 'var(--panel)'], ['Environment="PORT=8080"', 'var(--panel)'], ['MemoryMax=512M', 'var(--panel)']], 1 + seg(u, 0.2, 1.8) * 9, { title: 'systemctl cat (형식은 실험 결과 그대로)', fs: 13.5 });
      tx(760, 80, '파일 두 장이 위에서부터', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      tx(760, 104, '합쳐진 것이 지금 설정이다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      card(760, 200, 300, 70, { rx: 10, stroke: WARN, fill: WARNBG, s: pop(u, 2.2) });
      mono(760, 194, 'MemoryLimit=512M', { 'font-size': 14, 'text-anchor': 'middle', fill: BAD, 'text-decoration': 'line-through', opacity: fade(u, 2.2) });
      tx(760, 218, '옛 이름은 systemd 259가 무시한다', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 2.3) }); }
    if (k === 5) { tx(40, 50, 'StartLimit 카운터', { 'font-size': 15, 'font-weight': 700 });
      for (let i = 0; i < 5; i++) { const full = u < 1.0 || u > 2.4 ? (u < 1.0 ? 1 : 0) : 1 - seg(u, 1.0, 1.5);
        el('rect', { x: 40 + i * 52, y: 66, width: 44, height: 30, rx: 5, fill: BAD, opacity: 0.15 + 0.7 * full }); }
      state(420, 82, u < 1.4 ? 'failed' : u < 1.9 ? 'inactive' : 'active (running)', 1);
      terminal(20, 120, 520, 140, ['$ sudo systemctl start myapp', ["Job for myapp.service failed …", 'var(--off)'], '$ sudo systemctl reset-failed myapp', '$ sudo systemctl start myapp'], 1 + seg(u, 0.2, 1.8) * 3, { title: 'bash', fs: 13.5 });
      terminal(20, 280, 920, 120, ['$ systemd-analyze verify /etc/systemd/system/myapp.service', ['myapp.service: Command /opt/myapp/venv/bin/uvicorn is not executable:', 'var(--panel)'], ['  No such file or directory', 'var(--panel)']], seg(u, 1.9, 2.0) + seg(u, 2.0, 2.6) * 2, { title: 'verify (WSL에서 /opt/myapp 없이 돌린 결과)', fs: 13.5 });
      tx(740, 160, 'failed면 start도 거절된다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      tx(740, 186, 'reset-failed로 카운터를 비운다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      tx(740, 236, 'verify는 경로 오타를 미리 잡는다', { 'font-size': 14, fill: ACC, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
  }

  // ---------- 5. --user ----------
  function halves(u) { zone(20, 14, 450, 392, '시스템 (root)', { fill: SOFT }); zone(490, 14, 450, 392, '사용자 (내 계정)', { fill: ACCBG, color: ACC }); }
  function s5(t, c) { const { k, u } = c;
    halves(u);
    if (k === 0) { node(44, 80, '/etc/systemd/system/', { stroke: INK }); lock(300, 82, true, INK, 0.9); pill(245, 140, 'sudo 필요', BAD, pop(u, 0.4), { fs: 13.5 });
      node(514, 80, '~/.config/systemd/user/', { stroke: ACC, color: ACC, op: fade(u, 0.8) });
      const s = pop(u, 1.2); person(600, 190, 'hong (예시)', { s, stroke: ACC }); cross(700, 140, 10, pop(u, 1.6)); mono(718, 146, 'sudo', { 'font-size': 14, fill: BAD, 'font-weight': 700, 'text-decoration': 'line-through', opacity: fade(u, 1.6) });
      tx(715, 300, '홈 아래에 두면 내 계정의 systemd가 맡는다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      tx(245, 300, '/etc 아래는 시스템 것', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); }
    if (k === 1) { filePanel(510, 46, 410, 200, '~/.config/systemd/user/notes-sync.service');
      ['[Unit]', 'Description=Sync my notes to git', '[Service]', 'Type=oneshot', 'ExecStart=%h/scripts/sync-notes.sh'].forEach((s, i) => ini(526, 96 + i * 26, s, { op: fade(u, 0.2 + i * 0.2) }));
      const g = seg(u, 1.4, 2.2); if (g > 0) fly(650, 236, 715, 300, g, '%h', { mono: true });
      if (u > 2.2) { card(715, 300, 300, 40, { rx: 8, stroke: ACC, fill: PANEL, s: pop(u, 2.2) }); mono(715, 305, '/home/hong/scripts/sync-notes.sh', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700 }); ex(870, 340, '예시', 1); }
      tx(245, 120, '구조는 시스템 unit과 같다', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
      tx(245, 150, '%h = 내 홈 디렉토리', { 'font-size': 14, fill: ACC, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.5) }); }
    if (k === 2) { node(60, 100, 'multi-user.target', { stroke: INK }); sub(245, 150, '시스템의 기본 타깃', 1);
      node(540, 100, 'default.target', { stroke: ACC, color: ACC }); node(740, 100, 'multi-user.target', { stroke: OFF, color: OFF, op: fade(u, 0.3) }); if (u > 0.6) cross(830, 100, 10, pop(u, 0.6));
      node(560, 190, 'default.target.wants/notes-sync.service', { stroke: INFO, color: INFO, dash: '5 4', op: fade(u, 1.0), fs: 13.5 });
      grow(600, 116, 600, 176, seg(u, 1.0, 1.4), INFO);
      tx(715, 270, 'WantedBy=default.target', { 'font-size': 15, class: 'mono', 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(715, 298, '로그인하면 이 타깃이 묶인 것을 띄운다', { 'font-size': 14, 'text-anchor': 'middle', opacity: fade(u, 1.9) }); }
    if (k === 3) { terminal(36, 60, 890, 260, ['$ systemctl --user daemon-reload', '$ systemctl --user start notes-sync', '$ systemctl --user enable notes-sync', ["Created symlink '~/.config/systemd/user/default.target.wants/notes-sync.service' …", 'var(--panel)'], '$ journalctl --user -u notes-sync -f', ['Nov 30 16:23:13 host systemd[375]: Started notes-sync.service …', 'var(--panel)']], 1 + seg(u, 0.2, 2.2) * 5, { title: '--user를 모든 명령에 (출력 형식은 실험 결과, 이름·시각은 예시)', fs: 13.5 });
      tx(480, 360, '--user를 빼면 시스템 쪽에서 찾다가 Unit not found', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }
    if (k === 4) { const lanes = [['linger 없음', 140, false], ['linger 있음', 290, true]];
      lanes.forEach(([n, y, on], i) => { tx(40, y - 34, n, { 'font-size': 15, 'font-weight': 800, fill: on ? ACC : INK });
        tx(40, y + 5, '로그인 세션', { 'font-size': 13.5, fill: MUT }); life(160, 520, y, E(u, 0.2, 1.0), INFO, { sw: 8 });
        tx(40, y + 45, 'systemd --user', { 'font-size': 13.5, fill: MUT, class: 'mono' }); life(160, on ? 920 : 520, y + 40, E(u, 0.2, on ? 2.4 : 1.0), on ? ACC : OFF, { sw: 8 });
        if (u > 1.0) { el('line', { x1: 524, y1: y - 22, x2: 524, y2: y + 60, stroke: MUT, 'stroke-dasharray': '4 4', 'stroke-width': 1.6 }); tx(530, y - 10, '로그아웃', { 'font-size': 13.5, fill: MUT }); }
        if (!on && u > 1.1) cross(536, y + 40, 8, pop(u, 1.1)); });
      tx(720, 380, 'sudo loginctl enable-linger $USER', { 'font-size': 14, class: 'mono', 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 2.0) }); }
    if (k === 5) { terminal(510, 40, 410, 120, ['$ loginctl show-user $USER | grep Linger', ['Linger=yes', 'var(--panel)']], 1 + seg(u, 0.3, 0.9), { title: 'bash', fs: 13.5 }); if (u > 1.0) check(870, 130, 12, pop(u, 1.0));
      const rows = [['unit 위치', '/etc/systemd/system/', '~/.config/systemd/user/'], ['명령', 'sudo systemctl', 'systemctl --user'], ['기본 타깃', 'multi-user.target', 'default.target'], ['로그', 'journalctl -u', 'journalctl --user -u']];
      rows.forEach(([a, b, d], i) => { const y = 210 + i * 46, s = seg(u, 1.0 + i * 0.3, 1.4 + i * 0.3);
        tx(40, y + 5, a, { 'font-size': 14, 'font-weight': 700, opacity: s }); mono(150, y + 5, b, { 'font-size': 13.5, opacity: s }); mono(514, y + 5, d, { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: s }); });
      tx(245, 120, '설정했으면 확인까지', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) }); }
  }
  const person = R.person;

  // 장면(Step)마다 확인 문제 하나
  const quiz = [
    { q: 'After=postgresql.service만 적고 Requires는 적지 않았다. postgresql이 시작에 실패하면 myapp은 어떻게 되는가?',
      o: ['myapp도 시작되지 않는다', '순서만 뒤로 밀릴 뿐 myapp은 그대로 뜬다', 'systemd가 postgresql을 대신 다시 띄운다'], a: 1,
      why: 'After는 순서만 정한다. 상대가 없거나 실패해도 함께 멈추게 하려면 Requires를 같이 적어야 한다.' },
    { q: 'Restart=on-failure인 서비스가 exit 0으로 정상 종료했다. systemd는 무엇을 하는가?',
      o: ['5초 뒤 다시 띄운다', '아무것도 하지 않는다', 'failed로 표시한다'], a: 1,
      why: 'on-failure는 0이 아닌 종료 코드나 시그널로 죽었을 때만 되살린다. 정상 종료까지 되살리려면 always를 쓴다.' },
    { q: '돌고 있는 서비스에 systemctl disable만 쳤다. 바로 일어나는 일은 무엇인가?',
      o: ['wants/의 심볼릭 링크만 지워지고 프로세스는 계속 돈다', '프로세스가 멈추고 링크는 남는다', '둘 다 그대로이고 재부팅 뒤에 반영된다'], a: 0,
      why: 'disable은 enable이 만든 링크를 지우는 일이다. 지금 프로세스까지 내리려면 disable --now를 쓴다.' },
    { q: 'unit 파일을 고치고 daemon-reload까지 했다. 도는 프로세스의 설정은 언제 바뀌는가?',
      o: ['daemon-reload 하는 순간', 'restart로 다시 띄울 때', '다음 부팅 때만'], a: 1,
      why: 'daemon-reload는 systemd가 파일을 다시 읽는 일이다. 실험에서도 MainPID는 그대로였고 restart 뒤에 새 PID가 생겼다.' },
    { q: 'sudo 없이 내 계정으로 서비스를 띄우려면 unit 파일을 어디에 두는가?',
      o: ['/etc/systemd/system/', '/usr/lib/systemd/system/', '~/.config/systemd/user/'], a: 2,
      why: '홈 아래 user 폴더의 unit은 내 계정의 systemd가 관리한다. 명령마다 --user를 붙이고, 타깃은 default.target이다.' },
  ];

  const summary = [
    'unit 파일은 [Unit] 정체와 순서, [Service] 실행 방법, [Install] 부팅 연결의 세 칸이다.',
    'Type은 프로세스가 어떻게 살아 있는지, Restart는 언제 되살릴지를 정한다.',
    'enable은 wants/ 폴더에 심볼릭 링크를 만들 뿐이고, 지금 띄우는 것은 start다.',
    'unit을 고치면 daemon-reload로 다시 읽히고 restart를 해야 프로세스에 반영된다.',
  ];
  const review = [
    { q: 'ProtectSystem=strict 줄 끝에 # 주석을 붙였더니 보호가 걸리지 않았다. 먼저 의심할 것은?',
      o: ['systemd가 줄 끝 주석을 값으로 읽어 그 줄을 무시했다', 'daemon-reload를 너무 자주 했다', 'User=app이라서 보호가 꺼졌다'], a: 0,
      why: 'unit 파일의 # 주석은 줄 맨 앞에서만 주석이다. verify로 보면 Failed to parse … ignoring이 나오니 주석은 따로 한 줄에 쓴다.' },
    { q: 'Restart=always 인데 서비스가 몇 번 죽고 나서 start를 쳐도 뜨지 않는다. 다음에 칠 명령은?',
      o: ['systemctl enable --now', 'systemctl reset-failed 뒤 start', 'systemctl daemon-reload만'], a: 1,
      why: 'StartLimit 한도를 넘으면 failed로 고정되고 start도 거절된다. reset-failed로 카운터를 비운 뒤 다시 띄운다.' },
    { q: 'drop-in으로 PORT를 바꿨는데 적용됐는지 확인하고 싶다. 가장 알맞은 명령은?',
      o: ['cat /etc/systemd/system/myapp.service', 'systemctl is-enabled myapp', 'systemctl cat myapp'], a: 2,
      why: 'systemctl cat은 원본 뒤에 override.conf를 이어 보여 준다. 원본 파일만 열면 덮어쓴 줄이 보이지 않는다.' },
  ];

  R.page({ title: 'systemd unit 만들기', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
