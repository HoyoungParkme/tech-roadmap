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
    ['백엔드', 'API 서버 개발과 데이터 저장, 배포', [['python', '문법과 타입 힌트'], ['fastapi', 'REST API 개발'], ['postgres', 'SQL과 인덱스'], ['redis', '캐시와 세션'], ['docker', '컨테이너 이미지'], ['nginx', '리버스 프록시']]],
    ['자바 백엔드', '스프링 기반 서버 개발과 서비스 분리', [['java', 'JVM과 객체지향'], ['springboot', 'DI, JPA, 보안'], ['postgres', 'SQL과 트랜잭션'], ['kafka', '메시지 처리'], ['microservices', '서비스 분리 설계'], ['spring-cloud', '서비스 연결과 설정']]],
    ['프론트엔드', '웹 화면 개발과 서버 렌더링', [['html', '문서 구조와 폼'], ['css', '레이아웃과 반응형'], ['js', '이벤트와 비동기'], ['typescript', '타입 시스템'], ['react', '컴포넌트와 상태'], ['nextjs', '서버 렌더링']]],
    ['AI 엔지니어', '언어 모델을 활용한 서비스 개발', [['python', '문법과 타입 힌트'], ['rag', '문서 검색과 답변 생성'], ['vector-db', '유사도 검색'], ['langchain', '체인과 그래프'], ['ai-agent', '도구 사용과 MCP'], ['llmops', '평가와 운영']]],
    ['머신러닝', '모델 학습부터 배포까지', [['python', '문법과 타입 힌트'], ['ml', '회귀, 분류, 군집'], ['dl', '신경망 구조와 학습'], ['pytorch', '학습 루프 작성'], ['tensorflow', 'Keras 모델 작성'], ['mlops', '모델 배포와 모니터링']]],
    ['데이터 엔지니어', '데이터 수집, 가공, 분석 환경 구축', [['postgres', 'SQL과 인덱스'], ['data-engineering', '데이터 웨어하우스와 ETL'], ['kafka', '실시간 데이터 수집'], ['dw-pipeline', 'dbt와 Airflow'], ['elasticsearch', '로그와 문서 검색'], ['grafana', '대시보드']]],
    ['DevOps', '배포 자동화와 서버 모니터링', [['linux', '셸과 프로세스'], ['docker', '컨테이너 이미지'], ['kubernetes', '컨테이너 운영'], ['terraform', '인프라 코드화'], ['argocd', 'GitOps 배포'], ['prometheus', '지표 수집과 알림']]],
  ];
  const CAT_DESC = { 'AI / LLM': '머신러닝, 딥러닝, 언어 모델 활용', '백엔드': '프로그래밍 언어, 프레임워크, 서버 통신', '프론트엔드': '웹 표준, 프레임워크, 빌드 도구', '데이터': '데이터베이스, 메시지 큐, 검색, 모니터링', '인프라 / DevOps': '컨테이너, 클라우드, 배포, 운영' };
  // 분류마다 먼저 보일 8개. 나머지는 '모두 보기'에 있다
  const FIRST = ['rag', 'ai-agent', 'langchain', 'ml', 'dl', 'vector-db', 'pytorch', 'llmops',
    'python', 'fastapi', 'java', 'springboot', 'postgres', 'nodejs', 'go', 'microservices',
    'react', 'nextjs', 'js', 'typescript', 'html', 'css', 'vue', 'tailwindcss',
    'redis', 'kafka', 'elasticsearch', 'mongodb', 'data-engineering', 'mlops', 'search', 'grafana',
    'docker', 'kubernetes', 'linux', 'github', 'terraform', 'gcp', 'prometheus', 'cloud-infra'];
  // 카드에 보일 한 문장 (CATS 의 낱말 나열은 검색에 쓴다)
  const DESC = {
    ml: '지도, 비지도, 강화 학습과 SVM, XGBoost', dl: 'ANN, CNN, RNN, Transformer의 구조와 학습', pytorch: '텐서, 자동 미분, 학습 루프 작성', tensorflow: 'Keras와 GradientTape로 모델 학습', 'ai-agent': 'ReAct, 도구 호출, MCP로 만드는 에이전트', rag: '문서 분할과 임베딩, 검색, 답변 생성', langchain: 'LCEL, LangGraph, LangSmith 사용법', 'vector-db': '임베딩 유사도 검색과 FAISS, pgvector', graphrag: '지식 그래프 구축과 Cypher 검색', llmops: '프롬프트 관리, 평가, 가드레일',
    python: '문법, 객체지향, 타입 힌트, 실무 도구', java: 'JVM, 객체지향, 컬렉션, 최신 문법', c: '포인터, 메모리 관리, 자료구조 구현', csharp: '.NET, LINQ, async, ASP.NET', cpp: 'RAII, STL, 이동 의미론, 멀티스레딩', nodejs: '이벤트 루프, 비동기 처리, Express', go: '고루틴과 채널 기반 동시성, gRPC', rust: '소유권, 트레잇, async', kotlin: 'null 안전성, 코루틴, 안드로이드', fastapi: '비동기 API 개발과 Pydantic 검증', springboot: '의존성 주입, JPA, Spring Security', postgres: 'SQL, 인덱스, 트랜잭션', graphql: '스키마, 리졸버, Federation', microservices: '도메인 분리, Saga, API 게이트웨이', 'spring-cloud': '설정 서버, Eureka, 게이트웨이, Resilience4j', grpc: 'Protobuf, HTTP/2, 스트리밍', nginx: '리버스 프록시, 로드밸런싱, TLS',
    html: '시맨틱 태그, 폼, 접근성, 성능', css: 'Flex, Grid, 반응형, 애니메이션', js: '비동기, DOM, 이벤트, 최신 문법', react: 'Hooks, 라우팅, 배포', nextjs: 'App Router와 SSR, ISR', typescript: '제네릭과 고급 타입', vue: 'Composition API와 Pinia', storybook: '컴포넌트 문서화와 시각 테스트', svelte: '반응성, 스토어, SvelteKit', vite: 'ESM 개발 서버, HMR, 빌드', webpack: '번들링, 로더, 코드 스플리팅', webassembly: '모듈 구조, JS 연동, WASI', tailwindcss: '유틸리티 클래스와 디자인 토큰',
    search: '역색인, BM25, 벡터 검색, RRF', 'dw-pipeline': 'ODS, DW, DM 구성과 dbt, Airflow', 'data-engineering': '데이터 웨어하우스, ETL, 레이크하우스', kafka: '토픽, 컨슈머 그룹, 복제', rabbitmq: 'Exchange, 재처리 큐, Quorum, Streams', redis: '캐시, Pub/Sub, 클러스터', elasticsearch: '역색인, Query DSL, kNN 검색', opensearch: '검색, 분석기, 집계, 클러스터 운영', mongodb: '문서 모델, 집계, 샤딩', sqlite: '내장 DB, SQL, 인덱스, WAL', 'db-compare': 'PostgreSQL, MySQL, SQL Server, Oracle의 차이', mlops: 'MLflow, Kubeflow, 모델 모니터링', grafana: '대시보드, 데이터 소스, 알림', opentelemetry: '트레이스, SDK, Collector', jaeger: '분산 추적, 샘플링, 저장소',
    docker: '이미지, Compose, 배포', kubernetes: 'Pod, Service, Helm', terraform: 'HCL, 상태 관리, 모듈', pulumi: '프로그래밍 언어로 작성하는 인프라 코드', 'cloud-infra': 'AWS, GCP, Azure와 VPC 구성', gcp: 'Cloud Run, IAM, 네트워크', linux: '셸, 프로세스, systemd', github: '브랜치, PR, GitHub Actions', observability: '메트릭, 로그, 트레이스', prometheus: 'PromQL, Exporter, 알림', argocd: 'GitOps 동기화와 점진적 배포', helm: '차트, 템플릿, 의존성 관리', vault: '시크릿 관리, 동적 자격 증명, PKI',
  };
  // 한글로 찾는 말
  const ALIAS = { ml: '머신러닝 기계학습', dl: '딥러닝 신경망', pytorch: '파이토치', tensorflow: '텐서플로', 'ai-agent': '에이전트 mcp', rag: '검색증강생성 래그', langchain: '랭체인 랭그래프', 'vector-db': '벡터디비 벡터db', graphrag: '그래프래그 지식그래프 neo4j', llmops: '프롬프트',
    python: '파이썬', java: '자바', c: '씨언어 c언어', csharp: '씨샵 닷넷', cpp: '씨플플 c++', nodejs: '노드', go: '고랭 golang', rust: '러스트', kotlin: '코틀린', fastapi: '패스트api', springboot: '스프링부트', postgres: '포스트그레스 데이터베이스 sql db', graphql: '그래프큐엘', microservices: '마이크로서비스 msa', 'spring-cloud': '스프링클라우드', grpc: '지알피씨', nginx: '엔진엑스 웹서버',
    html: '마크업', css: '스타일', js: '자바스크립트', react: '리액트', nextjs: '넥스트', typescript: '타입스크립트', vue: '뷰', storybook: '스토리북', svelte: '스벨트', vite: '비트', webpack: '웹팩', webassembly: '웹어셈블리 wasm', tailwindcss: '테일윈드',
    search: '검색', 'dw-pipeline': '데이터웨어하우스 airflow dbt', 'data-engineering': '데이터엔지니어링', kafka: '카프카 메시지큐', rabbitmq: '래빗엠큐 메시지큐', redis: '레디스 캐시', elasticsearch: '엘라스틱서치 검색', opensearch: '오픈서치 검색', mongodb: '몽고디비', sqlite: '에스큐라이트', 'db-compare': '마이에스큐엘 mysql mssql 오라클 oracle 데이터베이스 비교 차이', mlops: '엠엘옵스', grafana: '그라파나', opentelemetry: '오픈텔레메트리 otel', jaeger: '예거 추적',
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
    if (at >= 0 && r.step < r.steps - 1) return { t, c: t.ch[at], url: file(t, t.ch[at]) + '#s=' + r.step, s: `${r.steps}단계 중 ${r.step + 1}단계까지 학습` };
    const nx = (at >= 0 && t.ch.slice(at + 1).find((c) => !t.read[c[0]])) || t.ch.find((c) => !t.read[c[0]]);
    return nx ? { t, c: nx, url: file(t, nx), s: at >= 0 ? `「${t.ch[at][1]}」 다음 장` : '다음에 볼 장' } : null;
  }
  const seen = new Set(), going = [];
  for (const r of load('trn-recent', [])) if (r && TOPIC[r.topic] && !seen.has(r.topic)) { seen.add(r.topic); const x = resumeOf(TOPIC[r.topic], r); if (x) going.push(x); }
  for (const t of all) if (t.done && t.done < t.n && !seen.has(t.id)) { const x = resumeOf(t, null); if (x) going.push(x); }

  if (going.length) {
    const g = going[0], rest = going.slice(1, 4);
    $('top').innerHTML = `<div class="hm-in hm-back"><h1>최근 학습</h1><div class="hm-resume ${rest.length ? '' : 'solo'}">
      <div class="pf-card hm-now">${img(g.t.id, false)}<div class="t"><div class="k">${esc(g.t.name)}</div><h3>${esc(g.c[1])}</h3><p class="s">${esc(g.s)}</p>
        <div class="b">${bar(g.t)}<div>${g.t.n}장 중 ${g.t.done}장 완료</div></div><a class="pf-btn primary" href="${esc(g.url)}">이어서 보기</a></div></div>
      ${rest.length ? `<div class="hm-also">${rest.map((x) => `<a class="pf-card" href="${esc(x.url)}">${img(x.t.id, false)}<div class="t"><b>${esc(x.t.name)}</b><span>${esc(x.c[1])}</span>${x.t.done ? bar(x.t) : `<small>학습 중</small>`}</div></a>`).join('')}</div>` : ''}</div></div>`;
  } else {
    $('top').innerHTML = `<div class="hm-in hm-hero"><div><h1>개발 기술의<br>동작 원리를<br><em>그림으로 배웁니다</em></h1>
      <p class="p">Redis, Kafka, Kubernetes 같은 기술이 어떻게 동작하는지 움직이는 그림과 짧은 설명으로 한 단계씩 보여 줍니다.</p>
      <div class="hm-cta"><a class="pf-btn primary" href="#paths">학습 순서 보기</a><a class="pf-btn" href="#topics">전체 주제 보기</a></div>
      <p class="hm-facts">주제 ${all.length}개, 레슨 ${total}장. 가입 없이 무료로 볼 수 있습니다.</p></div>
      <div class="pf-card hm-demo"><div class="hm-dtabs"><div role="tablist" aria-label="레슨 미리보기">${DEMOS.map((d, i) => `<button role="tab" data-i="${i}">${esc(d[0])}</button>`).join('')}</div><a id="demoGo">크게 보기</a></div><iframe id="demo" title="레슨 미리보기"></iframe></div></div>`;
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
    $('path').innerHTML = `<div class="hm-pd"><p>${esc(desc)}<span>${ts.length}개 주제, ${sum}장</span></p><a class="pf-btn primary" href="${esc(go ? go.url : ts[at].home)}">${ts[at].done ? `${esc(ts[at].name)} 이어서 보기` : at ? `다음: ${esc(ts[at].name)} 시작` : `${esc(ts[at].name)}부터 시작`}</a></div>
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
      : `<div class="no">「${esc(w)}」에 대한 검색 결과가 없습니다. 다른 검색어를 입력해 보세요.</div>`;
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
