/* IV-1-1 ip / netstat / ss / lsof — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 인터페이스 = 랜 포트 판, 라우팅 표 = 출구를 고르는 표, 소켓 = 서버 벽의 문(포트)과 그 문을 잡은 프로세스.
 * IP·포트·PID 는 페이지의 예시 값이다. "직접 해보기" 의 출력 형식은 WSL Ubuntu(iproute2 6.19)에서 확인했다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    server, person, cross, check, lock, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG, HL } = C;

  // ---------- 공용 부품 ----------
  const term = (x, y, w, h, lines, shown, o) => terminal(x, y, w, h, lines, shown, Object.assign({ title: 'bash', fs: 14, lh: 22 }, o || {}));
  const note = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {}));
  // 인터페이스 판: 랜 포트 + 이름 + 상태 + 주소
  function nic(cx, cy, n, o) { o = o || {}; const up = n.state === 'UP', w = o.w || 420, h = o.h || 58, g = R.G(cx, cy, o.s ?? 1, o.op ?? 1);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: o.fill || PANEL, stroke: o.stroke || (up ? INK : OFF), 'stroke-width': 2, 'stroke-dasharray': o.dash }, g);
    el('rect', { x: -w / 2 + 14, y: -13, width: 32, height: 26, rx: 4, fill: up ? GOODBG : SOFT, stroke: up ? GOOD : OFF, 'stroke-width': 2 }, g);
    el('rect', { x: -w / 2 + 22, y: -4, width: 16, height: 10, rx: 2, fill: up ? GOOD : OFF }, g);
    mono(-w / 2 + 58, 6, n.num, { 'font-size': 17, 'font-weight': 800 }, g);
    tx(-w / 2 + 150, 6, n.state, { 'font-size': 14, 'font-weight': 700, fill: up ? GOOD : MUT }, g);
    if (n.addr) mono(w / 2 - 14, 6, n.addr, { 'font-size': 15, 'text-anchor': 'end', fill: o.addrCol || INK, opacity: o.addrOp ?? 1 }, g);
    return g; }
  // 서버 벽의 문 한 칸: 주소:포트 · 상태 · 프로세스
  function door(x, y, addr, state, proc, o) { o = o || {}; const op = o.op ?? 1, st = state === 'LISTEN' ? GOOD : state === 'ESTAB' ? INFO : MUT;
    el('rect', { x, y, width: 400, height: 46, rx: 8, fill: o.fill || PANEL, stroke: o.stroke || GRID, 'stroke-width': o.sw || 1.8, opacity: op });
    el('rect', { x: x + 8, y: y + 8, width: 8, height: 30, rx: 3, fill: st, opacity: op });
    mono(x + 26, y + 29, addr, { 'font-size': 15, 'font-weight': 700, opacity: op });
    if (state) pill(x + 218, y + 23, state, st, o.ps ?? 1, { fs: 13.5, mono: true, op });
    if (proc) mono(x + 268, y + 29, proc, { 'font-size': 14.5, fill: o.procCol || INK, opacity: op * (o.procOp ?? 1) }); }
  const DOORS = [['0.0.0.0:22', 'sshd / 1234'], ['0.0.0.0:80', 'nginx / 2345'], ['127.0.0.1:5432', 'postgres / 3456'], [':::8080', 'python / 4567']];

  // ---------- 1. ip addr ----------
  const IF3 = [{ num: 'lo', state: 'UP', addr: '127.0.0.1/8' }, { num: 'eth0', state: 'UP', addr: '10.0.0.42/24' }, { num: 'docker0', state: 'DOWN', addr: '172.17.0.1/16' }];
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { term(30, 40, 400, 150, ['$ ip addr', '1: lo: <LOOPBACK,UP,LOWER_UP> ...', '2: eth0: <...,UP,LOWER_UP> ...', '3: docker0: ... state DOWN'], lerp(0, 4, E(u, 0.2, 1.4)));
      IF3.forEach((n, i) => nic(700, 90 + i * 90, n, { s: pop(u, 0.6 + i * 0.35) }));
      pill(230, 250, 'ip a  =  ip addr', ACC, pop(u, 1.8), { mono: true, fs: 15 });
      sub(230, 290, '인자 없이 부르면 전부 나온다', fade(u, 2.0), { 'font-size': 15 });
      pill(700, 360, '인터페이스 3개', INK, pop(u, 2.2), { fs: 15 }); return; }
    if (k === 1) { const L = [['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536', '번호: 이름: <플래그>'], ['    inet 127.0.0.1/8 scope host lo', '루프백 = 자기 자신'],
        ['2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500', null], ['    link/ether 02:42:ac:11:00:02 brd ff:ff:ff:ff:ff:ff', 'MAC 주소'],
        ['    inet 10.0.0.42/24 brd 10.0.0.255 scope global eth0', 'IPv4 주소/서브넷'], ['    inet6 fe80::42:acff:fe11:2/64 scope link', 'IPv6 링크로컬']];
      el('rect', { x: 24, y: 34, width: 600, height: 262, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 });
      const hx = 40 + 30 * 8.7; el('rect', { x: hx - 3, y: 154 - 17, width: 11 * 8.7 + 6, height: 24, rx: 4, fill: HL, opacity: fade(u, 1.6) });
      L.forEach(([s, a], i) => { const y = 72 + i * 40, at = 0.2 + i * 0.25;
        mono(40, y, s, { 'font-size': 14.5, opacity: fade(u, at, 0.3) });
        if (a) { const g = E(u, at + 0.3, at + 0.7); if (g > 0) el('line', { x1: 610, y1: y - 5, x2: lerp(610, 650, g), y2: y - 5, stroke: ACC, 'stroke-width': 2 });
          tx(660, y, a, { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, at + 0.5) }); } });
      note(40, 340, 'UP · LOWER_UP이 둘 다 있어야 링크가 실제로 살아 있다', fade(u, 1.9), { fill: INK });
      sub(330, 372, 'inet = IPv4 · inet6 = IPv6 · link/ether = MAC', fade(u, 2.2), { 'font-size': 14.5 }); return; }
    if (k === 2) { const lines = ['$ ip addr show eth0', '    inet 10.0.0.42/24 ...', "$ ip -4 addr show eth0 | grep inet | awk '{print $2}'", '10.0.0.42/24', '$ ip link', '3: docker0: <NO-CARRIER,...> state DOWN'];
      term(20, 40, 440, 190, lines, 2 * E(u, 0.2, 0.8) + 2 * E(u, 1.0, 1.5) + 2 * E(u, 1.8, 2.3), { fs: 13.5, lh: 21 });
      const dim = u < 1.8 ? 1 - 0.72 * E(u, 0.4, 0.8) : 1, addrOp = 1 - E(u, 1.9, 2.3);
      IF3.forEach((n, i) => nic(710, 90 + i * 90, n, { w: 400, op: i === 1 ? 1 : dim, addrOp, stroke: i === 1 && u < 1.8 ? ACC : null }));
      fly(710, 180, 240, 150, seg(u, 1.1, 1.7), '10.0.0.42/24', { mono: true });
      [['show eth0 → 한 인터페이스만', 0.6], ['awk로 주소 문자열만', 1.4], ['ip link → 주소 없이 상태만', 2.2]].forEach(([s, at], i) => tx(30, 280 + i * 34, s, { 'font-size': 15, 'font-weight': 700, fill: i === 1 ? ACC : INK, opacity: fade(u, at) }));
      return; }
    if (k === 3) { term(20, 40, 440, 120, ['$ sudo ip addr add 10.0.0.99/24 dev eth0', '$ sudo ip link set docker0 up'], 1 * E(u, 0.2, 0.7) + 1 * E(u, 1.0, 1.4), { fs: 13.5 });
      lock(60, 214, true, WARN, pop(u, 0.2)); note(86, 220, 'sudo = root 권한이 필요하다', fade(u, 0.3), { fill: WARN });
      nic(710, 70, IF3[0], { w: 400 }); nic(710, 150, IF3[1], { w: 400 });
      const tmp = E(u, 0.5, 1.0), gone = E(u, 1.9, 2.4);
      if (tmp > 0) { el('rect', { x: 560, y: 186, width: 300 * tmp, height: 34, rx: 8, fill: gone > 0.5 ? SOFT : ACCBG, stroke: gone > 0.5 ? OFF : ACC, 'stroke-width': 2, 'stroke-dasharray': gone > 0.5 ? '6 5' : null });
        mono(574, 209, 'inet 10.0.0.99/24 (임시)', { 'font-size': 14.5, 'font-weight': 700, fill: gone > 0.5 ? OFF : ACC, opacity: fade(u, 0.9), 'text-decoration': gone > 0.5 ? 'line-through' : null }); }
      const dk = u > 1.3 ? 'UP' : 'DOWN'; nic(710, 270, { num: 'docker0', state: dk, addr: '172.17.0.1/16' }, { w: 400, stroke: dk === 'UP' && u < 1.9 ? ACC : null, s: 1 + R.bump(u, 1.3) });
      const ga = E(u, 1.8, 2.4); if (ga > 0) { el('path', { d: 'M 90 300 A 28 28 0 1 1 72 322', fill: 'none', stroke: MUT, 'stroke-width': 3, 'marker-end': 'url(#ra-ah)', opacity: ga }); }
      note(140, 320, '재부팅하면 ip로 준 설정은 사라진다', fade(u, 1.9));
      sub(140, 352, '영구 설정은 netplan · NetworkManager 쪽', fade(u, 2.2), { 'font-size': 14.5, 'text-anchor': 'start' }); return; }
    // k4: ifconfig vs ip
    [[250, 'net-tools', 'ifconfig', ['deprecated', '따로 설치해야 동작'], OFF, false], [710, 'iproute2', 'ip', ['기본 탑재', 'IPv6 · VLAN · 터널 일관'], GOOD, true]].forEach(([cx, pkg, cmd, lines, col, ok], i) => {
      const s = pop(u, 0.2 + i * 0.6); card(cx, 190, 360, 210, { rx: 14, stroke: col, sw: 2.5, s });
      tx(cx, 120, pkg, { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.6) });
      mono(cx, 175, cmd, { 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: ok ? GOOD : MUT, opacity: fade(u, 0.4 + i * 0.6), 'text-decoration': ok ? null : 'line-through' });
      lines.forEach((l, j) => tx(cx, 225 + j * 28, l, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, opacity: fade(u, 0.6 + i * 0.6 + j * 0.15) }));
      (ok ? check : cross)(cx + 150, 108, 12, pop(u, 0.8 + i * 0.6)); });
    banner(480, 360, 'ip a  ·  ip a show eth0  두 가지면 충분', pop(u, 2.0)); }

  // ---------- 2. ip route ----------
  const ROUTES = [['default via 10.0.0.1 dev eth0', 'gw'], ['10.0.0.0/24 dev eth0 scope link', 'lan'], ['172.17.0.0/16 dev docker0', 'dk']];
  const HOST = [560, 200], DEST = { gw: [740, 80], lan: [800, 210], dk: [800, 330] };
  function netmap(o) { o = o || {}; const hot = o.hot || {};
    Object.entries(DEST).forEach(([key, [x, y]]) => { const h = hot[key] || 0; el('line', { x1: HOST[0] + 56, y1: HOST[1], x2: x - 40, y2: y, stroke: h ? ACC : GRID, 'stroke-width': h ? 3.2 : 2.4, opacity: o.op ?? 1 }); });
    el('line', { x1: DEST.gw[0] + 34, y1: DEST.gw[1], x2: 866, y2: 80, stroke: hot.gw ? ACC : GRID, 'stroke-width': hot.gw ? 3.2 : 2.4 });
    server(HOST[0], HOST[1], '내 서버 10.0.0.42', { lamp: ACC, s: 0.9 });
    const [gx, gy] = DEST.gw; el('circle', { cx: gx, cy: gy, r: 30, fill: PANEL, stroke: hot.gw ? ACC : INK, 'stroke-width': 2.5 });
    el('path', { d: `M${gx - 14},${gy} h28 M${gx},${gy - 14} v28`, stroke: hot.gw ? ACC : INK, 'stroke-width': 2.5 });
    mono(gx, gy + 50, o.gw || 'GW 10.0.0.1', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 });
    el('ellipse', { cx: 905, cy: 80, rx: 42, ry: 26, fill: SOFT, stroke: MUT, 'stroke-width': 2 }); tx(905, 85, '인터넷', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: MUT });
    [0, 1].forEach((i) => { const x = DEST.lan[0] + i * 50 - 10, y = DEST.lan[1]; el('rect', { x: x - 16, y: y - 14, width: 32, height: 22, rx: 3, fill: PANEL, stroke: INK, 'stroke-width': 2 }); el('line', { x1: x - 8, y1: y + 14, x2: x + 8, y2: y + 14, stroke: INK, 'stroke-width': 2.5 }); });
    mono(DEST.lan[0] + 15, DEST.lan[1] + 40, '같은 LAN', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT });
    [0, 1, 2].forEach((i) => el('rect', { x: DEST.dk[0] - 26 + i * 34, y: DEST.dk[1] - 14, width: 28, height: 28, rx: 5, fill: INFOBG, stroke: INFO, 'stroke-width': 2 }));
    mono(DEST.dk[0] + 22, DEST.dk[1] + 38, '도커 컨테이너', { 'text-anchor': 'middle', 'font-size': 14, fill: INFO }); }
  function rtable(rows, o) { o = o || {}; mono(30, 50, '$ ip route', { 'font-size': 15, 'font-weight': 700, fill: MUT });
    rows.forEach(([s, key, ro], i) => { ro = ro || {}; const y = 66 + i * 44, hot = o.hot === key || ro.hot;
      el('rect', { x: 24, y, width: 440, height: 36, rx: 7, fill: hot ? ACCBG : PANEL, stroke: hot ? ACC : GRID, 'stroke-width': hot ? 2.2 : 1.5, opacity: ro.op ?? 1 });
      mono(38, y + 24, ro.typed != null ? s.slice(0, Math.round(s.length * ro.typed)) : s, { 'font-size': 15, 'font-weight': 600, fill: ro.col || INK, opacity: ro.op ?? 1, 'text-decoration': ro.strike ? 'line-through' : null }); }); }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { const hot = {}; ROUTES.forEach(([, key], i) => { hot[key] = u > 0.8 + i * 0.6 && u < 1.4 + i * 0.6 ? 1 : 0; }); netmap({ hot });
      rtable(ROUTES.map(([s, key], i) => [s, key, { typed: E(u, 0.2 + i * 0.6, 0.8 + i * 0.6) }]));
      note(30, 250, '한 줄 = 목적지 대역 + 나갈 인터페이스', fade(u, 2.0));
      sub(200, 282, '커널이 갖고 있는 출구 목록 그대로', fade(u, 2.2), { 'font-size': 15 }); return; }
    if (k === 1) { netmap(); rtable(ROUTES);
      [['마지막 수단', 0], ['같은 LAN은 직접', 1], ['도커 브리지로', 2]].forEach(([s, i]) => pill(400, 84 + i * 44, s, i === 0 ? WARN : INFO, pop(u, 0.2 + i * 0.25), { fs: 13.5, fill: PANEL }));
      const bars = [['0.0.0.0/0 · 전부', 240, OFF], ['172.17.0.0/16 · 65,536개', 160, INFO], ['10.0.0.0/24 · 256개', 90, ACC]];
      bars.forEach(([s, w, col], i) => { const y = 240 + i * 46, g = E(u, 0.9 + i * 0.35, 1.4 + i * 0.35);
        el('rect', { x: 30, y, width: Math.max(2, w * g), height: 22, rx: 5, fill: col, opacity: 0.85 });
        mono(Math.max(40, 30 + w + 10), y + 17, s, { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.2 + i * 0.35) }); });
      sub(240, 400, '막대 길이는 비율이 아니라 넓고 좁음만 나타낸다', fade(u, 2.2), { 'font-size': 13.5 });
      note(620, 395, '맞는 줄 중 가장 좁은 대역이 이긴다', fade(u, 2.3), { fill: ACC, 'text-anchor': 'middle' }); return; }
    if (k === 2) { const p1 = seg(u, 0.2, 1.2), p2 = seg(u, 1.5, 2.4);
      netmap({ hot: { gw: p1 > 0 && u < 1.45 ? 1 : 0, dk: p2 > 0 ? 1 : 0 } }); rtable(ROUTES, { hot: u < 1.45 ? (p1 > 0 ? 'gw' : null) : 'dk' });
      dot([[HOST[0] + 56, HOST[1]], [DEST.gw[0] - 40, DEST.gw[1]], [DEST.gw[0] + 34, DEST.gw[1]], [866, 80]], p1, ACC, 8);
      dot([[HOST[0] + 56, HOST[1]], [DEST.dk[0] - 40, DEST.dk[1]]], p2, INFO, 8);
      mono(30, 230, '$ ip route get 8.8.8.8', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.2) });
      mono(30, 258, '8.8.8.8 via 10.0.0.1 dev eth0 src 10.0.0.42', { 'font-size': 14.5, fill: ACC, opacity: fade(u, 1.0) });
      mono(30, 304, '$ ip route get 172.17.0.5', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
      mono(30, 332, '172.17.0.5 dev docker0 src 172.17.0.1', { 'font-size': 14.5, fill: INFO, opacity: fade(u, 2.2) });
      sub(240, 380, 'via = 게이트웨이 · dev = 나갈 NIC · src = 출발 IP', fade(u, 2.4), { 'font-size': 14.5 }); return; }
    if (k === 3) { const sw = E(u, 1.0, 1.4), ins = E(u, 0.2, 0.7);
      netmap({ gw: sw > 0.5 ? 'GW 10.0.0.254' : 'GW 10.0.0.1', hot: { gw: sw > 0.5 ? 1 : 0 } });
      rtable([[sw > 0.5 ? 'default via 10.0.0.254 dev eth0' : ROUTES[0][0], 'gw', { hot: sw > 0.5, col: sw > 0.5 ? ACC : INK }], ['192.168.50.0/24 via 10.0.0.1', 'add', { typed: ins, col: ACC }], ROUTES[1], ROUTES[2]]);
      pill(410, 128, '추가', ACC, pop(u, 0.6), { fs: 13.5, fill: PANEL }); pill(410, 84, '교체', ACC, pop(u, 1.3), { fs: 13.5, fill: PANEL });
      mono(30, 270, '$ sudo ip route replace default via 10.0.0.254', { 'font-size': 14, opacity: fade(u, 0.9) });
      card(250, 340, 440, 64, { rx: 10, stroke: BAD, fill: BADBG, sw: 2, s: pop(u, 1.8), text: '원격 서버에서 default를 잘못 바꾸면\n그 자리에서 접속이 끊긴다', fs: 14.5, color: BAD });
      return; }
    // k4: traceroute
    note(480, 50, '라우팅 표는 "어디로 나가나", traceroute는 "실제로 어디를 거쳤나"', fade(u, 0.2), { 'text-anchor': 'middle' });
    mono(40, 110, '$ traceroute google.com', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.3) });
    const hops = [['1', '10.0.0.1', '0.4 ms', '게이트웨이'], ['2', '203.0.113.1', '8 ms', 'ISP'], ['…', '', '', ''], ['9', '142.250.x.x', '22 ms', '목적지']];
    const xs = [130, 360, 560, 790];
    hops.forEach(([n, ip, ms, who], i) => { const s = pop(u, 0.5 + i * 0.45);
      if (i > 0) grow(xs[i - 1] + 36, 220, xs[i] - 36, 220, E(u, 0.3 + i * 0.45, 0.6 + i * 0.45), GRID, { plain: true, sw: 3 });
      if (n === '…') { tx(xs[i], 228, '· · ·', { 'text-anchor': 'middle', 'font-size': 22, fill: MUT, opacity: fade(u, 0.5 + i * 0.45) }); return; }
      el('circle', { cx: xs[i], cy: 220, r: 32 * s, fill: i === 0 ? ACCBG : PANEL, stroke: i === 0 ? ACC : INK, 'stroke-width': 2.5 });
      mono(xs[i], 227, n, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, opacity: fade(u, 0.6 + i * 0.45) });
      mono(xs[i], 286, ip, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.7 + i * 0.45) });
      mono(xs[i], 310, ms, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 0.7 + i * 0.45) });
      tx(xs[i], 166, who, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: i === 0 ? ACC : MUT, opacity: fade(u, 0.7 + i * 0.45) }); });
    dot(xs.map((x) => [x, 220]), seg(u, 0.4, 2.4), ACC, 7);
    note(480, 370, '1홉 = default 줄의 게이트웨이', fade(u, 2.2), { 'text-anchor': 'middle', fill: ACC });
    sub(880, 400, '주소·시간은 예시', fade(u, 2.3)); }

  // ---------- 3. netstat ----------
  function wall(n, o) { o = o || {}; zone(500, 34, 440, 270, o.title || '서버 10.0.0.42', { fill: SOFT });
    DOORS.slice(0, n).forEach(([a, p], i) => { const f = o.row ? o.row(i) : {}; door(520, 64 + i * 58, f.addr || a, f.state === undefined ? 'LISTEN' : f.state, f.proc === undefined ? p : f.proc, f); }); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { term(24, 34, 450, 140, ['$ sudo netstat -tunlp', 'Proto Local Address   State   PID/Program', 'tcp   0.0.0.0:22      LISTEN  1234/sshd', 'tcp   0.0.0.0:80      LISTEN  2345/nginx'], lerp(0, 4, E(u, 0.2, 1.4)));
      wall(2, { row: (i) => ({ ps: pop(u, 0.9 + i * 0.4), op: fade(u, 0.8 + i * 0.4) }) });
      lock(50, 230, true, WARN, pop(u, 1.6)); note(76, 236, '-p는 root 여야 PID/Program이 찬다', fade(u, 1.7), { fill: WARN });
      mono(76, 270, 'sudo 없이: 0.0.0.0:22  LISTEN  -', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) }); return; }
    if (k === 1) { term(24, 34, 450, 150, ['$ sudo netstat -tunlp', 'tcp   0.0.0.0:22      LISTEN  1234/sshd', 'tcp   0.0.0.0:80      LISTEN  2345/nginx', 'tcp   127.0.0.1:5432  LISTEN  3456/postgres', 'tcp6  :::8080         LISTEN  4567/python'], 5);
      wall(4, { row: (i) => ({ stroke: i === 2 ? WARN : GRID }) });
      person(90, 300, '바깥 사용자', { s: pop(u, 0.2) });
      [0, 1, 3, 2].forEach((d, j) => { const y = 87 + d * 58, at = 0.5 + j * 0.4, g = E(u, at, at + 0.4), end = d === 2 ? 470 : 515;
        grow(120, 290, lerp(120, end, d === 2 ? Math.min(g, 1) : g), lerp(290, y, g), g, d === 2 ? BAD : GOOD, { sw: 2.4, plain: d === 2 });
        if (g >= 1) (d === 2 ? cross : check)(d === 2 ? 480 : 500, y - 2, 9, 1); });
      tx(160, 360, '0.0.0.0 = 모든 인터페이스, 밖에서도 닿는다', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 2.0) });
      tx(160, 390, '127.0.0.1 = 이 서버 안에서만', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.2) }); return; }
    if (k === 2) { const L = [['t', 'TCP'], ['u', 'UDP'], ['n', '숫자 그대로'], ['l', 'LISTEN만'], ['p', 'PID 열']], at = (i) => 0.2 + i * 0.42;
      mono(30, 60, '$ sudo netstat -tunlp', { 'font-size': 16, 'font-weight': 700 });
      L.forEach(([ch, s], i) => { const x = 30 + i * 90, on = u > at(i);
        card(x + 38, 140, 70, 70, { rx: 12, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, sw: 2.5, text: '-' + ch, fs: 24, mono: true, color: on ? ACC : MUT, s: 1 + R.bump(u, at(i)) });
        tx(x + 38, 205, s, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, at(i)) }); });
      note(30, 270, '이름 해석을 끄면 ssh 대신 22가 나온다', fade(u, at(2) + 0.2), { 'font-size': 14.5 });
      note(30, 300, '-l이 ESTAB 줄을 치운다', fade(u, at(3) + 0.2), { 'font-size': 14.5 });
      note(30, 330, '-p가 마지막 열에 PID/프로그램을 붙인다', fade(u, at(4) + 0.2), { 'font-size': 14.5 });
      sub(200, 372, '외우는 말: TUNLP (순서는 바뀌어도 된다)', fade(u, 2.4), { 'font-size': 14.5 });
      const nOn = u > at(2), lOn = u > at(3), pOn = u > at(4);
      wall(3, { row: (i) => ({ addr: i === 0 && !nOn ? '0.0.0.0:ssh' : i === 1 && !nOn ? '0.0.0.0:http' : null, procOp: pOn ? fade(u, at(4)) : 0 }) });
      door(520, 238, '10.0.0.42:22', 'ESTAB', null, { op: lOn ? 1 - E(u, at(3), at(3) + 0.4) : 1 }); return; }
    if (k === 3) { term(24, 34, 450, 100, ['$ sudo netstat -tnp', 'tcp  10.0.0.42:22  203.0.113.7:51422  ESTABLISHED'], lerp(0, 2, E(u, 0.2, 0.9)), { fs: 13.5 });
      wall(3, { row: (i) => (i < 2 ? { state: u > 0.9 + i * 0.5 ? 'ESTAB' : 'LISTEN', proc: i === 0 ? 'sshd' : 'nginx' } : {}) });
      [['203.0.113.7:51422', 87], ['10.0.0.9:44012', 145]].forEach(([s, y], i) => { const at = 0.9 + i * 0.5;
        pill(150, 190 + i * 56, s, INFO, pop(u, at), { mono: true, fs: 14 }); grow(250 + (i ? -14 : 0), 190 + i * 56, 512, y, E(u, at + 0.1, at + 0.5), INFO, { sw: 2.4 }); });
      card(220, 350, 380, 64, { rx: 10, stroke: GRID, s: pop(u, 2.0), text: 'netstat -s\n프로토콜별 누적 통계', fs: 15 });
      note(520, 340, '-l을 빼면 실제 통신 중인 연결도 나온다', fade(u, 1.8), { 'font-size': 14.5 }); return; }
    if (k === 4) { const lines = ['  sl  local_address rem_address   st', '   0: 00000000:0016 00000000:0000 0A', '   1: 00000000:0050 00000000:0000 0A', '   2: 0100007F:1538 00000000:0000 0A', '   3: 2A00000A:0016 0771CBCB:C8CE 01', '   … 10,000줄'];
      el('rect', { x: 24, y: 40, width: 470, height: 240, rx: 10, fill: SOFT, stroke: GRID, 'stroke-width': 1.5 }); mono(40, 66, '/proc/net/tcp', { 'font-size': 15, 'font-weight': 800, fill: MUT });
      lines.forEach((s, i) => mono(40, 100 + i * 32, s, { 'font-size': 14.5, opacity: fade(u, 0.1 + i * 0.1) }));
      const sc = (u * 1.4) % 1; if (u > 0.3 && u < 2.5) el('rect', { x: 30, y: 108 + sc * 150, width: 458, height: 26, rx: 4, fill: HL, opacity: 0.55 });
      note(40, 312, '0016 = 22번 포트 · 0A = LISTEN', fade(u, 0.8), { 'font-size': 14.5, fill: ACC });
      const n = Math.round(lerp(0, 10000, E(u, 0.3, 2.4)));
      tx(560, 90, '읽은 소켓', { 'font-size': 15, fill: MUT, 'font-weight': 700 }); mono(560, 134, n.toLocaleString('en-US'), { 'font-size': 34, 'font-weight': 800 });
      R.clock(610, 220, 40, E(u, 0.3, 2.4), WARN, (3.2 * E(u, 0.3, 2.4)).toFixed(1) + ' s');
      note(700, 214, '줄마다 글자를 해석한다', fade(u, 1.2), { 'font-size': 14.5 }); note(700, 240, '소켓이 많을수록 느려진다', fade(u, 1.5), { 'font-size': 14.5 });
      pill(700, 330, 'net-tools는 기본 설치가 아니다', MUT, pop(u, 2.0), { fs: 14 });
      sub(700, 380, '소켓 1만 개, 3.2초는 예시 값', fade(u, 2.3)); return; }
    // k5: 그래도 읽을 줄은 알기
    [[250, 'CentOS 7 같은 옛 서버', 'ss가 없거나 옵션이 다르다'], [710, '검색해서 나오는 글', 'netstat 기준으로 쓴 것이 많다']].forEach(([cx, a, b], i) => {
      const s = pop(u, 0.2 + i * 0.5); card(cx, 160, 380, 130, { rx: 14, stroke: WARN, sw: 2.2, s });
      tx(cx, 145, a, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.5) });
      tx(cx, 180, b, { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 0.4 + i * 0.5) }); });
    banner(480, 300, 'netstat은 새로 외우지 말고, 읽을 줄만 안다', pop(u, 1.5));
    sub(480, 350, '새로 칠 명령은 다음 장면의 ss', fade(u, 2.0), { 'font-size': 15 }); }

  // ---------- 4. ss ----------
  function s4(t, c) { const { k, u } = c, b = c.beat;
    if (k === 0) { term(20, 30, 920, 160, ['$ sudo ss -tunlp', 'Netid State  Local Address:Port  Peer Address:Port  Process', 'tcp   LISTEN 0.0.0.0:22         0.0.0.0:*          users:(("sshd",pid=1234,fd=3))', 'tcp   LISTEN 0.0.0.0:80         0.0.0.0:*          users:(("nginx",pid=2345,fd=6))', 'tcp   LISTEN 127.0.0.1:5432     0.0.0.0:*          users:(("postgres",pid=3456,fd=7))'], lerp(0, 5, E(u, 0.2, 1.3)), { fs: 13.5, lh: 21 });
      const parts = [['users:((', null], ['"sshd"', '프로세스 이름'], [',pid=', null], ['1234', 'PID'], [',fd=', null], ['3', '소켓의 fd 번호'], ['))', null]];
      let x = 170; parts.forEach(([s, lab], i) => { const w = tw(s, 22), at = 1.5 + i * 0.12;
        mono(x, 270, s, { 'font-size': 22, 'font-weight': 800, fill: lab ? ACC : MUT, opacity: fade(u, at) });
        if (lab) { el('line', { x1: x + w / 2, y1: 282, x2: x + w / 2, y2: 304, stroke: ACC, 'stroke-width': 2, opacity: fade(u, at + 0.2) }); tx(x + w / 2, 326, lab, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, at + 0.2) }); }
        x += w; });
      sub(480, 380, '옵션은 netstat과 같고, 마지막 열 모양만 다르다', fade(u, 2.4), { 'font-size': 15 }); return; }
    if (k === 1) { const keys = [['-t', 'TCP'], ['-u', 'UDP'], ['-n', '숫자'], ['-l', 'LISTEN'], ['-p', '프로세스'], ['-a', 'LISTEN + ESTAB'], ['-s', '한 줄 요약']];
      mono(240, 70, 'netstat', { 'font-size': 26, 'font-weight': 800, fill: MUT, 'text-decoration': 'line-through', opacity: fade(u, 0.2), 'text-anchor': 'middle' });
      grow(330, 62, 420, 62, E(u, 0.4, 0.8), ACC); mono(500, 70, 'ss', { 'font-size': 30, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.7), 'text-anchor': 'middle' });
      mono(620, 70, '-tunlp 그대로', { 'font-size': 18, 'font-weight': 700, opacity: fade(u, 0.9) });
      keys.forEach(([kk, s], i) => { const x = 70 + i * 128, nw = i >= 5, at = 0.9 + i * 0.18;
        card(x, 180, 96, 72, { rx: 12, stroke: nw ? ACC : GRID, fill: nw ? ACCBG : PANEL, sw: 2.5, text: kk, fs: 24, mono: true, color: nw ? ACC : INK, s: pop(u, at) });
        tx(x, 244, s, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: nw ? ACC : INK, opacity: fade(u, at + 0.1) }); });
      zone(16, 280, 610, 40, null, { fill: 'none', stroke: GRID, dash: '6 5', op: fade(u, 1.8) }); tx(320, 306, 'netstat과 같은 다섯 글자', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.9) });
      zone(648, 280, 296, 40, null, { fill: 'none', stroke: ACC, dash: '6 5', op: fade(u, 2.0) }); tx(796, 306, '새로 붙은 두 개', { 'text-anchor': 'middle', 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 2.1) }); return; }
    if (k === 2) { const rows = [['LISTEN', '0.0.0.0:22', 'sshd'], ['LISTEN', '0.0.0.0:80', 'nginx'], ['ESTAB', '10.0.0.42:22 ← 203.0.113.7', 'sshd'], ['ESTAB', '10.0.0.42 → 8.8.8.8:443', ''], ['LISTEN', '127.0.0.1:5432', 'postgres'], ['ESTAB', '10.0.0.42:80 ← 10.0.0.9', 'nginx']];
      const F = [["-l 'sport = :80'", (r) => r[0] === 'LISTEN' && r[1].endsWith(':80')], ['dst 8.8.8.8', (r) => r[1].includes('8.8.8.8')], ['state established', (r) => r[0] === 'ESTAB']];
      const fi = u < 1.0 ? (u > 0.3 ? 0 : -1) : u < 1.8 ? 1 : 2;
      rows.forEach((r, i) => { const y = 40 + i * 54, m = fi >= 0 && F[fi][1](r), dimr = fi >= 0 && !m;
        el('rect', { x: 20, y, width: 520, height: 44, rx: 8, fill: m ? ACCBG : PANEL, stroke: m ? ACC : GRID, 'stroke-width': m ? 2.2 : 1.5, opacity: dimr ? 0.3 : 1 });
        pill(70, y + 22, r[0], r[0] === 'LISTEN' ? GOOD : INFO, 1, { fs: 13.5, mono: true, op: dimr ? 0.3 : 1 });
        mono(130, y + 28, r[1], { 'font-size': 14.5, 'font-weight': 600, opacity: dimr ? 0.3 : 1 }); mono(528, y + 28, r[2], { 'font-size': 14, fill: MUT, 'text-anchor': 'end', opacity: dimr ? 0.3 : 1 }); });
      F.forEach(([s], i) => { const on = fi === i; card(760, 80 + i * 90, 330, 56, { rx: 10, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, sw: on ? 2.5 : 1.5, text: 'ss -tn ' + s, fs: 15, mono: true, color: on ? ACC : MUT, s: pop(u, 0.2 + i * 0.8) }); });
      note(600, 380, '커널이 걸러서 준다: grep이 필요 없다', fade(u, 2.3), { 'font-size': 15 }); return; }
    if (k === 3) { const cn = E(u, 0.5, 1.1);
      card(130, 100, 200, 70, { rx: 10, stroke: INK, text: 'python3\nhttp.server', fs: 15 });
      card(130, 300, 200, 60, { rx: 10, stroke: INK, text: 'nc (클라이언트)', fs: 15, s: pop(u, 0.3) });
      pill(330, 100, 'LISTEN :18484', GOOD, pop(u, 0.2), { mono: true, fs: 14 });
      if (cn > 0) { el('line', { x1: 130, y1: 270, x2: 130, y2: lerp(270, 135, cn), stroke: INFO, 'stroke-width': 3 }); }
      pill(330, 170, 'ESTAB :18484 ↔ :52032', INFO, pop(u, 1.2), { mono: true, fs: 13.5 });
      pill(330, 240, 'ESTAB :52032 ↔ :18484', INFO, pop(u, 1.4), { mono: true, fs: 13.5 });
      term(480, 40, 460, 240, ["$ ss -tln 'sport = :18484'", 'LISTEN 0  5   127.0.0.1:18484  0.0.0.0:*', '$ ss -tn state established \\', "  '( sport = :18484 or dport = :18484 )'", '127.0.0.1:18484   127.0.0.1:52032', '127.0.0.1:52032   127.0.0.1:18484'], 2 * E(u, 0.2, 0.7) + 4 * E(u, 1.0, 2.0), { fs: 13.5, lh: 21, title: 'WSL Ubuntu' });
      note(480, 320, 'LISTEN은 하나, 연결마다 ESTAB 소켓이 생긴다', fade(u, 2.1), { 'font-size': 15 });
      sub(710, 352, 'localhost라 양쪽 끝이 둘 다 보인다', fade(u, 2.3), { 'font-size': 14.5 });
      sub(710, 384, '포트·PID는 실행할 때마다 다르다 (예시)', fade(u, 2.4)); return; }
    if (k === 4) { mono(30, 52, '$ ss -s', { 'font-size': 16, 'font-weight': 700 });
      const W = 560 / 320, g = E(u, 0.3, 1.6), x0 = 150;
      const bar = (y, name, segs, at) => { tx(30, y + 20, name, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, at) }); let x = x0;
        segs.forEach(([v, col, s]) => { const w = v * W * g; el('rect', { x, y, width: Math.max(0, w), height: 30, rx: 4, fill: col, opacity: 0.85 }); if (s && g > 0.9) mono(x + w / 2, y + 20, s, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', fill: PANEL }); x += w; }); return x; };
      const xt = bar(90, 'Total', [[320, OFF, null]], 0.3); mono(xt + 10, 111, '320', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.5) });
      const xc = bar(160, 'TCP', [[12, INFO, null], [28, WARN, null], [5, MUT, null]], 0.5); mono(xc + 10, 181, '45 (estab 12, closed 28)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      mono(x0, 212, 'IPv4 30 / IPv6 15', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.7) });
      const xu = bar(230, 'UDP', [[18, ACC, null], [2, INFO, null]], 0.7); mono(xu + 10, 251, '20 (IPv4 18 / IPv6 2)', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.7) });
      note(30, 320, 'closed · timewait이 비정상적으로 많으면 커넥션 관리를 의심한다', fade(u, 2.0), { 'font-size': 15, fill: WARN });
      sub(480, 370, '이 PC(WSL)에서 친 ss -s는 Total 242, TCP 7 이었다. 값은 서버마다 다르다', fade(u, 2.3), { 'font-size': 14 }); return; }
    if (k === 5) { const T = 3.2, sec = 3.4 * E(u, 0.2, 2.4), W = 600 / T;
      [['netstat -tnp', '/proc 텍스트를 한 줄씩', 3.2, WARN, 120], ['ss -tnp', 'netlink로 커널에 직접', 0.18, ACC, 230]].forEach(([n, how, v, col, y]) => {
        const cur = Math.min(sec, v), done = sec >= v;
        mono(30, y + 20, n, { 'font-size': 16, 'font-weight': 800 }); tx(30, y + 46, how, { 'font-size': 14, fill: MUT });
        el('rect', { x: 230, y, width: 600, height: 30, rx: 5, fill: SOFT }); el('rect', { x: 230, y, width: Math.max(2, cur * W), height: 30, rx: 5, fill: col });
        mono(240 + Math.max(2, cur * W), y + 21, (done ? v : cur).toFixed(2) + ' s', { 'font-size': 15, 'font-weight': 800, fill: col });
        if (done && col === ACC) check(900, y + 15, 12, 1); });
      banner(480, 330, '약 18배 차이, 소켓이 많을수록 더 벌어진다', pop(u, 2.4));
      sub(480, 380, '소켓 1만 개 환경의 예시 값', fade(u, 2.5)); return; }
    // k6: 결론
    mono(260, 60, 'ss -tunlp', { 'font-size': 26, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.2) });
    sub(260, 92, '새로 배우면 여기서 시작한다', fade(u, 0.4), { 'font-size': 15 });
    (b.ports || []).forEach((p, i) => { const y = 120 + i * 58; door(60, y, DOORS[i][0], 'LISTEN', p.addr.replace(' ✓', ''), { ps: pop(u, 0.5 + i * 0.3) }); check(490, y + 23, 11, pop(u, 0.8 + i * 0.3)); });
    card(740, 200, 300, 150, { rx: 14, stroke: GRID, s: pop(u, 1.8) });
    mono(740, 170, 'netstat', { 'font-size': 22, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle', 'text-decoration': 'line-through', opacity: fade(u, 1.9) });
    tx(740, 210, '새로 외울 필요 없다', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
    tx(740, 240, '옛 서버에서 읽기만', { 'font-size': 15, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.1) }); }

  // ---------- 5. lsof ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { mono(30, 52, '$ sudo lsof -i :8080', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 0.2) });
      const cols = [['COMMAND', 'python', 104, '무엇이'], ['PID', '4567', 70, 'PID'], ['USER', 'app', 64, '누가'], ['FD', '3u', 50, null], ['TYPE', 'IPv4', 64, null], ['DEVICE', '48213', 84, null], ['SIZE/OFF', '0t0', 92, null], ['NODE', 'TCP', 60, null], ['NAME', '*:8080 (LISTEN)', 190, '어느 포트 · 상태']];
      let x = 24; cols.forEach(([h, v, w, lab], i) => { const at = 0.4 + i * 0.1, key = !!lab;
        el('rect', { x, y: 90, width: w - 4, height: 34, rx: 5, fill: key ? ACCBG : SOFT, opacity: fade(u, at) }); mono(x + (w - 4) / 2, 112, h, { 'font-size': 13.5, 'font-weight': 700, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, at) });
        el('rect', { x, y: 128, width: w - 4, height: 40, rx: 5, fill: PANEL, stroke: key ? ACC : GRID, 'stroke-width': key ? 2.2 : 1.4, opacity: fade(u, at + 0.1) });
        mono(x + (w - 4) / 2, 154, v, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: key ? ACC : INK, opacity: fade(u, at + 0.1) });
        if (lab) { const g = E(u, 1.5, 1.9); el('line', { x1: x + (w - 4) / 2, y1: 170, x2: x + (w - 4) / 2, y2: lerp(170, 204, g), stroke: ACC, 'stroke-width': 2 }); tx(x + (w - 4) / 2, 226, lab, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.8) }); }
        x += w; });
      note(30, 300, '한 줄에 명령 · PID · 사용자 · 상태가 다 나온다', fade(u, 2.1));
      sub(480, 350, '소켓도 파일이다: lsof = list open files', fade(u, 2.3), { 'font-size': 15 });
      sub(480, 384, 'WSL에서 친 같은 명령: python3 1046 edgar 3u IPv4 … TCP localhost:18484 (LISTEN)', fade(u, 2.5), { 'font-size': 13.5 }); return; }
    if (k === 1) { const F = [['-iTCP:8080 -sTCP:LISTEN', '프로토콜 + 포트 + 상태'], ['-i @10.0.0.1', '그 호스트와의 연결 전부'], ['-u app -i', 'app 사용자가 연 소켓'], ['-p 4567', '그 PID가 연 파일 + 소켓']];
      F.forEach(([cmd, s], i) => { const cx = 250 + (i % 2) * 460, cy = 110 + Math.floor(i / 2) * 150, sc = pop(u, 0.2 + i * 0.4), last = i === 3;
        card(cx, cy, 420, 110, { rx: 12, stroke: last ? WARN : ACC, sw: 2, s: sc });
        mono(cx, cy - 10, 'lsof ' + cmd, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: last ? WARN : ACC, opacity: fade(u, 0.3 + i * 0.4) });
        tx(cx, cy + 24, s, { 'text-anchor': 'middle', 'font-size': 15, opacity: fade(u, 0.4 + i * 0.4) }); });
      note(480, 380, '-i는 네트워크만, -p는 소켓 아닌 파일까지 본다', fade(u, 2.2), { 'text-anchor': 'middle' }); return; }
    if (k === 2) { term(20, 30, 470, 200, ['$ docker run -p 3000:3000 app', 'Error: ... address already in use', '$ sudo lsof -i :3000', 'COMMAND PID  ... NAME', 'python  4567 ... *:3000 (LISTEN)', '$ kill 4567'], 2 * E(u, 0.2, 0.7) + 3 * E(u, 0.9, 1.5) + E(u, 1.7, 2.0));
      const freed = u > 2.0; zone(540, 40, 400, 220, '서버', { fill: SOFT });
      door(540, 110, '0.0.0.0:3000', freed ? null : 'LISTEN', freed ? '비었다' : 'PID 4567', { stroke: freed ? GOOD : BAD, sw: 2.4, procCol: freed ? GOOD : BAD });
      if (u > 0.6 && !freed) cross(900, 133, 10, pop(u, 0.6)); if (freed) check(900, 133, 11, pop(u, 2.0));
      card(740, 210, 300, 46, { rx: 10, text: freed ? 'docker run 다시 → 성공' : 'docker run이 들어갈 자리', fs: 15, stroke: freed ? GOOD : GRID, color: freed ? GOOD : MUT, s: pop(u, 0.4) });
      note(30, 290, '에러 문구를 파기 전에 포트 점유자부터 본다', fade(u, 1.6));
      sub(250, 330, '끄거나, 내 쪽 포트를 바꾸거나', fade(u, 2.2), { 'font-size': 15 }); return; }
    if (k === 3) { const rel = E(u, 2.0, 2.5);
      tx(30, 56, '디스크', { 'font-size': 15, 'font-weight': 700, fill: MUT });
      [['df 사용률', 0.9 - 0.45 * rel, '90%', BAD], ['du로 센 파일 합', 0.45, '훨씬 적다', INFO]].forEach(([n, v, s, col], i) => { const y = 74 + i * 52;
        tx(30, y + 20, n, { 'font-size': 15, 'font-weight': 700 }); el('rect', { x: 190, y, width: 300, height: 28, rx: 5, fill: SOFT }); el('rect', { x: 190, y, width: 300 * v * E(u, 0.2, 0.8), height: 28, rx: 5, fill: col });
        mono(500, y + 20, i === 0 && rel > 0.5 ? '줄어듦' : s, { 'font-size': 14.5, 'font-weight': 700, fill: col }); });
      card(720, 120, 150, 60, { rx: 10, text: 'app 프로세스', fs: 15, stroke: INK, s: pop(u, 0.6) });
      const fg = rel > 0.5 ? 0 : 1; el('line', { x1: 795, y1: 120, x2: 830, y2: 120, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', opacity: fade(u, 0.9) * fg });
      card(885, 120, 110, 70, { rx: 8, dash: '6 5', stroke: BAD, text: 'app.log\n(deleted)', fs: 14, color: BAD, op: fade(u, 0.9) * fg + 0.001 });
      term(20, 210, 600, 110, ['$ sudo lsof | grep deleted', 'app  812 ...  /var/log/app.log (deleted)', '$ sudo lsof /var/log/app.log    # 누가 쓰는 중인가'], 2 * E(u, 1.0, 1.6) + E(u, 2.3, 2.6), { fs: 13.5 });
      note(640, 240, '지운 파일도 핸들을 쥔 동안은', fade(u, 1.4), { 'font-size': 14.5 }); note(640, 266, '공간을 계속 차지한다', fade(u, 1.5), { 'font-size': 14.5 });
      note(640, 310, '재시작하면 공간이 돌아온다', fade(u, 2.1), { 'font-size': 14.5, fill: GOOD });
      sub(480, 380, 'lsof는 소켓만이 아니라 파일도 본다 (PID 812는 예시)', fade(u, 2.4), { 'font-size': 14.5 }); return; }
    if (k === 4) { const W = [['A', 'ip addr', '내 IP · NIC 상태'], ['B', 'ip route get <ip>', '경로 · 게이트웨이'], ['C', 'ss -tunlp', '열린 포트 전체'], ['D', 'lsof -i :<port>', '그 포트의 프로세스'], ['E', 'ss -tn state established', '실제 통신 중인 연결']];
      W.forEach(([n, cmd, q], i) => { const x = 40 + i * 70, y = 44 + i * 66, at = 0.2 + i * 0.38;
        el('rect', { x, y, width: 560, height: 50, rx: 10, fill: PANEL, stroke: i === 2 || i === 3 ? ACC : GRID, 'stroke-width': 2, opacity: fade(u, at) });
        card(x + 26, y + 25, 34, 34, { rx: 8, text: n, fs: 16, mono: true, fill: ACC, stroke: 'none', color: PANEL, s: pop(u, at) });
        mono(x + 56, y + 31, cmd, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, at + 0.1) });
        tx(x + 548, y + 31, q, { 'font-size': 14.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, at + 0.15) }); });
      dot(W.map((_, i) => [40 + i * 70 - 14, 69 + i * 66]), seg(u, 0.2, 2.3), ACC, 7);
      note(940, 395, '위에서 막히면 아래는 볼 필요도 없다', fade(u, 2.3), { 'text-anchor': 'end' }); return; }
    // k5: 세 도구의 자리
    [['ss', '표준', '포트 · 연결 목록', ACC], ['lsof', '진단', '포트 → PID 즉답', INFO], ['netstat', '읽기만', '옛 서버 · 옛 글', OFF]].forEach(([n, role, s, col], i) => {
      const cx = 170 + i * 310, sc = pop(u, 0.2 + i * 0.45); card(cx, 170, 260, 170, { rx: 16, stroke: col, sw: 2.5, s: sc });
      mono(cx, 150, n, { 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: col === OFF ? MUT : col, opacity: fade(u, 0.3 + i * 0.45) });
      pill(cx, 196, role, col === OFF ? MUT : col, pop(u, 0.5 + i * 0.45), { fs: 15 });
      tx(cx, 236, s, { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 0.6 + i * 0.45) }); });
    banner(480, 340, 'A~E 다섯 줄로 대부분의 네트워크 문제를 좁힌다', pop(u, 1.8)); }

  // ---------- 확인 문제 · 정리 · 복습 ----------
  const quiz = [
    { q: 'ip addr 출력에서 IPv4 주소가 적힌 줄은 무엇인가?',
      o: ['link/ether로 시작하는 줄', 'inet으로 시작하는 줄', 'inet6으로 시작하는 줄'], a: 1,
      why: 'inet이 IPv4(예: 10.0.0.42/24), inet6이 IPv6, link/ether가 MAC 주소다.' },
    { q: 'ip route get 8.8.8.8 결과가 "via 10.0.0.1 dev eth0" 일 때 이 패킷이 탄 줄은 무엇인가?',
      o: ['10.0.0.0/24 dev eth0 줄', '172.17.0.0/16 dev docker0 줄', 'default via 10.0.0.1 줄'], a: 2,
      why: '8.8.8.8은 10.0.0.0/24나 172.17.0.0/16 어느 대역에도 맞지 않는다. 남은 default 줄의 게이트웨이 10.0.0.1로 나간다.' },
    { q: 'netstat -tunlp에서 127.0.0.1:5432로 LISTEN 중인 postgres가 뜻하는 것은 무엇인가?',
      o: ['서버 안에서만 접속할 수 있다', '모든 인터페이스에서 접속할 수 있다', '연결이 이미 맺어져 통신 중이다'], a: 0,
      why: '127.0.0.1은 루프백이라 바깥에서는 닿지 않는다. 0.0.0.0으로 열린 22·80과 다르다.' },
    { q: 'ss가 netstat보다 빠른 이유는 무엇인가?',
      o: ['출력하는 열이 더 적어서', '/proc 텍스트를 파싱하지 않고 netlink로 커널에 직접 묻기 때문에', '결과를 미리 캐시해 두기 때문에'], a: 1,
      why: 'netstat은 /proc/net 파일을 한 줄씩 해석한다. ss는 netlink로 받아 소켓 1만 개 예시에서 3.2초 대 0.18초가 난다.' },
    { q: 'docker run이 "address already in use" 로 실패했다. 3000번 포트를 누가 잡았는지 바로 보는 명령은 무엇인가?',
      o: ['sudo lsof -i :3000', 'ip route get 3000', 'ip addr show 3000'], a: 0,
      why: 'lsof -i :포트 는 그 포트를 연 프로세스의 이름·PID·사용자를 한 줄로 보여 준다. 그 PID를 끄거나 포트를 바꾼다.' },
  ];
  const summary = [
    'ip addr는 인터페이스마다 IPv4(inet), IPv6(inet6), MAC(link/ether)을 보여 준다.',
    'ip route는 맞는 줄 중 가장 좁은 대역으로 보내고, 맞는 줄이 없으면 default 게이트웨이로 보낸다.',
    'ss -tunlp는 netstat과 옵션이 같고, LISTEN과 연결마다 생긴 ESTAB 소켓을 PID와 함께 보여 준다.',
    '포트를 누가 잡았는지는 lsof -i :포트 한 줄로 PID까지 나온다.',
  ];
  const review = [
    { q: '새로 띄운 API가 8080에서 LISTEN 중인데 다른 서버에서 접속이 안 된다. ss -tlnp에서 먼저 볼 것은 무엇인가?',
      o: ['Local Address가 127.0.0.1:8080 인지 0.0.0.0:8080 인지', 'Recv-Q 값이 0 인지', 'Process 열의 fd 번호'], a: 0,
      why: '127.0.0.1로 열면 서버 안에서만 닿는다. 바깥에서 받으려면 0.0.0.0(또는 그 NIC의 주소)으로 열어야 한다.' },
    { q: '원격 서버에서 sudo ip route replace default via 10.0.0.254를 쳤더니 SSH가 끊겼다. 가장 그럴듯한 원인은 무엇인가?',
      o: ['ss가 소켓을 닫아서', 'ip 명령의 설정이 재부팅 뒤에도 남아서', '응답 패킷이 나갈 기본 게이트웨이가 바뀌어 돌아오지 못해서'], a: 2,
      why: 'default 줄은 다른 대역에 맞지 않는 모든 목적지의 출구다. 잘못 바꾸면 접속해 있던 내 PC로 가는 응답도 엉뚱한 곳으로 나간다.' },
    { q: '포트 하나에 클라이언트 3개가 붙어 있다. ss -tan으로 그 포트를 보면 어떤 줄들이 나오나?',
      o: ['ESTAB 3줄만', 'LISTEN 1줄과 연결마다 ESTAB 1줄씩', 'LISTEN 3줄'], a: 1,
      why: '듣는 소켓은 하나 그대로 남고, 연결이 맺힐 때마다 ESTAB 소켓이 따로 생긴다.' },
  ];

  R.page({ title: '네트워크 상태 진단', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
