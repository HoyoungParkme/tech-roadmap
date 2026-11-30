/* V-2-2 관제 체크리스트 (4축 48항목) — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cells,
    cross, check, clock, axes, line, hbar } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const AX = [
    { key: 'metrics', name: 'Metrics', part: 'Part II', col: ACC, groups: [
      ['Prometheus 운영', ['HA 2 노드 이상', 'scrape 15s · retention 30d', '장기 저장 (Thanos)', 'kube-state-metrics + node_exporter']],
      ['4 Golden Signals', ['Latency p50/p95/p99 histogram', 'Traffic rps by route/method', 'Errors 5xx/4xx 비율 + SLO 알람', 'Saturation CPU/Mem/GC/queue']],
      ['Alert Rule 운영', ['alert rule git 버전 관리', 'severity 라벨', 'runbook_url annotation', 'Grafana 대시보드 코드화']]] },
    { key: 'logs', name: 'Logs', part: 'Part III', col: INFO, groups: [
      ['구조화 로그', ['전 서비스 JSON 로그', 'ts / level / service / trace_id', 'PII · 토큰 자동 마스킹', 'prod=INFO, dev=DEBUG']],
      ['Trace 연계', ['trace_id 자동 주입', 'W3C Trace-Context 전파', '로그 → trace 1-click', 'trace → 로그 link out']],
      ['수집 / 저장', ['Fluent Bit / Vector 일관 수집', 'Loki / OpenSearch HA', 'hot / warm / cold retention', '수집 실패 dead-letter 큐']]] },
    { key: 'traces', name: 'Traces', part: 'Part IV', col: WARN, groups: [
      ['OTel SDK', ['전 서비스 SDK 적용', 'FastAPI / Express / gRPC auto 계측', 'DB · cache · queue 자동 계측', '핵심 구간 manual span']],
      ['Collector 운영', ['Collector HA', 'otlp grpc 4317 + http 4318', 'batch · memory_limiter · resource', 'exporter 백엔드 + 백업 + Prom']],
      ['Sampling 정책', ['head sampling parent-based', 'tail: 에러 · 느린 trace 100%', 'high-value endpoint 100%', 'trace ↔ log ↔ metric 이동']]] },
    { key: 'sre', name: 'SRE 운영', part: 'Part V', col: BAD, groups: [
      ['SLO 정의', ['전 production 서비스 SLO 문서', 'SLI recording rule 사전 계산', 'error budget 월별 추적', '분기별 SLO 리뷰']],
      ['Burn Rate Alert', ['multi-window multi-burn-rate', 'fast 1h 14.4x → page', 'slow 6h 6x → ticket', 'on-call rotation + 핸드오프']],
      ['OnCall + Postmortem', ['PagerDuty / Opsgenie 24/7 도달', 'SEV1/SEV2 blameless postmortem', 'action item 분기 내 완료', 'game day 분기 실시']]] },
  ];
  const count = (b) => parseInt(String(b.progressLabel || '0'), 10) || 0;

  // 위: 48칸 진행 막대
  function progress(c) { const n = tween(c.prev ? count(c.prev) : count(c.beat), count(c.beat), c.u), x0 = 60, cw = 15.5;
    for (let i = 0; i < 48; i++) { const a = Math.floor(i / 12), on = i < n - 0.01;
      el('rect', { x: x0 + i * cw + a * 6, y: 24, width: cw - 3, height: 22, rx: 3, fill: on ? AX[a].col : SOFT, opacity: on ? 0.85 : 1 }); }
    mono(905, 41, Math.round(n) + ' / 48', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'end' }); }
  // 왼쪽: 4축 카드 (12점 격자 + ✓)
  function axisCards(c, ai) { const done = c.beat.completed || [], n = count(c.beat);
    AX.forEach((A, i) => { const y = 72 + i * 84, cur = i === ai, ok = done.includes(A.key);
      el('rect', { x: 30, y, width: 230, height: 72, rx: 10, fill: cur ? PANEL : SOFT, stroke: cur ? A.col : ok ? GOOD : GRID, 'stroke-width': cur ? 2.6 : 1.5 });
      tx(44, y + 26, A.name, { 'font-size': 16, 'font-weight': 800, fill: ok || cur ? A.col : MUT }); mono(44, y + 50, A.part, { 'font-size': 13.5, fill: MUT });
      const filled = clamp(n - i * 12, 0, 12);
      for (let d = 0; d < 12; d++) el('circle', { cx: 150 + (d % 4) * 22, cy: y + 18 + Math.floor(d / 4) * 18, r: 6, fill: d < filled ? A.col : PANEL, stroke: d < filled ? A.col : GRID, 'stroke-width': 1.5 });
      if (ok) { const fresh = c.k === 4 && i === ai; check(245, y + 14, 8, fresh ? pop(c.u, 0.4) : 1); } }); }
  function items(A, gi, u) { const [title, list] = A.groups[gi];
    tx(300, 100, title, { 'font-size': 19, 'font-weight': 800, fill: A.col });
    mono(910, 100, (gi + 1) * 4 + ' / 12', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'end', fill: MUT });
    list.forEach((s, i) => { const y = 150 + i * 58, at = 0.4 + i * 0.45, g = E(u, at, at + 0.4);
      el('rect', { x: 300, y: y - 24, width: 610, height: 44, rx: 8, fill: g > 0.5 ? GOODBG : PANEL, stroke: GRID, 'stroke-width': 1.2 });
      el('rect', { x: 314, y: y - 13, width: 22, height: 22, rx: 4, fill: PANEL, stroke: INK, 'stroke-width': 2 }); if (g > 0) check(325, y - 2, 8, pop(u, at));
      tx(350, y + 4, s, { 'font-size': 15.5, 'font-weight': 600 }); mono(900, y + 4, 'PASS', { 'font-size': 14, 'font-weight': 800, fill: GOOD, 'text-anchor': 'end', opacity: fade(u, at + 0.3) }); }); }

  // 축마다 고유 그림 (첫 beat)
  function sig(ai, u) {
    if (ai === 0) { [['Latency', BAD], ['Traffic', ACC], ['Errors', WARN], ['Saturation', INFO]].forEach(([n, col], i) => { const x = 300 + (i % 2) * 310, y = 210 + Math.floor(i / 2) * 100, s = pop(u, 0.9 + i * 0.25);
        card(x + 140, y, 290, 84, { rx: 10, stroke: col, sw: 2, s }); tx(x + 14, y - 20, n, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: clamp(s) });
        const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => [x + 20 + j * 34, y + 22 - ((j * (i + 3) * 7) % 26)]); if (s > 0.6) el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: col, 'stroke-width': 2.5 }); });
      sub(605, 400, '네 신호를 모든 서비스가 같은 규약으로 낸다 · 곡선은 설명용', fade(u, 1.8)); return; }
    if (ai === 1) { const s = fade(u, 0.8);
      R.spans(300, 230, [['{"ts":"…", "level":"error", ', { fill: INK }], ['"service":"checkout", ', { fill: INK }]], { 'font-size': 15, opacity: s });
      R.spans(300, 262, [['"trace_id":"4bf92f3577b34da6…"', { fill: INFO, 'font-weight': 800 }], ['}', { fill: INK }]], { 'font-size': 15, opacity: s });
      grow(560, 276, 700, 330, E(u, 1.4, 2.0), INFO); card(780, 340, 180, 50, { rx: 10, text: 'trace로 1-click', fs: 15, stroke: INFO, s: pop(u, 1.9) });
      sub(450, 380, 'JSON 로그와 trace가 같은 id를 들고 있다', fade(u, 2.2)); return; }
    if (ai === 2) { [['checkout POST /pay', 0, 1], ['auth', 0.05, 0.15], ['db SELECT', 0.2, 0.45], ['stripe.charge', 0.48, 0.95]].forEach(([n, a, b], i) => {
        const y = 210 + i * 42, g = E(u, 0.8 + i * 0.3, 1.2 + i * 0.3), x0 = 470, W = 420;
        tx(300, y + 18, n, { 'font-size': 14.5, 'font-weight': 700, class: 'mono', opacity: g > 0 ? 1 : 0.3 });
        el('rect', { x: x0 + W * a, y, width: Math.max(2, W * (b - a) * g), height: 26, rx: 4, fill: i === 3 ? BAD : WARN, opacity: 0.8 }); });
      sub(600, 400, '요청 하나의 여정을 waterfall 한 장으로 · 막대 길이는 설명용', fade(u, 2.2)); return; }
    const used = 12.1, g = E(u, 0.8, 1.8); tx(300, 220, 'error budget · SLO 99.9% · 30일 = 43.2분', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.6) });
    el('rect', { x: 300, y: 236, width: 600, height: 36, rx: 6, fill: SOFT, stroke: INK, 'stroke-width': 1.8 }); el('rect', { x: 300, y: 236, width: 600 * (used / 43.2) * g, height: 36, rx: 6, fill: WARN });
    mono(300 + 600 * (used / 43.2) * g + 8, 260, used + '분 사용', { 'font-size': 14.5, 'font-weight': 800, opacity: fade(u, 1.8) });
    pill(420, 330, '14.4x → page', BAD, pop(u, 1.9), { mono: true }); pill(640, 330, '6x → ticket', WARN, pop(u, 2.1), { mono: true });
    sub(600, 390, 'V-1-1의 예산 막대와 burn rate 알람을 그대로 점검한다', fade(u, 2.3)); }

  function scene(ai) { return function (t, c) { const { k, u } = c, A = AX[ai];
    progress(c); axisCards(c, ai);
    if (k === 0) { tx(300, 100, 'Phase ' + (ai + 1) + ' · ' + A.name + ' (' + A.part + ')', { 'font-size': 20, 'font-weight': 800, fill: A.col });
      mono(300, 140, '합격선 10 / 12', { 'font-size': 17, 'font-weight': 800, opacity: fade(u, 0.4) });
      el('rect', { x: 460, y: 126, width: 300, height: 20, rx: 4, fill: SOFT }); el('rect', { x: 460, y: 126, width: 250 * E(u, 0.5, 1.2), height: 20, rx: 4, fill: A.col, opacity: 0.7 });
      el('line', { x1: 710, y1: 120, x2: 710, y2: 152, stroke: INK, 'stroke-width': 2 });
      sig(ai, u); return; }
    if (k <= 3) { items(A, k - 1, u); return; }
    // k4: 축 통과
    const all = ai === 3, s = pop(u, 0.3);
    el('circle', { cx: 600, cy: 200, r: 78 * clamp(s), fill: GOODBG, stroke: GOOD, 'stroke-width': 4 }); check(600, 200, 34, s);
    tx(600, 320, A.name + ' 12 / 12', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: A.col, opacity: fade(u, 0.8) });
    tx(600, 356, all ? '네 축 48 / 48 · Part I ~ V 20장을 닫는다' : '카드를 잠그고 다음 축으로', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.3) });
    if (all) banner(600, 396, 'Observability 20 / 20', pop(u, 1.8)); }; }

  const quiz = [
    { q: 'Phase 1 Metrics 축의 합격선은 무엇인가?',
      o: ['12항목 모두 PASS', '12항목 중 10개 이상', '48항목 중 40개 이상'], a: 1,
      why: '스크립트 머리에 "12 항목 중 10 개 이상 OK"라고 적혀 있다. 네 축 모두 같은 합격선을 쓴다.' },
    { q: 'Logs 축에서 trace_id를 로그에 자동으로 넣는 항목이 풀어 주는 문제는 무엇인가?',
      o: ['실패한 요청의 로그에서 그 trace로 바로 건너간다', '로그 저장 용량이 줄어든다', '로그 속 PII가 가려진다'], a: 0,
      why: '로그와 trace가 같은 trace_id를 들고 있어야 로그에서 trace로, trace에서 로그로 한 번에 오갈 수 있다.' },
    { q: 'Traces 축에서 tail sampling을 두는 이유는 무엇인가?',
      o: ['모든 trace를 똑같이 일정 비율만 남기려고', 'trace가 끝난 뒤 에러와 느린 trace를 골라 100% 남기려고', 'Collector를 HA로 띄우려고'], a: 1,
      why: '평상시는 parent-based head sampling으로 비용을 줄이고, 꼭 봐야 할 에러·느린 trace는 tail sampling으로 다 남긴다.' },
    { q: 'SRE 운영 축의 Burn Rate Alert 묶음에서 fast burn 1h 14.4x는 어디로 보내는가?',
      o: ['ticket', '대시보드에만 표시', 'page'], a: 2,
      why: '14.4x는 1시간에 예산 2%를 쓰는 빠른 소진이라 즉시 page로 사람을 부른다. 느린 6x는 이 팀 정책에서 ticket이다.' },
  ];

  const summary = [
    '관측 체계는 Metrics, Logs, Traces, SRE 운영 네 축을 12항목씩, 모두 48항목으로 점검한다.',
    '축마다 12항목 중 10개 이상이면 통과이고, 한 축을 마치면 다음 축으로 넘어간다.',
    'Metrics는 4 Golden Signals를 같은 규약으로 내고, Logs와 Traces는 trace_id로 서로 오간다.',
    'SRE 운영은 SLO 문서, burn rate 알람, on-call, blameless postmortem까지 갖췄는지 본다.',
  ];
  const review = [
    { q: '로그에는 trace_id가 찍히는데 Grafana에서 그 trace로 넘어갈 수가 없다. 다시 볼 항목은?',
      o: ['Metrics · Alert Rule 운영', 'Logs · Trace 연계', 'SRE · SLO 정의'], a: 1,
      why: 'Logs 축의 Trace 연계 묶음에 "로그 → trace 1-click"과 "trace → 로그 link out"이 있다. 주입만 하고 링크를 안 걸면 이 항목이 비어 있는 것이다.' },
    { q: '알람에 runbook_url이 없어 새벽 대응이 늦어졌다. 체크리스트에서 비어 있던 항목은?',
      o: ['Metrics · runbook_url annotation', 'Traces · tail sampling', 'Logs · retention 정책'], a: 0,
      why: 'Metrics 축의 Alert Rule 운영 묶음이 severity 라벨과 runbook_url annotation을 필수로 둔다. V-2-1의 runbook 규칙과 같은 내용이다.' },
    { q: 'trace 비용을 줄이려고 head sampling 비율만 크게 낮췄더니 에러 trace까지 사라졌다. 함께 걸었어야 할 것은?',
      o: ['hot/warm/cold retention', 'memory_limiter', '에러와 느린 trace를 100% 남기는 tail sampling'], a: 2,
      why: 'head sampling은 요청 시작 때 정하므로 결과를 모른다. 끝난 뒤 보고 고르는 tail sampling이 에러 trace를 지킨다.' },
  ];

  R.page({ title: '관제 체크리스트 48항목', scenes: [scene(0), scene(1), scene(2), scene(3)], quiz, summary, review });
})();
