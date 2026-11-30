/* III-2-2 cron / systemd timer — 장면 5개 (../../anim/engine.js 규칙을 따른다) */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, tw, card, mono, sub, lbl, pill, banner, grow, fly, dot, zone,
    cross, check, clock, terminal, lock } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공용 도우미 ----------
  function fileIcon(cx, cy, name, o) { o = o || {}; const s = o.s ?? 1; if (s <= 0.02) return; const g = R.G(cx, cy, s, o.op), col = o.col || INK;
    el('path', { d: 'M-34,-44 h48 l20,20 v68 h-68 z', fill: o.fill || PANEL, stroke: col, 'stroke-width': 2, 'stroke-dasharray': o.dash }, g);
    (o.rows || [1, 1, 1]).forEach((r, i) => el('line', { x1: -24, y1: -20 + i * 14, x2: 22 - (i % 2) * 14, y2: -20 + i * 14, stroke: r === 2 ? ACC : r === 0 ? 'none' : OFF, 'stroke-width': 3.5 }, g));
    if (name) tx(0, 64, name, { 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle', fill: col, class: 'mono' }, g); }
  // 하루 띠: 0~24시, ticks = [시각(시간 단위 소수)]
  function dayStrip(x, y, w, ticks, u, o) { o = o || {}; el('rect', { x, y, width: w, height: 30, rx: 6, fill: SOFT, stroke: GRID });
    [0, 6, 12, 18, 24].forEach((h) => mono(x + (w * h) / 24, y + 50, String(h).padStart(2, '0') + ':00', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }));
    const n = Math.ceil(ticks.length * clamp(u ?? 1));
    ticks.slice(0, n).forEach((h) => el('rect', { x: x + (w * h) / 24 - (o.tw || 1.5) / 2, y: y + 3, width: o.tw || 1.5, height: 24, fill: o.col || ACC, opacity: 0.9 })); }
  // cron 다섯 칸
  const FN = ['분', '시', '일', '월', '요일'], FR = ['0-59', '0-23', '1-31', '1-12', '0-7'];
  function fields(x, y, vals, o) { o = o || {}; vals.forEach((v, i) => { const cx = x + i * 112, hot = (o.hot || []).includes(i), sc = o.pop ? pop(o.u, 0.2 + i * 0.2) : 1;
      card(cx, y, 100, 56, { rx: 10, s: sc, stroke: hot ? ACC : GRID, fill: hot ? ACCBG : PANEL, sw: hot ? 2.6 : 1.6 });
      if (sc > 0.5) { mono(cx, y + 8, v, { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: hot ? ACC : INK });
        tx(cx, y + 50, FN[i], { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT });
        if (o.range) mono(cx, y + 72, FR[i], { 'font-size': 13.5, 'text-anchor': 'middle', fill: OFF }); } }); }
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];

  // ---------- 1. crontab ----------
  function s1(t, c) { const { k, u } = c;
    if (k === 0) { [['edgar', true], ['deploy', false], ['root', false]].forEach(([n, me], i) => { const x = 140 + i * 150;
        fileIcon(x, 120, 'crontab', { s: pop(u, 0.2 + i * 0.2), col: me ? ACC : MUT, rows: me ? [2, 1, 1] : [1, 1, 0] });
        R.person(x, 250, n, { s: 0.8 * pop(u, 0.1 + i * 0.2), stroke: me ? ACC : MUT }); });
      tx(290, 340, '사용자마다 자기 표가 따로 있다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      const ed = E(u, 1.2, 1.8); el('rect', { x: 600, y: 60, width: 330 * ed, height: 220 * ed, rx: 10, fill: INK });
      if (ed > 0.9) { mono(616, 92, '$ crontab -e', { 'font-size': 15, 'font-weight': 700, fill: ACC });
        ['Select an editor.', '  1. /bin/nano', '  2. /usr/bin/vim.basic'].forEach((s, i) => mono(616, 126 + i * 24, s, { 'font-size': 14, fill: 'var(--term)', opacity: fade(u, 1.9 + i * 0.1) }));
        mono(616, 240, 'export EDITOR=vim', { 'font-size': 14.5, fill: PANEL, 'font-weight': 700, opacity: fade(u, 2.3) }); }
      sub(765, 310, '처음 한 번만 묻는다 (선택 화면은 예시)', fade(u, 2.3)); return; }
    if (k === 1) { terminal(20, 30, 470, 150, ['$ crontab -l', '0 3 * * *  /opt/backup.sh', '*/5 * * * *  curl http://localhost/health'], lerp(0, 3, E(u, 0.2, 1.2)), { fs: 14.5 });
      tx(255, 220, '내 잡 목록', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      card(720, 110, 380, 56, { rx: 10, s: pop(u, 1.3), stroke: WARN, fill: WARNBG }); mono(720, 116, '$ sudo crontab -u deploy -l', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.4) });
      lock(560, 200, true, WARN, 1.2 * pop(u, 1.7)); tx(720, 210, '다른 사용자 표는 root 권한', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      sub(255, 250, '(잡 줄은 예시)', fade(u, 1.3)); return; }
    if (k === 2) { const L = ['0 3 * * *  /opt/backup.sh', '*/5 * * * *  /opt/health.sh', '30 * * * *  /opt/sync.sh'];
      zone(20, 30, 430, 230, '$ crontab -r', { fill: BADBG, color: BAD });
      L.forEach((s, i) => { const y = 90 + i * 50, gone = E(u, 0.5 + i * 0.15, 0.9 + i * 0.15);
        mono(40, y, s, { 'font-size': 14.5, fill: gone > 0.5 ? OFF : INK, opacity: 1 - gone * 0.5 });
        if (gone > 0) el('line', { x1: 36, y1: y - 5, x2: 36 + 340 * gone, y2: y - 5, stroke: BAD, 'stroke-width': 2.5 }); });
      tx(235, 290, '묻지 않고 전부 지운다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 1.2) });
      zone(490, 30, 450, 230, '$ crontab my-jobs.cron', { fill: SOFT });
      const sw = E(u, 1.4, 2.1); fileIcon(lerp(600, 800, sw), 150, 'my-jobs.cron', { col: ACC });
      fileIcon(800, 150, 'crontab', { op: 1 - sw, col: MUT });
      tx(715, 290, '파일 내용으로 통째로 바뀐다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) });
      banner(480, 370, '지우기 전에 crontab -l > bak', pop(u, 2.4)); return; }
    if (k === 3) { fileIcon(150, 120, '/etc/crontab', { s: pop(u, 0.2), rows: [2, 2, 1] });
      mono(150, 230, '분 시 일 월 요일 사용자 명령', { 'font-size': 14, 'text-anchor': 'middle', fill: INFO, 'font-weight': 700, opacity: fade(u, 0.6) });
      tx(150, 256, '사용자 칸이 하나 더 있다', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 0.8) });
      ['hourly', 'daily', 'weekly', 'monthly'].forEach((n, i) => { const x = 420 + i * 135, s = pop(u, 0.8 + i * 0.2);
        el('path', { d: `M${x - 50},${100} h36 l10,12 h54 v80 h-100 z`, fill: i === 1 ? ACCBG : PANEL, stroke: i === 1 ? ACC : INK, 'stroke-width': 2, opacity: s });
        mono(x, 220, 'cron.' + n + '/', { 'font-size': 13.5, 'text-anchor': 'middle', fill: i === 1 ? ACC : INK, 'font-weight': 700, opacity: s }); });
      fly(470, 330, 555, 150, seg(u, 1.6, 2.3), 'backup.sh', { mono: true, stay: true });
      tx(620, 300, '실행 권한 있는 스크립트를 넣기만 하면 매일 돈다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      sub(620, 330, '관리자(root) 전용', fade(u, 2.4)); return; }
    // k === 4 : 매분 깨어나기, 로그, PATH
    const m = Math.floor(lerp(0, 5, E(u, 0.1, 1.4)));
    for (let i = 0; i < 6; i++) { const x = 70 + i * 60; el('circle', { cx: x, cy: 80, r: 16, fill: i < m ? ACCBG : SOFT, stroke: i < m ? ACC : GRID, 'stroke-width': 2 }); mono(x, 119, ['02:59', '03:00', '03:01', '03:02', '03:03', '03:04'][i], { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); }
    tx(220, 50, 'cron은 매분 깨어나 표를 본다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 0.2) });
    if (u > 1.4) pill(130, 160, '03:00 → /opt/backup.sh 실행', ACC, pop(u, 1.4), { fs: 14 });
    terminal(400, 30, 540, 110, ['$ sudo grep CRON /var/log/syslog', 'May 19 03:00:01 myhost CRON[1234]: (deploy) CMD (/opt/backup.sh)'], lerp(0, 2, E(u, 1.5, 2.1)), { fs: 13.5 });
    sub(670, 160, '(로그 줄은 예시)', fade(u, 2.0));
    zone(20, 200, 920, 150, '환경변수 함정', { fill: WARNBG, color: WARN });
    mono(40, 260, '로그인 셸 PATH  /usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin…', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.0) });
    mono(40, 292, 'cron의 PATH    /usr/bin:/bin', { 'font-size': 15, 'font-weight': 800, fill: WARN, opacity: fade(u, 2.2) });
    tx(40, 328, '그래서 스크립트 안에서는 절대경로를 쓰거나 PATH를 직접 적는다', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 2.4) }); }

  // ---------- 2. cron 식 다섯 칸 ----------
  function s2(t, c) { const { k, u } = c;
    if (k === 0) { fields(256, 90, ['*', '*', '*', '*', '*'], { pop: true, u, range: true });
      mono(820, 98, 'command', { 'font-size': 20, 'font-weight': 700, fill: MUT, opacity: fade(u, 1.3) });
      grow(256, 210, 704, 210, E(u, 1.3, 2.0), ACC);
      tx(256, 240, '짧은 단위', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.6) }); tx(704, 240, '긴 단위', { 'font-size': 14.5, 'font-weight': 700, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      tx(480, 310, '* = 그 칸의 모든 값 (매번)', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.1) });
      sub(480, 340, '요일의 0과 7은 둘 다 일요일', fade(u, 2.3), { 'font-size': 14.5 }); return; }
    if (k === 1) { const stage = u < 1.0 ? 0 : u < 1.8 ? 1 : 2;
      const V = [['*', '*', '*', '*', '*'], ['30', '*', '*', '*', '*'], ['0', '3', '*', '*', '*']][stage];
      fields(256, 70, V, { hot: stage === 0 ? [] : stage === 1 ? [0] : [0, 1] });
      const ticks = stage === 0 ? Array.from({ length: 24 * 12 }, (_, i) => i / 12) : stage === 1 ? Array.from({ length: 24 }, (_, i) => i + 0.5) : [3];
      dayStrip(80, 190, 800, ticks, stage === 0 ? E(u, 0.1, 0.8) : 1, { tw: stage === 2 ? 4 : 1.5 });
      tx(480, 300, ['매분: 하루 1,440번', '매시 30분: 하루 24번', '매일 03:00: 하루 1번'][stage], { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      sub(480, 330, stage === 0 ? '(띠에는 5분마다 한 줄만 그림)' : '왼쪽 칸을 고정할수록 주기가 길어진다', 1, { 'font-size': 14.5 });
      tx(480, 380, '분 칸을 0으로 두지 않으면 "매분" 사고가 난다', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.3) }); return; }
    if (k === 2) { // 요일 1 = 월, */5 와 */7
      fields(120, 60, ['0', '9', '*', '*', '1'], { hot: [4] });
      DOW.forEach((d, i) => { const x = 60 + i * 64, on = i === 1; card(x + 26, 170, 54, 46, { rx: 8, text: d, fs: 16, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, color: on ? ACC : INK, s: pop(u, 0.2 + i * 0.05) }); mono(x + 26, 214, String(i), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); });
      tx(250, 254, '매주 월요일 09:00', { 'font-size': 15.5, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 0.8) });
      // 시계 판: */5 와 */7
      const dial = (cx, cy, step, col, a) => { el('circle', { cx, cy, r: 76, fill: PANEL, stroke: GRID, 'stroke-width': 2 });
        const vals = []; for (let v = 0; v < 60; v += step) vals.push(v);
        vals.slice(0, Math.ceil(vals.length * E(u, a, a + 0.8))).forEach((v) => { const an = -Math.PI / 2 + (v / 60) * 2 * Math.PI;
          el('line', { x1: cx + 58 * Math.cos(an), y1: cy + 58 * Math.sin(an), x2: cx + 74 * Math.cos(an), y2: cy + 74 * Math.sin(an), stroke: col, 'stroke-width': 4 }); });
        return vals; };
      dial(705, 210, 5, ACC, 1.0); mono(705, 216, '*/5', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      dial(880, 210, 7, WARN, 1.6); mono(880, 216, '*/7', { 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN });
      tx(705, 312, '0,5,…,55 (12번)', { 'font-size': 14.5, class: 'mono', 'text-anchor': 'middle', opacity: fade(u, 1.6) });
      tx(860, 340, '…49, 56 다음 0: 4분 간격', { 'font-size': 14.5, 'text-anchor': 'middle', fill: WARN, 'font-weight': 700, opacity: fade(u, 2.3) });
      banner(480, 380, '*/n = n으로 나누어떨어지는 값', pop(u, 2.5)); return; }
    if (k === 3) { // 범위와 목록
      fields(130, 56, ['0', '9-18', '*', '*', '1-5'], { hot: [1, 4] });
      const x0 = 70, y0 = 120, cw = 13.5, rh = 22;
      DOW.forEach((d, r) => { tx(x0 - 12, y0 + r * rh + 16, d, { 'font-size': 13.5, 'text-anchor': 'end', fill: MUT });
        for (let h = 0; h < 24; h++) { const on = r >= 1 && r <= 5 && h >= 9 && h <= 18, a = 0.4 + (r * 24 + h) / 168 * 1.4;
          el('rect', { x: x0 + h * (cw + 2), y: y0 + r * rh, width: cw, height: rh - 3, rx: 2, fill: on && u > a ? ACC : SOFT }); } });
      [0, 9, 18].forEach((h) => mono(x0 + h * (cw + 2) + 6, y0 + 7 * rh + 16, String(h), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }));
      tx(255, 304, '평일 09~18시 정각: 하루 10번 × 5일', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.8) });
      // 달력: 1, 15 일
      mono(806, 108, '0 0 1,15 * *', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.0) });
      for (let d = 1; d <= 31; d++) { const i = d - 1, x = 680 + (i % 7) * 36, y = 124 + Math.floor(i / 7) * 34, on = d === 1 || d === 15;
        el('rect', { x, y, width: 32, height: 30, rx: 4, fill: on && u > 1.4 ? WARN : SOFT, opacity: fade(u, 1.0) }); mono(x + 16, y + 20, String(d), { 'font-size': 13.5, 'text-anchor': 'middle', fill: on && u > 1.4 ? PANEL : MUT, opacity: fade(u, 1.0) }); }
      banner(480, 380, '*/n 간격 · a-b 범위 · a,b,c 목록', pop(u, 2.3)); return; }
    if (k === 4) { const M = [['@hourly', '0 * * * *'], ['@daily', '0 0 * * *'], ['@weekly', '0 0 * * 0'], ['@monthly', '0 0 1 * *']];
      M.forEach(([a, b], i) => { const y = 70 + i * 60, s = pop(u, 0.2 + i * 0.25);
        card(200, y, 220, 46, { rx: 23, s, stroke: ACC, fill: ACCBG }); mono(200, y + 6, a, { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: s > 0.5 ? 1 : 0 });
        grow(316, y, 470, y, E(u, 0.4 + i * 0.25, 0.7 + i * 0.25), MUT); mono(490, y + 6, b, { 'font-size': 17, 'font-weight': 700, opacity: fade(u, 0.6 + i * 0.25) }); });
      card(200, 330, 220, 46, { rx: 23, s: pop(u, 1.6), stroke: WARN, fill: WARNBG }); mono(200, 336, '@reboot', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.7) });
      el('circle', { cx: 510, cy: 330, r: 20, fill: 'none', stroke: WARN, 'stroke-width': 3.5, opacity: fade(u, 1.9) }); el('line', { x1: 510, y1: 304, x2: 510, y2: 330, stroke: WARN, 'stroke-width': 3.5, opacity: fade(u, 1.9) });
      tx(550, 336, '시각이 아니라 "부팅할 때 한 번"', { 'font-size': 15.5, 'font-weight': 700, fill: WARN, opacity: fade(u, 2.0) }); return; }
    // k === 5 : 출력은 리다이렉트
    mono(40, 60, '0 3 * * *  /opt/backup.sh', { 'font-size': 18, 'font-weight': 700 });
    grow(300, 90, 560, 150, E(u, 0.3, 0.8), WARN); grow(300, 90, 560, 290, E(u, 1.3, 1.8), ACC);
    // 메일
    el('rect', { x: 580, y: 120, width: 90, height: 60, rx: 6, fill: PANEL, stroke: WARN, 'stroke-width': 2, opacity: fade(u, 0.7) }); el('path', { d: 'M580,120 L625,156 L670,120', fill: 'none', stroke: WARN, 'stroke-width': 2, opacity: fade(u, 0.7) });
    tx(700, 146, 'MAILTO로 메일', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.8) }); tx(700, 172, '메일 설정이 없으면 사라진다', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.0) });
    if (u > 1.0) cross(625, 150, 14, pop(u, 1.0));
    fileIcon(625, 300, '/var/log/backup.log', { s: pop(u, 1.7), col: ACC, rows: [2, 2, 2] });
    mono(40, 360, '0 3 * * *  /opt/backup.sh > /var/log/backup.log 2>&1', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 2.0) }); }

  // ---------- 3. systemd timer 한 쌍 ----------
  function unitCard(cx, cy, name, rows, o) { o = o || {}; const s = o.s ?? 1; if (s <= 0.02) return; const h = 40 + rows.length * 24;
    card(cx, cy, 300, h, { rx: 10, s, stroke: o.col || INK, sw: 2.2, fill: PANEL });
    if (s < 0.6) return; mono(cx - 136, cy - h / 2 + 24, name, { 'font-size': 15, 'font-weight': 800, fill: o.col || INK });
    rows.forEach(([str, hot], i) => mono(cx - 136, cy - h / 2 + 50 + i * 24, str, { 'font-size': 14, fill: hot ? ACC : MUT, 'font-weight': hot ? 700 : 400 })); }
  function s3(t, c) { const { k, u } = c;
    if (k === 0) { unitCard(240, 150, 'backup.service', [['[Unit]', 1], ['Description=Daily …', 1], ['Wants=network-online.target', 1], ['After=network-online.target', 1]], { s: pop(u, 0.2) });
      card(700, 90, 260, 50, { rx: 25, text: 'network-online.target', fs: 14.5, mono: true, stroke: INFO, color: INFO, s: pop(u, 0.8) });
      grow(700, 118, 700, 200, E(u, 1.2, 1.6), INFO);
      card(700, 230, 200, 50, { rx: 10, text: 'backup.service', fs: 15, mono: true, stroke: ACC, color: ACC, s: pop(u, 1.4) });
      tx(720, 166, 'After: 이게 올라온 뒤에', { 'font-size': 14, 'font-weight': 700, fill: INFO, opacity: fade(u, 1.6), 'text-anchor': 'start', transform: 'translate(-6 0)' });
      tx(480, 330, 'cron에는 없는 "무엇 다음에 실행" 이 한 줄', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.1) }); return; }
    if (k === 1) { unitCard(240, 150, 'backup.service', [['[Service]', 1], ['Type=oneshot', 1], ['User=deploy', 1], ['ExecStart=/opt/scripts/backup.sh', 1], ['StandardOutput=journal', 1]], { s: 1 });
      const x0 = 460, W = 440; el('line', { x1: x0, y1: 120, x2: x0 + W, y2: 120, stroke: GRID, 'stroke-width': 3 });
      const g = E(u, 0.4, 1.6); el('rect', { x: x0 + 40, y: 104, width: 220 * g, height: 32, rx: 6, fill: ACC, opacity: 0.85 });
      mono(x0 + 50, 125, g > 0.3 ? 'backup.sh 실행' : '', { 'font-size': 14, fill: PANEL, 'font-weight': 700 });
      if (g > 0.98) { el('circle', { cx: x0 + 260, cy: 120, r: 7, fill: GOOD }); tx(x0 + 280, 126, '끝 → inactive', { 'font-size': 14.5, fill: GOOD, 'font-weight': 700 }); }
      tx(x0, 84, 'oneshot: 한 번 돌고 끝나는 작업', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 0.3) });
      pill(x0 + 90, 200, 'User=deploy로 권한 분리', INFO, pop(u, 1.6), { fs: 14 });
      pill(x0 + 290, 250, '출력 → journal', ACC, pop(u, 1.9), { fs: 14 });
      tx(480, 340, '이 파일만으로도 systemctl start로 수동 실행된다', { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); return; }
    if (k === 2) { unitCard(220, 140, 'backup.timer', [['[Timer]', 1], ['OnCalendar=*-*-* 03:00:00', 1], ['Persistent=true', 1], ['RandomizedDelaySec=300', 1]], { s: 1, col: ACC });
      // 03:00 ~ 03:05 창
      const x0 = 450, W = 460, X = (m) => x0 + (W * (m + 10)) / 30;
      el('line', { x1: x0, y1: 150, x2: x0 + W, y2: 150, stroke: MUT, 'stroke-width': 2 });
      [-10, -5, 0, 5, 10, 15, 20].forEach((m) => { el('line', { x1: X(m), y1: 150, x2: X(m), y2: 156, stroke: MUT }); mono(X(m), 176, m < 0 ? '02:' + (60 + m) : '03:' + String(m).padStart(2, '0'), { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); });
      el('rect', { x: X(0), y: 112, width: (X(5) - X(0)) * E(u, 0.8, 1.4), height: 30, rx: 4, fill: WARNBG, stroke: WARN });
      el('circle', { cx: X(0), cy: 150, r: 8, fill: ACC, opacity: fade(u, 0.3) });
      tx(X(2.5), 100, '0~300초 랜덤', { 'font-size': 14, 'font-weight': 700, fill: WARN, 'text-anchor': 'middle', opacity: fade(u, 1.3) });
      zone(450, 220, 490, 120, '함정: 값 뒤에 # 주석', { fill: BADBG, color: BAD });
      mono(466, 270, 'Persistent=true   # 놓친 회차 만회', { 'font-size': 14, fill: BAD, opacity: fade(u, 1.7) });
      mono(466, 300, '→ Failed to parse … ignoring', { 'font-size': 14, fill: BAD, 'font-weight': 800, opacity: fade(u, 2.0) });
      sub(695, 330, 'WSL systemd-analyze verify 결과. 주석은 줄을 따로 쓴다', fade(u, 2.2)); return; }
    if (k === 3) { // enable --now 는 timer 에
      card(150, 200, 200, 50, { rx: 25, text: 'timers.target', fs: 15, mono: true, stroke: INFO, color: INFO, s: pop(u, 0.2) });
      grow(252, 200, 360, 200, E(u, 0.5, 0.8), INFO);
      card(470, 200, 210, 56, { rx: 10, text: 'backup.timer', fs: 16, mono: true, stroke: ACC, color: ACC, fill: ACCBG, s: pop(u, 0.6) });
      tx(305, 180, 'WantedBy', { 'font-size': 13.5, 'text-anchor': 'middle', fill: INFO, opacity: fade(u, 0.7) });
      grow(578, 200, 700, 200, E(u, 1.0, 1.3), ACC); tx(640, 180, '03:00에 깨움', { 'font-size': 13.5, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.2) });
      card(810, 200, 210, 56, { rx: 10, text: 'backup.service', fs: 16, mono: true, s: pop(u, 1.2) });
      mono(470, 80, '$ sudo systemctl enable --now backup.timer', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 0.1) });
      if (u > 1.7) { mono(810, 300, 'enable backup.service', { 'font-size': 14.5, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700 }); cross(700, 296, 10, pop(u, 1.7)); }
      tx(810, 330, '이러면 부팅 때 한 번 돌 뿐', { 'font-size': 14.5, 'text-anchor': 'middle', fill: BAD, opacity: fade(u, 2.0) });
      sub(470, 380, '먼저 daemon-reload로 새 파일을 읽힌다', fade(u, 2.3), { 'font-size': 14.5 }); return; }
    // k === 4 : list-timers 와 로그 — 실제 user timer 실험
    terminal(16, 20, 928, 108, ['$ systemctl --user list-timers linux3-demo.timer', 'NEXT                        LEFT LAST PASSED UNIT              ACTIVATES', 'Mon 2026-11-30 16:26:35 KST   2s -         - linux3-demo.timer linux3-demo.service'], lerp(0, 3, E(u, 0.2, 1.0)), { fs: 13.5 });
    tx(40, 156, 'WSL에서 systemd-run --user로 5초 timer를 잠깐 띄웠다 지웠다 (시각은 예시)', { 'font-size': 14, fill: MUT, opacity: fade(u, 0.8) });
    const x0 = 80, W = 560; el('line', { x1: x0, y1: 240, x2: x0 + W, y2: 240, stroke: MUT, 'stroke-width': 2 });
    ['16:26:35', '16:26:40'].forEach((s, i) => { const x = x0 + 120 + i * 260, a = 1.1 + i * 0.5;
      el('circle', { cx: x, cy: 240, r: 9 * pop(u, a), fill: ACC }); mono(x, 222, s, { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, a) });
      mono(x, 270, 'Started linux3-demo.service', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, a + 0.2) }); });
    zone(680, 180, 260, 150, '다음에 할 것', { fill: SOFT });
    mono(696, 236, 'systemctl start …service', { 'font-size': 13.5, opacity: fade(u, 1.9) }); tx(696, 258, '수동으로 한 번 돌려 보기', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 1.9) });
    mono(696, 290, 'journalctl -u … -f', { 'font-size': 13.5, opacity: fade(u, 2.1) }); tx(696, 312, '결과 로그 따라가기', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.1) });
    banner(360, 360, 'service = 무엇을, timer = 언제', pop(u, 2.4)); }

  // ---------- 4. OnCalendar ----------
  const SLOT = [['요일', 'Mon..Fri'], ['날짜', '*-*-*'], ['시각', '09:00:00'], ['시간대', 'Asia/Seoul']];
  function anatomy(u, vals, hot) { vals.forEach((v, i) => { const x = 110 + i * 200, on = (hot || []).includes(i);
      card(x + 70, 70, 180, 54, { rx: 10, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, sw: on ? 2.6 : 1.5 });
      mono(x + 70, 77, v, { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: on ? ACC : v === '' ? OFF : INK });
      tx(x + 70, 116, SLOT[i][0], { 'font-size': 14, 'text-anchor': 'middle', fill: MUT }); }); }
  function s4(t, c) { const { k, u } = c;
    if (k === 0) { anatomy(u, ['', '*-*-*', '00:00:00', ''], [1, 2]);
      const m = E(u, 0.6, 1.4);
      card(480, 210, 300, 56, { rx: 12, stroke: ACC, fill: ACCBG }); mono(480, 218, 'OnCalendar=' + (m < 0.5 ? 'daily' : 'daily'), { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      grow(480, 240, 480, 290, m, ACC);
      mono(480, 320, 'Normalized form: *-*-* 00:00:00', { 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.4) });
      mono(480, 350, 'hourly → *-*-* *:00:00', { 'font-size': 15, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.9) });
      sub(480, 390, 'systemd-analyze calendar가 보여 준 정규형 (WSL)', fade(u, 2.2)); return; }
    if (k === 1) { const st = u < 1.3 ? 0 : 1; anatomy(u, st ? ['Mon..Fri', '*-*-*', '09:00:00', ''] : ['Mon', '*-*-*', '09:00:00', ''], [0]);
      DOW.slice(1).concat(['일']).forEach((d, i) => { const on = st ? i < 5 : i === 0, x = 110 + i * 70; card(x + 30, 200, 60, 46, { rx: 8, text: d, fs: 16, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, color: on ? ACC : INK }); });
      tx(360, 260, st ? 'cron의 1-5를 Mon..Fri로 읽힌다' : 'Mon *-*-* 09:00:00 = 매주 월요일', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', fill: ACC });
      mono(760, 210, '*-*-01 00:00:00', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.8) });
      tx(760, 240, '날짜 칸 01 = 매월 1일', { 'font-size': 14.5, 'text-anchor': 'middle', opacity: fade(u, 1.9) });
      sub(760, 266, '다음: 2026-12-01, 2027-01-01 … (WSL)', fade(u, 2.1)); return; }
    if (k === 2) { // */15, 09,12,18, 시간대
      const R0 = 80, cx = 150, cy = 190; el('circle', { cx, cy, r: R0, fill: PANEL, stroke: GRID, 'stroke-width': 2 });
      [0, 15, 30, 45].forEach((m, i) => { const an = -Math.PI / 2 + (m / 60) * 2 * Math.PI, s = pop(u, 0.3 + i * 0.2);
        el('line', { x1: cx + 58 * Math.cos(an), y1: cy + 58 * Math.sin(an), x2: cx + 78 * Math.cos(an), y2: cy + 78 * Math.sin(an), stroke: ACC, 'stroke-width': 5, opacity: s }); });
      mono(cx, 196, '*:0/15', { 'font-size': 18, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      mono(cx, 300, '= *-*-* *:00/15:00', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.0) });
      mono(560, 66, '*-*-* 09,12,18:00:00', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: fade(u, 1.0) });
      dayStrip(320, 86, 480, [9, 12, 18], E(u, 1.1, 1.7), { col: WARN, tw: 5 });
      zone(300, 190, 640, 130, '시간대를 붙이면 그 시간대 기준', { fill: SOFT });
      mono(320, 246, '*-*-* 03:00:00 Asia/Seoul', { 'font-size': 15, 'font-weight': 700, opacity: fade(u, 1.8) });
      mono(320, 276, 'Next elapse: Tue 2026-12-01 03:00:00 KST', { 'font-size': 14, fill: ACC, opacity: fade(u, 2.0) });
      mono(320, 302, '    (in UTC): Mon 2026-11-30 18:00:00 UTC', { 'font-size': 14, fill: MUT, opacity: fade(u, 2.2) });
      sub(620, 360, '안 적으면 서버 로컬 시간. 값은 2026-11-30 WSL 실행 예', fade(u, 2.3)); return; }
    if (k === 3) { // OnUnitActiveSec vs OnUnitInactiveSec — WSL 실험
      tx(40, 44, '4초 걸리는 작업에 6초를 줬다 (WSL systemd-run --user)', { 'font-size': 15.5, 'font-weight': 800 });
      const x0 = 250, W = 650, X = (s) => x0 + (W * s) / 36;
      [0, 6, 12, 18, 24, 30, 36].forEach((s) => { mono(X(s), 330, s + '초', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); el('line', { x1: X(s), y1: 90, x2: X(s), y2: 312, stroke: GRID, 'stroke-dasharray': '3 4' }); });
      const rows = [['OnUnitActiveSec=6s', '시작 → 시작', [0, 6.1, 12.2, 18.3, 24.3, 30.4], ACC, 130], ['OnUnitInactiveSec=6s', '끝 → 시작', [0, 10.1, 20.2, 30.4], WARN, 250]];
      rows.forEach(([n, d, st, col, y], r) => { mono(30, y - 4, n, { 'font-size': 14, 'font-weight': 800, fill: col, opacity: fade(u, 0.2 + r * 0.6) }); tx(30, y + 20, d, { 'font-size': 14, fill: MUT, opacity: fade(u, 0.2 + r * 0.6) });
        const g = E(u, 0.4 + r * 0.6, 1.8 + r * 0.6);
        st.forEach((s) => { if (s / 36 > g) return; el('rect', { x: X(s), y: y - 18, width: Math.min(X(s + 4), X(36)) - X(s), height: 30, rx: 4, fill: col, opacity: 0.8 }); });
        mono(X(36) + 4, y + 30, '', {}); });
      tx(575, 380, '작업 시간이 들쭉날쭉해도 쉬는 간격을 지키려면 Inactive', { 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.3) });
      sub(575, 404, '막대 = 4초 작업. OnBootSec=15min은 부팅 기준으로 같은 방식', fade(u, 2.5)); return; }
    if (k === 4) { // systemd-analyze calendar 실제 출력
      terminal(16, 20, 640, 196, ['$ systemd-analyze calendar "Mon..Fri *-*-* 09:00:00"', '  Normalized form: Mon..Fri *-*-* 09:00:00', '      Next elapse: Tue 2026-12-01 09:00:00 KST', '         (in UTC): Tue 2026-12-01 00:00:00 UTC', '         From now: 16h left'], lerp(0, 5, E(u, 0.2, 1.6)), { fs: 14 });
      tx(800, 70, '2026-11-30(월) 16:26', { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.5) }); tx(800, 94, 'WSL에서 실행', { 'font-size': 14, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.5) });
      const x0 = 60, W = 840; el('line', { x1: x0, y1: 300, x2: x0 + W, y2: 300, stroke: MUT, 'stroke-width': 2 });
      ['월', '화', '수', '목', '금', '토', '일'].forEach((d, i) => { const x = x0 + i * 120; mono(x + 60, 330, d, { 'font-size': 14.5, 'text-anchor': 'middle', fill: MUT });
        if (i >= 1 && i <= 4 || i === 0) { const on = i >= 1 && i <= 5; } });
      [1, 2, 3, 4].forEach((i, n) => { const x = x0 + i * 120 + 45; el('circle', { cx: x, cy: 300, r: 8 * pop(u, 1.6 + n * 0.15), fill: ACC }); });
      el('circle', { cx: x0 + 75, cy: 300, r: 8, fill: OFF, opacity: fade(u, 1.5) }); tx(x0 + 75, 280, '이미 지남', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 1.5) });
      tx(x0 + 165, 270, '다음: 화 09:00', { 'font-size': 14.5, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 1.9) });
      sub(480, 380, '쓰기 전에 다음 실행 시각을 계산해 보면 오타가 바로 보인다', fade(u, 2.3), { 'font-size': 14.5 }); return; }
    // k === 5 : weekly 는 월요일
    const x0 = 60, W = 840;
    ['일', '월', '화', '수', '목', '금', '토'].forEach((d, i) => { card(x0 + i * 120 + 60, 200, 100, 64, { rx: 10, text: d, fs: 20, stroke: i === 0 ? WARN : i === 1 ? ACC : GRID, fill: i === 0 ? WARNBG : i === 1 ? ACCBG : PANEL, color: i === 0 ? WARN : i === 1 ? ACC : INK }); });
    const a = pop(u, 0.4), b = pop(u, 1.2);
    card(x0 + 180, 90, 300, 52, { rx: 12, s: a, stroke: ACC, fill: PANEL }); mono(x0 + 180, 96, 'OnCalendar=weekly', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: a > 0.5 ? 1 : 0 });
    grow(x0 + 180, 118, x0 + 180, 166, E(u, 0.8, 1.1), ACC);
    card(x0 + 100, 310, 200, 52, { rx: 12, s: b, stroke: WARN, fill: PANEL }); mono(x0 + 100, 316, 'cron @weekly', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', fill: WARN, opacity: b > 0.5 ? 1 : 0 });
    grow(x0 + 60, 282, x0 + 60, 234, E(u, 1.5, 1.8), WARN);
    mono(620, 100, 'Mon *-*-* 00:00:00', { 'font-size': 16, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.9) });
    mono(420, 322, '0 0 * * 0  (일요일)', { 'font-size': 16, 'font-weight': 700, fill: WARN, opacity: fade(u, 1.7) });
    tx(700, 380, '옮길 때 요일까지 확인한다', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 2.2) }); }

  // ---------- 5. cron vs timer ----------
  function s5(t, c) { const { k, u } = c;
    if (k === 0) { card(480, 110, 760, 70, { rx: 12, stroke: ACC, fill: ACCBG, s: pop(u, 0.2) });
      mono(480, 118, '0 3 * * *  /opt/backup.sh > /var/log/backup.log 2>&1', { 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC, opacity: fade(u, 0.4) });
      tx(480, 200, 'crontab -e를 열고 이 한 줄이면 등록 끝', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      [['파일', '0개 추가'], ['분량', '1줄'], ['장점', '간단 · 익숙']].forEach(([a, b], i) => pill(250 + i * 230, 280, a + ' ' + b, i === 1 ? ACC : INK, pop(u, 1.4 + i * 0.25), { fs: 15 })); return; }
    if (k === 1 || k === 2) { fileIcon(150, 140, 'crontab 1줄', { col: MUT, s: 0.9 });
      unitCard(450, 150, 'backup.service', [['[Service]', 1], ['Type=oneshot', 1], ['ExecStart=/opt/backup.sh', 1]], { s: k === 1 ? pop(u, 0.3) : 1 });
      if (k === 2) unitCard(780, 160, 'backup.timer', [['[Timer]', 1], ['OnCalendar=*-*-* 03:00:00', 1], ['Persistent=true', 1], ['[Install]', 0], ['WantedBy=timers.target', 0]], { s: pop(u, 0.3), col: ACC });
      tx(480, 320, k === 1 ? '먼저 "무엇을 할지" 적는 .service' : '"언제" 는 .timer에, 켜는 건 enable --now', { 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: fade(u, 1.0) });
      if (k === 2) tx(480, 352, 'Persistent=true 한 줄이 cron에 없던 기능을 더한다', { 'font-size': 15, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.8) });
      return; }
    if (k === 3) { // 꺼져 있던 03:00
      const x0 = 160, W = 740, X = (h) => x0 + (W * h) / 12;
      [['cron', 110], ['timer + Persistent', 230]].forEach(([n, y], r) => { tx(30, y + 6, n, { 'font-size': 15, 'font-weight': 800, fill: r ? ACC : WARN });
        el('rect', { x: X(0), y: y - 16, width: W, height: 32, rx: 6, fill: SOFT, stroke: GRID });
        el('rect', { x: X(1), y: y - 16, width: (X(6) - X(1)) * E(u, 0.3, 0.9), height: 32, fill: OFF, opacity: 0.7 });
        [0, 3, 6, 9, 12].forEach((h) => mono(X(h), y + 36, String(h).padStart(2, '0') + ':00', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT })); });
      tx(X(3.5), 70, '서버 꺼짐 (01:00 ~ 06:00)', { 'font-size': 14.5, 'font-weight': 700, 'text-anchor': 'middle', fill: MUT, opacity: fade(u, 0.6) });
      cross(X(3), 110, 11, pop(u, 1.0)); tx(X(3) + 110, 116, '그 회차는 그냥 건너뜀', { 'font-size': 14.5, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.1) });
      el('circle', { cx: X(6.1), cy: 230, r: 11 * pop(u, 1.6), fill: ACC }); tx(X(6.1) + 18, 206, '켜지자마자 만회 실행', { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.7) });
      zone(160, 300, 740, 70, '실패했을 때', { fill: SOFT });
      tx(180, 350, 'cron: MAILTO 메일 (설정 없으면 사라짐)', { 'font-size': 14.5, fill: WARN, 'font-weight': 700, opacity: fade(u, 2.1) });
      tx(560, 350, 'timer: journalctl -u backup.service', { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 2.3) }); return; }
    if (k === 4) { // 100대 동시 실행 vs 분산
      tx(240, 44, 'cron: 100대가 03:00:00에 한꺼번에', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: BAD });
      tx(720, 44, 'timer: RandomizedDelaySec=300', { 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle', fill: ACC });
      const g = E(u, 0.3, 1.5);
      for (let i = 0; i < 100; i++) { const r = ((i * 37) % 100) / 100;
        el('circle', { cx: 240 + ((i % 10) - 4.5) * 7, cy: lerp(80, 250 - Math.floor(i / 10) * 14, g), r: 4, fill: BAD, opacity: 0.8 });
        el('circle', { cx: lerp(720, 520 + r * 400, g), cy: lerp(80, 250 - ((i * 13) % 6) * 14, g), r: 4, fill: ACC, opacity: 0.8 }); }
      el('line', { x1: 140, y1: 262, x2: 340, y2: 262, stroke: MUT, 'stroke-width': 2 }); mono(240, 284, '03:00', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
      el('line', { x1: 510, y1: 262, x2: 930, y2: 262, stroke: MUT, 'stroke-width': 2 }); mono(520, 284, '03:00', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT }); mono(920, 284, '03:05', { 'font-size': 13.5, 'text-anchor': 'middle', fill: MUT });
      tx(240, 320, 'NAS가 한 순간에 몰린다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: BAD, 'font-weight': 700, opacity: fade(u, 1.6) });
      tx(720, 320, '5분에 고르게 흩어진다', { 'font-size': 14.5, 'text-anchor': 'middle', fill: ACC, 'font-weight': 700, opacity: fade(u, 1.6) });
      pill(480, 380, 'After=postgresql.service 한 줄이면 순서도 보장', INFO, pop(u, 2.2), { fs: 14.5 }); return; }
    // k === 5 : 선택 기준
    const L = [['1줄로 끝나는 단순 잡', 'cron', WARN], ['의존성 · 누락 만회 · 로그 · 재시도가 필요한 운영 잡', 'systemd timer', ACC], ['Docker · k8s 환경', 'CronJob 같은 별도 도구', INFO]];
    L.forEach(([a, b, col], i) => { const y = 90 + i * 100, s = pop(u, 0.2 + i * 0.4);
      card(290, y, 500, 64, { rx: 12, s, stroke: GRID }); if (s > 0.5) tx(290, y + 6, a, { 'font-size': 15.5, 'font-weight': 700, 'text-anchor': 'middle' });
      grow(545, y, 640, y, E(u, 0.5 + i * 0.4, 0.8 + i * 0.4), col);
      card(780, y, 260, 56, { rx: 28, s: pop(u, 0.7 + i * 0.4), stroke: col, fill: PANEL }); if (u > 0.9 + i * 0.4) mono(780, y + 6, b, { 'font-size': 15.5, 'font-weight': 800, 'text-anchor': 'middle', fill: col }); }); }

  const quiz = [
    { q: 'crontab -r을 실행하면 무슨 일이 일어나는가?',
      o: ['내 crontab의 잡이 확인 없이 전부 지워진다', '마지막 줄 하나만 지워진다', '지울지 한 번 더 묻는다'], a: 0,
      why: '-r은 되묻지 않고 표를 통째로 지운다. 그래서 지우기 전에 crontab -l > bak으로 백업해 둔다.' },
    { q: 'cron 식 0 9-18 * * 1-5는 언제 실행되는가?',
      o: ['매일 9분과 18분', '평일 09시부터 18시까지 매시 정각', '1일부터 5일까지 09시와 18시'], a: 1,
      why: '왼쪽부터 분 · 시 · 일 · 월 · 요일이다. 분 0, 시 9-18, 요일 1-5(월~금)라서 평일 하루 10번 정각에 돈다.' },
    { q: 'backup.service와 backup.timer를 만든 뒤 systemctl enable --now를 걸어야 하는 대상은 무엇인가?',
      o: ['backup.service', 'timers.target', 'backup.timer'], a: 2,
      why: 'timer를 켜야 정한 시각에 같은 이름의 service를 깨운다. service를 enable 하면 부팅 때 한 번 돌 뿐이다.' },
    { q: '4초 걸리는 작업을 끝난 뒤 6초 쉬었다 다시 돌리고 싶다. 무엇을 쓰는가?',
      o: ['OnUnitInactiveSec=6s', 'OnUnitActiveSec=6s', 'OnBootSec=6s'], a: 0,
      why: 'Inactive는 끝난 때부터 잰다. WSL 실험에서 Active는 시작 간격이 6초, Inactive는 10초로 나왔다.' },
    { q: '서버가 03:00에 꺼져 있다가 06:00에 켜졌다. 그날 백업은 어떻게 되는가?',
      o: ['cron도 timer도 06:00에 바로 돈다', 'cron은 건너뛰고, Persistent=true인 timer는 켜진 직후 만회한다', '둘 다 다음 날 03:00까지 기다린다'], a: 1,
      why: 'cron은 지나간 회차를 기억하지 않는다. timer는 Persistent=true일 때 놓친 실행을 켜지자마자 한다.' },
  ];

  const summary = [
    'crontab은 사용자마다 따로 있고, cron은 매분 깨어나 그 분에 할 잡을 돈다.',
    'cron 식은 분 시 일 월 요일 다섯 칸이고 */n 간격, a-b 범위, a,b,c 목록을 쓴다.',
    'systemd timer는 무엇을 적는 .service와 언제를 적는 .timer를 같은 이름으로 짝짓는다.',
    'Persistent=true면 꺼져 있던 동안 놓친 회차를 켜진 뒤 바로 실행한다.',
  ];
  const review = [
    { q: '터미널에서는 잘 되던 스크립트가 cron에서만 "command not found" 로 실패한다. 먼저 의심할 것은?',
      o: ['cron의 PATH가 /usr/bin:/bin처럼 짧아 명령을 못 찾는다', 'cron 식의 요일 칸이 틀렸다', 'Persistent=true를 빠뜨렸다'], a: 0,
      why: 'cron은 로그인 셸 환경을 쓰지 않는다. 절대경로를 쓰거나 스크립트 안에서 PATH를 적는다.' },
    { q: 'backup.timer에 RandomizedDelaySec=300   # 부하 분산 처럼 적었더니 100대가 여전히 03:00:00에 몰린다. 원인은?',
      o: ['300초는 너무 짧아서', 'timer 대신 service를 enable 해서', '값 뒤의 # 주석 때문에 그 줄이 무시되었다'], a: 2,
      why: 'unit 파일에서 # 은 줄 맨 앞에서만 주석이다. WSL의 systemd-analyze verify도 Failed to parse … ignoring을 냈다.' },
    { q: '평일 아침 9시 리포트를 timer로 옮기며 OnCalendar를 적었다. 배포 전에 확인하는 가장 빠른 방법은?',
      o: ['다음 날 아침까지 기다려 본다', 'systemd-analyze calendar로 다음 실행 시각을 계산해 본다', 'crontab -l로 목록을 본다'], a: 1,
      why: 'Mon..Fri *-*-* 09:00:00을 넣으면 Next elapse가 바로 나온다. 월요일 오후에 돌렸더니 화요일 09:00이 나왔다.' },
  ];

  R.page({ title: '스케줄러', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
