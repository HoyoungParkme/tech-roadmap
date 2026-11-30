/* V-1-1 SLO 정책 + Burn Rate 알람 — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, clock, axes, line, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const TOTAL = 43.2;                       // 30일 × 24 × 60 × 0.001
  const pct = (m) => Math.round((m / TOTAL) * 100);

  // ---------- 장면 1: 예산 막대 ----------
  const BX = 90, BW = 780, BY = 150, BH = 46;
  const TIERS = [
    { a: 0, b: 0.25, col: GOOD, bg: GOODBG, name: 'safe 0~25%', act: '배포 OK\n카나리·실험 OK' },
    { a: 0.25, b: 0.5, col: WARN, bg: WARNBG, name: 'caution 25~50%', act: '위험한 변경 자제\n배포 리뷰 강화' },
    { a: 0.5, b: 1, col: BAD, bg: BADBG, name: 'freeze 50~100%', act: '신규 배포 중단\n안정화 sprint로 전환' },
  ];
  const tierOf = (f) => (f >= 1 ? 3 : f >= 0.5 ? 2 : f >= 0.25 ? 1 : 0);

  function budgetBar(used, shownTiers, o) { o = o || {};
    const f = clamp(used / TOTAL), ti = tierOf(used / TOTAL + 1e-9);
    TIERS.forEach((T, i) => { if (i >= shownTiers) return; const op = o.tierOp ? o.tierOp(i) : 1;
      el('rect', { x: BX + BW * T.a, y: BY, width: BW * (T.b - T.a), height: BH, fill: T.bg, opacity: op });
      tx(BX + BW * (T.a + T.b) / 2, BY - 12, T.name, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: T.col, opacity: op }); });
    el('rect', { x: BX, y: BY + 8, width: Math.max(0, BW * f * (o.grow ?? 1)), height: BH - 16, rx: 5, fill: ti >= 2 ? BAD : ti === 1 ? WARN : GOOD });
    el('rect', { x: BX, y: BY, width: BW * (o.grow ?? 1), height: BH, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 2.2 });
    [[0, '0'], [0.25, '10.8'], [0.5, '21.6'], [1, '43.2분']].forEach(([p, s]) => { if (o.grow != null && o.grow < p) return;
      el('line', { x1: BX + BW * p, y1: BY + BH, x2: BX + BW * p, y2: BY + BH + 6, stroke: MUT, 'stroke-width': 1.5 });
      mono(BX + BW * p, BY + BH + 22, s, { 'font-size': 13.5, fill: MUT, 'text-anchor': p === 1 ? 'end' : p === 0 ? 'start' : 'middle' }); });
    return ti; }

  function s1(t, c) { const { k, u } = c, b = c.beat.budget, pb = (c.prev && c.prev.budget) || { usedMin: 0 };
    if (k === 0) {
      const parts = ['30일', '× 24시간', '× 60분', '× 0.001', '= 43.2분'];
      let x = 480 - parts.reduce((w, s) => w + tw(s, 22) + 18, 0) / 2;
      parts.forEach((s, i) => { const w = tw(s, 22) + 18, sc = pop(u, 0.2 + i * 0.3);
        if (sc > 0) mono(x + w / 2, 84, s, { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: i === 4 ? ACC : INK, opacity: clamp(sc) }); x += w; });
      sub(480, 112, 'SLO 99.9%는 0.1%만 실패를 허용한다', fade(u, 1.2));
      budgetBar(0, 0, { grow: E(u, 1.5, 2.4) });
      tx(480, 270, '한 달치 연료(error budget)는 43.2분', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, opacity: fade(u, 2.2) });
      return; }
    mono(BX, 72, 'SLO 99.9% · 30일 창 · budget 43.2분', { 'font-size': 15, 'font-weight': 700, fill: MUT });
    const used = tween(pb.usedMin, b.usedMin, c.u), shown = k >= 5 ? 3 : Math.min(3, k);
    const ti = budgetBar(used, shown, { tierOp: (i) => (k <= 3 && i === k - 1 ? clamp(0.2 + E(u, 0.1, 0.8)) : 1) });
    const ex = BX + BW * clamp(used / TOTAL);
    mono(Math.min(ex, BX + BW - 4), BY + BH + 46, used.toFixed(1) + '분 · ' + pct(used) + '%', { 'font-size': 16, 'font-weight': 800, 'text-anchor': ex > BX + BW - 120 ? 'end' : 'middle', fill: ti >= 2 ? BAD : ti === 1 ? WARN : GOOD });
    // 구간별 행동 카드
    TIERS.forEach((T, i) => { if (i >= shown) return; const cx = BX + BW * (T.a + T.b) / 2, w = BW * (T.b - T.a) - 14, on = Math.min(ti, 2) === i && k !== 4;
      card(cx, 300, w, 62, { rx: 10, text: T.act, fs: 14.5, stroke: on ? T.col : GRID, sw: on ? 2.6 : 1.5, color: on ? INK : MUT, s: k === i + 1 ? pop(u, 0.9) : 1 }); });
    if (k === 3) { const x = BX + BW * 0.75, s = pop(u, 1.6); cross(x + 120, 300, 12, s); }
    if (k === 4) banner(480, 375, '100% 소진 · postmortem 의무 · 인프라 보강 또는 SLO 재협상', pop(u, 1.4));
    if (k === 5) { const s = pop(u, 1.3);
      el('path', { d: `M${ex},${BY - 30} l-8,-14 h16 z`, fill: INK, opacity: clamp(s) });
      tx(ex, BY - 52, '지금 여기', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, opacity: clamp(s) });
      tx(480, 380, '남은 ' + (TOTAL - b.usedMin).toFixed(1) + '분. 25% 경계를 넘었으니 caution 구간이다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.8) }); } }

  // ---------- 장면 2: burn rate ----------
  function chart(lines, u0) {
    const ax = axes(510, 66, 400, 266, { x: [0, 30], y: [0, 100], xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 50, 100], xl: '경과 일수', yl: '남은 예산 %', grid: true });
    lines.forEach(([b, col, g, label]) => { const end = 30 / b; line(ax, [[0, 100], [end, 0]], g, col, { sw: 3 });
      if (g > 0.97) { const lx = b === 1 ? 20 : end + 0.6, ly = b === 1 ? 40 : 8;
        tx(ax.X(lx), ax.Y(ly), label, { 'font-size': 14.5, 'font-weight': 800, fill: col }); } });
    return ax; }
  // 60분 띠: 마지막 25분에 실패율 1.44% (예시)
  const SX = 60, SW = 14, SY = 236;
  function strip(o) { o = o || {};
    for (let i = 0; i < 60; i++) { const bad = i >= 35; el('rect', { x: SX + i * SW, y: SY, width: SW - 2, height: 34, rx: 2, fill: bad ? BAD : GOODBG, opacity: bad ? 0.75 : 1 }); }
    mono(SX, SY + 56, '-60분', { 'font-size': 13.5, fill: MUT }); mono(SX + 60 * SW - 2, SY + 56, '지금', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    mono(SX + 35 * SW, SY + 56, '-25분부터 실패율 1.44%', { 'font-size': 13.5, fill: BAD, 'font-weight': 700 }); }
  function bracket(i0, i1, y, g, label, col) { const x0 = SX + i0 * SW, x1 = lerp(x0, SX + i1 * SW - 2, g); if (g <= 0) return;
    el('path', { d: `M${x0},${y + 10} V${y} H${x1} V${y + 10}`, fill: 'none', stroke: col, 'stroke-width': 2.6 });
    if (g > 0.95) tx((x0 + x1) / 2, y - 8, label, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: col }); }

  function s2(t, c) { const { k, u } = c;
    if (k === 0 || k === 1 || k === 6) {
      card(250, 112, 400, 66, { rx: 12, text: 'burn rate = 실패율 ÷ 허용 실패율', fs: 17, fw: 800, stroke: ACC, s: k === 0 ? pop(u, 0.2) : 1 });
      mono(250, 166, '허용 실패율 = 1 - 0.999 = 0.001', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: k === 0 ? fade(u, 0.6) : 1 });
      if (k === 0) { chart([[1, GOOD, E(u, 0.9, 2.4), '1x · 30일']]); tx(250, 230, '실패율 0.1%로 계속 = 1x', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.6) }); return; }
      if (k === 1) { chart([[1, GOOD, 1, '1x · 30일'], [14.4, BAD, E(u, 1.0, 1.8), '14.4x']]);
        ['1.44%', '÷ 0.1%', '= 14.4'].forEach((s, i) => mono(140 + i * 110, 236, s, { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: i === 2 ? BAD : INK, opacity: fade(u, 0.2 + i * 0.3) }));
        tx(250, 292, '1시간에 예산의 2%를 쓴다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.7) });
        tx(250, 322, '30일 ÷ 14.4 = 약 50시간(2.1일)', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.1) }); return; }
      chart([[1, GOOD, 1, '1x'], [6, WARN, E(u, 0.2, 1.0), '6x'], [14.4, BAD, 1, '14.4x']]);
      [['1x', '30일', '기준 속도', GOOD], ['6x', '5일', 'ticket 임계', WARN], ['14.4x', '약 2일', 'page 임계', BAD]].forEach(([a, d, n, col], i) => { const y = 224 + i * 44, op = fade(u, 0.6 + i * 0.35);
        mono(80, y, a, { 'font-size': 18, 'font-weight': 800, fill: col, opacity: op }); mono(190, y, d, { 'font-size': 18, 'font-weight': 700, opacity: op }); tx(300, y, n, { 'font-size': 15, fill: MUT, opacity: op }); });
      return; }
    strip();
    if (k === 2) {
      card(480, 92, 300, 60, { rx: 10, text: 'recording rule · interval 30s', fs: 16, fw: 800, stroke: INFO, s: pop(u, 0.2) });
      for (let i = 0; i < 10; i++) { const x = SX + 50 * SW + i * SW, s = pop(u, 0.6 + i * 0.17); el('circle', { cx: x + 6, cy: SY - 22, r: 5 * clamp(s), fill: INFO }); }
      tx(SX + 50 * SW, SY - 40, '30초마다 한 번', { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.8) });
      [['slo:burn_rate_5m', 170], ['slo:burn_rate_1h', 790]].forEach(([n, x], i) => pill(x, 92, n, INFO, pop(u, 1.6 + i * 0.3), { mono: true }));
      grow(330, 92, 268, 92, E(u, 1.3, 1.8), INFO); grow(630, 92, 692, 92, E(u, 1.5, 2.0), INFO);
      return; }
    bracket(55, 60, SY - 14, k === 3 ? E(u, 0.2, 1.0) : 1, '[5m]', ACC);
    if (k === 3) { pill(480, 92, 'sum(rate(http_requests_total{status=~"5.."}[5m]))', ACC, pop(u, 1.0), { mono: true, fs: 14 });
      for (let i = 0; i < 5; i++) dot([[SX + (55 + i) * SW + 6, SY], [480, 112]], seg(u, 1.2 + i * 0.12, 2.0 + i * 0.12), BAD, 5);
      tx(480, 360, '최근 5분의 5xx 비율 = 1.44%', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: BAD, opacity: fade(u, 2.0) }); return; }
    if (k === 4) { mono(330, 100, '5xx rate ÷ 전체 rate', { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 700 });
      mono(330, 132, '= 0.0144', { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 800, opacity: fade(u, 0.5) });
      mono(620, 116, '÷ 0.001', { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 800, fill: ACC, opacity: fade(u, 1.0) });
      mono(780, 116, '= 14.4', { 'font-size': 26, 'text-anchor': 'middle', 'font-weight': 800, fill: BAD, opacity: fade(u, 1.5) });
      tx(480, 360, '비율이 배수로 바뀌어 임계값 14.4와 바로 비교된다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    // k5: 1시간 창
    bracket(0, 60, SY - 46, E(u, 0.2, 1.4), '[1h]', INFO);
    const v5 = 14.4, v60 = 1.44 * 25 / 60 / 0.1;
    tx(150, 340, '5m 창', { 'font-size': 15, 'font-weight': 700, fill: ACC }); hbar(230, 326, 500, v5, 20, { col: ACC, text: v5.toFixed(1), u: E(u, 1.2, 2.0) });
    tx(150, 378, '1h 창', { 'font-size': 15, 'font-weight': 700, fill: INFO }); hbar(230, 364, 500, v60, 20, { col: INFO, text: v60.toFixed(1), u: E(u, 1.5, 2.3) });
    el('line', { x1: 230 + 500 * 14.4 / 20, y1: 316, x2: 230 + 500 * 14.4 / 20, y2: 392, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '4 4', opacity: fade(u, 2.2) });
    mono(230 + 500 * 14.4 / 20, 408, '14.4', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }

  // ---------- 장면 3: 두 창 시뮬레이션 (scratch 의 python 과 같은 식) ----------
  const SIM = (() => { const O = 360, T = 150, e = new Array(T + O + 1).fill(0.0005);
    for (let t = 10; t < 13; t++) e[t + O] = 0.10; for (let t = 30; t < 90; t++) e[t + O] = 0.05;
    const b = (t, w) => { let s = 0; for (let i = t + O - w + 1; i <= t + O; i++) s += e[i]; return s / w / 0.001; };
    const out = { b }; out.p5 = []; out.p60 = []; for (let t = 0; t <= T; t++) { out.p5.push([t, Math.min(b(t, 5), 63)]); out.p60.push([t, b(t, 60)]); } return out; })();
  const REACH = [25, 30, 34, 40, 42, 42, 150];      // beat 마다 그래프를 그려 나가는 시각(분)
  function judge(x, y, rows, out, title) {
    zone(x, y, 236, 64 + rows.length * 40, title, { fill: SOFT });
    rows.forEach(([name, v, th], i) => { const on = v > th, yy = y + 50 + i * 40;
      el('circle', { cx: x + 22, cy: yy - 5, r: 9, fill: on ? BAD : PANEL, stroke: on ? BAD : MUT, 'stroke-width': 2 });
      mono(x + 40, yy, name, { 'font-size': 14.5, 'font-weight': 700 }); mono(x + 222, yy, v.toFixed(1), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: on ? BAD : INK }); });
    const yy = y + 50 + rows.length * 40; mono(x + 14, yy, 'AND', { 'font-size': 15, 'font-weight': 800, fill: out ? BAD : MUT });
    tx(x + 222, yy, out || '조용함', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: out ? BAD : MUT }); }
  function s3(t, c) { const { k, u } = c;
    const from = k > 0 ? REACH[k - 1] : 0, cur = lerp(from, REACH[k], E(u, 0.2, 2.2)), ci = Math.floor(cur);
    const ax = axes(80, 50, 560, 290, { x: [0, 150], y: [0, 64], xt: [0, 30, 60, 90, 120, 150], yt: [0, 14.4, 30, 60], xl: '시각(분)', yl: 'burn rate', grid: false });
    el('line', { x1: ax.X(0), y1: ax.Y(14.4), x2: ax.X(150), y2: ax.Y(14.4), stroke: BAD, 'stroke-width': 1.8, 'stroke-dasharray': '6 5' });
    if (k === 6) { // 울리는 구간 띠: AND 는 42~92, 1h 만 쓰면 40~132
      el('rect', { x: ax.X(40), y: ax.Y(64) + 2, width: (ax.X(132) - ax.X(40)) * E(u, 1.6, 2.4), height: 12, rx: 3, fill: INFO, opacity: 0.5 });
      el('rect', { x: ax.X(42), y: ax.Y(64) + 18, width: (ax.X(92) - ax.X(42)) * E(u, 1.2, 1.9), height: 12, rx: 3, fill: BAD, opacity: 0.85 });
      tx(ax.X(132) + 6, ax.Y(64) + 13, '1h만', { 'font-size': 13.5, 'font-weight': 700, fill: INFO, opacity: fade(u, 2.3) }); tx(ax.X(92) + 6, ax.Y(64) + 29, 'AND', { 'font-size': 13.5, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.9) }); }
    line(ax, SIM.p60.slice(0, ci + 1), 1, INFO, { sw: 3 });
    line(ax, SIM.p5.slice(0, ci + 1), 1, ACC, { sw: 2.4 });
    tx(ax.X(2), ax.Y(60) + 4, '5m', { 'font-size': 14, 'font-weight': 800, fill: ACC }); tx(ax.X(2), ax.Y(52) + 4, '1h', { 'font-size': 14, 'font-weight': 800, fill: INFO });
    const b5 = SIM.b(ci, 5), b60 = SIM.b(ci, 60), fast = b5 > 14.4 && b60 > 14.4;
    if (k === 0) { const s = fade(u, 2.2); mono(ax.X(14) + 10, ax.Y(58), '5m 60.2', { 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: s });
      mono(ax.X(14) + 10, ax.Y(5.5) - 10, '1h 5.5', { 'font-size': 14.5, 'font-weight': 800, fill: INFO, opacity: s }); }
    if (k === 5) {
      judge(690, 50, [['30m > 6', 22.0, 6], ['6h > 6', 3.1, 6]], null, 'SLOW · ticket (42분 시점)');
      tx(808, 270, '6h 창은 63분에 6을 넘는다', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.0) });
      tx(808, 300, '워크북 표는 이 조합도 page', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.6) });
      return; }
    let state = fast ? 'pending' : null;
    if (k === 4) state = cur >= 41.95 ? 'FIRING' : 'pending';
    if (k === 6) state = ci >= 42 && ci <= 92 ? 'FIRING' : ci > 92 ? '꺼짐' : 'pending';
    if (k === 6 && ci > 92) state = null;
    judge(690, 50, [['5m > 14.4', b5, 14.4], ['1h > 14.4', b60, 14.4]], state, 'FAST · page');
    if (k === 4) { const g = clamp((cur - 40) / 2); el('rect', { x: 704, y: 248, width: 208, height: 14, rx: 7, fill: SOFT });
      el('rect', { x: 704, y: 248, width: 208 * g, height: 14, rx: 7, fill: g >= 1 ? BAD : WARN }); mono(808, 290, 'for: 2m  ' + Math.round(g * 120) + 's', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700 }); }
    if (k === 0) tx(808, 270, 'spike는 걸러진다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 800, fill: GOOD, opacity: fade(u, 2.3) });
    if (k === 6) { const op = fade(u, 2.3);
      tx(808, 270, '1h만: 132분까지', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INFO, opacity: op });
      tx(808, 296, 'AND: 92분에 꺼짐', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: op });
      sub(ax.X(90), ax.Y(0) - 8, '90분 복구', fade(u, 0.4), { 'font-weight': 700, fill: GOOD }); }
    sub(360, 410, '시뮬레이션 · 평시 0.05%, 10분에 3분 spike 10%, 30~89분 5%', 1, {}); }

  // ---------- 장면 4: 라우팅 ----------
  const AL = { x: 150 }, RT = { x: 470 }, RC = { x: 800 };
  function alertCard(y, name, sev, col, s) { const g = card(AL.x, y, 250, 74, { rx: 10, stroke: col, sw: 2.4, s });
    mono(-112, -12, name, { 'font-size': 14.5, 'font-weight': 800, fill: col }, g); if (sev) mono(-112, 18, 'severity=' + sev, { 'font-size': 14.5, 'font-weight': 700 }, g); return g; }
  function pager(cx, cy, ring, on) { card(cx, cy, 70, 46, { rx: 8, stroke: on ? BAD : INK, sw: 2.4 }); el('rect', { x: cx - 24, y: cy - 14, width: 48, height: 16, rx: 3, fill: on ? BAD : SOFT });
    if (ring > 0) [0, 1].forEach((i) => el('path', { d: `M${cx + 42 + i * 9},${cy - 14} q8,14 0,28`, fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: ring })); }
  function slack(cx, cy, on) { card(cx, cy, 150, 46, { rx: 8, stroke: on ? WARN : INK, sw: 2.4, text: '#incident-prod', fs: 14.5, mono: true, color: on ? WARN : INK }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 6) { matrix(u); return; }
    const fastY = 120, slowY = 290;
    alertCard(fastY, 'ErrorBudgetBurnFast', k >= 1 ? 'page' : null, BAD, k === 0 ? pop(u, 0.2) : 1);
    if (k === 0) { mono(AL.x, fastY + 64, '5m & 1h > 14.4', { 'text-anchor': 'middle', 'font-size': 14.5, opacity: fade(u, 0.6) });
      clock(AL.x + 166, fastY, 20, E(u, 0.8, 2.4), WARN, 'for 2m'); }
    if (k === 1) { fly(AL.x + 200, 30, AL.x - 30, fastY + 18, seg(u, 0.2, 1.0), 'severity=page', { mono: true, fill: BAD }); fly(AL.x + 200, 30, AL.x + 60, fastY - 40, seg(u, 1.0, 1.8), 'slo=api-availability', { mono: true, fill: INK });
      if (u > 1.8) mono(AL.x, fastY - 46, 'slo=api-availability', { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT }); }
    if (k >= 2) alertCard(slowY, 'ErrorBudgetBurnSlow', 'ticket', WARN, k === 2 ? pop(u, 0.2) : 1);
    if (k === 2) { mono(AL.x, slowY + 64, '30m & 6h > 6 · for 15m', { 'text-anchor': 'middle', 'font-size': 14.5, opacity: fade(u, 0.8) });
      tx(560, 210, '같은 SLO, 속도가 느리면 업무 시간에', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) }); return; }
    if (k < 3) return;
    // 라우팅 트리
    card(RT.x, 205, 150, 52, { rx: 10, stroke: INK, sw: 2.2, text: 'route\nreceiver: 기본', fs: 14 });
    const m1 = [RT.x + 75, 205], r1 = [RC.x - 80, 120], r2 = [RC.x - 80, 290];
    el('path', { d: `M${m1[0]},${m1[1]} C${m1[0] + 60},${m1[1]} ${r1[0] - 60},${r1[1]} ${r1[0]},${r1[1]}`, fill: 'none', stroke: BAD, 'stroke-width': 2.2 });
    el('path', { d: `M${m1[0]},${m1[1]} C${m1[0] + 60},${m1[1]} ${r2[0] - 60},${r2[1]} ${r2[0]},${r2[1]}`, fill: 'none', stroke: k >= 4 ? WARN : GRID, 'stroke-width': 2.2 });
    mono(620, 140, 'severity="page"', { 'font-size': 13.5, fill: BAD, 'text-anchor': 'middle' }); mono(620, 280, 'severity="ticket"', { 'font-size': 13.5, fill: k >= 4 ? WARN : MUT, 'text-anchor': 'middle' });
    pager(RC.x, 120, k === 3 ? fade(u, 1.8) * (0.6 + 0.4 * Math.sin(t * 9)) : 0, k >= 3); tx(RC.x + 4, 168, 'pagerduty-oncall', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, class: 'mono' });
    slack(RC.x, 290, k >= 4); tx(RC.x, 338, 'slack-and-jira', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, class: 'mono' });
    const pathF = [[AL.x + 125, fastY], [RT.x - 75, 205], m1, [620, 160], r1];
    if (k === 3) { dot(pathF, seg(u, 0.3, 1.8), BAD, 7); tx(RC.x, 60, '전화 · SMS', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.9) }); }
    if (k === 4) { dot([[AL.x + 125, slowY], [RT.x - 75, 205], m1, [620, 260], r2], seg(u, 0.2, 1.6), WARN, 7);
      el('path', { d: `M${RC.x},158 V246`, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: fade(u, 1.7) }); cross(RC.x + 18, 206, 9, pop(u, 1.9));
      tx(RC.x - 10, 211, 'page는 첫 일치에서 멈춤', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 2.0) }); }
    if (k === 5) { [['pagerduty_configs', 'service_key', 120, BAD], ['slack_configs', 'channel', 290, WARN]].forEach(([a, b2, y, col], i) => {
        const s = pop(u, 0.3 + i * 0.5); card(RC.x, y + 90, 190, 52, { rx: 8, text: a + '\n' + b2, fs: 13.5, mono: true, stroke: col, sw: 1.8, s }); });
      tx(AL.x, 400, 'Jira는 jira_configs나 webhook을 따로 붙인다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); } }
  function matrix(u) {
    const cols = [300, 430, 580, 740], heads = ['배수', '등급', '채널', '기한', '행동'];
    const rows = [['> 14.4x', 'page', 'PagerDuty', '5분 이내', 'rollback · incident', BAD], ['> 6x', 'ticket', 'Slack+Jira', '1시간', '원인 조사 · 패치', WARN], ['<= 1x', '없음', '-', '-', '정상', GOOD]];
    tx(480, 56, '배수마다 채널 · 기한 · 행동이 정해져 있다', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800 });
    [70, ...cols, 920].slice(0, 5).forEach((x, i) => tx(x + 10, 110, heads[i], { 'font-size': 14.5, 'font-weight': 700, fill: MUT }));
    el('line', { x1: 70, y1: 124, x2: 920, y2: 124, stroke: GRID, 'stroke-width': 1.5 });
    rows.forEach((r, i) => { const y = 170 + i * 64, op = fade(u, 0.3 + i * 0.4);
      const g = E(u, 0.3 + i * 0.4, 0.9 + i * 0.4); el('rect', { x: 70, y: y - 26, width: 850 * g, height: 44, rx: 8, fill: r[5], opacity: 0.12 });
      [70, ...cols].forEach((x, j) => (j < 1 ? mono : tx)(x + 10, y + 2, r[j], { 'font-size': 16, 'font-weight': j < 2 ? 800 : 600, fill: j < 2 ? r[5] : INK, opacity: op })); }); }

  const quiz = [
    { q: 'SLO 99.9%, 30일 창에서 이번 달 12.1분을 썼다. 정책상 지금은 어느 구간인가?',
      o: ['safe 구간이라 배포를 마음껏 해도 된다', 'caution 구간이라 위험한 변경을 자제한다', 'freeze 구간이라 배포를 멈춘다'], a: 1,
      why: '12.1분은 43.2분의 28%다. 25% 경계를 넘었으니 caution이고, 50%를 넘어야 freeze다.' },
    { q: 'burn rate 14.4로 계속 타면 30일치 예산은 얼마 만에 바닥나는가?',
      o: ['약 2시간', '약 5일', '약 2일(50시간)'], a: 2,
      why: '30일을 14.4로 나누면 약 50시간이다. 1시간마다 예산의 2%를 쓰는 속도다.' },
    { q: '5분 창 burn이 60까지 튀었지만 1시간 창은 5.5에 머문 3분짜리 spike에서 FAST 알람은 어떻게 되는가?',
      o: ['울리지 않는다. 두 창이 모두 14.4를 넘어야 한다', '바로 울린다. 5분 창이 14.4를 넘었다', '2분 뒤에 울린다. for: 2m이 지나면 된다'], a: 0,
      why: '조건이 5m AND 1h라서 1시간 창이 14.4 아래면 참이 되지 않는다. 시뮬레이션에서 spike는 이렇게 걸러졌다.' },
    { q: 'severity=page 알람을 PagerDuty와 Slack 양쪽으로 보내려면 route에 무엇이 필요한가?',
      o: ['알람에 severity 라벨을 두 개 붙인다', '두 receiver 이름을 같게 한다', 'page 줄에 continue: true를 둔다'], a: 2,
      why: 'Alertmanager는 처음 일치한 하위 route에서 멈춘다. continue: true를 두어야 다음 형제 route도 이어서 본다.' },
  ];

  const summary = [
    'SLO 99.9%를 30일로 잡으면 허용되는 장애는 43.2분이고, 쓴 비율에 따라 배포 권한이 줄어든다.',
    'burn rate는 실패율을 허용 실패율 0.001로 나눈 배수다. 14.4배면 약 50시간에 예산이 바닥난다.',
    '1시간 창은 예산을 많이 썼는지, 5분 창은 지금도 타는지 본다. 둘 다 14.4를 넘어야 울린다.',
    'severity 라벨로 page는 PagerDuty, ticket은 Slack으로 가른다. 알람은 처음 일치한 route에서 멈춘다.',
  ];
  const review = [
    { q: '배포 직후 5xx가 3분 동안 10%로 튀고 바로 돌아왔는데 FAST 알람이 울리지 않았다. 먼저 떠올릴 이유는?',
      o: ['1시간 창 burn이 14.4 아래에 머물렀다', 'recording rule이 30초마다 돌아서 놓쳤다', 'severity 라벨이 빠졌다'], a: 0,
      why: '시뮬레이션에서 5분 창은 60.2까지 올랐지만 1시간 창은 5.5에 그쳤다. AND 조건이라 울리지 않는 것이 의도된 동작이다.' },
    { q: '롤백한 뒤에도 FAST 알람이 40분 넘게 계속 울렸다. 규칙에서 먼저 의심할 것은?',
      o: ['임계값 14.4가 너무 낮다', 'for: 2m이 너무 짧다', '5분 창 조건이 빠지고 1시간 창만 남았다'], a: 2,
      why: '1시간 창은 복구 뒤에도 43분 동안 14.4 위에 머문다. 5분 창을 AND로 걸면 3분 만에 꺼진다.' },
    { q: '이번 달 예산을 56% 쓴 상태에서 6x ticket 알람이 떴다. 정책에 맞는 대응은?',
      o: ['ticket이니 다음 sprint로 미룬다', '신규 배포를 멈추고 안정화 작업으로 돌린다', 'SLO를 99%로 바로 낮춘다'], a: 1,
      why: '50%를 넘었으니 freeze 구간이다. 6x는 남은 44%를 약 2.2일 만에 태우는 속도라 업무 시간 안에 원인을 잡아야 한다.' },
  ];

  R.page({ title: 'Error Budget · Burn Rate', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
