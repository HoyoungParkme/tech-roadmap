/* V-1-2 샘플링 전략 (head vs tail) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, clock, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // 페이지의 예시 트레이스 12개 (head: 10% 확률이 우연히 남긴 것)
  const TR = [['t01', 'ok', 42, 0], ['t02', 'ok', 55, 1], ['t03', 'err', 120, 0], ['t04', 'ok', 31, 0], ['t05', 'slow', 940, 0], ['t06', 'ok', 60, 0],
    ['t07', 'ok', 47, 0], ['t08', 'err', 210, 1], ['t09', 'ok', 50, 0], ['t10', 'ok', 38, 0], ['t11', 'slow', 1520, 0], ['t12', 'ok', 44, 0]].map(([id, kind, lat, head]) => ({ id, kind, lat, head: !!head }));
  const KC = { ok: [INK, SOFT], slow: [WARN, WARNBG], err: [BAD, BADBG] };
  const tailKeep = (t) => t.kind !== 'ok' || t.id === 't02';
  // 트레이스 칩: o.kept true(보존)/false(폐기)/undefined(아직 모름)
  function chip(cx, cy, tr, o) { o = o || {}; const [st, bg] = KC[tr.kind], gone = o.kept === false, g = R.G(cx, cy, o.s, o.op ?? 1);
    el('rect', { x: -31, y: -24, width: 62, height: 48, rx: 7, fill: gone ? PANEL : o.kept ? bg : PANEL, stroke: gone ? OFF : st, 'stroke-width': o.kept ? 3 : 1.8, 'stroke-dasharray': gone ? '4 3' : null }, g);
    tx(0, -3, tr.id, { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, class: 'mono', fill: gone ? OFF : st, 'text-decoration': gone ? 'line-through' : null }, g);
    tx(0, 16, o.note || (tr.lat + 'ms'), { 'text-anchor': 'middle', 'font-size': 13.5, class: 'mono', fill: gone ? OFF : MUT }, g); }
  function row12(x, y, o) { o = o || {}; TR.forEach((t, i) => chip(x + i * 74, y, t, { kept: o.kept ? o.kept(t, i) : undefined, s: o.s ? o.s(i) : 1, op: o.op ? o.op(i) : 1 })); }
  const fmt = (v) => Math.round(v).toLocaleString('en-US');

  // 1. 왜 샘플링인가 — 전량 저장 규모
  function s1(t, c) { const { k, u } = c;
    if (k <= 1) { // 입력 세 개와 곱
      const IN = [['요청 / 초', '20,000'], ['span / trace', '25'], ['bytes / span', '1,500']];
      IN.forEach(([n, v], i) => { const x = 40 + i * 210, sc = k === 0 ? pop(u, 0.2 + i * 0.4) : 1;
        card(x + 95, 80, 190, 74, { rx: 10, stroke: k === 0 ? ACC : GRID, sw: 2, s: sc });
        tx(x + 16, 66, n, { 'font-size': 13.5, fill: MUT, 'font-weight': 600, opacity: sc > 0.3 ? 1 : 0 });
        mono(x + 16, 100, v, { 'font-size': 24, 'font-weight': 800, opacity: sc > 0.3 ? 1 : 0 });
        if (i < 2) mono(x + 202, 88, '×', { 'font-size': 20, fill: MUT, 'text-anchor': 'middle', opacity: sc }); });
      if (k === 0) { // 요청 하나가 span 25개로 쪼개진다
        const sp = E(u, 1.4, 2.4); el('circle', { cx: 750, cy: 260, r: 16 * (1 - sp) + 0.1, fill: ACC });
        for (let i = 0; i < 25; i++) { const tx0 = 750 + ((i % 5) - 2) * 30 * sp, ty0 = 260 + (Math.floor(i / 5) - 2) * 26 * sp; if (sp > 0) el('rect', { x: tx0 - 11, y: ty0 - 8, width: 22, height: 16, rx: 3, fill: ACC, opacity: 0.85 }); }
        tx(750, 360, '요청 1건 = span 25개', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) });
        tx(80, 200, '초당 20,000번 이런 일이 일어난다', { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
      const OUT = [['초당 span', 500000, '', 0.2], ['초당 데이터', 750, ' MB', 0.8], ['하루 원시 데이터', 65, ' TB', 1.4]];
      OUT.forEach(([n, v, unit, a], i) => { const y = 180 + i * 72, g = E(u, a, a + 0.8);
        tx(60, y + 6, n, { 'font-size': 15, fill: MUT, 'font-weight': 600, opacity: fade(u, a) });
        mono(300, y + 8, (i === 2 ? '약 ' : '') + fmt(v * g) + unit, { 'font-size': 26, 'font-weight': 800, fill: i === 2 ? BAD : INK, opacity: fade(u, a) });
        hbar(560, y - 6, 340, v * g, v, { h: 20, col: i === 2 ? BAD : ACC, label: false, u: 1 }); });
      tx(560, 400, '750 MB × 86,400초 = 64.8 TB', { 'font-size': 14, class: 'mono', fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 2) { // 세 가지 문제
      const P = ['저장 비용 폭발', 'ingest 큐가 병목', '99%는 아무도 안 본다'];
      P.forEach((s, i) => { const x = 40 + i * 300, sc = pop(u, 0.2 + i * 0.5);
        card(x + 135, 200, 270, 300, { rx: 12, stroke: i < 2 ? BAD : GRID, sw: 2, s: sc });
        tx(x + 20, 84, s, { 'font-size': 17, 'font-weight': 800, fill: i < 2 ? BAD : INK, opacity: fade(u, 0.3 + i * 0.5) }); });
      // 디스크 막대가 넘친다
      const d = E(u, 0.4, 1.6); for (let j = 0; j < 6; j++) { const f = clamp(d * 6 - j); el('rect', { x: 100, y: 300 - j * 30, width: 150, height: 26 * f, rx: 4, fill: j >= 5 ? BAD : OFF, opacity: f }); }
      // 큐가 막힌다
      for (let j = 0; j < 9; j++) el('rect', { x: 370 + (j % 3) * 50, y: 150 + Math.floor(j / 3) * 52, width: 44, height: 44, rx: 6, fill: WARN, opacity: 0.85 * fade(u, 0.9 + j * 0.08) });
      tx(475, 330, '백엔드가 받아 주지 못한다', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 1.7) });
      // 100칸 중 1칸
      for (let j = 0; j < 100; j++) { const cx = 662 + (j % 10) * 23, cy = 120 + Math.floor(j / 10) * 23; el('rect', { x: cx, y: cy, width: 19, height: 19, rx: 3, fill: j === 37 ? ACC : SOFT, opacity: fade(u, 1.3 + j * 0.005) }); }
      return; }
    // 목표: 사건은 남기고 잡음은 줄인다
    tx(40, 60, 'keep_signal', { 'font-size': 17, 'font-weight': 800, class: 'mono', fill: GOOD });
    tx(40, 220, 'drop_noise', { 'font-size': 17, 'font-weight': 800, class: 'mono', fill: MUT });
    const sig = TR.filter((x) => x.kind !== 'ok'), noise = TR.filter((x) => x.kind === 'ok');
    sig.forEach((x, i) => chip(220 + i * 80, 60, x, { kept: true, s: pop(u, 0.2 + i * 0.15) }));
    tx(560, 66, '에러·느린 트레이스는 반드시 보존', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.9) });
    noise.forEach((x, i) => { const sh = E(u, 1.2, 2.0); chip(220 + i * 80, 220, x, { kept: i === 0 ? true : sh > 0.5 ? false : undefined, s: i === 0 ? 1 : lerp(1, 0.8, sh) }); });
    tx(220, 300, '평범한 정상 트레이스는 비율로 줄인다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) });
    tx(480, 380, '이 두 줄을 코드로 옮긴 것이 head / tail 샘플링이다', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 2.1) }); }

  // 2. Head sampling — 시작 때 SDK 가 결정
  function s2(t, c) { const { k, u } = c;
    if (k === 2) { // ParentBased: 부모의 sampled 플래그를 따른다
      [['01', true], ['00', false]].forEach(([flag, on], r) => { const y = 110 + r * 150;
        tx(40, y - 46, on ? 'root가 남기기로 한 trace' : 'root가 버리기로 한 trace', { 'font-size': 15, 'font-weight': 700, fill: on ? GOOD : MUT, opacity: fade(u, 0.2 + r * 0.8) });
        ['서비스 A (root)', '서비스 B', '서비스 C'].forEach((n, i) => { const x = 120 + i * 280, g = seg(u, 0.2 + r * 0.8 + i * 0.25, 0.5 + r * 0.8 + i * 0.25);
          card(x, y, 190, 54, { rx: 10, stroke: on ? GOOD : OFF, sw: 2, fill: on ? GOODBG : PANEL, text: n, fs: 15, s: g > 0 ? 1 : 0.001, color: on ? INK : MUT });
          if (i < 2) { grow(x + 97, y, x + 183, y, seg(u, 0.4 + r * 0.8 + i * 0.25, 0.7 + r * 0.8 + i * 0.25), on ? GOOD : OFF);
            mono(x + 140, y - 12, '…-' + flag, { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', fill: on ? GOOD : MUT, opacity: fade(u, 0.5 + r * 0.8 + i * 0.25) }); } });
        mono(900, y + 44, on ? 'RECORD_AND_SAMPLE' : 'DROP', { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'end', fill: on ? GOOD : MUT, opacity: fade(u, 1.6 + r * 0.3) }); });
      tx(480, 400, 'traceparent 끝 플래그를 따르므로 trace가 반쪽 나지 않는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) }); return; }
    if (k === 3) { // TracerProvider 에 꽂는다
      zone(300, 60, 360, 130, 'TracerProvider(sampler=…)', { fill: ACCBG, stroke: ACC, sw: 2, color: ACC, op: fade(u, 0.1) });
      card(480, 140, 300, 46, { rx: 8, text: 'ParentBased(root=Ratio(0.10))', fs: 14.5, mono: true, stroke: INK, s: pop(u, 0.4) });
      mono(480, 236, 'trace.set_tracer_provider(provider)', { 'font-size': 14.5, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 0.9) });
      ['checkout', 'payment', 'inventory'].forEach((n, i) => { const x = 220 + i * 260; grow(480, 252, x, 312, seg(u, 1.2 + i * 0.2, 1.6 + i * 0.2), MUT);
        pill(x, 336, 'tracer · ' + n, INK, pop(u, 1.5 + i * 0.2), { fs: 14, mono: true }); });
      tx(480, 400, '이제부터 만드는 모든 trace에 같은 규칙이 걸린다', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 2.1) }); return; }
    if (k === 4) { // 결정은 시작 순간
      const x0 = 120, x1 = 840, y = 170, g = E(u, 0.3, 2.0);
      el('line', { x1: x0, y1: y + 60, x2: x1, y2: y + 60, stroke: GRID, 'stroke-width': 2 });
      el('rect', { x: x0, y: y - 20, width: (x1 - x0) * g, height: 40, rx: 6, fill: SOFT, stroke: INK, 'stroke-width': 2 });
      mono(x0 + 14, y + 6, "span 'checkout'", { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.3) });
      el('path', { d: `M${x0},${y - 62} l14,18 l-14,18 l-14,-18 z`, fill: ACC, opacity: fade(u, 0.2) });
      tx(x0 + 24, y - 38, '여기서 남길지 결정', { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.4) });
      tx(x0, y + 90, '시작', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' });
      tx(x1, y + 90, '끝', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      if (u > 2.0) { card(x1 - 70, y - 50, 120, 34, { rx: 17, fill: BADBG, stroke: BAD, text: '결과: 에러', fs: 14, color: BAD, s: pop(u, 2.0) }); }
      tx(480, 340, '성공인지 실패인지는 끝나야 안다. 결정은 그보다 먼저 끝났다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    // k0, k1, k5: 12건이 SDK 샘플러를 지난다
    const decided = k === 1 ? u > 1.6 : k === 5;
    row12(74, 330, { kept: (x) => (k === 0 ? (u > 1.6 ? true : undefined) : decided ? x.head : undefined), s: (i) => (k === 0 ? pop(u, 0.3 + i * 0.05) : 1) });
    if (k === 0) { ['TracerProvider', 'TraceIdRatioBased', 'ParentBased'].forEach((n, i) => card(180 + i * 300, 100, 240, 50, { rx: 10, text: n, mono: true, fs: 15, stroke: i ? ACC : INK, s: pop(u, 0.2 + i * 0.3) }));
      tx(480, 210, '아직 샘플러를 끼우지 않았다 · SDK 기본값은 전량 유지', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) }); return; }
    if (k === 1) { // trace_id 수직선과 10% 경계
      const L = 120, W = 720, y = 120, b = E(u, 0.2, 1.0);
      el('rect', { x: L, y: y - 14, width: W, height: 28, rx: 6, fill: SOFT });
      el('rect', { x: L, y: y - 14, width: W * 0.1 * b, height: 28, rx: 6, fill: GOOD, opacity: 0.85 });
      mono(L, y + 38, '0', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); mono(L + W, y + 38, '2^64', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
      mono(L + W * 0.1, y - 24, 'bound = 0.10 × 2^64', { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.8) });
      tx(L, y + 70, 'trace_id 하위 64비트가 bound보다 작으면 남긴다 · 같은 id면 어디서든 같은 결과', { 'font-size': 14.5, opacity: fade(u, 1.0) });
      tx(L, y + 98, '실제 SDK로 무작위 id 100,000개 → 10,059개(10.06%) 남음', { 'font-size': 14, fill: MUT, class: 'mono', opacity: fade(u, 1.3) });
      mono(906, 386, '12건 중 2건', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'end', fill: GOOD, opacity: fade(u, 1.8) }); return; }
    // k5: 빠른 대신 놓친다
    const m = [['메모리', '0'], ['필요한 것', 'SDK 하나'], ['에러 보존', '2건 중 1건']];
    m.forEach(([n, v], i) => { const x = 60 + i * 290, sc = pop(u, 0.2 + i * 0.3);
      card(x + 125, 110, 250, 80, { rx: 10, stroke: i === 2 ? BAD : GRID, sw: 2, s: sc });
      tx(x + 16, 96, n, { 'font-size': 13.5, fill: MUT, 'font-weight': 600, opacity: fade(u, 0.3 + i * 0.3) });
      mono(x + 16, 130, v, { 'font-size': 22, 'font-weight': 800, fill: i === 2 ? BAD : GOOD, opacity: fade(u, 0.3 + i * 0.3) }); });
    if (u > 1.2) { cross(74 + 2 * 74, 330, 20, pop(u, 1.2)); tx(74 + 2 * 74, 390, '에러 t03 유실', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.4) }); }
    tx(480, 236, 't08은 운으로 남았을 뿐이다', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: fade(u, 1.9) }); }

  // 3. Tail sampling — Collector 가 다 모인 뒤 결정
  function s3(t, c) { const { k, u } = c;
    if (k === 5) { // 파이프라인 결선
      const B = [['otlp', 'receivers', INK], ['tail_sampling', 'processors', ACC], ['batch', 'processors', INK], ['otlp/tempo', 'exporters', INK]];
      B.forEach(([n, role, col], i) => { const x = 130 + i * 230, sc = pop(u, 0.2 + i * 0.3);
        card(x, 200, 190, 70, { rx: 10, stroke: col, sw: i === 1 ? 3 : 2, fill: i === 1 ? ACCBG : PANEL, s: sc });
        mono(x, 205, n, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: col, opacity: sc > 0.5 ? 1 : 0 });
        tx(x, 150, role, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.3 + i * 0.3) });
        if (i < 3) grow(x + 97, 200, x + 133, 200, seg(u, 0.5 + i * 0.3, 0.8 + i * 0.3), MUT); });
      dot([[35, 200], [925, 200]], seg(u, 1.4, 2.6), ACC, 7);
      tx(480, 320, 'tail_sampling을 batch 앞에 둬야 정책이 작동한다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
    if (k === 6) { // Collector 두 대로 흩어지면
      [['Collector A', ['t03 · span 1', 't03 · span 2']], ['Collector B', ['t03 · span 3 (ERROR)']]].forEach(([n, sp], i) => { const x = 220 + i * 420;
        zone(x - 170, 90, 340, 170, n, { fill: SOFT, stroke: i ? BAD : GRID, sw: 2 });
        sp.forEach((s, j) => fly(480, 40, x, 150 + j * 40, seg(u, 0.2 + (i * 2 + j) * 0.25, 0.8 + (i * 2 + j) * 0.25), s, { stay: true, fill: s.includes('ERROR') ? BAD : INK, mono: true }));
        tx(x, 300, i ? '조각만 보고 판단' : '에러를 못 봐서 버린다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.6) }); });
      tx(480, 360, 'trace 하나의 span은 모두 같은 Collector로 (loadbalancing exporter · trace_id 기준)', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    // k0~k4: 버퍼 안의 12건과 오른쪽 정책
    zone(30, 50, 520, 260, 'Collector 버퍼 (tail_sampling)', { fill: SOFT, stroke: ACC, sw: 2, color: ACC });
    const keepNow = (x) => (k < 2 ? undefined : (k >= 2 && x.kind === 'err') || (k >= 3 && x.kind === 'slow') || (k >= 4 && x.id === 't02') ? true : k === 4 && u > 1.6 ? false : undefined);
    TR.forEach((x, i) => { const cx = 90 + (i % 6) * 80, cy = 130 + Math.floor(i / 6) * 90, built = k === 0 ? E(u, 0.2 + i * 0.08, 0.9 + i * 0.08) : 1;
      if (k === 0 && built < 1) { for (let j = 0; j < 3; j++) { const a = (i * 3 + j) * 1.7; dot([[cx + Math.cos(a) * 90, cy - 80 + Math.sin(a) * 30], [cx, cy]], built, ACC, 4); } }
      if (built > 0.6) chip(cx, cy, x, { kept: keepNow(x), op: k === 0 ? fade(u, 0.6 + i * 0.08) : 1 }); });
    if (k === 0) { clock(740, 150, 56, E(u, 0.3, 2.4), ACC, null); mono(740, 238, 'decision_wait 10s', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' });
      tx(740, 270, '모든 span이 모일 때까지 기다린다', { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 1.4) });
      tx(40, 360, '이 대기와 버퍼 메모리가 tail의 비용이다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    if (k === 1) { const n = tween(0, 20000, u, 1.2);
      tx(580, 90, '버퍼에 머무는 trace 수', { 'font-size': 15, 'font-weight': 800 });
      mono(580, 130, '2,000 / 초 × 10초', { 'font-size': 16, fill: MUT });
      mono(580, 168, '≈ ' + fmt(n), { 'font-size': 26, 'font-weight': 800, fill: ACC });
      el('rect', { x: 580, y: 190, width: 340, height: 24, rx: 5, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      el('rect', { x: 580, y: 190, width: 340 * n / 100000, height: 24, rx: 5, fill: ACC });
      mono(920, 236, 'num_traces 100,000', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end' });
      tx(580, 280, '기본값: decision_wait 30s', { 'font-size': 14, class: 'mono', opacity: fade(u, 1.6) });
      tx(580, 304, '        num_traces 50000', { 'font-size': 14, class: 'mono', opacity: fade(u, 1.8) });
      tx(40, 360, '기다리는 시간이 길수록, 들어오는 양이 많을수록 메모리가 는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) }); return; }
    const POL = [['keep-errors', 'status_code: ERROR', '100%', BAD], ['keep-slow', 'latency > 500ms', '100%', WARN], ['sample-normal', 'probabilistic 10%', '10%', ACC]];
    POL.forEach(([n, rule, pct, col], i) => { if (i > k - 2) return; const y = 74 + i * 76, sc = i === k - 2 ? pop(u, 0.2) : 1;
      card(745, y + 26, 360, 62, { rx: 10, stroke: col, sw: 2, s: sc });
      mono(580, y + 22, n, { 'font-size': 15, 'font-weight': 800, fill: col });
      mono(580, y + 44, rule, { 'font-size': 13.5, fill: MUT });
      mono(912, y + 32, pct, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'end', fill: col }); });
    const msg = ['', '', '에러 t03 · t08 모두 보존', '느린 t05(940ms) · t11(1520ms) 보존', '정상 8건 중 t02 만 통과 · 12건 중 5건'][k];
    tx(40, 360, msg, { 'font-size': 16, 'font-weight': 800, fill: k === 2 ? BAD : k === 3 ? WARN : INK, opacity: fade(u, 1.0) });
    if (k === 4) tx(40, 390, '신호는 지키고 잡음만 깎는다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8) }); }

  // 4. head + tail 조합
  const STAGE = [['SDK · head', 120], ['memory_limiter', 370], ['tail_sampling', 620], ['Tempo', 850]];
  function lane(k, u, on) { STAGE.forEach(([n, x], i) => { const hot = on === i;
      card(x, 70, i === 3 ? 140 : 200, 50, { rx: 10, text: n, fs: 15, mono: true, stroke: hot ? ACC : GRID, sw: hot ? 3 : 1.5, fill: hot ? ACCBG : PANEL });
      if (i < 3) grow(x + (i === 2 ? 102 : 102), 70, STAGE[i + 1][1] - (i === 2 ? 72 : 102), 70, 1, MUT); }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 5) { // 무엇을 언제
      tx(480, 60, '무엇을 언제 쓰나', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800 });
      [['규모가 작고 단순하다', 'head 만으로 충분', GOOD], ['에러·지연을 100% 남겨야 한다', 'tail 필수 (+ head로 잡음 컷)', ACC], ['트래픽이 폭증한다', 'tail 앞에 memory_limiter', WARN]].forEach(([q, a, col], i) => {
        const y = 120 + i * 90, sc = pop(u, 0.2 + i * 0.4);
        card(270, y + 20, 400, 60, { rx: 30, stroke: GRID, sw: 1.5, text: q, fs: 15, s: sc });
        grow(475, y + 20, 535, y + 20, seg(u, 0.5 + i * 0.4, 0.8 + i * 0.4), col);
        card(720, y + 20, 340, 60, { rx: 10, stroke: col, sw: 2.5, text: a, fs: 15, color: col, s: pop(u, 0.8 + i * 0.4) }); });
      return; }
    lane(k, u, [0, 1, 2, 2, 2][k]);
    if (k === 0) { const REQ = [['/checkout', 1], ['/health', 0], ['/orders', 1], ['/metrics', 0], ['/cart', 1], ['/health', 0]];
      REQ.forEach(([r, keep], i) => { const y = 170 + i * 36, g = seg(u, 0.2 + i * 0.25, 1.2 + i * 0.25);
        mono(40, y + 5, r, { 'font-size': 14.5, 'font-weight': 700, fill: keep ? INK : MUT });
        if (keep) grow(150, y, lerp(150, 560, g), y, g, ACC); else if (g > 0.3) { tx(160, y + 5, 'span을 만들지 않는다', { 'font-size': 13.5, fill: MUT }); } });
      card(760, 250, 300, 90, { rx: 10, stroke: ACC, sw: 2, text: 'TraceIdRatioBased(1.0)\n잡음 경로만 제외', fs: 15, s: pop(u, 1.6) }); return; }
    if (k === 1) { const m = E(u, 0.2, 1.8) * 0.9; el('rect', { x: 300, y: 150, width: 140, height: 220, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
      el('rect', { x: 304, y: 366 - 212 * m, width: 132, height: 212 * m, rx: 8, fill: m > 0.85 ? WARN : ACC, opacity: 0.8 });
      el('line', { x1: 290, y1: 154, x2: 450, y2: 154, stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      mono(460, 160, 'limit_mib: 1024', { 'font-size': 15, 'font-weight': 800, fill: BAD });
      mono(460, 200, 'check_interval: 1s', { 'font-size': 15, opacity: fade(u, 0.6) });
      tx(460, 260, '넘치면 받지 않고 거부한다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.4) });
      tx(460, 290, 'tail 버퍼가 폭주해도 Collector는 산다', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.8) }); return; }
    if (k === 2) { const w = tween(10, 8, u, 1.2);
      clock(380, 250, 80, w / 10, ACC, null); mono(380, 362, 'decision_wait ' + w.toFixed(0) + 's', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle' });
      tx(520, 230, 'head가 잡음을 미리 쳐냈다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6) });
      tx(520, 260, '버퍼 부담이 줄어 10s에서 8s로 당긴다', { 'font-size': 15, opacity: fade(u, 1.2) }); return; }
    if (k === 3) { TR.filter((x) => x.kind !== 'ok').forEach((x, i) => chip(220 + i * 110, 240, x, { kept: true, s: pop(u, 0.2 + i * 0.2) }));
      tx(480, 320, 'ERROR와 500ms 초과는 조합해도 여전히 100%', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) }); return; }
    // k4: baseline 10% → 5%
    const p = tween(10, 5, u, 1.2);
    tx(120, 190, '정상 트레이스 보존 비율', { 'font-size': 15, 'font-weight': 700 });
    hbar(120, 210, 600, p, 10, { h: 30, col: ACC, text: p.toFixed(0) + '%' });
    tx(120, 300, 'head가 이미 걸러 줬으니 기준선을 더 낮춘다', { 'font-size': 15, opacity: fade(u, 1.4) }); }

  // 5. 실무 함정 — 비율 보정
  function s5(t, c) { const { k, u } = c;
    if (k === 3) { // spanmetrics 를 샘플링 앞에
      const N = [['otlp', 120, INK], ['spanmetrics', 340, GOOD], ['tail_sampling', 580, ACC], ['Tempo', 820, INK]];
      N.forEach(([n, x, col], i) => { card(x, 130, 180, 52, { rx: 10, text: n, mono: true, fs: 15, stroke: col, sw: 2, s: pop(u, 0.2 + i * 0.2) });
        if (i < 3) grow(x + 92, 130, N[i + 1][1] - 92, 130, seg(u, 0.4 + i * 0.2, 0.7 + i * 0.2), MUT); });
      grow(340, 158, 340, 250, seg(u, 1.2, 1.6), GOOD); card(340, 280, 200, 52, { rx: 10, text: 'Prometheus', fs: 15, stroke: GOOD, sw: 2, s: pop(u, 1.5) });
      mono(370, 214, '요청 수 50,000 (100%)', { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 1.6) });
      mono(600, 214, 'trace는 샘플링', { 'font-size': 14, fill: MUT, opacity: fade(u, 1.6) });
      tx(480, 380, '세는 일은 버리기 전에 한다 · 보정이 필요 없다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    if (k === 4) { ['확률 샘플링엔 비율 보정 필수', 'tail은 decision_wait만큼 지연·메모리', '같은 trace의 span은 같은 Collector로', '정책은 최소로, 복잡도가 곧 비용'].forEach((s, i) => {
        const y = 90 + i * 70; card(480, y, 560, 54, { rx: 10, stroke: GRID, sw: 1.5, s: pop(u, 0.2 + i * 0.35) });
        check(230, y, 10, pop(u, 0.4 + i * 0.35)); tx(256, y + 6, s, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.35) }); }); return; }
    // k0~k2: 실제 50,000 · 저장 5,000 · 보정
    const X = 200, W = 640, max = 50000;
    tx(40, 120, '실제 요청', { 'font-size': 15, 'font-weight': 700 }); hbar(X, 104, W, 50000, max, { h: 26, col: OFF, text: '50,000' });
    tx(40, 200, '저장된 trace', { 'font-size': 15, 'font-weight': 700, opacity: k === 0 ? fade(u, 0.6) : 1 });
    hbar(X, 184, W, 5000, max, { h: 26, col: ACC, text: '5,000', u: k === 0 ? E(u, 0.6, 1.4) : 1 });
    mono(X, 70, 'SAMPLE_RATE = 0.10', { 'font-size': 16, 'font-weight': 800, fill: INFO });
    if (k === 0) return;
    const est = k === 1 ? 5000 : tween(5000, 50000, u, 1.4);
    tx(40, 290, '대시보드가 보는 값', { 'font-size': 15, 'font-weight': 700 });
    hbar(X, 274, W, est, max, { h: 26, col: k === 1 ? BAD : GOOD, text: fmt(est) });
    if (k === 1) tx(X, 350, '저장된 수를 그대로 쓰면 실제의 1/10로 보고된다', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.8) });
    else mono(X, 350, 'weight = 1 / 0.10 = 10.0 → 5,000 × 10 = 50,000', { 'font-size': 15, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.8) }); }

  const quiz = [
    { q: '초당 2만 요청, trace 당 25 span, span 당 1,500B일 때 하루 원시 데이터는 얼마인가?',
      o: ['약 6.5 TB', '약 650 TB', '약 65 TB'], a: 2,
      why: '500,000 span/s × 1,500B = 750MB/s이고, 하루 86,400초를 곱하면 64.8TB다.' },
    { q: 'head 샘플링이 에러 trace를 놓칠 수 있는 이유는 무엇인가?',
      o: ['root span이 시작될 때 결과를 모른 채 결정하기 때문', 'Collector 메모리가 모자라기 때문', 'trace_id가 에러 때 바뀌기 때문'], a: 0,
      why: '시작 순간 trace_id로 확률 결정을 내리므로 이 요청이 실패할지 모른다. 예시 12건에서 에러 t03이 그렇게 사라졌다.' },
    { q: 'tail_sampling이 초당 2,000개 trace를 decision_wait 10s로 다룰 때 버퍼에 머무는 trace는 대략 몇 개인가?',
      o: ['2,000개', '20,000개', '100,000개'], a: 1,
      why: '2,000 × 10 = 20,000이다. num_traces 100000은 그 다섯 배 여유다.' },
    { q: 'head와 tail을 조합할 때 SDK(head) 쪽이 맡는 일은 무엇인가?',
      o: ['/health · /metrics 같은 잡음 경로를 미리 빼기', '에러 trace를 100% 고르기', '느린 trace를 500ms 기준으로 고르기'], a: 0,
      why: 'head는 비율을 거의 1.0으로 두고 잡음만 쳐낸다. 에러·지연 판단은 다 모인 뒤 tail이 한다.' },
    { q: '10%로 샘플링한 저장 trace가 5,000건이다. 실제 요청 수를 가장 바르게 추정한 것은?',
      o: ['5,000건', '50,000건', '500건'], a: 1,
      why: '가중치 1 / 0.10 = 10을 곱해 50,000건으로 되돌린다. 더 나은 길은 spanmetrics로 샘플링 전에 세는 것이다.' },
  ];

  const summary = [
    '초당 2만 요청을 전부 저장하면 하루 약 65TB가 쌓이고, 그중 99%는 아무도 보지 않는다.',
    'head 샘플링은 시작 때 trace_id로 정해 빠르지만, 에러 trace도 확률로 버린다.',
    'tail 샘플링은 다 모인 뒤 에러와 느린 trace를 100% 남기는 대신 버퍼 메모리와 대기를 쓴다.',
    '샘플링한 수로 트래픽을 세면 1/10로 보이니 가중치를 곱하거나 샘플링 전에 센다.',
  ];
  const review = [
    { q: 'Collector를 세 대로 늘렸더니 tail 정책이 에러 trace를 가끔 버린다. 먼저 의심할 것은?',
      o: ['decision_wait이 너무 길다', '한 trace의 span이 여러 Collector로 흩어졌다', 'head 비율이 1.0이다'], a: 1,
      why: 'span이 흩어지면 에러 span을 못 본 Collector가 버린다. trace_id 기준으로 나누는 loadbalancing exporter를 앞에 둔다.' },
    { q: '작은 사내 서비스에 tail 샘플링 Collector를 새로 깔자는 제안이 왔다. 에러 100% 보존 요구는 없다. 알맞은 판단은?',
      o: ['head 만으로 충분하니 과설계하지 않는다', 'tail 정책을 최대한 많이 넣는다', '샘플링 없이 전량 저장한다'], a: 0,
      why: '규모가 작고 에러를 반드시 다 남길 필요가 없으면 SDK head 샘플링으로 끝난다. tail은 메모리·대기·운영 복잡도를 더한다.' },
    { q: 'tail_sampling 앞에 둔 memory_limiter가 자주 데이터를 거부한다. 이 장의 내용으로 할 수 있는 조정은?',
      o: ['decision_wait을 30s로 늘린다', '정책을 더 늘려 잘게 고른다', 'head로 잡음을 빼고 decision_wait을 줄인다'], a: 2,
      why: '버퍼에 머무는 양은 들어오는 trace 수 × 대기 시간이다. head로 잡음을 줄이고 대기를 10s에서 8s로 당기면 메모리가 준다.' },
  ];

  RA.page({ title: '샘플링 — head vs tail', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
