/* V-2-1 OnCall + Runbook — 장면 4개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, tween, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone, cells,
    person, cross, check, clock, axes, line, hbar, terminal, browser } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 장면 1: 주별 교대 + escalation ----------
  const USERS = ['hong', 'kim', 'park', 'lee', 'choi', 'jung', 'kang'];
  const WEEKS = ['05-04', '05-11', '05-18', '05-25', '06-01', '06-08', '06-15', '06-22'];
  function calendar(k, u) { // 8주 × 7일 격자, 주마다 한 명
    const x0 = 150, y0 = 96, cw = 50, rh = 34;
    ['월', '화', '수', '목', '금', '토', '일'].forEach((d, i) => tx(x0 + i * cw + cw / 2 - 2, y0 - 10, d, { 'text-anchor': 'middle', 'font-size': 14, fill: MUT, 'font-weight': 700 }));
    WEEKS.forEach((w, r) => { const y = y0 + r * rh;
      mono(x0 - 12, y + 22, w, { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT });
      for (let d = 0; d < 7; d++) el('rect', { x: x0 + d * cw, y: y + 2, width: cw - 4, height: rh - 6, rx: 4, fill: PANEL, stroke: GRID, 'stroke-width': 1.2 });
      let g = 0;
      if (k === 2) g = r === 0 ? E(u, 0.3, 1.8) : 0;
      if (k === 3) g = E(u, 0.1 + r * 0.25, 0.4 + r * 0.25);
      if (k > 3 || (k === 2 && r === 0)) g = k > 3 ? 1 : g;
      if (g > 0) { const lap = r === 7;
        el('rect', { x: x0, y: y + 2, width: (7 * cw - 4) * g, height: rh - 6, rx: 4, fill: lap ? WARN : ACC, opacity: 0.8 });
        if (k >= 3 && g > 0.9) mono(x0 + 3.5 * cw - 2, y + 22, (k === 2 ? 'hong' : USERS[r % 7]) + (lap ? ' (다시)' : ''), { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: PANEL }); } });
    return { x0, y0, cw, rh }; }
  function ladder(k, u) { // escalation 시각 축 0~20분
    const x0 = 120, w = 720, y = 330, X = (m) => x0 + (w * m) / 20;
    el('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: MUT, 'stroke-width': 2 });
    [0, 5, 10, 15, 20].forEach((m) => { el('line', { x1: X(m), y1: y, x2: X(m), y2: y + 6, stroke: MUT }); mono(X(m), y + 24, 'T+' + m + '분', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
    const rules = [[0, 5, 'primary', ACC], [5, 15, 'secondary', WARN], [15, 20, '팀 리드', BAD]];
    rules.forEach(([a, b, n, col], i) => { const show = k === 5 ? (i === 0 ? 1 : 0) : k >= 6 ? 1 : 0; if (!show) return;
      const g = k === 5 ? E(u, 0.6, 1.6) : (i === 0 ? 1 : E(u, 0.2 + (i - 1) * 0.8, 0.9 + (i - 1) * 0.8));
      el('rect', { x: X(a), y: y - 34, width: (X(b) - X(a)) * g, height: 24, rx: 5, fill: col, opacity: 0.25 });
      person(X(a) + 22, y - 96, null, { s: 0.75 * clamp(g * 3), stroke: col });
      tx(X(a) + 46, y - 92, 'rule ' + (i + 1) + ' · ' + n, { 'font-size': 15, 'font-weight': 800, fill: col, opacity: clamp(g * 3) });
      if (i < 2) mono((X(a) + X(b)) / 2, y - 16, (b - a) + '분 대기', { 'font-size': 14, 'text-anchor': 'middle', 'font-weight': 700, opacity: g > 0.9 ? 1 : 0 }); });
    if (k === 5) dot([[X(0), y - 22], [X(5), y - 22]], seg(u, 0.6, 1.6), ACC, 7); }
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { const s = pop(u, 0.2); card(480, 150, 360, 80, { rx: 12, stroke: ACC, sw: 2.4, s });
      mono(480, 142, 'pagerduty_schedule', { 'text-anchor': 'middle', 'font-size': 15, fill: MUT, opacity: clamp(s) }); mono(480, 170, 'ops-primary-weekly', { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: ACC, opacity: clamp(s) });
      clock(480, 290, 34, E(u, 0.9, 2.2), INFO, 'Asia/Seoul');
      sub(480, 370, '교대 시각을 셀 기준 시간대', fade(u, 1.8)); return; }
    if (k <= 3) { const g = calendar(k, u);
      if (k === 1) { const x = g.x0, y = g.y0 + 4, s = pop(u, 0.4); el('path', { d: `M${x - 2},${y - 2} l-10,-16 h20 z`, fill: BAD, opacity: clamp(s) });
        card(720, 160, 300, 74, { rx: 10, stroke: INK, sw: 2, s: pop(u, 0.8) }); mono(590, 152, 'start', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.9) }); mono(590, 178, 'virtual_start', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.9) });
        mono(860, 165, '2026-05-04 09:00', { 'font-size': 15, 'text-anchor': 'end', 'font-weight': 800, opacity: fade(u, 1.1) });
        tx(720, 240, '두 값을 같게 두면 주차가 어긋나지 않는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); }
      if (k === 2) { mono(720, 150, '604800초', { 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: ACC });
        mono(720, 190, '÷ 86400 = 7일', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, opacity: fade(u, 0.6) });
        tx(720, 240, '한 사람이 한 주를 통째로 맡는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.6) }); }
      if (k === 3) { tx(720, 150, '7명 → 7주에 한 번', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800 });
        tx(720, 190, '8주째 06-22에 hong 차례가 다시 온다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.2) }); }
      return; }
    if (k === 4) { const pts = [[140, 200, '알람'], [480, 200, 'escalation policy'], [820, 200, 'schedule']];
      pts.forEach(([x, y, n], i) => { const s = pop(u, 0.2 + i * 0.5); card(x, y, i === 1 ? 240 : 160, 60, { rx: 10, text: n, fs: 16, fw: 800, stroke: i === 1 ? ACC : INK, s }); });
      grow(220, 200, 358, 200, E(u, 0.6, 1.0), ACC); grow(602, 200, 738, 200, E(u, 1.1, 1.5), ACC);
      tx(480, 300, '응답이 없으면 다음 사람에게 넘길 자리가 policy다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k <= 6) { mono(480, 70, 'ops-escalation', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: ACC }); ladder(k, u);
      if (k === 6) tx(480, 120, '무응답이 끝까지 방치되지 않는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.1) });
      return; }
    // k7: follow-the-sun 24시간 띠 (KST)
    const x0 = 80, w = 800, X = (h) => x0 + (w * h) / 24, y = 170;
    [[9, 17, '한국', '09-17', ACC], [17, 25, '유럽', '베를린 10-18', INFO], [1, 9, '미국', 'LA 09-17', WARN]].forEach(([a, b, n, loc, col], i) => {
      const g = E(u, 0.2 + i * 0.5, 0.8 + i * 0.5), segs = b > 24 ? [[a, 24], [0, b - 24]] : [[a, b]];
      segs.forEach(([p, q]) => el('rect', { x: X(p), y, width: (X(q) - X(p)) * g, height: 46, rx: 4, fill: col, opacity: 0.8 }));
      const cx = X(b > 24 ? 21 : (a + b) / 2); tx(cx, y + 30, n, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: PANEL, opacity: g > 0.6 ? 1 : 0 });
      tx(cx, y + 78, loc, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: col, opacity: fade(u, 0.6 + i * 0.5) }); });
    [0, 6, 12, 18, 24].forEach((h) => mono(X(h), y - 10, String(h).padStart(2, '0') + '시', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }));
    tx(480, 120, '모두 KST · 각자 자기 낮에 받는다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800 });
    pill(300, 330, 'override로 휴가 swap', INFO, pop(u, 1.8)); pill(660, 330, '1인 schedule 금지', BAD, pop(u, 2.1)); }

  // ---------- 장면 2: runbook ----------
  function page(k) { // 왼쪽 문서: 섹션이 하나씩 붙는다
    el('rect', { x: 30, y: 30, width: 300, height: 370, rx: 10, fill: PANEL, stroke: INK, 'stroke-width': 2 });
    mono(46, 56, 'runbook/HighLatency.md', { 'font-size': 14, 'font-weight': 800 });
    const sec = ['--- front matter', '1. 증상', '2. 영향', '3. 즉시 조치 (5분)', '4. 진단', '5. 에스컬레이션', '6. 사후', '# 절대 규칙'];
    sec.forEach((s, i) => { if (i > k) return; const y = 92 + i * 38, on = i === k;
      el('rect', { x: 42, y: y - 20, width: 276, height: 30, rx: 5, fill: on ? ACCBG : SOFT }); tx(54, y, s, { 'font-size': 14.5, 'font-weight': on ? 800 : 500, fill: on ? ACC : INK }); }); }
  function s2(t, c) { const { k, u } = c; page(k); const X = 640;
    if (k === 0) { [['severity', 'critical', BAD], ['owner', 'ops-team', INK], ['last_reviewed', '2026-04-15', INFO]].forEach(([a, b, col], i) => {
        const s = pop(u, 0.3 + i * 0.4); card(X, 130 + i * 80, 380, 60, { rx: 10, stroke: col, s }); mono(X - 170, 136 + i * 80, a, { 'font-size': 15, fill: MUT, opacity: clamp(s) }); mono(X + 170, 136 + i * 80, b, { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'end', fill: col, opacity: clamp(s) }); });
      tx(X, 380, '리뷰일이 낡으면 명령어도 낡는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) }); return; }
    if (k === 1) { const ax = axes(410, 90, 440, 220, { x: [0, 15], y: [0, 2.5], yt: [0, 1.5, 2.5], xt: [0, 5, 10, 15], xl: '분', yl: 'p99 (초)' });
      el('line', { x1: ax.X(0), y1: ax.Y(1.5), x2: ax.X(15), y2: ax.Y(1.5), stroke: BAD, 'stroke-dasharray': '6 5', 'stroke-width': 1.8 });
      const pts = [[0, 0.6], [2, 0.7], [4, 0.9], [6, 1.7], [8, 1.8], [10, 1.9], [11, 1.85], [13, 1.9], [15, 2.0]]; line(ax, pts, E(u, 0.2, 1.8), BAD, { sw: 3 });
      el('rect', { x: ax.X(6), y: ax.Y(2.5), width: (ax.X(11) - ax.X(6)) * E(u, 1.4, 2.0), height: 12, rx: 3, fill: BAD, opacity: 0.4 });
      mono(ax.X(8.5), ax.Y(2.5) - 6, '5분 지속', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: BAD, opacity: fade(u, 2.0) });
      sub(630, 370, '그래프 모양은 설명용 · 기준은 1.5초 5분', 1); return; }
    if (k === 2) { const v = Math.round(lerp(0, 300, E(u, 0.3, 1.8)));
      mono(X, 170, '~' + v + '건', { 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 800, fill: BAD }); tx(X, 214, '시간당 이탈 추정', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700 });
      ['주문 흐름 지연', '결제 타임아웃'].forEach((s, i) => pill(X - 100 + i * 200, 280, s, WARN, pop(u, 1.4 + i * 0.3)));
      tx(X, 360, '기술 지표가 아니라 비즈니스 말로 적는다', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    if (k === 3) { const steps = ['/ack HighLatency', 'Grafana: 어느 endpoint?', '최근 30분 배포?'];
      steps.forEach((s, i) => { const s2 = pop(u, 0.2 + i * 0.35); card(X - 80, 100 + i * 58, 290, 44, { rx: 8, text: (i + 1) + '. ' + s, fs: 14.5, stroke: INK, s: s2 }); });
      card(X - 80, 300, 200, 50, { rx: 25, text: 'YES', fs: 16, fw: 800, stroke: BAD, color: BAD, s: pop(u, 1.4) });
      mono(X - 80, 365, 'kubectl rollout undo', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.7) });
      card(X + 170, 300, 150, 50, { rx: 25, text: 'NO → 진단', fs: 15, stroke: MUT, s: pop(u, 1.6) });
      clock(X + 170, 150, 40, E(u, 0.2, 2.6), WARN, '5분 안에'); return; }
    if (k === 4) { [['Tempo trace · critical path', 0], ['Loki {app="api"} |= "slow"', 1], ['DB pool · max_conn vs active', 2], ['외부 API 응답 (PG · 메시징)', 3]].forEach(([s, i]) => {
        const y = 110 + i * 62, on = u > 0.5 + i * 0.45; el('rect', { x: 400, y: y - 16, width: 28, height: 28, rx: 5, fill: PANEL, stroke: INK, 'stroke-width': 2 });
        if (on) check(414, y - 2, 9, pop(u, 0.5 + i * 0.45)); mono(444, y + 5, s, { 'font-size': 15, 'font-weight': 700 }); });
      tx(X, 380, 'rollback으로 안 풀릴 때만 · 10~30분', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 5) { const x0 = 400, w = 460, Xm = (m) => x0 + (w * m) / 60, y = 260;
      el('line', { x1: x0, y1: y, x2: x0 + w * E(u, 0.1, 1.2), y2: y, stroke: INK, 'stroke-width': 3 });
      [[0, 'on-call 혼자', INK], [30, '@backend-lead', WARN], [60, 'incident commander', BAD]].forEach(([m, n, col], i) => { const s = pop(u, 0.4 + i * 0.6);
        el('circle', { cx: Xm(m), cy: y, r: 8 * clamp(s), fill: col }); mono(Xm(m), y + 30, m + '분', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT });
        person(Xm(m), y - 70, null, { s: 0.75 * s, stroke: col }); tx(Xm(m), y - 112, n, { 'text-anchor': i === 2 ? 'end' : i === 0 ? 'start' : 'middle', 'font-size': 14.5, 'font-weight': 800, fill: col, opacity: clamp(s) }); });
      tx(X, 360, '비즈니스 영향은 PM @hong에게 통보', { 'text-anchor': 'middle', 'font-size': 15, opacity: fade(u, 2.0) }); return; }
    if (k === 6) { clock(500, 180, 46, E(u, 0.2, 1.6), INFO, '24시간 내');
      card(740, 150, 220, 56, { rx: 10, text: 'postmortem 작성', fs: 15.5, fw: 800, stroke: INFO, s: pop(u, 0.8) });
      card(740, 240, 220, 56, { rx: 10, text: 'runbook 개선 PR', fs: 15.5, fw: 800, stroke: GOOD, s: pop(u, 1.4) });
      tx(630, 350, 'runbook도 장애마다 조금씩 좋아진다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    // k7 절대 규칙
    browser(560, 170, 300, 150, 'PR · alert 추가', { s: pop(u, 0.2) });
    mono(430, 170, 'runbook_url: (없음)', { 'font-size': 14.5, fill: BAD, opacity: fade(u, 0.6) }); cross(660, 180, 18, pop(u, 1.0));
    tx(760, 182, 'reject', { 'font-size': 20, 'font-weight': 800, fill: BAD, opacity: fade(u, 1.1) });
    ['Q1', 'Q2', 'Q3', 'Q4'].forEach((q, i) => { const s = pop(u, 1.5 + i * 0.2); card(440 + i * 110, 330, 90, 44, { rx: 8, text: q + ' 리뷰', fs: 14.5, stroke: INFO, s }); }); }

  // ---------- 장면 3: 대응 속도 (SLA · MTTA · MTTR) ----------
  const SLA = [['Sev1', '전체 다운', '5분', '30분', '4시간', BAD], ['Sev2', '부분 다운', '15분', '2시간', '1일', WARN], ['Sev3', '단일 기능', '1시간', '1일', '1주', INFO], ['Sev4', '영향 없음', '4시간', '1주', '협의', MUT]];
  function slaTable(k, u, op) { const cols = [60, 170, 340, 480, 640], heads = ['Severity', '정의', 'Ack', 'Mitigation', 'Resolution'];
    heads.forEach((h, i) => tx(cols[i], 70, h, { 'font-size': 15, 'font-weight': 800, fill: MUT, opacity: op }));
    el('line', { x1: 50, y1: 82, x2: 800, y2: 82, stroke: GRID, 'stroke-width': 1.5, opacity: op });
    SLA.forEach((r, i) => { const show = k >= 2 || (k === 1 && i === 0); if (!show) return; const fresh = (k === 1 && i === 0) || (k === 2 && i > 0);
      const o = (fresh ? fade(u, 0.3 + (k === 2 ? (i - 1) * 0.4 : 0)) : 1) * op, y = 116 + i * 44;
      if (i === 0) el('rect', { x: 50, y: y - 26, width: 750, height: 38, rx: 6, fill: BADBG, opacity: o });
      r.slice(0, 5).forEach((s, j) => (j >= 2 ? mono : tx)(cols[j], y, s, { 'font-size': 16, 'font-weight': j === 0 ? 800 : 600, fill: j === 0 ? r[5] : INK, opacity: o })); }); }
  function s3(t, c) { const { k, u } = c;
    if (k <= 2) { slaTable(k, u, k === 0 ? fade(u, 0.2) : 1);
      if (k === 0) tx(480, 300, '표를 먼저 합의해야 대응 속도를 따질 수 있다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 1.2) });
      if (k === 2) tx(480, 340, '모든 알람을 Sev1으로 만들면 아무도 뛰지 않는다', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.8) });
      return; }
    if (k === 3) { const x0 = 120, w = 720, X = (m) => x0 + (w * m) / 30, y = 230;
      el('line', { x1: x0, y1: y, x2: x0 + w * E(u, 0.1, 1.0), y2: y, stroke: INK, 'stroke-width': 3 });
      [[0, 'triggered', BAD], [3, 'ack', WARN], [27, 'resolved', GOOD]].forEach(([m, n, col], i) => { const s = pop(u, 0.3 + i * 0.4);
        el('circle', { cx: X(m), cy: y, r: 9 * clamp(s), fill: col }); mono(X(m), y + 34, n, { 'font-size': 15, 'font-weight': 800, fill: col, 'text-anchor': i === 1 ? 'start' : 'middle', opacity: clamp(s) }); });
      const b1 = E(u, 1.3, 1.8), b2 = E(u, 1.8, 2.4);
      el('path', { d: `M${X(0)},${y - 22} V${y - 34} H${lerp(X(0), X(3), b1)} V${y - 22}`, fill: 'none', stroke: WARN, 'stroke-width': 2.5 }); tx(X(1.5), y - 46, 'MTTA', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: WARN, opacity: b1 });
      el('path', { d: `M${X(0)},${y + 58} V${y + 70} H${lerp(X(0), X(27), b2)} V${y + 58}`, fill: 'none', stroke: GOOD, 'stroke-width': 2.5 }); tx(X(13.5), y + 94, 'MTTR', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: GOOD, opacity: b2 });
      sub(480, 400, '둘 다 triggered 시각에서 뺀 값의 평균 · 축은 예시 incident', fade(u, 2.2)); return; }
    if (k === 4) { card(180, 200, 220, 70, { rx: 10, text: 'sla_report.sh\ncurl POST', fs: 15, mono: true, s: pop(u, 0.2) });
      card(760, 200, 260, 70, { rx: 10, text: 'PagerDuty analytics\n/metrics/incidents/all', fs: 14, mono: true, stroke: ACC, s: pop(u, 0.5) });
      fly(290, 180, 630, 180, seg(u, 0.8, 1.6), 'TEAM-OPS · 04-01 ~ 04-30', { mono: true });
      fly(630, 230, 290, 230, seg(u, 1.6, 2.4), '{ data: [...] }', { mono: true, fill: INK });
      sub(480, 320, '집계 결과는 Grafana로', fade(u, 2.3)); return; }
    if (k === 5) { [['MTTA', 180, 5, '3분', WARN], ['MTTR', 1620, 30, '27분', GOOD]].forEach(([n, s, goal, txt, col], i) => { const y = 130 + i * 110, g = E(u, 0.3 + i * 0.5, 1.3 + i * 0.5);
        tx(80, y + 16, n, { 'font-size': 18, 'font-weight': 800, fill: col }); mono(80, y + 42, s + 's', { 'font-size': 15, fill: MUT });
        const W = 560, sec = s / 60, len = W * (sec / goal) * g; el('rect', { x: 220, y, width: W, height: 26, rx: 5, fill: SOFT }); el('rect', { x: 220, y, width: len, height: 26, rx: 5, fill: col });
        el('line', { x1: 220 + W, y1: y - 6, x2: 220 + W, y2: y + 32, stroke: BAD, 'stroke-width': 2 }); mono(220 + W, y - 12, '목표 ' + goal + '분', { 'font-size': 14, 'text-anchor': 'end', fill: BAD });
        mono(220 + len + 8, y + 19, txt, { 'font-size': 16, 'font-weight': 800, opacity: fade(u, 1.0 + i * 0.5) }); });
      tx(480, 380, '4월 incident 24건 · 두 지표 모두 목표 안쪽', { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, opacity: fade(u, 2.2) }); return; }
    if (k === 6) { card(200, 200, 230, 66, { rx: 10, text: 'SLA 위반 incident', fs: 16, fw: 800, stroke: BAD, s: pop(u, 0.2) });
      [['runbook이 부족했나?', 'runbook 보강 PR', 130, INFO], ['알람 자체가 틀렸나?', 'SLO · 임계 재조정', 290, WARN]].forEach(([q, a, y, col], i) => {
        grow(318, 200, 520, y, E(u, 0.6 + i * 0.5, 1.0 + i * 0.5), col); card(650, y, 260, 64, { rx: 10, text: q + '\n' + a, fs: 15, stroke: col, s: pop(u, 0.9 + i * 0.5) }); }); return; }
    // k7 Slack 리포트
    browser(480, 200, 460, 200, '#oncall', { s: pop(u, 0.2) });
    mono(280, 160, '/sla-report', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 0.5) });
    ['이번 주 MTTA · MTTR', '위반 건수'].forEach((s, i) => tx(300, 200 + i * 32, s, { 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 1.0 + i * 0.4) })); }

  // ---------- 장면 4: 건강한 당직 ----------
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { [['야간(22~07) 페이저', '주 5회 초과', BAD], ['같은 alert 반복', '주 3회 이상', WARN], ['오탐 비율', '20% 초과', INFO]].forEach(([n, lim, col], i) => {
        const x = 170 + i * 310, s = pop(u, 0.3 + i * 0.4); card(x, 170, 260, 110, { rx: 12, stroke: col, sw: 2.4, s });
        tx(x, 150, n, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, opacity: clamp(s) }); mono(x, 190, lim, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: col, opacity: clamp(s) }); });
      banner(480, 320, '하나라도 걸리면 SLO · 임계치 재검토 회의', pop(u, 1.8)); return; }
    if (k === 1) { card(260, 190, 220, 70, { rx: 10, text: 'Sev1 호출 1건', fs: 17, fw: 800, stroke: BAD, s: pop(u, 0.2) });
      fly(380, 190, 640, 190, seg(u, 0.7, 1.6), '+0.5일', { fill: GOOD, mono: true, stay: true });
      card(700, 190, 200, 70, { rx: 10, text: 'comp time\n대체 휴가', fs: 16, stroke: GOOD, s: pop(u, 1.4) });
      tx(480, 320, '알람 없는 조용한 주도 운영을 잘한 주로 인정한다', { 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, opacity: fade(u, 2.0) }); return; }
    if (k === 2) { const x0 = 90, w = 780, X = (d) => x0 + (w * d) / 28;
      el('rect', { x: X(0), y: 170, width: (X(21) - X(0)) * E(u, 0.2, 1.2), height: 40, rx: 6, fill: WARN, opacity: 0.6 });
      tx(X(10.5), 196, 'secondary · shadowing 2~3주', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, opacity: fade(u, 1.0) });
      el('rect', { x: X(21), y: 170, width: (X(28) - X(21)) * E(u, 1.9, 2.4), height: 40, rx: 6, fill: ACC, opacity: 0.8 }); tx(X(24.5), 196, 'primary', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: PANEL, opacity: fade(u, 2.2) });
      for (let i = 0; i < 5; i++) { const on = u > 1.0 + i * 0.18; el('rect', { x: X(4) + i * 70, y: 250, width: 56, height: 40, rx: 6, fill: on ? GOODBG : PANEL, stroke: on ? GOOD : GRID, 'stroke-width': 2 }); if (on) check(X(4) + i * 70 + 28, 270, 8, 1); }
      tx(X(4) + 400, 276, 'runbook 5개 직접 실행', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.2) });
      person(X(0) + 20, 110, 'buddy', { s: 0.7 * pop(u, 0.5) }); person(X(0) + 90, 110, '신입', { s: 0.7 * pop(u, 0.3) }); return; }
    if (k === 3) { browser(300, 210, 330, 250, 'handoff doc · 금 17:00', { s: pop(u, 0.2) });
      ['incident 요약 (Sev1/2)', '진행 중 mitigation', '다음 주 배포', 'flaky alert'].forEach((s, i) => { const y = 140 + i * 42; if (u > 0.5 + i * 0.3) check(165, y - 5, 8, pop(u, 0.5 + i * 0.3)); tx(185, y, s, { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.5 + i * 0.3) }); });
      person(640, 200, '이번 주', { s: pop(u, 1.6) }); person(820, 200, '다음 주', { s: pop(u, 1.8) });
      grow(675, 190, 785, 190, E(u, 2.0, 2.4), ACC); mono(730, 172, '15분', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.2) }); return; }
    if (k === 4) { const g = E(u, 0.5, 1.8); tx(120, 150, 'sprint capacity', { 'font-size': 16, 'font-weight': 800 });
      el('rect', { x: 120, y: 170, width: 700, height: 44, rx: 6, fill: SOFT }); el('rect', { x: 120, y: 170, width: lerp(700, 350, g), height: 44, rx: 6, fill: ACC, opacity: 0.8 });
      mono(130 + lerp(700, 350, g), 200, Math.round(lerp(100, 50, g)) + '%', { 'font-size': 18, 'font-weight': 800 });
      if (g > 0.95) { el('rect', { x: 470, y: 170, width: 350, height: 44, rx: 6, fill: WARN, opacity: 0.3 }); tx(645, 198, 'oncall 대응', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: WARN }); }
      pill(260, 290, '신규 feature 배정 금지', BAD, pop(u, 2.0)); pill(560, 290, '분기 만족도 설문', INFO, pop(u, 2.2)); pill(790, 290, '누적 시간 추적', INFO, pop(u, 2.4)); return; }
    // k5: 안티패턴 + 4지표
    [['"그 사람이 잘 아니까"', '지식 단일점'], ['"알람 무시하면 사라져요"', '학습된 무력감']].forEach(([a, b], i) => { const y = 90 + i * 50, s = pop(u, 0.2 + i * 0.3);
      cross(70, y - 5, 9, s); tx(95, y, a, { 'font-size': 15, 'font-weight': 700, opacity: clamp(s) }); tx(440, y, b, { 'font-size': 14.5, fill: BAD, opacity: clamp(s) }); });
    R.meters(40, 220, 880, [{ name: 'MTTA', val: '3분', good: true }, { name: 'MTTR', val: '27분', good: true }, { name: 'MTBF (예시)', val: '14일', good: true }, { name: '야간 페이저 (예시)', val: '2.1/주', good: true }], { h: 80 });
    ['≤ 5분', '≤ 30분', '≥ 7일', '≤ 5/주'].forEach((s, i) => mono(40 + i * (880 - 42) / 4 + 14 + i * 14, 330, '목표 ' + s, { 'font-size': 14, fill: MUT, opacity: fade(u, 1.2 + i * 0.2) })); }

  const quiz = [
    { q: 'rotation_turn_length_seconds = 604800에 users가 7명이면 hong의 다음 차례는 언제인가?',
      o: ['다음 날 아침', '7일 뒤', '7주 뒤인 06-22'], a: 2,
      why: '604800초는 7일이라 한 사람이 한 주를 맡는다. 7명이 한 바퀴 돌면 8주째인 06-22에 hong 차례가 다시 온다.' },
    { q: 'runbook의 즉시 조치에서 최근 30분 안에 배포가 있었다면 먼저 할 일은 무엇인가?',
      o: ['rollback', 'Tempo trace 분석', 'incident commander 지명'], a: 0,
      why: '5분 안의 첫 조치는 서비스 회복이 먼저다. 배포가 있었으면 원인 규명보다 rollback을 하고, 진단은 그 뒤에 한다.' },
    { q: 'PagerDuty가 MTTA 180초, MTTR 1620초를 돌려줬다. 맞는 해석은 무엇인가?',
      o: ['ack 27분, 복구 3분', 'ack 3분, 복구 27분으로 둘 다 목표 안쪽', 'ack 3분, 복구 27분이지만 MTTR 목표를 넘었다'], a: 1,
      why: '180초는 3분으로 목표 5분 안이고, 1620초는 27분으로 목표 30분 안이다.' },
    { q: 'oncall 주에 sprint capacity를 50% 깎는 이유는 무엇인가?',
      o: ['신입 shadowing 시간을 주려고', '호출 대응에 쓸 시간을 일정에서 미리 빼 두려고', 'oncall 수당을 줄이려고'], a: 1,
      why: '호출을 받는 주에는 기능 일정까지 그대로 지면 둘 다 망가진다. 그래서 절반을 덜고 신규 feature도 배정하지 않는다.' },
  ];

  const summary = [
    '당직은 7일 단위로 돌리고, 7명이면 7주에 한 번 차례가 온다. 1인 스케줄은 두지 않는다.',
    'escalation은 primary를 바로 부르고, 5분째 secondary, 15분째 팀 리드에게 넘긴다.',
    'runbook은 증상, 영향, 5분 안의 조치, 진단, 에스컬레이션 순서로 쓰고 alert마다 링크를 단다.',
    '4월 MTTA는 3분, MTTR은 27분이었다. 야간 페이저가 주 5회를 넘으면 임계치를 다시 본다.',
  ];
  const review = [
    { q: '새벽에 알람이 울렸는데 15분째 아무도 ack하지 않았다. 지금 호출받는 사람은?',
      o: ['primary가 한 번 더', 'secondary', '팀 리드'], a: 2,
      why: 'rule 1이 5분, rule 2가 10분을 기다리므로 15분째에는 rule 3의 팀 리드에게 넘어간다.' },
    { q: '같은 alert가 한 주에 세 번 울렸고 매번 runbook대로 rollback해서 끝났다. 먼저 할 일은?',
      o: ['auto-rollback 같은 자동화를 검토한다', 'runbook을 지운다', '등급을 Sev1으로 올린다'], a: 0,
      why: '한 주 3회 반복은 분기 점검의 재검토 기준이다. 사람이 매번 같은 손을 쓰고 있다면 자동화할 차례다.' },
    { q: 'runbook의 명령어가 낡아 새벽 대응이 늦어졌다. 지켜지지 않은 규칙은?',
      o: ['주별 교대', '분기마다 runbook 리뷰', 'comp time 0.5일'], a: 1,
      why: 'last_reviewed를 적고 분기마다 리뷰하는 규칙이 낡은 명령어를 막는다. 장애 뒤 runbook 개선 PR도 같은 역할을 한다.' },
  ];

  R.page({ title: 'OnCall · Runbook', scenes: [s1, s2, s3, s4], quiz, summary, review });
})();
