/* IV-1-1 Trace / Span 개론 — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * span id·traceparent 값은 opentelemetry-sdk 1.45.2 로 이 페이지의 otel_init.py 를 실제로 돌려 얻은 것이다. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    server, person, cross, check, terminal, snippet } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, GOOD, WARN, INFO } = C;

  // 실제 실행 값 (SDK 1.45.2)
  const RUN = { tid: '9834f0c4f47efc1fe199e5e3fd95a96a', root: 'c1bfd062597dce0c', cart: '0c0b49062624e3eb', product: '3d49bb284285cd09' };
  const short = (h) => h.slice(0, 4) + '…' + h.slice(-4);
  const COL = { red: ACC, amber: WARN, blue: INFO, sky: INFO, cyan: GOOD, teal: GOOD };

  // 시간축: x0~x0+w 가 0~max ms
  function axis(x0, w, max, y, y2, ticks) {
    const X = (ms) => x0 + (ms / max) * w;
    ticks.forEach((t) => { el('line', { x1: X(t), y1: y + 6, x2: X(t), y2, stroke: GRID, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      mono(X(t), y, t + 'ms', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    return X; }
  // span 막대 하나: 이전 beat 에 있던 span 은 길이를 이어서, 새 span 은 자라며 나타난다
  function bar(X, s, old, y, h, u, at, o) { o = o || {};
    const g = old ? 1 : E(u, at, at + 0.8), dur = old ? tween(old.dur, s.dur, u) : s.dur * g;
    if (!old && g <= 0) return;
    const col = o.col || COL[s.color] || ACC, x = X(s.start), w = Math.max(2, X(s.start + dur) - x);
    el('rect', { x, y, width: w, height: h, rx: 5, fill: col, opacity: o.op ?? 0.9 });
    if (dur >= 1 && o.ms !== false) { const t = Math.round(dur) + 'ms', inside = w > tw(t, 13.5) + 14;
      mono(inside ? x + 7 : x + w + 6, y + h / 2 + 5, t, { 'font-size': 13.5, 'font-weight': 700, fill: inside ? PANEL : INK, opacity: o.op ?? 1 }); }
    return { x, w }; }

  // 1. 단일 서비스
  function s1(t, c) { const { k, u } = c, b = c.beat, p = c.prev;
    person(70, 140, '사용자', {});
    el('line', { x1: 100, y1: 140, x2: 192, y2: 140, stroke: GRID, 'stroke-width': 2.5 });
    server(250, 140, 'checkout 서비스', { lamp: k >= 1 ? ACC : OFF });
    pill(250, 236, 'log = getLogger()', INK, k === 0 ? pop(u, 0.3) : 1, { mono: true, fs: 13.5 });
    const X = axis(440, 440, 500, 104, 172, [0, 100, 200, 300, 400, 500]);
    tx(440, 70, 'POST /checkout 한 번의 시간', { 'font-size': 15, 'font-weight': 700 });
    el('rect', { x: 440, y: 124, width: 440, height: 34, rx: 6, fill: SOFT });
    if (k === 0) sub(660, 146, '아직 측정값 없음', fade(u, 0.6));
    if (k >= 1) { const s = k === 1 ? pop(u, 1.1) : 1; pill(X(0), 196, 't0', ACC, s, { mono: true, fs: 13.5 });
      if (k === 1) { dot([[100, 140], [192, 140]], seg(u, 0.2, 1.0), ACC, 7); sub(660, 146, '끝 시각이 아직 없다', fade(u, 1.4)); } }
    if (k >= 2) { const r = bar(X, b.spans[0], k === 2 ? { dur: 0 } : p.spans[0], 124, 34, u, 0);
      if (k === 2) { el('line', { x1: r.x + r.w, y1: 116, x2: r.x + r.w, y2: 166, stroke: INK, 'stroke-width': 2 });
        lbl(250, 82, 'process()', fade(u, 0.3), { fill: ACC }); }
      sub(660, 196, '이 250ms 안에서 무엇을 했는지는 보이지 않는다', k === 2 ? fade(u, 1.6) : 1); }
    if (k >= 3) { const sh = k === 3 ? seg(u, 0.3, 1.6) * 2 : 2;
      terminal(60, 266, 840, 100, ['$ uvicorn app:app', ['INFO  checkout done elapsed=250.3ms', 'var(--term)']], sh, { title: 'app 로그' }); }
    if (k === 4) { [['trace_id', 300], ['span', 500]].forEach(([s, x], i) => { const sc = pop(u, 0.3 + i * 0.3);
        pill(x, 396, s, MUT, sc, { mono: true, fs: 14 }); cross(x + tw(s, 14) / 2 + 30, 396, 10, sc); });
      tx(640, 401, '호출 계층이 없으니 필요 없다', { 'font-size': 15, 'font-weight': 700, fill: INK, opacity: fade(u, 1.0) }); } }

  // 2. 서비스를 셋으로 — 각자 다른 키
  const SV = [{ id: 's1', name: 'api', y: 108 }, { id: 's2', name: 'cart', y: 208 }, { id: 's3', name: 'product', y: 308 }];
  function s2(t, c) { const { k, u } = c, b = c.beat, p = c.prev || { spans: [] };
    const X = axis(470, 400, 500, 56, 338, [0, 100, 200, 300, 400, 500]);
    SV.forEach((v, i) => { const sp = b.spans.find((s) => s.id === v.id), on = !!sp;
      card(110, v.y, 150, 54, { rx: 10, text: v.name, fs: 16, fw: 800, mono: true, stroke: on ? INK : GRID, color: on ? INK : OFF, dash: on ? null : '6 5', sw: on ? 2.5 : 1.8 });
      el('rect', { x: 470, y: v.y - 16, width: 400, height: 32, rx: 6, fill: SOFT, opacity: on ? 1 : 0.5 });
      if (!sp) return; const old = p.spans.find((s) => s.id === v.id);
      bar(X, sp, old, v.y - 16, 32, u, 0.3, { col: COL[sp.color] });
      // 서비스마다 따로 만든 trace_id
      const sc = old ? 1 : pop(u, 0.2); el('circle', { cx: 225, cy: v.y, r: 19 * sc, fill: i === 0 ? ACC : WARN });
      tx(225, v.y + 6, sp.traceId, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: PANEL, opacity: sc }); });
    tx(470, 30, '서비스마다 따로 남긴 기록', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    if (k === 1) { pill(330, 70, 'uuid4().hex → A', ACC, pop(u, 0.3), { mono: true, fs: 13.5 }); pill(330, 146, 'x-trace-id: A', INK, pop(u, 1.0), { mono: true, fs: 13.5 }); }
    // 헤더를 실어 보내지만 받는 쪽은 새 키를 만든다
    const hop = (y1, y2, u0) => { grow(110, y1 + 27, 110, y2 - 27, seg(u, u0, u0 + 0.5), MUT); fly(170, y1 + 30, 170, y2 - 30, seg(u, u0 + 0.2, u0 + 1.1), 'x-trace-id: A', { mono: true }); };
    if (k >= 2) { if (k === 2) hop(SV[0].y, SV[1].y, 0.1); else el('line', { x1: 110, y1: SV[0].y + 27, x2: 110, y2: SV[1].y - 27, stroke: MUT, 'stroke-width': 2.2 }); }
    if (k >= 3) { if (k === 3) hop(SV[1].y, SV[2].y, 0.1); else el('line', { x1: 110, y1: SV[1].y + 27, x2: 110, y2: SV[2].y - 27, stroke: MUT, 'stroke-width': 2.2 }); }
    if (k === 2 || k === 3) { const v = SV[k - 1]; cross(300, v.y, 12, pop(u, 1.3)); tx(320, v.y + 5, 'A를 안 이어 씀', { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.4) }); }
    if (k === 4) { [['시작·끝 시각', 270], ['부모-자식 관계', 480], ['DB·Redis 호출', 690]].forEach(([s, x], i) => { const sc = pop(u, 0.3 + i * 0.35);
        card(x, 384, 190, 40, { rx: 20, text: s, fs: 14.5, stroke: BAD, color: BAD, s: sc }); });
      tx(470, 352, '누가 누구를 불렀는지 알 수 없다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.5) }); }
    if (k === 5) { banner(480, 372, 'W3C Trace Context — 공통 규약으로', pop(u, 0.3)); } }

  // 3. SDK — 같은 trace_id 아래 부모-자식
  const PIPE = [['TracerProvider', 150], ['BatchSpanProcessor', 400], ['ConsoleSpanExporter', 660], ['stdout', 870]];
  function tree(c, x0, rows, o) { o = o || {}; const b = c.beat, p = c.prev || { spans: [] }, u = c.u;
    const X = axis(o.x0 || 320, o.w || 540, 500, rows[0] - 26, rows[rows.length - 1] + 30, [0, 100, 200, 300, 400, 500]);
    b.spans.forEach((s, i) => { const y = rows[i], old = p.spans.find((q) => q.id === s.id), nx = x0 + s.depth * 18;
      const op = old ? 1 : fade(u, 0.2), hot = o.hot && o.hot(s);
      if (s.depth > 0) el('path', { d: `M${x0 + (s.depth - 1) * 18 + 6},${y - 22} V${y} H${nx - 4}`, fill: 'none', stroke: MUT, 'stroke-width': 1.6, opacity: op });
      mono(nx, y + 5, s.name, { 'font-size': 13.5, 'font-weight': 700, fill: hot === false ? OFF : hot ? BAD : INK, opacity: op });
      bar(X, s, old, y - 12, 24, u, 0.3, { col: hot === false ? OFF : hot ? BAD : null }); });
    return X; }
  function s3(t, c) { const { k, u } = c, b = c.beat;
    PIPE.forEach(([s, x], i) => { const on = k >= 1 || i === 0 || (k === 0 && i < 3);
      if (i === 3 && k < 1) return; const sc = k === 0 ? pop(u, 0.2 + i * 0.25) : 1;
      card(x, 64, i === 3 ? 100 : tw(s, 14) + 30, 40, { rx: 8, text: s, fs: 14, mono: true, s: sc, stroke: k === 0 ? MUT : INK, dash: k === 0 ? '6 5' : null }); });
    if (k >= 1) [[150, 400], [400, 660], [660, 870]].forEach(([a, bb], i) => { const w1 = tw(PIPE[i][0], 14) / 2 + 15, w2 = i === 2 ? 50 : tw(PIPE[i + 1][0], 14) / 2 + 15;
      grow(a + w1, 64, bb - w2 - 4, 64, k === 1 ? E(u, 0.3 + i * 0.4, 0.9 + i * 0.4) : 1, MUT); });
    if (k >= 2) { pill(150, 118, 'tracer', ACC, k === 2 ? pop(u, 0.3) : 1, { mono: true, fs: 14 }); grow(150, 86, 150, 104, k === 2 ? E(u, 0.2, 0.5) : 1, ACC); }
    if (k < 3) { tx(40, 190, 'span은 아직 없다', { 'font-size': 15, fill: MUT, opacity: k === 2 ? fade(u, 1) : 1 }); return; }
    const rows = [186, 226, 266]; tree(c, 40, rows);
    if (k === 3) pill(600, 128, 'trace_id ' + short(RUN.tid), ACC, pop(u, 0.9), { mono: true, fs: 13.5 });
    else mono(320, 132, 'trace_id ' + RUN.tid, { 'font-size': 13.5, fill: ACC, 'font-weight': 700 });
    if (k >= 4 && k < 6) { const kid = k === 4 ? 'cart' : 'product';
      pill(740, rows[k - 3], 'parent = ' + short(RUN.root), INFO, pop(u, 1.0), { mono: true, fs: 13.5 }); }
    if (k === 6) { dot([[150, 64], [870, 64]], seg(u, 0.1, 1.0), ACC, 7);
      terminal(40, 296, 880, 116, ['{ "name": "cart.get",', '  "context": { "trace_id": "0x' + RUN.tid + '", "span_id": "0x' + RUN.cart + '" },',
        '  "parent_id": "0x' + RUN.root + '", "start_time": …, "end_time": …, "attributes": {} }'], seg(u, 0.8, 2.0) * 3, { title: 'ConsoleSpanExporter 출력 — 실제 실행 (sdk 1.45.2)', fs: 13.5, lh: 21 }); } }

  // 4. traceparent 전파 — 5단계 트리와 Critical Path
  const TP = [['00', MUT, 'version'], ['-', MUT], [RUN.tid, ACC, 'trace_id (32자)'], ['-', MUT], [RUN.cart, INFO, '부모 span_id (16자)'], ['-', MUT], ['03', WARN, 'flags']];
  function s4(t, c) { const { k, u } = c;
    const rows = [146, 176, 206, 236, 266, 296, 326];
    const path = ['s1', 's3', 's5', 's6', 's7'];
    if (k === 5) { el('rect', { x: 34, y: rows[2] - 15, width: 846, height: rows[6] - rows[2] + 30, rx: 8, fill: C.INFOBG, opacity: fade(u, 0.2) });
      tx(870, 360, 'cart 서비스가 만든 span', { 'font-size': 13.5, 'font-weight': 700, fill: INFO, 'text-anchor': 'end', opacity: fade(u, 0.4) }); }
    tree(c, 40, rows, { x0: 330, w: 540, hot: k === 6 ? (s) => (path.includes(s.id) ? u > 0.4 : false) : null });
    if (k === 0) { sub(600, 190, '루트 480ms — 안이 통으로 비어 있다', fade(u, 0.6), { 'font-size': 15 }); }
    // 헤더 줄: api → cart 로 traceparent 가 실려 간다
    if (k >= 3) { const sc = k === 3 ? pop(u, 0.2) : 1;
      card(70, 62, 80, 38, { rx: 8, text: 'api', fs: 15, mono: true, s: sc }); card(890, 62, 80, 38, { rx: 8, text: 'cart', fs: 15, mono: true, s: sc });
      el('line', { x1: 112, y1: 74, x2: 848, y2: 74, stroke: GRID, 'stroke-width': 2 });
      if (k === 3) dot([[112, 74], [848, 74]], seg(u, 0.3, 1.4), ACC, 6);
      let x = 232; const full = TP.map((s) => s[0]).join(''), cw = 9;
      TP.forEach(([s, col, name]) => { const op = k === 3 ? fade(u, 1.0) : 1; mono(x, 58, s, { 'font-size': 15, 'font-weight': 700, fill: col, opacity: op });
        if (name) tx(x + (s.length * cw) / 2, 96, name, { 'font-size': 13.5, fill: col, 'text-anchor': 'middle', 'font-weight': 600, opacity: k === 3 ? fade(u, 1.6) : 1 });
        x += s.length * cw; });
      mono(226, 58, 'traceparent:', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: k === 3 ? fade(u, 1.0) : 1 }); }
    if (k === 3) tx(480, 372, 'flags 03 = sampled(01) + random(02) · SDK 1.45.2 실제 출력', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
    if (k === 4) { snippet(40, 352, ['cart    = requests.get(f"http://cart/items/{uid}")', 'product = requests.get(f"http://product/p/{pid}")'], { fs: 13.5, op: fade(u, 0.3) });
      pill(800, 382, '추적 코드 0줄', GOOD, pop(u, 1.0), { fs: 14 }); }
    if (k === 6) { tx(480, 380, 'Critical Path: api → cart → product → postgres (가장 긴 leaf 150ms)', { 'font-size': 15, 'font-weight': 700, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.2) }); } }

  const quiz = [
    { q: '서비스가 checkout 하나뿐일 때 trace_id를 만들지 않아도 되는 이유는 무엇인가?',
      o: ['호출 계층이 없어 로그 한 줄로 250ms를 설명할 수 있어서', 'FastAPI가 trace_id를 몰래 만들어 주어서', '로그가 trace보다 언제나 정확해서'], a: 0,
      why: '부를 다른 서비스가 없으니 묶을 키도 단위 작업도 필요 없다. elapsed=250.3ms 한 줄이면 끝난다.' },
    { q: 'api가 x-trace-id: A를 헤더에 실어 cart를 불렀을 때 cart 쪽에서 생긴 일은 무엇인가?',
      o: ['A를 이어받아 부모-자식 관계가 저절로 생겼다', '자기 trace_id B를 새로 만들어 api와 연결이 끊겼다', '헤더 때문에 요청이 실패했다'], a: 1,
      why: '받는 쪽이 헤더를 이어 쓰는 약속이 없으면 서비스마다 A, B, C처럼 다른 키가 생긴다.' },
    { q: 'root span 안에서 start_as_current_span으로 span을 하나 더 열면 무엇이 자동으로 정해지는가?',
      o: ['새로운 trace_id', '내보낼 exporter 종류', '부모 span_id가 root의 span_id로'], a: 2,
      why: '실행해 보면 cart.get의 parent_id가 root의 span_id c1bf…ce0c이고 trace_id는 셋이 같다.' },
    { q: 'traceparent 00-9834…a96a-0c0b…e3eb-03에서 세 번째 칸 0c0b…e3eb는 무엇인가?',
      o: ['보낸 쪽의 현재 span_id로, 받는 쪽 span의 부모가 된다', '요청 전체를 묶는 trace_id', '샘플링 비율'], a: 0,
      why: '형식은 version-trace_id-부모 span_id-flags다. 받는 쪽은 세 번째 칸을 부모로 삼아 트리를 잇는다.' },
  ];

  const summary = [
    '서비스가 하나면 시작과 끝 시각을 찍은 로그 한 줄로 250ms를 설명할 수 있다.',
    '서비스를 나누면 서비스마다 다른 trace_id가 생겨 한 요청의 여정을 이을 수 없다.',
    'OpenTelemetry SDK는 자식 span에 같은 trace_id를 주고 부모 span_id를 자동으로 채운다.',
    'traceparent 헤더가 경계를 넘으면 트리가 5단계로 자라고 가장 긴 경로가 드러난다.',
  ];
  const review = [
    { q: 'cart 서비스의 span이 api와 다른 trace로 따로 보인다. 먼저 의심할 것은?',
      o: ['cart의 수신 계측이 꺼져 traceparent를 읽지 않는다', 'span 이름이 너무 길어 잘렸다', 'ConsoleSpanExporter 출력이 늦다'], a: 0,
      why: '보내는 쪽이 traceparent를 붙여도 받는 쪽이 읽어야 부모가 복원된다. 읽지 않으면 새 trace_id가 만들어진다.' },
    { q: '루트 480ms인 trace에서 지연 원인을 찾으려면 무엇부터 보나?',
      o: ['가장 짧은 span부터 차례로', '가장 긴 leaf span에서 위로 이어지는 경로', '맨 처음 시작한 auth.verify_jwt'], a: 1,
      why: '이 trace의 가장 긴 leaf는 postgres.SELECT stock 150ms이고, 그 위로 이어지는 경로가 Critical Path다.' },
    { q: 'trace_id를 uuid로 직접 만들어 모든 호출 헤더에 실었다. 그래도 남는 문제는?',
      o: ['trace_id가 길어서 네트워크가 느려진다', '헤더 이름을 traceparent로 바꾸면 끝난다', 'span 시각과 부모 관계를 손으로 채워야 한다'], a: 2,
      why: '키를 넘겨도 시작·끝 시각, 누가 누구를 불렀는지, DB 호출은 기록되지 않는다. 그래서 표준 SDK와 자동 계측이 필요하다.' },
  ];

  R.page({ title: 'Span 트리 워터폴', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
