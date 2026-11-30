/* II-1-2 PromQL 쿼리 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 표현식 입력줄과 결과 표, 15초 샘플 점이 놓인 시간축, 누적 곡선의 기울기, instance×status 칸이 접히는 집계.
 * 숫자: 200 카운터는 페이지 데이터, 404·500 카운터는 예시. rate·increase·irate·sum by·topk·비율은
 *       Prometheus 3 규칙(왼쪽 열린 창, 외삽)을 파이썬으로 재현한 값이다. job="batch" 행은 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, spans, axes, line, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 데이터 ----------
  const T = Array.from({ length: 21 }, (_, i) => i * 15 - 300);       // -300s … now(0)
  const S200 = {
    'api-1': [184129, 184243, 184358, 184489, 184635, 184780, 184909, 185023, 185138, 185269, 185416, 185560, 185689, 185802, 185918, 186049, 186196, 186340, 186468, 186582, 186697],
    'api-2': [192557, 192691, 192814, 192948, 193103, 193270, 193427, 193561, 193684, 193818, 193974, 194141, 194297, 194431, 194554, 194688, 194844, 195011, 195167, 195300, 195423],
    'api-3': [178729, 178867, 178998, 179113, 179219, 179332, 179461, 179599, 179730, 179844, 179950, 180064, 180194, 180332, 180462, 180576, 180682, 180796, 180926, 181064, 181194],
  };
  const INST = ['api-1', 'api-2', 'api-3'];
  // rate(...[5m]) 결과 (instance × status), 파이썬 재현
  const RATE = { 'api-1': [8.61, 0.12, 0.14], 'api-2': [9.59, 0.13, 0.18], 'api-3': [8.16, 0.15, 0.09] };
  const SUM = [26.36, 0.40, 0.41], TOTAL = 27.18, RATIO = 1.52;

  function qbar(parts, op, y) { y = y || 18;
    el('rect', { x: 40, y, width: 880, height: 42, rx: 8, fill: PANEL, stroke: GRID, 'stroke-width': 1.8, opacity: op ?? 1 });
    tx(58, y + 27, '>', { 'font-size': 16, 'font-weight': 800, fill: MUT, class: 'mono', opacity: op ?? 1 });
    spans(80, y + 27, parts, { 'font-size': 17, opacity: op ?? 1 }); }

  // ---------- 1. Selector ----------
  const ROWS = [['api', 'api-1', '200', 186697], ['api', 'api-1', '404', 409], ['api', 'api-1', '500', 162],
    ['api', 'api-2', '200', 195423], ['api', 'api-2', '404', 396], ['api', 'api-2', '500', 195],
    ['api', 'api-3', '200', 181194], ['api', 'api-3', '404', 410], ['api', 'api-3', '500', 116],
    ['batch', 'worker-1', '200', null], ['batch', 'worker-1', '500', null], ['batch', 'worker-2', '200', null]];
  function s1(t, c) { const { k, u } = c;
    const q = [['http_requests_total', {}]];
    if (k >= 1) q.push(['{', {}], ['job="api"', { fill: ACC, 'font-weight': 800 }]);
    if (k === 2) q.push([', ', {}], [u < 1.5 ? 'status=~"5.."' : 'status!="200"', { fill: u < 1.5 ? WARN : INFO, 'font-weight': 800 }]);
    if (k >= 1) q.push(['}', {}]);
    qbar(q, 1);
    // 표 머리
    const X0 = 50, Y0 = 100, RH = 24;
    [['job', 66], ['instance', 150], ['status', 270], ['value', 460]].forEach(([h, x], i) => tx(x, 88, h, { 'font-size': 13.5, 'font-weight': 700, fill: MUT, 'text-anchor': i === 3 ? 'end' : 'start' }));
    el('line', { x1: X0, y1: 94, x2: 480, y2: 94, stroke: GRID, 'stroke-width': 1.5 });
    const shown = k === 0 ? Math.floor(lerp(0, 12.99, E(u, 0.2, 1.8))) : 12;
    let n5 = 0, n2 = 0;
    ROWS.slice(0, shown).forEach(([job, ins, st, v], i) => { const y = Y0 + i * RH, batch = job === 'batch';
      const gone = batch && k >= 1, gop = (gone ? (k === 1 ? lerp(1, 0.25, E(u, 0.5, 1.2)) : 0.25) : 1) * (k === 4 ? lerp(1, 0.4, E(u, 0.1, 0.6)) : 1);
      const m5 = k === 2 && !batch && st === '500' && u > 0.4, mNe = k === 2 && !batch && st !== '200' && u > 1.7;
      const focus = k === 3 && i === 0;
      if (m5 || mNe || focus) el('rect', { x: X0, y: y - 2, width: 430, height: RH - 2, rx: 5, fill: mNe ? INFOBG : m5 ? WARNBG : ACCBG });
      const col = gone ? OFF : INK;
      mono(66, y + 15, job, { 'font-size': 14.5, fill: batch ? (gone ? OFF : MUT) : INK, opacity: gop, 'text-decoration': gone ? 'line-through' : null });
      mono(150, y + 15, ins, { 'font-size': 14.5, fill: col, opacity: gop });
      mono(270, y + 15, st, { 'font-size': 14.5, fill: col, opacity: gop, 'font-weight': st === '500' ? 700 : 400 });
      mono(460, y + 15, v == null ? '…' : String(v), { 'font-size': 14.5, fill: col, 'text-anchor': 'end', opacity: gop, 'font-weight': 700 });
      if (k === 2 && !batch) {
        if (st === '500') { n5++; if (u > 0.4) check(530, y + 10, 7, pop(u, 0.4 + n5 * 0.12)); }
        if (st !== '200') { n2++; if (u > 1.7) check(600, y + 10, 7, pop(u, 1.7 + n2 * 0.08)); } } });
    // 오른쪽 설명
    if (k === 0) { tx(560, 130, '이름만 쓰면', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      tx(560, 156, '이름이 같은 시계열 전부', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      mono(560, 210, `${shown}개`, { 'font-size': 34, 'font-weight': 800, fill: ACC });
      sub(560, 240, '라벨 조합 하나 = 행 하나', fade(u, 1.6), { 'text-anchor': 'start', 'font-size': 15 });
      sub(560, 384, 'job="batch" 행은 예시', fade(u, 2.0), { 'text-anchor': 'start' }); }
    if (k === 1) { const n = Math.round(lerp(12, 9, E(u, 0.5, 1.3)));
      tx(560, 150, '{ } 안 라벨 조건이 거른다', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3) });
      mono(560, 210, `${n}개`, { 'font-size': 34, 'font-weight': 800, fill: ACC });
      sub(560, 240, 'job="batch" 3행이 빠졌다', fade(u, 1.4), { 'text-anchor': 'start', 'font-size': 15 }); }
    if (k === 2) { tx(510, 88, '=~"5.."', { 'font-size': 13.5, 'font-weight': 700, fill: WARN, class: 'mono', opacity: fade(u, 0.3) });
      tx(585, 88, '!="200"', { 'font-size': 13.5, 'font-weight': 700, fill: INFO, class: 'mono', opacity: fade(u, 1.6) });
      tx(680, 150, '=~ 정규식', { 'font-size': 16, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.5) });
      mono(680, 188, '3행', { 'font-size': 28, 'font-weight': 800, fill: WARN, opacity: fade(u, 0.8) });
      tx(680, 250, '!= 제외', { 'font-size': 16, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.8) });
      mono(680, 288, '6행', { 'font-size': 28, 'font-weight': 800, fill: INFO, opacity: fade(u, 2.0) }); }
    if (k === 3) { const op = fade(u, 0.3);
      spans(530, 150, [['{instance="api-1", status="200"}', { fill: ACC, 'font-weight': 700 }]], { 'font-size': 15, opacity: op });
      grow(640, 160, 640, 196, seg(u, 0.6, 1.0), ACC);
      tx(640, 216, '라벨 조합 = 시계열 1개', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      mono(870, 150, '186697', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      grow(870, 160, 870, 196, seg(u, 1.5, 1.9), MUT);
      tx(870, 216, '누적 카운터의 지금 값', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      banner(720, 300, '행 9개 = 시계열 9개 × 값 1개', pop(u, 2.2)); }
    if (k === 4) { const lines = [['SELECT', ' instance, status, value'], ['FROM', '   http_requests_total'], ['WHERE', '  job = \'api\'']];
      zone(520, 160, 410, 150, 'SQL로 읽으면', { fill: SOFT });
      lines.forEach(([kw, rest], i) => { const op = fade(u, 0.4 + i * 0.4);
        spans(540, 210 + i * 34, [[kw, { fill: INFO, 'font-weight': 800 }], [rest, {}]], { 'font-size': 15.5, opacity: op }); });
      grow(180, 64, 532, 238, seg(u, 1.0, 1.7), ACC, { dash: '5 5' });
      grow(330, 64, 532, 272, seg(u, 1.5, 2.2), ACC, { dash: '5 5' });
      sub(725, 340, '메트릭 이름 = 테이블, { } = WHERE', fade(u, 2.2), { 'font-size': 15, fill: INK, 'font-weight': 700 }); } }

  // ---------- 2. Range vector ----------
  const TX = (t) => 150 + ((t + 300) / 300) * 660;               // -300 → 150, now → 810
  const LANE = { 'api-1': 120, 'api-2': 196, 'api-3': 272 };
  function lane(ins, o) { o = o || {}; const y = LANE[ins], vs = S200[ins], lo = vs[0], hi = vs[20], op = o.op ?? 1;
    const Y = (v) => y + 24 - ((v - lo) / (hi - lo)) * 48;
    mono(40, y + 5, ins, { 'font-size': 15, 'font-weight': 700, opacity: op });
    el('line', { x1: 140, y1: y + 28, x2: 820, y2: y + 28, stroke: GRID, 'stroke-width': 1.2, opacity: op });
    const n = o.n ?? 21;
    T.slice(0, n).forEach((tt, i) => { const on = o.sel && o.sel(i);
      el('circle', { cx: TX(tt), cy: Y(vs[i]), r: on ? 6 : 4.5, fill: on ? ACC : OFF, opacity: op }); });
    return Y; }
  function tAxis(y) { el('line', { x1: 140, y1: y, x2: 820, y2: y, stroke: MUT, 'stroke-width': 1.8 });
    [-300, -240, -180, -120, -60, 0].forEach((tt) => { el('line', { x1: TX(tt), y1: y, x2: TX(tt), y2: y + 6, stroke: MUT });
      mono(TX(tt), y + 24, tt === 0 ? 'now' : `${tt / 60}m`, { 'font-size': 14, fill: tt === 0 ? INK : MUT, 'text-anchor': 'middle', 'font-weight': tt === 0 ? 700 : 400 }); }); }
  function band(t0, op, y0, y1) { el('rect', { x: TX(t0), y: y0, width: TX(0) + 10 - TX(t0), height: y1 - y0, rx: 8, fill: ACCBG, stroke: ACC, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: op }); }
  function s2(t, c) { const { k, u } = c;
    const q = [['http_requests_total{job="api"}', {}]];
    if (k >= 1) q.push([k === 3 ? '[1m]' : '[5m]', { fill: ACC, 'font-weight': 800 }]);
    if (k === 4 && u > 1.4) { q.unshift(['rate(', { fill: INFO, 'font-weight': 800 }]); q.push([')', { fill: INFO, 'font-weight': 800 }]); }
    qbar(q, 1, 14);
    tAxis(318);
    const all = k >= 2, lanes = all ? INST : ['api-1'];
    let w0 = 0;   // 창 왼쪽 끝 시각
    if (k === 1) w0 = lerp(0, -300, E(u, 0.3, 1.6)); else if (k === 2 || k === 4) w0 = -300; else if (k === 3) w0 = lerp(-300, -60, E(u, 0.2, 1.2));
    if (k >= 1) band(w0 - 8, 1, 86, all ? 306 : 156);
    if (k >= 1) { mono(TX(w0), 80, k === 3 && u > 1.2 ? 't-1m' : 't-5m', { 'font-size': 14, fill: ACC, 'font-weight': 700, 'text-anchor': 'middle', opacity: k === 1 ? fade(u, 1.5) : 1 }); }
    let cnt = 0;
    lanes.forEach((ins, li) => { const app = k === 2 && li > 0 ? fade(u, 0.2 + li * 0.35) : 1;
      const nShow = k === 2 && li > 0 ? Math.floor(lerp(0, 21, E(u, 0.2 + li * 0.35, 1.2 + li * 0.35))) : 21;
      lane(ins, { op: app, n: nShow, sel: (i) => (k === 0 ? i === 20 : i > 0 && T[i] > w0) });
      if (li === 0) cnt = T.filter((tt, i) => i > 0 && tt > w0).length; });
    if (k === 0) { el('line', { x1: TX(0), y1: 84, x2: TX(0), y2: 312, stroke: ACC, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', opacity: fade(u, 0.3) });
      card(880, 120, 104, 34, { rx: 8, text: '186697', mono: true, fs: 16, fw: 800, stroke: ACC, fill: ACCBG, color: ACC, s: pop(u, 0.8) });
      sub(480, 230, 'instant vector = 시계열마다 now의 점 하나', fade(u, 1.3), { 'font-size': 16, fill: INK, 'font-weight': 700 });
      sub(480, 258, '시간축이 없으니 표로만 볼 수 있다', fade(u, 1.8), { 'font-size': 15 }); }
    if (k >= 1 && k !== 4) { mono(900, 200, `${cnt}개`, { 'font-size': 26, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' }); sub(900, 226, '시계열당 샘플', 1, { 'font-size': 14 }); }
    if (k === 1) { el('circle', { cx: TX(-300), cy: 144, r: 11, fill: 'none', stroke: BAD, 'stroke-width': 2, opacity: fade(u, 1.8) });
      sub(TX(-300) + 10, 188, 't-5m 정각 샘플은 창 밖 (왼쪽 열림)', fade(u, 1.9), { 'text-anchor': 'start', fill: BAD, 'font-weight': 700, 'font-size': 14 }); }
    if (k === 2) { [['184243 @t-285s', 150], ['184358 @t-270s', 150], ['…', 50], ['186697 @t', 120]].reduce((x, [s, w], i) => {
        card(x + w / 2, 386, w, 34, { rx: 6, text: s, mono: true, fs: 14, fw: 700, stroke: s === '…' ? 'none' : ACC, fill: s === '…' ? 'none' : PANEL, s: pop(u, 1.5 + i * 0.2) }); return x + w + 12; }, 150);
      sub(70, 391, 'api-1', fade(u, 1.4), { 'text-anchor': 'start', 'font-weight': 700, fill: INK }); }
    if (k === 3) sub(480, 386, '창이 1분이면 4개 (t-45s … now) — 창 크기가 곧 데이터 양', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 4) { const y = 386;
      card(210, y, 150, 36, { rx: 8, text: '샘플 20개 묶음', fs: 14, stroke: ACC, s: pop(u, 0.2) });
      grow(290, y, 360, y, seg(u, 0.5, 0.8), MUT); card(430, y, 130, 36, { rx: 8, text: '그래프 한 점', fs: 14, stroke: GRID, s: pop(u, 0.8) }); cross(510, y, 9, pop(u, 1.0));
      grow(540, y, 600, y, seg(u, 1.5, 1.8), INFO); card(660, y, 110, 36, { rx: 18, text: 'rate()', fs: 15, mono: true, stroke: INFO, color: INFO, s: pop(u, 1.7) });
      grow(720, y, 770, y, seg(u, 1.9, 2.1), INFO); card(840, y, 120, 36, { rx: 8, text: '8.61 /s', mono: true, fs: 16, fw: 800, stroke: GOOD, color: GOOD, s: pop(u, 2.1) }); } }

  // ---------- 3. rate ----------
  const A1 = S200['api-1'];
  function s3(t, c) { const { k, u } = c;
    const ax = axes(120, 74, 680, 220, { x: [-300, 0], y: [184000, 187000], xt: [-300, -240, -180, -120, -60, 0], yt: [184000, 185000, 186000, 187000], grid: true, xl: '초 (now = 0)', yl: 'api-1 status="200" 누적값' });
    const pts = T.map((tt, i) => [tt, A1[i]]);
    line(ax, pts, k === 0 ? E(u, 0.2, 1.5) : 1, OFF, { sw: 2 });
    pts.forEach(([a, b], i) => { if (k === 0 && i / 20 > E(u, 0.2, 1.5)) return; const last2 = k === 4 && i >= 19;
      el('circle', { cx: ax.X(a), cy: ax.Y(b), r: last2 ? 7 : 4.5, fill: i === 0 ? OFF : last2 ? WARN : ACC }); });
    const p0 = [ax.X(-285), ax.Y(184243)], p1 = [ax.X(0), ax.Y(186697)];
    if (k === 0) { zone(150, 86, 250, 96, '재시작하면', { fill: SOFT, op: fade(u, 1.2) });
      const op = fade(u, 1.4); el('polyline', { points: '170,166 230,128 230,166 300,122 300,166 380,118', fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: op });
      sub(310, 176, '0으로 떨어진다', op, { 'text-anchor': 'start', fill: BAD, 'font-weight': 700 });
      mono(900, 104, '186697', { 'font-size': 20, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      sub(900, 130, '이 숫자만으론', fade(u, 1.8)); sub(900, 150, '지금 바쁜지 모른다', fade(u, 1.8)); }
    if (k >= 1 && k <= 3) { const g = k === 1 ? E(u, 0.2, 1.2) : 1;
      el('line', { x1: p0[0], y1: p0[1], x2: lerp(p0[0], p1[0], g), y2: lerp(p0[1], p1[1], g), stroke: ACC, 'stroke-width': 3 });
      const lop = k === 1 ? fade(u, 1.2) : 1;
      el('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p0[1], stroke: MUT, 'stroke-width': 1.8, 'stroke-dasharray': '4 4', opacity: lop });
      el('line', { x1: p1[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: MUT, 'stroke-width': 1.8, 'stroke-dasharray': '4 4', opacity: lop });
      mono((p0[0] + p1[0]) / 2, p0[1] + 20, 'Δt = 285초', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: lop });
      mono(p1[0] - 8, (p0[1] + p1[1]) / 2, 'Δ 2454', { 'font-size': 14, fill: MUT, 'text-anchor': 'end', 'font-weight': 700, opacity: lop }); }
    if (k === 1) { mono(890, 110, '2454 ÷ 285초', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      mono(890, 146, '= 8.61 /s', { 'font-size': 21, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      sub(890, 172, '초당 평균 증가율', fade(u, 2.1)); }
    if (k === 2) { mono(890, 146, '8.61 /s', { 'font-size': 21, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
      INST.forEach((ins, i) => { const x = 230 + i * 250, s = pop(u, 0.3 + i * 0.35);
        card(x, 380, 210, 46, { rx: 10, stroke: i === 0 ? ACC : INFO, sw: 2, s });
        mono(x - 88, 386, ins, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.35) });
        mono(x + 90, 387, RATE[ins][0].toFixed(2) + ' /s', { 'font-size': 18, 'font-weight': 800, fill: i === 0 ? ACC : INFO, 'text-anchor': 'end', opacity: fade(u, 0.5 + i * 0.35) }); });
      sub(480, 352, 'instance 라벨이 남아 시계열마다 한 줄씩 나온다', fade(u, 1.6), { 'font-size': 15 }); }
    if (k === 3) { const g = E(u, 0.3, 1.1), pS = [ax.X(-300), ax.Y(184243 - 2454 * 15 / 285)];
      el('line', { x1: p0[0], y1: p0[1], x2: lerp(p0[0], pS[0], g), y2: lerp(p0[1], pS[1], g), stroke: ACC, 'stroke-width': 3, 'stroke-dasharray': '5 4' });
      sub(160, 140, '창 왼쪽 끝까지 늘려 잡는다', fade(u, 1.0), { 'text-anchor': 'start', fill: ACC, 'font-weight': 700, 'font-size': 15 });
      grow(200, 152, pS[0] + 6, pS[1] - 10, seg(u, 1.0, 1.5), ACC);
      mono(890, 110, '2454 × 300/285', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      mono(890, 146, '= 2583건', { 'font-size': 21, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
      banner(480, 380, 'increase = rate × 300초 = 8.61 × 300 ≈ 2583', pop(u, 2.0)); }
    if (k === 4) { const a = [ax.X(-15), ax.Y(186582)], b = p1;
      el('line', { x1: a[0], y1: a[1], x2: lerp(a[0], b[0], E(u, 0.3, 0.9)), y2: lerp(a[1], b[1], E(u, 0.3, 0.9)), stroke: WARN, 'stroke-width': 4 });
      mono(890, 110, '115 ÷ 15초', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      mono(890, 146, '= 7.67 /s', { 'font-size': 21, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      sub(890, 172, '마지막 두 점만', fade(u, 1.6));
      [['rate', '8.61 /s', '창 전체 기울기', ACC], ['irate', '7.67 /s', '끝 두 샘플 기울기', WARN]].forEach(([n, v, d, col], i) => { const x = 280 + i * 380, s = pop(u, 1.6 + i * 0.3);
        card(x, 380, 340, 46, { rx: 10, stroke: col, sw: 2, s });
        mono(x - 152, 386, n, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: fade(u, 1.7 + i * 0.3) });
        mono(x - 80, 387, v, { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 1.7 + i * 0.3) });
        tx(x + 156, 386, d, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: fade(u, 1.8 + i * 0.3) }); }); }
    if (k === 5) { [['rate()', '8.61 /s', '기본값', ACC], ['increase()', '2583건', '구간 건수', INFO], ['irate()', '7.67 /s', '순간, 노이즈 큼', WARN]].forEach(([n, v, d, col], i) => {
        const x = 200 + i * 280, s = pop(u, 0.2 + i * 0.3);
        card(x, 372, 250, 62, { rx: 10, stroke: col, sw: i === 0 ? 3 : 2, s });
        mono(x - 108, 366, n, { 'font-size': 16, 'font-weight': 800, fill: col, opacity: fade(u, 0.3 + i * 0.3) });
        mono(x + 108, 366, v, { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'end', opacity: fade(u, 0.3 + i * 0.3) });
        tx(x - 108, 390, d, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.4 + i * 0.3) }); });
      banner(560, 120, 'Counter는 항상 rate()로 감싼다', pop(u, 1.4)); } }

  // ---------- 4. Aggregation ----------
  const GX = (j) => 120 + j * 118, GY = (i) => 112 + i * 56, STAT = ['200', '404', '500'];
  function grid(o) { o = o || {};
    STAT.forEach((s, j) => tx(GX(j) + 50, 92, `status="${s}"`, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', 'font-weight': 700, class: 'mono' }));
    INST.forEach((ins, i) => { mono(GX(0) - 12, GY(i) + 28, ins, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'end', opacity: o.rowOp ? o.rowOp(i) : 1 });
      STAT.forEach((s, j) => { const op = o.op ? o.op(i, j) : 1; if (op <= 0) return; const hot = o.hot && o.hot(i, j);
        card(GX(j) + 50, GY(i) + 23, 104, 44, { rx: 8, text: RATE[ins][j].toFixed(2), mono: true, fs: 16, fw: 700, stroke: hot ? BAD : GRID, color: hot ? BAD : INK, fill: hot ? BADBG : PANEL, op }); }); }); }
  function s4(t, c) { const { k, u } = c;
    const qs = [[['sum by(status)', { fill: ACC, 'font-weight': 800 }], [' (rate(http_requests_total{job="api"}[5m]))', {}]],
      [['sum by(status)', { fill: ACC, 'font-weight': 800 }], [' (rate(http_requests_total{job="api"}[5m]))', {}]],
      [['topk(3, sum by(instance)', { fill: BAD, 'font-weight': 800 }], [' (rate(…{status=~"5.."}[5m])))', {}]],
      [['sum(rate(…5..[5m]))', { fill: BAD, 'font-weight': 800 }], [' / ', {}], ['sum(rate(…[5m]))', { fill: INFO, 'font-weight': 800 }]],
      [['sum(rate(…5..[5m]))', { fill: BAD, 'font-weight': 800 }], [' / ', {}], ['sum(rate(…[5m]))', { fill: INFO, 'font-weight': 800 }], ['  > 0.01', { fill: WARN, 'font-weight': 800 }]]];
    qbar(qs[k], 1, 12);
    if (k <= 1) { // 열이 아래로 접힌다
      const fold = (j) => (j === 0 ? (k === 0 ? E(u, 0.4, 1.4) : 1) : k === 1 ? E(u, 0.3 + j * 0.3, 1.3 + j * 0.3) : 0);
      grid({ op: (i, j) => 1 - fold(j) * 0.75, rowOp: () => (k === 1 ? lerp(1, 0.35, E(u, 0.3, 1.5)) : 1) });
      STAT.forEach((s, j) => { const f = fold(j); if (f <= 0) return;
        el('rect', { x: GX(j) - 4, y: GY(0) - 4, width: 108, height: GY(2) - GY(0) + 52, rx: 10, fill: 'none', stroke: ACC, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: clamp(f * 2) });
        grow(GX(j) + 50, GY(2) + 48, GX(j) + 50, 290, f, ACC, { sw: 2.2 });
        if (f > 0.95) card(GX(j) + 50, 316, 104, 46, { rx: 8, text: SUM[j].toFixed(2), mono: true, fs: 18, fw: 800, stroke: ACC, fill: ACCBG, color: ACC, s: pop(f, 0.95, 0.05) }); });
      el('line', { x1: 110, y1: 284, x2: 470, y2: 284, stroke: INK, 'stroke-width': 1.5 });
      tx(108, 322, 'Σ', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'end', fill: ACC });
      tx(290, 372, 'instance 차원이 접혀 status만 남는다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: INK, opacity: k === 0 ? fade(u, 1.6) : 1 });
      if (k === 1) { tx(560, 112, 'sum by(status) 결과', { 'font-size': 15, 'font-weight': 800 });
        STAT.forEach((s, j) => { const y = 140 + j * 56, g = E(u, 1.2 + j * 0.25, 2.0 + j * 0.25);
          mono(640, y + 14, `${s}`, { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'end', opacity: fade(u, 1.1 + j * 0.25) });
          hbar(656, y, 200, SUM[j] * g, 26.36, { h: 20, col: j === 0 ? GOOD : j === 1 ? WARN : BAD, text: SUM[j].toFixed(2), label: g > 0.05 }); });
        sub(720, 330, '대시보드 한 판에 줄 세 개', fade(u, 2.2), { 'font-size': 15 }); }
      return; }
    if (k === 2) { grid({ op: (i, j) => (j === 2 ? 1 : 0.3), hot: (i, j) => j === 2 && u > 0.4 });
      const order = [1, 0, 2];   // api-2, api-1, api-3
      tx(560, 112, 'topk(3) — 5xx가 많은 순', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.6) });
      order.forEach((i, r) => { const ins = INST[i], y = 140 + r * 56, f = E(u, 0.6 + r * 0.35, 1.4 + r * 0.35);
        dot([[GX(2) + 102, GY(i) + 23], [530, y + 10]], f, BAD, 6);
        if (f >= 1) { mono(560, y + 15, `${r + 1}`, { 'font-size': 18, 'font-weight': 800, fill: r === 0 ? BAD : MUT });
          mono(586, y + 15, ins, { 'font-size': 15, 'font-weight': 700 });
          hbar(660, y, 180, RATE[ins][2], 0.18, { h: 20, col: BAD, text: RATE[ins][2].toFixed(2) + ' /s' }); } });
      sub(720, 330, '같은 rate라도 by()를 바꾸면 다른 질문에 답한다', fade(u, 2.2), { 'font-size': 15 });
      return; }
    // k3·k4: 비율
    const ratio = k === 3 ? lerp(0, RATIO, E(u, 1.4, 2.4)) : RATIO;
    card(250, 150, 240, 56, { rx: 10, stroke: BAD, sw: 2.5, s: k === 3 ? pop(u, 0.2) : 1 });
    mono(250, 157, '0.41', { 'font-size': 22, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: k === 3 ? fade(u, 0.3) : 1 });
    tx(150, 114, '분자: 5xx 합', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: k === 3 ? fade(u, 0.3) : 1 });
    el('line', { x1: 110, y1: 196, x2: 390, y2: 196, stroke: INK, 'stroke-width': 3, opacity: k === 3 ? fade(u, 0.6) : 1 });
    card(250, 244, 240, 56, { rx: 10, stroke: INFO, sw: 2.5, s: k === 3 ? pop(u, 0.8) : 1 });
    mono(250, 251, '27.18', { 'font-size': 22, 'font-weight': 800, fill: INFO, 'text-anchor': 'middle', opacity: k === 3 ? fade(u, 0.9) : 1 });
    tx(150, 300, '분모: 전체 요청 합', { 'font-size': 14, fill: INFO, 'font-weight': 700, opacity: k === 3 ? fade(u, 0.9) : 1 });
    mono(480, 204, '=', { 'font-size': 28, 'font-weight': 800, 'text-anchor': 'middle', opacity: k === 3 ? fade(u, 1.2) : 1 });
    mono(640, 204, (ratio / 100).toFixed(4), { 'font-size': 30, 'font-weight': 800, 'text-anchor': 'middle', fill: ratio > 1 ? BAD : INK, opacity: k === 3 ? fade(u, 1.3) : 1 });
    sub(640, 236, `${ratio.toFixed(2)}%가 실패`, k === 3 ? fade(u, 1.6) : 1, { 'font-size': 15, fill: INK, 'font-weight': 700 });
    // 게이지: 0 ~ 2%
    const gx = 520, gw = 380, gy = 300, GXv = (p) => gx + (p / 2) * gw;
    if (k === 4 || u > 2.0) { el('rect', { x: gx, y: gy, width: gw, height: 22, rx: 5, fill: SOFT });
      const g = k === 4 ? E(u, 0.2, 1.4) : 0;
      el('rect', { x: gx, y: gy, width: GXv(RATIO * g) - gx, height: 22, rx: 5, fill: RATIO * g > 1 ? BAD : ACC });
      el('line', { x1: GXv(1), y1: gy - 10, x2: GXv(1), y2: gy + 32, stroke: WARN, 'stroke-width': 3 });
      mono(GXv(1), gy - 16, 'SLO 1%', { 'font-size': 14, 'font-weight': 800, fill: WARN, 'text-anchor': 'middle' });
      [0, 2].forEach((p) => mono(GXv(p), gy + 44, p + '%', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
      if (k === 4) { mono(GXv(RATIO), gy + 44, '1.52%', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
        banner(480, 396, 'SLO 1% 초과 — 알림을 보낼 상태', pop(u, 1.8)); } } }

  const quiz = [
    { q: 'http_requests_total{job="api", status=~"5.."}가 남기는 행은 무엇인가?',
      o: ['status가 200이 아닌 6행', 'status가 500인 3행', 'job="api"인 9행 전부'], a: 1,
      why: '=~ 는 정규식이라 "5.."에 맞는 500만 남는다. 200을 빼는 것은 != 이고 그때는 404와 500이 남아 6행이 된다.' },
    { q: '15초마다 수집하는 시계열에 [5m]을 붙이면 시계열마다 샘플이 몇 개 오고, 왜 그런가?',
      o: ['21개, 창의 양 끝이 모두 들어가서', '5개, 1분에 하나씩 대표값을 골라서', '20개, t-5m 정각 샘플은 창 밖이라서'], a: 2,
      why: '창은 왼쪽이 열려 있어 t-300s 샘플은 빠지고 t-285s부터 now까지 20개가 들어온다. [1m]이면 4개다.' },
    { q: 'api-1의 rate가 8.61인데 increase가 2454가 아니라 2583으로 나오는 이유는 무엇인가?',
      o: ['첫 샘플과 끝 샘플의 차이를 창 전체 300초로 늘려 잡기 때문', '마지막 두 샘플만 보기 때문', '카운터가 중간에 재시작됐기 때문'], a: 0,
      why: '샘플 사이 2454는 285초 동안의 증가다. Prometheus는 이를 창 300초로 외삽하므로 2454 × 300/285 ≈ 2583이 된다.' },
    { q: '에러율 1.52%를 만든 PromQL 식은 무엇인가?',
      o: ['topk(3, sum by(instance)(rate(5xx[5m])))', 'sum(rate(5xx[5m])) / sum(rate(전체[5m]))', 'sum by(status)(http_requests_total)'], a: 1,
      why: '5xx 초당 합 0.41을 전체 초당 합 27.18로 나눠야 비율이 된다. topk는 순위를, 절대값 합은 누적 건수를 준다.' },
  ];

  const summary = [
    '메트릭 이름 뒤 { }의 라벨 조건으로 시계열을 고르고, 결과는 시계열마다 지금 값 하나다.',
    '[5m]을 붙이면 15초 간격 샘플 20개가 딸려 오지만 그 묶음은 그래프에 바로 못 올린다.',
    'rate()는 창 안 첫 샘플과 끝 샘플 사이 기울기라서 api-1은 초당 8.61건이 나온다.',
    'sum by(status)로 인스턴스를 접고 5xx를 전체로 나누니 1.52%로 SLO 1%를 넘었다.',
  ];
  const review = [
    { q: '대시보드에 http_requests_total을 그대로 올렸더니 선이 계속 오르기만 한다. 먼저 고칠 것은?',
      o: ['rate(...[5m])로 감싼다', 'sum by(instance)로 묶는다', '창을 [1m]으로 줄인다'], a: 0,
      why: 'Counter 누적값은 커지기만 한다. rate()로 기울기를 뽑아야 api-1의 8.61처럼 지금 초당 몇 건인지가 보인다.' },
    { q: '5xx 알림식을 sum(rate(...{status=~"5.."}[5m])) 하나로만 썼더니 1.52%가 아니라 0.41이 나온다. 빠진 것은?',
      o: ['rate를 irate로 바꾸기', '전체 요청 초당 합으로 나누는 분모', 'topk(3)로 상위만 거르기'], a: 1,
      why: '0.41은 초당 5xx 건수다. 전체 27.18로 나눠야 비율 0.0152가 되고 SLO 1%와 비교할 수 있다.' },
    { q: 'irate 패널이 rate 패널보다 들쭉날쭉하다. 이유는?',
      o: ['irate는 instance 라벨을 지우기 때문', 'irate는 창을 1분으로 줄이기 때문', 'irate는 창의 마지막 두 샘플만 쓰기 때문'], a: 2,
      why: 'api-1에서 rate는 20개 샘플 전체 기울기로 8.61, irate는 끝 두 점만 보고 7.67이 나왔다. 두 점은 순간 출렁임을 그대로 탄다.' },
  ];

  R.page({ title: 'PromQL 결과 들여다보기', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
