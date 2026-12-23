/* 아이소메트릭 장면 부품 (시안)
   - 세계 좌표 (x, y, z): x 는 오른쪽 아래, y 는 왼쪽 아래, z 는 위. 단위는 px.
   - 장면은 한 번만 세우고, 단계는 상태(수치·보이기·흐름)만 바꾼다.
   - 색은 TONES 세 단(윗면, 왼쪽 면, 오른쪽 면). 외곽선은 .face 의 stroke(CSS). */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = Math.cos(Math.PI / 6);
  const P = (x, y, z = 0) => [(x - y) * C, (x + y) / 2 - z];
  const pts = (a) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  const TONES = {
    app:   ['#dfeaff', '#c2d5f7', '#a9c1ee'],
    db:    ['#efe8fc', '#d9ccf4', '#c4b2eb'],
    cache: ['#d3f3ec', '#a3e1d5', '#80d1c2'],
    user:  ['#fff1d4', '#fde0a8', '#f7cd80'],
    bad:   ['#ffe2e2', '#f8bdbd', '#ef9d9d'],
    mute:  ['#f5f5f2', '#e6e6e1', '#d7d7d1'],
    ok:    ['#e4f6dd', '#c5e9b7', '#a6da94'],
    dark:  ['#3d4350', '#2c313b', '#23272f'], // 짙은 바탕(다크 모드 화면 등). 위 글자는 face-t.light
  };

  // 색 섞기 (DB 가 달아오르는 것 같은 연속 변화에 쓴다)
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const mixTone = (a, b, t) => TONES[a].map((c, i) => mix(c, TONES[b][i], Math.max(0, Math.min(1, t))));

  /* 상자: x..x+w, y..y+d, 바닥 높이 z(기본 0)에서 높이 h. 띄운 상자는 그림자를 바닥에 떨어뜨린다(noShadow 로 끔) */
  function boxPts(x, y, w, d, h, z) {
    return {
      left: pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)]),
      right: pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)]),
      top: pts([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)]),
    };
  }
  function box(par, o) {
    const g = el('g', { class: 'n ' + (o.cls || '') }, par);
    const { x, y, w, d, h } = o, z = o.z || 0;
    const t = Array.isArray(o.tone) ? o.tone : TONES[o.tone || 'mute']; // tone 은 이름 또는 [윗면, 왼쪽, 오른쪽] 색 배열
    const sh = !o.dash && !o.noShadow ? el('polygon', { class: 'shadow', points: pts([P(x + 7, y + 7), P(x + w + 7, y + 7), P(x + w + 7, y + d + 7), P(x + 7, y + d + 7)]) }, g) : null;
    const st = o.dash ? { fill: 'none', class: 'face dash' } : { class: 'face' };
    const q = boxPts(x, y, w, d, h, z);
    const left = el('polygon', { ...st, fill: st.fill || t[1], points: q.left }, g);
    const right = el('polygon', { ...st, fill: st.fill || t[2], points: q.right }, g);
    const top = el('polygon', { ...st, fill: st.fill || t[0], points: q.top }, g);
    g._faces = { top, left, right };
    g._shadow = sh;
    g._box = { x, y, w, d, h, z };
    g._at = [x + w / 2, y + d / 2, z + h];
    return g;
  }
  /* 상자 높이·바닥을 나중에 바꾼다 (막대·기둥이 자라는 장면) */
  function reshape(g, o) {
    const b = Object.assign(g._box, o);
    const q = boxPts(b.x, b.y, b.w, b.d, b.h, b.z);
    g._faces.left.setAttribute('points', q.left); g._faces.right.setAttribute('points', q.right); g._faces.top.setAttribute('points', q.top);
    if (g._shadow) g._shadow.setAttribute('points', pts([P(b.x + 7, b.y + 7), P(b.x + b.w + 7, b.y + 7), P(b.x + b.w + 7, b.y + b.d + 7), P(b.x + 7, b.y + b.d + 7)])); // 바닥 그림자도 따라간다
    g._at = [b.x + b.w / 2, b.y + b.d / 2, b.z + b.h];
  }
  /* 다시 칠하기: box·server·cyl 모두 */
  // 묶음 g(직접 만든 'n' 그룹)를 받으면 안에 든 상자들을 모두 칠한다
  const shapesIn = (g) => (g._faces ? [g] : [...g.querySelectorAll('g')].filter((x) => x._faces));
  let touchHook = null; // lesson.js 의 resetRun 이 칠하기 전 모양을 기록하려고 건다(구조 분해로 꺼낸 paint 에도 걸리게 함수 안에서 부른다)
  function paint(g, tone) {
    if (touchHook && g) touchHook(g);
    if (!g._faces) { for (const x of shapesIn(g)) paint(x, tone); return; }
    const t = Array.isArray(tone) ? tone : TONES[tone];
    const f = g._faces;
    if (f.left) { f.top.setAttribute('fill', t[0]); f.left.setAttribute('fill', t[1]); f.right.setAttribute('fill', t[2]); }
    else { f.top.setAttribute('fill', t[0]); f.body.setAttribute('fill', t[1]); if (f.shade) f.shade.setAttribute('fill', t[2]); }
  }
  /* 점선 ↔ 실선 바꾸기: on 이면 점선(속 빈 칸), 아니면 실선(tone 으로 칠함). box·cyl·panel 모두 */
  function dashed(g, on, tone) {
    if (touchHook && g) touchHook(g);
    if (!g._faces) { for (const x of shapesIn(g)) dashed(x, on, tone); return; }
    for (const f of Object.values(g._faces || {})) if (f) f.classList.toggle('dash', !!on);
    if (!on && tone) paint(g, tone);
  }

  const fitQ = new Map();
  let fitQueued = false;
  function queueFit(job) {
    fitQ.set(job.t, job);
    if (fitQueued) return;
    fitQueued = true;
    queueMicrotask(() => {
      fitQueued = false;
      const jobs = [...fitQ.values()]; fitQ.clear();
      for (const j of jobs) j.t.setAttribute('font-size', j.base);
      const ws = jobs.map(j => { try { return j.t.getBBox().width; } catch (e) { return 0; } });
      jobs.forEach((j, i) => { if (ws[i] > j.fit) j.t.setAttribute('font-size', (j.base * j.fit / ws[i]).toFixed(2)); });
    });
  }

  /* 면 위의 글자: face = 'left'(앞 왼쪽 면, x 방향으로 읽힘) | 'right'(앞 오른쪽 면) | 'top'(윗면). at 은 글자 시작점(세계 좌표) */
  function faceText(par, o) {
    const [sx, sy] = P(o.at[0], o.at[1], o.at[2] || 0);
    const M = { left: [C, 0.5, 0, 1], right: [C, -0.5, 0, 1], top: [C, 0.5, -C, 0.5], topy: [C, -0.5, C, 0.5] }[o.face || 'left']; // topy: 윗면에서 y 방향(오른쪽 위로)으로 읽힘
    const t = el('text', { class: 'face-t ' + (/[가-힣]/.test(o.text) ? 'sans ' : '') + (o.cls || ''), transform: `matrix(${M.join(',')},${sx.toFixed(1)},${sy.toFixed(1)})`, 'font-size': o.size || 11, 'text-anchor': o.anchor || null }, par);
    t.textContent = o.text;
    // fit: 세계 길이(면의 폭). 글자가 더 길면 글자 크기를 줄여 맞춘다
    // 여러 글자를 한 번에 잰다: 모두 기본 크기로 쓰고 → 모두 읽고 → 줄일 것만 쓴다(글자마다 레이아웃을 다시 하지 않게)
    const fitNow = () => { if (o.fit) queueFit({ t, base: o.size || 11, fit: o.fit }); };
    fitNow();
    if (o.fit && document.fonts) document.fonts.ready.then(fitNow); // 웹 글꼴이 늦게 오면 다 받은 뒤 다시 맞춘다
    t._say = (text, fit) => { t.textContent = text; if (fit != null) o.fit = fit; fitNow(); }; // 면 글자 바꾸기 (fit 이 있으면 다시 맞춘다, 둘째 인자로 새 폭)
    return t;
  }

  /* 서버: 상자 + 오른쪽 면의 슬롯 줄 + 상태 불빛 */
  function server(par, o) {
    const g = box(par, o);
    const { x, y, w, d, h } = o, z0 = o.z || 0; // 띄운 서버(z)도 슬롯·불빛이 상자를 따라가게
    for (let k = 1; k <= 3; k++) {
      const z = z0 + (h * k) / 4;
      el('polyline', { class: 'slot', points: pts([P(x + w, y + d * 0.18, z), P(x + w, y + d * 0.62, z)]) }, g);
    }
    const [lx, ly] = P(x + w, y + d * 0.8, z0 + (h * 3) / 4);
    g._led = el('circle', { class: 'led', cx: lx, cy: ly, r: 3 }, g);
    return g;
  }

  /* 원통(DB): 중심 (x, y), 반지름 r, 높이 h */
  function cyl(par, o) {
    const g = el('g', { class: 'n ' + (o.cls || '') }, par);
    const { x, y, r, h } = o;
    const t = Array.isArray(o.tone) ? o.tone : TONES[o.tone || 'db']; // tone 은 이름 또는 [윗면, 왼쪽, 오른쪽] 색 배열
    const [cx, cb] = P(x, y, o.z || 0);
    const ct = cb - h;
    const rx = r * Math.SQRT2 * C, ry = (r * Math.SQRT2) / 2;
    const side = (z0, z1) => `M${cx - rx},${cb - z1} L${cx - rx},${cb - z0} A${rx},${ry} 0 0 0 ${cx + rx},${cb - z0} L${cx + rx},${cb - z1} Z`;
    if (!o.dash) el('ellipse', { class: 'shadow', cx: cx + 6, cy: cb + 4, rx: rx + 3, ry: ry + 2 }, g);
    const st = o.dash ? { fill: 'none', class: 'face dash' } : { class: 'face' };
    const body = el('path', { ...st, fill: st.fill || t[1], d: side(0, h) }, g);
    // 오른쪽 절반 그늘
    const shade = o.dash ? null : el('path', { class: 'shade', d: `M${cx},${cb + ry} A${rx},${ry} 0 0 0 ${cx + rx},${cb} L${cx + rx},${ct} L${cx},${ct + ry} Z`, fill: t[2] }, g);
    for (const k of o.bands || []) {
      const z = h * k;
      el('path', { class: 'band', d: `M${cx - rx},${cb - z} A${rx},${ry} 0 0 0 ${cx + rx},${cb - z}` }, g);
    }
    const top = el('ellipse', { ...st, fill: st.fill || t[0], cx, cy: ct, rx, ry }, g);
    g._faces = { top, body, shade };
    g._at = [x, y, (o.z || 0) + h];
    return g;
  }

  /* 사람 하나 */
  function pawn(par, o) {
    const g = el('g', { class: 'n pawn ' + (o.cls || '') }, par);
    const { x, y } = o;
    g._at = [x, y, (o.z || 0) + 20];
    const t = Array.isArray(o.tone) ? o.tone : TONES[o.tone || 'user']; // tone 은 이름 또는 [윗면, 왼쪽, 오른쪽] 색 배열
    const [cx, cb] = P(x, y, o.z || 0);
    const r = 6, h = 12, rx = r * Math.SQRT2 * C, ry = (r * Math.SQRT2) / 2;
    el('ellipse', { class: 'shadow', cx: cx + 3, cy: cb + 2, rx: rx + 1, ry: ry + 1 }, g);
    el('path', { class: 'face', fill: t[2], d: `M${cx - rx},${cb - h} L${cx - rx},${cb} A${rx},${ry} 0 0 0 ${cx + rx},${cb} L${cx + rx},${cb - h} Z` }, g);
    el('ellipse', { class: 'face', fill: t[1], cx, cy: cb - h, rx, ry }, g);
    el('circle', { class: 'face', fill: t[0], cx, cy: cb - h - 8, r: 5.6 }, g);
    return g;
  }

  /* 바닥 위 연결선 */
  function link(par, path, cls) {
    return el('polyline', { class: 'link ' + (cls || ''), points: pts(path.map((p) => P(p[0], p[1], p[2] || 0))) }, par);
  }

  /* 화살표(포인터·가리킴): path 는 세계 좌표 점 2개 이상, 끝점에 화살촉. 노드 위에 보이려면 L.fx 에 그린다.
     o.arc: 점 2개일 때 가운데를 화면 위로 이만큼(px) 띄운 곡선. o.cls: 'bad' | 'brand' | 'soft' | 'dash'. o.head: 촉 크기(px, 기본 9)
     돌려받은 g._set(새 path) 로 다시 그린다(가리키는 곳이 바뀔 때) */
  function arrow(par, path, o = {}) {
    const g = el('g', { class: 'arrow ' + (o.cls || '') }, par);
    const line = el('path', { class: 'link ' + (o.cls || '') }, g);
    const head = el('polygon', { class: 'arrow-head' }, g);
    if (o.color) { line.style.stroke = o.color; head.style.fill = o.color; } // 아무 색(예: '#ea580c')
    const f = (q) => q[0].toFixed(1) + ',' + q[1].toFixed(1);
    g._set = (p) => {
      const s = p.map((q) => P(q[0], q[1], q[2] || 0));
      const e = s[s.length - 1];
      let tail, d;
      if (o.arc && s.length === 2) {
        const c = [(s[0][0] + e[0]) / 2, (s[0][1] + e[1]) / 2 - o.arc];
        d = `M${f(s[0])} Q${f(c)} ${f(e)}`; tail = c;
      } else { d = 'M' + s.map(f).join(' L'); tail = s[s.length - 2]; }
      const a = Math.atan2(e[1] - tail[1], e[0] - tail[0]), h = o.head || 9;
      line.setAttribute('d', d);
      head.setAttribute('points', [e, [e[0] - h * Math.cos(a - 0.42), e[1] - h * Math.sin(a - 0.42)], [e[0] - h * Math.cos(a + 0.42), e[1] - h * Math.sin(a + 0.42)]].map(f).join(' '));
    };
    g._set(path);
    return g;
  }

  /* 꼬리표: 세계 좌표 at 에 점을 찍고 (dx, dy) 떨어진 곳에 알약 글자 */
  function tag(par, o) {
    const g = el('g', { class: 'tag off ' + (o.tone || '') + (o.hand ? ' hand' : '') }, par);
    const [ax, ay] = P(o.at[0], o.at[1], o.at[2] || 0);
    const tx = ax + (o.dx || 0), ty = ay + (o.dy == null ? -36 : o.dy);
    let ln = null, dot = null;
    if (o.dx || o.dy) {
      ln = el('line', { class: 'leader', x1: ax, y1: ay, x2: tx, y2: ty }, g);
      dot = el('circle', { class: 'dot', cx: ax, cy: ay, r: 2.6 }, g);
    }
    const bg = o.hand ? null : el('rect', { class: 'pill', rx: 9, ry: 9 }, g);
    const lines = String(o.text).split('\n');
    const txt = el('text', { class: 'tag-t', x: tx, y: ty, 'text-anchor': 'middle' }, g);
    lines.forEach((s, i) => {
      const sp = el('tspan', { x: tx, dy: i === 0 ? (-(lines.length - 1) * 8 + 4.5) + '' : '16' }, txt);
      sp.textContent = s;
    });
    g._fit = () => {
      const b = txt.getBBox();
      if (!bg) { // 손글씨는 바탕이 없으니 지시선을 글자 가장자리에서 멈춘다
        if (!ln || !b.width) return;
        const vx = ax - tx, vy = ay - ty, m = 3;
        const k = Math.min(vx ? ((vx > 0 ? b.x + b.width : b.x) + Math.sign(vx) * m - tx) / vx : Infinity, vy ? ((vy > 0 ? b.y + b.height : b.y) + Math.sign(vy) * m - ty) / vy : Infinity, 1);
        ln.setAttribute('x2', tx + vx * k); ln.setAttribute('y2', ty + vy * k);
        const under = k === 1 ? 'hidden' : 'visible'; // 가리킬 곳이 글자 밑이면 점과 선을 감춘다
        ln.style.visibility = under; dot.style.visibility = under;
        return;
      }
      bg.setAttribute('x', b.x - 9); bg.setAttribute('y', b.y - 4);
      bg.setAttribute('width', b.width + 18); bg.setAttribute('height', b.height + 8);
    };
    g._fit();
    g._say = (text) => { // 글자 바꾸기 (줄 수는 처음과 같게)
      const ls = String(text).split('\n'), sp = txt.querySelectorAll('tspan');
      sp.forEach((s, i) => (s.textContent = ls[i] || ''));
      g._fit();
    };
    return g;
  }

  /* 바닥의 강조 고리 (지금 볼 곳) */
  function spot(par, at, r) {
    const [cx, cy] = P(at[0], at[1], 0);
    const g = el('g', { class: 'spot off' }, par);
    el('ellipse', { cx, cy, rx: r * Math.SQRT2 * C, ry: (r * Math.SQRT2) / 2 }, g);
    return g;
  }

  /* 패킷: 작은 상자가 경로를 따라 움직인다. 경로 끝에서 돌아오면 색이 바뀐다(응답). */
  function cubeShape(g, tone, s) {
    const t = Array.isArray(tone) ? tone : TONES[tone]; // 패킷 tone 도 이름 또는 [윗면, 왼쪽, 오른쪽] 색 배열
    const q = (a) => pts(a.map((p) => P(p[0], p[1], p[2])));
    const f = [
      el('polygon', { class: 'pk', fill: t[1], points: q([[0, s, 0], [s, s, 0], [s, s, s * 0.8], [0, s, s * 0.8]]) }, g),
      el('polygon', { class: 'pk', fill: t[2], points: q([[s, 0, 0], [s, s, 0], [s, s, s * 0.8], [s, 0, s * 0.8]]) }, g),
      el('polygon', { class: 'pk', fill: t[0], points: q([[0, 0, s * 0.8], [s, 0, s * 0.8], [s, s, s * 0.8], [0, s, s * 0.8]]) }, g),
    ];
    return f;
  }
  function paintPk(f, tone) { const t = Array.isArray(tone) ? tone : TONES[tone]; f[0].setAttribute('fill', t[1]); f[1].setAttribute('fill', t[2]); f[2].setAttribute('fill', t[0]); }

  function measure(path) {
    const seg = [];
    let L = 0;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      const l = Math.max(1e-6, Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0))); // 경로 점은 [x, y] 또는 [x, y, z]
      seg.push([a, b, L, l]); L += l;
    }
    return { seg, L };
  }
  function along(m, s) {
    for (const [a, b, s0, l] of m.seg) {
      if (s <= s0 + l) { const t = (s - s0) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t]; }
    }
    const last = m.seg[m.seg.length - 1][1];
    return [last[0], last[1], last[2] || 0];
  }

  function Flows(layer) {
    const flows = {}; // id → {m, rate, speed, tone, back, backTone, acc}
    const live = [];
    const MAX = 90;
    function spawn(f, extra) {
      if (live.length >= MAX) return;
      const g = el('g', { class: 'packet' }, layer);
      const faces = cubeShape(g, f.tone, f.size || 9);
      const p = { f, g, faces, s: 0, back: false, ...extra };
      live.push(p);
      place(p);
      return p;
    }
    function place(p) {
      const { m } = p.f;
      const s = p.s <= m.L ? p.s : 2 * m.L - p.s;
      const [x, y, z] = along(m, Math.max(0, s));
      const sz = p.f.size || 9;
      const [sx, sy] = P(x - sz / 2, y - sz / 2, 4 + z);
      p.g.setAttribute('transform', `translate(${sx.toFixed(1)},${sy.toFixed(1)})`);
      if (p.f.back && !p.back && p.s > p.f.m.L) { p.back = true; paintPk(p.faces, p.f.backTone || 'ok'); }
    }
    return {
      set(id, o) {
        if (!o) { if (flows[id]) flows[id].rate = 0; return; }
        const prev = flows[id];
        flows[id] = { acc: prev ? prev.acc : 0.9, ...o, m: measure(o.path) };
      },
      clearAll() { for (const id in flows) flows[id].rate = 0; },
      purge() { while (live.length) live.pop().g.remove(); },
      purgeShots() { for (let i = live.length - 1; i >= 0; i--) if (live[i].f.once) { const p = live[i]; p.g.remove(); live.splice(i, 1); if (p.done) p.done(); } }, // 한 번 쏜 패킷만 치운다
      shoot(o) { // 한 번만 보내는 패킷
        const f = { ...o, m: measure(o.path), rate: 0, once: true };
        return new Promise((res) => { const p = spawn(f, { done: res }); if (!p) res(); });
      },
      tick(dt) {
        for (const id in flows) {
          const f = flows[id];
          if (!f.rate) continue;
          f.acc += f.rate * dt;
          while (f.acc >= 1) { f.acc -= 1; spawn(f); }
        }
        for (let i = live.length - 1; i >= 0; i--) {
          const p = live[i];
          p.s += p.f.speed * dt;
          const end = p.f.back ? 2 * p.f.m.L : p.f.m.L;
          if (p.s >= end) { p.g.remove(); live.splice(i, 1); if (p.done) p.done(); continue; }
          place(p);
        }
      },
    };
  }

  /* 수치 트윈 */
  function Tween(init) {
    const cur = { ...init }, from = { ...init }, to = { ...init };
    let t0 = 0, dur = 1;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    return {
      cur,
      // 넘기지 않은 수치는 원래 가던 목표를 그대로 이어 간다 (단계 트윈 중에 run 이 일부만 바꿔도 멈추지 않게)
      go(target, ms, now) {
        for (const k in target) if (!(k in cur)) { cur[k] = target[k]; to[k] = target[k]; }
        Object.assign(from, cur); Object.assign(to, target); t0 = now; dur = ms;
      },
      jump(target) { Object.assign(cur, target); Object.assign(from, cur); Object.assign(to, cur); },
      tick(now) {
        const k = dur ? Math.max(0, Math.min(1, (now - t0) / dur)) : 1;
        const e = ease(k);
        for (const key in to) cur[key] = to[key] == null || typeof to[key] !== 'number' ? to[key] : typeof from[key] !== 'number' ? to[key] : from[key] + (to[key] - from[key]) * e; // null·글자 값(시작이나 끝)은 트윈 없이 바로
        return k < 1;
      },
    };
  }

  /* 바닥 격자 무늬 */
  function grid(svg, defs, box) {
    const G = 32, w = 2 * C * G, h = G;
    const pat = el('pattern', { id: 'iso-grid', width: w, height: h, patternUnits: 'userSpaceOnUse' }, defs);
    el('path', { d: `M0,${h / 2} L${w / 2},0 L${w},${h / 2} L${w / 2},${h} Z`, class: 'grid-l' }, pat);
    el('rect', { x: box[0], y: box[1], width: box[2], height: box[3], fill: 'url(#iso-grid)', class: 'grid-bg' }, svg);
  }

  /* 옮길 수 있는 묶음: 안에 부품을 그리고 m.to(dx, dy, dz) 로 세계 좌표만큼 옮긴다 (CSS 등장 효과와 겹치지 않게 안쪽 g 에 건다) */
  function mover(par, cls) {
    const outer = el('g', { class: cls == null ? 'n' : cls }, par), g = el('g', {}, outer);
    g.pos = [0, 0, 0];
    g.to = (dx = 0, dy = 0, dz = 0) => { g.pos = [dx, dy, dz]; const [x, y] = P(dx, dy, dz); g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`); };
    g.outer = outer;
    return g;
  }

  /* 세운 판(벽·화면·카드): plane 'xz' 는 y 가 고정된 판(앞 왼쪽 면과 같은 방향), 'yz' 는 x 가 고정된 판(앞 오른쪽 면 방향).
     {x, y, z, w(가로 길이), h(높이), plane, tone|fill, dash, cls}. 판 위 글자는 faceText 의 face 'left'('xz') / 'right'('yz') 로 붙인다 */
  function panel(par, o) {
    const g = el('g', { class: 'n ' + (o.cls || '') }, par);
    const { x, y, w, h } = o, z = o.z || 0;
    const q = o.plane === 'yz' ? [P(x, y, z), P(x, y + w, z), P(x, y + w, z + h), P(x, y, z + h)] : [P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)];
    const t = Array.isArray(o.tone) ? o.tone : TONES[o.tone || 'mute']; // tone 은 이름 또는 [윗면, 왼쪽, 오른쪽] 색 배열
    g._face = el('polygon', { class: 'face' + (o.dash ? ' dash' : ''), fill: o.dash ? 'none' : (o.fill || (o.plane === 'yz' ? t[2] : t[1])), points: pts(q) }, g);
    g._faces = { top: g._face, left: g._face, right: g._face };
    g._at = o.plane === 'yz' ? [x, y + w / 2, z + h] : [x + w / 2, y, z + h];
    return g;
  }
  /* 화면 좌표(svg 안의 x, y)를 바닥(z) 위 세계 좌표로 되돌린다 */
  function unP(sx, sy, z = 0) { const a = sx / C, b = 2 * (sy + z); return [(a + b) / 2, (b - a) / 2]; }

  /* 무대 글자: 세계 좌표 at 에 바로 선 글자(축 눈금·구역 이름 등). 꼬리표가 아니라 점검의 꼬리표 개수에 들지 않는다 */
  function label(par, o) {
    const [x, y] = P(o.at[0], o.at[1], o.at[2] || 0);
    const t = el('text', { class: 'stage-t ' + (o.cls || ''), x: (x + (o.dx || 0)).toFixed(1), y: (y + (o.dy || 0)).toFixed(1), 'text-anchor': o.anchor || 'middle', 'font-size': o.size || null }, par);
    if (o.size) t.style.fontSize = o.size + "px"; // .stage-t CSS 가 font-size 속성을 덮으므로 style 로
    t.textContent = o.text;
    t._say = (text) => { t.textContent = text; }; // faceText 와 같은 모양으로 글자 바꾸기
    return t;
  }

  /* 앞뒤 정렬: par 의 자식 중 _at(세계 좌표)이 있는 것을 뒤(x+y 작음)→앞, 같은 줄이면 낮은 것→높은 것 순으로 다시 놓는다.
     위치를 바꾼 뒤(mover·reshape) 부르면 가림이 맞는다. key(g) 로 다른 기준을 줄 수 있다. */
  function sortDepth(par, key) {
    const k = key || ((g) => (g._at ? g._at[0] + g._at[1] + (g._at[2] || 0) * 0.01 : null));
    const kids = [...par.children].filter((g) => k(g) != null);
    kids.sort((a, b) => k(a) - k(b)).forEach((g) => par.appendChild(g));
  }

  window.ISO = { P, unP, el, TONES, mixTone, box, panel, reshape, paint, dashed, onTouch: (fn) => { touchHook = fn; }, quiet: (fn) => { const h = touchHook; touchHook = null; try { return fn(); } finally { touchHook = h; } }, faceText, label, mover, sortDepth, server, cyl, pawn, link, arrow, tag, spot, Flows, Tween, grid };
})();
