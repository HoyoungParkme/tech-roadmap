/* II-1-1 Prometheus 개론 (pull 모델) — 장면 4개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 앱이 수집기로 쏘는 push 패킷과 Prometheus 가 15초마다 긁어 가는 scrape, Kubernetes Pod 목록이 relabel 로 걸러지는 과정,
 *       2시간 block 이 쌓이고 15일이 지나면 떨어져 나가는 TSDB 디스크.
 * 숫자: 페이지 설정값(15s, 9090, 8125, 1027·3, 15d, 50GB, 19291)과 공식 문서 기본값(scrape_interval 1m, block 2h). */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cross, check, clock, dbIcon, spans } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  const SY = [110, 210, 310], NAMES = ['svc-a', 'svc-b', 'svc-c'];
  function app(i, o) { o = o || {}; const y = SY[i], dead = o.dead, col = dead ? OFF : o.col || INK;
    card(o.x || 230, y, 150, 56, { rx: 10, stroke: col, sw: 2.2, fill: dead ? SOFT : PANEL, op: o.op, s: o.s });
    mono((o.x || 230) - 60, y + 6, o.name || NAMES[i], { 'font-size': 15, 'font-weight': 700, fill: col, opacity: o.op ?? 1 });
    if (o.tag) mono((o.x || 230) + 64, y + 6, o.tag, { 'font-size': 13.5, fill: o.tagCol || MUT, 'text-anchor': 'end', opacity: o.tagOp ?? 1 });
    if (dead) cross((o.x || 230) + 62, y - 22, 9, 1); }
  function users(n, t, ys) { for (let i = 0; i < n; i++) { const y = ys[i % ys.length]; dot([[40, y - 14 + (i % 3) * 14], [150, y]], (t * 0.7 + i / n) % 1, OFF, 4.5); } }

  // ---------- 1. Push ----------
  function s1(t, c) { const { k, u } = c, svc = c.beat.services || [];
    const CX = 770;
    const live = (i) => svc[i] && svc[i].state === 'pushing';
    dbIcon(CX, 200, k === 4 ? '새 주소로 이사' : 'graphite.local:8125', { stroke: k === 2 ? BAD : INK });
    mono(CX, 290, '수집기 (StatsD)', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' });
    SY.forEach((y, i) => { const on = live(i);
      el('line', { x1: 305, y1: y, x2: CX - 50, y2: 200, stroke: on ? WARN : GRID, 'stroke-width': on ? 2.5 : 1.8, 'stroke-dasharray': on ? null : '5 6' });
      if (on) for (let d = 0; d < (k === 2 ? 5 : 2); d++) dot([[305, y], [CX - 50, 200]], (t * (k === 2 ? 1.1 : 0.6) + d / (k === 2 ? 5 : 2) + i * 0.13) % 1, WARN, 5);
      const dead = k === 3 && i > 0 || k === 4 && i === 2;
      app(i, { dead, col: on ? WARN : INK, tag: k >= 1 && (i === 0 || k >= 2) ? ':8125' : null, tagCol: k === 4 ? BAD : WARN }); });
    if (k === 0) { pill(230, 40, 'import statsd', INFO, pop(u, 0.3), { mono: true, fs: 14 });
      sub(CX, 340, '아직 아무도 보내지 않는다', fade(u, 1.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 1) { fly(CX, 150, 230, 64, seg(u, 0.2, 1.2), 'graphite.local:8125', { mono: true, fill: WARN, stay: true });
      sub(520, 380, '앱 코드 안에 수집기 주소가 박힌다', fade(u, 1.4), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 2) { users(18, t, SY);
      fly(320, 70, CX - 40, 140, seg(u, 0.3, 1.4), 'incr login.success', { mono: true, fill: WARN });
      fly(320, 70, CX - 40, 140, seg(u, 1.2, 2.3), 'timing db.query 42', { mono: true, fill: WARN });
      const g = E(u, 0.3, 2.0); el('rect', { x: CX - 60, y: 312, width: 120, height: 12, rx: 4, fill: SOFT }); el('rect', { x: CX - 60, y: 312, width: 120 * (0.2 + 0.8 * g), height: 12, rx: 4, fill: g > 0.7 ? BAD : WARN });
      sub(CX, 346, '요청이 뛰면 메트릭도 같이 뛴다', fade(u, 1.5), { fill: BAD, 'font-weight': 700, 'font-size': 14 }); }
    if (k === 3) { [1, 2].forEach((i, n) => { const x = 520, y = lerp(SY[i], 200, 0.5) + 6;
        card(x, y, 150, 34, { rx: 17, text: n ? '안 보내나?' : '죽었나?', fs: 14.5, stroke: MUT, color: MUT, s: pop(u, 0.6 + n * 0.4) }); });
      sub(CX, 340, '조용한 이유를 구분할 수 없다', fade(u, 1.6), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
    if (k === 4) { [0, 1, 2].forEach((i) => pill(380, SY[i] - 30, '재배포', BAD, pop(u, 0.5 + i * 0.3), { fs: 13.5 }));
      sub(520, 386, '수집기 주소가 바뀌면 보내는 앱 전부를 다시 배포한다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); } }

  // ---------- 2. Pull ----------
  const PX = 760, PY = 120;
  function prom(o) { o = o || {}; card(PX, PY, 190, 64, { rx: 12, fill: ACCBG, stroke: ACC, sw: 2.5, s: o.s });
    tx(PX, PY + 6, 'Prometheus', { 'font-size': 17, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' }); }
  function s2(t, c) { const { k, u } = c;
    prom();
    // 수집 시계: 15초 한 바퀴
    const ph = (t * 0.8) % 1; clock(PX + 140, PY, 22, ph, ACC);
    mono(PX + 140, PY + 44, '15s', { 'font-size': 15, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle' });
    const tgt = k >= 2, down = k === 4;
    SY.forEach((y, i) => { const dead = down && i === 2;
      app(i, { name: tgt ? NAMES[i] + ':9090' : NAMES[i], dead, col: tgt ? GOOD : INK, op: 1 });
      if (tgt) { el('line', { x1: 305, y1: y, x2: PX - 95, y2: PY + 10, stroke: dead ? BADBG : ACC, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: 0.8 });
        const p = (t * 0.45 + i * 0.1) % 1;
        if (p < 0.5) dot([[PX - 95, PY + 10], [305, y]], p * 2, ACC, 6);
        else if (!dead) dot([[305, y], [PX - 95, PY + 10]], (p - 0.5) * 2, GOOD, 6);
        else if (p < 0.6) cross(320, y - 26, 8, 1); } });
    if (k === 0) { sub(PX, 200, 'scrape_interval: 15s', fade(u, 0.4), { 'font-size': 16, fill: INK, 'font-weight': 700, class: 'mono' });
      sub(PX, 226, '적지 않으면 기본값 1m', fade(u, 1.0), { 'font-size': 15 });
      sub(230, 386, '앱 쪽에는 수집기 주소가 없다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k >= 1 && k !== 3 && k !== 5) { const jy = 250; zone(PX - 110, jy, 220, 140, 'job: "my-app"', { fill: SOFT, op: k === 1 ? fade(u, 0.2) : 1 });
      [0, 1, 2].forEach((i) => { const y = jy + 50 + i * 30, filled = k >= 2, s = k === 2 ? pop(u, 0.2 + i * 0.3) : 1;
        el('rect', { x: PX - 92, y: y - 12, width: 184, height: 24, rx: 5, fill: PANEL, stroke: filled ? ACC : GRID, 'stroke-dasharray': filled ? null : '4 4', 'stroke-width': 1.5, opacity: k === 1 ? fade(u, 0.5 + i * 0.2) : 1 });
        if (filled) mono(PX - 80, y + 5, `"${NAMES[i]}:9090"`, { 'font-size': 14, fill: ACC, 'font-weight': 700, opacity: k === 2 ? fade(u, 0.3 + i * 0.3) : 1 }); });
      if (k === 1) sub(PX, jy + 160, '타깃 자리만 만들었다', fade(u, 1.2), { 'font-size': 14 }); }
    if (k === 2) sub(470, 386, '목록은 Prometheus가 갖고, 15초마다 먼저 찾아간다', fade(u, 1.6), { 'font-size': 15, fill: INK, 'font-weight': 700 });
    if (k === 3) { const L = [['# HELP http_requests_total Total HTTP requests', MUT], ['# TYPE http_requests_total counter', MUT],
        ['http_requests_total{method="GET",status="200"} 1027', INK], ['http_requests_total{method="POST",status="500"} 3', BAD]];
      el('rect', { x: 330, y: 238, width: 580, height: 150, rx: 8, fill: INK, opacity: fade(u, 0.2) });
      mono(346, 262, 'GET http://svc-a:9090/metrics', { 'font-size': 13.5, fill: OFF, opacity: fade(u, 0.3) });
      L.forEach(([s, col], i) => mono(346, 290 + i * 24, s, { 'font-size': 13.5, fill: col === BAD ? '#fca5a5' : col === MUT ? OFF : 'var(--term)', 'font-weight': i >= 2 ? 700 : 400, opacity: fade(u, 0.6 + i * 0.35) }));
      sub(620, 222, '텍스트 몇 줄을 띄워 두면 끝', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); }
    if (k === 4) { const rows = [['svc-a:9090', 1], ['svc-b:9090', 1], ['svc-c:9090', 0]];
      el('rect', { x: 360, y: 172, width: 290, height: 150, rx: 10, fill: PANEL, stroke: GRID, 'stroke-width': 1.5, opacity: fade(u, 0.5) });
      tx(380, 196, 'up', { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 0.6) });
      rows.forEach(([n, v], i) => { const y = 226 + i * 30, op = fade(u, 0.8 + i * 0.3);
        mono(380, y, `{instance="${n}"}`, { 'font-size': 14, opacity: op });
        mono(620, y, String(v), { 'font-size': 17, 'font-weight': 800, fill: v ? GOOD : BAD, opacity: op }); });
      sub(500, 386, '응답이 없다는 사실이 up 0으로 기록된다', fade(u, 2.0), { 'font-size': 15, fill: BAD, 'font-weight': 700 }); }
    if (k === 5) { users(24, t, SY);
      const x0 = 340, x1 = 700, y = 386, X = (s) => x0 + (s / 60) * (x1 - x0);
      el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: MUT, 'stroke-width': 1.8 });
      [0, 15, 30, 45, 60].forEach((s, i) => { el('line', { x1: X(s), y1: y - 16, x2: X(s), y2: y + 4, stroke: ACC, 'stroke-width': 3, opacity: fade(u, 0.4 + i * 0.25) });
        mono(X(s), y + 22, s + 's', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
      tx(x0 - 12, y - 2, 'scrape', { 'font-size': 14, 'font-weight': 700, fill: ACC, 'text-anchor': 'end' });
      tx(860, 330, '요청이 몰려도', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      tx(860, 354, '수집은 15초에 한 번', { 'font-size': 15, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.5) }); } }

  // ---------- 3. Service Discovery ----------
  const POD = [['svc-a', true], ['svc-b', true], ['svc-c', false], ['svc-d', null]];
  function pod(i, x, y, o) { o = o || {}; const [n, ann] = POD[i];
    card(x, y, 170, 62, { rx: 10, stroke: o.col || INK, sw: 2, fill: o.fill || PANEL, s: o.s, op: o.op });
    mono(x - 72, y - 6, n, { 'font-size': 15, 'font-weight': 800, opacity: o.op ?? 1 });
    mono(x - 72, y + 16, ann === true ? 'scrape=true' : ann === false ? '(annotation 없음)' : 'app: my-app', { 'font-size': 13.5, fill: ann === false ? OFF : ann === null ? INFO : GOOD, opacity: o.op ?? 1 }); }
  function s3(t, c) { const { k, u } = c;
    zone(30, 40, 470, 360, 'Kubernetes 클러스터', { fill: SOFT });
    card(265, 90, 170, 40, { rx: 8, text: 'K8s API', fs: 15, stroke: INFO, color: INFO });
    const PP = [[150, 180], [380, 180], [150, 280], [380, 280]];
    [0, 1, 2].forEach((i) => pod(i, PP[i][0], PP[i][1], { col: i === 2 && k >= 1 ? OFF : INK }));
    if (k >= 3) pod(3, PP[3][0], PP[3][1], { s: k === 3 ? pop(u, 1.2) : 1, col: k === 4 ? ACC : INFO, fill: k === 4 ? ACCBG : PANEL });
    prom(); mono(PX, PY + 52, 'kubernetes_sd_configs', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
    if (k === 0) { dot([[PX - 95, PY], [350, 90]], seg(u, 0.2, 0.9), INFO, 6); dot([[350, 90], [PX - 95, PY]], seg(u, 0.9, 1.6), INFO, 6);
      pill(560, 70, 'role: pod', INFO, pop(u, 0.3), { mono: true, fs: 14 }); }
    // 타깃 목록
    const LX = 600, LY = 210;
    tx(LX, LY - 14, '타깃 목록', { 'font-size': 14, 'font-weight': 700, fill: MUT });
    const rows = k >= 4 ? 4 : 3;
    for (let i = 0; i < rows; i++) { const y = LY + i * 40, drop = i === 2 && k >= 1, isNew = i === 3;
      const op = k === 0 ? fade(u, 1.4 + i * 0.25) : 1; if (op <= 0) continue;
      el('rect', { x: LX, y, width: 330, height: 32, rx: 6, fill: isNew ? ACCBG : drop ? SOFT : PANEL, stroke: isNew ? ACC : GRID, 'stroke-width': 1.5, opacity: isNew ? pop(u, 0.8) : op });
      let addr = k >= 2 && !drop ? 'podIP:9090' : 'podIP:80';
      if (k === 2 && !drop && u < 1.0) addr = 'podIP:80';
      mono(LX + 12, y + 21, POD[i][0], { 'font-size': 14.5, 'font-weight': 700, fill: drop ? OFF : INK, opacity: isNew ? pop(u, 0.8) : op, 'text-decoration': drop ? 'line-through' : null });
      mono(LX + 318, y + 21, isNew ? 'podIP:9090' : addr, { 'font-size': 14, fill: drop ? OFF : (k === 2 && u >= 1.0 && !drop) ? ACC : MUT, 'text-anchor': 'end', opacity: isNew ? pop(u, 0.8) : op }); }
    if (k === 0) sub(LX + 165, LY + 140, 'Pod이 뜨고 지는 대로 목록이 바뀐다', fade(u, 2.2), { 'font-size': 14.5 });
    if (k === 1) { pill(LX + 165, 330 + 34, 'keep: prometheus.io/scrape = true', GOOD, pop(u, 0.3), { mono: true, fs: 13.5 });
      cross(LX + 300, LY + 96, 9, pop(u, 0.9));
      sub(LX + 165, 396, 'svc-c는 발견됐지만 걸러진다', fade(u, 1.4), { 'font-size': 14.5, fill: BAD, 'font-weight': 700 }); }
    if (k === 2) { pill(LX + 165, 364, 'replace: __address__ ← port annotation', ACC, pop(u, 0.2), { mono: true, fs: 13.5 });
      sub(LX + 165, 396, '주소 끝 포트가 metrics 포트로 바뀐다 (podIP는 예시 표기)', fade(u, 1.4), { 'font-size': 14 }); }
    if (k === 3) { const L = ['kind: ServiceMonitor', 'selector:', '  matchLabels:', '    app: my-app', 'endpoints: port metrics 15s'];
      zone(LX, 334, 330, 74, null, { fill: INFOBG, op: fade(u, 0.2) });
      [L[0], L[3], L[4]].forEach((s, i) => mono(LX + 14, 354 + i * 20, s, { 'font-size': 13.5, fill: i === 1 ? INFO : INK, 'font-weight': i === 1 ? 700 : 400, opacity: fade(u, 0.3 + i * 0.25) }));
      sub(PP[3][0], PP[3][1] + 52, '새 Pod 등장', fade(u, 1.5), { fill: INFO, 'font-weight': 700 }); }
    if (k === 4) { grow(PP[3][0] + 85, PP[3][1] - 10, LX - 6, LY + 136, seg(u, 0.2, 0.8), ACC);
      dot([[PX - 95, PY + 10], [PP[3][0] + 85, PP[3][1]]], (t * 0.5) % 1, ACC, 6);
      sub(LX + 165, 396, '라벨이 맞으면 설정 파일을 고치지 않아도 등록된다', fade(u, 1.2), { 'font-size': 14.5, fill: ACC, 'font-weight': 700 }); } }

  // ---------- 4. TSDB ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { prom(); dot([[PX - 95, PY], [440, 120]], (t * 0.7) % 1, ACC, 6); dot([[PX - 95, PY], [440, 120]], (t * 0.7 + 0.5) % 1, ACC, 6);
      card(360, 120, 160, 60, { rx: 10, text: 'head\n(메모리)', fs: 15, stroke: ACC, fill: ACCBG, color: ACC, s: pop(u, 0.2) });
      el('rect', { x: 290, y: 168, width: 140, height: 22, rx: 4, fill: SOFT, stroke: GRID, opacity: fade(u, 0.5) });
      for (let i = 0; i < 7; i++) el('rect', { x: 296 + i * 19, y: 173, width: 14, height: 12, rx: 2, fill: WARN, opacity: fade(u, 0.6 + i * 0.1) });
      mono(440, 186, 'wal/', { 'font-size': 14, 'font-weight': 700, fill: WARN, opacity: fade(u, 0.6) });
      const n = Math.floor(lerp(0, 4.99, E(u, 1.0, 2.4)));
      for (let i = 0; i < n; i++) card(140 + i * 150, 290, 130, 54, { rx: 8, text: '2h block', fs: 14.5, stroke: INK, s: pop(u, 1.0 + i * 0.35) });
      grow(360, 152, 360, 255, seg(u, 0.9, 1.4), MUT);
      mono(140 + 4 * 150, 296, 'chunks_head/', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 2.2) });
      sub(480, 380, '/prometheus/data 아래에 2시간 단위 block이 쌓인다', fade(u, 2.0), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 1) { card(180, 200, 200, 70, { rx: 10, text: '01HXAB…\n(2h block)', fs: 15, stroke: INK });
      [['chunks/', '실제 값 (압축)', 120], ['index', '라벨 → 시계열', 210], ['meta.json', '시간 범위 등', 300]].forEach(([a, b, y], i) => {
        grow(285, 200, 420, y, seg(u, 0.2 + i * 0.4, 0.6 + i * 0.4), MUT);
        card(520, y, 190, 52, { rx: 8, text: a, fs: 15, mono: true, stroke: i === 1 ? ACC : INK, color: i === 1 ? ACC : INK, s: pop(u, 0.5 + i * 0.4) });
        sub(680, y + 5, b, fade(u, 0.7 + i * 0.4), { 'text-anchor': 'start', 'font-size': 15, fill: INK }); });
      ['job="my-app"', 'instance="svc-a:9090"'].forEach((s, i) => mono(700, 360 + i * 24, s, { 'font-size': 13.5, fill: ACC, opacity: fade(u, 2.0 + i * 0.2) }));
      sub(560, 396, '라벨 검색이 빠른 이유는 index다', fade(u, 2.3), { 'font-size': 14.5, 'font-weight': 700, fill: INK }); return; }
    if (k === 2) { const L = ['--config.file=/etc/prometheus/prometheus.yml', '--storage.tsdb.path=/prometheus/data'];
      el('rect', { x: 60, y: 70, width: 520, height: 100, rx: 10, fill: INK });
      L.forEach((s, i) => mono(80, 110 + i * 34, s.slice(0, Math.round(s.length * E(u, 0.2 + i * 0.6, 0.9 + i * 0.6))), { 'font-size': 15, fill: i === 1 ? '#fca5a5' : 'var(--term)' }));
      dbIcon(780, 140, '/prometheus/data', { stroke: ACC, s: pop(u, 1.3) });
      grow(590, 144, 720, 144, seg(u, 1.4, 1.9), ACC);
      card(780, 300, 220, 56, { rx: 10, text: '영속 볼륨 (PV)', fs: 16, stroke: GOOD, color: GOOD, s: pop(u, 1.9) });
      sub(300, 300, 'Pod이 다시 떠도 block이 남아야 한다', fade(u, 2.1), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 3) { const x0 = 80, x1 = 880, D = (d) => x1 - (d / 20) * (x1 - x0), y = 200;
      el('line', { x1: x0, y1: y + 60, x2: x1, y2: y + 60, stroke: MUT, 'stroke-width': 1.8 });
      [20, 15, 10, 5, 0].forEach((d) => mono(D(d), y + 84, d === 0 ? '오늘' : `${d}일 전`, { 'font-size': 13.5, fill: d === 15 ? BAD : MUT, 'text-anchor': 'middle', 'font-weight': d === 15 ? 800 : 400 }));
      for (let d = 0; d < 20; d++) { const old = d >= 15, f = old ? E(u, 0.8 + (19 - d) * 0.06, 1.6 + (19 - d) * 0.06) : 0;
        el('rect', { x: D(d + 1) + 3, y: y + f * 120, width: (x1 - x0) / 20 - 6, height: 50, rx: 4, fill: old ? BAD : ACC, opacity: (old ? 0.75 : 0.55) * (1 - f) }); }
      el('line', { x1: D(15), y1: y - 30, x2: D(15), y2: y + 70, stroke: BAD, 'stroke-width': 3, 'stroke-dasharray': '6 5', opacity: fade(u, 0.4) });
      pill(D(15), y - 50, 'retention.time = 15d', BAD, pop(u, 0.4), { mono: true, fs: 14 });
      pill(700, 80, 'retention.size = 50GB', WARN, pop(u, 1.4), { mono: true, fs: 14 });
      sub(480, 360, '두 조건 중 먼저 닿는 쪽에서 오래된 block부터 지운다', fade(u, 1.8), { 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    if (k === 4) { prom();
      dbIcon(220, 150, 'thanos-receive:19291', { stroke: INFO, s: pop(u, 0.3) });
      for (let d = 0; d < 5; d++) dot([[PX - 95, PY + 10], [270, 150]], (t * 0.6 + d / 5) % 1, INFO, 5);
      pill(480, 110, 'remote_write', INFO, pop(u, 0.6), { mono: true, fs: 15 });
      card(220, 310, 230, 56, { rx: 10, text: 'Thanos / Mimir', fs: 16, stroke: INFO, color: INFO, s: pop(u, 1.2) });
      sub(560, 310, '복사본을 보내 두고 1년치 조회는 그쪽이 맡는다', fade(u, 1.5), { 'text-anchor': 'start', 'font-size': 15, fill: INK, 'font-weight': 700 }); return; }
    // k5: 역할 나누기
    const x0 = 80, x1 = 880, y = 180;
    el('line', { x1: x0, y1: y + 70, x2: x1, y2: y + 70, stroke: MUT, 'stroke-width': 1.8 });
    const gP = E(u, 0.2, 1.0), gT = E(u, 0.9, 1.9), split = 700;
    el('rect', { x: split, y, width: (x1 - split) * gP, height: 56, rx: 8, fill: ACC, opacity: 0.85 });
    el('rect', { x: split - (split - x0) * gT, y, width: (split - x0) * gT, height: 56, rx: 8, fill: INFO, opacity: 0.75 });
    tx((split + x1) / 2, y + 34, 'Prometheus', { 'font-size': 16, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
    tx((x0 + split) / 2, y + 34, 'Thanos (장기 · 멀티 클러스터)', { 'font-size': 16, 'font-weight': 800, fill: PANEL, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
    mono(split, y + 94, '15일 전', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' }); mono(x1, y + 94, '오늘', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle' }); mono(x0, y + 94, '1년 전', { 'font-size': 14, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.7) });
    banner(480, 100, '최근 15일은 빠르게, 그 이전은 Thanos에서', pop(u, 2.0)); }

  const quiz = [
    { q: 'push 방식에서 svc-c의 메트릭이 끊겼을 때 수집기가 알 수 없는 것은 무엇인가?',
      o: ['svc-c가 죽었는지, 원래 안 보내는지', 'svc-c가 쓰던 수집기 주소', 'svc-a가 보낸 incr 값'], a: 0,
      why: 'push는 앱이 살아서 보낼 때만 데이터가 온다. 조용해진 이유가 장애인지 설정인지 수집기 쪽에서는 구분할 단서가 없다.' },
    { q: 'scrape에 실패한 타깃에 대해 Prometheus가 남기는 것은 무엇인가?',
      o: ['아무것도 남기지 않는다', 'up 시계열에 값 0', '앱에 재시작 요청'], a: 1,
      why: 'Prometheus는 타깃마다 up을 기록한다. svc-c가 응답하지 않으면 up 0이 남아 죽음 자체가 메트릭이 된다.' },
    { q: 'kubernetes-pods job에서 prometheus.io/scrape=true annotation이 없는 Pod은 어떻게 되는가?',
      o: ['K8s API에서 발견되지도 않는다', '15초 뒤 자동으로 타깃에 들어간다', '발견은 되지만 keep 규칙에서 빠진다'], a: 2,
      why: 'role: pod는 Pod을 모두 찾아온다. relabel의 action: keep이 annotation이 true인 것만 남기므로 svc-c는 목록에서 걸러진다.' },
    { q: 'retention.time=15d와 retention.size=50GB를 함께 주면 Prometheus는 언제 block을 지우는가?',
      o: ['15일이 지나야만 지운다', '두 조건 중 먼저 닿는 쪽에서 지운다', '50GB를 넘어야만 지운다'], a: 1,
      why: '둘 다 정하면 먼저 걸리는 한도가 적용된다. 15일이 안 됐어도 50GB를 넘으면 오래된 block부터 지운다.' },
  ];

  const summary = [
    'push 방식은 앱이 수집기 주소를 알고 보내서, 앱이 조용해지면 죽었는지 안 보낸 건지 모른다.',
    'Prometheus는 15초마다 타깃의 /metrics를 가져오고, 실패하면 up 값 0을 남긴다.',
    'Kubernetes에서는 Pod 목록을 API에서 읽고 annotation과 relabel로 거르고 주소를 고친다.',
    '수집한 값은 2시간 block으로 쌓이고 15일이 지나면 지워지며, 장기 보관은 Thanos로 넘긴다.',
  ];
  const review = [
    { q: '트래픽이 열 배로 뛰자 메트릭 수집기가 먼저 죽었다. 어떤 구조로 바꾸면 수집 부하가 트래픽과 떨어지나?',
      o: ['앱마다 수집기 주소를 하나 더 박는다', 'Prometheus가 15초마다 /metrics를 가져가게 한다', '요청마다 timing을 두 번 보낸다'], a: 1,
      why: 'pull에서는 요청이 아무리 몰려도 수집은 타깃당 15초에 한 번이다. 앱은 카운터를 올려 두기만 하면 된다.' },
    { q: '새 Pod svc-d를 띄웠는데 Prometheus 타깃 목록에 보이지 않는다. 먼저 확인할 것은?',
      o: ['Pod에 scrape annotation이나 ServiceMonitor가 고르는 라벨이 있는지', 'retention.time 값', 'remote_write 주소'], a: 0,
      why: 'Service Discovery는 Pod을 찾은 뒤 annotation이나 matchLabels로 거른다. 라벨이 맞지 않으면 발견돼도 타깃이 되지 않는다.' },
    { q: '1년 전 지표를 Prometheus에서 조회했더니 비어 있다. 이유와 대책으로 맞는 것은?',
      o: ['scrape_interval이 15초라서 생긴 일이니 1초로 줄인다', 'WAL이 지워져서 생긴 일이니 WAL을 키운다', '15일 보관이 지나 block이 지워졌으니 remote_write로 Thanos에 남긴다'], a: 2,
      why: 'Prometheus는 15일이 지난 block을 지운다. 오래 볼 데이터는 remote_write로 Thanos 같은 장기 저장소에 복사해 둔다.' },
  ];

  R.page({ title: 'Prometheus 수집 구조', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
