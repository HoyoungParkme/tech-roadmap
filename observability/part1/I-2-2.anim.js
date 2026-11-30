/* I-2-2 SLO / SLI / Error Budget — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, clock, cells } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;
  const TOTAL = 43.2;

  // 99.0 ~ 100% 수직선: SLO 선(왼쪽은 미달)과 SLI 표시
  // nines 눈금: 실패 비율(100 - p)의 로그. 9 하나가 늘 때마다 같은 칸만큼 오른쪽
  const NX = (p) => 140 + (0.4 - Math.log10(Math.max(0.006, 100 - p))) / 2.7 * 680;
  function numline(o) { o = o || {}; const y = 84;
    if (o.slo != null) { el('rect', { x: 140, y: y - 12, width: NX(o.slo) - 140, height: 24, fill: C.BADBG, opacity: 0.8 }); el('rect', { x: NX(o.slo), y: y - 12, width: 820 - NX(o.slo), height: 24, fill: C.GOODBG, opacity: 0.8 }); }
    el('line', { x1: 140, y1: y, x2: 820, y2: y, stroke: MUT, 'stroke-width': 2 });
    [98, 99, 99.5, 99.9, 99.99].forEach((v) => { el('line', { x1: NX(v), y1: y + 12, x2: NX(v), y2: y + 18, stroke: MUT }); mono(NX(v), y + 34, v + '%', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    if (o.slo != null) { const x = NX(o.slo); el('line', { x1: x, y1: y - 30, x2: x, y2: y + 14, stroke: BAD, 'stroke-width': 3 });
      mono(x, y - 38, 'SLO ' + (+o.slo.toFixed(2)) + '%', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': x > 760 ? 'end' : 'middle' }); }
    (o.marks || []).forEach(([p, name, col, below]) => { const x = NX(p); el('path', { d: `M${x},${y - 2} l-9,-16 h18 z`, fill: col });
      mono(x, below ? y + 58 : y - 24, name, { 'font-size': 14, 'font-weight': 800, fill: col, 'text-anchor': x > 760 ? 'end' : x < 200 ? 'start' : 'middle' }); }); }
  const pct = (v) => (+v.toFixed(3)) + '%';

  // ───────── 1. SLI ─────────
  function ticks(x, y, n, bad, col, u, label) { for (let i = 0; i < n; i++) { const s = clamp(u * n * 1.2 - i); if (s <= 0) continue;
      el('rect', { x: x + i * 11, y: y - 14 * s, width: 7, height: 14 * s, rx: 2, fill: bad.includes(i) ? BAD : col }); }
    if (label) tx(x - 12, y - 2, label, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end' }); }
  function s1(t, c) { const { k, u } = c, b = c.beat, p = c.prev || {};
    const sli = k === 0 ? null : tween(k === 1 ? null : p.sliPct, b.sliPct, u);
    const marks = []; if (k === 1 || k === 3) marks.push([sli, 'SLI ' + pct(sli), ACC, true]);
    if (k === 2) { marks.push([99.95, '가용성 99.95%', ACC, true]); marks.push([sli, '지연 ' + pct(sli), INFO, false]); }
    numline({ marks }); if (k === 0) sub(480, 40, '아직 산출된 값이 없다', fade(u, 1.2), { 'font-size': 14.5 });
    if (k === 0) { card(250, 250, 340, 130, { rx: 12, stroke: INK, s: pop(u, 0.2) });
      mono(100, 214, 'groups: sli_availability', { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 0.4) });
      mono(100, 246, 'interval: 30s', { 'font-size': 15, fill: ACC, 'font-weight': 700, opacity: fade(u, 0.6) });
      mono(100, 278, 'record: sli:…:success_ratio_5m', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.8) });
      clock(620, 250, 40, (t * 0.8) % 1, ACC, '30초마다 다시 계산'); return; }
    if (k <= 2) { const x0 = 300;
      el('rect', { x: x0 - 8, y: 172, width: 44 * 11 + 8, height: 34, rx: 6, fill: 'none', stroke: ACC, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      mono(x0 + 44 * 11 + 8, 194, '[5m]', { 'font-size': 14, fill: ACC, 'font-weight': 800 });
      ticks(x0, 200, 44, [17], GOOD, k === 1 ? seg(u, 0.1, 1.2) : 1, '응답 상태');
      if (k === 1) { tx(x0, 250, '2xx·3xx 응답 수 / 전체 응답 수', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
        mono(x0, 290, 'sum(rate(…{status=~"2..|3.."}[5m])) / sum(rate(…[5m]))', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.3) });
        mono(x0, 340, '= 99.95%', { 'font-size': 26, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.8) }); }
      if (k === 2) { ticks(x0, 270, 44, [9, 31], INFO, seg(u, 0.1, 1.2), '300ms 안?');
        el('rect', { x: x0 - 8, y: 242, width: 44 * 11 + 8, height: 34, rx: 6, fill: 'none', stroke: INFO, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
        mono(x0, 320, '_bucket{le="0.3"} / _count', { 'font-size': 15, fill: INFO, 'font-weight': 700, opacity: fade(u, 1.0) });
        mono(x0, 362, '= 99.72%', { 'font-size': 26, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.6) });
        tx(620, 362, '같은 서비스, 다른 SLI', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 2.0) }); }
      tx(40, 400, '막대 하나 = 요청 한 묶음 (빨강 = 기준 미달, 그림용)', { 'font-size': 13.5, fill: MUT });
      return; }
    [['가용성', 1], ['지연', 1], ['오류율', 1], ['처리량', 1], ['CPU', 0], ['메모리', 0]].forEach(([n, ok], i) => { const x = 110 + (i % 3) * 300 + (i < 3 ? 0 : 0), y = i < 3 ? 210 : 310, s = pop(u, 0.2 + i * 0.25);
      const xx = i < 4 ? 120 + i * 180 : 300 + (i - 4) * 360, yy = i < 4 ? 210 : 320;
      card(xx, yy, 150, 54, { rx: 12, text: n, fs: 16, stroke: ok ? GOOD : BAD, color: ok ? INK : MUT, s });
      if (ok) check(xx - 52, yy, 9, s); else cross(xx + 56, yy, 10, pop(u, 1.8)); });
    tx(480, 260, '사용자가 체감하는 지표만 SLI다', { 'font-size': 15, 'font-weight': 700, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
    tx(480, 372, '인프라 지표는 원인 쪽이다', { 'font-size': 14.5, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); }

  // ───────── 2. SLO ─────────
  const NINES = [[99, 432, '7시간 12분'], [99.9, 43.2, '43분 12초'], [99.95, 21.6, '21분 36초'], [99.99, 4.32, '4분 19초'], [99.999, 0.432, '25.9초']];
  const LG = (m) => (Math.log10(m) - Math.log10(0.2)) / (Math.log10(500) - Math.log10(0.2)) * 430;
  function s2(t, c) { const { k, u } = c, b = c.beat, p = c.prev || {};
    const slo = tween(p.sloPct, b.sloPct, u), sli = tween(p.sliPct, b.sliPct, u), below = sli < slo;
    numline({ slo, marks: [[sli, 'SLI ' + pct(sli), below ? BAD : ACC, true]] });
    if (k <= 1) { tx(40, 178, '월 30일 기준 허용 down time (막대는 로그 눈금)', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      NINES.forEach(([s, m, lab], i) => { const y = 206 + i * 42, hot = s === b.sloPct, f = k === 0 ? E(u, 0.2 + i * 0.2, 0.8 + i * 0.2) : 1;
        mono(150, y + 15, 'SLO ' + s + '%', { 'font-size': 15, 'font-weight': hot ? 800 : 600, fill: hot ? BAD : INK, 'text-anchor': 'end' });
        el('rect', { x: 170, y, width: Math.max(3, LG(m) * f), height: 22, rx: 4, fill: hot ? BAD : OFF, opacity: hot ? 0.85 : 1 });
        tx(180 + LG(m) * f, y + 16, lab, { 'font-size': 14, 'font-weight': hot ? 800 : 400, fill: hot ? BAD : INK }); });
      if (k === 1) pill(780, 300, 'SLI 99.95% < SLO 99.99%', BAD, pop(u, 1.6), { fs: 14 });
      if (k === 0) pill(780, 300, '9 하나마다 1/10', INK, pop(u, 1.8), { fs: 14 }); return; }
    if (k === 2) { const L = ['slos:', '  - service: checkout-api', '    target: 0.999      # three nines', '    window: 30d', '    sli_ref: sli:…:success_ratio_5m'];
      el('rect', { x: 180, y: 180, width: 600, height: 190, rx: 12, fill: PANEL, stroke: INK, 'stroke-width': 2 });
      L.forEach((s, i) => { const v = seg(u, 0.2 + i * 0.3, 0.5 + i * 0.3); if (v > 0) mono(204, 214 + i * 34, s.slice(0, Math.ceil(s.length * v)), { 'font-size': 15, fill: i === 2 ? BAD : i === 4 ? ACC : INK, 'font-weight': i === 2 ? 800 : 500 }); });
      return; }
    if (k === 3) { [[99.85, '불만 시작 99.85%', WARN], [99.99, '비용 한계 · multi-region', MUT]].forEach(([v, n, col], i) => { const x = NX(v), s = fade(u, 0.3 + i * 0.6);
        el('line', { x1: x, y1: 150, x2: x, y2: 230, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: s });
        tx(x, 252, n, { 'font-size': 14.5, 'font-weight': 700, fill: col, 'text-anchor': i ? 'end' : 'middle', opacity: s }); });
      el('rect', { x: NX(99.85), y: 180, width: NX(99.99) - NX(99.85), height: 26, rx: 6, fill: ACCBG, opacity: fade(u, 1.4) });
      tx((NX(99.85) + NX(99.99)) / 2, 198, 'SLO를 둘 자리', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      ['결제 직전 단계라 중요하지만', '4 nines는 비용 과대', '사용자 불만은 99.85%부터 (지난 분기)'].forEach((s, i) => tx(140, 300 + i * 30, '· ' + s, { 'font-size': 14.5, opacity: fade(u, 1.8 + i * 0.2) }));
      return; }
    const N = [['baseline 측정\n(지난 4주)', 480, 196], ['불만 지점 찾기', 700, 292], ['그 사이로 SLO', 480, 388], ['분기마다 재검토', 260, 292]];
    N.forEach(([s, x, y], i) => card(x, y, i === 0 ? 170 : 160, i === 0 ? 54 : 44, { rx: 12, text: s, fs: 14.5, stroke: i === 3 ? ACC : INK, s: pop(u, 0.2 + i * 0.3) }));
    dot([[565, 208], [700, 270], [560, 388], [400, 388], [260, 270], [395, 208]], (t * 0.3) % 1, ACC, 7);
    tx(480, 298, '고정값이 아니다', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }

  // ───────── 3. Error Budget ─────────
  function budgetBar(x, y, w, used, o) { o = o || {}; const rem = Math.max(0, TOTAL - used), rp = rem / TOTAL, col = rp >= 0.5 ? GOOD : rp >= 0.25 ? WARN : BAD;
    el('rect', { x, y, width: w, height: 40, rx: 8, fill: SOFT, stroke: GRID });
    el('rect', { x: x + w * used / TOTAL, y, width: w * rp, height: 40, rx: 8, fill: col, opacity: 0.85 });
    if (used > 0.5) el('rect', { x, y, width: w * Math.min(1, used / TOTAL), height: 40, rx: 8, fill: OFF });
    if (used / TOTAL > 0.18) mono(x + w * used / TOTAL / 2, y + 26, '사용 ' + used.toFixed(1) + '분', { 'font-size': 14.5, 'font-weight': 800, 'text-anchor': 'middle' });
    if (rp > 0.2) mono(x + w * (used / TOTAL + rp / 2), y + 26, '잔액 ' + rem.toFixed(1) + '분 (' + Math.round(rp * 100) + '%)', { 'font-size': 14.5, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle' });
    else mono(x + w + 10, y + 26, '잔액 ' + rem.toFixed(1) + '분', { 'font-size': 14.5, 'font-weight': 800, fill: col });
    mono(x, y + 62, '0분', { 'font-size': 13.5, fill: MUT }); mono(x + w, y + 62, '43.2분', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }); return col; }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { pill(250, 70, 'SLO_TARGET = 0.999', ACC, pop(u, 0.2), { mono: true, fs: 16 }); pill(650, 70, 'WINDOW_DAYS = 30', ACC, pop(u, 0.5), { mono: true, fs: 16 });
      for (let i = 0; i < 30; i++) { const s = clamp((u - 0.9) * 20 - i); el('rect', { x: 150 + (i % 10) * 66, y: 140 + Math.floor(i / 10) * 66, width: 56, height: 56, rx: 8, fill: s > 0 ? ACCBG : 'none', stroke: s > 0 ? ACC : GRID, 'stroke-width': 1.5 });
        if (s > 0) mono(150 + (i % 10) * 66 + 28, 140 + Math.floor(i / 10) * 66 + 34, String(i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700 }); }
      tx(480, 360, '30일 = 예산을 재는 창', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 1) { numline({ slo: 99.9, marks: [[tween(99.95, 99.972, u), 'SLI(30d) ' + pct(tween(99.95, 99.972, u)), ACC, true]] });
      el('rect', { x: 140, y: 200, width: 680, height: 52, rx: 10, fill: INK, opacity: fade(u, 0.2) });
      mono(160, 232, 'sum(rate(…{status=~"2..|3.."}[30d])) / sum(rate(…[30d]))', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.3) });
      fly(480, 252, 480, 310, seg(u, 1.0, 1.6), 'actual_sli = 0.99972', { mono: true, stay: true });
      sub(480, 370, '5분 SLI가 아니라 30일 누적으로 잰다', fade(u, 2.0), { 'font-size': 14.5 }); return; }
    if (k === 2) { const W = 600, X = 230;
      [['총 예산', '1 - SLO = 0.001', 1, INK, 120], ['사용', '1 - SLI = 0.00028', 0.28, BAD, 220]].forEach(([n, f, v, col, y], i) => { const g = E(u, 0.3 + i * 0.6, 1.1 + i * 0.6);
        tx(X - 16, y + 18, n, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end' }); el('rect', { x: X, y, width: W, height: 28, rx: 5, fill: SOFT });
        el('rect', { x: X, y, width: W * v * g, height: 28, rx: 5, fill: col, opacity: 0.8 }); mono(X, y - 10, f, { 'font-size': 14.5, fill: col, 'font-weight': 700, opacity: g }); });
      el('line', { x1: X + W * 0.28, y1: 112, x2: X + W * 0.28, y2: 256, stroke: BAD, 'stroke-dasharray': '4 4', opacity: fade(u, 1.6) });
      mono(480, 330, 'used_pct = 0.00028 / 0.001 = 0.28', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.8) }); return; }
    if (k === 3) { const s1 = seg(u, 0.2, 0.8), s2 = seg(u, 0.8, 1.4);
      mono(480, 70, '30 × 24 × 60 = 43,200분', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', opacity: s1 });
      mono(480, 112, '× 0.001 = 43.2분', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: s2 });
      budgetBar(140, 180, 680, 12.096 * E(u, 1.4, 2.4));
      mono(480, 300, '0.28 × 43.2 = 12.096분', { 'font-size': 16, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.2) }); return; }
    // k4: 잔액과 정책
    budgetBar(140, 60, 680, 12.096);
    const ZX = (r) => 140 + 680 * (1 - r); // 잔액 비율 r 의 위치 (오른쪽 끝이 0%)
    [[1, 0.5, GOOD, '50% 이상 · 새 배포 OK'], [0.5, 0.25, WARN, '25~50% · 위험한 변경 금지'], [0.25, 0, BAD, '25% 미만 · 배포 freeze']].forEach(([a, b2, col, s], i) => { const o = fade(u, 0.3 + i * 0.35);
      el('rect', { x: ZX(a), y: 190, width: ZX(b2) - ZX(a), height: 18, fill: col, opacity: 0.7 * o });
      tx((ZX(a) + ZX(b2)) / 2, 254 + (i === 2 ? 26 : 0), s, { 'font-size': 14, 'font-weight': 700, fill: col, 'text-anchor': i === 2 ? 'end' : 'middle', opacity: o }); });
    tx(140, 180, '잔액 100%', { 'font-size': 13.5, fill: MUT }); tx(820, 180, '0%', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
    const mx = ZX(0.72); el('path', { d: `M${mx},214 l-10,18 h20 z`, fill: INK, opacity: fade(u, 1.4) });
    pill(mx, 312, '잔액 72% · 새 기능 배포 OK', GOOD, pop(u, 1.6));
    tx(480, 380, '예산을 다 쓰면 postmortem과 SLO 재협상', { 'font-size': 14.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); }

  // ───────── 4. Burn Rate ─────────
  const ANG = (x) => Math.PI + Math.PI * clamp(x / 20);
  function meter(cx, cy, r, br) { const P = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    [[0, 6, GOOD], [6, 14.4, WARN], [14.4, 20, BAD]].forEach(([a, b, col]) => el('path', { d: `M${P(ANG(a), r)} A${r},${r} 0 0 1 ${P(ANG(b), r)}`, fill: 'none', stroke: col, 'stroke-width': 14, opacity: 0.35 }));
    [1, 6, 14.4].forEach((v) => { const [x1, y1] = P(ANG(v), r - 9), [x2, y2] = P(ANG(v), r + 9); el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 2 });
      const [lx, ly] = P(ANG(v), r + 24); mono(lx, ly + 5, v + 'x', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700 }); });
    const [nx, ny] = P(ANG(br), r - 18); el('line', { x1: cx, y1: cy, x2: nx, y2: ny, stroke: br >= 14.4 ? BAD : br >= 6 ? WARN : INK, 'stroke-width': 4, 'stroke-linecap': 'round' });
    el('circle', { cx, cy, r: 7, fill: INK });
    mono(cx, cy + 34, br.toFixed(1) + 'x', { 'font-size': 26, 'font-weight': 800, 'text-anchor': 'middle', fill: br >= 14.4 ? BAD : br >= 6 ? WARN : INK }); }
  function s4(t, c) { const { k, u } = c, b = c.beat, p = c.prev || {};
    const br = tween(p.burnRate, b.burnRate, u), used = tween(p.budgetUsedMin, b.budgetUsedMin, u), slow = k === 5 || k === 6;
    tx(40, 34, 'Burn Rate', { 'font-size': 15, 'font-weight': 800 }); meter(190, 190, 120, br);
    if (k === 0) tx(190, 260, '1x = 한 달에 딱 맞게 쓴다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
    // 창 두 개
    if (k >= 1 && k <= 6) { const th = slow ? 6 : 14.4, W = ['5m', '1h'], X0 = 470, BW = 380, BX = (v) => X0 + BW * clamp(v / 20);
      tx(400, 34, slow ? 'ErrorBudgetBurnSlow · 30m and 6h > 6x' : 'ErrorBudgetBurnFast · 5m and 1h > 14.4x', { 'font-size': 14.5, 'font-weight': 800, fill: slow ? WARN : BAD });
      (slow ? ['30m', '6h'] : W).forEach((w, i) => { const y = 64 + i * 46, f = k === 1 || k === 5 ? E(u, 0.3 + i * 0.3, 1.1 + i * 0.3) : 1;
        mono(X0 - 12, y + 16, w, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end' });
        el('rect', { x: X0, y, width: BW, height: 24, rx: 5, fill: SOFT }); el('rect', { x: X0, y, width: (BX(br) - X0) * f, height: 24, rx: 5, fill: br > th ? BAD : br >= 6 ? WARN : GOOD, opacity: 0.85 });
        mono(BX(br) * f + X0 * (1 - f) + 8, y + 17, br.toFixed(1) + 'x', { 'font-size': 14, 'font-weight': 800, fill: INK, opacity: f }); });
      el('line', { x1: BX(th), y1: 52, x2: BX(th), y2: 148, stroke: slow ? WARN : BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      const cond = br > th; mono(X0, 176, `1 - SLI = ${(100 - b.sliPct).toFixed(1)}%  vs  ${(th * 0.1).toFixed(2)}%`, { 'font-size': 14, fill: MUT });
      pill(X0 + 330, 176, cond ? 'and → 참' : 'and → 거짓', cond ? BAD : GOOD, k === 2 ? pop(u, 1.4) : 1, { fs: 13.5 });
      if (k === 2 || k === 6) { clock(424, 238, 20, E(u, 0.6, 2.6), slow ? WARN : BAD); mono(456, 244, slow ? 'for: 15m' : 'for: 2m', { 'font-size': 14.5, 'font-weight': 800 }); } }
    if (k === 7) { tx(400, 34, '임계 세 줄', { 'font-size': 15, 'font-weight': 800 });
      [['14.4x', '1시간에 예산 2%', 'page', BAD], ['6x', '6시간에 예산 5%', 'ticket', WARN], ['1x', '월 예산 = 월 사용', '정상', GOOD]].forEach(([a, d, s, col], i) => { const y = 72 + i * 44, o = fade(u, 0.2 + i * 0.3);
        mono(420, y, a, { 'font-size': 17, 'font-weight': 800, fill: col, opacity: o }); tx(500, y, d, { 'font-size': 14.5, opacity: o }); pill(820, y - 5, s, col, o > 0 ? 1 : 0, { fs: 13.5, op: o }); });
      tx(400, 206, '지금 18x · page 구간', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.4) }); }
    // 예산 막대
    tx(40, 300, '30일 Error Budget', { 'font-size': 14.5, 'font-weight': 800 });
    budgetBar(40, 314, 640, used);
    if (b.alarm) { const s = k === 3 ? pop(u, 0.3) : 1; card(822, 240, 220, 62, { rx: 12, fill: C.BADBG, stroke: BAD, sw: 2.5, s, text: 'ErrorBudgetBurnFast\nseverity: page', fs: 14, color: BAD, mono: true }); }
    if (k === 6) card(822, 240, 220, 62, { rx: 12, fill: C.WARNBG, stroke: WARN, sw: 2.5, s: pop(u, 2.0), text: 'ErrorBudgetBurnSlow\nseverity: ticket', fs: 14, color: WARN, mono: true });
    if (k === 4) { tx(400, 238, '"잔액 7.2분, 18x로는 약 6.7시간"', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.6) }); }
    if (k === 6) tx(400, 282, '6x면 30일 / 6 = 5일에 월 예산 소진', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 1.0) }); }

  const quiz = [
    { q: 'SLI로 쓰기에 알맞지 않은 지표는 무엇인가?',
      o: ['5분 동안 2xx·3xx 응답의 비율', '300ms 안에 끝난 요청의 비율', '서버 CPU 사용률'], a: 2,
      why: 'SLI는 사용자가 실제로 겪는 결과를 잰다. 가용성 99.95%, 지연 99.72%가 그 예이고 CPU·메모리는 원인 쪽 지표다.' },
    { q: 'SLI가 99.95%인 서비스의 SLO를 99.99%로 올리면 어떻게 되는가?',
      o: ['곧바로 목표 미달이 되고 월 허용 down이 4분 19초로 준다', '허용 down이 43분 12초로 늘어난다', '아무 변화가 없다'], a: 0,
      why: '9 하나를 늘리면 허용 down이 1/10이 된다. 같은 SLI 99.95%가 99.99% 선 아래라 미달이다.' },
    { q: '30일 실측 SLI가 99.972%이고 SLO가 99.9%다. 이번 달 쓴 Error Budget은 얼마인가?',
      o: ['0분이다. SLI가 SLO보다 높으니까', '약 12.1분, 예산 43.2분의 28%', '43.2분 전부'], a: 1,
      why: '사용분은 실제 실패 비율 1 - 0.99972 = 0.00028이다. 0.001로 나누면 0.28이고 43.2분의 28%는 12.096분이다.' },
    { q: 'FAST burn 알람이 5분 창과 1시간 창을 and로 묶는 이유는 무엇인가?',
      o: ['계산을 빠르게 하려고', '예산을 두 배로 늘리려고', '짧은 스파이크 하나로 사람을 깨우는 오탐을 막으려고'], a: 2,
      why: '5분 창만 보면 잠깐 튄 오류에도 울린다. 1시간 창도 14.4x를 넘을 때만 참이 되고, for 2m을 지나야 page가 나간다.' },
  ];

  const summary = [
    'SLI는 사용자가 겪은 결과를 잰 값이다. 2xx·3xx 비율 99.95%처럼 쓰고 CPU는 넣지 않는다.',
    'SLO는 SLI의 목표선이다. 99.9%면 30일에 43.2분까지 down을 허용한다.',
    'Error Budget 사용분은 1 - SLI로 잰다. SLI 99.972%면 43.2분 중 약 12.1분을 썼다.',
    '14.4x로 태우면 1시간에 예산 2%가 사라진다. 5분과 1시간 창이 함께 넘을 때만 사람을 깨운다.',
  ];
  const review = [
    { q: '이번 달 SLI가 SLO보다 높은데 Error Budget 잔액이 100%로 나온다. 계산 코드에서 먼저 의심할 줄은?',
      o: ['사용분을 SLO - SLI로 잡아 음수가 0이 된 줄', 'WINDOW_DAYS = 30', 'minutes_total 계산 줄'], a: 0,
      why: '사용분은 실제 실패 비율 1 - SLI다. SLO - SLI로 잡으면 목표를 넘긴 달에는 늘 0이 되어 쓴 예산이 사라진다.' },
    { q: '잔액이 72% 남은 상태에서 18x로 소진이 시작됐다. 지금 할 일로 맞는 것은?',
      o: ['잔액이 넉넉하니 배포를 이어 간다', 'page를 받고 바로 대응한다', '분기 재검토 때까지 기다린다'], a: 1,
      why: '18x면 월 예산이 40시간 만에 바닥난다. 잔액 퍼센트보다 소진 속도가 먼저 위험을 알려 준다.' },
    { q: '팀이 모든 burn 알람을 page로 보냈더니 아무도 알람을 보지 않게 됐다. 이 장의 설정대로 바꾸면?',
      o: ['알람을 모두 끈다', 'SLO를 100%로 올린다', '14.4x는 page, 6x는 ticket으로 나눈다'], a: 2,
      why: '빠른 소진만 밤에 사람을 깨우고 느린 소진은 ticket으로 처리한다. 6x는 30일을 5일로 줄이는 속도라 업무 시간에 다룰 수 있다.' },
  ];

  R.page({ title: 'SLI · SLO · Error Budget', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
