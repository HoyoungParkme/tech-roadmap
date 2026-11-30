/* I-2-1 SRE 4 Golden Signals — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    server, cross, check, clock, axes, line, cells, terminal } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;
  const LVC = { ok: GOOD, warn: WARN, crit: BAD };
  const SIG = [['latency', 'Latency', '속도계'], ['traffic', 'Traffic', '주행거리'], ['errors', 'Errors', '경고등'], ['saturation', 'Saturation', '연료·RPM']];

  // 위쪽 계기판 4개: 값은 앞 beat 에서 이어진다
  function arc(cx, cy, r, f, col, sw) { const a0 = Math.PI, a1 = Math.PI + Math.PI * clamp(f);
    const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    el('path', { d: `M${p(a0)} A${r},${r} 0 0 1 ${p(2 * Math.PI)}`, fill: 'none', stroke: SOFT, 'stroke-width': sw, 'stroke-linecap': 'round' });
    if (f > 0.005) el('path', { d: `M${p(a0)} A${r},${r} 0 0 1 ${p(a1)}`, fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round' }); }
  function dash(c) { const b = c.beat, p = c.prev || {};
    SIG.forEach(([key, name, note], i) => { const g = b.gauges[key], pg = (p.gauges || {})[key], cx = 124 + i * 237, on = b.focus === key, col = LVC[g.level];
      const v = tween(pg ? pg.value : null, g.value, c.u);
      card(cx, 66, 222, 104, { rx: 12, stroke: on ? col : GRID, sw: on ? 2.8 : 1.5 });
      tx(cx - 98, 36, name, { 'font-size': 15, 'font-weight': 800, fill: on ? INK : MUT }); tx(cx + 98, 36, note, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      arc(cx - 62, 104, 32, v / 100, col, 9);
      mono(cx - 22, 96, g.label, { 'font-size': 14.5, 'font-weight': 800, fill: col }); tx(cx - 22, 114, { ok: '정상', warn: '주의', crit: '위험' }[g.level], { 'font-size': 13.5, fill: MUT }); }); }

  // ───────── 1. Latency ─────────
  // 요청 100개를 빠른 순으로 세운 막대: 분위수 앵커(p50 80, p95 420, p99 1200)만 맞춘 그림용 배치
  const PPL = Array.from({ length: 100 }, (_, i) => { const r = i + 1;
    return r <= 50 ? 20 + 60 * r / 50 : r <= 95 ? 80 + 340 * (r - 50) / 45 : r <= 99 ? 420 + 780 * (r - 95) / 4 : 1300; });
  const RX = (r) => 150 + (r - 1) * 7.2, LY = (ms) => 370 - ms / 1300 * 160;
  function hline(ms, s, name, col, o) { o = o || {}; if (s <= 0) return;
    el('line', { x1: 146, y1: LY(ms), x2: lerp(146, 866, s), y2: LY(ms), stroke: col, 'stroke-width': 2, 'stroke-dasharray': o.dash, opacity: 0.9 });
    mono(872, LY(ms) + 5, name, { 'font-size': 14, 'font-weight': 800, fill: col, opacity: s }); }
  function vmark(r, ms, s, name, col, y, anchor) { if (s <= 0) return;
    el('line', { x1: RX(r) + 2.7, y1: LY(ms) - 4, x2: RX(r) + 2.7, y2: y + 6, stroke: col, 'stroke-width': 2, opacity: s });
    mono(RX(r) + 2.7, y, name, { 'font-size': 14.5, 'font-weight': 800, fill: col, 'text-anchor': anchor || 'middle', opacity: s }); }
  function s1(t, c) { const { k, u } = c; dash(c);
    const chain = [['rate(…_bucket[5m])', 220], ['sum by (le)', 455], ['histogram_quantile(0.99, …)', 715]];
    chain.forEach(([s, x], i) => { const sc = k === 0 ? pop(u, 0.2 + i * 0.4) : 1; pill(x, 158, s, k === 0 ? ACC : OFF, sc, { mono: true, fs: 13.5, color: k === 0 ? ACC : MUT });
      if (i < 2) grow([310, 516][i], 158, [394, 589][i], 158, k === 0 ? seg(u, 0.5 + i * 0.4, 0.8 + i * 0.4) : 1, MUT); });
    el('line', { x1: 146, y1: 370, x2: 866, y2: 370, stroke: MUT, 'stroke-width': 1.8 });
    [0, 500, 1000].forEach((v) => mono(138, LY(v) + 5, v + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' }));
    if (k >= 1) { PPL.forEach((ms, i) => { const s = k === 1 ? clamp((u - 0.2) * 1.4 - i / 100) : 1; if (s <= 0) return;
        el('rect', { x: RX(i + 1), y: LY(ms * s), width: 5.4, height: 370 - LY(ms * s), fill: ms > 500 ? BAD : ms > 80 ? WARN : GOOD, opacity: 0.85 }); });
      tx(150, 398, '요청 100개를 빠른 순으로 세운 막대 (분위수 위치만 실제 값)', { 'font-size': 13.5, fill: MUT }); }
    hline(500, 1, '임계 500ms', BAD, { dash: '6 4' });
    hline(150, k === 0 ? E(u, 1.2, 2.0) : 1, 'avg 150ms', INK);
    if (k === 0) sub(480, 300, '평균만 보면 조용하다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 2) { [0, 1, 2].forEach((i) => { const g = seg(u, 0.4, 1.4); cross(180 + i * 22, 388 - g * 40, 7, 1 - g * 0.7); });
      tx(260, 300, '빨리 끊긴 5xx를 뺀다', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 0.3) }); }
    vmark(50, 80, k === 1 ? fade(u, 1.8) : k > 1 ? 1 : 0, 'p50 80ms', GOOD, 300);
    if (k >= 3) vmark(95, 420, k === 3 ? fade(u, 0.8) : 1, 'p95 420', WARN, 270, 'end');
    if (k === 4) { vmark(99, 1200, fade(u, 0.4), 'p99 1200ms', BAD, 196, 'end'); pill(640, 232, '100명 중 1명이 1.2초', BAD, pop(u, 1.2), { fs: 13.5 }); } }

  // ───────── 2. Traffic ─────────
  const PTS = [820, 850, 870, 830, 860, 890, 870, 900, 1200, 2400, 3600, 4200];
  function s2(t, c) { const { k, u } = c; dash(c);
    if (k === 4) { const ax = axes(200, 170, 600, 180, { x: [0, 11], y: [0, 100], yt: [0, 50, 100], xl: '새벽 03:00 전후', yl: 'RPS' });
      const pts = [50, 50, 50, 50, 50, 50, 50, 50, 0, 0, 0, 0].map((v, i) => [i, v]);
      line(ax, pts, E(u, 0.2, 2.0), BAD); el('line', { x1: ax.X(0), y1: ax.Y(50), x2: ax.X(11), y2: ax.Y(50), stroke: GRID, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
      mono(ax.X(11) + 10, ax.Y(50) + 5, '평소 50', { 'font-size': 14, fill: MUT }); mono(ax.X(11) + 10, ax.Y(0) - 6, '0 RPS', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.8) });
      pill(620, 196, 'health check조차 없다', BAD, pop(u, 2.0), { fs: 13.5 }); return; }
    if (k === 5) { [['급증 4200 RPS', '마케팅 효과 · 봇 공격 · 외부 폭주', WARN, 210], ['급감 0 RPS', '사용자 이탈 = 매출 손실', BAD, 320]].forEach(([a, b, col, y], i) => {
        pill(220, y, a, col, pop(u, 0.2 + i * 0.6), { fs: 15 }); grow(320, y, 420, y, seg(u, 0.5 + i * 0.6, 0.9 + i * 0.6), col);
        card(620, y, 380, 56, { rx: 12, text: b, fs: 15, stroke: col, s: pop(u, 0.8 + i * 0.6) }); });
      tx(480, 390, '방향마다 대응이 다르다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 2.0) }); return; }
    const ax = axes(200, 160, 560, 200, { x: [0, 11], y: [0, 5000], yt: [0, 1000, 2000, 3000, 4000, 5000], grid: true, xl: '최근 12분', yl: 'RPS' });
    const upto = k < 3 ? 7 : 7 + 4 * E(u, 0.2, 1.8);
    if (k === 1) { const s = E(u, 0.3, 1.4); [0.45, 0.33, 0.22].forEach((f, i) => line(ax, PTS.slice(0, 8).map((v, j) => [j, v * f]), s, [ACC, INFO, WARN][i], { sw: 2 }));
      line(ax, PTS.slice(0, 8).map((v, j) => [j, v]), 1, INK, { op: 1 - s * 0.7 });
      pill(870, 230, 'sum by (path)', ACC, pop(u, 0.3), { mono: true, fs: 13.5 }); sub(870, 266, 'path마다 한 줄', fade(u, 1.2), { 'font-size': 14 }); return; }
    if (k >= 2) { el('line', { x1: ax.X(0), y1: ax.Y(850), x2: ax.X(11) * (k === 2 ? E(u, 0.2, 1.2) : 1) + ax.X(0) * (k === 2 ? 1 - E(u, 0.2, 1.2) : 0), y2: ax.Y(850), stroke: MUT, 'stroke-width': 2, 'stroke-dasharray': '6 5' });
      mono(ax.X(11) + 12, ax.Y(850) + 5, 'offset 1w', { 'font-size': 13.5, fill: MUT, opacity: k === 2 ? fade(u, 1.0) : 1 }); }
    const n = Math.floor(upto), f = upto - n, pts = PTS.slice(0, n + 1).map((v, i) => [i, v]); if (n < 11 && f > 0) pts.push([n + f, lerp(PTS[n], PTS[n + 1], f)]);
    line(ax, pts, k === 0 ? E(u, 0.2, 1.6) : 1, k >= 3 ? BAD : ACC);
    const last = pts[pts.length - 1][1];
    if (k === 0) mono(ax.X(7) + 10, ax.Y(900) - 10, '850 RPS', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.5) });
    if (k >= 2) { const ratio = last / 850; card(870, 210, 150, 66, { rx: 10, stroke: ratio > 2 ? BAD : GRID, sw: 2 });
      tx(870, 198, '지금 / 1주 전', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); mono(870, 230, ratio.toFixed(1) + 'x', { 'font-size': 20, 'font-weight': 800, fill: ratio > 2 ? BAD : INK, 'text-anchor': 'middle' }); }
    if (k === 3) { mono(ax.X(11) - 4, ax.Y(4200) - 12, Math.round(last) + ' RPS', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'end' });
      sub(870, 300, 'saturation도 같이 본다', fade(u, 2.0), { 'font-size': 14, fill: INK, 'font-weight': 700 }); } }

  // ───────── 3. Errors ─────────
  function s3(t, c) { const { k, u } = c; dash(c);
    if (k <= 2) { card(150, 270, 190, 120, { rx: 12, stroke: INK, sw: 2, s: k === 0 ? pop(u, 0.2) : 1 });
      tx(150, 232, 'FastAPI app', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: k === 0 ? fade(u, 0.4) : 1 });
      pill(150, 276, 'Counter', ACC, k === 0 ? pop(u, 0.8) : 1, { mono: true });
      if (k === 0) sub(150, 360, '아직 세는 것이 없다', fade(u, 1.4), { 'font-size': 14.5 });
      if (k >= 1) { mono(320, 190, 'http_requests_total', { 'font-size': 16, 'font-weight': 800, opacity: k === 1 ? fade(u, 0.2) : 1 });
        ['method', 'path', 'status'].forEach((s, i) => card(370 + i * 120, 230, 108, 36, { rx: 18, text: s, fs: 14.5, mono: true, stroke: i === 2 ? ACC : GRID, color: i === 2 ? ACC : INK, sw: i === 2 ? 2.5 : 1.5, s: k === 1 ? pop(u, 0.4 + i * 0.3) : 1 }));
        if (k === 1) sub(610, 278, 'status가 있어야 5xx를 따로 센다', fade(u, 1.6), { 'font-size': 14.5, fill: INK }); }
      if (k === 2) { dot([[260, 340], [450, 340], [560, 340]], seg(u, 0.2, 1.0), INFO, 7); card(620, 340, 150, 44, { rx: 8, text: 'call_next', fs: 14, mono: true, s: pop(u, 0.1) });
        fly(700, 340, 860, 340, seg(u, 1.1, 1.9), 'status_code', { mono: true, stay: true }); sub(500, 392, '응답을 받아 들어야 status를 안다', fade(u, 2.0), { 'font-size': 14 }); }
      return; }
    // 통 세 개: 2xx·4xx·5xx
    const BIN = [['2xx·3xx', GOOD, 260], ['4xx', WARN, 480], ['5xx', BAD, 700]];
    if (k === 3) { BIN.forEach(([n, col, x]) => { el('rect', { x: x - 70, y: 230, width: 140, height: 140, rx: 10, fill: 'none', stroke: col, 'stroke-width': 2.5 }); lbl(x, 392, n, 1, { fill: col }); });
      for (let i = 0; i < 18; i++) { const ph = (t * 0.5 + i / 18) % 1, b = i % 9 === 4 ? 2 : i % 9 === 7 ? 1 : 0, tx0 = BIN[b][2];
        dot([[480, 160], [480, 190], [tx0, 250], [tx0, 350]], ph, BIN[b][1], 6); }
      pill(480, 160, '.labels(method, path, status).inc()', INK, pop(u, 0.2), { mono: true, fs: 13.5 }); return; }
    // k4·k5: 비율과 임계
    tx(70, 168, 'sum(rate(…{status=~"5.."}[5m])) / sum(rate(…[5m]))', { 'font-size': 14.5, class: 'mono', 'font-weight': 700, opacity: k === 4 ? fade(u, 0.2) : 1 });
    const X0 = 200, W = 640, XS = (p) => X0 + p / 3 * W; // 0~3% 확대 눈금
    el('line', { x1: X0, y1: 330, x2: X0 + W, y2: 330, stroke: MUT, 'stroke-width': 1.5 });
    [0, 1, 2, 3].forEach((p) => mono(XS(p), 352, p + '%', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    const th = k === 4 ? E(u, 0.4, 1.2) : 1; el('line', { x1: XS(1), y1: 200, x2: XS(1), y2: 330 * th + 200 * (1 - th), stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
    mono(XS(1) + 8, 214, '임계 1% · 5분', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, k === 4 ? 1.0 : 0) });
    tx(40, 400, '오른쪽은 0~3% 구간만 확대했다 · 850 RPS 기준', { 'font-size': 13.5, fill: MUT });
    if (k === 4) { sub(560, 280, '트래픽이 2배면 에러 수도 2배 · 비율은 그대로', fade(u, 1.6), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); return; }
    [['5xx', 1.5, 12.7, BAD, 250], ['4xx', 1.0, 8.2, WARN, 292]].forEach(([n, p, rps, col, y], i) => { const f = E(u, 0.2 + i * 0.4, 1.1 + i * 0.4);
      tx(X0 - 14, y + 15, n, { 'font-size': 15, 'font-weight': 800, fill: col, 'text-anchor': 'end' });
      el('rect', { x: X0, y, width: (XS(p) - X0) * f, height: 22, rx: 4, fill: col, opacity: 0.85 });
      mono(XS(p * f) + 10, y + 16, `${(p * f).toFixed(1)}% · ${(rps * f).toFixed(1)}/s`, { 'font-size': 14.5, 'font-weight': 800, fill: col }); });
    tx(X0, 210, '2xx·3xx 829.1/s (97.5%)', { 'font-size': 14, fill: GOOD, 'font-weight': 700, class: 'mono', opacity: fade(u, 1.2) });
    if (u > 1.6) { pill(800, 240, 'ALERT · 5xx', BAD, pop(u, 1.6), { fs: 14 }); sub(760, 300, '4xx는 인증 실패 위주 · 정상', fade(u, 2.0), { 'font-size': 13.5 }); } }

  // ───────── 4. Saturation ─────────
  function bar(x, y, w, v, max, txt, col, f) { el('rect', { x, y, width: w, height: 20, rx: 4, fill: SOFT });
    el('rect', { x, y, width: Math.max(2, w * Math.min(1, v / max) * f), height: 20, rx: 4, fill: col });
    mono(x + w + 10, y + 16, txt, { 'font-size': 14.5, 'font-weight': 800, fill: col }); }
  function s4(t, c) { const { k, u } = c; dash(c);
    if (k === 0) { mono(40, 168, '$ kubectl top pod -n production', { 'font-size': 15, 'font-weight': 700 });
      [['api-server-7d9f-abcde', 820, 1850], ['api-server-7d9f-fghij', 910, 1920], ['worker-5c8d-klmno', 340, 512]].forEach(([n, cpu, mem], i) => { const y = 200 + i * 56, f = E(u, 0.3 + i * 0.3, 1.2 + i * 0.3), hot = cpu === 910;
        mono(40, y + 15, n, { 'font-size': 14.5, fill: hot ? BAD : INK, 'font-weight': hot ? 800 : 400 });
        bar(300, y, 300, cpu, 1000, cpu + 'm', hot ? BAD : cpu > 800 ? WARN : ACC, f); mono(720, y + 16, mem + 'Mi', { 'font-size': 14, fill: MUT, opacity: f }); });
      sub(480, 392, '막대 끝 = 1000m(1코어) 기준', fade(u, 1.8), { 'font-size': 13.5 }); return; }
    if (k === 1) { mono(40, 168, '$ kubectl top node', { 'font-size': 15, 'font-weight': 700 });
      [['node-1', 78, 82], ['node-2', 45, 51]].forEach(([n, cpu, mem], i) => { const y = 200 + i * 90, f = E(u, 0.3 + i * 0.4, 1.3 + i * 0.4);
        mono(40, y + 15, n, { 'font-size': 15, 'font-weight': 800 }); tx(150, y + 15, 'CPU', { 'font-size': 13.5, fill: MUT }); tx(150, y + 51, 'MEM', { 'font-size': 13.5, fill: MUT });
        bar(200, y, 420, cpu, 100, cpu + '%', cpu >= 75 ? WARN : ACC, f); bar(200, y + 36, 420, mem, 100, mem + '%', mem >= 80 ? BAD : ACC, f); });
      pill(820, 236, 'OOM 직전', BAD, pop(u, 2.0)); return; }
    if (k === 2) { terminal(40, 150, 420, 120, ['$ htop', 'Load avg: 8.2, 7.5, 6.8', ['%CPU 91  %MEM 82  IO-wait 15%', 'var(--term)']], lerp(0, 3, E(u, 0.2, 1.4)));
      for (let i = 0; i < 8; i++) { const s = pop(u, 1.2 + i * 0.1); card(560 + (i % 4) * 70, 190 + Math.floor(i / 4) * 60, 56, 44, { rx: 8, stroke: i < 4 ? INK : WARN, s, text: i < 4 ? '실행' : '대기', fs: 13.5 }); }
      tx(700, 330, 'IO를 기다리며 줄 선 작업', { 'font-size': 14.5, fill: WARN, 'text-anchor': 'middle', 'font-weight': 700, opacity: fade(u, 2.0) });
      sub(250, 310, 'load avg가 코어 수보다 크면 대기가 생긴다', fade(u, 1.6), { 'font-size': 14 }); return; }
    if (k === 3) { mono(40, 168, '$ redis-cli LLEN job_queue', { 'font-size': 15, 'font-weight': 700 });
      const n = tween(50, 1247, u, 1.8); mono(40, 214, Math.round(n).toLocaleString('en-US'), { 'font-size': 34, 'font-weight': 800, fill: n > 250 ? BAD : INK });
      const cellsN = Math.round(n / 50); for (let i = 0; i < cellsN; i++) el('rect', { x: 260 + (i % 13) * 48, y: 186 + Math.floor(i / 13) * 34, width: 42, height: 28, rx: 4, fill: i === 0 ? ACC : BAD, opacity: 0.8 });
      sub(150, 250, '한 칸 = 50개', 1, { 'font-size': 13.5 }); server(150, 330, 'worker', { lamp: WARN, s: 0.7 });
      grow(260, 340, 200, 340, seg(u, 0.4, 2.4), MUT); tx(560, 300, '평소 50 → 지금 1247 · 유입이 처리보다 빠르다', { 'font-size': 14.5, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); return; }
    // k4·k5: 임계와 대조 (막대 길이 = 임계 대비 비율, 점선 = 임계)
    tx(40, 166, '임계 예시와 대조 (점선 = 임계)', { 'font-size': 15, 'font-weight': 800 });
    const X0 = 230, W = 420, XT = X0 + W * 0.6;
    const rows = [['CPU', 91, 80, '91% / 80% · 5분'], ['메모리', 82, 85, '82% / 85%'], ['IO-wait', 15, 10, '15% / 10%'], ['큐 길이', 1247, 250, '1247 / 250 (평소의 5배)']];
    el('line', { x1: XT, y1: 180, x2: XT, y2: 400, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
    rows.forEach(([n, v, th, s], i) => { if (k === 4 && i > 1) return; const y = 192 + i * 52, f = (k === 4 || i > 1) && !(k === 5 && i < 2) ? E(u, 0.2 + (i % 2) * 0.4, 1.2 + (i % 2) * 0.4) : 1, over = v > th, col = over ? BAD : GOOD;
      tx(X0 - 14, y + 15, n, { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end' });
      el('rect', { x: X0, y, width: W, height: 22, rx: 4, fill: SOFT }); el('rect', { x: X0, y, width: Math.min(W, W * 0.6 * v / th) * f, height: 22, rx: 4, fill: col, opacity: 0.85 });
      if (v / th > 1.66) mono(X0 + W - 6, y + 16, '≫', { 'font-size': 15, 'font-weight': 800, fill: PANEL, 'text-anchor': 'end', opacity: f });
      mono(X0 + W + 12, y + 16, s, { 'font-size': 14, 'font-weight': 800, fill: col, opacity: f }); });
    if (k === 5) pill(480, 404, '4개 중 3개가 임계를 넘었다 · 장애 직전', BAD, pop(u, 2.0), { fs: 13.5 }); }

  const quiz = [
    { q: '평균 응답이 150ms인데도 p99를 따로 봐야 하는 이유는 무엇인가?',
      o: ['평균은 계산 비용이 더 커서', '평균이 100명 중 1명이 겪는 1.2초 꼬리를 가려서', 'p99는 언제나 평균보다 작아서'], a: 1,
      why: 'p50 80ms, avg 150ms만 보면 건강해 보인다. p99 1200ms는 임계 500ms의 두 배가 넘는다.' },
    { q: '새벽마다 50 RPS이던 트래픽이 0이 됐다. 어떻게 해석해야 하는가?',
      o: ['요청이 아예 안 들어오는 장애를 의심한다', '부하가 없으니 안전하다고 본다', '카운터가 초기화된 것이니 무시한다'], a: 0,
      why: 'health check조차 들어오지 않는다는 뜻일 수 있다. 급증만큼 급감도 신호다.' },
    { q: '에러 알람을 초당 5xx 건수가 아니라 비율로 거는 이유는 무엇인가?',
      o: ['비율이 계산하기 더 쉬워서', '4xx를 자동으로 빼 주려고', '트래픽이 늘면 에러 수도 따라 늘어 건수로는 오탐이 나서'], a: 2,
      why: '같은 서비스라도 트래픽이 두 배면 5xx 건수도 두 배가 된다. 850 RPS 중 12.7/s처럼 비율 1.5%로 봐야 임계 1%와 비교된다.' },
    { q: '작업 큐 길이가 평소 50에서 1247이 됐다. 이것이 알려 주는 것은 무엇인가?',
      o: ['worker가 유입 속도를 못 따라가 포화 상태다', '큐가 비어 처리할 일이 없다', 'Redis 키가 만료됐다'], a: 0,
      why: '큐 적체도 saturation이다. 평소의 5배인 250을 기준으로 잡으면 1247은 이미 크게 넘었다.' },
  ];

  const summary = [
    '평균 150ms 뒤에 100명 중 1명이 1.2초를 기다리는 꼬리가 숨는다. 지연은 p50과 p99로 본다.',
    '트래픽은 1주 전 같은 시간대와의 배수로 본다. 4200 RPS 급증도 0 RPS 급감도 신호다.',
    '에러는 5xx를 전체 요청으로 나눈 비율로 본다. 850 RPS 중 12.7/s면 1.5%로 임계 1%를 넘는다.',
    '포화는 CPU, 메모리, IO-wait, 큐 길이를 함께 본다. 지금은 멀쩡해도 곧 터질 곳을 먼저 알려 준다.',
  ];
  const review = [
    { q: '에러율 알람이 울렸다. 4xx는 1.0%, 5xx는 1.5%다. 먼저 파고들 쪽은?',
      o: ['인증 실패가 섞인 4xx 1.0%', '서버 오류인 5xx 1.5%', '둘 다 넘기고 트래픽부터 본다'], a: 1,
      why: '4xx는 인증 실패 위주라 정상 범위다. 서버가 낸 5xx가 임계 1%를 넘었다.' },
    { q: 'p99가 오르기 시작했는데 에러율은 그대로다. 함께 확인할 신호는?',
      o: ['CPU, IO-wait, 큐 길이 같은 saturation', 'p50 하나만', '1주 전 배포 횟수'], a: 0,
      why: '자원이 한계에 다가가면 지연이 먼저 오른다. 이 장의 예에서도 CPU 91%, 큐 1247일 때 p99가 1.1s였다.' },
    { q: '성공 요청의 p99를 재고 싶은데 빨리 끊긴 실패 요청이 섞여 값이 낮게 나온다. 쿼리를 어떻게 고치나?',
      o: ['평균(avg)으로 바꿔서 잰다', 'rate 창을 5m에서 1h로 늘린다', 'status!~"5.."로 5xx를 빼고 잰다'], a: 2,
      why: '5xx는 대개 빨리 끝나 분위수를 끌어내린다. 성공 요청만 남겨야 사용자가 겪는 진짜 지연이 보인다.' },
  ];

  R.page({ title: 'Golden Signals 계기판', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
