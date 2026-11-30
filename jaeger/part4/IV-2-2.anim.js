/* IV-2-2 Critical Path 분석 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
   임계 경로·전체 길이는 페이지의 critical_path.py를 그대로 돌리고(+ 병렬 끝을 다시 계산하는 trace_data.py), jaeger-ui의 computeCriticalPath를 python으로 옮겨 맞춰 본 값이다.
   reco 130→50 이면 전체 130ms(임계가 db로 이동), 이어서 db 60→20 이면 120ms(임계가 다시 reco). */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, dot, zone,
    cross, check, lock, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const NAMES = { gateway: 'gateway', auth: 'auth.verify', db: 'db.query orders', cache: 'cache.get profile', reco: 'recommend.rank', render: 'render.template' };
  const IDS = ['gateway', 'auth', 'db', 'cache', 'reco', 'render'];
  // auth 0~30 → (db, cache, reco 병렬, 30에서 출발) → render(40) → gateway가 닫힌다
  function trace(reco, db, gap) { const sp = { auth: [0, 30], db: [30, 30 + db], cache: [30, 50], reco: [30, 30 + reco] };
    const fan = Math.max(sp.db[1], sp.cache[1], sp.reco[1]), rs = fan + (gap || 0); sp.render = [rs, rs + 40]; sp.gateway = [0, rs + 40];
    const crit = Object.keys(sp).filter((k) => ['db', 'cache', 'reco'].includes(k)).find((k) => sp[k][1] === fan);
    return { sp, fan, crit, total: rs + 40 }; }
  const T0 = trace(130, 60), T1 = trace(50, 60), T2 = trace(50, 20);

  // 폭포수. o = { x0, W, y0, rh, bh, fs, sp, col(id), op(id), grow(id), crit:[[id,a,b,u]], lab(id) }
  function wf(o) { const x0 = o.x0 ?? 290, W = o.W ?? 620, y0 = o.y0 ?? 96, rh = o.rh ?? 44, bh = o.bh ?? 22, fs = o.fs ?? 14.5, X = (v) => x0 + (v / 200) * W, Y = (i) => y0 + i * rh;
    if (o.ruler !== false) { el('line', { x1: x0, y1: y0 - rh / 2 - 6, x2: x0 + W, y2: y0 - rh / 2 - 6, stroke: MUT, 'stroke-width': 1.5 });
      [0, 50, 100, 150, 200].forEach((v) => { el('line', { x1: X(v), y1: y0 - rh / 2 - 10, x2: X(v), y2: Y(5) + bh, stroke: GRID, 'stroke-dasharray': '3 4' }); mono(X(v), y0 - rh / 2 - 14, String(v), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); }); }
    IDS.forEach((id, i) => { const y = Y(i), op = o.op ? o.op(id) : 1; if (op <= 0) return; const [a, b] = o.sp[id], g = o.grow ? o.grow(id) : 1;
      mono(o.nx ?? 24, y + 5, NAMES[id], { 'font-size': fs, 'font-weight': 600, opacity: op });
      if (g > 0) el('rect', { x: X(a), y: y - bh / 2, width: Math.max(2, (X(b) - X(a)) * g), height: bh, rx: 4, fill: o.col ? o.col(id) : OFF, opacity: op });
      const lab = o.lab ? o.lab(id) : null; if (lab && g > 0.98) mono(X(b) + 7, y + 5, lab, { 'font-size': 13.5, 'font-weight': 700, fill: MUT, opacity: op }); });
    (o.crit || []).forEach(([id, a, b, u]) => { if ((u ?? 1) <= 0) return; const y = Y(IDS.indexOf(id));
      el('rect', { x: X(a), y: y - 2.5, width: (X(b) - X(a)) * (u ?? 1), height: 5, fill: INK }); });
    return { X, Y }; }
  const durLab = (sp) => (id) => Math.round(sp[id][1] - sp[id][0]) + 'ms';

  // =========================================================
  // 1. 임계 경로 — 전체 200ms를 결정하는 span 사슬
  // =========================================================
  function s1(t, c) { const { k, u } = c, sp = T0.sp;
    const vis = { gateway: 0, auth: 1, db: 2, cache: 2, reco: 2, render: 3 };
    const w = wf({ sp, lab: durLab(sp), op: (id) => (vis[id] <= k ? 1 : 0.3), grow: (id) => (vis[id] < k ? 1 : vis[id] === k ? E(u, 0.3, 1.3) : 0),
      col: (id) => (id === 'db' || id === 'cache') ? OFF : id === 'gateway' ? INFO : ACC,
      crit: [['auth', 0, 30, k >= 1 ? (k === 1 ? E(u, 1.3, 1.8) : 1) : 0], ['reco', 30, 160, k >= 2 ? (k === 2 ? E(u, 1.4, 2.0) : 1) : 0], ['render', 160, 200, k >= 3 ? (k === 3 ? E(u, 1.4, 1.9) : 1) : 0]] });
    if (k === 0) { mono(w.X(200), 380, '루트 길이 200ms = 사용자가 느낀 시간', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'end', fill: INFO, opacity: fade(u, 1.4) }); return; }
    if (k === 1) { tx(w.X(30) + 12, 380, '0~30ms에는 auth 하나뿐 → 임계', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); return; }
    if (k === 2) { el('rect', { x: w.X(30), y: w.Y(2) - 18, width: w.X(160) - w.X(30), height: w.Y(4) - w.Y(2) + 36, rx: 6, fill: INFO, opacity: 0.1 * fade(u, 1.0) });
      tx(w.X(95), 380, '셋 중 가장 늦게 끝나는 reco만 전체를 붙잡는다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    if (k === 3) { el('line', { x1: w.X(160), y1: w.Y(4) - 16, x2: w.X(160), y2: lerp(w.Y(4) - 16, w.Y(5) + 16, E(u, 0.6, 1.2)), stroke: BAD, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' });
      mono(w.X(160) - 10, 380, 'reco 끝 30+130 = 160 = render 시작', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'end', opacity: fade(u, 1.2) }); return; }
    pill(480, 384, 'auth 30 + reco 130 + render 40 = 200', INK, pop(u, 0.5), { fs: 15, mono: true });
    ['db', 'cache'].forEach((id, i) => mono(w.X(sp[id][1]) + 60, w.Y(IDS.indexOf(id)) + 5, '기여 0', { 'font-size': 14, 'font-weight': 800, fill: MUT, opacity: fade(u, 1.2 + i * 0.2) })); }

  // =========================================================
  // 2. 계산 — 끝에서 앞으로 커서를 옮긴다
  // =========================================================
  function s2(t, c) { const { k, u } = c, sp = T0.sp, O = { x0: 230, W: 440, nx: 20, fs: 14 };
    // 커서 위치: k4에서 200 → 160 → 30 → 0
    const cur = k < 2 ? null : k === 2 ? 200 : k === 3 ? 30 : k === 4 ? (u < 0.6 ? 200 : u < 1.2 ? lerp(200, 160, E(u, 0.6, 0.9)) : u < 1.8 ? lerp(160, 30, E(u, 1.2, 1.5)) : lerp(30, 0, E(u, 1.8, 2.1))) : 0;
    const picked = (id) => (k === 5 ? ['render', 'reco', 'auth'].includes(id) : k === 4 ? (id === 'render' && u > 0.9) || (id === 'reco' && u > 1.5) || (id === 'auth' && u > 2.1) : false);
    const skip = (id) => (k >= 3 && (id === 'db' || id === 'cache'));
    const w = wf({ ...O, sp, lab: k === 0 ? null : durLab(sp), col: (id) => (id === 'gateway' ? INFO : picked(id) ? ACC : skip(id) ? OFF : MUT),
      op: (id) => (skip(id) ? 0.45 : 1),
      crit: k >= 4 ? [['render', 160, 200, k === 4 ? E(u, 0.6, 0.9) : 1], ['reco', 30, 160, k === 4 ? E(u, 1.2, 1.5) : 1], ['auth', 0, 30, k === 4 ? E(u, 1.8, 2.1) : 1]] : [] });
    if (k === 0) { const y = w.Y(4); el('rect', { x: w.X(30) - 4, y: y - 15, width: w.X(160) - w.X(30) + 8, height: 30, rx: 6, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: fade(u, 0.3) });
      pill(w.X(30), y + 46, 'start_ms 30', ACC, pop(u, 0.7), { fs: 14, mono: true }); pill(w.X(160), y + 46, 'end_ms 160', ACC, pop(u, 1.0), { fs: 14, mono: true });
      mono(820, 150, 'Span(', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      ['span_id', 'parent_id', 'start_ms', 'end_ms'].forEach((f, i) => mono(820, 178 + i * 24, f, { 'font-size': 14.5, 'text-anchor': 'middle', fill: i >= 2 ? ACC : INK, opacity: fade(u, 1.5 + i * 0.1) }));
      mono(820, 280, ')', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      tx(820, 320, '이름·태그는 쓰지 않는다', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); return; }
    if (k === 1) { const gu = E(u, 0.3, 1.4), bx = 14;
      el('line', { x1: bx, y1: w.Y(0) + 12, x2: bx, y2: lerp(w.Y(0) + 12, w.Y(5), gu), stroke: INFO, 'stroke-width': 2.5 });
      IDS.slice(1).forEach((id, i) => { if (gu * 5 > i + 0.9) el('line', { x1: bx, y1: w.Y(i + 1), x2: 18, y2: w.Y(i + 1), stroke: INFO, 'stroke-width': 2.5 }); });
      mono(820, 170, "children['gateway']", { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      mono(820, 200, '= 자식 5개', { 'font-size': 15, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      mono(820, 250, 'root = gateway', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 1.8) }); return; }
    // 커서
    if (cur != null) { const x = w.X(cur); el('line', { x1: x, y1: 60, x2: x, y2: w.Y(5) + 28, stroke: BAD, 'stroke-width': 3 }); mono(x, w.Y(5) + 46, 'cursor ' + Math.round(cur), { 'font-size': 14, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle' }); }
    // 오른쪽: 끝시각 역순 목록
    const order = [['render', 200], ['reco', 160], ['db', 90], ['cache', 50], ['auth', 30]];
    tx(810, 92, k === 5 ? 'path (뒤에서부터)' : 'kids · 끝 역순', { 'font-size': 14.5, 'font-weight': 800, 'text-anchor': 'middle', fill: MUT });
    if (k === 5) { ['gateway', 'render', 'reco', 'auth'].forEach((id, i) => pill(810, 130 + i * 46, id, i ? ACC : INFO, pop(u, 0.2 + i * 0.25), { fs: 15, mono: true }));
      tx(810, 330, 'db · cache 미채택', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.4) });
      tx(810, 356, '결과는 하나로 정해진다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    order.forEach(([id, e], i) => { const y = 128 + i * 44, s = k === 2 ? pop(u, 0.3 + i * 0.2) : 1, sk = skip(id), pk = picked(id);
      card(810, y, 210, 34, { rx: 8, stroke: pk ? ACC : sk ? GRID : INK, fill: pk ? ACCBG : undefined, s });
      mono(720, y + 5, NAMES[id].split('.')[0], { 'font-size': 14, 'font-weight': 700, fill: sk ? MUT : INK, opacity: s > 0.5 ? 1 : 0 }); mono(900, y + 5, 'end ' + e, { 'font-size': 14, 'text-anchor': 'end', fill: sk ? MUT : INK, opacity: s > 0.5 ? 1 : 0 });
      if (sk) el('line', { x1: 712, y1: y, x2: 908, y2: y, stroke: BAD, 'stroke-width': 2, opacity: k === 3 ? fade(u, 0.8 + i * 0.1) : 1 }); });
    if (k === 3) tx(450, 400, 'reco를 집은 뒤 커서는 30. db·cache는 그 오른쪽이라 건너뛴다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.4) }); }

  // =========================================================
  // 3. 대비 — 비임계를 줄이면 0, 임계를 줄이면 전체가 준다
  // =========================================================
  function block(y0, tr, o) { const sp = tr.sp;
    const w = wf({ sp, y0, rh: 22, bh: 14, fs: 13.5, ruler: false, x0: 250, W: 600, col: (id) => (id === 'gateway' ? INFO : id === o.hot ? WARN : o.crit.includes(id) ? ACC : OFF), crit: [] });
    el('line', { x1: w.X(0), y1: y0 - 16, x2: w.X(200), y2: y0 - 16, stroke: GRID, 'stroke-width': 1 });
    tx(24, y0 - 22, o.title, { 'font-size': 14.5, 'font-weight': 800, fill: o.tcol || INK });
    return w; }
  function s3(t, c) { const { k, u } = c;
    if (k <= 2) { const sp = T0.sp, crit = ['gateway', 'auth', 'reco', 'render'];
      const w = wf({ sp, lab: durLab(sp), col: (id) => (k === 2 ? (crit.includes(id) ? (id === 'gateway' ? INFO : ACC) : OFF) : id === 'gateway' ? INFO : MUT),
        op: (id) => (k === 2 && !crit.includes(id) ? 0.5 : 1) });
      if (k === 0) { const g = E(u, 0.3, 1.3); el('line', { x1: w.X(0), y1: w.Y(0) - 18, x2: lerp(w.X(0), w.X(200), g), y2: w.Y(0) - 18, stroke: INFO, 'stroke-width': 3 });
        mono(480, 380, 'total_duration() = 루트 길이 = 200', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 1.4) }); return; }
      if (k === 1) { const y = w.Y(4), x = w.X(160); el('circle', { cx: x, cy: y, r: 10, fill: PANEL, stroke: ACC, 'stroke-width': 3, opacity: fade(u, 0.3) });
        grow(x + 16, y, x + 70, y, E(u, 0.5, 1.0), ACC); grow(x - 16, y, x - 70, y, E(u, 0.5, 1.0), ACC);
        ['gateway', 'auth', 'db', 'cache', 'render'].forEach((id, i) => lock(w.X(sp[id][0]) - 14, w.Y(IDS.indexOf(id)) + 2, true, MUT, pop(u, 0.9 + i * 0.12) * 0.7));
        mono(480, 380, 'with_faster(): 막대 하나만 바꾸고 병렬 끝을 다시 계산', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); return; }
      mono(480, 370, 'crit = {gateway, auth, reco, render}', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 0.6) });
      tx(480, 400, 'db · cache는 집합 밖이라 후보가 아니다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.2) }); return; }
    // k 3~5: 두 블록
    const dbu = k === 3 ? E(u, 0.3, 1.2) : 1, rcu = k === 4 ? E(u, 0.3, 1.4) : k > 4 ? 1 : 0;
    const top = trace(130, lerp(60, 10, dbu)), bot = trace(lerp(130, 50, rcu), 60);
    block(70, top, { title: '① 비임계 db 60 → 10', hot: 'db', crit: ['auth', 'reco', 'render'], tcol: k === 4 ? MUT : INK });
    const wb = block(262, bot, { title: '② 임계 reco 130 → 50', hot: 'reco', crit: ['auth', bot.crit, 'render'], tcol: k === 3 ? MUT : INK });
    pill(840, 48, `전체 ${Math.round(top.total)}ms · 효과 0`, BAD, k === 3 ? pop(u, 1.4) : 1, { fs: 14, mono: true });
    if (k >= 4) { pill(840, 240, `전체 ${Math.round(bot.total)}ms · −${200 - Math.round(bot.total)}ms`, GOOD, k === 4 ? pop(u, 1.6) : 1, { fs: 14, mono: true });
      if (rcu > 0.95) { const x = wb.X(90); el('line', { x1: x, y1: 262 + 2 * 22 - 10, x2: x, y2: 262 + 5 * 22 + 10, stroke: BAD, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
        mono(x + 8, 262 + 6 * 22 + 4, 'render는 db 끝(90)을 기다린다', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: k === 4 ? fade(u, 1.8) : 1 }); } }
    if (k === 5) banner(480, 212, '후보는 critical_path() 안에서만 고른다', pop(u, 0.3)); }

  // =========================================================
  // 4. 이동 — 줄이면 임계 경로가 옮겨 간다
  // =========================================================
  function s4(t, c) { const { k, u } = c;
    if (k <= 2) { const r = k === 1 ? lerp(130, 50, E(u, 0.3, 1.2)) : k === 0 ? 130 : 50, d = k === 2 ? lerp(60, 20, E(u, 0.3, 1.2)) : 60, tr = trace(r, d), sp = tr.sp;
      const done = k === 0 || u > 1.3, cid = done ? tr.crit : null;
      wf({ sp, lab: durLab(sp), col: (id) => (id === 'gateway' ? INFO : id === cid || id === 'auth' || id === 'render' ? ACC : OFF),
        crit: done ? [['auth', 0, 30, 1], [cid, 30, tr.fan, k === 0 ? 1 : E(u, 1.3, 1.8)], ['render', tr.fan, tr.total, 1]] : [['auth', 0, 30, 1]] });
      const rounds = [['라운드 0 · 원본', '200ms · 임계 reco'], ['라운드 1 · reco 130 → 50', '130ms · 임계 reco → db'], ['라운드 2 · db 60 → 20', '120ms (−10) · 임계 다시 reco']];
      tx(24, 384, rounds[k][0], { 'font-size': 16, 'font-weight': 800 });
      mono(936, 384, `전체 ${Math.round(tr.total)}ms`, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'end', fill: k === 0 ? INFO : BAD });
      if (done && k > 0) mono(936, 408, rounds[k][1], { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', fill: MUT, opacity: fade(u, 1.5) });
      return; }
    // k 3·4: gap (예시)
    const tr = trace(130, 60, 15), sp = tr.sp, fill = k === 4 ? E(u, 0.3, 1.2) : 0;
    const w = wf({ sp, W: 560, lab: durLab(sp), col: (id) => (id === 'gateway' ? INFO : ['auth', 'reco', 'render'].includes(id) ? ACC : OFF),
      crit: [['auth', 0, 30, 1], ['reco', 30, 160, 1], ['render', 175, 215, 1]] });
    zone(20, 352, 920, 62, '', { fill: SOFT });
    tx(36, 388, '예시: render가 reco 끝보다 15ms 늦게 시작', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    const gx = w.X(160), gw = w.X(175) - w.X(160), gy = w.Y(5);
    el('rect', { x: gx, y: gy - 16, width: gw, height: 32, fill: k === 3 ? BAD : WARN, opacity: k === 3 ? 0.25 + 0.15 * Math.sin(t * 5) : 0.25 });
    if (k === 3) { [['락 대기', 0], ['네트워크 왕복', 1], ['큐잉', 2]].forEach(([s, i]) => pill(560 + i * 130, 383, s, BAD, pop(u, 0.6 + i * 0.3), { fs: 14 }));
      mono(gx + gw / 2, gy - 22, '?', { 'font-size': 18, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 0.3) }); return; }
    el('rect', { x: gx, y: gy + 16, width: gw * fill, height: 14, rx: 3, fill: WARN });
    mono(gx - 6, gy + 28, 'wait.pool (예시)', { 'font-size': 13.5, 'font-weight': 700, fill: WARN, 'text-anchor': 'end', opacity: fade(u, 1.2) });
    if (fill > 0.95) el('rect', { x: gx, y: gy + 20.5, width: gw, height: 5, fill: INK });
    tx(700, 388, '먼저 span으로 재서 무엇을 기다렸는지 본다', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); }

  // =========================================================
  // 5. Jaeger UI — 막대 위 임계 경로 선과 함정
  // =========================================================
  function s5(t, c) { const { k, u } = c, sp = T0.sp;
    if (k === 4) { tx(480, 56, '최적화 전 네 가지 점검', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800 });
      [['가장 긴 막대 ≠ 임계', '병렬 그늘에 숨었을 수 있다'], ['겹쳐 보이면 시계 차이부터', '부모 관계·태그로 직렬/병렬 확인'], ['줄였으면 다시 계산', '임계는 다음 병목으로 옮겨 간다'], ['gap이 걸리면 대기를 계측', '코드보다 기다린 것을 먼저 본다']].forEach(([a, b], i) => {
        const y = 108 + i * 72, s = pop(u, 0.2 + i * 0.35); card(480, y, 560, 58, { rx: 10, stroke: GOOD, sw: 2, s }); check(232, y, 12, pop(u, 0.5 + i * 0.35));
        tx(262, y - 3, a, { 'font-size': 16, 'font-weight': 700, opacity: fade(u, 0.3 + i * 0.35) }); tx(262, y + 19, b, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.3 + i * 0.35) }); });
      return; }
    const lineU = k === 2 ? E(u, 0.8, 1.8) : 1;
    const w = wf({ sp, lab: durLab(sp), col: (id) => (id === 'gateway' ? INFO : (id === 'db' || id === 'cache') ? (k === 1 ? OFF : MUT) : INFO),
      op: (id) => (k === 1 && (id === 'db' || id === 'cache') ? 1 : 1),
      crit: [['auth', 0, 30, lineU], ['reco', 30, 160, lineU], ['render', 160, 200, lineU]] });
    if (k === 0) { [['auth [0, 30]', 30], ['reco [30, 160]', 130], ['render [160, 200]', 40]].forEach(([s, v], i) => pill(200 + i * 230, 380, s + ' = ' + v, INK, pop(u, 0.4 + i * 0.35), { fs: 14, mono: true }));
      mono(936, 410, '합 200', { 'font-size': 14, 'font-weight': 800, 'text-anchor': 'end', opacity: fade(u, 1.8) }); return; }
    if (k === 1) { ['db', 'cache'].forEach((id) => el('rect', { x: w.X(sp[id][0]) - 4, y: w.Y(IDS.indexOf(id)) - 15, width: w.X(sp[id][1]) - w.X(sp[id][0]) + 8, height: 30, rx: 6, fill: 'none', stroke: MUT, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: fade(u, 0.3) }));
      tx(480, 384, '선이 없는 db · cache는 줄여도 전체 200ms 그대로', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) }); return; }
    if (k === 2) { pill(480, 384, 'criticalPathEnabled: true (기본값)', INK, pop(u, 0.3), { fs: 14.5, mono: true });
      tx(480, 412, '막대 가운데를 지나는 진한 선 = 임계 구간', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.8) }); return; }
    // k === 3
    pill(w.X(90) + 140, w.Y(2), '60ms 지만 비임계', BAD, pop(u, 0.3), { fs: 13.5 });
    zone(20, 352, 920, 62, '', { fill: SOFT });
    const X = (v) => 520 + v * 2;
    el('rect', { x: X(0), y: 366, width: X(60) - X(0), height: 14, rx: 3, fill: MUT }); el('rect', { x: lerp(X(64), X(52), E(u, 0.8, 1.6)), y: 388, width: X(40) - X(0), height: 14, rx: 3, fill: MUT });
    tx(36, 394, '예시: 직렬 두 호출이 서버 시계 차이로 겹쳐 보인다', { 'font-size': 14.5, 'font-weight': 700, fill: MUT });
    if (u > 1.6) el('rect', { x: X(52), y: 362, width: X(60) - X(52), height: 44, fill: BAD, opacity: 0.35 }); }

  const quiz = [
    { q: '이 trace에서 전체 200ms를 결정한 임계 경로는 무엇인가?',
      o: ['auth → db → render', 'auth → reco → render', 'db → cache → reco'], a: 1,
      why: '30ms에 동시에 출발한 셋 중 reco가 160ms로 가장 늦게 끝나고, render는 그 160ms에 시작했다. 30 + 130 + 40 = 200이다.' },
    { q: '끝에서 앞으로 훑을 때 db와 cache가 건너뛰어지는 이유는 무엇인가?',
      o: ['이름에 db와 cache가 들어가서', '둘 다 태그에 error가 있어서', 'reco를 집은 뒤 커서가 30으로 왔고, 둘은 그 오른쪽(30)에서 시작해서'], a: 2,
      why: '커서는 200 → 160 → 30 → 0으로 움직인다. 커서 시점에 전체를 붙잡지 않은 자식은 경로에 오르지 않는다.' },
    { q: 'reco를 130ms에서 50ms로 줄이면 전체는 얼마가 되는가?',
      o: ['120ms', '200ms 그대로', '130ms'], a: 2,
      why: 'reco가 80ms에 끝나도 db가 90ms까지 돈다. render는 90ms에 시작해 130ms에 끝난다. 반면 db를 10ms로 줄이면 200ms 그대로다.' },
    { q: 'reco를 50ms로 줄인 뒤 db를 60ms에서 20ms로 줄이면 어떻게 되는가?',
      o: ['전체 130 → 120ms, 임계가 다시 reco로 돌아온다', '전체 130 → 90ms, 임계가 db에 남는다', '전체 그대로 130ms'], a: 0,
      why: 'db가 50ms에 끝나면 이번엔 reco(80ms)가 가장 늦다. 40ms를 줄였지만 전체는 10ms만 줄었다. 매 라운드 임계 경로를 다시 계산해야 한다.' },
    { q: 'Jaeger UI에서 임계 경로는 어떻게 보이는가?',
      o: ['임계 span 이름 옆에 별표가 붙는다', '임계 구간 막대 가운데에 진한 선이 겹쳐 그려진다', '임계가 아닌 span은 숨겨진다'], a: 1,
      why: 'criticalPathEnabled 설정(기본 true)이면 trace 화면의 막대 위에 임계 구간이 선으로 표시된다. db·cache 막대에는 선이 없다.' },
  ];

  const summary = [
    '병렬로 도는 span 중에는 가장 늦게 끝나는 하나만 전체 응답 시간을 붙잡는다.',
    '예제의 200ms는 auth 30, reco 130, render 40이 이어진 임계 경로가 만든다.',
    '비임계 db를 60에서 10으로 줄이면 0ms, 임계 reco를 130에서 50으로 줄이면 70ms 준다.',
    '줄이고 나면 임계가 db로 옮겨 가므로 라운드마다 다시 계산하고, gap은 대기를 계측한다.',
  ];
  const review = [
    { q: 'API 응답이 느려 가장 긴 막대인 외부 호출을 절반으로 줄였는데 전체 시간이 그대로다. 먼저 의심할 것은?',
      o: ['그 호출이 다른 병렬 호출의 그늘에 있어 임계가 아니었다', 'Jaeger가 duration을 잘못 잰다', '샘플링이 꺼져 있었다'], a: 0,
      why: '병렬 구간에서는 가장 늦게 끝나는 하나만 전체를 붙잡는다. 이 장의 db도 60ms로 길지만 10ms로 줄여도 200ms 그대로였다.' },
    { q: '임계 span을 줄여 전체가 200ms에서 130ms가 됐다. 다음 라운드에서 할 일은?',
      o: ['같은 span을 더 줄인다', '임계 경로를 다시 계산해 새로 임계가 된 span을 찾는다', 'gap을 모두 지운다'], a: 1,
      why: 'reco를 줄이자 임계가 db로 옮겨 갔다. 옛 임계를 더 줄이면 효과가 없고, 새 임계를 찾아야 한다.' },
    { q: '임계 경로 위 두 막대 사이에 15ms 빈칸이 있고 그 사이 코드는 가볍다. 가장 먼저 할 일은?',
      o: ['두 막대의 코드를 최적화한다', '빈칸을 clock skew로 보고 무시한다', '빈칸 구간을 span으로 계측해 무엇을 기다렸는지 본다'], a: 2,
      why: '빈칸은 아무 일도 없던 시간이 아니라 계측되지 않은 대기(락, 네트워크, 큐)일 수 있다. 재야 고칠 대상이 보인다.' },
  ];

  R.page({ title: 'Critical Path', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
