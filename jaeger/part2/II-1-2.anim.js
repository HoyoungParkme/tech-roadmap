/* II-1-2 jaeger-collector (v1 플래그 기준) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, cross, check, lock, clock, meters, axes, line } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;
  const f0 = (v) => Math.round(v).toLocaleString('en-US');

  // ---------- 도우미 ----------
  function spanChip(cx, cy, o) { o = o || {}; el('rect', { x: cx - 12, y: cy - 7, width: 24, height: 14, rx: 4, fill: o.col || ACC, opacity: o.op ?? 1 }); }
  function boxT(cx, cy, w, h, a, b, o) { o = o || {}; const g = card(cx, cy, w, h, { rx: 10, stroke: o.stroke || INK, sw: o.sw || 2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, b ? -4 : 6, a, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.color || o.stroke || INK, class: o.mono ? 'mono' : null }, g);
    if (b) tx(0, 17, b, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT }, g); return g; }
  function paper(x, y, w, h, title, o) { o = o || {}; const op = o.op ?? 1;
    el('path', { d: `M${x},${y} h${w - 18} l18,18 v${h - 18} h${-w} Z`, fill: PANEL, stroke: o.stroke || INK, 'stroke-width': 2, opacity: op });
    mono(x + 12, y + 20, title, { 'font-size': 13.5, 'font-weight': 800, fill: o.tcol || MUT, opacity: op }); }

  // ---------- 1. 수신 포트 ----------
  const CL = [['OTel SDK', 'gRPC'], ['OTel SDK', 'HTTP'], ['jaeger-agent', 'v1'], ['옛 Jaeger 클라이언트', 'thrift']];
  const PT = [['4317', 'OTLP gRPC'], ['4318', 'OTLP HTTP'], ['14250', 'jaeger gRPC'], ['14268', 'thrift HTTP']];
  const PY = [112, 180, 248, 316];
  function s1(t, c) { const { k, u } = c;
    const open = [[], [0], [0, 1], [0, 1, 2, 3], [1, 2, 3]][k];
    el('rect', { x: 470, y: 66, width: 300, height: 300, rx: 14, fill: SOFT, stroke: INK, 'stroke-width': 2.5 });
    tx(620, 92, 'jaeger-collector (v1)', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800 });
    dbIcon(880, 214, 'storage', { s: 0.8 }); grow(772, 214, 838, 214, 1, MUT);
    CL.forEach(([a, b], i) => { const y = PY[i], on = open.includes(i), was = k === 4 && i === 0;
      boxT(120, y, 196, 50, a, b, { stroke: on || was ? INK : GRID, color: on || was ? INK : MUT, fs: 14.5 });
      const newly = on && !([[], [0], [0, 1], [0, 1, 2, 3], [1, 2, 3]][k - 1] || []).includes(i);
      const s = newly ? pop(u, 0.3 + (i - (k === 3 ? 2 : 0)) * 0.35) : 1;
      el('rect', { x: 461, y: y - 12, width: 18, height: 24, rx: 3, fill: on ? ACC : PANEL, stroke: on ? ACC : GRID, 'stroke-width': 2, opacity: on ? s : 1 });
      mono(492, y + 5, PT[i][0], { 'font-size': 15, 'font-weight': 800, fill: on ? ACC : OFF });
      tx(552, y + 5, PT[i][1], { 'font-size': 14, fill: on ? INK : OFF, 'font-weight': 600 });
      if (on) { const g = newly ? E(u, 0.5, 1.2) : 1; el('line', { x1: 218, y1: y, x2: lerp(218, 458, g), y2: y, stroke: ACC, 'stroke-width': 2 });
        if (g > 0.98) for (let j = 0; j < 3; j++) { const ph = (t * 0.7 + j / 3 + i * 0.1) % 1; spanChip(lerp(232, 446, ph), y); } }
      if (was) { el('line', { x1: 218, y1: y, x2: 440, y2: y, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '5 5' });
        const ph = seg(u, 0.3, 1.6), x = ph < 0.6 ? lerp(232, 440, ph / 0.6) : lerp(440, 300, (ph - 0.6) / 0.4); if (ph > 0 && ph < 1) spanChip(x, y, { col: BAD });
        cross(452, y, 10, pop(u, 1.0));
        pill(120, 60, 'connection refused', BAD, pop(u, 1.5), { mono: true, fs: 13.5 });
      } });
    if (k === 0) { tx(620, 214, '열린 포트 0개', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: MUT, opacity: fade(u, 0.4) }); }
    if (k === 3) sub(620, 354, '구버전 클라이언트와 agent 호환', fade(u, 1.6), { 'font-weight': 700, fill: INK });
    if (k === 1 || k === 2) sub(620, 354, k === 1 ? '요즘 SDK의 기본 경로' : 'gRPC를 못 쓰는 클라이언트용', fade(u, 1.2), { 'font-weight': 700, fill: INK });
    if (k === 4) sub(620, 354, 'collector 로그엔 아무것도 없다', fade(u, 2.0), { 'font-weight': 700, fill: BAD }); }

  // ---------- 2. 샘플링 정책·태그 저장 ----------
  const KEYS = ['http.status_code', 'http.method', 'error', 'user_id', 'request_id'];
  function s2(t, c) { const { k, u } = c;
    if (k === 2 || k === 3) { // 정책 두 가지: 동전(확률) 과 토큰 통(초당 상한)
      zone(30, 30, 430, 360, 'default · probabilistic 0.1', { fill: SOFT, color: INK });
      zone(500, 30, 430, 360, 'payment · ratelimiting 5', { fill: SOFT, color: INK });
      // 확률 10%: trace 100개 중 기록되는 것
      for (let i = 0; i < 100; i++) { const cx = 75 + (i % 10) * 34, cy = 82 + Math.floor(i / 10) * 26, keep = i % 10 === 3;
        const a = k === 2 ? fade(u, 0.2 + i * 0.012) : 1, lit = keep && (k === 3 || u > 1.6);
        el('circle', { cx, cy, r: 8, fill: lit ? ACC : PANEL, stroke: lit ? ACC : OFF, 'stroke-width': 1.6, opacity: a }); }
      tx(245, 360, k === 3 ? 'trace 10개 중 1개만 보낸다' : '시작 때 10% 확률로 기록', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: k === 2 ? fade(u, 1.8) : 1 });
      // 초당 5개: 1초마다 칸 5개
      for (let sec = 0; sec < 3; sec++) { const x0 = 548 + sec * 126; tx(x0 + 50, 92, `${sec + 1}초`, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, 'font-weight': 700, class: 'mono' });
        for (let j = 0; j < 8; j++) { const pass = j < 5, a = k === 2 ? fade(u, 0.4 + sec * 0.4 + j * 0.04) : fade(u, 0.2 + sec * 0.3 + j * 0.03);
          el('rect', { x: x0 + 20, y: 112 + j * 30, width: 60, height: 22, rx: 4, fill: pass ? ACC : PANEL, stroke: pass ? ACC : OFF, 'stroke-width': 1.6, opacity: a });
          if (!pass && k === 3) cross(x0 + 50, 123 + j * 30, 6, a); } }
      tx(715, 360, k === 3 ? '초당 5개를 넘지 않는다' : '초당 trace 5개까지', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: k === 2 ? fade(u, 1.8) : 1 });
      return; }
    boxT(110, 150, 170, 64, 'checkout', 'OTel SDK');
    boxT(400, 150, 190, 70, 'jaeger-collector', null, {});
    grow(197, 166, 303, 166, 1, MUT);
    if (k === 0) { const s = E(u, 0.2, 0.9); paper(340, 210 + (1 - s) * 40, 150, 70, 'sampling.json', { op: s });
      grow(398, 206, 398, 188, s, INK, { plain: true });
      grow(303, 132, 197, 132, E(u, 1.0, 1.7), INFO, { dash: '6 5' });
      mono(250, 118, '/api/sampling', { 'font-size': 13.5, 'text-anchor': 'middle', fill: INFO, 'font-weight': 700, opacity: fade(u, 1.4) });
      pill(110, 82, '정책 받음', INFO, pop(u, 1.9), { fs: 13.5 });
      tx(400, 340, 'collector는 정책을 내려 줄 뿐, 고르는 것은 SDK다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) });
      tx(760, 180, '정책 파일', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, 'font-weight': 700 });
      tx(760, 204, '→ SDK로 배포', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, 'font-weight': 700 });
      return; }
    // k === 1: ES 문서 한 건 안의 태그 모양
    grow(497, 150, 560, 150, 1, MUT);
    el('rect', { x: 570, y: 34, width: 370, height: 360, rx: 12, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    mono(586, 58, 'ES 문서 (span 하나)', { 'font-size': 14, 'font-weight': 800, fill: MUT });
    const mv = E(u, 0.8, 1.8);
    tx(590, 92, 'tag 필드', { 'font-size': 14, 'font-weight': 800, fill: ACC }); el('rect', { x: 584, y: 100, width: 342, height: 100, rx: 8, fill: ACCBG, opacity: mv });
    tx(590, 228, 'tags (nested 배열)', { 'font-size': 14, 'font-weight': 800, fill: MUT });
    KEYS.forEach((kk, i) => { const inc = i < 3, y = inc ? lerp(248 + i * 28, 124 + i * 30, mv) : lerp(248 + i * 28, 248 + (i - 3) * 28, mv);
      mono(604, y, inc && mv > 0.5 ? kk : `{key: ${kk}}`, { 'font-size': 14, fill: inc && mv > 0.5 ? ACC : INK, 'font-weight': inc ? 700 : 400 }); });
    tx(110, 300, 'include', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.3) });
    mono(70, 330, 'http.status_code', { 'font-size': 13.5, fill: ACC, opacity: fade(u, 0.4) });
    mono(70, 352, 'http.method', { 'font-size': 13.5, fill: ACC, opacity: fade(u, 0.5) });
    mono(70, 374, 'error', { 'font-size': 13.5, fill: ACC, opacity: fade(u, 0.6) });
    tx(400, 260, '키 하나 = 매핑 필드 하나', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.0) });
    tx(400, 284, '전부 펼치지 않는다', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.1) }); }

  // ---------- 3. 큐와 워커 (sim.py 규칙, 예시 부하) ----------
  function s3(t, c) { const { k, u } = c, b = c.beat.q3, p = (c.prev && c.prev.q3) || b;
    if (k === 3) { // 큐만 키운 경우: 누적 드롭 그래프
      const ax = axes(90, 60, 440, 260, { x: [0, 6], y: [0, 20000], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 10000, 20000], grid: true, xl: '초 (예시 부하)', yl: '버린 span 누적' });
      const A = [[0, 0], [1, 0], [6, 20000]], B = [[0, 0], [4, 0], [6, 8000]];
      line(ax, A, E(u, 0.2, 1.4), BAD); line(ax, B, E(u, 0.8, 2.0), WARN);
      mono(ax.X(6) + 8, ax.Y(20000) + 5, '20,000', { 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.4) });
      mono(ax.X(6) + 8, ax.Y(8000) + 5, '8,000', { 'font-size': 14, 'font-weight': 800, fill: WARN, opacity: fade(u, 2.0) });
      [['큐 4,000 · 1초에 가득', BAD, 0.3], ['큐 16,000 · 4초에 가득', WARN, 0.9], ['그 뒤 둘 다 초당 4,000 드롭', INK, 1.5], ['큐에 담긴 만큼 메모리 증가', BAD, 2.0]].forEach(([s, col, a], i) => {
        const y = 88 + i * 70; card(770, y, 290, 52, { rx: 10, stroke: col, sw: 2, s: pop(u, a) }); tx(770, y + 6, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: col === INK ? INK : col, opacity: fade(u, a + 0.1) }); });
      return; }
    const q = k === 1 ? lerp(0, 3680, E(u, 0.2, 2.2)) : k === 2 ? lerp(3680, 0, E(u, 0.4, 2.2)) : 0;
    const wk = Math.round(tween(p.workers, b.workers, u, 0.6)), lat = tween(p.lat, b.lat, u, 0.6), capR = wk * 1000 / lat;
    tx(30, 40, '예시 부하: 유입 초당 10,000 span · 처리량 = 워커 수 × 1000 / 쓰기 지연(ms)', { 'font-size': 13.5, fill: MUT, 'font-weight': 600 });
    for (let i = 0; i < 5; i++) { const ph = (t * 1.2 + i / 5) % 1; spanChip(lerp(30, 150, ph), 170); }
    // 큐
    const qx = 170, qw = 400, fr = q / b.qsize, col = fr > 0.85 ? BAD : fr > 0.5 ? WARN : ACC;
    tx(qx, 118, '내부 큐', { 'font-size': 15, 'font-weight': 800 }); mono(qx + qw, 118, `queue-size ${f0(b.qsize)}`, { 'font-size': 14, fill: MUT, 'text-anchor': 'end' });
    el('rect', { x: qx, y: 140, width: qw, height: 60, rx: 8, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    for (let i = 1; i < 10; i++) el('line', { x1: qx + i * 40, y1: 140, x2: qx + i * 40, y2: 200, stroke: GRID, 'stroke-width': 1 });
    if (fr > 0.002) el('rect', { x: qx + 3, y: 143, width: (qw - 6) * fr, height: 54, rx: 6, fill: col, opacity: 0.75 });
    mono(qx + qw / 2, 178, `${f0(q)}  (${Math.round(fr * 100)}%)`, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: fr > 0.5 ? PANEL : INK });
    if (k === 1 && u > 2.2) for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; spanChip(qx + 80 + i * 110, 214 + ph * 40, { col: BAD, op: 1 - ph }); }
    // 워커: 점 하나 = 10개
    tx(600, 118, `workers ${wk}`, { 'font-size': 15, 'font-weight': 800, class: 'mono' });
    for (let i = 0; i < Math.round(wk / 10); i++) el('circle', { cx: 612 + (i % 6) * 22, cy: 150 + Math.floor(i / 6) * 24, r: 8, fill: ACC, opacity: k === 2 && i >= 6 ? pop(u, 0.3 + (i - 6) * 0.06) : 1 });
    sub(668, 216, '점 하나 = 워커 10개', 1);
    grow(745, 170, 820, 170, 1, MUT);
    dbIcon(880, 170, null, { stroke: lat > 6 ? BAD : INK, s: 0.8 });
    mono(880, 232, `쓰기 ${Math.round(lat)}ms`, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: lat > 6 ? BAD : INK });
    meters(40, 282, 880, [
      { name: '유입 (예시)', val: '10,000/s' },
      { name: '처리량', val: f0(capR) + '/s', hot: capR < 10000, good: capR >= 10000 },
      { name: '큐 차는 속도', val: capR < 10000 ? '+' + f0(10000 - capR) + '/s' : '0' , hot: capR < 10000 },
      { name: 'spans_dropped (초당)', val: k === 1 ? (u > 2.2 ? '4,000' : '0') : '0', hot: k === 1 && u > 2.2 },
    ], { h: 72 });
    if (k === 1) { mono(qx + qw / 2, 96, `${(E(u, 0.2, 2.2) * 0.92).toFixed(2)}초`, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN });
      if (u > 2.2) banner(480, 392, '1초면 가득 → 그 뒤 초당 4,000개를 버린다', pop(u, 2.2)); }
    if (k === 2) { mono(qx + qw / 2, 96, `${(E(u, 0.4, 2.2) * 1.84).toFixed(2)}초`, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: GOOD });
      banner(480, 392, '먼저 storage 지연 확인, 그다음 워커', pop(u, 1.8)); }
    if (k === 0) sub(370, 228, '처리량이 유입보다 커서 큐가 비어 있다', fade(u, 0.8), { 'font-weight': 700, fill: GOOD }); }

  // ---------- 4. storage 쓰기 ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { boxT(120, 200, 180, 70, 'collector', '워커');
      [['elasticsearch', true], ['cassandra', false], ['opensearch', false]].forEach(([n, on], i) => { const x = 440 + i * 200, s = pop(u, 0.3 + i * 0.3);
        dbIcon(x, 190, null, { stroke: on ? ACC : MUT, fill: on ? ACCBG : PANEL, s });
        mono(x, 262, n, { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: on ? ACC : MUT, opacity: fade(u, 0.4 + i * 0.3) }); });
      grow(212, 200, 380, 200, E(u, 1.4, 2.0), ACC);
      mono(440, 320, 'span-storage.type: elasticsearch', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.8) });
      return; }
    boxT(110, 210, 170, 70, 'collector', '워커');
    const es = [[560, 130, 'es-1'], [560, 290, 'es-2']];
    if (k === 1) { es.forEach(([x, y, n], i) => { dbIcon(x, y, null, { s: pop(u, 0.2 + i * 0.3) * 0.75 }); mono(x + 54, y + 5, n + ':9200', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.3) }); grow(196, 210, x - 40, y, E(u, 0.5 + i * 0.3, 1.1 + i * 0.3), MUT); });
      boxT(320, 82, 190, 44, 'jaeger-writer', null, { mono: true, fs: 14, s: pop(u, 1.0) });
      lock(220, 82, true, WARN, pop(u, 1.2)); mono(220, 118, 'ES_PASSWORD', { 'font-size': 13.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 1.3) });
      [0, 1, 2].forEach((i) => { const s = pop(u, 1.6 + i * 0.2); card(810 + i * 8, 200 + i * 10, 230, 46, { rx: 6, stroke: i === 2 ? ACC : GRID, sw: 2, s }); });
      mono(826, 225, 'prod-jaeger-span-', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 2.0) });
      mono(826, 243, 'YYYY-MM-DD', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 2.0) });
      tx(826, 290, '하루에 인덱스 하나', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, 'font-weight': 700, opacity: fade(u, 2.2) });
      return; }
    es.forEach(([x, y, n]) => { dbIcon(x + 280, y, null, { s: 0.7, stroke: k === 3 && n === 'es-1' ? BAD : INK }); mono(x + 280, y + 52, n, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' }); });
    if (k === 2) { // bulk 주머니
      const n = Math.min(10, Math.floor(E(u, 0.1, 1.6) * 10.99));
      el('rect', { x: 300, y: 160, width: 220, height: 100, rx: 14, fill: PANEL, stroke: INK, 'stroke-width': 2.2 });
      tx(410, 152, 'bulk 요청 (모으는 중)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800 });
      for (let i = 0; i < 10; i++) el('rect', { x: 316 + (i % 5) * 40, y: 178 + Math.floor(i / 5) * 36, width: 30, height: 26, rx: 4, fill: i < n ? ACC : SOFT });
      grow(196, 210, 296, 210, 1, ACC);
      [['5MB 차면', 0.3], ['1000건 차면', 0.6], ['1s 지나면', 0.9]].forEach(([s, a], i) => pill(410 + (i - 1) * 130, 310, s, INFO, pop(u, a), { fs: 13.5 }));
      clock(626, 310, 13, E(u, 0.9, 2.4), INFO);
      grow(522, 210, 790, 140, E(u, 1.7, 2.3), ACC); fly(530, 200, 770, 150, seg(u, 1.8, 2.7), 'flush', { mono: true });
      tx(410, 370, 'bulk workers 10이 나눠 보낸다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) });
      return; }
    // k === 3: 쓰기 실패와 느린 쓰기
    grow(196, 210, 300, 210, 1, MUT);
    el('rect', { x: 300, y: 180, width: 160, height: 60, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 }); tx(380, 216, 'bulk', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800 });
    pill(840, 74, '401 · 403', BAD, pop(u, 0.3), { mono: true, fs: 14 });
    const ph = seg(u, 0.5, 1.4); if (ph > 0 && ph < 1) fly(470, 200, 780, 136, ph, 'batch', { fill: INK, mono: true });
    cross(790, 136, 14, pop(u, 1.4));
    for (let i = 0; i < 5; i++) { const fall = E(u, 1.5 + i * 0.08, 2.3 + i * 0.08); spanChip(664 + i * 18, lerp(160, 335, fall), { col: BAD, op: 1 - fall * 0.4 }); }
    el('path', { d: 'M640,320 L650,370 H770 L780,320', fill: 'none', stroke: BAD, 'stroke-width': 2.5, opacity: fade(u, 1.4) });
    tx(710, 395, '버림 · 재시도 없음', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.8) });
    // 느린 쓰기 → 큐가 찬다
    tx(110, 300, 'save_latency ↑', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: WARN, class: 'mono', opacity: fade(u, 1.0) });
    el('rect', { x: 40, y: 320, width: 140, height: 26, rx: 5, fill: PANEL, stroke: INK, 'stroke-width': 1.8 });
    el('rect', { x: 43, y: 323, width: 134 * E(u, 1.2, 2.6), height: 20, rx: 4, fill: WARN, opacity: 0.8 });
    tx(110, 372, '워커가 묶여 큐가 찬다', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.0) }); }

  // ---------- 5. 수평 확장 ----------
  function s5(t, c) { const { k, u } = c, h = c.beat.hpa, ph = (c.prev && c.prev.hpa) || h;
    const hp = pop(k === 0 ? u : 3, 0.2); boxT(420, 46, 330, 50, 'HorizontalPodAutoscaler', null, { mono: true, fs: 14.5, stroke: INFO, color: INFO, fill: INFOBG, s: hp });
    boxT(90, 220, 140, 60, '로드밸런서', null, { fs: 14.5 });
    zone(300, 96, 240, 290, 'Deployment jaeger-collector', { fill: SOFT, stroke: k === 1 ? INFO : 'none', sw: 2.5 });
    if (k === 1) { grow(420, 72, 420, 104, E(u, 0.3, 1.0), INFO); mono(560, 92, 'scaleTargetRef', { 'font-size': 13.5, fill: INFO, 'font-weight': 700, opacity: fade(u, 0.8) }); }
    const n = h.n, cpu = h.cpu == null ? null : tween(ph.cpu, h.cpu, u, 1.0);
    for (let i = 0; i < n; i++) { const y = 162 + i * 80, isNew = i >= ph.n && k > 0, s = isNew ? pop(u, 0.4) : 1;
      const g = R.G(420, y, s); el('rect', { x: -100, y: -30, width: 200, height: 62, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 }, g);
      mono(-86, -8, 'collector-' + (i + 1), { 'font-size': 14, 'font-weight': 700 }, g);
      const v = cpu == null ? 100 : cpu, col = cpu == null || v > 70 ? BAD : GOOD;
      el('rect', { x: -86, y: 6, width: 120, height: 14, rx: 3, fill: SOFT }, g); el('rect', { x: -86, y: 6, width: 120 * Math.min(1, v / 100), height: 14, rx: 3, fill: col }, g);
      mono(42, 19, cpu == null ? '과부하' : Math.round(v) + '%', { 'font-size': 13.5, 'font-weight': 800, fill: col }, g);
      el('line', { x1: 160, y1: 220, x2: 318, y2: y, stroke: GRID, 'stroke-width': 2 }); }
    // 목표선 표시
    if (cpu != null) tx(420, 408, `평균 CPU ${Math.round(cpu)}% (예시) · 목표 70%`, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: cpu > 70 ? BAD : GOOD });
    dbIcon(840, 220, 'storage', {});
    for (let i = 0; i < n; i++) el('line', { x1: 522, y1: 162 + i * 80, x2: 790, y2: 220, stroke: GRID, 'stroke-width': 2 });
    if (k === 0) tx(700, 330, 'collector 1대가 다 받고 있다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.0) });
    if (k === 2) mono(700, 330, 'minReplicas 2 · maxReplicas 10', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: INFO, opacity: fade(u, 0.6) });
    if (k === 3) { mono(700, 120, 'ceil(2 × 95 / 70) = 3', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: INFO, opacity: fade(u, 0.2) }); }
    if (k === 4) { const s = fade(u, 0.3);
      el('line', { x1: 760, y1: 130, x2: 920, y2: 130, stroke: BAD, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: s });
      tx(840, 116, 'storage 쓰기 한도', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: s });
      const g = R.G(640, 250, pop(u, 1.0)); el('rect', { x: -60, y: -24, width: 120, height: 48, rx: 10, fill: PANEL, stroke: MUT, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g); mono(0, 6, '+1대', { 'font-size': 15, 'font-weight': 800, fill: MUT, 'text-anchor': 'middle' }, g);
      tx(700, 330, '더 늘려도 저장량은 그대로', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.6) });
      tx(700, 354, 'storage를 함께 늘린다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); } }

  // ---------- 문제 ----------
  const quiz = [
    { q: 'SDK는 4317로 보내는데 collector에 그 리스너가 없을 때 나타나는 증상은 무엇인가?',
      o: ['collector 로그에 거부된 span이 쌓인다', 'SDK 쪽에서 연결이 거부되고 collector에는 흔적이 없다', 'span이 14268로 자동 우회한다'], a: 1,
      why: '열리지 않은 포트는 연결 자체가 안 된다. 그래서 collector 쪽에는 남는 것이 없고 SDK 로그에만 connection refused가 남는다.' },
    { q: 'sampling.strategies-file의 정책은 어디에서 적용되는가?',
      o: ['collector가 받은 span을 버릴 때', 'storage가 쓰기 직전에', 'SDK가 trace를 시작할 때'], a: 2,
      why: 'collector는 정책을 /api/sampling으로 내려 줄 뿐이다. 기록 여부는 SDK가 정하므로 collector가 받는 양부터 줄어든다.' },
    { q: '예시 부하에서 쓰기 지연이 5ms에서 10ms로 늘면 무엇이 일어나는가?',
      o: ['처리량이 6,000/s로 떨어져 1초 만에 큐 4,000이 차고 초당 4,000개를 버린다', '처리량은 그대로고 응답만 느려진다', '큐가 자동으로 두 배가 된다'], a: 0,
      why: '워커 60개 × 1000 / 10ms = 6,000/s다. 유입 10,000/s 와의 차이 4,000/s가 쌓이다 큐가 차면 그대로 버려진다.' },
    { q: 'ES bulk 쓰기가 403으로 실패하면 그 span은 어떻게 되는가?',
      o: ['다시 큐에 들어가 재시도된다', '로그만 남고 버려진다', 'query가 대신 저장한다'], a: 1,
      why: 'v1 collector는 실패한 쓰기를 다시 큐에 넣지 않는다. 그래서 권한·인증 문제는 곧바로 trace 유실이 된다.' },
    { q: '2대가 평균 CPU 95%이고 목표가 70%일 때 HPA가 정하는 대수는 몇 대인가?',
      o: ['2대', '3대', '10대'], a: 1,
      why: 'ceil(2 × 95 / 70) = ceil(2.71) = 3이다. 3대가 나눠 받으면 평균은 약 63%가 된다.' },
  ];

  const summary = [
    'collector는 OTLP 4317·4318과 옛 14250·14268으로 받고, 안 연 포트로 온 span은 사라진다.',
    '샘플링 정책은 collector가 SDK에 내려 주고, 기록할 trace는 SDK가 고른다.',
    '쓰기가 느려 처리량이 유입보다 작으면 큐가 차고, 그 뒤로는 차이만큼 버린다.',
    '큐만 키우면 차는 시간만 늦춘다. 쓰기 지연과 워커, 대수, storage 용량을 같이 본다.',
  ];
  const review = [
    { q: '새벽마다 spans_dropped_total이 오르는데 그 시각 ES의 save_latency도 두 배가 된다. 먼저 손댈 곳은?',
      o: ['queue-size를 네 배로 늘린다', 'ES 쓰기가 느려진 원인을 찾는다', '샘플링 확률을 100%로 올린다'], a: 1,
      why: '쓰기 지연이 두 배면 처리량이 반으로 준다. 큐를 키우면 차는 시간만 늦어지고 드롭 속도는 같다.' },
    { q: 'collector를 10대로 늘렸는데 저장되는 span 수가 그대로다. 가장 그럴듯한 이유는?',
      o: ['storage 쓰기 한도에 이미 닿았다', 'HPA의 maxReplicas가 너무 크다', 'OTLP 4318이 꺼져 있다'], a: 0,
      why: 'collector는 stateless라 받는 양은 늘지만 결국 storage가 받아 써야 한다. 한도에 닿으면 병목이 storage로 옮겨 갈 뿐이다.' },
    { q: 'payment 서비스 trace가 초당 5개 넘게 보이지 않는다. 이 동작을 만든 설정은?',
      o: ['es.tags-as-fields.include', 'sampling.json의 ratelimiting 5', 'collector.num-workers 60'], a: 1,
      why: 'ratelimiting의 param 5는 초당 기록할 trace 수다. SDK가 이 정책을 받아 trace 시작 때 고른다.' },
  ];

  R.page({ title: 'jaeger-collector 쓰기 경로', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
