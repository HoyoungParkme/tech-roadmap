/* II-2-1 jaeger-query + Storage 읽기 — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, browser, cross, check, meters } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  function boxT(cx, cy, w, h, a, b, o) { o = o || {}; const g = card(cx, cy, w, h, { rx: 10, stroke: o.stroke || INK, sw: o.sw || 2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, b ? -4 : 6, a, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.color || o.stroke || INK, class: o.mono ? 'mono' : null }, g);
    if (b) tx(0, 17, b, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: o.bmono ? 'mono' : null }, g); return g; }
  function idCard(cx, cy, id, o) { o = o || {}; card(cx, cy, 92, 30, { rx: 6, text: id, fs: 14, mono: true, fw: 700, stroke: o.col || INK, color: o.col || INK, fill: o.fill || PANEL, s: o.s, op: o.op }); }

  // ---------- 1. 검색 요청 ----------
  const CH = [['service=payment', 1], ['operation=payment.charge', 1], ['tags={"error":"true"}', 2], ['minDuration=500ms', 2], ['maxDuration=5s', 2], ['start…end = 10분', 3], ['limit=20', 3]];
  function s1(t, c) { const { k, u } = c;
    browser(140, 170, 220, 190, 'Jaeger UI'); pill(140, 220, 'Find Traces', ACC, 1, { fs: 14, fill: ACCBG });
    boxT(720, 170, 190, 80, 'jaeger-query', ':16686  읽기 전용', { bmono: true });
    dbIcon(880, 330, 'storage', { s: 0.75 });
    // 요청 봉투
    const fx = k === 4 ? E(u, 0.3, 1.3) : 0, ex = lerp(420, 630, fx), sc = 1 - fx * 0.55;
    const g = R.G(ex, 200, sc, k === 4 ? 1 - E(u, 1.1, 1.5) : 1);
    el('rect', { x: -130, y: -150, width: 260, height: 300, rx: 12, fill: PANEL, stroke: INK, 'stroke-width': 2 }, g);
    mono(-116, -124, 'GET /api/traces', { 'font-size': 15, 'font-weight': 800, fill: ACC }, g);
    CH.forEach(([s, at], i) => { if (k < at) return; const a = k === at ? pop(u, 0.3 + (i - CH.findIndex((x) => x[1] === at)) * 0.35) : 1;
      card(0, -90 + i * 36, tw(s, 13.5) + 24, 28, { rx: 14, text: s, fs: 13.5, mono: true, fw: 700, stroke: i === 0 ? ACC : INFO, color: i === 0 ? ACC : INFO, fill: i === 0 ? ACCBG : INFOBG, s: a, p: g }); });
    grow(252, 200, 288, 200, k === 0 ? E(u, 0.3, 0.8) : 1, MUT);
    if (k === 0) { grow(555, 170, 622, 170, E(u, 0.8, 1.4), ACC); sub(420, 384, 'UI 버튼이 만드는 요청은 16686으로 간다', fade(u, 1.4), { 'font-size': 14.5, fill: INK, 'font-weight': 700 }); }
    if (k === 1) tx(560, 112, '← 필수', { 'font-size': 14, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.9) });
    if (k === 3) { const x0 = 300, w = 240, a = E(u, 1.2, 2.0);
      el('line', { x1: x0, y1: 384, x2: x0 + w, y2: 384, stroke: MUT, 'stroke-width': 2 });
      el('rect', { x: x0 + w * 0.3, y: 374, width: w * 0.4 * a, height: 20, rx: 4, fill: ACC, opacity: 0.8 });
      mono(x0 + w * 0.3, 410, '08:26:40', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.6) });
      mono(x0 + w * 0.7, 410, '08:36:40 UTC', { 'font-size': 13.5, 'text-anchor': 'start', fill: ACC, opacity: fade(u, 1.8) });
      mono(720, 300, '1699000000000000 µs', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700, opacity: fade(u, 0.8) });
      mono(720, 322, '= 2023-11-03 08:26:40 UTC', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, 'font-weight': 700, opacity: fade(u, 1.0) }); }
    if (k === 4) { boxT(720, 60, 170, 46, 'collector', '쓰기 담당', { stroke: OFF, color: MUT, op: fade(u, 1.2) });
      cross(720, 112, 10, pop(u, 1.6)); grow(815, 170, 850, 280, E(u, 1.6, 2.2), ACC);
      tx(520, 390, '필터 7개가 storage 쿼리의 재료가 된다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); } }

  // ---------- 2. 인덱스 조회 ----------
  const IX = [['service_name_index', ['t-9af3', 't-1c02', 't-77be']], ['service_operation_index', ['t-9af3', 't-77be', 't-b410']],
    ['tag_index (error)', ['t-9af3', 't-77be']], ['duration_index', ['t-9af3', 't-77be', 't-5d1a']]];
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { const M = [['service', 'serviceName'], ['operation', 'operationName'], ['tags', 'tags'], ['start / end', 'startTimeMin / Max'], ['minDuration / maxDuration', 'durationMin / Max'], ['limit', 'numTraces']];
      tx(230, 52, 'REST 인자', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: INFO }); tx(700, 52, 'storage 쿼리 객체', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: ACC });
      M.forEach(([a, b], i) => { const y = 90 + i * 52, s = fade(u, 0.2 + i * 0.3);
        mono(230, y + 5, a, { 'font-size': 15, 'text-anchor': 'middle', fill: INFO, 'font-weight': 700, opacity: s });
        grow(380, y, 540, y, E(u, 0.4 + i * 0.3, 0.9 + i * 0.3), MUT);
        mono(700, y + 5, b, { 'font-size': 15, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 0.7 + i * 0.3) }); });
      return; }
    if (k === 1) { // 2023-11-03 하루를 시간 칸으로
      tx(480, 60, '2023-11-03 (UTC) · 칸 하나 = 1시간', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: MUT });
      for (let h = 0; h < 24; h++) { const x = 60 + h * 35, on = h === 8, a = fade(u, 0.1 + h * 0.03);
        el('rect', { x, y: 110, width: 31, height: 90, rx: 4, fill: on ? ACCBG : SOFT, stroke: on ? ACC : GRID, 'stroke-width': on ? 2.5 : 1, opacity: on ? 1 : lerp(1, 0.35, E(u, 1.2, 2.0)) * a });
        if (h % 3 === 0) mono(x + 15, 222, String(h).padStart(2, '0'), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); }
      const x8 = 60 + 8 * 35; el('rect', { x: x8 + 31 * 26.67 / 60, y: 104, width: 31 * 10 / 60 * 2.2, height: 102, rx: 3, fill: ACC, opacity: 0.8 * fade(u, 0.8) });
      mono(x8 + 15, 268, '08:26:40 ~ 08:36:40', { 'font-size': 15, 'text-anchor': 'middle', fill: ACC, 'font-weight': 800, opacity: fade(u, 1.0) });
      tx(480, 330, '창 밖은 아예 읽지 않는다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.8) });
      tx(480, 360, 'ES는 그날의 일별 인덱스만, Cassandra는 그 시간대 인덱스 행만', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.1) });
      return; }
    if (k === 2) { // duration 축과 개수 상한
      const ax = R.axes(80, 90, 520, 60, { x: [0, 6], y: [0, 1], xt: [0, 0.5, 1, 2, 3, 4, 5, 6], xl: 'duration (초)' });
      el('rect', { x: ax.X(0.5), y: 90, width: (ax.X(5) - ax.X(0.5)) * E(u, 0.3, 1.2), height: 60, fill: ACC, opacity: 0.25 });
      mono(ax.X(0.5), 80, '500ms', { 'font-size': 14, fill: ACC, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.5) });
      mono(ax.X(5), 80, '5s', { 'font-size': 14, fill: ACC, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 0.9) });
      tx(760, 90, 'numTraces', { 'font-size': 15, 'font-weight': 800, class: 'mono', 'text-anchor': 'middle' });
      for (let i = 0; i < 24; i++) { const on = i < 20, a = fade(u, 1.0 + i * 0.04);
        el('rect', { x: 680 + (i % 6) * 28, y: 110 + Math.floor(i / 6) * 30, width: 22, height: 22, rx: 4, fill: on ? ACC : PANEL, stroke: on ? ACC : OFF, opacity: a });
        if (!on) cross(691 + (i % 6) * 28, 121 + Math.floor(i / 6) * 30, 6, a); }
      mono(760, 260, '= 20', { 'font-size': 16, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      tx(480, 340, '후보 목록 길이를 20으로 묶는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
      return; }
    // k 3, 4: 인덱스 네 개와 교집합
    const both = ['t-9af3', 't-77be'];
    IX.forEach(([name, ids], j) => { const x = 130 + j * 230;
      mono(x, 70, name, { 'font-size': 13.5, 'font-weight': 800, 'text-anchor': 'middle', fill: MUT });
      el('rect', { x: x - 70, y: 84, width: 140, height: 150, rx: 10, fill: SOFT });
      ids.forEach((id, i) => { const hit = both.includes(id), y = 110 + i * 40, drop = k === 3 ? E(u, 0.3 + j * 0.3 + i * 0.1, 0.7 + j * 0.3 + i * 0.1) : 1;
        idCard(x, lerp(y - 40, y, drop), id, { op: drop * (k === 4 && !hit ? lerp(1, 0.3, E(u, 0.3, 1.0)) : 1), col: k === 4 && hit ? ACC : INK, fill: k === 4 && hit ? ACCBG : PANEL }); }); });
    if (k === 3) tx(480, 290, '본문은 아직 한 줄도 읽지 않았다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
    if (k === 4) { both.forEach((id, i) => { const y = 110 + IX[0][1].indexOf(id) * 40;
        const a = E(u, 0.8 + i * 0.3, 1.6 + i * 0.3); grow(130 + 46, y, lerp(176, 820 - 46, a), y, 1, ACC, { plain: true, op: 0.5 }); });
      boxT(480, 320, 300, 60, '교집합 = 2 traceIDs', 't-9af3 · t-77be', { stroke: ACC, color: ACC, fill: ACCBG, s: pop(u, 1.8), bmono: true }); } }

  // ---------- 3. 본문 조회와 트리 조립 ----------
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { dbIcon(150, 200, 'storage', {});
      ['t-1c02', 't-9af3', 't-77be', 't-b410'].forEach((id, i) => { const y = 110 + i * 46, on = id === 't-9af3' || id === 't-77be';
        el('rect', { x: 260, y: y - 18, width: 260, height: 36, rx: 6, fill: on ? ACCBG : SOFT, stroke: on ? ACC : GRID, 'stroke-width': 1.5, opacity: fade(u, 0.1 + i * 0.1) });
        mono(276, y + 5, id, { 'font-size': 14.5, 'font-weight': 700, fill: on ? ACC : MUT, opacity: fade(u, 0.1 + i * 0.1) });
        tx(504, y + 5, on ? '읽는다' : '안 읽음', { 'font-size': 13.5, fill: on ? ACC : OFF, 'text-anchor': 'end', 'font-weight': 700, opacity: fade(u, 0.8) }); });
      grow(522, 156, 680, 200, E(u, 1.0, 1.6), ACC);
      boxT(780, 200, 180, 60, 'data[0]', 'traceID t-9af3', { mono: true, s: pop(u, 1.7), bmono: true });
      tx(480, 350, 'Cassandra는 traces 파티션, ES는 traceID로 다시 검색', { 'text-anchor': 'middle', 'font-size': 14.5, fill: MUT, 'font-weight': 600, opacity: fade(u, 2.0) });
      return; }
    // 시간 막대: 길이 = duration (시작 위치는 예시)
    const ax = { X: (s) => 330 + s * 450 }; tx(330, 70, 't-9af3', { 'font-size': 15, 'font-weight': 800, class: 'mono' });
    el('line', { x1: ax.X(0), y1: 84, x2: ax.X(1.2), y2: 84, stroke: GRID, 'stroke-width': 1.5 });
    [0, 0.4, 0.8, 1.2].forEach((v) => mono(ax.X(v), 100, v + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    const a1 = k === 1 ? E(u, 0.3, 1.3) : 1;
    mono(40, 150, 'a1  api /checkout', { 'font-size': 14.5, 'font-weight': 700, opacity: k === 1 ? fade(u, 0.2) : 1 });
    el('rect', { x: ax.X(0), y: 136, width: 450 * 1.2 * a1, height: 22, rx: 4, fill: INFO, opacity: 0.85 });
    mono(ax.X(1.2) + 8, 152, '1.2s', { 'font-size': 14, 'font-weight': 800, opacity: k === 1 ? fade(u, 1.3) : 1 });
    if (k === 1) { tx(480, 260, 'references가 비어 있다 → 트리의 뿌리', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
      mono(480, 290, '1200000µs = 1.2초', { 'font-size': 15, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.9) }); }
    if (k >= 2) { const att = k === 2 ? 0 : k === 3 ? E(u, 0.3, 1.3) : 1, y = lerp(300, 196, att), xL = lerp(60, 70, att);
      const err = k >= 3; const xs = ax.X(0.25);
      mono(xL + (k >= 3 ? 24 * att : 0), y + 14, 'c7  payment.charge', { 'font-size': 14.5, 'font-weight': 700, fill: err && att > 0.6 ? BAD : INK, opacity: k === 2 ? fade(u, 0.2) : 1 });
      el('rect', { x: lerp(xs + 60, xs, att), y, width: 450 * 0.82 * (k === 2 ? E(u, 0.3, 1.2) : 1), height: 22, rx: 4, fill: err && att > 0.6 ? BAD : INFO, opacity: 0.85 });
      mono(lerp(xs + 60, xs, att) + 450 * 0.82 + 8, y + 16, '0.82s', { 'font-size': 14, 'font-weight': 800, opacity: k === 2 ? fade(u, 1.2) : 1 });
      if (k === 2) tx(480, 380, '같은 trace의 span이 흩어진 채 함께 온다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) });
      if (k >= 3) { el('path', { d: `M50,158 V${y + 10} H${66}`, fill: 'none', stroke: ACC, 'stroke-width': 2.2, opacity: att });
        if (k === 3) { pill(620, 260, 'CHILD_OF a1', ACC, pop(u, 1.3), { mono: true, fs: 13.5 }); pill(800, 260, 'error=true', BAD, pop(u, 1.7), { mono: true, fs: 13.5 }); }
        sub(ax.X(0.25), 252, k === 3 ? '시작 위치는 예시' : '', 1); } }
    if (k === 4) { const s = pop(u, 0.3); card(480, 330, 620, 110, { rx: 12, stroke: INK, sw: 2, s });
      mono(200, 300, '{ "data": [ t-9af3 … ],', { 'font-size': 15, 'font-weight': 700, opacity: s });
      mono(200, 330, '  "total": 0, "limit": 0, "offset": 0,', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.8) });
      mono(200, 360, '  "errors": null }', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.0) });
      tx(480, 408, '결과 수는 data 길이로 센다 · gRPC 16685는 protobuf', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.6) }); } }

  // ---------- 4. 개수 제한과 페이지 ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 0 || k === 1) { // trace 20개, 각각 span 전체
      for (let i = 0; i < 21; i++) { const col = i % 7, row = Math.floor(i / 7), x = 70 + col * 118, y = 70 + row * 92, last = i === 20;
        const pick = k === 1 && i === 0, a = k === 0 ? fade(u, 0.1 + i * 0.06) : (pick ? 1 : 0.35);
        if (last && k === 1) continue;
        el('rect', { x, y, width: 104, height: 76, rx: 8, fill: pick ? ACCBG : PANEL, stroke: last ? BAD : pick ? ACC : GRID, 'stroke-width': 1.8, 'stroke-dasharray': last ? '5 4' : null, opacity: a });
        if (!last) for (let j = 0; j < 4; j++) el('rect', { x: x + 10 + j * 8, y: y + 14 + j * 14, width: 70 - j * 12, height: 9, rx: 2, fill: j === 0 ? INFO : OFF, opacity: a });
        else { cross(x + 52, y + 38, 14, fade(u, 1.6)); mono(x + 52, y + 98, '21번째', { 'font-size': 13.5, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.6) }); } }
      if (k === 0) tx(480, 360, 'limit=20 · trace마다 span 전체가 온다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.8) });
      else { grow(122, 150, 400, 330, E(u, 0.4, 1.0), ACC); pill(560, 345, 'GET /api/traces/t-9af3', ACC, pop(u, 1.0), { mono: true, fs: 14 }); tx(560, 395, 'trace 하나만 다시 읽는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.5) }); }
      return; }
    if (k === 2) { // from + size 가 1만을 넘으면 거절
      const x0 = 80, w = 800, X = (v) => x0 + w * v / 12000;
      el('rect', { x: x0, y: 150, width: w, height: 40, rx: 6, fill: SOFT, stroke: GRID });
      for (let v = 0; v <= 12000; v += 2000) mono(X(v), 214, v.toLocaleString('en-US'), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
      el('line', { x1: X(10000), y1: 120, x2: X(10000), y2: 200, stroke: BAD, 'stroke-width': 3 });
      mono(X(10000), 110, 'max_result_window 10000', { 'font-size': 14, 'text-anchor': 'middle', fill: BAD, 'font-weight': 800 });
      const p = E(u, 0.4, 1.8), pos = lerp(0, 10000, p), over = pos + 20 > 10000;
      el('rect', { x: X(Math.min(pos, 11000)), y: 156, width: Math.max(4, X(20) - X(0)), height: 28, fill: over ? BAD : ACC });
      mono(480, 270, `from ${Math.round(pos).toLocaleString('en-US')} + size 20`, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: over ? BAD : INK });
      if (u > 1.8) { cross(X(10020) + 14, 170, 12, pop(u, 1.8)); tx(480, 320, '기본 설정에서 거절된다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.9) }); }
      tx(480, 370, 'Jaeger API에는 다음 페이지 인자가 없다 · ES를 직접 볼 때 이야기', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
      return; }
    // k === 3: search_after 커서
    for (let pg = 0; pg < 3; pg++) { const x = 90 + pg * 290, a = pop(u, 0.2 + pg * 0.6);
      card(x + 100, 190, 200, 150, { rx: 10, stroke: pg === 1 ? ACC : INK, sw: 2, s: a });
      tx(x + 100, 140, `${pg + 1}쪽 · 20건`, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, opacity: a });
      for (let j = 0; j < 5; j++) el('rect', { x: x + 24, y: 158 + j * 18, width: 152, height: 10, rx: 2, fill: OFF, opacity: a });
      if (pg < 2) { grow(x + 200, 190, x + 288, 190, E(u, 0.5 + pg * 0.6, 0.9 + pg * 0.6), ACC); } }
    pill(335, 300, 'search_after [1699000123456]', ACC, pop(u, 0.9), { mono: true, fs: 13.5 });
    mono(335, 334, 'startTimeMillis desc', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.1) });
    tx(480, 390, '마지막 값을 커서로 넘겨 이어 받는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }

  // ---------- 5. 느린 검색과 빠른 검색 ----------
  const DAYS = ['10-27', '10-28', '10-29', '10-30', '10-31', '11-01', '11-02', '11-03'];
  function s5(t, c) { const { k, u } = c, wide = k <= 1;
    tx(40, 50, '일별 인덱스 jaeger-span-2023-…', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    DAYS.forEach((d, i) => { const x = 60 + i * 104, on = wide ? true : i === 7, a = k === 0 ? pop(u, 0.2 + i * 0.12) : 1;
      const was = k === 2 && i < 7 ? 1 - E(u, 0.2, 1.0) : 0;
      el('rect', { x, y: 70, width: 92, height: 56, rx: 8, fill: on ? (wide ? BADBG : GOODBG) : (was ? BADBG : SOFT), stroke: on ? (wide ? BAD : GOOD) : GRID, 'stroke-width': 2, opacity: a });
      mono(x + 46, 104, d, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: on ? INK : OFF, opacity: a }); });
    mono(900, 150, wide ? '8개를 뒤진다' : '1개만', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: wide ? BAD : GOOD });
    // 조건 칩
    const chips = wide ? ['service=payment', 'start = 7일 전'] : ['service=payment', 'operation=payment.charge', 'start = 10분 전'];
    if (k === 1) chips.push('req.body.raw="…"'); if (k === 3) chips.push('error=true');
    let cx = 60; chips.forEach((s, i) => { const w = tw(s, 13.5) + 26, bad = s.startsWith('req') || s.includes('7일'), nw = (k === 2 && s.startsWith('operation')) || (k === 3 && s.startsWith('error')) || (k === 1 && s.startsWith('req'));
      pill(cx + w / 2, 190, s, bad ? BAD : nw ? GOOD : INFO, nw ? pop(u, 0.4) : 1, { mono: true, fs: 13.5 }); cx += w + 12; });
    if (k === 1) tx(60, 230, '긴 본문 값은 정확히 같은 값만 맞는다', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.0) });
    // limit 막대: 본문을 읽는 trace 수
    const lim = k === 0 ? 20 : k === 1 ? lerp(20, 1500, E(u, 0.8, 2.0)) : k === 2 ? 1500 : lerp(1500, 20, E(u, 0.4, 1.6));
    tx(60, 290, '본문을 읽는 trace 수 (limit)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    el('rect', { x: 60, y: 304, width: 760, height: 30, rx: 5, fill: SOFT });
    el('rect', { x: 60, y: 304, width: Math.max(4, 760 * lim / 1500), height: 30, rx: 5, fill: lim > 100 ? BAD : GOOD });
    mono(Math.min(60 + 760 * lim / 1500 + 10, 830), 325, Math.round(lim).toLocaleString('en-US'), { 'font-size': 16, 'font-weight': 800, fill: lim > 100 ? BAD : GOOD });
    if (k === 1) tx(480, 380, '1500 = 20의 75배', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: BAD, opacity: fade(u, 2.0) });
    if (k === 2) tx(480, 380, '시간창부터 좁힌다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.2) });
    if (k === 3) banner(480, 384, '인덱스 1개 · 짧은 태그 · limit 20', pop(u, 1.8)); }

  // ---------- 문제 ----------
  const quiz = [
    { q: '/api/traces를 부를 때 빠뜨리면 바로 오류가 나는 인자는 무엇인가?',
      o: ['limit', 'service', 'operation'], a: 1,
      why: 'traceID 없이 검색할 때 service는 필수다. 빠지면 parameter \'service\' is required 오류가 난다.' },
    { q: '네 인덱스 목록에서 t-9af3, t-77be 두 건만 남는 이유는 무엇인가?',
      o: ['두 건만 본문을 먼저 읽어 봤기 때문', '네 조건 모두에 들어 있는 trace만 교집합으로 남기 때문', 'numTraces가 2 이기 때문'], a: 1,
      why: '인덱스는 trace_id 목록만 준다. 네 목록에 모두 있는 두 건만 남기고, 본문은 그다음에 읽는다.' },
    { q: '검색 응답의 total이 0으로 왔다. 맞는 해석은 무엇인가?',
      o: ['결과가 하나도 없다', 'v1 query는 검색 응답에서 total을 채우지 않는다', 'limit을 넘었다'], a: 1,
      why: 'total·limit·offset은 검색 응답에서 0으로 온다. 결과 수는 data 배열 길이로 센다.' },
    { q: '/api/traces에 limit=20을 주면 storage에서 읽는 양은 어떻게 되는가?',
      o: ['trace 20개의 요약만 읽는다', 'trace 20개의 span 전체를 읽는다', '첫 trace의 span 20개만 읽는다'], a: 1,
      why: '검색 API는 찾은 trace마다 span 전체를 돌려준다. 그래서 limit이 곧 본문 읽기 양이다.' },
    { q: '같은 검색의 시간창을 10분에서 7일로 벌리면 ES에서 무엇이 달라지는가?',
      o: ['뒤지는 일별 인덱스가 1개에서 8개로 는다', '결과가 자동으로 20개로 줄어든다', 'query가 Cassandra로 바꿔 묻는다'], a: 0,
      why: 'ES는 기간에 걸리는 일별 jaeger-span 인덱스를 모두 본다. 10/27~11/03이면 8개다.' },
  ];

  const summary = [
    'jaeger-query는 16686에서 조건을 받아 storage를 읽기만 하고, service는 필수다.',
    '먼저 인덱스에서 trace_id 후보만 모으고 교집합으로 줄인 뒤에야 본문을 읽는다.',
    '검색 API는 trace마다 span 전체를 돌려주므로 limit이 곧 읽는 양이다.',
    '시간창이 7일이면 일별 인덱스 8개를 뒤진다. 창과 limit을 좁히는 게 가장 확실하다.',
  ];
  const review = [
    { q: '스크립트가 /api/traces 응답의 total로 결과 수를 세는데 늘 0이다. 어떻게 고치는가?',
      o: ['limit을 1000으로 올린다', 'data 배열 길이로 센다', 'start를 밀리초로 바꾼다'], a: 1,
      why: '검색 응답은 total·limit·offset을 채우지 않는다. 결과는 data에 있으니 그 길이를 쓴다.' },
    { q: 'limit=1500에 7일 창으로 검색했더니 ES가 느려졌다. 먼저 바꿀 것은?',
      o: ['시간창을 좁히고 limit을 20으로 줄인다', 'ES 노드를 두 배로 늘린다', 'collector의 queue-size를 키운다'], a: 0,
      why: '7일 창은 일별 인덱스 8개를, limit 1500은 trace 1500개의 본문을 읽게 한다. 조건을 좁히면 둘 다 줄어든다.' },
    { q: 'ES의 span을 직접 2만 번째부터 넘겨 보려다 거절됐다. 알맞은 방법은?',
      o: ['from을 20000으로 다시 보낸다', 'search_after로 마지막 startTimeMillis를 넘겨 이어 받는다', 'Jaeger API의 offset 인자를 쓴다'], a: 1,
      why: 'from+size가 max_result_window 10000을 넘으면 거절된다. Jaeger API에는 다음 페이지 인자가 없으니 커서로 이어 받는다.' },
  ];

  R.page({ title: 'jaeger-query 읽기 경로', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
