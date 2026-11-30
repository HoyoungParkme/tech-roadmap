/* V-2-2 실전 체크리스트 (Jaeger 완주) — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, G, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    dbIcon, cross, check } = R;
  const { INK, MUT, OFF, PANEL, SOFT, GRID, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  function comp(cx, cy, w, h, name, o) { o = o || {}; const col = o.stroke || ACC, g = G(cx, cy, o.s, o.op);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: o.fill || PANEL, stroke: col, 'stroke-width': o.sw || 2.2, 'stroke-dasharray': o.dash }, g);
    tx(0, o.sub ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': o.fs || 14.5, 'font-weight': 800, fill: o.color || INK, class: o.mono ? 'mono' : null }, g);
    if (o.sub) tx(0, 16, o.sub, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT, class: 'mono' }, g); return g; }
  const flow = (route, t, n, col, r, sp) => { for (let i = 0; i < n; i++) dot(route, ((t * (sp || 0.6) + i / n) % 1), col, r || 5); };
  // 오른쪽 점검표: beat.check 의 항목. 이번 beat 에 새로 생긴 항목은 튀어나온다
  function board(c) { const b = c.beat.check, prev = (c.prev && c.prev.check && c.prev.check.items.length) || 0, items = b.items, x0 = 600, w = 340;
    el('rect', { x: x0, y: 24, width: w, height: 374, rx: 12, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
    tx(x0 + 16, 50, b.category, { 'font-size': 15, 'font-weight': 800, fill: ACC });
    items.forEach((it, i) => { const y = 70 + i * 64, fresh = i >= prev, s = fresh ? pop(c.u, 0.3 + (i - prev) * 0.3) : 1, ok = it.status === 'pass';
      if (s <= 0) return; const g = G(x0 + w / 2, y + 26, s);
      el('rect', { x: -w / 2 + 10, y: -26, width: w - 20, height: 54, rx: 8, fill: ok ? GOODBG : WARNBG, stroke: ok ? GOOD : WARN, 'stroke-width': 1.5 }, g);
      tx(-w / 2 + 26, 6, ok ? '✓' : '!', { 'font-size': 18, 'font-weight': 800, fill: ok ? GOOD : WARN, 'text-anchor': 'middle' }, g);
      tx(-w / 2 + 42, -4, it.label, { 'font-size': 14, 'font-weight': 700 }, g);
      tx(-w / 2 + 42, 17, it.note, { 'font-size': 13.5, fill: MUT }, g);
      mono(w / 2 - 20, 17, it.chapter, { 'font-size': 13.5, 'text-anchor': 'end', fill: INFO, 'font-weight': 700 }, g); });
    const pass = items.filter((x) => x.status === 'pass').length; mono(x0 + w - 16, 386, `통과 ${pass} · 주의 ${items.length - pass}`, { 'font-size': 14, 'text-anchor': 'end', 'font-weight': 800, fill: INK }); }

  // ── 1. 계측
  const HOP = [[100, 'checkout-api'], [300, 'payment'], [500, 'stock']];
  function s1(t, c) { const { k, u } = c; board(c);
    if (k === 0) { comp(170, 150, 220, 60, 'OTel SDK', { sub: '벤더 중립', stroke: GOOD, s: pop(u, 0.2) }); check(300, 150, 12, pop(u, 0.6));
      comp(170, 270, 220, 60, 'jaeger-client', { sub: '2022 retired', stroke: OFF, color: MUT, s: pop(u, 0.5) }); cross(300, 270, 12, pop(u, 0.9));
      sub(290, 360, '신규 코드는 OTel SDK로만', fade(u, 1.3), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { HOP.forEach(([x, n], i) => comp(x, 90, 150, 46, n, { fs: 14, s: pop(u, 0.1 + i * 0.15) }));
      [0, 1].forEach((i) => { const g = E(u, 0.5 + i * 0.5, 0.9 + i * 0.5); grow(HOP[i][0] + 76, 90, HOP[i + 1][0] - 76, 90, g, ACC, {}); mono((HOP[i][0] + HOP[i + 1][0]) / 2, 52, 'traceparent', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: g }); });
      // 한 trace 로 이어진 폭포
      [[0, 360, 'checkout-api'], [80, 220, 'payment'], [160, 140, 'stock']].forEach(([x, w, n], i) => { const g = E(u, 1.4 + i * 0.25, 1.9 + i * 0.25);
        el('rect', { x: 60 + x, y: 190 + i * 44, width: w * g, height: 30, rx: 5, fill: ACC, opacity: 0.8 }); if (g > 0.9) tx(68 + x, 210 + i * 44, n, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL }); });
      sub(290, 350, '경계마다 헤더가 넘어가야 trace가 한 줄이다', fade(u, 2.2), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 2) { const nodes = [[150, 120, 'checkout-api'], [420, 120, 'payment'], [150, 280, 'stock'], [420, 280, 'unknown_service:…']];
      nodes.forEach(([x, y, n], i) => { const bad = i === 3, s = pop(u, 0.2 + i * 0.3); el('circle', { cx: x, cy: y, r: 34 * s, fill: bad ? WARNBG : ACCBG, stroke: bad ? WARN : ACC, 'stroke-width': 2.4 });
        tx(x, y < 200 ? y - 46 : y + 56, n, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, class: 'mono', fill: bad ? WARN : INK, opacity: Math.min(1, s) }); });
      [[0, 1], [0, 2], [1, 3]].forEach(([a, b], i) => { const A = nodes[a], B = nodes[b]; grow(A[0] + (B[0] - A[0]) * 0.18, A[1] + (B[1] - A[1]) * 0.22, B[0] - (B[0] - A[0]) * 0.18, B[1] - (B[1] - A[1]) * 0.22, E(u, 1.2 + i * 0.2, 1.6 + i * 0.2), MUT, {}); });
      sub(290, 396, 'service.name이 없으면 SDK가 unknown_service로 채운다', fade(u, 1.9), { fill: WARN, 'font-weight': 700 }); return; }
    // 폭포: 자동 span + 수동 span
    const rows = [[0, 480, 'HTTP POST /checkout', 'auto', 0], [20, 120, 'db SELECT cart', 'auto', 0], [150, 150, 'apply_coupon', 'manual', 1], [310, 150, 'reserve_stock', 'manual', 1]];
    rows.forEach(([x, w, n, kind, man], i) => { const y = 80 + i * 56, show = man ? (k === 3 ? E(u, 1.2 + (i - 2) * 0.4, 1.7 + (i - 2) * 0.4) : 1) : (k === 3 ? E(u, 0.2 + i * 0.3, 0.7 + i * 0.3) : 1);
      if (show <= 0) { if (man) el('rect', { x: 60 + x, y, width: w, height: 34, rx: 5, fill: 'none', stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); return; }
      el('rect', { x: 60 + x, y, width: w * show, height: 34, rx: 5, fill: man ? INFO : ACC, opacity: 0.85 });
      if (show > 0.9) tx(68 + x, y + 22, n, { 'font-size': 13.5, 'font-weight': 700, fill: PANEL }); });
    tx(60, 330, '■ 자동 계측', { 'font-size': 14, 'font-weight': 700, fill: ACC }); tx(200, 330, '■ 수동 span', { 'font-size': 14, 'font-weight': 700, fill: INFO });
    if (k === 3) sub(290, 380, '비어 있던 핵심 로직 구간을 손으로 메운다', fade(u, 2.0), { fill: INK, 'font-weight': 700 });
    if (k === 4) { el('rect', { x: 56, y: 186, width: 476, height: 90, rx: 8, fill: 'none', stroke: WARN, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', opacity: fade(u, 0.4) });
      sub(290, 380, '자동 계측만 믿으면 이 구간이 빈다', fade(u, 0.8), { fill: WARN, 'font-weight': 700 }); } }

  // ── 2. 샘플링
  function grid100(kept, err, op) { for (let i = 0; i < 100; i++) { const x = 70 + (i % 20) * 24, y = 90 + Math.floor(i / 20) * 24, isErr = err.includes(i), on = kept.includes(i);
      el('circle', { cx: x, cy: y, r: 8, fill: on ? (isErr ? BAD : ACC) : PANEL, stroke: isErr ? BAD : GRID, 'stroke-width': 1.6, opacity: op ?? 1 }); } }
  function s2(t, c) { const { k, u } = c; board(c);
    if (k === 0) { grid100(u > 1.2 ? [37] : [], [], 1); mono(300, 250, u > 1.2 ? '100건 중 1건 저장' : 'trace 100건', { 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 800, fill: u > 1.2 ? ACC : INK });
      pill(300, 300, 'probabilistic · param 0.01', ACC, pop(u, 0.4), { mono: true }); sub(300, 350, '클라이언트에서 저장량의 위 한계를 먼저 묶는다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { tx(60, 70, '목표: 서비스마다 초당 2건 (트래픽은 예시)', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
      [['search', 1000, 0.002], ['refund', 10, 0.2]].forEach(([n, rps, p], i) => { const y = 120 + i * 120, g = E(u, 0.3 + i * 0.4, 1.2 + i * 0.4);
        tx(60, y, n, { 'font-size': 16, 'font-weight': 800 }); mono(60, y + 24, rps + ' req/s', { 'font-size': 14, fill: MUT });
        el('rect', { x: 190, y: y - 16, width: 340 * (rps / 1000) * g + 3, height: 20, rx: 4, fill: OFF });
        mono(190, y + 30, `확률 2 / ${rps} = ${p}`, { 'font-size': 14.5, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.0 + i * 0.4) }); });
      sub(300, 370, '적게 오는 서비스일수록 확률을 높여 준다', fade(u, 2.0), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 2 || k === 3) { const lat = [120, 340, 95, 910, 210, 1350, 160, 480, 90, 830], err = [2, 7];
      const ax = { x: 70, y: 80, w: 460, h: 230 }, Y = (ms) => ax.y + ax.h - (ms / 1500) * ax.h;
      el('line', { x1: ax.x, y1: ax.y + ax.h, x2: ax.x + ax.w, y2: ax.y + ax.h, stroke: MUT, 'stroke-width': 1.8 });
      mono(ax.x - 6, ax.y + 6, '1500ms', { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT, x: ax.x + 4 });
      if (k === 3) { el('line', { x1: ax.x, y1: Y(800), x2: ax.x + ax.w, y2: Y(800), stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: fade(u, 0.3) }); mono(ax.x + ax.w, Y(800) - 8, '800ms', { 'font-size': 14, 'text-anchor': 'end', fill: WARN, 'font-weight': 700 }); }
      lat.forEach((ms, i) => { const x = ax.x + 20 + i * 44, isErr = err.includes(i), slow = ms > 800, keep = isErr || (k === 3 && slow), g = E(u, 0.2 + i * 0.08, 0.8 + i * 0.08);
        el('rect', { x, y: Y(ms * g), width: 28, height: ax.y + ax.h - Y(ms * g), rx: 3, fill: isErr ? BAD : slow && k === 3 ? WARN : OFF, opacity: keep ? 0.9 : 0.45 });
        if (keep && u > 1.4) check(x + 14, Y(ms) - 16, 7, pop(u, 1.4 + i * 0.05)); });
      sub(300, 350, k === 2 ? '빨간 막대 = status_code ERROR → 전부 남긴다' : '800ms를 넘긴 trace도 전부 남긴다 (값은 예시)', fade(u, 1.6), { fill: k === 2 ? BAD : WARN, 'font-weight': 700 }); return; }
    if (k === 4) { const err = [12, 48, 83], kept = u > 0.9 ? [37] : [];
      grid100(kept, err, u > 0.9 ? 0.35 : 1); err.forEach((i) => { if (u <= 0.9) return; const x = 70 + (i % 20) * 24, y = 90 + Math.floor(i / 20) * 24; cross(x, y, 6, 1); });
      if (u > 0.9) { const x = 70 + (37 % 20) * 24, y = 90 + Math.floor(37 / 20) * 24; el('circle', { cx: x, cy: y, r: 9, fill: ACC }); }
      tx(60, 66, 'head 1% → collector의 tail 정책 (예시: 100건 중 에러 3건)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      comp(300, 300, 260, 50, 'tail: keep-errors', { sub: '도착한 것만 본다', stroke: WARN, s: pop(u, 1.2) });
      sub(300, 370, '에러 3건은 head에서 이미 버려졌다', fade(u, 1.8), { fill: BAD, 'font-weight': 700 }); return; }
    // 판정: 인기 endpoint 쏠림
    tx(60, 70, '저장된 trace를 endpoint 별로 세면 (예시)', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    [['/home', 400], ['/search', 160], ['/checkout', 30], ['/refund', 0]].forEach(([n, v], i) => { const y = 110 + i * 56, g = E(u, 0.3 + i * 0.2, 1.2 + i * 0.2);
      mono(60, y + 15, n, { 'font-size': 14.5, 'font-weight': 700 }); el('rect', { x: 180, y, width: Math.max(2, 340 * v / 400 * g), height: 22, rx: 4, fill: v ? ACC : BAD, opacity: 0.85 });
      if (!v && u > 1.2) mono(196, y + 16, '0건 — 보이지 않는다', { 'font-size': 14, 'font-weight': 700, fill: BAD }); });
    sub(300, 370, '인기 경로만 남고 드문 경로는 사라진다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); }

  // ── 3. 스토리지
  function s3(t, c) { const { k, u } = c; board(c);
    if (k === 0) { [['Elasticsearch', '태그 · 전문 검색', 160, true], ['Cassandra', '쓰기 처리량', 420, false]].forEach(([n, d, x, pick], i) => {
        dbIcon(x, 160, null, { s: pop(u, 0.2 + i * 0.3), stroke: pick ? ACC : MUT }); tx(x, 238, n, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: pick ? ACC : MUT, opacity: fade(u, 0.4 + i * 0.3) });
        tx(x, 262, d, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, opacity: fade(u, 0.5 + i * 0.3) }); });
      if (u > 1.4) check(160, 300, 14, pop(u, 1.4)); sub(290, 360, '조회 패턴이 고르는 기준이다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 1 || k === 2) { const shift = k === 2 ? E(u, 0.6, 1.6) : 0, n = k === 1 ? Math.floor(lerp(3, 8, E(u, 0.2, 1.8))) : 8;
      tx(60, 80, k === 1 ? 'rollover: 1d 또는 50gb마다 새 인덱스' : 'retention: 7d가 넘은 인덱스는 지운다', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
      for (let i = 0; i < n; i++) { const x = 60 + (i - shift) * 62, old = k === 2 && i === 0; if (x < 30 && !old) continue;
        el('rect', { x, y: 130, width: 54, height: 80, rx: 6, fill: i === n - 1 ? ACC : ACCBG, stroke: old ? BAD : ACC, 'stroke-width': 2, opacity: old ? 1 - shift : 1 });
        mono(x + 27, 232, 'd' + (i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: old ? 1 - shift : 1 }); }
      if (k === 2) { el('rect', { x: 60 + 1 * 62 - 4 - shift * 62, y: 120, width: 7 * 62 - 4, height: 100, rx: 8, fill: 'none', stroke: GOOD, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
        mono(290, 270, '늘 7칸만 남는다', { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 800, fill: GOOD, opacity: fade(u, 1.6) }); }
      if (k === 1) sub(290, 300, '쓰기는 늘 가장 새 인덱스로', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); return; }
    comp(290, 150, 300, 70, 'all-in-one · memory', { sub: '재시작하면?', stroke: BAD });
    for (let i = 0; i < 12; i++) el('rect', { x: 170 + (i % 6) * 40, y: 210 + Math.floor(i / 6) * 34, width: 32, height: 26, rx: 4, fill: u > 1.2 ? PANEL : ACC, stroke: GRID });
    if (u > 1.2) { mono(290, 310, 'trace 0건', { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 800, fill: BAD }); }
    sub(290, 370, '프로덕션에서는 쓰지 않는다', fade(u, 1.6), { fill: BAD, 'font-weight': 700 }); }

  // ── 4. 확장 · HA
  function s4(t, c) { const { k, u } = c; board(c);
    // 파이프라인: collector → (kafka) → ingester → storage(az)
    const cy = 120;
    comp(90, cy, 120, 50, 'collector', { sub: '×3~12' });
    if (k === 0) { for (let i = 0; i < 12; i++) el('rect', { x: 40 + i * 40, y: 220, width: 32, height: 30, rx: 5, fill: i < Math.floor(lerp(3, 12, E(u, 0.6, 2.0))) ? ACC : PANEL, stroke: i < 3 ? ACC : GRID, 'stroke-dasharray': i < 3 ? null : '3 3' });
      mono(40, 276, 'min 3', { 'font-size': 13.5, fill: ACC, 'font-weight': 700 }); mono(510, 276, 'max 12', { 'font-size': 13.5, fill: MUT, 'font-weight': 700, 'text-anchor': 'end' });
      pill(290, 60, 'strategy: production', ACC, pop(u, 0.2), { mono: true, fs: 13.5 }); sub(290, 340, 'stateless라 부하를 따라 늘었다 준다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); return; }
    const kOn = k >= 1, g1 = k === 1 ? E(u, 0.2, 0.8) : 1;
    grow(152, cy, 218, cy, g1, ACC, {}); comp(280, cy, 120, 50, 'Kafka', { sub: 'jaeger-spans', stroke: WARN, s: k === 1 ? pop(u, 0.3) : 1 });
    grow(342, cy, 408, cy, g1, ACC, {}); comp(470, cy, 120, 50, 'ingester', { sub: '×3', stroke: INFO, s: k === 1 ? pop(u, 0.6) : 1 });
    if (kOn) flow([[152, cy], [218, cy]], t, 2, ACC, 4.5, 0.6);
    if (k === 1) { for (let i = 0; i < 8; i++) el('rect', { x: 230 + i * 12, y: cy + 34, width: 9, height: 14 + 22 * Math.abs(Math.sin(i + t * 2)) * (u < 1.2 ? 1 : 0.3), rx: 2, fill: WARN, opacity: 0.8 });
      sub(290, 340, '스파이크는 Kafka가 받아 두고, 쓰기는 ingester 몫', fade(u, 1.4), { fill: INK, 'font-weight': 700 }); }
    if (k === 2) { ['az-a', 'az-b', 'az-c'].forEach((z, i) => { const x = 110 + i * 180, s = k === 2 ? pop(u, 0.2 + i * 0.25) : 1, down = k === 2 && i === 1 && u > 1.4;
        el('rect', { x: x - 76, y: 200, width: 152, height: 110, rx: 10, fill: down ? BADBG : SOFT, stroke: down ? BAD : GRID, 'stroke-width': 1.6, 'stroke-dasharray': '6 4', opacity: Math.min(1, s) });
        mono(x - 64, 220, z, { 'font-size': 14, 'font-weight': 700, fill: down ? BAD : MUT, opacity: Math.min(1, s) }); dbIcon(x, 266, null, { s: 0.55 * s, stroke: down ? BAD : INK });
        if (down) cross(x, 262, 16, pop(u, 1.4)); });
      grow(470, cy + 26, 470, 196, k === 2 ? E(u, 0.8, 1.2) : 1, INFO, {});
      if (k === 2) sub(290, 350, '한 AZ가 죽어도 저장은 계속된다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); }
    if (k === 3) { el('rect', { x: 30, y: 190, width: 540, height: 200, rx: 10, fill: PANEL, stroke: GRID });
      [['jaeger_collector_queue_length', 0.55, GOOD], ['jaeger_collector_spans_dropped_total', 0.15, WARN], ['kafka consumer lag', 0.35, GOOD]].forEach(([n, v, col], i) => { const y = 226 + i * 56;
        mono(50, y, n, { 'font-size': 14, 'font-weight': 700 }); el('rect', { x: 50, y: y + 10, width: 480, height: 14, rx: 4, fill: SOFT });
        el('rect', { x: 50, y: y + 10, width: 480 * v * E(u, 0.3 + i * 0.3, 1.2 + i * 0.3) * (0.85 + 0.15 * Math.sin(t * 3 + i)), height: 14, rx: 4, fill: col }); });
      sub(290, 404, '세 지표를 상시 대시보드에', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); } }

  // ── 5. 종합
  function s5(t, c) { const { k, u } = c;
    if (k <= 2) board(c);
    if (k === 0) { const sp = [[0, 440, 'POST /checkout', false], [10, 100, 'auth', false], [120, 300, 'payment', true], [150, 240, 'bank-api', true], [430, 0, '', false]];
      sp.forEach(([x, w, n, cp], i) => { if (!w) return; const y = 80 + i * 44, g = E(u, 0.2 + i * 0.2, 0.7 + i * 0.2);
        el('rect', { x: 70 + x, y, width: w * g, height: 30, rx: 5, fill: cp ? BAD : OFF, opacity: 0.85 }); if (g > 0.9) tx(78 + x, y + 20, n, { 'font-size': 13.5, 'font-weight': 700, fill: cp ? PANEL : INK }); });
      sub(290, 290, 'critical path = 지연을 실제로 만든 경로', fade(u, 1.4), { fill: BAD, 'font-weight': 700 });
      ['timeline', 'service map', 'critical path'].forEach((s, i) => pill(140 + i * 160, 340, s, INK, pop(u, 1.7 + i * 0.2), { fs: 14 })); return; }
    if (k === 1) { const st = [['trace_id', 'a3f…로 검색'], ['요청 재현', '같은 입력'], ['원인 span', '담당 팀으로']];
      st.forEach(([a, b], i) => { const x = 110 + i * 180; comp(x, 170, 150, 64, a, { sub: b, s: pop(u, 0.2 + i * 0.4), stroke: i === 2 ? WARN : ACC }); if (i < 2) grow(x + 78, 170, x + 102, 170, E(u, 0.5 + i * 0.4, 0.8 + i * 0.4), MUT, {}); });
      sub(290, 290, '플레이북으로 적어 두면 누구나 같은 순서로 판다', fade(u, 1.8), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 2) { card(200, 150, 300, 90, { rx: 10, stroke: BAD, sw: 2.5, s: pop(u, 0.2) }); tx(70, 136, 'SLO 위반: p99 > 목표', { 'font-size': 15, 'font-weight': 800, fill: BAD, opacity: fade(u, 0.4) });
      tx(70, 164, 'trace 보기 →', { 'font-size': 14.5, 'font-weight': 700, fill: INFO, 'text-decoration': 'underline', opacity: fade(u, 0.7) });
      grow(200, 196, 200, 250, E(u, 1.0, 1.4), INFO, {});
      el('rect', { x: 60, y: 260, width: 440 * E(u, 1.4, 2.0), height: 28, rx: 5, fill: BAD, opacity: 0.8 }); sub(290, 330, '알람에서 원인 span까지 한 번에', fade(u, 2.0), { fill: INK, 'font-weight': 700 }); return; }
    if (k === 3) { const traps = c.beat.traps || ['all-in-one 프로덕션 배포', 'TTL 미설정', '계측 공백', 'collector 병목', '샘플링 편향'];
      tx(480, 50, '프로덕션 5대 함정', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: BAD });
      traps.forEach((s, i) => { const y = 92 + i * 62, sc = pop(u, 0.2 + i * 0.3); card(480, y, 780, 48, { rx: 10, stroke: BAD, sw: 2, s: sc });
        if (sc > 0.6) { mono(110, y + 6, String(i + 1), { 'font-size': 18, 'font-weight': 800, fill: BAD }); tx(140, y + 6, s, { 'font-size': 15, 'font-weight': 700 }); }
        if (u > 1.9 + i * 0.12) check(840, y, 9, pop(u, 1.9 + i * 0.12)); }); return; }
    const ax = ['계측', '샘플링', '스토리지', '확장 · HA', '운영'];
    ax.forEach((s, i) => { const x = 120 + i * 180, sc = pop(u, 0.2 + i * 0.3);
      el('circle', { cx: x, cy: 180, r: 42 * sc, fill: GOODBG, stroke: GOOD, 'stroke-width': 3 }); if (sc > 0.6) check(x, 180, 16, 1);
      tx(x, 250, s, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: Math.min(1, sc) });
      if (i < 4) grow(x + 46, 180, x + 132, 180, E(u, 0.5 + i * 0.3, 0.8 + i * 0.3), GOOD, {}); });
    banner(480, 340, '다섯 축 통과 = 프로덕션 준비 완료', pop(u, 1.9)); }

  const quiz = [
    { q: 'resource에 service.name을 넣지 않으면 서비스맵은 어떻게 되나?',
      o: ['서비스맵이 아예 그려지지 않는다', 'collector가 span을 거부한다', 'SDK가 unknown_service로 채워 서비스를 구분할 수 없다'], a: 2,
      why: 'service.name은 서비스맵 노드를 가르는 기준이다. 비워 두면 SDK가 unknown_service로 채워 여러 서비스가 한 덩어리로 보인다.' },
    { q: 'head 샘플링을 1%로 둔 경로에서 tail keep-errors 정책이 볼 수 있는 에러 trace는 얼마인가?',
      o: ['head가 남긴 1% 안의 에러뿐이다', '모든 에러 trace다', '에러는 head를 건너뛰어 전부 도착한다'], a: 0,
      why: 'tail 정책은 collector에 도착한 span으로 판단한다. 앞에서 버린 trace는 뒤에서 건질 수 없다.' },
    { q: 'ILM rollover와 retention 7d를 둔 스토리지 점검에서 막으려는 사고는 무엇인가?',
      o: ['span 형식이 바뀌는 일', '데이터가 끝없이 쌓여 디스크가 차는 일', '쿼리 화면이 느려지는 일'], a: 1,
      why: '가장 흔한 프로덕션 사고가 보존 정책 없이 디스크가 가득 차는 것이다. 7일이 넘은 인덱스를 지워 늘 일정한 양을 유지한다.' },
    { q: '확장·HA 구조를 다 갖춘 뒤에도 남는 주의 항목은 무엇인가?',
      o: ['collector를 stateless로 바꾸기', 'Kafka 토픽 이름 정하기', 'queue_length와 spans_dropped_total을 상시 감시하기'], a: 2,
      why: '구조 세 항목은 통과했고, 용량이 모자라기 전에 신호를 잡는 지표 감시가 운영 항목으로 남는다.' },
    { q: 'critical path가 알려 주는 것은 무엇인가?',
      o: ['지연을 실제로 만든 span 경로', '가장 많이 호출된 서비스', '에러가 난 span 수'], a: 0,
      why: '폭포에서 겹쳐 도는 span은 지연에 보태지 않는다. critical path는 끝까지 기다리게 만든 경로만 골라 보여 준다.' },
  ];

  const summary = [
    '계측은 OTel SDK로 하고 서비스 경계마다 traceparent를 넘기며, service.name을 꼭 넣는다.',
    '샘플링은 head로 비용 상한을 잡고, tail은 head가 남긴 것만 보니 에러를 지키려면 그 경로의 head 비율을 높인다.',
    '스토리지는 조회 패턴으로 고르고 ILM과 7일 보존을 처음부터 건다. 메모리 저장은 프로덕션에서 쓰지 않는다.',
    'collector는 늘리고 Kafka로 완충하며, queue_length와 dropped 지표를 계속 본다.',
  ];
  const review = [
    { q: '결제 오류 신고가 들어왔는데 Jaeger에서 그 시간대 에러 trace가 하나도 없다. head는 1%, tail keep-errors가 켜져 있다. 먼저 의심할 것은?',
      o: ['head가 앞에서 대부분을 버려 tail에 도착하지 않았다', 'ES 인덱스가 rollover되지 않아 새 trace가 안 써졌다', 'service.name이 바뀌어 다른 서비스로 묶였다'], a: 0,
      why: 'tail은 도착한 trace만 본다. 결제 경로는 head 비율을 높여 collector까지 보내야 에러를 남길 수 있다.' },
    { q: 'all-in-one을 그대로 운영하다 재배포 후 어제 trace가 모두 사라졌다. 점검표의 어느 항목을 놓쳤나?',
      o: ['adaptive 샘플링', '메모리 저장 금지와 production 전략', 'traceparent 전파'], a: 1,
      why: 'all-in-one의 메모리 저장은 재시작하면 비워진다. 컴포넌트를 나눈 production 전략과 영구 스토리지가 필요하다.' },
    { q: '트래픽이 몰린 날 spans_dropped_total이 오르는데 Kafka consumer lag은 0에 가깝다. 병목은 어디인가?',
      o: ['ingester', 'ES 디스크', 'collector'], a: 2,
      why: 'Kafka에 쌓인 것이 없으니 뒤쪽은 따라가고 있다. span을 버리는 곳은 앞단 collector이므로 replica를 늘린다.' },
  ];

  R.page({ title: 'Jaeger 실전 체크리스트', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
