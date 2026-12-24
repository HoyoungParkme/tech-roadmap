/**
 * 모듈: anim/topic.js — 주제 페이지(학습 경로). 각 주제의 index.html 이 TOPIC 설정과 함께 부른다.
 *   window.TOPIC = { id, name, desc, cat(0~4), catName, sections:[{part, label, items:[{id,title,file,anim}]}] }
 * 진도: localStorage 'trn-read-<id>' (장 완료 = lesson.jsx 가 완료 화면에서 기록, 예전 노트의 ☑ 와 같은 키)
 * 예전 주소 호환: index.html#I-1-1 로 오면 그 장으로 바로 간다.
 */
(function () {
  const T = window.TOPIC, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const flat = T.sections.flatMap((s) => s.items);
  const h = location.hash.slice(1); const hit = flat.find((x) => x.id === h);
  if (hit) { location.replace(hit.file); return; }
  let read = {}; try { read = JSON.parse(localStorage.getItem('trn-read-' + T.id) || '{}'); } catch (e) { /* 저장 불가 */ }
  const doneN = flat.filter((x) => read[x.id]).length;
  const pct = Math.round(doneN / flat.length * 100);
  document.title = T.name + ' | 개발자 학습 노트';
  $('links').innerHTML = `<a class="on" href="../index.html">${ICON.grid}주제</a><a href="../mindmap/index.html">${ICON.map}지도로 보기</a>`;
  // 이어 볼 곳: 이 주제에서 마지막으로 보던 장과 단계(trn-recent), 없으면 아직 끝내지 않은 첫 장
  let rec = null; try { rec = (JSON.parse(localStorage.getItem('trn-recent') || '[]')).find((r) => r.topic === T.id); } catch (e) { /* 저장 불가 */ }
  const mid = rec && rec.step < rec.steps - 1 && flat.find((x) => x.id === rec.id);
  const cur = mid || flat.find((x) => !read[x.id]) || flat[0], go = cur.file + (mid && rec.step ? '#s=' + rec.step : '');
  const word = doneN === flat.length ? '다시 보기' : doneN || mid ? '이어서 보기' : '학습 시작';
  const name = (p) => p.label.replace(/^Part\s*[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫIVX0-9]+\.?\s*/, '');
  const count = (p) => p.items.filter((x) => read[x.id]).length;
  $('info').innerHTML = `<a class="crumb" href="../index.html">${ICON.back}전체 주제</a>
    <img class="im" src="../anim/thumbs/${T.id}.webp" width="640" height="400" alt="">
    <h1>${esc(T.name)}</h1><p>${esc(T.desc)}</p>
    <div class="pf-bar"><b style="width:${pct}%"></b></div><div class="row"><span>${flat.length}장 중 ${doneN}장 완료</span><span>${pct}%</span></div>
    <a class="pf-btn primary" href="${esc(go)}">${word}</a><div class="nx">${esc(cur.title)}</div>
    ${T.sections.length > 1 ? `<nav class="toc" aria-label="Part 목록">${T.sections.map((p, i) => `<a href="#part-${i + 1}"><span>${i + 1}. ${esc(name(p))}</span><small>${count(p)}/${p.items.length}</small></a>`).join('')}</nav>` : ''}`;
  $('path').innerHTML = T.sections.map((p, i) => `<section class="pf-card pf-part" id="part-${i + 1}"><div class="ph"><h2><small>Part ${i + 1}</small>${esc(name(p))}</h2><span>${count(p)} / ${p.items.length}장</span></div>
    <ol style="--rows:${Math.ceil(p.items.length / 2)}">${p.items.map((it, j) => `<li><a class="pf-node ${read[it.id] ? 'done' : ''} ${it === cur ? 'cur' : ''}" href="${esc(it === cur ? go : it.file)}"><i>${read[it.id] ? '✓' : j + 1}</i><span>${esc(it.title)}</span>${it === cur ? `<small>${word === '학습 시작' ? '첫 장' : '이어서'}</small>` : ''}</a></li>`).join('')}</ol></section>`).join('');

  // 댓글 (giscus) — 처음 열 때만 불러온다
  const btn = $('cmBtn'), pane = $('cm'); let loaded = false;
  const W = () => Math.min(420, Math.round(innerWidth * 0.9));
  function set(open) { pane.style.width = W() + 'px'; pane.style.transform = open ? 'none' : 'translateX(100%)'; btn.style.right = open ? W() + 'px' : '0';
    btn.textContent = open ? '닫기' : '💬 댓글'; btn.setAttribute('aria-expanded', open);
    if (open && !loaded) { loaded = true; const s = document.createElement('script'); s.src = 'https://giscus.app/client.js'; s.async = true; s.crossOrigin = 'anonymous';
      Object.entries({ repo: 'HoyoungParkme/tech-roadmap', 'repo-id': 'R_kgDOSIZCtg', category: 'General', 'category-id': 'DIC_kwDOSIZCts4C7lgx', mapping: 'specific', term: T.id,
        strict: '0', 'reactions-enabled': '1', 'emit-metadata': '0', 'input-position': 'bottom', theme: 'light', lang: 'ko' }).forEach(([a, v]) => s.setAttribute('data-' + a, v));
      $('cmBody').appendChild(s); } }
  let open = false; btn.onclick = () => set(open = !open); $('cmClose').onclick = () => set(open = false); set(false);
})();
