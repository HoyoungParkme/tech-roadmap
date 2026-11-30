/* V-2-2 운영 점검표 48 — 장면 5개 (../../anim/engine.js 규칙을 따른다)
 * 그림: 오른쪽은 4축 × 12칸 점검표(STEPS 의 progress·items), 왼쪽은 그 beat 의 명령이 실제로 하는 일.
 * 출력·종료 코드는 WSL Ubuntu /tmp/linux-5 에서 돌려 본 값. PID·IP·시각은 예시. */
(function () {
  const R = window.RA, { C, el, tx, E, lerp, clamp, seg, pop, fade, bump, tw, tween, card, spans, mono, sub, lbl, pill, banner, grow, fly, dot, zone, terminal, cross, check, lock, cells, clock } = R;
  const { INK, MUT, OFF, GRID, SOFT, PANEL, ACC, ACCBG, BAD, BADBG, GOOD, GOODBG, WARN, WARNBG, INFO, INFOBG } = C;

  // ---------- 공통: 오른쪽 점검표 ----------
  const AX = ['기본', '프로세스', '네트워크', '자동화'];
  function grid48(c) { const b = c.beat, p = c.prev, u = c.u, x0 = 722, y0 = 40;
    const n1 = Math.round(b.progress * 48), n0 = p ? Math.round(p.progress * 48) : 0, n = tween(n0, n1, u, 1.0);
    AX.forEach((a, r) => { tx(x0 - 10, y0 + r * 26 + 13, a, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', 'font-weight': 700 });
      for (let i = 0; i < 12; i++) { const k = r * 12 + i, on = k < n, fresh = k >= n0 && k < n1;
        el('rect', { x: x0 + i * 19, y: y0 + r * 26, width: 15, height: 18, rx: 3, fill: on ? (fresh ? ACC : GOOD) : SOFT, stroke: on ? 'none' : GRID, 'stroke-width': 1 }); } });
    mono(x0 + 228, y0 + 4 * 26 + 24, Math.round(n) + ' / 48', { 'font-size': 18, 'font-weight': 800, fill: ACC, 'text-anchor': 'end' });
    // 이번 beat 에 새로 채운 항목 이름
    const items = b.items || [], prevOk = p && p.items === undefined ? 0 : (p && p.items ? p.items.filter((x) => x.ok).length : 0);
    const now = items.filter((x) => x.ok), same = p && p.items && p.items[0] && items[0] && p.items[0].name === items[0].name;
    const fresh = now.slice(same ? prevOk : 0);
    tx(x0 - 60, 218, fresh.length ? '이번에 채운 것' : '', { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
    fresh.slice(-6).forEach((it, i) => { const s = pop(u, 0.4 + i * 0.15); card(x0 + 60, 246 + i * 28, 300, 24, { rx: 6, stroke: GRID, s });
      mono(x0 - 84, 251 + i * 28, it.name, { 'font-size': 13.5, 'font-weight': 700, fill: ACC, opacity: s });
      tx(x0 + 206, 251 + i * 28, it.sample.length > 16 ? it.sample.slice(0, 15) + '…' : it.sample, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: s }); }); }
  function out(x, y, w, h, lines, u, t0, o) { o = o || {}; terminal(x, y, w, h, lines, clamp((u - t0) / (o.dt || 0.3), 0, lines.length), { title: o.title || 'bash (실행 결과)', fs: 13.5, lh: o.lh || 21 }); }
  const P = (s) => [s, 'var(--panel)'], ER = (s) => [s, '#fca5a5'];
  const ex = (x, y, s, op, a) => tx(x, y, s, Object.assign({ 'font-size': 13.5, fill: WARN, 'font-weight': 700, opacity: op ?? 1 }, a || {}));
  function rc(cx, cy, code, s) { const ok = code === 0; const g = card(cx, cy, 96, 36, { rx: 18, fill: ok ? GOODBG : BADBG, stroke: ok ? GOOD : BAD, sw: 2, s: s ?? 1 });
    tx(0, 5, 'exit ' + code, { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, class: 'mono', fill: ok ? GOOD : BAD }, g); }
  function node(x, y, s, o) { o = o || {}; const fs = o.fs || 14, w = tw(s, fs) + 22;
    el('rect', { x, y: y - 14, width: w, height: 26, rx: 6, fill: o.fill || PANEL, stroke: o.stroke || GRID, 'stroke-width': 1.6, opacity: o.op ?? 1, 'stroke-dasharray': o.dash });
    mono(x + 11, y + 4, s, { 'font-size': fs, fill: o.color || INK, 'font-weight': 600, opacity: o.op ?? 1 }); return w; }

  // ---------- 1. 기본 작업 ----------
  function s1(t, c) { const { k, u } = c; grid48(c);
    if (k === 0) { const F = [['old.log', 10], ['mid.log', 2], ['yday.log', 1], ['today.log', 0]];
      mono(30, 40, 'find logs -name "*.log" -mtime +7', { 'font-size': 15, 'font-weight': 700 });
      F.forEach(([f, d], i) => { const y = 80 + i * 34, hit = d > 7, a = seg(u, 0.3 + i * 0.15, 0.6 + i * 0.15);
        el('rect', { x: 30, y: y - 16, width: 220, height: 26, rx: 5, fill: hit && u > 1.1 ? ACCBG : SOFT, stroke: hit && u > 1.1 ? ACC : GRID, opacity: a });
        mono(42, y + 2, f, { 'font-size': 14, opacity: a, fill: hit && u > 1.1 ? ACC : INK, 'font-weight': hit ? 700 : 500 }); tx(240, y + 2, d + '일 전', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: a }); });
      tx(270, 82, '← 7일보다 오래된 것만', { 'font-size': 13.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 1.1) });
      out(20, 240, 610, 160, ['$ find logs -name "*.log" -mtime +7', P('logs/old.log'), '$ grep -rn "ERROR" /var/log/myapp/', P('app.log:42:ERROR DB connection lost   (예시)')], u, 1.3, { dt: 0.3 }); }
    if (k === 1) { const L = [['10.0.0.5', '200'], ['10.0.0.7', '502'], ['10.0.0.5', '200'], ['10.0.0.9', '500'], ['10.0.0.7', '504']];
      mono(30, 36, 'access.log  ($1 = IP, $9 = 상태 코드)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      L.forEach(([ip, st], i) => { const y = 64 + i * 26, bad = +st >= 500, on = u > 0.9; mono(40, y, ip, { 'font-size': 14, fill: on && bad ? BAD : INK, 'font-weight': on && bad ? 800 : 500 }); mono(170, y, '… ' + st, { 'font-size': 14, fill: bad ? BAD : MUT }); });
      mono(330, 64, "awk '$9 >= 500 {print $1}'", { 'font-size': 13.5, 'font-weight': 700, fill: BAD, opacity: fade(u, 0.6) });
      ['10.0.0.7', '10.0.0.9', '10.0.0.7'].forEach((s, i) => mono(350, 92 + i * 22, s, { 'font-size': 14, fill: BAD, opacity: fade(u, 1.0 + i * 0.15) }));
      mono(30, 220, "awk '{print $1}' access.log | sort | uniq -c | sort -rn", { 'font-size': 13.5, 'font-weight': 700, opacity: fade(u, 1.5) });
      [['2', '10.0.0.7'], ['2', '10.0.0.5'], ['1', '10.0.0.9']].forEach(([n, ip], i) => { const y = 250 + i * 28, g = E(u, 1.7 + i * 0.15, 2.2 + i * 0.15);
        el('rect', { x: 140, y: y - 16, width: 120 * (+n) * g, height: 20, rx: 4, fill: ACC, opacity: 0.8 }); mono(130, y, n, { 'font-size': 14, 'text-anchor': 'end', 'font-weight': 800 }); mono(400, y, ip, { 'font-size': 14 }); });
      ex(630, 345, '로그 다섯 줄로 실행한 결과', fade(u, 2.2), { 'text-anchor': 'end' });
      tx(30, 390, '줄 전체를 uniq 하면 시각이 달라 모두 1이 된다. 셀 열을 먼저 뽑는다', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 2.4) }); }
    if (k === 2) { const W = [['owner', 'rwx', 7], ['group', 'r-x', 5], ['other', 'r-x', 5]];
      mono(30, 40, 'chmod 755 deploy.sh', { 'font-size': 16, 'font-weight': 800 });
      W.forEach(([who, p, n], i) => { const x = 40 + i * 190; tx(x + 80, 76, who, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' });
        [...p].forEach((ch, j) => { const on = ch !== '-', a = pop(u, 0.2 + i * 0.3 + j * 0.08); card(x + 30 + j * 50, 108, 44, 40, { rx: 6, text: ch, fs: 18, mono: true, stroke: on ? ACC : GRID, fill: on ? ACCBG : PANEL, s: a }); mono(x + 30 + j * 50, 146, String([4, 2, 1][j]), { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle' }); });
        mono(x + 80, 180, String(n), { 'font-size': 22, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 0.6 + i * 0.3) }); });
      out(20, 220, 610, 180, ['$ chmod 755 deploy.sh; stat -c "%a %A" deploy.sh', P('755 -rwxr-xr-x'), '$ umask 022; touch f1; mkdir d1; stat -c "%a %n" f1 d1', P('644 f1'), P('755 d1')], u, 1.5, { dt: 0.25 }); }
    if (k === 3) { node(40, 70, 'myapp-current', { stroke: INFO, color: INFO, dash: '5 4' }); node(300, 50, 'myapp-v1/', { op: u > 1.0 ? 0.5 : 1 }); node(300, 110, 'myapp-v2/', { stroke: ACC, color: ACC });
      const g = seg(u, 0.9, 1.4), ty = lerp(50, 110, g); grow(190, 70, 296, ty, 1, INFO);
      mono(40, 170, 'ln -sfn /opt/myapp-v2 /opt/myapp-current', { 'font-size': 14, 'font-weight': 700, fill: ACC, opacity: fade(u, 0.6) });
      tx(40, 196, '링크 한 번 바꾸면 배포, 다시 바꾸면 롤백', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4) });
      card(325, 268, 590, 96, { rx: 10, stroke: BAD, fill: BADBG, s: pop(u, 1.8) });
      mono(44, 246, 'ln -s /opt/myapp-v2 /opt/myapp-current', { 'font-size': 14, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.9) });
      tx(44, 272, '링크가 이미 있으면 바꾸지 않고, 그 디렉토리 안에', { 'font-size': 13.5, opacity: fade(u, 2.0) });
      mono(44, 296, 'myapp-v2/myapp-v2 → … 링크를 새로 만든다 (실험)', { 'font-size': 13.5, fill: BAD, opacity: fade(u, 2.1) }); }
    if (k === 4) { mono(30, 40, 'find . -daystart -mtime -1', { 'font-size': 15, 'font-weight': 700, fill: ACC }); mono(330, 40, 'find . -mtime -1', { 'font-size': 15, 'font-weight': 700 });
      [['today.log', 1, 1], ['yday.log (어제 23:00)', 0, 1], ['mid.log (2일 전)', 0, 0]].forEach(([f, a, b], i) => { const y = 80 + i * 32, s = fade(u, 0.3 + i * 0.2);
        mono(40, y, f, { 'font-size': 13.5, opacity: s }); if (u > 1.0) { (a ? check : cross)(250, y - 5, 7, a ? 1 : 0.6); (b ? check : cross)(560, y - 5, 7, b ? 1 : 0.6); } });
      tx(30, 200, '-daystart는 오늘 0시부터 센다. 없으면 지금부터 24시간', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.4) });
      out(20, 230, 610, 170, ['$ find / -type f -size +100M 2>/dev/null', '$ du -sh /var/* 2>/dev/null | sort -rh | head', ['(디스크가 찼을 때 먼저 치는 두 줄)', 'var(--off)']], u, 1.7, { dt: 0.3, title: 'bash' }); }
  }

  // ---------- 2. 프로세스 ----------
  function s2(t, c) { const { k, u } = c; grid48(c);
    if (k === 0) { const T = [['1', '0', 'systemd'], ['812', '1', 'uvicorn'], ['813', '812', 'uvicorn worker'], ['840', '1', 'nginx']];
      mono(30, 36, 'ps -ef   (PID · PPID · CMD, 값은 예시)', { 'font-size': 14, 'font-weight': 700, fill: MUT });
      T.forEach(([pid, pp, cmd], i) => { const y = 70 + i * 34, d = pp === '0' ? 0 : pp === '1' ? 1 : 2, a = pop(u, 0.2 + i * 0.2);
        card(60 + d * 60 + 110, y, 220, 28, { rx: 6, stroke: GRID, s: a }); mono(70 + d * 60, y + 5, pid, { 'font-size': 14, 'font-weight': 800, fill: ACC, opacity: a }); mono(120 + d * 60, y + 5, cmd, { 'font-size': 14, opacity: a });
        if (d) el('path', { d: `M ${40 + d * 60} ${y - 26} V ${y} H ${58 + d * 60}`, fill: 'none', stroke: GRID, 'stroke-width': 1.6, opacity: a }); });
      mono(30, 240, 'ps aux --sort=-%mem | head', { 'font-size': 15, 'font-weight': 700, fill: ACC, opacity: fade(u, 1.4) });
      tx(30, 268, '자원 사용량까지 보고 큰 순으로 세운다', { 'font-size': 14, opacity: fade(u, 1.6) }); }
    if (k === 1) { mono(30, 40, 'top / htop', { 'font-size': 16, 'font-weight': 800 }); for (let i = 0; i < 5; i++) { const w = [260, 190, 120, 80, 40][i] * (0.8 + 0.2 * Math.sin(t * 3 + i)); el('rect', { x: 40, y: 60 + i * 26, width: w, height: 18, rx: 4, fill: i ? OFF : BAD, opacity: fade(u, 0.2) }); }
      tx(330, 90, '흐름은 top으로 본다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.5) });
      out(20, 210, 610, 190, ['$ pgrep -f myapp', P('812'), P('813'), '$ pgrep -u app', P('812'), P('813')], u, 1.0, { dt: 0.25, title: 'pgrep (PID는 예시)' }); }
    if (k === 2) { const S = [['kill PID', 'SIGTERM', '정리하고 끝낸다', 143, GOOD], ['kill -9 PID', 'SIGKILL', '정리 없이 죽는다', 137, BAD], ['kill -HUP PID', 'SIGHUP', '보통 설정 다시 읽기', 0, WARN]];
      S.forEach(([a, b, d, code, col], i) => { const y = 60 + i * 80, s = pop(u, 0.2 + i * 0.5); card(320, y, 580, 64, { rx: 10, stroke: col, s });
        mono(50, y - 4, a, { 'font-size': 15, 'font-weight': 800, opacity: s }); mono(50, y + 18, b, { 'font-size': 13.5, fill: col, 'font-weight': 700, opacity: s }); tx(250, y + 6, d, { 'font-size': 14, opacity: s }); mono(600, y + 6, (i < 2 ? 'wait → ' : 'trap 처리 → ') + code, { 'font-size': 14, 'text-anchor': 'end', 'font-weight': 800, fill: col, opacity: s }); });
      tx(30, 320, '128 + 시그널 번호: TERM 15 → 143, KILL 9 → 137 (실험)', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.9) });
      tx(30, 350, '-9는 마지막 수단이다', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 3) { const L = [['그냥 &', 0], ['nohup … &', 1], ['tmux 세션', 1]];
      L.forEach(([n, ok], i) => { const y = 70 + i * 70; tx(30, y + 5, n, { 'font-size': 15, 'font-weight': 800, class: 'mono' }); el('line', { x1: 170, y1: y, x2: lerp(170, ok ? 620 : 380, E(u, 0.2, 2.0)), y2: y, stroke: ok ? GOOD : BAD, 'stroke-width': 8, 'stroke-linecap': 'round' });
        if (!ok && u > 1.0) cross(392, y, 9, pop(u, 1.0)); });
      el('line', { x1: 385, y1: 40, x2: 385, y2: 230, stroke: MUT, 'stroke-dasharray': '4 4', 'stroke-width': 1.6, opacity: fade(u, 0.9) }); tx(392, 50, '터미널 끊김 (SIGHUP)', { 'font-size': 13.5, fill: MUT, opacity: fade(u, 0.9) });
      tx(30, 290, 'disown %1은 이미 띄운 잡을 셸에서 떼어 낸다', { 'font-size': 14, opacity: fade(u, 1.8) }); tx(30, 318, 'Ctrl+B, D로 tmux에서 나와도 작업은 계속', { 'font-size': 14, opacity: fade(u, 2.1) }); }
    if (k === 4) { const F = [['0', '분'], ['3', '시'], ['*', '일'], ['*', '월'], ['*', '요일']];
      F.forEach(([v, n], i) => { const s = pop(u, 0.2 + i * 0.15); card(70 + i * 84, 80, 70, 56, { rx: 8, text: v, fs: 22, mono: true, stroke: v === '*' ? GRID : ACC, fill: v === '*' ? PANEL : ACCBG, s }); tx(70 + i * 84, 128, n, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: s }); });
      tx(500, 86, '= 매일 03:00', { 'font-size': 16, 'font-weight': 800, fill: ACC, opacity: fade(u, 1.1) });
      el('line', { x1: 40, y1: 230, x2: 620, y2: 230, stroke: GRID, 'stroke-width': 3 }); tx(40, 200, 'systemd timer · Persistent=true', { 'font-size': 14, 'font-weight': 700, class: 'mono', opacity: fade(u, 1.3) });
      el('rect', { x: 200, y: 220, width: 160, height: 20, rx: 4, fill: OFF, opacity: fade(u, 1.5) }); tx(280, 264, '서버가 꺼져 있던 동안', { 'font-size': 13.5, fill: MUT, 'text-anchor': 'middle', opacity: fade(u, 1.5) });
      if (u > 1.9) { el('circle', { cx: 372, cy: 230, r: 9 * pop(u, 1.9), fill: ACC }); tx(380, 300, '켜지면 놓친 실행을 바로 한 번 한다', { 'font-size': 14, fill: ACC, 'font-weight': 700, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); } }
    if (k === 5) { out(20, 30, 610, 150, ['$ ps -eo pid,user,%cpu,comm --sort=-%cpu | head -2', P('    PID USER     %CPU COMMAND'), P('   4211 app      93.0 uvicorn   (예시)')], u, 0.2, { dt: 0.3 });
      const H = ['USER', 'PID', '%CPU', '%MEM', 'VSZ', 'RSS', 'TTY', 'STAT', 'START'];
      H.forEach((h, i) => { const x = 30 + i * 66, on = i === 7, s = fade(u, 1.2 + i * 0.05); el('rect', { x, y: 210, width: 60, height: 30, rx: 4, fill: on ? BADBG : SOFT, stroke: on ? BAD : GRID, opacity: s });
        mono(x + 30, 230, h, { 'font-size': 13.5, 'text-anchor': 'middle', fill: on ? BAD : INK, 'font-weight': on ? 800 : 500, opacity: s }); mono(x + 30, 258, '$' + (i + 1), { 'font-size': 13.5, 'text-anchor': 'middle', fill: on ? BAD : MUT, opacity: s }); });
      mono(30, 300, "ps aux | awk '$8 ~ /Z/'", { 'font-size': 15, 'font-weight': 700, fill: BAD, opacity: fade(u, 1.8) }); tx(30, 328, 'ps aux의 8번째 열 STAT에 Z가 있으면 좀비', { 'font-size': 14, opacity: fade(u, 2.0) }); }
  }

  // ---------- 3. 네트워크 + I/O ----------
  function s3(t, c) { const { k, u } = c; grid48(c);
    if (k === 0) { const L = [['ip addr', 'NIC와 내 IP', 'eth0  inet 172.20.0.5/20 (예시)'], ['ip route get 8.8.8.8', '어느 길로 나가나', 'via 172.20.0.1 dev eth0 (예시)'], ['ss -tunlp', '열린 포트', 'LISTEN 0.0.0.0:8080'], ['lsof -i :8080', '그 포트를 잡은 프로세스', 'uvicorn 812 (예시)']];
      L.forEach(([a, b, d], i) => { const y = 50 + i * 82, s = pop(u, 0.2 + i * 0.4); card(320, y + 14, 590, 66, { rx: 10, stroke: i === 3 ? ACC : GRID, s });
        mono(40, y + 8, a, { 'font-size': 15, 'font-weight': 800, opacity: s }); tx(40, y + 32, b, { 'font-size': 13.5, fill: MUT, opacity: s }); mono(600, y + 20, d, { 'font-size': 13.5, fill: ACC, 'text-anchor': 'end', opacity: s }); }); }
    if (k === 1) { out(20, 30, 610, 150, ['$ curl -s -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:9/', P('000'), '$ echo $?', P('7')], u, 0.2, { dt: 0.3, title: '서버가 없는 포트에 보내 본 결과' });
      [['curl -i URL', '헤더 + 본문'], ['wget -c URL', '끊긴 곳부터 이어받기'], ['nc -zv db 5432', '포트가 열렸는지만']].forEach(([a, b], i) => { const y = 220 + i * 56, s = pop(u, 1.4 + i * 0.25); card(325, y, 590, 46, { rx: 10, stroke: GRID, s }); mono(44, y + 5, a, { 'font-size': 14.5, 'font-weight': 800, opacity: s }); tx(600, y + 5, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: s }); }); }
    if (k === 2) { const L = [['명령 > a.log 2>&1', '둘 다 파일로', 'out err', ''], ['명령 2>&1 > b.log', 'stderr는 화면에 남는다', 'out', 'err']];
      L.forEach(([a, b, f, scr], i) => { const y = 60 + i * 120, s = fade(u, 0.2 + i * 0.8); mono(40, y, a, { 'font-size': 16, 'font-weight': 800, opacity: s }); tx(40, y + 26, b, { 'font-size': 14, fill: i ? WARN : GOOD, 'font-weight': 700, opacity: s });
        card(420, y + 8, 160, 44, { rx: 8, text: '파일: ' + f, fs: 14, mono: true, stroke: GOOD, s: pop(u, 0.5 + i * 0.8) }); if (scr) card(560, y + 8, 100, 44, { rx: 8, text: '화면: ' + scr, fs: 13.5, mono: true, stroke: WARN, s: pop(u, 0.7 + i * 0.8) }); });
      tx(40, 316, '순서대로 읽는다: 2>&1은 "지금 1번이 가는 곳"으로 보낸다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.0) });
      mono(40, 350, './deploy.sh 2>&1 | tee deploy.log', { 'font-size': 14.5, fill: ACC, 'font-weight': 700, opacity: fade(u, 2.3) }); ex(630, 380, '화면과 파일에 함께', fade(u, 2.3), { 'text-anchor': 'end' }); }
    if (k === 3) { zone(30, 40, 260, 200, 'src/', { fill: SOFT }); zone(360, 40, 260, 200, '/var/www/', { fill: ACCBG, color: ACC });
      [['index.html', 1, 1], ['app.js', 1, 1], ['old.css', 0, 1]].forEach(([f, inS, inD], i) => { const y = 90 + i * 44;
        if (inS) mono(50, y, f, { 'font-size': 14 }); if (inD) { const del = !inS && u > 1.5; mono(380, y, f, { 'font-size': 14, fill: del ? BAD : INK, 'text-decoration': del ? 'line-through' : null, opacity: del ? 0.6 : 1 }); }
        if (inS) dot([[150, y - 5], [370, y - 5]], seg(u, 0.3 + i * 0.3, 1.0 + i * 0.3), ACC, 6); });
      mono(30, 280, 'rsync -avzP --delete src/ user@host:/var/www/', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 0.2) });
      tx(30, 310, '--delete는 원본에 없는 old.css를 대상에서 지운다', { 'font-size': 14, fill: BAD, 'font-weight': 700, opacity: fade(u, 1.6) });
      mono(30, 350, 'tar -czvf backup-$(date +%F).tar.gz /etc /home/app', { 'font-size': 13.5, opacity: fade(u, 2.0) }); }
    if (k === 4 || k === 5) { const st = k === 4 ? [['1', 'ip addr show eth0', '내 IP가 붙어 있나'], ['2', 'curl -s -o /dev/null -w "%{http_code}" https://…', '밖으로 나가나']] : [['3', 'sudo lsof -i :8080', '포트 점유자'], ['4', 'nc -zv db.internal 5432', 'DB에 닿나'], ['5', 'ss -tn state established', '맺힌 연결']];
      card(90, 200, 120, 70, { rx: 10, text: '내 서버', fs: 15, stroke: INK }); card(540, 200, 140, 70, { rx: 10, text: k === 4 ? '바깥 (인터넷)' : 'db.internal', fs: 14, stroke: k === 4 ? INFO : ACC });
      grow(152, 200, 468, 200, seg(u, 1.4, 2.0), ACC); if (u > 2.0) check(310, 180, 9, pop(u, 2.0));
      st.forEach(([n, a, b], i) => { const y = 50 + i * 44, s = seg(u, 0.2 + i * 0.4, 0.6 + i * 0.4); el('rect', { x: 30, y: y - 18, width: 600 * s, height: 34, rx: 6, fill: SOFT });
        mono(44, y + 4, n, { 'font-size': 15, 'font-weight': 800, fill: ACC, opacity: s }); mono(70, y + 4, a, { 'font-size': 13.5, opacity: s }); tx(620, y + 4, b, { 'font-size': 13.5, fill: MUT, 'text-anchor': 'end', opacity: s }); });
      tx(30, 300, k === 4 ? '네트워크 장애는 이 두 줄에서 안쪽인지 바깥쪽인지 갈린다' : '포트, 도달, 실제 연결까지 보면 통로 점검이 끝난다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.2) }); }
  }

  // ---------- 4. 자동화 ----------
  const ART = [['unit 파일', '/etc/systemd/system/myapp.service'], ['journal', 'journalctl -u myapp'], ['logrotate', '/etc/logrotate.d/myapp'], ['deploy.sh', 'set -euo pipefail · main']];
  function s4(t, c) { const { k, u } = c; grid48(c);
    const at = k <= 3 ? 0 : k === 4 ? 1 : k <= 6 ? 2 : 3;
    ART.forEach(([a, b], i) => { const x = 30 + (i % 2) * 305, y = 30 + Math.floor(i / 2) * 64, on = i === at, done = i < at;
      el('rect', { x, y, width: 290, height: 54, rx: 10, fill: on ? ACCBG : PANEL, stroke: on ? ACC : done ? GOOD : GRID, 'stroke-width': on ? 2.4 : 1.4, 'stroke-dasharray': i > at ? '5 4' : null });
      tx(x + 14, y + 22, a, { 'font-size': 15, 'font-weight': 800, fill: on ? ACC : done ? GOOD : MUT }); mono(x + 14, y + 43, b, { 'font-size': 13.5, fill: MUT });
      if (done) check(x + 270, y + 18, 7, 1); });
    const Y = 170;
    if (k <= 2) { const L = [['[Unit]', 'Description=My App', 'After=network-online.target postgresql.service'], ['[Service]', 'User=app · WorkingDirectory=/opt/myapp', 'ExecStart=/opt/myapp/venv/bin/uvicorn main:app …'], ['Restart=on-failure · RestartSec=5', 'StandardOutput=journal', '[Install] WantedBy=multi-user.target']][k];
      mono(30, Y, "sudo tee /etc/systemd/system/myapp.service << 'EOF'", { 'font-size': 13.5, fill: MUT, 'font-weight': 700 });
      L.forEach((s, i) => { const y = Y + 36 + i * 32, a = seg(u, 0.3 + i * 0.35, 0.7 + i * 0.35); el('rect', { x: 30, y: y - 20, width: 600 * a, height: 28, rx: 5, fill: SOFT }); mono(44, y, s, { 'font-size': 14, fill: i === 0 ? ACC : INK, 'font-weight': i === 0 ? 800 : 500, opacity: a }); });
      tx(30, Y + 150, ['설명과 부팅 순서', '실행 계정·디렉토리·환경 파일·명령은 절대 경로로', '죽으면 5초 뒤 다시, 로그는 journal, enable 할 자리'][k], { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.6) }); }
    if (k === 3) out(20, Y, 610, 220, ['$ sudo systemctl daemon-reload', '$ sudo systemctl enable --now myapp', P('Created symlink …/multi-user.target.wants/myapp.service → …'), '$ systemctl status myapp', P('     Active: active (running)')], u, 0.3, { dt: 0.4, title: 'bash (출력은 형식 예시)' });
    if (k === 4) out(20, Y, 610, 220, ['$ journalctl -u myapp -fn 100', P('… 최근 100줄, 이어서 새 줄'), '$ journalctl -u myapp --since "30 min ago" -p err', P('… 30분 안 에러만')], u, 0.3, { dt: 0.45, title: 'bash' });
    if (k === 5 || k === 6) { const L = ['/var/log/myapp/*.log {', '    daily', '    rotate 14', '    compress', '    missingok', '    notifempty', '    create 0640 app app', '    postrotate', '        systemctl reload myapp || true', '    endscript', '}'], hi = k === 5 ? [1, 2, 3, 4, 5, 6] : [7, 8, 9];
      L.forEach((s, i) => { const y = Y + 2 + i * 21, on = hi.includes(i); if (on) el('rect', { x: 30, y: y - 15, width: 400 * seg(u, 0.2 + hi.indexOf(i) * 0.15, 0.5 + hi.indexOf(i) * 0.15), height: 19, rx: 3, fill: ACCBG }); mono(40, y, s, { 'font-size': 13.5, fill: on ? ACC : INK, 'font-weight': on ? 700 : 500 }); });
      tx(450, Y + 60, k === 5 ? '하루 한 번, 14개 보관' : 'reload 실패가', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.3) }); tx(450, Y + 84, k === 5 ? '없거나 빈 로그는 건너뜀' : '회전을 막지 않게', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.5) }); }
    if (k >= 7) { const L = ['#!/usr/bin/env bash', 'set -euo pipefail', 'log() { echo "[$(date +%T)] $*"; }', 'main() {', '    log "배포 시작"', '    rsync -av --delete dist/ /var/www/', '    sudo systemctl reload myapp', '    log "배포 완료"', '}', 'main "$@"'], hi = k === 7 ? [0, 1, 2] : k === 8 ? [3, 4, 5, 6, 7, 8, 9] : [];
      L.forEach((s, i) => { const y = Y + 2 + i * 21, on = hi.includes(i); if (on) el('rect', { x: 30, y: y - 15, width: 400 * seg(u, 0.2 + hi.indexOf(i) * 0.12, 0.5 + hi.indexOf(i) * 0.12), height: 19, rx: 3, fill: ACCBG }); mono(40, y, s, { 'font-size': 13.5, fill: on ? ACC : INK, 'font-weight': on ? 700 : 500, opacity: k === 9 ? 0.5 : 1 }); });
      if (k === 9) { card(540, Y + 60, 170, 50, { rx: 10, text: 'chmod +x', fs: 15, mono: true, stroke: ACC, s: pop(u, 0.4) }); card(540, Y + 130, 170, 50, { rx: 10, text: 'shellcheck', fs: 15, mono: true, stroke: GOOD, s: pop(u, 1.0) }); if (u > 1.6) check(640, Y + 130, 9, pop(u, 1.6));
        tx(540, Y + 190, '자동화 12칸 완성', { 'font-size': 14, 'font-weight': 800, fill: ACC, 'text-anchor': 'middle', opacity: fade(u, 2.0) }); } }
  }

  // ---------- 5. 출항 체크 ----------
  const AXL = [['[1/4] 기본 작업', ['코드 있음', 'TODO 확인', '권한 · 소유자', 'current 링크']], ['[2/4] 프로세스', ['이미 떠 있나', 'is-active', 'cron 중복', 'timer 중복']], ['[3/4] 네트워크/I/O', ['IP', '8000 포트', 'DB · Redis', '외부 API', '백업 tar', '디스크 여유']], ['[4/4] 자동화', ['unit verify', 'logrotate 설정', 'shellcheck', 'enable --now']]];
  function s5(t, c) { const { k, u } = c; grid48(c);
    if (k === 0) { out(20, 30, 610, 230, ["$ bash -c 'set -euo pipefail", "  grep -q TODO /dev/null && echo \"TODO 남음\"; echo \"계속 1\"", "  false || echo \"|| 로 살림\"; echo \"계속 2\"", "  ls /no-such | wc -l; echo \"안 보여야 함\"'", P('계속 1'), P('|| 로 살림'), P('계속 2'), ER('ls: cannot access \'/no-such\': No such file or directory'), P('0')], u, 0.2, { dt: 0.25 });
      rc(580, 290, 2, pop(u, 2.4)); tx(30, 296, '&& · || 로 묶인 줄은 계속 가고, 그냥 실패한 파이프는 거기서 멈춘다', { 'font-size': 13.5, 'font-weight': 700, opacity: fade(u, 2.4) }); }
    if (k >= 1 && k <= 4) { const [h, L] = AXL[k - 1];
      mono(30, 44, 'echo "' + h + '"', { 'font-size': 16, 'font-weight': 800 });
      L.forEach((s, i) => { const x = 30 + (i % 2) * 300, y = 80 + Math.floor(i / 2) * 56, a = pop(u, 0.3 + i * 0.25); card(x + 140, y, 280, 44, { rx: 10, stroke: GOOD, fill: GOODBG, s: a }); tx(x + 20, y + 5, s, { 'font-size': 14.5, 'font-weight': 700, opacity: a }); check(x + 255, y, 8, a); });
      if (k === 4) { const g = seg(u, 1.6, 2.2); card(320, 300, 420, 50, { rx: 25, text: '검증을 모두 통과한 뒤에야 daemon-reload + enable --now', fs: 14, stroke: ACC, fill: ACCBG, s: pop(u, 1.6) }); grow(320, 326, 320, 370, g, ACC); }
      else tx(30, 300, ['코드가 있고, 권한과 링크가 맞는지', '같은 앱이 이미 돌거나 두 번 예약돼 있지 않은지', '통로가 열려 있고, 되돌릴 백업과 디스크 여유가 있는지'][k - 1], { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.8) }); }
    if (k === 5) { clock(90, 90, 34, seg(u, 0.2, 1.2), ACC, 'sleep 3');
      out(160, 40, 470, 200, ['$ systemctl status myapp --no-pager', P('Active: active (running)'), '$ journalctl -u myapp -n 30 --no-pager', P('… 최근 30줄')], u, 1.0, { dt: 0.3, title: 'bash (출력은 형식 예시)' });
      tx(30, 290, '--no-pager가 없으면 less가 열려 스크립트가 멈춘다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.2) }); }
    if (k === 6) { const ok = u < 1.6;
      mono(30, 50, 'curl -sf http://localhost:8000/health', { 'font-size': 15, 'font-weight': 700 }); mono(30, 76, '  || { echo "헬스체크 실패!"; exit 1; }', { 'font-size': 15, fill: BAD });
      card(160, 160, 240, 60, { rx: 10, stroke: GOOD, fill: GOODBG, s: pop(u, 0.4) }); tx(160, 166, '200 → 출항 OK', { 'font-size': 15, 'font-weight': 800, fill: GOOD, 'text-anchor': 'middle', opacity: fade(u, 0.4) });
      card(470, 160, 240, 60, { rx: 10, stroke: BAD, fill: BADBG, s: pop(u, 1.2) }); tx(470, 166, '실패 → exit 1', { 'font-size': 15, 'font-weight': 800, fill: BAD, 'text-anchor': 'middle', opacity: fade(u, 1.2) });
      tx(30, 260, '프로세스가 떴다고 끝이 아니다. /health가 답해야 끝이다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 1.9) }); }
    if (k === 7) { const S = [['로그', 'journalctl -u myapp -fn 200'], ['포트', 'ss -tunlp | grep :8000'], ['메모리', 'ps aux --sort=-%mem | head'], ['디스크', 'df -h && du -sh /var/log/* | sort -rh'], ['커널', 'dmesg -T | tail -50']];
      S.forEach(([a, b], i) => { const y = 50 + i * 60, s = seg(u, 0.2 + i * 0.35, 0.6 + i * 0.35); el('rect', { x: 30, y: y - 22, width: 600 * s, height: 44, rx: 8, fill: i === 4 ? BADBG : SOFT });
        mono(46, y + 5, String(i + 1), { 'font-size': 18, 'font-weight': 800, fill: ACC, opacity: s }); tx(80, y + 5, a, { 'font-size': 15, 'font-weight': 800, opacity: s }); mono(170, y + 5, b, { 'font-size': 13.5, opacity: s }); if (i < 4) grow(60, y + 22, 60, y + 38, s, MUT, { plain: true }); });
      tx(30, 360, '안쪽(앱)에서 바깥쪽(커널) 순서로 좁힌다', { 'font-size': 14, 'font-weight': 700, opacity: fade(u, 2.2) }); }
  }

  const quiz = [
    { q: '/opt/myapp-current가 이미 myapp-v1을 가리킬 때 v2로 바꾸는 명령은 무엇인가?',
      o: ['ln -s /opt/myapp-v2 /opt/myapp-current', 'ln -sfn /opt/myapp-v2 /opt/myapp-current', 'cp -r /opt/myapp-v2 /opt/myapp-current'], a: 1,
      why: '-f는 있는 링크를 덮어쓰고 -n은 링크를 디렉토리로 따라 들어가지 않게 한다. -s만 쓰면 v2 안에 새 링크가 생겼다.' },
    { q: 'kill로 TERM을 보낸 sleep 프로세스를 wait 하면 종료 코드는 무엇인가?',
      o: ['0', '137', '143'], a: 2,
      why: '시그널로 끝나면 128 + 번호다. TERM은 15라 143, KILL(9)은 137이 나왔다.' },
    { q: '명령 2>&1 > b.log처럼 순서를 바꿔 쓰면 stderr는 어디로 가는가?',
      o: ['화면', 'b.log', '버려진다'], a: 0,
      why: '2>&1은 그 순간 1번이 가는 곳(화면)을 복사한다. 그 뒤에 1번만 파일로 돌렸으니 stderr는 화면에 남는다.' },
    { q: 'unit 파일을 tee로 새로 쓴 직후 enable --now 전에 꼭 칠 명령은 무엇인가?',
      o: ['systemctl daemon-reload', 'journalctl -fn 100', 'logrotate -f'], a: 0,
      why: 'systemd가 새 파일을 다시 읽어야 그 내용으로 등록·기동한다.' },
    { q: 'set -euo pipefail인 점검 스크립트에서 grep -q TODO 파일 && echo "TODO 남음" 줄의 grep이 못 찾으면?',
      o: ['스크립트가 거기서 끝난다', '다음 줄로 계속 간다', 'TODO 남음을 찍는다'], a: 1,
      why: '&& 목록의 앞 명령 실패는 set -e가 멈추지 않는다. 실험에서도 "계속 1" 이 찍혔다.' },
  ];

  const summary = [
    '파일은 find, 내용은 grep, 열은 awk로 뽑고 sort | uniq -c로 센다.',
    '프로세스는 ps로 보고 TERM으로 정중히 끝내며, 주기 실행은 cron이나 timer로 맡긴다.',
    '네트워크 장애는 ip, curl, ss, nc 순으로 내 서버, 바깥, 포트, 상대를 차례로 본다.',
    '배포는 unit, journal, logrotate, set -euo pipefail 스크립트를 검증한 뒤 띄우고 /health로 끝낸다.',
  ];
  const review = [
    { q: '배포 직후 접속이 안 된다. 서비스는 active 인데 curl localhost:8000이 000을 돌려준다. 먼저 칠 명령은?',
      o: ['ss -tunlp | grep :8000', 'chmod 755 deploy.sh', 'logrotate -f /etc/logrotate.d/myapp'], a: 0,
      why: '000은 연결 자체가 안 됐다는 뜻이다. 그 포트를 누가 듣고 있는지부터 본다.' },
    { q: '디스크가 꽉 찼다는 경보가 왔다. 가장 먼저 원인을 좁히는 조합은?',
      o: ['ps -ef와 kill -9', 'du -sh /var/* | sort -rh | head와 journalctl --disk-usage', 'ip addr와 ip route get'], a: 1,
      why: '어느 디렉토리가 큰지 du로 보고, 로그 쪽이면 journal 용량과 logrotate 설정으로 이어 간다.' },
    { q: '새벽 3시 백업이 서버 점검 때문에 한 번 빠졌다. 다음부터 켜지면 바로 보충하게 하려면?',
      o: ['crontab에 0 3 * * * 를 두 줄 넣는다', 'nohup으로 백업을 띄워 둔다', 'systemd timer에 Persistent=true를 준다'], a: 2,
      why: 'Persistent=true인 timer는 꺼져 있던 동안 놓친 실행을 켜진 뒤 한 번 한다. cron은 놓친 것을 보충하지 않는다.' },
  ];

  R.page({ title: '운영 점검표 48', scenes: [s1, s2, s3, s4, s5], quiz, summary, review });
})();
