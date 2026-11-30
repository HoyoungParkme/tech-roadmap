/* IV-1-3 OTel Metric → Prometheus — 장면 6개 (../../anim/engine.js 규칙을 따른다)
 * 그림: Collector 에서 Prometheus 로 가는 세 길(scrape·remote write·OTLP 수신), 이름이 바뀌는 모습, delta→cumulative, exemplar, PromQL.
 * 숫자: 페이지 코드(8889·240/512/530·1042·5m·100000·30s→2m) + 실측
 *   - opentelemetry-exporter-prometheus 0.66b2 로 만든 /metrics: http_server_request_duration_seconds, orders_created_total, queue_size_bytes,
 *     같은 240/512/530 버킷이면 _sum 은 96.2 (값 0.05×240, 0.25×272, 0.9×18 로 기록. 원래 18.7 은 0.1 초과가 290개라 나올 수 없는 값)
 *   - 같은 Counter 를 delta/cumulative 로 읽은 값: [5,3,6,4,2,7] / [5,8,14,18,20,27] (InMemoryMetricReader)
 *   - histogram_quantile(0.95) 를 Prometheus 보간식으로: 0.4875s */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, cells, zone, dbIcon, cross, check, clock, terminal, spans, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const DELTA = [5, 3, 6, 4, 2, 7], CUM = [5, 8, 14, 18, 20, 27];
  const BK = [['0.1', 240], ['0.5', 512], ['+Inf', 530]];
  function note(x, y, s, op, a) { return tx(x, y, s, Object.assign({ 'font-size': 15, 'font-weight': 700, opacity: op ?? 1 }, a || {})); }
  function box(cx, cy, w, h, name, desc, o) { o = o || {}; const g = card(cx, cy, w, h, { rx: 10, stroke: o.stroke || INK, sw: o.sw || 2.2, fill: o.fill || PANEL, s: o.s, op: o.op });
    tx(0, desc ? -4 : 6, name, { 'text-anchor': 'middle', 'font-size': o.fs || 15, 'font-weight': 800, fill: o.stroke || INK, class: o.mono === false ? null : 'mono' }, g);
    if (desc) tx(0, 17, desc, { 'text-anchor': 'middle', 'font-size': 13.5, fill: MUT }, g); return g; }
  function prom(cx, cy, o) { o = o || {}; dbIcon(cx, cy, 'Prometheus', { stroke: o.stroke || WARN, s: o.s }); }
  function tag(x, y, s, col, sc) { card(x, y, tw(s, 13.5) + 20, 28, { rx: 14, stroke: col, sw: 1.8, fill: PANEL, text: s, fs: 13.5, mono: true, fw: 700, color: col, s: sc }); }

  // ---------- 1. 세 경로 ----------
  const P = { cx: 300, cy: 200, px: 790 };
  function s1(t, c) { const { k, u } = c;
    // 앱 → Collector (otlp)
    pill(80, P.cy, 'app SDK', MUT, 1, { fs: 14 });
    for (let i = 0; i < 2; i++) dot([[126, P.cy], [P.cx - 80, P.cy]], ((t * 0.6 + i / 2) % 1), ACC, 5);
    box(P.cx, P.cy, 160, 90, 'Collector', null, { stroke: ACC, mono: false, fs: 16 });
    prom(P.px, P.cy);
    if (k === 0 || k === 1) {
      tag(P.cx, P.cy + 66, '/metrics :8889', ACC, k === 0 ? pop(u, 0.3) : 1);
      const f = k === 0 ? E(u, 0.8, 1.5) : 1;
      grow(P.px - 50, P.cy - 20, lerp(P.px - 50, P.cx + 84, f), P.cy - 20, f, WARN);
      tx(560, P.cy - 34, 'scrape (Prometheus가 당긴다)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: WARN, opacity: k === 0 ? fade(u, 1.4) : 1 });
      if (f >= 1) for (let i = 0; i < 2; i++) dot([[P.cx + 84, P.cy + 12], [P.px - 50, P.cy + 12]], ((t * 0.5 + i / 2) % 1), WARN, 5); }
    if (k === 1) { const y = 340;
      spans(80, y, [['http_server_request_duration_seconds_count{', {}], ['cluster="prod-seoul"', { fill: GOOD, 'font-weight': 800 }], [',', {}], ['service_name="checkout"', { fill: INFO, 'font-weight': 800 }], ['}', {}]], { 'font-size': 14.5, opacity: fade(u, 0.2) });
      tx(420, y + 34, 'const_labels', { 'font-size': 14, 'font-weight': 700, fill: GOOD, opacity: fade(u, 0.9) });
      tx(640, y + 34, 'resource 속성 → 라벨', { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.3) }); }
    if (k === 2) { const f = E(u, 0.3, 1.2);
      grow(P.cx + 84, P.cy + 10, lerp(P.cx + 84, P.px - 50, f), P.cy + 10, f, ACC, { sw: 3 });
      tx(560, P.cy - 8, 'remote write (Collector가 민다)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.0) });
      tag(P.px, P.cy - 80, 'POST /api/v1/write', ACC, pop(u, 1.2));
      tag(P.px - 40, P.cy + 110, '--web.enable-remote-write-receiver', WARN, pop(u, 1.7));
      note(P.cx, 330, '방화벽 뒤·짧게 사는 작업', fade(u, 2.1), { 'text-anchor': 'middle', fill: MUT, 'font-size': 14 }); }
    if (k === 3) { ['otlp', 'batch'].forEach((s, i) => tag(P.cx - 40 + i * 80, P.cy - 80, s, INK, pop(u, 0.2 + i * 0.3)));
      [['prometheus', P.cy - 40], ['prometheusremotewrite', P.cy + 40]].forEach(([s, y], i) => { tag(560, y, s, ACC, pop(u, 0.9 + i * 0.3)); grow(P.cx + 82, P.cy, 472, y, E(u, 0.9 + i * 0.3, 1.3 + i * 0.3), ACC); });
      mono(P.cx, 330, 'metrics: otlp → batch → [두 exporter]', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.6) }); }
    if (k === 4) { grow(P.cx + 84, P.cy - 20, P.px - 50, P.cy - 20, 1, WARN); grow(P.cx + 84, P.cy + 12, P.px - 50, P.cy + 12, 1, ACC);
      [0, 1].forEach((i) => card(P.px, 84 + i * 34, 120, 28, { rx: 6, stroke: BAD, sw: 2, fill: BADBG, text: 'orders_…_total', fs: 13.5, mono: true, color: BAD, s: pop(u, 0.4 + i * 0.4) }));
      note(P.px - 90, 106, '같은 값 ×2', fade(u, 1.2), { 'text-anchor': 'middle', fill: BAD });
      [['상시 서비스', 'scrape', WARN], ['단기·서버리스·방화벽 뒤', 'remote write', ACC]].forEach(([a, b, cl], i) => { const s = pop(u, 1.6 + i * 0.3);
        card(330 + i * 330, 350, 300, 40, { rx: 20, stroke: cl, sw: 2, s }); tx(200 + i * 330, 356, a, { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 1.7 + i * 0.3) });
        mono(460 + i * 330, 356, b, { 'font-size': 14.5, 'font-weight': 800, fill: cl, 'text-anchor': 'end', opacity: fade(u, 1.7 + i * 0.3) }); }); }
    if (k === 5) { const f = E(u, 0.3, 1.2);
      grow(P.cx + 84, P.cy, lerp(P.cx + 84, P.px - 50, f), P.cy, f, INFO, { sw: 3 });
      tx(560, P.cy - 16, 'OTLP 그대로 (otlphttp)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: fade(u, 0.9) });
      tag(P.px - 30, P.cy - 80, '/api/v1/otlp/v1/metrics', INFO, pop(u, 1.1));
      tag(P.px - 60, P.cy + 106, '--web.enable-otlp-receiver', WARN, pop(u, 1.4));
      card(480, 350, 640, 44, { rx: 10, stroke: INFO, sw: 1.8, fill: INFOBG, s: pop(u, 1.8) });
      mono(180, 356, 'translation_strategy: UnderscoreEscapingWithSuffixes', { 'font-size': 14, opacity: fade(u, 1.9) });
      tag(P.cx - 40, 84, 'Prometheus 3.x', INFO, pop(u, 0.4)); } }

  // ---------- 2. 이름·라벨·단위 변환 ----------
  function rename(y, from, unit, to, suffix, u0, u, col) {
    // from 글자를 쓰고 점(.)을 _ 로 바꾼 뒤 접미사가 붙는다
    const f1 = E(u, u0, u0 + 0.5), f2 = E(u, u0 + 0.7, u0 + 1.2), f3 = pop(u, u0 + 1.3);
    mono(80, y, from, { 'font-size': 17, 'font-weight': 700, opacity: 1 - f1 * 0.5 });
    if (unit) pill(120 + tw(from, 17), y - 6, 'unit: ' + unit, MUT, 1, { fs: 13.5, mono: true, op: 1 - f1 * 0.5 });
    const ny = y + 54; let x = 80;
    [...to].forEach((ch) => { const dotSpot = ch === '_'; mono(x, ny, ch, { 'font-size': 17, 'font-weight': 800, fill: dotSpot ? ACC : INK, opacity: dotSpot ? f2 : f1 }); x += tw(ch, 17); });
    if (f3 > 0.02) { card(x + tw(suffix, 17) / 2 + 8, ny - 6, tw(suffix, 17) + 14, 30, { rx: 6, stroke: col, sw: 2, fill: PANEL, s: f3 }); mono(x + 15, ny, suffix, { 'font-size': 17, 'font-weight': 800, fill: col, opacity: Math.min(1, f3) }); }
    grow(60, y + 10, 60, ny - 18, f1, MUT); }
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { terminal(60, 50, 840, 300, ['$ curl http://collector:8889/metrics',
        '# TYPE http_server_request_duration_seconds histogram', 'http_server_request_duration_seconds_bucket{le="0.1"} 240', 'http_server_request_duration_seconds_bucket{le="0.5"} 512',
        'http_server_request_duration_seconds_bucket{le="+Inf"} 530', '# TYPE orders_created_total counter', 'orders_created_total{env="prod"} 1042'], E(u, 0.1, 2.0) * 7, { title: '/metrics', fs: 14.5, lh: 30 });
      note(480, 390, '추측하지 말고 원문을 본다', fade(u, 2.2), { 'text-anchor': 'middle', fill: MUT }); return; }
    if (k === 1) { lbl(480, 50, 'OTLP 이름 → Prometheus 이름', 1, { 'font-size': 17 });
      rename(130, 'http.server.request.duration', 's', 'http_server_request_duration', '_seconds', 0.2, u, ACC);
      tx(80, 290, '① 점(.)은 언더스코어(_)로', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.0) });
      tx(80, 322, '② 단위 s는 이름 끝 _seconds로', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.6) });
      tx(80, 370, 'OTLP 이름 그대로 쿼리하면 "데이터 없음"', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.1) }); return; }
    if (k === 2) { const ax = R.axes(110, 90, 420, 250, { x: [0, 3], y: [0, 600], yt: [0, 200, 400, 600], grid: true, yl: '누적 개수' });
      BK.forEach(([le, n], i) => { const g = E(u, 0.2 + i * 0.4, 0.8 + i * 0.4), h = (ax.Y(0) - ax.Y(n)) * g;
        el('rect', { x: ax.X(i + 0.2), y: ax.Y(0) - h, width: ax.X(0.6) - ax.X(0), height: h, rx: 4, fill: ACC, opacity: 0.75 });
        mono(ax.X(i + 0.5), ax.Y(0) + 22, 'le=' + le, { 'font-size': 14, 'text-anchor': 'middle', fill: MUT });
        if (g > 0.9) mono(ax.X(i + 0.5), ax.Y(n) - 8, String(n), { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' }); });
      [['_bucket', '경계(le)별 누적 개수', ACC], ['_sum', '96.2 (초 합계)', INFO], ['_count', '530 = +Inf 버킷', GOOD]].forEach(([a, b, cl], i) => { const s = pop(u, 1.4 + i * 0.3);
        card(760, 140 + i * 70, 300, 52, { rx: 10, stroke: cl, sw: 2, s }); mono(630, 146 + i * 70, a, { 'font-size': 16, 'font-weight': 800, fill: cl, opacity: fade(u, 1.5 + i * 0.3) });
        tx(890, 146 + i * 70, b, { 'font-size': 13.5, fill: INK, 'text-anchor': 'end', opacity: fade(u, 1.5 + i * 0.3) }); });
      note(760, 370, '히스토그램 하나 → 계열 셋', fade(u, 2.3), { 'text-anchor': 'middle' }); return; }
    if (k === 3) { lbl(480, 50, 'Counter와 resource 속성', 1, { 'font-size': 17 });
      rename(120, 'orders.created', null, 'orders_created', '_total', 0.2, u, GOOD);
      mono(80 + tw('orders_created_total', 17) + 40, 174, '1042', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 1.6) });
      const f = E(u, 1.4, 2.2);
      mono(80, 280, 'resource  service.name = checkout', { 'font-size': 15, fill: MUT, opacity: fade(u, 1.2) });
      grow(240, 290, 240, 318, f, INFO);
      spans(80, 350, [['label     ', { fill: MUT }], ['service_name="checkout"', { fill: INFO, 'font-weight': 800 }]], { 'font-size': 15, opacity: f });
      sub(720, 350, 'conversion 옵션을 켜야 라벨로 승격', fade(u, 2.2), { 'font-size': 14 }); return; }
    // k4: 규칙 네 가지
    lbl(480, 46, '변환 규칙 네 가지 (실측: opentelemetry-exporter-prometheus)', 1, { 'font-size': 16 });
    [['점 → 언더스코어', 'http.server… → http_server…'], ['단위 접미사', 's → _seconds · By → _bytes'], ['Counter는 _total', 'orders.created → orders_created_total'], ['resource 승격은 옵션', 'service.name → service_name']].forEach(([a, b], i) => {
      const y = 100 + i * 70, s = pop(u, 0.2 + i * 0.35);
      card(480, y, 820, 54, { rx: 10, stroke: ACC, sw: 1.8, s }); mono(96, y + 6, String(i + 1), { 'font-size': 18, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.3 + i * 0.35) });
      tx(130, y + 6, a, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.3 + i * 0.35) });
      mono(870, y + 6, b, { 'font-size': 14.5, 'text-anchor': 'end', fill: MUT, opacity: fade(u, 0.4 + i * 0.35) }); });
    mono(480, 400, 'queue.size (unit By)  →  queue_size_bytes', { 'font-size': 14.5, 'text-anchor': 'middle', fill: INFO, 'font-weight': 700, opacity: fade(u, 2.0) }); }

  // ---------- 3. Temporality ----------
  function tchart(o) { const ax = R.axes(90, 70, 470, 270, { x: [0, 6], y: [0, 30], yt: [0, 10, 20, 30], xt: [1, 2, 3, 4, 5, 6], xl: '수집 구간', grid: true }); return ax; }
  function s3(t, c) { const { k, u } = c;
    if (k <= 1) { const ax = tchart();
      const dl = DELTA.map((v, i) => [i + 1, v]);
      R.line(ax, dl, k === 0 ? E(u, 0.2, 1.4) : 1, BAD, { sw: 3 }); R.scatter(ax, dl.map(([a, b]) => [a, b, BAD]), { u: k === 0 ? E(u, 0.2, 1.4) : 1, r: 5 });
      if (k === 0) { [2, 4, 5].forEach((i, j) => { if (u > 1.4 + j * 0.2) cross(ax.X(i + 1), ax.Y(DELTA[i]) - 22, 7); });
        note(620, 120, 'delta: 5 3 6 4 2 7', fade(u, 0.3), { class: 'mono', fill: BAD });
        tx(620, 160, '값이 내려갈 때마다', { 'font-size': 15, opacity: fade(u, 1.5) }); tx(620, 186, 'Counter 리셋으로 읽힌다', { 'font-size': 15, opacity: fade(u, 1.6) });
        note(620, 240, 'rate()를 믿을 수 없다', fade(u, 2.1), { fill: BAD }); return; }
      const cl = CUM.map((v, i) => [i + 1, v]); R.line(ax, cl, E(u, 0.8, 2.0), GOOD, { sw: 3 }); R.scatter(ax, cl.map(([a, b]) => [a, b, GOOD]), { u: E(u, 0.8, 2.0), r: 5 });
      box(740, 110, 250, 50, 'deltatocumulative', null, { stroke: GOOD, s: pop(u, 0.2) });
      note(620, 190, 'cumulative: 5 8 14 18 20 27', fade(u, 1.8), { class: 'mono', fill: GOOD });
      tx(620, 226, '구간 증가분을 이어 더한다', { 'font-size': 15, opacity: fade(u, 2.0) }); return; }
    if (k === 2) { lbl(480, 46, '누적을 내려면 스트림마다 이전 값을 들고 있어야 한다', 1, { 'font-size': 16 });
      el('rect', { x: 120, y: 80, width: 460, height: 230, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5 });
      mono(140, 108, '스트림(이름+라벨)', { 'font-size': 14, fill: MUT, 'font-weight': 700 }); mono(470, 108, '누적값', { 'font-size': 14, fill: MUT, 'font-weight': 700 });
      [['orders_created{env="prod"}', '27'], ['orders_created{env="stage"}', '…'], ['http_…_count{route="/a"}', '…']].forEach(([a, b], i) => { const y = 150 + i * 46, op = fade(u, 0.3 + i * 0.3);
        mono(140, y, a, { 'font-size': 14.5, opacity: op }); mono(500, y, b, { 'font-size': 15, 'font-weight': 800, fill: i ? MUT : GOOD, 'text-anchor': 'middle', opacity: op }); });
      [['max_stale', '5m', '오래 안 온 스트림은 버린다'], ['max_streams', '100000', '스트림 수 상한']].forEach(([a, b, d], i) => { const y = 150 + i * 80, s = pop(u, 1.3 + i * 0.4);
        card(770, y, 300, 62, { rx: 10, stroke: WARN, sw: 2, fill: WARNBG, s }); mono(640, y - 4, a + ': ' + b, { 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.4 + i * 0.4) });
        tx(640, y + 18, d, { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.4 + i * 0.4) }); });
      note(480, 370, '카디널리티가 크면 메모리가 같이 커진다', fade(u, 2.2), { 'text-anchor': 'middle', fill: WARN }); return; }
    if (k === 3) { lbl(480, 46, 'processors 순서', 1, { 'font-size': 17 });
      const row = (y, a, b, ok, s) => { tag(160, y, 'otlp', INK, s); tag(360, y, a, ok ? GOOD : BAD, s); tag(570, y, b, ok ? WARN : BAD, s); tag(780, y, 'prometheus', INK, s);
        const hw = (q) => (tw(q, 13.5) + 20) / 2; [[160 + hw('otlp'), 360 - hw(a)], [360 + hw(a), 570 - hw(b)], [570 + hw(b), 780 - hw('prometheus')]].forEach(([x1, x2]) => grow(x1 + 4, y, x2 - 4, y, s >= 1 ? 1 : 0, ok ? MUT : BAD)); };
      row(140, 'deltatocumulative', 'batch', true, pop(u, 0.3)); check(70, 140, 13, pop(u, 0.8));
      row(270, 'batch', 'deltatocumulative', false, pop(u, 1.2)); cross(70, 270, 11, pop(u, 1.6));
      note(480, 340, '변환을 먼저, 묶기는 나중에', fade(u, 2.0), { 'text-anchor': 'middle' }); return; }
    // k4: SDK 쪽에서 끝내기
    pill(140, 140, 'SDK', INK, 1, { fs: 15 });
    el('rect', { x: 60, y: 200, width: 600, height: 40, rx: 8, fill: INK, opacity: fade(u, 0.2) });
    mono(76, 226, 'OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=cumulative', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.3) });
    const f = E(u, 1.0, 1.8); box(820, 140, 230, 48, 'deltatocumulative', null, { stroke: OFF, op: 1 - 0.4 * f });
    if (f > 0.5) cross(820, 140, 14, f);
    note(820, 200, 'Collector 변환이 필요 없다', fade(u, 1.8), { 'text-anchor': 'middle', fill: GOOD, 'font-size': 14.5 });
    note(480, 330, 'SDK를 못 고칠 때만 Collector에서 바꾼다', fade(u, 2.2), { 'text-anchor': 'middle', fill: MUT }); }

  // ---------- 4. Exemplar ----------
  const PER = [240, 272, 18];   // 버킷별 개수 (누적 240/512/530 에서)
  function hist(o) { o = o || {}; const ax = R.axes(90, 80, 420, 250, { x: [0, 3], y: [0, 300], yt: [0, 100, 200, 300], yl: '요청 수', grid: true });
    ['≤0.1s', '0.1~0.5s', '>0.5s'].forEach((s, i) => { const h = ax.Y(0) - ax.Y(PER[i]);
      el('rect', { x: ax.X(i + 0.15), y: ax.Y(0) - h * (o.g ?? 1), width: ax.X(0.7) - ax.X(0), height: h * (o.g ?? 1), rx: 4, fill: i === 1 ? ACC : OFF, opacity: 0.8 });
      mono(ax.X(i + 0.5), ax.Y(0) + 22, s, { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); }); return ax; }
  function exDot(ax, s) { const x = ax.X(1.5), y = ax.Y(PER[1]) - 30; el('path', { d: `M${x},${y - 11} L${x + 11},${y} L${x},${y + 11} L${x - 11},${y} Z`, fill: WARN, stroke: INK, 'stroke-width': 1.5, transform: `translate(${x * (1 - s)} ${y * (1 - s)}) scale(${s})` }); return [x, y]; }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { pill(90, 200, 'SDK', INK, 1, { fs: 15 }); box(380, 200, 230, 60, 'prometheusremotewrite', null, { stroke: ACC, fs: 14 });
      dbIcon(780, 200, 'Prometheus', { stroke: WARN });
      const f = E(u, 0.3, 2.2), x = lerp(130, 720, f);
      card(x, 150, 92, 30, { rx: 6, stroke: ACC, sw: 2, fill: ACCBG, text: '샘플 512', fs: 13.5, color: ACC });
      card(x, 112, 164, 28, { rx: 14, stroke: WARN, sw: 2, fill: WARNBG, text: 'trace_id=a1b2c3', fs: 13.5, mono: true, color: INK, op: fade(u, 0.5) });
      note(380, 300, '켜는 옵션 없이 함께 실린다', fade(u, 1.6), { 'text-anchor': 'middle', fill: ACC });
      card(380, 350, 260, 32, { rx: 6, stroke: BAD, sw: 1.6, fill: BADBG, text: 'send_exemplars: true', fs: 13.5, mono: true, color: BAD, s: pop(u, 2.0) });
      if (u > 2.2) el('line', { x1: 255, y1: 350, x2: 505, y2: 350, stroke: BAD, 'stroke-width': 2.5 }); return; }
    if (k === 1) { dbIcon(200, 200, 'Prometheus', { stroke: WARN });
      tag(200, 92, '--enable-feature=exemplar-storage', WARN, pop(u, 0.3)); tag(200, 320, '--web.enable-remote-write-receiver', WARN, pop(u, 0.6));
      const cx = 640, cy = 200, n = 16, fill = Math.floor(E(u, 0.8, 2.4) * n * 1.4);
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * 2 * Math.PI, x = cx + Math.cos(a) * 100, y = cy + Math.sin(a) * 100;
        el('circle', { cx: x, cy: y, r: 12, fill: i < fill % (n + 1) || fill > n ? WARNBG : PANEL, stroke: i === fill % n ? WARN : GRID, 'stroke-width': 2 }); }
      mono(cx, cy - 6, 'max_exemplars', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
      mono(cx, cy + 18, '100000', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN });
      tx(cx, cy + 140, '원형 버퍼 — 차면 가장 오래된 것부터 밀려난다', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.8) }); return; }
    const ax = hist({ g: 1 });
    const [ex, ey] = exDot(ax, k === 2 ? pop(u, 0.2) : 1);
    if (k === 2) { spans(70, 395, [['…_bucket{le="0.5"} ', {}], ['512', { 'font-weight': 800, fill: ACC }], [' # ', { fill: MUT }], ['{trace_id="a1b2c3"}', { fill: WARN, 'font-weight': 800 }], [' 0.47', { fill: INFO, 'font-weight': 800 }]], { 'font-size': 15, opacity: fade(u, 0.6) });
      [['값', ACC, 600, 150], ['# 뒤 = exemplar', WARN, 600, 200], ['그 요청의 실제 지연 0.47s', INFO, 600, 250]].forEach(([s, cl, x, y], i) => tx(x, y, s, { 'font-size': 15, 'font-weight': 700, fill: cl, opacity: fade(u, 1.0 + i * 0.4) }));
      tx(600, 300, 'OpenMetrics 형식에서만 쓴다', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) }); return; }
    if (k === 3) { const f = E(u, 0.4, 1.0); el('circle', { cx: ex, cy: ey, r: 18 + 10 * (t % 1), fill: 'none', stroke: WARN, 'stroke-width': 2, opacity: 1 - (t % 1) });
      grow(ex + 14, ey, 600, 120, f, WARN, { sw: 2.5 });
      el('rect', { x: 600, y: 90, width: 320, height: 200, rx: 10, fill: PANEL, stroke: INFO, 'stroke-width': 2, opacity: fade(u, 1.0) });
      tx(616, 116, 'trace a1b2c3 (Tempo·Jaeger)', { 'font-size': 14, 'font-weight': 800, fill: INFO, opacity: fade(u, 1.1) });
      [[0, 280], [20, 200], [40, 90], [140, 120]].forEach(([s, w], i) => { const g = E(u, 1.2 + i * 0.2, 1.6 + i * 0.2); el('rect', { x: 620 + s, y: 136 + i * 34, width: w * g, height: 22, rx: 4, fill: i === 2 ? BAD : INFO, opacity: i === 2 ? 0.9 : 0.4 }); });
      note(480, 400, '무엇이 느린가(메트릭) → 왜 느린가(트레이스)', fade(u, 2.2), { 'text-anchor': 'middle' }); return; }
    // k4: 표본
    for (let i = 0; i < 60; i++) { const b = i % 3 === 2 ? 2 : i % 2, x = ax.X(b + 0.2 + ((i * 37) % 60) / 100), y = ax.Y(10 + ((i * 53) % 230)); if (y < ax.Y(PER[b])) continue;
      el('circle', { cx: x, cy: y, r: 3, fill: MUT, opacity: 0.6 * fade(u, 0.2) }); }
    exDot(ax, 1);
    note(620, 150, '버킷마다 대표 몇 개만', fade(u, 0.8), { fill: WARN });
    tx(620, 186, '모든 요청이 아니다', { 'font-size': 15, opacity: fade(u, 1.2) });
    tx(620, 240, '전수가 필요하면', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.7) }); tx(620, 266, '트레이스 샘플링 정책을 따로 본다', { 'font-size': 14.5, fill: MUT, opacity: fade(u, 1.8) }); }

  // ---------- 5. PromQL ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { const ax = R.axes(90, 80, 380, 240, { x: [0, 6], y: [0, 30], yt: [0, 10, 20, 30], xt: [1, 2, 3, 4, 5, 6], yl: 'orders_created_total', grid: true });
      const cl = CUM.map((v, i) => [i + 1, v]); R.line(ax, cl, E(u, 0.2, 1.2), MUT, { sw: 3 });
      const bx = R.axes(560, 80, 340, 240, { x: [0, 6], y: [0, 10], yt: [0, 5, 10], xt: [1, 2, 3, 4, 5, 6], yl: '구간 증가분', grid: true });
      DELTA.forEach((v, i) => { const g = E(u, 1.0 + i * 0.15, 1.4 + i * 0.15), h = (bx.Y(0) - bx.Y(v)) * g; el('rect', { x: bx.X(i + 0.7), y: bx.Y(0) - h, width: bx.X(0.6) - bx.X(0), height: h, rx: 3, fill: ACC }); });
      note(480, 400, 'rate() = 구간 증가를 초로 나눈 값 · by (service_name)으로 나눈다', fade(u, 2.0), { 'text-anchor': 'middle', 'font-size': 14.5 }); return; }
    if (k === 1) { const ax = R.axes(110, 70, 480, 270, { x: [0, 0.6], y: [0, 600], xt: [0, 0.1, 0.5], yt: [0, 240, 512], yl: '누적 개수', xl: '초' });
      const pts = [[0, 0], [0.1, 240], [0.5, 512]]; R.line(ax, pts, E(u, 0.2, 1.0), ACC, { sw: 3 }); R.scatter(ax, pts.slice(1).map(([a, b]) => [a, b, ACC]), { u: E(u, 0.2, 1.0) });
      const f = E(u, 1.0, 1.6); el('line', { x1: ax.X(0), y1: ax.Y(503.5), x2: lerp(ax.X(0), ax.X(0.4875), f), y2: ax.Y(503.5), stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      if (f >= 1) { const g = E(u, 1.6, 2.1); el('line', { x1: ax.X(0.4875), y1: ax.Y(503.5), x2: ax.X(0.4875), y2: lerp(ax.Y(503.5), ax.Y(0), g), stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 4' }); }
      tx(640, 140, '0.95 × 530 = 503.5번째', { 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.0) });
      tx(640, 176, '0.1~0.5 버킷 안에서 직선 보간', { 'font-size': 14.5, opacity: fade(u, 1.5) });
      mono(640, 226, 'p95 ≈ 0.4875s', { 'font-size': 20, 'font-weight': 800, fill: WARN, opacity: fade(u, 2.1) });
      tx(640, 262, '(페이지 예시 버킷 값으로 계산)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.2) });
      mono(640, 310, 'by (le, http_route)', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { lbl(480, 50, '에러율 = 5xx 요청 ÷ 전체 요청', 1, { 'font-size': 17 });
      const g = E(u, 0.2, 1.2);
      el('rect', { x: 120, y: 120, width: 720 * g, height: 48, rx: 6, fill: SOFT, stroke: MUT, 'stroke-width': 1.5 }); tx(130, 152, '전체 rate', { 'font-size': 15, 'font-weight': 700, opacity: g });
      const h = E(u, 1.0, 1.6); el('rect', { x: 120, y: 200, width: 90 * h, height: 48, rx: 6, fill: BAD, opacity: 0.85 }); tx(230, 232, 'http_response_status_code=~"5.."', { 'font-size': 14.5, class: 'mono', fill: BAD, 'font-weight': 700, opacity: h });
      note(480, 320, '트래픽이 두 배가 되어도 비율은 그대로 비교된다', fade(u, 1.9), { 'text-anchor': 'middle' }); return; }
    if (k === 3) { lbl(480, 50, 'topk(5, …) by (http_route)', 1, { 'font-size': 17, class: 'mono' });
      for (let i = 0; i < 9; i++) { const keep = i < 5, op = keep ? 1 : 1 - E(u, 1.0, 1.8), y = 100 + i * 32, w = 640 - i * 62;
        el('rect', { x: 200, y, width: Math.max(10, w) * E(u, 0.2, 0.9), height: 22, rx: 4, fill: keep ? ACC : OFF, opacity: op });
        mono(180, y + 17, 'route ' + 'ABCDEFGHI'[i], { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT, opacity: op }); }
      note(560, 400, '큰 다섯 개만 남겨 그래프가 엉키지 않게', fade(u, 2.0), { 'text-anchor': 'middle', fill: MUT }); return; }
    // k4: rate 윈도우
    const ax = R.axes(90, 120, 780, 60, { x: [0, 240], y: [0, 1], xt: [0, 60, 120, 180, 240], xl: '초' });
    for (let s = 0; s <= 240; s += 30) el('circle', { cx: ax.X(s), cy: 150, r: 6, fill: INK, opacity: fade(u, 0.1 + s / 600) });
    tx(90, 104, 'scrape_interval 30s마다 표본', { 'font-size': 14.5, 'font-weight': 700, opacity: fade(u, 0.2) });
    const w1 = E(u, 0.6, 1.0), w2 = E(u, 1.2, 1.6);
    el('rect', { x: ax.X(180), y: 210, width: (ax.X(240) - ax.X(180)) * w1, height: 34, rx: 6, fill: BADBG, stroke: BAD, 'stroke-width': 2 });
    tx(ax.X(180) - 12, 233, '[1m] 표본 2개 — 빈약', { 'font-size': 14.5, 'text-anchor': 'end', fill: BAD, 'font-weight': 700, opacity: w1 });
    el('rect', { x: ax.X(120), y: 260, width: (ax.X(240) - ax.X(120)) * w2, height: 34, rx: 6, fill: GOODBG, stroke: GOOD, 'stroke-width': 2 });
    tx(ax.X(120) - 12, 283, '[2m] = 4배 — 관례', { 'font-size': 14.5, 'text-anchor': 'end', fill: GOOD, 'font-weight': 700, opacity: w2 });
    card(480, 360, 420, 40, { rx: 20, stroke: BAD, sw: 2, fill: BADBG, text: 'Gauge에는 rate를 걸지 않는다', fs: 15, color: BAD, s: pop(u, 2.0) }); }

  // ---------- 6. 실무 함정 ----------
  const CK = [['temporality', 'cumulative로 통일'], ['이름 접미사', '_total · _seconds 확인'], ['카디널리티', 'user_id 같은 라벨 제거'], ['전송 방식', 'scrape / remote write'], ['배포 직후', 'up · head_series']];
  function s6(t, c) { const { k, u } = c;
    CK.forEach(([a, b], i) => { if (i > k) return; const y = 70 + i * 66, on = i === k;
      card(190, y, 300, 52, { rx: 10, stroke: on ? ACC : GRID, sw: on ? 2.4 : 1.5, fill: on ? ACCBG : PANEL, s: on ? pop(u, 0.1) : 1 });
      tx(60, y - 2, a, { 'font-size': 15, 'font-weight': 800, fill: on ? ACC : INK }); tx(60, y + 18, b, { 'font-size': 13.5, fill: MUT });
      if (!on) check(318, y, 9, 1); });
    const X = 400;
    if (k === 0) { const ax = R.axes(X + 60, 90, 420, 200, { x: [0, 6], y: [0, 30], yt: [0, 15, 30], grid: true });
      R.line(ax, DELTA.map((v, i) => [i + 1, v]), E(u, 0.2, 1.0), BAD, { sw: 2.5 }); R.line(ax, CUM.map((v, i) => [i + 1, v]), E(u, 1.0, 1.9), GOOD, { sw: 3 });
      tx(X + 80, 340, '톱니면 대개 temporality 불일치', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    if (k === 1) { el('rect', { x: X + 40, y: 110, width: 480, height: 110, rx: 10, fill: INK, opacity: fade(u, 0.1) });
      mono(X + 56, 140, '$ curl collector:8889/metrics', { 'font-size': 14, fill: PANEL, opacity: fade(u, 0.2) });
      spans(X + 56, 176, [['orders_created', { fill: 'var(--term)' }], ['_total', { fill: 'var(--warn)', 'font-weight': 800 }], [' 1042', { fill: PANEL }]], { 'font-size': 14.5, opacity: fade(u, 0.8) });
      spans(X + 56, 204, [['http_server_request_duration', { fill: 'var(--term)' }], ['_seconds', { fill: 'var(--warn)', 'font-weight': 800 }], ['_count 530', { fill: PANEL }]], { 'font-size': 14.5, opacity: fade(u, 1.2) });
      tx(X + 60, 280, '쿼리 이름은 원문에서 그대로 가져온다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 2) { pill(X + 90, 220, 'orders_created_total', INK, 1, { mono: true, fs: 13.5 });
      tag(X + 90, 160, '+ user_id', BAD, pop(u, 0.3));
      const n = Math.round(E(u, 0.6, 2.0) * 14); for (let i = 0; i < n; i++) { const y = 80 + i * 21; grow(X + 196, 220, X + 300, y, 1, BAD, { sw: 1.2, plain: true }); mono(X + 308, y + 5, '{user_id="' + 'abcdefghijklmn'[i] + '…"}', { 'font-size': 13.5, fill: BAD }); }
      tx(X + 60, 400, '값마다 시계열 하나 → 메모리 폭발', { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 2.0) }); return; }
    if (k === 3) { [['상시 서비스', 'scrape', WARN, 140], ['단기 배치·서버리스·방화벽 뒤', 'remote write', ACC, 260]].forEach(([a, b, cl, y], i) => { const s = pop(u, 0.3 + i * 0.5);
        card(X + 270, y, 480, 70, { rx: 12, stroke: cl, sw: 2.2, s }); tx(X + 50, y - 6, a, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.4 + i * 0.5) });
        mono(X + 50, y + 20, b, { 'font-size': 16, 'font-weight': 800, fill: cl, opacity: fade(u, 0.5 + i * 0.5) }); }); return; }
    // k4
    const lamp = pop(u, 0.3); el('circle', { cx: X + 120, cy: 160, r: 30 * lamp, fill: GOOD, opacity: 0.85 }); mono(X + 120, 166, '1', { 'font-size': 22, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle', opacity: lamp });
    mono(X + 120, 222, 'up{job="…"} == 1', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.6) });
    tx(X + 120, 248, '수집 자체가 되는가', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 0.7) });
    el('rect', { x: X + 260, y: 140, width: 260, height: 26, rx: 6, fill: SOFT }); el('rect', { x: X + 260, y: 140, width: 260 * 0.45 * E(u, 1.0, 1.8), height: 26, rx: 6, fill: ACC });
    mono(X + 390, 222, 'prometheus_tsdb_head_series', { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
    tx(X + 390, 248, '시계열 수가 예상 범위인가', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.3) }); }

  // ---------- 확인 문제 ----------
  const quiz = [
    { q: 'Collector의 prometheus exporter(경로 A)를 쓸 때 데이터는 어떻게 Prometheus로 가나?',
      o: ['Collector가 /api/v1/write로 민다', 'Collector가 8889의 /metrics를 열고 Prometheus가 긁어간다', 'Prometheus가 OTLP로 Collector에 보낸다'], a: 1,
      why: 'prometheus exporter는 보내지 않고 차려 둔다. Prometheus가 scrape로 당겨 가므로 타깃 상태(up)도 Prometheus가 관리한다.' },
    { q: 'OTLP Counter orders.created를 PromQL에서 찾을 때 쓸 이름은 무엇인가?',
      o: ['orders.created', 'orders_created', 'orders_created_total'], a: 2,
      why: '점은 언더스코어로 바뀌고 Counter에는 _total이 붙는다. /metrics 원문에서 orders_created_total 1042로 보인다.' },
    { q: 'SDK가 delta로 보내는데 SDK 설정을 고칠 수 없다. Collector에서 할 일은 무엇인가?',
      o: ['deltatocumulative를 batch 앞에 둔다', 'batch를 빼고 그대로 보낸다', 'deltatocumulative를 batch 뒤에 둔다'], a: 0,
      why: 'delta 5 3 6 4 2 7을 이어 더하면 5 8 14 18 20 27이 된다. 변환을 먼저 하고 묶기는 나중에 한다.' },
    { q: 'remote write로 exemplar를 받아 저장하려면 Prometheus에 무엇을 켜야 하나?',
      o: ['Collector exporter의 send_exemplars', 'remote write 수신 플래그와 exemplar-storage 기능', 'scrape_interval을 1초로'], a: 1,
      why: 'Collector의 remote write exporter는 exemplar를 따로 켜지 않아도 싣는다. 받는 쪽이 수신과 저장을 켜야 남는다.' },
    { q: 'scrape_interval이 30s일 때 rate 윈도우로 알맞은 것은 무엇인가?',
      o: ['[30s]', '[1m]', '[2m] 이상'], a: 2,
      why: '관례는 scrape_interval의 4배 이상이다. 30s면 2m 부터라 표본이 충분히 들어온다.' },
    { q: '배포 직후 시계열이 갑자기 수십만 개로 늘었다. 체크리스트에서 먼저 볼 항목은?',
      o: ['고카디널리티 라벨(user_id 등)', 'Counter의 _total 접미사', 'scrape와 remote write 선택'], a: 0,
      why: 'user_id·request_id처럼 값이 무한한 라벨은 값마다 시계열을 만든다. attributes 프로세서로 미리 걷어낸다.' },
  ];

  const summary = [
    'Collector에서 Prometheus로는 scrape, remote write, OTLP 직접 수신 중 하나로 보낸다.',
    '이름의 점은 _로 바뀌고 단위와 Counter의 _total이 붙으니 /metrics 원문을 본다.',
    'delta로 들어오면 deltatocumulative를 batch 앞에 두거나 SDK를 cumulative로 바꾼다.',
    'exemplar는 버킷에 trace_id를 붙여 느린 요청의 트레이스로 바로 건너가게 한다.',
  ];
  const review = [
    { q: 'Grafana에서 http.server.request.duration으로 검색하니 "데이터 없음"이 뜬다. 무엇을 먼저 하나?',
      o: ['Collector를 재시작한다', '/metrics 원문에서 바뀐 이름(…_seconds)을 확인한다', 'rate 윈도우를 늘린다'], a: 1,
      why: '이름은 http_server_request_duration_seconds로 바뀌어 노출된다. 히스토그램은 _bucket·_sum·_count로 펼쳐진다.' },
    { q: 'remote write로 바꾼 뒤 Counter 그래프가 톱니처럼 오르내린다. 가장 먼저 의심할 것은?',
      o: ['SDK가 delta로 보내고 있다', 'const_labels가 빠졌다', 'Prometheus 디스크가 찼다'], a: 0,
      why: 'Prometheus는 누적값을 기대한다. delta는 값이 내려갈 때마다 리셋처럼 읽혀 rate가 엉뚱해진다.' },
    { q: 'p95 지연이 갑자기 뛰었다. 원인 요청 하나를 가장 빨리 보려면?',
      o: ['histogram_quantile 윈도우를 줄인다', '모든 로그를 시간순으로 훑는다', '꼬리 버킷의 exemplar를 눌러 그 trace를 연다'], a: 2,
      why: 'exemplar는 버킷 값에 trace_id와 실제 지연을 붙여 둔다. 그 점을 누르면 트레이스 상세로 바로 간다.' },
  ];

  R.page({ title: 'OTel 메트릭 → Prometheus', scenes: [s1, s2, s3, s4, s5, s6], quiz, summary, review });
})();
