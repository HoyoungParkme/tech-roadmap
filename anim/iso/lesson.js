/* 아이소 레슨 틀
   챕터 페이지는 ISO.Lesson({...}) 하나만 부른다. 틀이 머리·계기판·무대·설명 패널·단계 줄·배울 내용을 그리고
   단계 이동, 수치 트윈, 패킷 흐름, 꼬리표 등장, 키보드(←/→/Space/R)를 맡는다.

   build 가 돌려주는 객체: { draw(v, dt, step) 매 프레임, enter(step, i, instant) 단계에 들어올 때 한 번 }
   ISO.Lesson({
     meta:  { topic, topicId, part, id, title, sub, kick, chips: ['입문', ...], back, next },
            // topicId 를 주면 마지막 단계에 닿을 때 주제 페이지 진도(localStorage trn-read-<topicId>)에 완료로 기록
     hud:   [{ k: 'rps', label: '초당 요청', fmt: 'int' | 'ms' | 'pct' | (v) => html, tone: (v, cur) => '' | 'bad' | 'good' }],
     init:  { rps: 1, ... },              // 트윈할 수치의 첫 값 (hud 의 k 와 장면용 수치)
     viewBox: [x, y, w, h],              // 세계 → 화면 틀 (고정)
     boardPos: 'bl' | 'tl' | 'tr' | 'br',// 설명 카드 자리: 장면이 비어 있는 구석
     legend: [['#fde0a8', '요청'], ...],
     learn: [['배울 내용', 이 단계 번호(0부터)부터 체크], ...],
     build(ctx) { ... return { draw(v) {} } },  // 장면을 세운다. ctx 는 아래
     steps: [{ g, nm, title, body: ['<p> 내용'], call: ['핵심'|'주의'|'정리', '글'],
               v: {수치}, show: [노드 id], tags: [꼬리표 id], spot: 고리 id | null, key: [반짝일 물체 id] (고리 없이 물체만 짚을 때), flows: [흐름 id],
               board: { h, l } | { h, cmp: [[이름, 전, 후, 단위]] } | { h, rows: [[칸...]], head } | null, run: async (api) => {} }],
   })

   ctx = { svg, L: { floor, link, spot, pk, node, fx, tag }, N, T, S, FLOW, ISO, P, el, tag(id, o), spot(id, at, r, {front}), node(id, g) }
     - L.floor: 선·패킷·노드보다 아래 층(바닥 판, 구역 바닥). box(L.floor, ...) 를 node(id, g) 로 등록하면 켜고 끌 수 있다.
     - N[id]: 단계의 show 로 켜고 끄는 노드(g). 꺼지면 위에서 내려오며 나타난다. g 에 class 'n' 이 있어야 움직임이 붙는다.
     - T[id]: 꼬리표. 단계의 tags 에 있으면 차례로 나타난다.
     - S[id]: 바닥 강조 고리. 단계의 spot 하나만 켜진다.
     - FLOW[id]: { path, rate, speed, tone, back, backTone, size, front } 패킷 흐름. front: true 면 노드 위에 그린다(상자 사이를 지나도 안 가려짐). path 점은 [x, y] 또는 [x, y, z](공중·판 위로 다님)
   api (run 안에서) = { step, index, scene, alive(), wait(ms), shoot({path, tone, speed}), show(tagId), hide(tagId), say(tagId, 글, tone?: 'bad'|'brand'|'mute'|'plain'), burst([x,y,z]),
                        set(vals, ms), node(id, on), flow(id, on | {rate, ...덮어쓸 값}), slide(mover, [dx,dy,dz] | [[점], [점], ...], ms), paint(nodeId, tone), dashed(nodeId, on, tone) }
     - set 은 넘긴 수치만 바꾸고 나머지는 원래 가던 목표를 이어 간다.
     - flow(id, false) 로 끄고, flow(id) 또는 flow(id, { rate: 3 }) 로 켠다.
   step.hudOff: ['k', ...] — 이 단계에서 계기판 값을 '-'로 끈다(근거 수치가 없는 단계). 값이 null 이어도 '-'.
   v 의 값은 숫자(트윈), 글자(계기판에 그대로, 트윈 없음), null('-') 모두 된다.
   step.view: [x, y, w, h] — 이 단계의 화면 틀(카메라 확대·이동). 기본 viewBox 안쪽을 잡는다. 꼬리표·카드가 그 틀 안에 들어오게.
     w:h 를 기본 viewBox 비율과 같게 잡는 것이 좋다(다르면 남는 쪽이 비어 보인다).
   step.boardPos: 'bl'|'tl'|'tr'|'br' — 이 단계만 설명 카드 자리를 바꾼다(카메라 확대로 장면을 가릴 때).
   step.dim: [노드 id] — 보이되 흐리게(점선 대신 '지금은 관계없음'). style.opacity 를 직접 주지 말 것(.off 를 덮는다).
   step.say: { tagId: '글' } — 이 단계에서만 꼬리표 글을 바꾼다(다른 단계에서는 원래 글).
   부품(iso.js): box({..., z}) 띄운 상자, reshape(g, {h, z}) 높이 바꾸기, paint(g, tone) 다시 칠하기,
                 faceText(par, {at, face: 'left'|'right'|'top'|'topy', text, size, fit}) 면 위 글자(fit: 면 폭, 넘으면 글자를 줄임; 돌려받은 글자의 ._say(글)로 바꾸기), tag(...)._say(글),
                 sortDepth(par) 앞뒤 가림 다시 맞추기(자식의 _at 기준), pawn({x, y, z}) 높이 위 사람,
                 label(par, {at, text, cls, dx, dy}) 무대 글자(꼬리표 수에 안 듦, cls 'halo' 로 바탕 테두리), TONES.dark 짙은 톤,
                 panel(par, {x,y,z,w,h, plane:'xz'|'yz', tone}) 세운 판(브라우저 창·카드), unP(sx, sy, z) 화면 좌표 → 세계 좌표, ctx.tag(id, {..., parent: mover}) 따라 움직이는 꼬리표,
                 mover(par) 옮길 수 있는 묶음(m.to(dx,dy,dz); 노드로 켜고 끌 땐 node(id, m.outer)), api.burst(at, 'ok'|'warn') 초록·주황 고리
*/
(function () {
  const { P, el, Flows, Tween, grid } = ISO;
  const FMT = {
    int: (v) => Math.round(v).toLocaleString('en-US'),
    ms: (v) => Math.round(v).toLocaleString('en-US') + '<small>ms</small>',
    pct: (v) => Math.round(v) + '<small>%</small>',
  };
  const ICON = {
    replay: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    pause: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
    play: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7z"/></svg>',
    check: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>',
  };
  const line = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(ICON, { list: line('<path d="M4 6h16M4 12h16M4 18h10"/>'), back: line('<path d="M15 5l-7 7 7 7"/>'), fold: line('<path d="M12 6l-6 6 6 6M19 6l-6 6 6 6"/>') });
  const HERE = document.currentScript.src; // anim/iso/lesson.js 주소 (장 목록 파일을 부를 때 기준)
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // 제목·단계 이름: 꺾쇠를 그대로 써도, 미리 &lt; 로 써도 같은 글자로 보이게 한 번 풀고 다시 막는다
  const escT = (t) => esc(String(t).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));

  ISO.Lesson = function (C) {
    const M = C.meta;
    document.title = `${M.title} | ${M.topic} | 개발자 학습 노트`;
    document.body.classList.add('pf');
    // 주소 뒤에 ?embed 를 붙이면 첫 화면에 끼워 넣는 작은 모양이 된다: 무대와 짧은 설명만 남기고, 진도는 기록하지 않는다
    const EMBED = /[?&]embed\b/.test(location.search);
    if (EMBED) document.body.classList.add('iso-embed');
    const PAGE = (location.pathname.match(/([^/]+)\/iso\/([^/]+)\.html$/) || []); // [전체, 주제 폴더, 장 번호]
    // 브라우저에 옛 lesson.css 가 남아 있으면 새 배치와 어긋나므로 새로 받는다 (배치를 바꿀 때 두 숫자를 함께 올린다)
    if (getComputedStyle(document.documentElement).getPropertyValue('--iso-css').trim() !== '4') { const k = document.createElement('link'); k.rel = 'stylesheet'; k.href = new URL('lesson.css?v=4', HERE).href; document.head.appendChild(k); }
    const back = M.back || '../index.html';
    document.body.innerHTML = `<div class="iso-shell">${EMBED ? '' : `
<nav class="iso-mini" aria-label="레슨 이동">
  <a href="${back}" aria-label="${esc(M.topic)} 주제로 돌아가기" title="${esc(M.topic)} 주제로">${ICON.back}<span class="w">${esc(M.topic)}</span><small>뒤로</small></a>
  <button id="sideOpen" aria-label="장 목록 열기" title="장 목록" aria-controls="side" aria-expanded="false">${ICON.list}<small>목차</small></button>
</nav>
<div class="iso-scrim" id="scrim"></div>
<nav class="iso-side" id="side" aria-label="장 목록">
  <div class="sh"><a href="${back}" aria-label="${esc(M.topic)} 주제로 돌아가기">${ICON.back}<b>${esc(M.topic)}</b></a><button id="sideFold" aria-label="장 목록 접기" title="접기">${ICON.fold}</button></div>
  <div class="sl" id="sideList"></div>
</nav>`}
<main class="iso-main">
  <section class="iso-left">
    <div class="pf-card stagecard">
      <div class="head">
        <div><div class="kick">${M.kick || M.part}</div><h1>${escT(M.title)}</h1><p class="sub">${escT(M.sub || '')}</p></div>
        <div class="chips">${(M.chips || []).map((c, i) => `<span class="pf-chip ${i ? 'brand' : ''}">${c}</span>`).join('')}</div>
      </div>
      <div class="hud" id="hud" style="--hud-n:${(C.hud || []).length}">${(C.hud || []).map((h) => `<div class="hc" data-k="${h.k}"><div class="k">${h.label}</div><div class="v"></div></div>`).join('')}</div>
      <div class="stage" id="stage">
        <svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escT(M.title)} 장면"></svg>
        <div class="board off pos-${C.boardPos || 'bl'}" id="board"></div>
        <div class="tools">
          <button class="tbtn" id="replay" title="이 단계 다시 보기 (R)" aria-label="이 단계 다시 보기">${ICON.replay}</button>
          <button class="tbtn" id="pause" title="흐름 멈추기 (Space)" aria-label="흐름 멈추기">${ICON.pause}</button>
        </div>
      </div>
      <div class="legend">${(C.legend || []).map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>
    </div>
  </section>
  <aside>
    <div class="pf-card narr" id="narr" aria-live="polite"></div>
  </aside>
</main></div>`;

    /* 무대 */
    const svg = document.getElementById('svg');
    const defs = el('defs', {}, svg);
    const Lgrid = el('g', {}, svg);
    const L = { floor: el('g', {}, svg), link: el('g', {}, svg), spot: el('g', {}, svg), pk: el('g', {}, svg), node: el('g', {}, svg), fx: el('g', {}, svg), tag: el('g', {}, svg) };
    svg.setAttribute('viewBox', C.viewBox.join(' '));
    svg.style.aspectRatio = C.viewBox[2] + ' / ' + C.viewBox[3]; // step.view 로 확대해도 무대 높이가 흔들리지 않게 (비율이 다르면 가운데 맞춤)
    { const [x, y, w, h] = C.viewBox; grid(Lgrid, defs, [x - w / 2, y - h / 2, w * 2, h * 2]); } // 카메라가 틀 밖을 봐도 바닥 격자가 이어지게
    const N = {}, T = {}, S = {}, FLOW = {};
    const ctx = {
      svg, L, N, T, S, FLOW, ISO, P, el,
      tag: (id, o) => (T[id] = ISO.tag(o.parent || L.tag, o)), // o.parent: mover 를 주면 함께 움직인다
      spot: (id, at, r, o = {}) => (S[id] = ISO.spot(o.front ? L.fx : L.spot, at, r)), // o.front: 노드 위 층에 그린다(상자 윗면에 올린 것을 가리킬 때)
      node: (id, g) => { N[id] = g; return g; },
    };
    const scene = C.build(ctx) || {};
    const Fb = Flows(L.pk), Ff = Flows(L.fx); // 바닥 패킷(노드 아래)과 앞 패킷(front: true, 노드 위)
    const pick = (o) => (o && o.front ? Ff : Fb);
    const F = {
      set: (id, o) => { if (o) { pick(o).set(id, o); (o.front ? Fb : Ff).set(id, null); } else { Fb.set(id, null); Ff.set(id, null); } },
      clearAll: () => { Fb.clearAll(); Ff.clearAll(); },
      purge: () => { Fb.purge(); Ff.purge(); },
      purgeShots: () => { Fb.purgeShots(); Ff.purgeShots(); },
      shoot: (o) => pick(o).shoot(o),
      tick: (dt) => { Fb.tick(dt); Ff.tick(dt); },
    };
    const V = Tween({ ...C.init });

    /* 계기판 */
    const hudEl = Object.fromEntries([...document.querySelectorAll('.hc')].map((e) => [e.dataset.k, e]));
    const hudDef = Object.fromEntries((C.hud || []).map((h) => [h.k, h]));
    function draw(dt) {
      const v = V.cur;
      for (const k in hudEl) {
        const h = hudDef[k];
        const off = hudOff.includes(k) || v[k] == null || Number.isNaN(v[k]);
        const t = off ? '-' : typeof v[k] === 'string' && typeof h.fmt !== 'function' ? esc(v[k]) : String((typeof h.fmt === 'function' ? h.fmt : FMT[h.fmt || 'int'])(v[k], v)); // 글자 값은 그대로
        const vEl = hudEl[k].querySelector('.v');
        if (vEl.innerHTML !== t) { vEl.innerHTML = t; vEl.classList.toggle('txt', /[가-힣]/.test(t.replace(/<[^>]+>/g, ''))); vEl.style.fontSize = ''; if (vEl.scrollWidth > vEl.clientWidth + 1) vEl.style.fontSize = Math.max(12, parseFloat(getComputedStyle(vEl).fontSize) * vEl.clientWidth / vEl.scrollWidth).toFixed(1) + 'px'; } // 긴 값은 칸에 맞게 글자를 줄인다(최소 12px)
        const tn = !off && h.tone ? h.tone(v[k], v) : ''; // 끈 칸은 색도 끈다
        hudEl[k].classList.toggle('bad', tn === 'bad'); hudEl[k].classList.toggle('good', tn === 'good');
      }
      if (scene.draw) scene.draw(v, dt || 0, C.steps[cur]); // dt: 지난 프레임부터 흐른 초, 셋째 인자: 지금 단계 객체(범주형 상태용)
    }

    /* 설명 카드 */
    const board = document.getElementById('board');
    function renderBoard(b) {
      board.classList.add('off');
      if (!b) return;
      setTimeout(() => {
        let inner = `<div class="bh">${b.h}</div>`;
        if (b.cmp) {
          inner += '<div class="cmp">' + b.cmp.map(([m, a, z, u]) => {
            const mx = Math.max(a, z), f = (n) => (u === '$' ? '$' + n.toLocaleString('en-US') : n.toLocaleString('en-US') + (u || ''));
            const row = (cls, n) => `<div class="row"><div class="bar ${cls}" style="width:${Math.max(2, (n / mx) * 68)}%"></div><span>${f(n)}</span></div>`;
            return `<div class="m">${m}</div><div class="bars">${row('b', a)}${row('a', z)}</div>`;
          }).join('') + '</div>';
        } else if (b.rows) { // 표: rows = [[칸, 칸, ...], ...], 첫 줄을 머리로 쓰려면 head: true
          inner += '<table class="btab">' + b.rows.map((r, i) => `<tr>${r.map((c) => (b.head && i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('') + '</table>';
        } else inner += `<div class="bl">${b.l}</div>`;
        board.innerHTML = inner;
        board.classList.remove('off');
      }, 220);
    }

    /* 설명 패널 */
    const narr = document.getElementById('narr');
    // 설명 글: 문장마다 줄을 나누고, 긴 문장은 쉼표 자리에서 먼저 줄이 바뀌게 마디로 묶는다. 태그가 갈라지는 자리는 나누지 않고, 괄호·따옴표 뒤의 조사는 떨어지지 않게 붙인다(U+2060)
    const whole = (a) => a.reduce((o, x) => { const p = o[o.length - 1]; if (p != null && ((p.match(/<\w/g) || []).length !== (p.match(/<\//g) || []).length || (p.match(/\(/g) || []).length > (p.match(/\)/g) || []).length)) o[o.length - 1] = p + ' ' + x; else o.push(x); return o; }, []);
    const len = (t) => t.replace(/<[^>]+>/g, '').length;
    const clauses = (t) => { const a = whole(t.split(/(?<=,(?:<\/b>|<\/code>)?) +/)); return len(t) < 24 || a.length < 2 || a.length > 3 || a.some((x) => len(x) < 6) ? t : a.map((x) => `<span class="cl">${x}</span>`).join(' '); };
    const lines = (p) => whole(p.replace(/([)\]"'”’%_])((?:<\/\w+>)*)(?=[가-힣])/g, '$1$2\u2060').split(/(?<=[가-힣][)\]"'”’]*(?:<\/b>|<\/code>)?[)\]"'”’]*[.?!](?:<\/b>|<\/code>)?) +/)).map((t) => `<span class="ln">${clauses(t)}</span>`).join(' ');
    // 코드로 읽히는 토막(함수 호출, 대입·비교식, 밑줄 이름)을 고정폭 글자로 구분한다. 글자 마디만 건드리므로 태그가 깨지지 않는다
    const ATOM = String.raw`(?:[A-Za-z_$][\w$.]*(?:\((?:[^()가-힣\u2060]|\([^()가-힣]*\))*\)|\[[^\[\]가-힣]*\])+|"[^"가-힣]*"|\[[^\[\]가-힣]*\]|\{[^{}가-힣]*\}|[A-Za-z_$][\w$]*(?:\.[A-Za-z_][\w]*)*|\d+(?:\.\d+)?)`;
    const CODE = new RegExp(`(?<![\\w가-힣.@/-])${ATOM}(?: (?:=|==|===|!=|!==|\\+=|-=|\\*\\*|=>|[-+*/%]) ${ATOM})*`, 'g');
    const isCode = (t) => !/^\d|^[A-Z]\w*\((?:\d{4}|[A-Z][\w .+/-]*)\)$|^\w*\d\([A-Z]/.test(t) && ( / (?:=|={2,3}|!==?|\+=|-=|\*\*|=>) /.test(t) || /^[A-Za-z_$][\w$.]*[([]/.test(t) || /^_*[a-z]+_\w+$/.test(t)); // API(HTTPRoute), GPT(2018) 같은 괄호 풀이는 코드가 아니다
    function markCode(root) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) if (!w.currentNode.parentNode.closest('code')) nodes.push(w.currentNode);
      for (const n of nodes) {
        const t = n.nodeValue, f = document.createDocumentFragment(); let at = 0;
        for (const m of t.matchAll(CODE)) { if (!isCode(m[0])) continue; f.append(t.slice(at, m.index), Object.assign(document.createElement('code'), { textContent: m[0] })); at = m.index + m[0].length; }
        if (at) { f.append(t.slice(at)); n.replaceWith(f); }
      }
    }
    // 굵은 낱말이 지금 그림의 꼬리표와 같은 말이면 이어 준다: 가리키거나 누르면 그림의 그 꼬리표가 반짝인다
    const flat = (t) => t.replace(/[\s\u2060"'`]/g, '').toLowerCase();
    function linkTags(root, s) {
      const on = (s.tags || []).filter((id) => T[id]).map((id) => [id, flat([...T[id].querySelectorAll('tspan')].map((x) => x.textContent).join(''))]);
      for (const b of root.querySelectorAll('b')) {
        const x = flat(b.textContent); if (x.length < 2) continue;
        const hit = on.find(([, t]) => t === x) || on.find(([, t]) => t.includes(x) || (t.length > 2 && x.includes(t))); if (!hit) continue;
        const g = T[hit[0]], see = (v) => g.classList.toggle('see', v);
        b.classList.add('lk'); b.title = '그림에서 보기'; b.onmouseenter = () => see(true); b.onmouseleave = () => see(false);
        b.onclick = () => { see(true); setTimeout(() => see(false), 1600); if (innerWidth <= 1100) document.getElementById('stage').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
      }
    }
    const CI = { 핵심: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.700 19.400l1.200-6L3.400 9.300l6-.7z"/>', 주의: '<path d="M12 4 2.500 20h19z"/><path d="M12 10v4.500M12 17.300v.1"/>', 정리: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1"/>' };
    const callIcon = (k) => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[k] || '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>'}</svg>`;
    const nextName = () => { const id = M.next ? M.next.replace(/^.*\/|\.html.*$/g, '') : '', c = !/\.\.\//.test(M.next || '') && ((window.CHAPTERS || {})[PAGE[1]] || []).find((x) => x[0] === id); return c ? c[1].split(': ')[0] : ''; };
    function renderNarr(i) {
      const s = C.steps[i];
      const next = C.steps[i + 1];
      narr.innerHTML = `
        <div class="nr-top"><span class="nr-tag ${s.g}">${s.g}</span><span class="nr-count">${i + 1} / ${C.steps.length}</span></div>
        <div class="nr-scroll"><h2>${escT(s.title)}</h2>
        <div class="nr-body">${s.body.map((p) => `<p>${EMBED ? p : lines(p)}</p>`).join('')}</div>
        ${s.ex && !EMBED ? `<div class="nr-ex"><b>예시</b>${lines(s.ex)}</div>` : ''}
        ${s.call ? `<div class="nr-call ${s.call[0]}"><b>${callIcon(s.call[0])}${s.call[0]}</b>${EMBED ? s.call[1] : lines(s.call[1])}</div>` : ''}</div>
        <div class="nr-nav">
          <button class="pf-btn" id="prev" ${i === 0 ? 'disabled' : ''}>← 이전</button>
          <button class="pf-btn primary" id="next">${next ? `<span>다음: ${escT(next.nm)}</span><span>→</span>` : `<span class="nx">${M.next ? '다음 장' + (EMBED || !nextName() ? '' : ': ' + escT(nextName())) : '처음으로'}</span><span>→</span>`}</button>
        </div>
        <div class="nr-keys"><kbd>←</kbd> <kbd>→</kbd> 단계, <kbd>R</kbd> 다시 보기, <kbd>Space</kbd> 흐름 멈춤</div>`;
      if (!EMBED) {
        const sc = narr.querySelector('.nr-scroll');
        markCode(sc); linkTags(sc.querySelector('.nr-body'), s);
        const sum = next ? [] : C.steps.map((x, k) => [x, k]).filter(([x, k]) => x.call && k !== i);
        if (sum.length) sc.append(sumBox(sum)); else if (learn.children.length) sc.appendChild(learnBox);
      }
      narr.querySelector('#prev').onclick = () => go(cur - 1);
      narr.querySelector('#next').onclick = () => (next ? go(cur + 1) : M.next ? (EMBED ? window.top : window).location.assign(new URL(M.next, location.href).href.replace(/[?#].*$/, '')) : go(0));
    }

    // 단계 줄: 사이드바의 지금 장 아래에 붙는다
    const rail = Object.assign(document.createElement('ol'), { id: 'rail' });
    rail.innerHTML = C.steps.map((s, i) => `<li><button aria-label="${i + 1}단계 ${escT(s.nm)}"><i>${i + 1}</i><span class="nm">${escT(s.nm)}</span></button></li>`).join('');
    [...rail.querySelectorAll('button')].forEach((b, i) => (b.onclick = () => go(i)));
    const learnBox = Object.assign(document.createElement('div'), { className: 'learn', innerHTML: '<h3>이 장의 흐름</h3><ul id="learn"></ul>' });
    const learn = learnBox.querySelector('ul');
    // 배울 내용마다 맡은 단계 구간 [처음, 끝]: 앞 항목이 끝난 다음 단계부터 이 항목이 체크되는 단계까지
    const span = []; (C.learn || []).reduce((p, [, e], k) => { const z = Math.min(e, C.steps.length - 1); span[k] = [Math.min(p, z), z]; return Math.max(p, z + 1); }, 0);
    learn.innerHTML = (C.learn || []).map(([t], k) => { const [a, z] = span[k]; return `<li><button title="${a + 1}${z > a ? '~' + (z + 1) : ''}단계로 가기"><span class="c">${ICON.check}</span><span class="t">${t}</span><span class="sg">${Array.from({ length: z - a + 1 }, (_, j) => `<i data-s="${a + j}"></i>`).join('')}</span></button></li>`; }).join('');
    [...learn.querySelectorAll('button')].forEach((b, k) => (b.onclick = () => go(span[k][0])));
    // 마지막 단계: 이 장에서 나온 핵심·주의를 모아 보여 준다
    function sumBox(list) {
      const d = Object.assign(document.createElement('div'), { className: 'learn sum', innerHTML: '<h3>이 장에서 나온 핵심</h3><ul>' + list.map(([x, k]) => `<li><button class="${x.call[0]}" title="${k + 1}단계로 가기">${callIcon(x.call[0])}<span class="t">${x.call[1]}</span><small>${k + 1}</small></button></li>`).join('') + '</ul>' });
      [...d.querySelectorAll('button')].forEach((b, j) => (b.onclick = () => go(list[j][1]))); markCode(d); return d;
    }

    /* 사이드바: 주제의 장 목록(anim/catalog.js) + 지금 장의 단계. 넓은 화면(1680px~)은 펴 두고, 그보다 좁으면 단추로 연다 */
    const side = document.getElementById('side'), list = document.getElementById('sideList');
    function keepInView() { const li = rail.querySelector('li.on'); if (!list || !li || !list.contains(li)) return; const a = li.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top + 40 || a.bottom > b.bottom - 20) list.scrollTop += a.top - b.top - b.height / 2; }
    function buildSide() {
      const chs = (window.CHAPTERS || {})[PAGE[1]], parts = (window.PARTS || {})[PAGE[1]];
      let read = {}; try { read = JSON.parse(localStorage.getItem('trn-read-' + (M.topicId || PAGE[1])) || '{}'); } catch (e) { /* 저장 불가 */ }
      if (!chs || !chs.some((c) => c[0] === PAGE[2])) { list.innerHTML = `<ul><li class="cur"><a href="#" aria-current="page"><i></i><span>${escT(M.title)}</span></a></li></ul>`; list.querySelector('li').appendChild(rail); return; }
      let k = 0;
      list.innerHTML = (parts || [['', chs.length]]).map(([label, n]) => {
        const cs = chs.slice(k, k += n), here = cs.some((c) => c[0] === PAGE[2]);
        return `<details ${here ? 'open' : ''}><summary><span>${escT(label || M.topic)}</span><small>${cs.filter((c) => read[c[0]]).length}/${cs.length}</small></summary><ul>${cs.map((c, j) => {
          const me = c[0] === PAGE[2];
          return `<li class="${me ? 'cur' : ''} ${read[c[0]] ? 'done' : ''}"><a href="../${esc(c[2] || `iso/${c[0]}.html`)}" ${me ? 'aria-current="page"' : ''}><i>${read[c[0]] && !me ? '✓' : j + 1}</i><span>${escT(c[1])}</span></a></li>`;
        }).join('')}</ul></details>`;
      }).join('');
      list.querySelector('li.cur').appendChild(rail);
      list.querySelector('li.cur > a').onclick = (e) => e.preventDefault();
      keepInView();
    }
    if (!EMBED) {
      const wide = matchMedia('(min-width: 1680px)'), B = document.body, btn = document.getElementById('sideOpen');
      const pinned = () => { try { return localStorage.getItem('trn-side') !== '0'; } catch (e) { return true; } };
      const pop = (on) => { B.classList.toggle('side-pop', on); btn.setAttribute('aria-expanded', on); if (on) keepInView(); };
      const pin = (on) => { try { localStorage.setItem('trn-side', on ? '1' : '0'); } catch (e) { /* 저장 불가 */ } B.classList.toggle('side-on', on); if (on) keepInView(); };
      const lay = () => { pop(false); B.classList.toggle('side-on', wide.matches && pinned()); };
      wide.addEventListener('change', lay); lay();
      btn.onclick = () => (wide.matches ? pin(true) : pop(true));
      document.getElementById('sideFold').onclick = () => (wide.matches ? pin(false) : pop(false));
      document.getElementById('scrim').onclick = () => pop(false);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pop(false); });
      rail.addEventListener('click', () => { if (innerWidth <= 1100) pop(false); });
      buildSide(); // 목록 파일이 오기 전에는 지금 장만
      const k = document.createElement('script'); k.src = new URL('../catalog.js', HERE).href; k.onload = () => { buildSide(); const nx = narr.querySelector('#next .nx'); if (nx && M.next && nextName()) nx.textContent = '다음 장: ' + nextName(); }; document.head.appendChild(k);
    }

    // 설명이 길어 칸을 넘치면 '이 장의 흐름'은 지금 항목만 남기고, 그래도 넘치면 아래를 흐려 더 있음을 알린다
    function fitNarr() {
      const sc = narr.querySelector('.nr-scroll'); if (EMBED || !sc) return;
      const over = () => innerWidth > 1100 && sc.scrollHeight > sc.clientHeight + 1;
      learnBox.classList.remove('tight'); sc.classList.remove('more');
      if (over()) learnBox.classList.add('tight');
      if (over()) sc.classList.add('more');
    }
    addEventListener('resize', fitNarr);

    /* 단계 적용 */
    let cur = 0, token = 0, paused = false, hudOff = [];
    const now = () => performance.now();
    // step.view 가 { fit: ['노드id', ...], pad: 30 } 이면 그 노드·꼬리표들을 감싸는 틀을 기본 viewBox 비율로 잡는다
    function viewOf(v) {
      if (!v) return C.viewBox;
      if (Array.isArray(v)) return v;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const id of v.fit || []) {
        const g = N[id] || T[id] || S[id];
        if (!g) continue;
        try { const b = g.getBBox(); if (!b.width && !b.height) continue; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); } catch (e) { /* 그려지기 전 */ }
      }
      if (!isFinite(x0)) return C.viewBox;
      const pad = v.pad == null ? 30 : v.pad, r = C.viewBox[2] / C.viewBox[3];
      let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
      if (w / h > r) h = w / r; else w = h * r;
      return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
    }
    // 끼워 넣은 작은 화면: 지금 켜진 물건·꼬리표만 재서 무대 칸을 꽉 채우는 틀을 잡는다 (묶음 안에 숨은 것은 빼고)
    function viewSeen() {
      const m = svg.getScreenCTM().inverse(), at = svg.getBoundingClientRect();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const f of svg.querySelectorAll('.face, .pill, .hand .tag-t')) {
        if (f.closest('.off')) continue;
        const q = f.getBoundingClientRect(); if (q.width < 1 && q.height < 1) continue;
        const a = new DOMPoint(q.left, q.top).matrixTransform(m), b = new DOMPoint(q.right, q.bottom).matrixTransform(m);
        x0 = Math.min(x0, a.x); y0 = Math.min(y0, a.y); x1 = Math.max(x1, b.x); y1 = Math.max(y1, b.y);
      }
      if (!isFinite(x0) || !at.height) return C.viewBox;
      const r = at.width / at.height; let w = (x1 - x0) * 1.08, h = (y1 - y0) * 1.2;
      if (w / h > r) h = w / r; else w = h * r;
      return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
    }
    // 끼워 넣은 작은 화면: 서로 겹치는 꼬리표는 중요한 쪽(빨강·초록 → 나머지 → 흐린 것)만 남긴다
    function declutter() {
      const rank = (g) => (g.matches('.bad, .brand') ? 0 : g.matches('.mute') ? 2 : 1), kept = [];
      const tags = [...svg.querySelectorAll('.tag')]; tags.forEach((g) => g.classList.remove('crowd'));
      for (const g of tags.filter((g) => !g.closest('.off')).sort((a, b) => rank(a) - rank(b))) {
        const q = (g.querySelector('.pill') || g.querySelector('.tag-t')).getBoundingClientRect();
        if (kept.some((k) => Math.min(k.right, q.right) - Math.max(k.left, q.left) > 3 && Math.min(k.bottom, q.bottom) - Math.max(k.top, q.top) > 3)) g.classList.add('crowd');
        else kept.push(q);
      }
    }
    // 카메라: viewBox 를 부드럽게 옮긴다 (확대·이동)
    let cam = C.viewBox.slice(), camAnim = 0;
    function camTo(vb, ms) {
      const from = cam.slice(), t0 = performance.now(), id = ++camAnim, e = (k) => 1 - Math.pow(1 - k, 3);
      const f = (now) => {
        if (id !== camAnim) return;
        const k = ms ? Math.min(1, (now - t0) / ms) : 1, q = e(k);
        cam = from.map((v, i) => v + (vb[i] - v) * q);
        svg.setAttribute('viewBox', cam.map((v) => v.toFixed(1)).join(' '));
        // 확대해도 꼬리표 글자는 화면에서 같은 크기로 (글자 크기를 확대 비율만큼 줄이고 알약을 다시 맞춘다)
        // 0.6 ~ 1 사이로만 줄인다: 확대 단계의 꼬리표가 과하게 커지지 않게 하되, 넓은 지도를 기본 틀로 둔 장에서 너무 작아지지 않게
        // 끼워 넣은 화면은 폭이 제각각이라, 꼬리표 글자가 화면에서 늘 12px(좁으면 11px)이 되게 한다
        svg.style.setProperty('--zs', (EMBED ? (innerWidth > 520 ? 12 : 11) / 14.5 * cam[2] / (svg.clientWidth || cam[2]) : Math.max(0.6, Math.min(1, cam[2] / C.viewBox[2]))).toFixed(4));
        for (const id in T) T[id]._fit(); // 꺼진 꼬리표도 맞춰 둔다(나중에 켜질 때 알약이 어긋나지 않게)
        if (k < 1) requestAnimationFrame(f);
      };
      if (ms) requestAnimationFrame(f); else f(t0);
    }
    /* 이 단계의 핵심 물체: 고리(spot)와 이름이 같은 물체, 없으면 고리 안에 놓인 물체를 노란 빛으로 두른다. 들어올 때 세 번 반짝이고 그 뒤로는 은은하게 남는다 */
    const stars = el('g', { class: 'stars' }, L.fx);
    // 물체에서 지금 화면에 나와 있는 면들. 장면 도중에 나타나는 물체는 나온 다음에 반짝인다
    const faces = (id) => { const f = [...N[id].querySelectorAll('.face')]; return (f.length ? f : [...N[id].querySelectorAll('path, polygon, rect, ellipse, circle')]).filter((x) => (!x.checkVisibility || x.checkVisibility({ opacityProperty: true, visibilityProperty: true })) && x.getBoundingClientRect().width > 2); };
    let keyWait = 0;
    function keyOf(s, instant) {
      clearTimeout(keyWait);
      for (const id in N) N[id].classList.remove('key');
      stars.replaceChildren(); svg.classList.toggle('still', !!instant);
      const g = s.spot && S[s.spot]; if (!g && !N[s.spot] && !s.key) return;
      const e = g && g.querySelector('ellipse'), [cx, cy, rx, ry] = ['cx', 'cy', 'rx', 'ry'].map((k) => (e ? +e.getAttribute(k) : 0));
      const on = (s.show || []).filter((id) => N[id] && !(s.dim || []).includes(id));
      const bb = (id) => { const b = N[id].getBBox(), m = N[id].transform.baseVal.consolidate(); return { x: b.x + (m ? m.matrix.e : 0), y: b.y + (m ? m.matrix.f : 0), w: b.width, h: b.height }; };
      let ids = s.key ? on.filter((id) => s.key.includes(id)) : on.includes(s.spot) && (!e || N[s.spot].querySelector('.face')) ? [s.spot] : !e ? [] : on.filter((id) => {
        if (!N[id].querySelector('.face')) return false; // 선이나 글자는 뺀다
        const b = bb(id); if (!b.w || b.w > rx * 2.6 || b.h < 6) return false; // 고리보다 훨씬 넓은 것은 바닥이나 선이다
        const dx = (b.x + b.w / 2 - cx) / rx, dy = (b.y + b.h - Math.min(b.h, b.w * 0.58) / 2 - cy) / ry; // 물체가 바닥에 닿는 자리의 가운데
        return dx * dx + dy * dy < 0.8;
      });
      if (ids.length > 12) ids = []; // 너무 많으면 핵심이 묻히니 고리만 반짝인다
      if (g) g.classList.toggle('lit', !ids.length); // 물체를 못 찾으면 고리 자체를 반짝인다
      if (!ids.length) return;
      let wait = ids;
      const light = () => {
        const on1 = instant ? wait : wait.filter((id) => faces(id).length);
        on1.forEach((id) => N[id].classList.add('key'));
        if (!instant && on1.length && wait === ids) twinkle(s, on1.flatMap(faces)); // 별은 처음 나온 물체에 한 번만
        if (on1.length) wait = wait.filter((id) => !on1.includes(id));
        if (wait.length) keyWait = setTimeout(light, 250);
      };
      if (instant) light(); else keyWait = setTimeout(light, 400); // 장면이 시작되며 숨는 물체가 있어 조금 기다린다
    }
    // 별 셋을 물체의 맨 오른쪽, 맨 위, 맨 왼쪽 꼭짓점에 붙인다
    function twinkle(s, F0) {
      const inv = svg.getScreenCTM().inverse(), P = [];
      F0.slice(0, 80).forEach((f) => {
        const m = inv.multiply(f.getScreenCTM()), len = f.getTotalLength();
        for (let i = 0; i < 16; i++) { const p = f.getPointAtLength(len * i / 16).matrixTransform(m); P.push([p.x, p.y]); }
      });
      if (!P.length) return;
      const end = (k) => P.reduce((a, b) => (k(b) > k(a) ? b : a));
      const vb = viewOf(s.view), inside = (v, a, len) => Math.max(a + 24, Math.min(a + len - 24, v)); // 별이 화면 밖으로 나가지 않게
      [[end((p) => p[0]), 3, 15, 0], [end((p) => -p[1]), 0, 10, 0.25], [end((p) => -p[0]), -3, 8, 0.45]].forEach(([[x, y], dx, r, d]) => {
        const q = r * 0.2, w = el('g', { transform: `translate(${inside(x + dx, vb[0], vb[2]).toFixed(1)} ${inside(y - 4, vb[1], vb[3]).toFixed(1)})` }, stars);
        el('path', { d: `M0 ${-r}L${q} ${-q}L${r} 0L${q} ${q}L0 ${r}L${-q} ${q}L${-r} 0L${-q} ${-q}Z`, style: `animation-delay:${0.5 + d}s` }, w);
      });
    }
    function setScene(s, instant) {
      svg.classList.toggle('instant', !!instant);
      hudOff = s.hudOff || [];
      // step.say: { 꼬리표 id: 이 단계에서 보일 글 } — 다른 단계로 가면 원래 글로 돌아간다
      for (const id in T) {
        const t = T[id], want = s.say && id in s.say ? String(s.say[id]) : null;
        if (want !== null) { if (t._orig == null) t._orig = t.textContent ? [...t.querySelectorAll('tspan')].map((x) => x.textContent).join('\n') : ''; t._say(want); }
        else if (t._orig != null) { t._say(t._orig); t._orig = null; }
        if (t._origTone != null) { /* step.say 는 글만 바꾸므로 색은 늘 되돌린다 */ t.classList.remove('bad', 'brand', 'mute', ...(t._addTone || [])); t._addTone = null; if (t._origTone) t.classList.add(...t._origTone.split(' ')); t._origTone = null; }
      }
      for (const id in N) N[id].classList.toggle('off', !(s.show || []).includes(id));
      for (const id in N) N[id].classList.toggle('dim', (s.dim || []).includes(id)); // step.dim: 흐리게 둘 노드
      let d = 0;
      for (const id in T) {
        const on = (s.tags || []).includes(id);
        if (on && T[id].classList.contains('off')) { T[id].style.transitionDelay = instant ? '0ms' : (350 + d * 140) + 'ms'; d++; }
        T[id].classList.toggle('off', !on);
      }
      for (const id in S) S[id].classList.toggle('off', s.spot !== id);
      keyOf(s, instant);
      camTo(EMBED ? viewSeen() : viewOf(s.view), instant ? 0 : 900); // 끼워 넣은 작은 화면에서는 보이는 물건에 맞춰 당긴다
      // step.view: 이 단계의 화면 틀(카메라). 없으면 기본 viewBox
      F.clearAll();
      (s.flows || []).forEach((f) => { if (!FLOW[f]) console.error('없는 흐름', f); else F.set(f, FLOW[f]); });
      if (instant) V.jump(s.v || {}); else V.go(s.v || {}, 1300, now());
      if (instant) requestAnimationFrame(() => svg.classList.remove('instant'));
    }
    // C.resetRun: true 면 run 안의 api.paint·api.dashed 로 바꾼 색·점선을 단계를 넘길 때 처음 모양으로 되돌린다
    const touched = new Map();
    let recording = false; // enter() 가 끝난 뒤(= run 과 타이머)에 ISO.paint·ISO.dashed 로 칠한 것도 기록한다
    if (C.resetRun) {
      ISO.onTouch((g) => { if (recording) keep(g); });
    }
    function keep(g) {
      if (!C.resetRun || !g) return;
      const shapes = g._faces ? [g] : [...g.querySelectorAll('g')].filter((x) => x._faces);
      for (const sh of shapes) for (const f of Object.values(sh._faces)) if (f && !touched.has(f)) touched.set(f, [f.getAttribute('fill'), f.classList.contains('dash')]);
    }
    function go(i, opts = {}) {
      if (i < 0 || i >= C.steps.length) return;
      const changed = i !== cur || opts.force;
      recording = false;
      for (const [f, [fill, dash]] of touched) { if (fill == null) f.removeAttribute('fill'); else f.setAttribute('fill', fill); f.classList.toggle('dash', dash); }
      touched.clear();
      if (i !== cur) F.purgeShots(); // 앞 단계 run 이 쏜 패킷이 새 단계 화면에 남지 않게
      cur = i; token++;
      const s = C.steps[i];
      setScene(s, !!opts.instant);
      if (scene.enter) scene.enter(s, i, !!opts.instant); // 단계에 들어올 때 한 번 (범주형 상태 바꾸기)
      recording = true;
      if (changed && !opts.instant) for (const k in hudEl) {
        if (s.v && k in s.v && Math.round(V.cur[k]) !== Math.round(s.v[k])) { hudEl[k].classList.remove('flash'); void hudEl[k].offsetWidth; hudEl[k].classList.add('flash'); }
      }
      board.className = board.className.replace(/\bpos-\w+/, 'pos-' + (s.boardPos || C.boardPos || 'bl')); // step.boardPos: 이 단계만 카드 자리를 바꾼다
      renderBoard(s.board);
      renderNarr(i);
      [...rail.children].forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); if (k === i) li.firstChild.setAttribute('aria-current', 'step'); else li.firstChild.removeAttribute('aria-current'); });
      keepInView();
      [...learn.children].forEach((li, k) => { li.classList.toggle('ok', i >= C.learn[k][1]); li.classList.toggle('now', k === span.findIndex(([a, z]) => i >= a && i <= z)); li.querySelectorAll('.sg i').forEach((x) => x.classList.toggle('on', +x.dataset.s <= i)); });
      fitNarr();
      history.replaceState(null, '', '#s=' + i);
      if (EMBED) { const my = token; setTimeout(() => { if (my !== token) return; camTo(viewSeen(), 500); setTimeout(() => { if (my === token) declutter(); }, 560); }, opts.instant ? 350 : 950); if (s.run) s.run(api(my)); return; } // 물건이 다 내려앉은 뒤 틀을 한 번 더 맞춘다
      if (PAGE[1]) remember(i);
      if (i === C.steps.length - 1 && M.topicId) {
        try { const k = 'trn-read-' + M.topicId, r = JSON.parse(localStorage.getItem(k) || '{}'); r[M.id] = true; localStorage.setItem(k, JSON.stringify(r)); } catch (e) { /* 저장 불가 */ }
      }
      if (s.run) { const my = token; s.run(api(my)); }
    }
    // 첫 화면의 '이어서 보기': 최근에 연 주제 6개까지, 주제마다 마지막으로 본 장과 단계 (localStorage trn-recent)
    function remember(i) {
      try {
        const old = JSON.parse(localStorage.getItem('trn-recent') || '[]').filter((x) => x.topic !== PAGE[1]);
        const me = { topic: PAGE[1], id: PAGE[2], title: M.title, step: i, steps: C.steps.length, next: M.next ? M.next.replace(/^.*\/|\.html.*$/g, '') : '', at: Date.now() };
        localStorage.setItem('trn-recent', JSON.stringify([me, ...old].slice(0, 6)));
      } catch (e) { /* 저장 불가 */ }
    }
    function api(my) {
      return {
        alive: () => my === token,
        step: C.steps[cur], index: cur, // 지금 단계 객체와 번호
        scene, // build() 가 돌려준 객체 (장면 손잡이)
        paint: (id, tone) => { if (my === token) { keep(N[id]); ISO.paint(N[id], tone); } }, // 노드 다시 칠하기
        dashed: (id, on, tone) => { if (my === token) { keep(N[id]); ISO.dashed(N[id], on, tone); } }, // 노드 점선↔실선
        wait: (ms) => new Promise((r) => setTimeout(r, ms)),
        shoot: (o) => (my === token ? F.shoot(o) : Promise.resolve()),
        show: (id) => { if (my !== token) return; if (!T[id] && N[id]) { N[id].classList.remove('off'); return; } T[id].style.transitionDelay = '0ms'; T[id].classList.remove('off'); T[id]._fit(); }, // 꼬리표 id (노드 id 면 node(id,true) 처럼)
        hide: (id) => { if (my === token) (T[id] || N[id]).classList.add('off'); },
        burst: (at, cls) => { const [x, y] = P(...at); const c = el('circle', { class: 'burst ' + (cls || ''), cx: x, cy: y, r: 16 }, L.fx); setTimeout(() => c.remove(), 800); },
        set: (vals, ms = 900) => { if (my === token) V.go(vals, ms, now()); },
        node: (id, on) => { if (my === token) N[id].classList.toggle('off', !on); },
        flow: (id, on = true) => { if (my === token) { if (on && FLOW[id]) F.set(id, typeof on === 'object' ? { ...FLOW[id], ...on } : FLOW[id]); else F.set(id, null); } },
        say: (id, text, tone) => { if (my === token) { const g = T[id]; if (tone) { if (g._origTone == null) g._origTone = ['bad', 'brand', 'mute'].filter((c) => g.classList.contains(c)).join(' '); g.classList.remove('bad', 'brand', 'mute'); g.classList.remove(...(g._addTone || [])); g._addTone = tone === 'plain' ? [] : tone.split(/\s+/).filter(Boolean); g.classList.add(...g._addTone); } if (g._orig == null) g._orig = [...g.querySelectorAll('tspan')].map((x) => x.textContent).join('\n'); g._say(text); } }, // 다음 단계에서 원래 글로 돌아간다
        // mover 를 지금 자리에서 to([dx,dy,dz])까지 ms 동안 미끄러지게 옮긴다 (끝나면 resolve)
        slide: (m, to, ms = 700) => Array.isArray(to[0]) // 점 여러 개면 길이에 비례해 차례로 옮긴다
          ? (async () => {
              const pts = [(m.pos || [0, 0, 0]).slice(), ...to], d = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0));
              const total = pts.slice(1).reduce((s, p, i) => s + d(pts[i], p), 0) || 1;
              for (let i = 1; i < pts.length; i++) { if (my !== token) return; await api(my).slide(m, pts[i], ms * d(pts[i - 1], pts[i]) / total); }
            })()
          : new Promise((res) => {
          const from = (m.pos || [0, 0, 0]).slice(), t0 = performance.now(), e = (k) => 1 - Math.pow(1 - k, 3);
          const f = (now) => {
            if (my !== token) return res();
            const k = ms > 0 ? Math.min(1, (now - t0) / ms) : 1, q = e(k); // 길이 0 구간(ms 0)이면 0/0 = NaN 이 되므로 바로 끝낸다
            m.to(...from.map((v, i) => v + ((to[i] || 0) - v) * q));
            if (k < 1) requestAnimationFrame(f); else res();
          };
          requestAnimationFrame(f);
        }),
      };
    }
    function replay() {
      token++;
      F.purge();
      const prev = cur > 0 ? C.steps[cur - 1] : { ...C.steps[0], tags: [], flows: [] };
      setScene(prev, true);
      setTimeout(() => go(cur, { force: true }), 80);
    }

    /* 루프와 조작 */
    let last = now();
    function loop(t) {
      const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)) || 0; last = t; // 첫 프레임 시각이 last 보다 앞서 음수가 나오는 일을 막는다
      V.tick(t);
      if (!paused) F.tick(dt);
      draw(paused ? 0 : dt);
      requestAnimationFrame(loop);
    }
    document.getElementById('replay').onclick = replay;
    const pauseBtn = document.getElementById('pause');
    function togglePause() {
      paused = !paused;
      pauseBtn.innerHTML = paused ? ICON.play : ICON.pause;
      pauseBtn.setAttribute('aria-label', paused ? '흐름 다시 보기' : '흐름 멈추기');
    }
    pauseBtn.onclick = togglePause;
    document.addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('summary, input, textarea, .iso-side, .iso-mini') && !/^Arrow/.test(e.key)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      else if (e.key === ' ') { e.preventDefault(); togglePause(); }
      else if (e.key === 'r' || e.key === 'R') replay();
    });

    const start = Math.max(0, Math.min(C.steps.length - 1, +(location.hash.match(/s=(\d+)/) || [])[1] || 0));
    const fit = () => { Object.values(T).forEach((t) => t._fit()); fitNarr(); };
    document.fonts.ready.then(fit);
    window.__iso = { go, steps: C.steps, V, N, T, get cur() { return cur; } };
    go(start, { instant: true, force: true });
    requestAnimationFrame(loop);
  };
})();
