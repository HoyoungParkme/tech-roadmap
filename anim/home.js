/**
 * 모듈: anim/home.js — 첫 화면. 루트 index.html 의 CATS(주제 목록)와 anim/catalog.js 의 CHAPTERS(주제별 장 제목)를 쓴다.
 * 처음 온 사람: 소개 문구 + 바로 넘겨 볼 수 있는 실제 레슨(?embed). 다시 온 사람: 보던 장(이어서 보기).
 * 기록: 'trn-recent'(최근 주제 6개, anim/iso/lesson.js 가 남김) · 'trn-read-<주제>'(완료한 장) · 'trn-path'(고른 순서)
 * 주제 그림: anim/thumbs/<주제>.webp (scripts/shoot_thumbs.cjs 가 실제 장면에서 찍음)
 */
(function () {
  // 처음 화면에서 넘겨 볼 레슨: [단추 이름, 주제, 장, 여는 단계]
  const DEMOS = [['DB 과부하', 'redis', 'I-1-1', 1], ['로드밸런싱', 'nginx', 'III-1-1'], ['메시지 큐', 'kafka', 'II-2-1'], ['무중단 배포', 'kubernetes', 'II-1-2']];
  // 하는 일에 맞춘 순서: [이름, 설명, [[주제, 왜 이 자리에 있는지]]]
  const PATHS = [
    ['백엔드', '요청을 받아 데이터를 저장하고 응답하는 서버를 만듭니다', [['python', '문법과 타입 힌트를 먼저 익힙니다'], ['fastapi', '요청을 받아 응답하는 API를 만듭니다'], ['postgres', '데이터를 저장하고 빠르게 찾습니다'], ['redis', '자주 읽는 값을 메모리에 둡니다'], ['docker', '어디서나 똑같이 실행되게 묶습니다'], ['nginx', '앞단에서 요청을 나눠 보냅니다']]],
    ['자바 백엔드', '스프링으로 서비스를 만들고 여러 서버로 나눕니다', [['java', 'JVM과 객체지향의 기본을 봅니다'], ['springboot', '빈 주입부터 JPA, 보안까지 봅니다'], ['postgres', '쿼리와 인덱스, 트랜잭션을 다룹니다'], ['kafka', '서비스끼리 메시지로 일을 넘깁니다'], ['microservices', '서비스를 나누는 기준을 세웁니다'], ['spring-cloud', '나눈 서비스를 찾고 연결합니다']]],
    ['프론트엔드', '화면을 그리고, 사용자의 동작에 반응하게 합니다', [['html', '문서의 뼈대와 의미를 잡습니다'], ['css', '배치와 반응형을 다룹니다'], ['js', '이벤트와 비동기를 이해합니다'], ['typescript', '실행 전에 타입으로 실수를 잡습니다'], ['react', '상태가 바뀌면 화면이 바뀝니다'], ['nextjs', '서버에서 그려 빠르게 보여 줍니다']]],
    ['AI 엔지니어', '언어 모델이 우리 데이터로 답하고 일하게 합니다', [['python', 'AI 도구 대부분이 쓰는 언어입니다'], ['rag', '문서를 찾아 근거 있게 답합니다'], ['vector-db', '비슷한 뜻의 글을 빠르게 찾습니다'], ['langchain', '모델과 도구를 이어 붙입니다'], ['ai-agent', '모델이 스스로 도구를 골라 씁니다'], ['llmops', '품질과 비용을 재며 운영합니다']]],
    ['머신러닝', '데이터로 모델을 학습시키고 서비스에 올립니다', [['python', '표와 배열을 다루는 기본입니다'], ['ml', '회귀, 분류, 군집의 원리를 봅니다'], ['dl', '신경망이 배우는 과정을 봅니다'], ['pytorch', '학습 루프를 직접 짭니다'], ['tensorflow', 'Keras로 같은 일을 해 봅니다'], ['mlops', '학습한 모델을 배포하고 지켜봅니다']]],
    ['데이터 엔지니어', '흩어진 데이터를 모아 분석할 수 있게 만듭니다', [['postgres', 'SQL과 인덱스로 시작합니다'], ['data-engineering', '수집, 저장, 처리의 큰 그림을 봅니다'], ['kafka', '끊임없이 들어오는 데이터를 받습니다'], ['dw-pipeline', '원본을 분석용 표로 다듬습니다'], ['elasticsearch', '많은 글과 로그에서 찾습니다'], ['grafana', '결과를 대시보드로 보여 줍니다']]],
    ['DevOps', '배포를 자동으로 돌리고 서버의 상태를 지켜봅니다', [['linux', '서버의 파일과 프로세스를 다룹니다'], ['docker', '앱을 컨테이너로 묶습니다'], ['kubernetes', '컨테이너 여러 개를 운영합니다'], ['terraform', '인프라를 코드로 만듭니다'], ['argocd', 'Git에 올리면 배포되게 합니다'], ['prometheus', '이상을 숫자로 먼저 알아챕니다']]],
  ];
  const CAT_DESC = { 'AI / LLM': '모델을 만드는 일부터 언어 모델로 서비스를 만드는 일까지', '백엔드': '언어, 프레임워크, 서비스 사이의 통신', '프론트엔드': '브라우저에서 도는 것과 그것을 묶는 도구', '데이터': '저장, 검색, 흐름, 관측', '인프라 / DevOps': '실행 환경과 배포, 운영' };
  // 분류마다 먼저 보일 8개. 나머지는 '모두 보기'에 있다
  const FIRST = ['rag', 'ai-agent', 'langchain', 'ml', 'dl', 'vector-db', 'pytorch', 'llmops',
    'python', 'fastapi', 'java', 'springboot', 'postgres', 'nodejs', 'go', 'microservices',
    'react', 'nextjs', 'js', 'typescript', 'html', 'css', 'vue', 'tailwindcss',
    'redis', 'kafka', 'elasticsearch', 'mongodb', 'data-engineering', 'mlops', 'search', 'grafana',
    'docker', 'kubernetes', 'linux', 'github', 'terraform', 'gcp', 'prometheus', 'cloud-infra'];
  // 카드에 보일 한 문장 (CATS 의 낱말 나열은 검색에 쓴다)
  const DESC = {
    ml: '데이터에서 규칙을 찾는 회귀, 분류, 군집의 원리', dl: '신경망이 틀린 만큼 고쳐 가며 배우는 과정', pytorch: '텐서와 학습 루프를 직접 짜 보는 딥러닝', tensorflow: 'Keras로 모델을 쌓고 학습시키는 방법', 'ai-agent': '모델이 도구를 골라 쓰며 일을 끝내는 구조', rag: '문서를 찾아 근거로 삼아 답하게 하는 방법', langchain: '프롬프트, 모델, 도구를 잇는 체인과 그래프', 'vector-db': '뜻이 비슷한 글을 빠르게 찾는 저장소', graphrag: '지식을 그래프로 엮어 관계까지 찾는 검색', llmops: '언어 모델의 품질과 비용을 재며 운영하기',
    python: '문법부터 객체, 타입 힌트, 현장 도구까지', java: 'JVM 위에서 도는 객체지향과 모던 자바', c: '포인터와 메모리를 직접 다루는 언어', csharp: '.NET에서 LINQ와 async로 만드는 서비스', cpp: '자원을 스스로 정리하는 빠른 코드', nodejs: '이벤트 루프로 많은 요청을 받는 서버', go: '고루틴과 채널로 쉽게 쓰는 동시성', rust: '소유권으로 메모리 실수를 미리 막는 언어', kotlin: 'null 실수를 막고 코루틴으로 비동기를 쉽게', fastapi: '타입으로 검증하는 비동기 API 서버', springboot: '의존성 주입부터 JPA와 보안까지', postgres: '쿼리, 인덱스, 트랜잭션이 도는 방식', graphql: '필요한 데이터만 골라 받는 API', microservices: '서비스를 나누고 다시 잇는 기준과 패턴', 'spring-cloud': '나눈 스프링 서비스를 찾고 지키는 도구', grpc: '서비스끼리 빠르게 부르는 바이너리 통신', nginx: '요청을 받아 나눠 보내는 앞단 서버',
    html: '의미가 살아 있는 문서와 폼, 접근성', css: 'Flex와 Grid로 잡는 배치와 반응형', js: '이벤트, 비동기, DOM이 맞물리는 방식', react: '상태가 바뀌면 화면이 바뀌는 컴포넌트', nextjs: '서버와 브라우저가 나눠 그리는 화면', typescript: '실행 전에 타입으로 잡는 실수', vue: 'Composition API로 나누는 화면 로직', storybook: '컴포넌트를 따로 띄워 보고 시험하기', svelte: '컴파일할 때 정해지는 가벼운 반응성', vite: '저장하면 바로 바뀌는 개발 서버와 빌드', webpack: '여러 파일을 하나로 묶는 번들러의 속', webassembly: '브라우저에서 도는 빠른 바이너리', tailwindcss: '클래스 조합으로 만드는 일관된 디자인',
    search: '키워드 검색과 의미 검색을 섞는 방법', 'dw-pipeline': '원본을 분석용 표로 다듬는 단계들', 'data-engineering': '모으고, 저장하고, 처리하는 큰 그림', kafka: '쏟아지는 메시지를 순서대로 나눠 받기', rabbitmq: '메시지를 알맞은 큐로 보내고 다시 살리기', redis: '메모리에 두고 바로 꺼내는 데이터', elasticsearch: '많은 글에서 원하는 것을 찾는 역색인', opensearch: '검색과 집계를 함께 하는 클러스터 운영', mongodb: '문서 그대로 저장하고 여러 서버로 나누기', sqlite: '파일 하나로 끝나는 내장 데이터베이스', mlops: '학습한 모델을 배포하고 지켜보기', grafana: '흩어진 지표를 한 화면에 모으는 대시보드', opentelemetry: '요청 하나가 지나간 길을 남기는 표준', jaeger: '느린 요청이 어디서 막혔는지 찾기',
    docker: '어디서나 똑같이 실행되는 상자 만들기', kubernetes: '컨테이너 여러 개를 스스로 유지하는 클러스터', terraform: '인프라를 코드로 적고 똑같이 되살리기', pulumi: '익숙한 언어로 쓰는 인프라 코드', 'cloud-infra': '클라우드의 네트워크, 서버, 복구 설계', gcp: 'Cloud Run부터 권한과 네트워크까지', linux: '셸, 프로세스, 서비스가 도는 서버의 속', github: '브랜치, 병합, 자동화가 이어지는 협업', observability: '지표, 로그, 추적으로 장애를 읽는 법', prometheus: '숫자를 모으고 이상을 먼저 알리기', argocd: 'Git에 올리면 클러스터가 따라 바뀌는 배포', helm: '쿠버네티스 설정을 묶어 되풀이해 쓰기', vault: '비밀번호와 키를 안전하게 빌려 쓰기',
  };
  // 한글로 찾는 말
  const ALIAS = { ml: '머신러닝 기계학습', dl: '딥러닝 신경망', pytorch: '파이토치', tensorflow: '텐서플로', 'ai-agent': '에이전트 mcp', rag: '검색증강생성 래그', langchain: '랭체인 랭그래프', 'vector-db': '벡터디비 벡터db', graphrag: '그래프래그 지식그래프 neo4j', llmops: '프롬프트',
    python: '파이썬', java: '자바', c: '씨언어 c언어', csharp: '씨샵 닷넷', cpp: '씨플플 c++', nodejs: '노드', go: '고랭 golang', rust: '러스트', kotlin: '코틀린', fastapi: '패스트api', springboot: '스프링부트', postgres: '포스트그레스 데이터베이스 sql db', graphql: '그래프큐엘', microservices: '마이크로서비스 msa', 'spring-cloud': '스프링클라우드', grpc: '지알피씨', nginx: '엔진엑스 웹서버',
    html: '마크업', css: '스타일', js: '자바스크립트', react: '리액트', nextjs: '넥스트', typescript: '타입스크립트', vue: '뷰', storybook: '스토리북', svelte: '스벨트', vite: '비트', webpack: '웹팩', webassembly: '웹어셈블리 wasm', tailwindcss: '테일윈드',
    search: '검색', 'dw-pipeline': '데이터웨어하우스 airflow dbt', 'data-engineering': '데이터엔지니어링', kafka: '카프카 메시지큐', rabbitmq: '래빗엠큐 메시지큐', redis: '레디스 캐시', elasticsearch: '엘라스틱서치 검색', opensearch: '오픈서치 검색', mongodb: '몽고디비', sqlite: '에스큐라이트', mlops: '엠엘옵스', grafana: '그라파나', opentelemetry: '오픈텔레메트리 otel', jaeger: '예거 추적',
    docker: '도커 컨테이너', kubernetes: '쿠버네티스 k8s', terraform: '테라폼', pulumi: '풀루미', 'cloud-infra': '클라우드 aws 애저', gcp: '구글클라우드', linux: '리눅스', github: '깃 깃허브 git', observability: '관측가능성 모니터링', prometheus: '프로메테우스', argocd: '아르고 깃옵스', helm: '헬름', vault: '볼트 시크릿' };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 */ } };
  const img = (id, lazy = true) => `<img src="./anim/thumbs/${id}.webp" width="640" height="400" alt="" ${lazy ? 'loading="lazy"' : ''}>`;
  const TOPIC = {}, all = [];
  CATS.forEach((c, ci) => c.items.forEach(([id, name, desc, , n]) => {
    const read = load('trn-read-' + id, {});
    all.push(TOPIC[id] = { id, name, desc, n, ci, read, ch: CHAPTERS[id] || [], home: `./${id}/index.html`, done: Math.min(n, Object.keys(read).filter((k) => read[k]).length) });
  }));
  const file = (t, c) => `./${t.id}/${c[2] || `iso/${c[0]}.html`}`;
  const bar = (t) => `<div class="pf-bar" role="img" aria-label="${t.n}장 중 ${t.done}장 완료"><b style="width:${Math.round(t.done / t.n * 100)}%"></b></div>`;
  const total = all.reduce((s, t) => s + t.n, 0).toLocaleString();

  $('links').innerHTML = `<a class="on" href="./index.html">${ICON.grid}주제</a><a href="./mindmap/index.html">${ICON.map}지도로 보기</a>`;

  /* ── 머리 ── 이어서 볼 자리: 최근 기록 → 예전 기록(완료한 장만 있는 주제) */
  function resumeOf(t, r) {
    const at = r ? t.ch.findIndex((c) => c[0] === r.id) : -1;
    if (at >= 0 && r.step < r.steps - 1) return { t, c: t.ch[at], url: file(t, t.ch[at]) + '#s=' + r.step, s: `${r.steps}단계 중 ${r.step + 1}단계까지 봤습니다` };
    const nx = (at >= 0 && t.ch.slice(at + 1).find((c) => !t.read[c[0]])) || t.ch.find((c) => !t.read[c[0]]);
    return nx ? { t, c: nx, url: file(t, nx), s: at >= 0 ? `「${t.ch[at][1]}」 다음 장입니다` : '아직 보지 않은 장입니다' } : null;
  }
  const seen = new Set(), going = [];
  for (const r of load('trn-recent', [])) if (r && TOPIC[r.topic] && !seen.has(r.topic)) { seen.add(r.topic); const x = resumeOf(TOPIC[r.topic], r); if (x) going.push(x); }
  for (const t of all) if (t.done && t.done < t.n && !seen.has(t.id)) { const x = resumeOf(t, null); if (x) going.push(x); }

  if (going.length) {
    const g = going[0], rest = going.slice(1, 4);
    $('top').innerHTML = `<div class="hm-in hm-back"><h1>이어서 볼까요?</h1><div class="hm-resume ${rest.length ? '' : 'solo'}">
      <div class="pf-card hm-now">${img(g.t.id, false)}<div class="t"><div class="k">${esc(g.t.name)}</div><h3>${esc(g.c[1])}</h3><p class="s">${esc(g.s)}</p>
        <div class="b">${bar(g.t)}<div>${g.t.n}장 중 ${g.t.done}장 완료</div></div><a class="pf-btn primary" href="${esc(g.url)}">이어서 보기</a></div></div>
      ${rest.length ? `<div class="hm-also">${rest.map((x) => `<a class="pf-card" href="${esc(x.url)}">${img(x.t.id, false)}<div class="t"><b>${esc(x.t.name)}</b><span>${esc(x.c[1])}</span>${x.t.done ? bar(x.t) : `<small>첫 장을 보는 중</small>`}</div></a>`).join('')}</div>` : ''}</div></div>`;
  } else {
    $('top').innerHTML = `<div class="hm-in hm-hero"><div><h1>코드 뒤에서<br>일어나는 일을<br><em>눈으로 봅니다</em></h1>
      <p class="p">요청이 어디를 거치는지, 캐시가 비면 무엇이 느려지는지. 개발 개념을 움직이는 그림으로 한 단계씩 넘기며 이해합니다.</p>
      <div class="hm-cta"><a class="pf-btn primary" href="#paths">순서대로 배우기</a><a class="pf-btn" href="#topics">주제 고르기</a></div>
      <p class="hm-facts">${all.length}개 주제, ${total}장. 가입 없이 바로 볼 수 있습니다.</p></div>
      <div class="pf-card hm-demo"><div class="hm-dtabs"><div role="tablist" aria-label="맛보기 레슨">${DEMOS.map((d, i) => `<button role="tab" data-i="${i}">${esc(d[0])}</button>`).join('')}</div><a id="demoGo">크게 보기</a></div><iframe id="demo" title="맛보기 레슨"></iframe></div></div>`;
    const tabs = [...document.querySelectorAll('.hm-dtabs button')];
    const show = (i) => {
      const [, t, c, s = 0] = DEMOS[i], u = `./${t}/iso/${c}.html`;
      tabs.forEach((b, k) => b.setAttribute('aria-selected', k === i));
      $('demo').contentWindow.location.replace(new URL(u + '?embed#s=' + s, location.href)); // replace: 뒤로 가기 기록에 쌓이지 않게
      $('demoGo').href = u;
    };
    tabs.forEach((b, i) => (b.onclick = () => show(i)));
    show(0);
  }

  /* ── 하는 일에 맞춘 순서 ── */
  let path = Math.max(0, PATHS.findIndex((p) => p[0] === load('trn-path', '')));
  function renderPath() {
    const [, desc, st] = PATHS[path], ts = st.map((s) => TOPIC[s[0]]), sum = ts.reduce((s, t) => s + t.n, 0);
    const at = Math.max(0, ts.findIndex((t) => t.done < t.n)), go = resumeOf(ts[at], null);
    $('ptabs').innerHTML = PATHS.map((p, i) => `<button role="tab" aria-selected="${i === path}" data-i="${i}">${esc(p[0])}</button>`).join('');
    $('path').innerHTML = `<div class="hm-pd"><p>${esc(desc)}. <span>${ts.length}개 주제, ${sum}장</span></p><a class="pf-btn primary" href="${esc(go ? go.url : ts[at].home)}">${ts[at].done ? `${esc(ts[at].name)} 이어서 보기` : at ? `다음: ${esc(ts[at].name)} 시작` : `${esc(ts[at].name)}부터 시작`}</a></div>
      <ol class="hm-stops">${st.map(([id, why], i) => {
        const t = TOPIC[id], c = t.done >= t.n ? 'done' : i === at ? 'cur' : '';
        return `<li class="${c}"><a href="${t.home}"><span class="no"><i>${c === 'done' ? '✓' : i + 1}</i></span><span class="im">${img(id)}</span><div><b>${esc(t.name)}</b><p>${esc(why)}</p></div></a></li>`;
      }).join('')}</ol>`;
  }
  $('ptabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; path = +b.dataset.i; save('trn-path', PATHS[path][0]); renderPath(); $('ptabs').children[path].focus(); };
  renderPath();

  /* ── 모든 주제 ── */
  let pick = -1; const open = new Set();
  const rank = (t) => { const i = FIRST.indexOf(t.id); return i < 0 ? 999 : i; };
  const card = (t) => `<a class="pf-card hm-tc" href="${t.home}">${img(t.id)}<div class="t"><div class="r"><b>${esc(t.name)}</b><small>${t.done ? `${t.done} / ${t.n}장` : `${t.n}장`}</small></div><p>${esc(DESC[t.id] || t.desc)}</p>${t.done ? bar(t) : ''}</div></a>`;
  function renderCats() {
    $('filters').innerHTML = [['전체', all.length], ...CATS.map((c) => [c.name, c.items.length])].map(([n, k], i) => `<button aria-pressed="${pick === i - 1}" data-i="${i - 1}">${esc(n)}<small>${k}</small></button>`).join('');
    $('cats').innerHTML = CATS.map((c, ci) => {
      if (pick !== -1 && pick !== ci) return '';
      const s = all.filter((t) => t.ci === ci).sort((a, b) => rank(a) - rank(b)); // 같은 순위는 원래 순서 그대로
      const full = pick === ci || open.has(ci) || s.length <= 10; // 두어 개만 숨기는 단추는 두지 않는다
      return `<section class="hm-cat" id="cat-${ci}"><h3>${esc(c.name)}</h3><p>${esc(CAT_DESC[c.name] || '')}</p><div class="hm-grid">${(full ? s : s.slice(0, 8)).map(card).join('')}</div>${full ? '' : `<button class="pf-btn hm-more" data-more="${ci}">${esc(c.name)} ${s.length}개 모두 보기</button>`}</section>`;
    }).join('');
  }
  $('filters').onclick = (e) => { const b = e.target.closest('button'); if (b) { pick = +b.dataset.i; renderCats(); $('filters').children[pick + 1].focus(); } };
  $('cats').onclick = (e) => { const b = e.target.closest('[data-more]'); if (b) { const ci = +b.dataset.more; open.add(ci); renderCats(); $('cat-' + ci).querySelectorAll('.hm-tc')[8].focus({ preventScroll: true }); } };
  renderCats();

  /* ── 검색 ── 주제 이름·설명·한글 이름과 모든 장의 제목 */
  const q = $('q'), res = $('res'); let hits = [], on = 0;
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, '');
  const hl = (s, w) => { const i = w ? s.toLowerCase().indexOf(w.toLowerCase()) : -1; return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + w.length)) + '</mark>' + esc(s.slice(i + w.length)); };
  function topicRank(t, k) { // 0 정확히 같음, 1 앞이 같음, 2 이름에 있음, 3 설명에 있음, 9 없음
    const n = norm(t.name), al = (ALIAS[t.id] || '').split(' ');
    if (n === k || t.id === k || al.includes(k)) return 0;
    if (n.startsWith(k) || al.some((a) => a.startsWith(k))) return 1;
    if (n.includes(k)) return 2;
    return k.length > 1 && (al.some((a) => a.includes(k)) || norm(t.desc).includes(k)) ? 3 : 9;
  }
  function close() { res.hidden = true; q.setAttribute('aria-expanded', 'false'); }
  function find() {
    const w = q.value.trim(), ws = w.toLowerCase().split(/\s+/).filter(Boolean), k = norm(w);
    if (!ws.length) { hits = []; close(); return; }
    const tp = all.map((t) => [t, topicRank(t, k)]).filter((x) => x[1] < 9).sort((a, b) => a[1] - b[1]).slice(0, 5).map((x) => x[0]);
    const cs = [];
    for (const t of all) for (const c of t.ch) {
      const T = c[1].toLowerCase(), wide = T + ' ' + t.name.toLowerCase() + ' ' + (ALIAS[t.id] || '');
      if (ws.every((x) => wide.includes(x)) && ws.some((x) => T.includes(x))) cs.push([t, c, T.startsWith(ws[0]) ? 0 : 1]);
    }
    cs.sort((a, b) => a[2] - b[2]);
    const cg = cs.length > 12 ? `장 ${cs.length}개 중 12개` : `장 ${cs.length}개`;
    hits = [...tp.map((t) => ({ g: '주제', u: t.home, h: `${img(t.id)}<span>${hl(t.name, w)}</span><small>${t.n}장</small>` })),
      ...cs.slice(0, 12).map(([t, c]) => ({ g: cg, u: file(t, c), h: `<span>${hl(c[1], ws.find((x) => c[1].toLowerCase().includes(x)))}</span><small>${esc(t.name)}</small>` }))];
    on = 0; let g = '';
    res.innerHTML = hits.length ? hits.map((x, i) => (x.g !== g ? `<div class="gh">${(g = x.g)}</div>` : '') + `<a role="option" id="r${i}" href="${esc(x.u)}">${x.h}</a>`).join('')
      : `<div class="no">「${esc(w)}」에 맞는 주제나 장이 없습니다. 더 짧은 말로 찾아보세요.</div>`;
    res.hidden = false; res.scrollTop = 0; q.setAttribute('aria-expanded', 'true'); mark();
  }
  function mark() {
    [...res.querySelectorAll('a')].forEach((a, i) => { a.classList.toggle('on', i === on); a.setAttribute('aria-selected', i === on); if (i === on && on) a.scrollIntoView({ block: 'nearest' }); });
    q.setAttribute('aria-activedescendant', hits.length ? 'r' + on : '');
  }
  q.oninput = find; q.onfocus = find;
  q.onkeydown = (e) => {
    if (e.isComposing) return; // 한글 조합 중의 Enter 는 글자를 끝내는 키다
    if (e.key === 'Escape') { q.value = ''; find(); q.blur(); }
    else if (res.hidden || !hits.length) return;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); on = (on + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); location.href = hits[on].u; }
  };
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.hm-search')) close(); });
  document.querySelector('.hm-search').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('.hm-search')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });

  $('foot').innerHTML = CATS.map((c, i) => `<a href="#cat-${i}" data-c="${i}">${esc(c.name)}</a>`).join('') + '<a href="./mindmap/index.html">지도로 보기</a><a href="https://github.com/HoyoungParkme/tech-roadmap">GitHub</a>';
  $('upd').textContent = `마지막 업데이트 ${UPDATED.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1년 $2월 $3일')}`;
  $('foot').onclick = (e) => { if (e.target.dataset.c && pick !== -1) { pick = -1; renderCats(); } };
  // 레슨에서 뒤로 돌아왔을 때 방금 본 자리가 보이게 다시 그린다
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
})();
