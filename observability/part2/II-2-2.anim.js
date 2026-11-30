/* II-2-2 Alertmanager 알람 라우팅 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 그림: p99 선이 200ms 를 넘어 pending → firing 으로 바뀌는 시간축, 라벨을 단 알림이 내려가는 route 트리,
 *       점검 시간대에 닫히는 silence 문, receiver 별 도착 화면.
 * 숫자: 페이지 값(237ms, 0.2s, for 5m, 14:32:10, 30s/5m/4h, 14:00~16:00, 2h). p99 선의 모양과 다른 알림 라벨은 예시.
 *       pending 시작 14:27:10 은 firing 14:32:10 에서 for 5m 을 뺀 값. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, clock, lock, spans, person } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 알림 카드: 라벨 칩은 o.labels 가 true 일 때
  function alertCard(x, y, a, o) { o = o || {}; const st = a.state, col = st === 'firing' ? BAD : st === 'pending' ? WARN : MUT;
    card(x, y, 300, o.h || 120, { rx: 12, stroke: col, sw: 2.5, fill: st === 'firing' ? BADBG : PANEL, s: o.s });
    const top = y - (o.h || 120) / 2;
    mono(x - 136, top + 28, a.name, { 'font-size': 17, 'font-weight': 800 });
    card(x + 100, top + 23, 84, 26, { rx: 13, text: st, fs: 13.5, mono: true, fill: col, stroke: 'none', color: PANEL });
    if (a.value && a.value !== '—') mono(x - 136, top + 54, `p99 ${a.value}`, { 'font-size': 15, 'font-weight': 700, fill: col });
    if (o.labels) [['severity', a.severity], ['team', a.team], ['service', a.service]].forEach(([k, v], i) => {
      mono(x - 136, top + 80 + i * 20, `${k}=${v}`, { 'font-size': 13.5, fill: k === 'severity' ? BAD : INK, 'font-weight': 700, opacity: o.labOp ? o.labOp(i) : 1 }); }); }

  // ---------- 1. Rule ----------
  // 시간축 14:25 ~ 14:35 (초 단위, 14:25:00 = 0)
  const TX = (s) => 60 + (s / 600) * 480, TY = (v) => 300 - (v / 0.3) * 200;
  const P99 = [[0, 0.12], [40, 0.14], [70, 0.24], [100, 0.13], [130, 0.14], [160, 0.21], [190, 0.22], [250, 0.24], [310, 0.23], [370, 0.25], [430, 0.22], [490, 0.24], [550, 0.237]];
  function chart(u, o) { o = o || {};
    el('line', { x1: 60, y1: 300, x2: 540, y2: 300, stroke: MUT, 'stroke-width': 1.8 });
    [[0, '14:25'], [300, '14:30'], [600, '14:35']].forEach(([s, l]) => mono(TX(s), 322, l, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    el('line', { x1: 60, y1: TY(0.2), x2: 540, y2: TY(0.2), stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    mono(56, TY(0.2) + 5, '0.2s', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'end', 'font-weight': 700 });
    R.line({ X: TX, Y: TY }, P99, u, INFO, { sw: 2.6 });
    if (u >= 1) { el('circle', { cx: TX(550), cy: TY(0.237), r: 6, fill: BAD }); mono(TX(550), TY(0.237) - 14, '237ms', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' }); }
    sub(300, 346, 'p99 checkout-api (선 모양은 예시)', 1, { 'font-size': 13.5 }); }
  function states(cur, y) { ['inactive', 'pending', 'firing'].forEach((s, i) => { const on = s === cur, col = s === 'firing' ? BAD : s === 'pending' ? WARN : MUT, x = 650 + i * 110;
      card(x, y, 96, 30, { rx: 15, text: s, fs: 13.5, mono: true, stroke: col, fill: on ? col : PANEL, color: on ? PANEL : col, sw: on ? 2.5 : 1.5 });
      if (i) grow(x - 62, y, x - 50, y, 1, MUT); }); }
  function s1(t, c) { const { k, u } = c, a = c.beat.alert;
    states(a.state, 40);
    alertCard(760, k >= 3 ? 200 : 170, a, { h: k >= 3 ? 160 : 100, labels: k >= 3, labOp: (i) => (k === 3 ? fade(u, 0.3 + i * 0.35) : 1), s: k === 0 ? pop(u, 0.2) : 1 });
    if (k === 0) { mono(60, 120, 'groups:', { 'font-size': 15, fill: MUT }); mono(80, 146, '- name: api-latency', { 'font-size': 15, opacity: fade(u, 0.5) });
      mono(100, 172, '- alert: HighLatency', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.9) });
      sub(300, 230, '이름만 있고 조건이 없다', fade(u, 1.4), { 'font-size': 15 }); return; }
    chart(k === 1 ? E(u, 0.2, 1.6) : 1);
    if (k === 1) { pill(300, 70, 'histogram_quantile(0.99, …) > 0.2', INFO, pop(u, 0.2), { mono: true, fs: 14 }); }
    if (k === 2) { const a0 = TX(130), a1 = TX(430), g = E(u, 0.2, 1.8);
      el('rect', { x: a0, y: 74, width: (a1 - a0) * g, height: 16, rx: 4, fill: WARN, opacity: 0.8 });
      el('rect', { x: a0, y: 74, width: a1 - a0, height: 16, rx: 4, fill: 'none', stroke: WARN, 'stroke-width': 1.5 });
      mono((a0 + a1) / 2, 68, 'for: 5m', { 'font-size': 14, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle' });
      mono(a0, 110, '14:27:10', { 'font-size': 13.5, fill: WARN, 'text-anchor': 'middle' }); mono(a1, 110, '14:32:10', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'middle', 'font-weight': 800, opacity: fade(u, 1.8) });
      cross(TX(70), TY(0.24) - 22, 8, pop(u, 2.0)); sub(TX(70) + 10, 262, '짧은 spike는 탈락', fade(u, 2.1), { 'text-anchor': 'start', fill: MUT, 'font-weight': 700 }); }
    if (k === 3) sub(760, 316, 'Alertmanager는 이 라벨만 본다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 4) { [['critical', '잠을 깨운다', BAD], ['warning', '업무 시간에', WARN], ['info', '기록만', INFO]].forEach(([s, d, col], i) => {
        card(110 + i * 150, 380, 136, 44, { rx: 10, stroke: col, sw: 2, s: pop(u, 0.2 + i * 0.25) });
        mono(110 + i * 150, 377, s, { 'font-size': 14.5, 'font-weight': 800, fill: col, 'text-anchor': 'middle', opacity: fade(u, 0.3 + i * 0.25) });
        tx(110 + i * 150, 395, d, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.3 + i * 0.25) }); });
      pill(760, 340, 'for: 0  →  오탐 폭탄', BAD, pop(u, 1.2), { mono: true, fs: 14 }); cross(870, 340, 9, pop(u, 1.5));
      pill(760, 386, 'team 라벨 = 받는 사람', INFO, pop(u, 1.8), { fs: 14 }); }
    if (k === 5) { zone(610, 296, 320, 100, 'annotations', { fill: SOFT, op: fade(u, 0.2) });
      mono(626, 344, 'summary: "p99 latency > 200ms', { 'font-size': 13.5, opacity: fade(u, 0.5) });
      mono(626, 362, '          (5m sustained)"', { 'font-size': 13.5, opacity: fade(u, 0.5) });
      mono(626, 384, 'runbook: https://wiki/runbook#…', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.0) }); } }

  // ---------- 2. Routing ----------
  const ROOT = [400, 64], RT = [[150, 190, 'severity=critical', 'pagerduty-oncall', BAD], [400, 190, 'severity=warning\nteam=ml', 'slack-ml', WARN], [650, 190, 'severity=warning\nteam=ops', 'slack-ops', WARN]];
  const DEF = [870, 190];
  function tree(o) { o = o || {};
    card(ROOT[0], ROOT[1], 250, 44, { rx: 10, text: 'route (루트)', fs: 15, stroke: INK, s: o.rootS });
    RT.forEach(([x, y, m, r, col], i) => { const dim = o.dim && o.dim(i), hit = o.hit === i, op = o.op ? o.op(i) : 1;
      if (op <= 0) return;
      el('line', { x1: ROOT[0], y1: ROOT[1] + 22, x2: x, y2: y - 30, stroke: hit ? BAD : GRID, 'stroke-width': hit ? 3 : 2, opacity: op });
      card(x, y, 200, 58, { rx: 10, text: o.blank && o.blank(i) ? '' : m, fs: 14, mono: true, stroke: hit ? BAD : dim ? GRID : col, color: dim ? OFF : INK, fill: hit ? BADBG : PANEL, sw: hit ? 2.5 : 1.8, op });
      mono(x - 92, y - 36, `${i + 1}순위`, { 'font-size': 13.5, fill: dim ? OFF : MUT, opacity: op });
      el('line', { x1: x, y1: y + 29, x2: x, y2: 282, stroke: hit ? BAD : GRID, 'stroke-width': 2, opacity: op });
      card(x, 300, 190, 36, { rx: 18, text: r, fs: 14, mono: true, stroke: hit ? BAD : dim ? GRID : INK, color: hit ? PANEL : dim ? OFF : INK, fill: hit ? BAD : PANEL, op }); });
    el('line', { x1: ROOT[0] + 125, y1: ROOT[1], x2: DEF[0], y2: DEF[1] - 18, stroke: GRID, 'stroke-width': 2, 'stroke-dasharray': '5 5' });
    card(DEF[0], DEF[1], 150, 36, { rx: 18, text: 'default-email', fs: 14, mono: true, stroke: o.defHot ? INFO : MUT, fill: o.defHot ? INFOBG : PANEL, color: o.defHot ? INFO : MUT });
    sub(DEF[0], DEF[1] + 34, '아무 데도 안 걸리면', 1, { 'font-size': 13.5 }); }
  function token(x, y, s, col) { return card(x, y, tw('critical · ops', 13.5) + 30, 28, { rx: 14, text: s || 'critical · ops', fs: 13.5, mono: true, fill: col || BAD, stroke: 'none', color: PANEL }); }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { tree({ rootS: pop(u, 0.2), op: () => 0.25, defHot: u > 1.0 });
      dot([[ROOT[0] + 125, ROOT[1]], [DEF[0], DEF[1] - 18]], seg(u, 0.6, 1.4), INFO, 7);
      sub(400, 380, '하위 route가 없으면 전부 기본 receiver로 떨어진다', fade(u, 1.5), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { // group_by + group_wait
      const n = 6, g = E(u, 0.4, 1.8);
      for (let i = 0; i < n && g < 0.95; i++) { const x0 = 80 + i * 60, y0 = 110 + (i % 2) * 50;
        card(lerp(x0, 480, g), lerp(y0, 160, g), 54, 26, { rx: 13, text: '!', fs: 14, fill: WARN, stroke: 'none', color: PANEL, op: 1 - g * 0.85, s: pop(u, 0.1 + i * 0.06) }); }
      card(480, 160, 260, 54, { rx: 12, text: 'HighLatency · checkout-api\n알림 1통', fs: 14, stroke: ACC, fill: ACCBG, s: pop(u, 1.8) });
      mono(110, 230, 'group_by: [alertname, service]', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.2) });
      clock(700, 260, 22, E(u, 0.4, 1.8), WARN, 'group_wait 30s');
      clock(860, 260, 22, 0.1, INFO, 'group_interval 5m');
      clock(540, 260, 22, E(u, 2.0, 2.8) * 0.3, MUT, 'repeat 4h');
      sub(480, 376, '30초 동안 모인 알림을 한 통으로, 미해결이면 4시간마다 다시', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 2) { tree({ hit: u > 1.2 ? 0 : null, op: (i) => (i === 0 ? 1 : 0.5) });
      const f = E(u, 0.2, 1.2); token(lerp(ROOT[0], RT[0][0], f), lerp(ROOT[1] + 40, RT[0][1] - 52, f));
      if (u > 1.2) { check(RT[0][0] + 110, RT[0][1], 10, pop(u, 1.2)); dot([[RT[0][0], 220], [RT[0][0], 282]], seg(u, 1.4, 2.0), BAD, 7);
        pill(RT[0][0] + 10, 370, 'continue: false — 여기서 끝', BAD, pop(u, 2.0), { mono: true, fs: 13.5 }); }
      return; }
    if (k === 3) { tree({ hit: 0, dim: (i) => i > 0, blank: (i) => i > 0 });
      [1, 2].forEach((i) => { const [x, y] = RT[i]; el('rect', { x: x - 100, y: y - 29, width: 200, height: 58, rx: 10, fill: SOFT, opacity: fade(u, 0.3 + i * 0.3) * 0.7 });
        tx(x, y + 5, '평가하지 않음', { 'font-size': 15, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.4 + i * 0.3) }); });
      sub(520, 376, 'team=ops라도 이미 1순위에서 멈췄다', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 4) { tree({ hit: 0, op: (i) => (i === 0 ? 1 : 0.3) });
      R.terminal(40, 330, 880, 84, ['$ amtool config routes test severity=critical team=ops', ['pagerduty-oncall', '#86efac']], k === 4 ? lerp(0, 2, E(u, 0.2, 1.8)) : 2, { title: 'amtool', lh: 22 }); return; }
    // k5: inhibit
    tree({ hit: 0, op: (i) => (i === 0 ? 1 : 0.35) });
    token(150, 120, 'critical · checkout-api');
    const f = E(u, 0.3, 1.3), wx = lerp(560, 700, f), wy = lerp(96, 118, f);
    card(wx, wy, 230, 28, { rx: 14, text: 'warning · checkout-api', fs: 13.5, mono: true, fill: WARN, stroke: 'none', color: PANEL, op: 1 - E(u, 1.5, 2.3) * 0.8 });
    if (u > 1.4) cross(wx + 130, wy, 9, pop(u, 1.4));
    zone(40, 330, 880, 84, 'inhibit_rules', { fill: SOFT, op: fade(u, 0.2) });
    mono(60, 376, 'source: severity="critical"   target: severity="warning"   equal: [service]', { 'font-size': 14, opacity: fade(u, 0.4) });
    sub(480, 404, 'critical이 떠 있는 동안 같은 service의 warning은 보내지 않는다', fade(u, 1.8), { 'font-size': 14 }); }

  // ---------- 3. Silence ----------
  const SX = (m) => 80 + (m / 180) * 800;   // 13:30 = 0분, 16:30 = 180분
  function pipe(gateClosed, u, o) { o = o || {}; const y = 300;
    const P = [[110, y], [330, y], [560, y], [800, y]];
    card(110, y, 150, 50, { rx: 10, text: 'HighLatency\nfiring', fs: 13.5, stroke: BAD, fill: BADBG });
    card(330, y, 140, 50, { rx: 10, text: 'route\n→ pagerduty', fs: 13.5, stroke: INK });
    card(560, y, 120, 70, { rx: 10, stroke: gateClosed ? MUT : GOOD, sw: 2.5, fill: gateClosed ? SOFT : GOODBG });
    tx(560, y - 14, 'silence', { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', fill: gateClosed ? MUT : GOOD });
    lock(560, y + 14, gateClosed, gateClosed ? MUT : GOOD, 1);
    grow(185, y, 258, y, 1, MUT); grow(400, y, 498, y, 1, MUT); grow(622, y, 722, y, 1, gateClosed ? GRID : MUT);
    person(800, y - 6, gateClosed ? '조용' : 'oncall 호출', { stroke: gateClosed ? OFF : BAD });
    const d = (t0) => ((o.t * 0.5 + t0) % 1);
    for (let i = 0; i < 2; i++) { const p = d(i / 2);
      if (gateClosed) dot([P[0], P[1], [500, y]], Math.min(p * 1.4, 0.999), OFF, 6); else dot(P, p, BAD, 6); } }
  function s3(t, c) { const { k, u } = c, sil = c.beat.routing.silenced;
    // 시간축
    el('line', { x1: SX(0), y1: 150, x2: SX(180), y2: 150, stroke: MUT, 'stroke-width': 1.8 });
    [[0, '13:30'], [30, '14:00'], [90, '15:00'], [150, '16:00'], [180, '16:30']].forEach(([m, l]) => mono(SX(m), 172, l, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    el('rect', { x: SX(30), y: 96, width: (SX(150) - SX(30)) * (k === 0 ? E(u, 0.2, 1.0) : 1), height: 44, rx: 8, fill: WARNBG, stroke: WARN, 'stroke-dasharray': '6 4', 'stroke-width': 1.8 });
    tx(SX(90), 124, '정기 점검 14:00 ~ 16:00', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: WARN, opacity: k === 0 ? fade(u, 0.8) : 1 });
    el('line', { x1: SX(62), y1: 86, x2: SX(62), y2: 156, stroke: BAD, 'stroke-width': 3 });
    mono(SX(62), 80, '14:32 firing', { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' });
    if (sil && k !== 3) el('rect', { x: SX(30), y: 44, width: SX(150) - SX(30), height: 18, rx: 4, fill: MUT, opacity: (k === 1 ? fade(u, 0.3) : 1) * 0.6 });
    if (k === 3) el('rect', { x: SX(30), y: 44, width: SX(150) - SX(30), height: 18, rx: 4, fill: MUT, opacity: 0.6 });
    if (sil || k === 3) mono(SX(30) + 10, 58, 'silence a1b2c3d4 (2h)', { 'font-size': 13.5, fill: PANEL, 'font-weight': 700 });
    pipe(sil, u, { t });
    if (k === 0) sub(560, 372, 'silence가 없으니 점검 중에도 전화가 울린다', fade(u, 1.2), { 'font-size': 15, fill: BAD, 'font-weight': 700 });
    if (k === 1) { const L = ['service="checkout-api"', '--duration=2h', '--comment="… JIRA OPS-1234"', '--author="hong@team.com"'];
      el('rect', { x: 40, y: 352, width: 880, height: 60, rx: 8, fill: INK, opacity: fade(u, 0.2) });
      L.forEach((s, i) => mono(56 + (i % 2) * 430, 376 + Math.floor(i / 2) * 24, s, { 'font-size': 14, fill: 'var(--term)', opacity: fade(u, 0.4 + i * 0.25) })); }
    if (k === 2) { pill(560, 210, '$ amtool silence expire a1b2c3d4', GOOD, pop(u, 0.2), { mono: true, fs: 14 });
      cross(SX(90), 53, 10, pop(u, 0.5));
      sub(560, 372, '점검이 일찍 끝나면 직접 만료시키고 알림을 되살린다', fade(u, 1.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 3) { [['duration 없는 silence 금지', BAD], ['comment에 JIRA 티켓', INFO], ['끝나면 본인이 expire', GOOD], ['critical을 막으면 슬랙 공지', WARN]].forEach(([s, col], i) => {
        card(130 + i * 233, 384, 220, 40, { rx: 10, text: s, fs: 13.5, stroke: col, s: pop(u, 0.3 + i * 0.3) }); }); } }

  // ---------- 4. Receiver ----------
  const RCV = [['pagerduty-oncall', 'PagerDuty', BAD], ['slack-ml', '#ml-alerts', WARN], ['slack-ops', '#ops-alerts', WARN], ['default-email', 'team-default@…', INFO]];
  function s4(t, c) { const { k, u } = c;
    const hot = [null, 1, 2, 3, 0][k];
    RCV.forEach(([n, d, col], i) => { const y = 70 + i * 82, on = hot === i, s = k === 0 ? pop(u, 0.3 + i * 0.25) : 1;
      card(150, y, 230, 64, { rx: 10, stroke: on ? col : GRID, sw: on ? 2.8 : 1.5, fill: on ? PANEL : SOFT, s });
      mono(50, y - 4, n, { 'font-size': 15, 'font-weight': 800, fill: on ? col : INK, opacity: k === 0 ? fade(u, 0.4 + i * 0.25) : 1 });
      tx(50, y + 18, d, { 'font-size': 13.5, fill: MUT, opacity: k === 0 ? fade(u, 0.4 + i * 0.25) : 1 }); });
    if (k === 0) { card(640, 120, 300, 56, { rx: 10, text: 'silence 만료 → receiver 단계', fs: 15, stroke: GOOD, s: pop(u, 0.4) });
      grow(490, 120, 272, 70, seg(u, 1.0, 1.6), MUT);
      sub(640, 220, 'route가 부르는 이름이 여기 정의돼 있다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1 || k === 2) { const y0 = k === 1 ? 70 + 82 : 70 + 164;
      grow(268, y0, 380, y0, seg(u, 0.2, 0.6), WARN);
      el('rect', { x: 390, y: 60, width: 540, height: k === 1 ? 200 : 110, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: fade(u, 0.4) });
      tx(410, 88, 'Alertmanager', { 'font-size': 14.5, 'font-weight': 800, opacity: fade(u, 0.5) });
      mono(910, 88, k === 1 ? '#ml-alerts' : '#ops-alerts', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 0.5) });
      if (k === 1) { const L = [['[CRITICAL] HighLatency', INK, 800], ['Summary: p99 latency > 200ms (5m sustained)', INK, 400], ['Service: checkout-api', INK, 400], ['Started: 2026-05-07 14:32:10', INK, 400], ['Runbook: https://wiki/runbook#HighLatency', INFO, 700]];
        L.forEach(([s, col, fw], i) => mono(410, 116 + i * 28, s, { 'font-size': 14, fill: col, 'font-weight': fw, opacity: fade(u, 0.7 + i * 0.3) }));
        sub(660, 300, '템플릿 모양 (값은 이 알림으로 채워 본 것)', fade(u, 2.2), { 'font-size': 13.5 });
        sub(660, 326, 'runbook이 있어야 받은 사람이 바로 움직인다', fade(u, 2.3), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
      else { mono(410, 128, 'p99 latency > 200ms (5m sustained)', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.8) });
        sub(660, 220, '3순위 route(warning + ops)가 부르는 단출한 receiver', fade(u, 1.4), { 'font-size': 15 }); }
      return; }
    if (k === 3) { const f = E(u, 0.3, 1.6);
      card(lerp(700, 390, f), lerp(120, 316, f), 210, 30, { rx: 15, text: 'info · team=data', fs: 13.5, mono: true, fill: INFO, stroke: 'none', color: PANEL });
      sub(700, 170, '어느 route에도 안 맞는 알림 (라벨은 예시)', fade(u, 0.3), { 'font-size': 13.5 });
      sub(640, 380, 'default-email이 없으면 이 알림은 소리 없이 사라진다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // k4: PagerDuty 호출
    const f = E(u, 0.2, 1.2);
    card(lerp(700, 330, f), lerp(70, 70, f), 200, 30, { rx: 15, text: 'critical · ops', fs: 13.5, mono: true, fill: BAD, stroke: 'none', color: PANEL, op: 1 - E(u, 1.2, 1.5) });
    el('rect', { x: 420, y: 160, width: 300, height: 110, rx: 10, fill: PANEL, stroke: BAD, 'stroke-width': 2, opacity: fade(u, 1.2) });
    mono(436, 190, 'description:', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.3) });
    mono(436, 212, 'p99 latency > 200ms (5m …)', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4) });
    mono(436, 240, 'severity: critical', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) });
    grow(720, 214, 790, 214, seg(u, 1.6, 2.0), BAD);
    const sh = u > 2.0 ? Math.sin(t * 40) * 3 : 0;
    person(850 + sh, 210, 'oncall', { stroke: BAD });
    pill(850, 296, 'incident 생성', BAD, pop(u, 2.2), { fs: 14 }); }

  const quiz = [
    { q: 'for: 5m 규칙에서 조건이 3분만 참이었다가 풀리면 어떻게 되는가?',
      o: ['바로 firing이 되어 알림이 나간다', 'pending에 머물다 다시 inactive로 돌아가 알림이 나가지 않는다', '5분 뒤 자동으로 firing이 된다'], a: 1,
      why: 'for는 조건이 그 시간 내내 참이어야 firing으로 넘긴다. 3분짜리 spike는 pending에서 끝나므로 아무도 깨우지 않는다.' },
    { q: 'severity=critical, team=ops 알림이 이 route 트리에서 도착하는 곳은 어디인가?',
      o: ['pagerduty-oncall 한 곳', 'pagerduty-oncall과 slack-ops 두 곳', 'default-email'], a: 0,
      why: '1순위 route가 severity=critical로 걸리고 continue: false라 아래 route는 보지 않는다. amtool 시뮬레이션도 pagerduty-oncall을 돌려준다.' },
    { q: '14:00~16:00 silence가 걸린 상태에서 14:32에 firing 된 HighLatency는 어떻게 되는가?',
      o: ['route 트리를 건너뛰고 default-email로 간다', 'alert 자체가 Prometheus에서 사라진다', 'firing 상태지만 receiver로 보내지지 않는다'], a: 2,
      why: 'silence는 알림을 지우지 않고 보내는 단계에서 막는다. 2시간이 지나거나 expire 하면 다시 receiver로 간다.' },
    { q: '루트 route에 default-email receiver를 두는 이유는 무엇인가?',
      o: ['어느 하위 route에도 안 걸린 알림이 사라지지 않게 하려고', 'critical 알림을 두 번 보내려고', 'silence를 대신하려고'], a: 0,
      why: '라벨이 어느 match에도 맞지 않으면 루트의 receiver로 떨어진다. 그 안전망이 없으면 알림이 소리 없이 묻힌다.' },
  ];

  const summary = [
    'for: 5m을 두면 조건이 5분 내내 참일 때만 pending이 firing으로 바뀌어 순간 스파이크가 걸러진다.',
    'Alertmanager는 라벨만 보고 route를 위에서부터 훑고, continue가 false면 첫 매칭에서 멈춘다.',
    '점검 때는 기한과 사유를 적은 silence를 걸고, 일이 끝나면 직접 expire한다.',
    'receiver 메시지에 summary와 runbook을 넣어야 새벽에 깬 담당자가 바로 움직인다.',
  ];
  const review = [
    { q: '배포 때마다 checkout-api 알림이 와서 PagerDuty가 울린다. 배포는 2시간 걸린다. 먼저 할 일은?',
      o: ['for를 0으로 줄인다', '배포 시간대에 기한과 사유를 적은 silence를 건다', 'default-email을 지운다'], a: 1,
      why: '예정된 작업 중 알림은 silence로 막는다. --duration과 comment를 적어 두면 끝난 뒤 저절로 풀리고 이유도 남는다.' },
    { q: 'critical 알림을 PagerDuty와 #ops-alerts 둘 다 받고 싶은데 PagerDuty로만 간다. 원인은?',
      o: ['critical route가 continue: false라 첫 매칭에서 평가가 멈춘다', 'group_wait가 30초라서', 'runbook 링크가 없어서'], a: 0,
      why: 'continue가 false면 매칭된 route 하나로 끝난다. 두 곳에 보내려면 continue: true로 두고 아래에 받을 route를 둔다.' },
    { q: 'checkout-api에 critical이 떠 있는데 같은 서비스의 warning 알림이 계속 따로 온다. 추가할 것은?',
      o: ['repeat_interval을 늘린다', 'receiver를 하나 더 만든다', 'source critical, target warning, equal service인 inhibit 규칙'], a: 2,
      why: 'inhibit는 원인 쪽 알림이 떠 있을 때 같은 라벨을 가진 하위 알림을 막는다. 사람에게는 critical 한 통만 간다.' },
  ];

  R.page({ title: 'Alertmanager 알림 흐름', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
