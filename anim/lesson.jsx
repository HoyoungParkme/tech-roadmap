/**
 * 모듈: anim/lesson.jsx (모든 주제 공용) — 챕터 페이지의 A형(레슨) 화면
 * 불리는 순서: engine.js → <id>.anim.js → stage.jsx → lesson.jsx → 페이지 본 스크립트
 * 페이지 쪽에서 쓰는 이름:
 *   STEPS (필수), CodeViewer (필수), SummaryTable·RefPanel·MARK (있으면)
 *   window.LESSON = { topic, topicName, topicHref, id, title, sub, prev, next, wrap }  (scripts/to_lesson.py 가 넣는다)
 *   RA.page({ ..., quiz: [{ q, o:[…], a, why }] })  — 장면(Step)마다 확인 문제 하나 (없으면 문제 없이 진행)
 *   RA.page({ ..., summary: ['짧은 문장', …], review: [{ q, o, a, why }] }) — 완료 화면의 정리(3~4줄)와 복습 문제(3개)
 *   step.code: 한 파일 { filename, lang, lines, highlight } 또는 여러 파일 { files|tabs: [{ filename, lang, lines, highlight }] | { 이름: {…} }, active }
 *              (여러 파일이면 lines 를 두지 않는다. 활성 파일 = code.active · code.activeTab · step.activeTab → 없으면 강조 줄이 있는 첫 파일)
 * 화면: 위(✕·위치·장면별 진행·n/N) → 장면 이름·단계 제목 → 그림 → 설명·변화 → 메모·핵심 → 코드 두세 줄(전체는 접기) → 표·정리 보기
 *       장면 끝마다 확인 문제, 마지막에 완료 화면. 아래 고정: 이전 · 계속
 */
const LS_STORE = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 환경 */ } },
};

function lsItems() {
  const quiz = (window.RA && RA.cfg && RA.cfg.quiz) || [];
  const groups = [];
  STEPS.forEach((_, i) => { const { g } = raGroupOf(i); (groups[g] = groups[g] || []).push(i); });
  const items = [];
  groups.forEach((idx, g) => { idx.forEach((i) => items.push({ i, g })); if (quiz[g]) items.push({ quiz: g, g }); });
  items.push({ done: true, g: groups.length - 1 });
  return { items, groups, quiz };
}

// 여러 파일 코드: code.files 또는 code.tabs 가 [{ filename, lang, lines, highlight }] 배열이거나 { 파일이름: { lang, lines, highlight } } 맵이면 파일 목록으로 읽는다.
// (code.files·code.tabs 가 파일 이름 문자열 배열이면 페이지의 CodeViewer 가 탭을 그리는 꼴이라 목록으로 쓰지 않는다)
function lsFiles(code) {
  if (!code) return null;
  const obj = (a) => Array.isArray(a) && a.length && a.every((f) => f && typeof f === 'object');
  const src = obj(code.files) ? code.files : obj(code.tabs) ? code.tabs
    : code.tabs && typeof code.tabs === 'object' && !Array.isArray(code.tabs) ? Object.entries(code.tabs).map(([k, v]) => ({ filename: k, ...v })) : null;
  const files = src && src.filter((f) => Array.isArray(f.lines));
  return files && files.length ? files : null;
}

// 이 단계에서 보일 코드 한 파일 { filename, lang, lines, highlight } 와 파일 수(count), 파일 목록(files: 공용 틀이 탭을 그려야 할 때만)
//  - code.lines 가 있으면 그대로 (페이지가 활성 파일을 이미 펼쳐 둔 꼴. 탭은 페이지 CodeViewer 가 그린다)
//  - 없으면 files/tabs 에서 활성 파일을 고른다: code.active · code.activeTab · step.activeTab (번호나 파일 이름) → 없으면 강조 줄이 있는 첫 파일
function lsCode(code, step) {
  if (!code) return null;
  const files = lsFiles(code);
  const names = files ? files.map((f) => f.filename) : [].concat(code.files || code.tabs || []).filter((n) => typeof n === 'string');
  // 파일 수는 이 단계의 파일 이름이 목록에 있을 때만 센다 (filename 이 "a.h / b.h" 같은 묶음 이름이거나 설명이면 1)
  const count = names.includes(code.filename) || !Array.isArray(code.lines) ? Math.max(1, new Set(names).size) : 1;
  if (Array.isArray(code.lines)) return { code, count, files: null };
  if (!files) return null;
  const a = [code.active, code.activeTab, step && step.activeTab].find((v) => v != null);
  let i = typeof a === 'number' ? a : typeof a === 'string' ? files.findIndex((f) => f.filename === a) : -1;
  if (!files[i]) i = Math.max(0, files.findIndex((f) => (f.highlight || []).length));
  const f = files[i];
  return { code: { filename: f.filename, lang: f.lang || code.lang, lines: f.lines, highlight: f.highlight || code.highlight || [] }, count, files, active: i };
}

function lsSnippet(code) {
  if (!code || code.lang === 'markdown' || !code.lines) return null;   // 설명 문서는 코드로 보이지 않는다
  const hi = (code.highlight || []).slice(0, 5);
  if (!hi.length) return null;
  const raw = hi.map((n) => code.lines[n - 1] || '').filter((l) => l.trim() && !/^\s*("""|'''|```)\s*$/.test(l));   // 빈 줄·따옴표만 있는 줄은 빼고
  if (!raw.length) return null;
  const ind = Math.min(...raw.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length).concat([99]));
  return raw.slice(0, 3).map((l) => l.slice(ind === 99 ? 0 : ind)).join('\n');
}

// 정리 문장을 한 줄씩 (summary 가 없을 때 LESSON.wrap 을 문장 단위로 나눈다)
function lsSentences(t) {
  if (!t) return [];
  return t.split(/(?<=[.!?다요])\s+(?=\S)/).map((x) => x.trim()).filter(Boolean);
}

// 왼쪽 단계 목록: 장면마다 한 줄, 지금 장면은 펼쳐서 단계·확인 문제를 보인다. 누르면 그 장표로 바로 간다
function LsSide({ L, items, groups, quiz, at, solved, pick }) {
  const cur = items[at];
  return (<nav className="pf-side" aria-label="이 장의 단계">
    <div className="hd"><small>{L.topicName} · {L.id}</small><b>{L.title}</b></div>
    <ol className="sc">
      {groups.map((idx, g) => {
        const first = items.findIndex((x) => x.g === g && !x.done);
        const state = cur.done || cur.g > g ? 'done' : cur.g === g ? 'cur' : '';
        return (<li key={g} className={state}>
          <button className="sh" onClick={() => pick(first)} aria-current={state === 'cur' ? 'step' : undefined}>
            <i>{state === 'done' ? '✓' : g + 1}</i><span>{STEPS[idx[0]].title.replace(/^Step\s*\d+\.\s*/, '')}</span>
            {state !== 'cur' && <small>{idx.length + (quiz[g] ? 1 : 0)}</small>}
          </button>
          {state === 'cur' && (<ol className="bt">
            {items.map((x, n) => x.g !== g || x.done ? null : (
              <li key={n}><button className={(n === at ? 'on ' : '') + (n < at || solved[n] ? 'past' : '')} onClick={() => pick(n)}>
                {x.quiz != null ? <span className="q">{solved[n] ? '✓ ' : ''}확인 문제</span> : (STEPS[x.i].beat && STEPS[x.i].beat.label) || STEPS[x.i].title}
              </button></li>))}
          </ol>)}
        </li>);
      })}
      <li className={cur.done ? 'cur' : ''}>
        <button className="sh" onClick={() => pick(items.length - 1)}><i>★</i><span>정리 · 복습 문제</span></button>
      </li>
    </ol>
    <div className="ch">
      {L.prev ? <a href={L.prev.href}>← {L.prev.id}</a> : <span />}
      {L.next ? <a href={L.next.href}>{L.next.id} →</a> : <span />}
    </div>
  </nav>);
}

function LessonApp() {
  const L = window.LESSON || {};
  const { items, groups, quiz } = React.useMemo(lsItems, []);
  const start = (() => { const m = location.hash.match(/s=(\d+)/); return m ? Math.min(+m[1], items.length - 1) : 0; })();
  const [at, setAt] = React.useState(start);
  const [solved, setSolved] = React.useState({});
  const [codeOpen, setCodeOpen] = React.useState(false);
  const [fileSel, setFileSel] = React.useState(null);   // 여러 파일 코드: 전체 보기에서 고른 파일 번호 (null = 이 단계의 활성 파일)
  const [refOpen, setRefOpen] = React.useState(false);
  const [pick, setPick] = React.useState(null);
  const [res, setRes] = React.useState(null);   // 확인 문제: null | 'ok' | 'no'
  const [sideOpen, setSideOpen] = React.useState(false);   // 좁은 화면: 단계 목록 서랍
  const [rv, setRv] = React.useState({});      // 완료 화면 복습 문제: 문제 번호 → 고른 보기 (한 번만 고른다)
  const it = items[at];

  React.useEffect(() => { document.body.classList.add('pf', 'pf-white'); }, []);
  React.useEffect(() => {
    window.scrollTo(0, 0); setCodeOpen(false); setFileSel(null); setPick(null); setRes(solved[at] ? 'ok' : null);
    try { history.replaceState(null, '', '#s=' + at); } catch (e) { /* 무시 */ }
    if (L.topic && L.id) LS_STORE.set('trn-last', { url: `${L.topic}/${L.path || ''}`, label: `${L.topicName || L.topic} · ${L.id} ${L.title || ''}` });
    if (it.done && L.topic && L.id) { const r = LS_STORE.get('trn-read-' + L.topic, {}); r[L.id] = true; LS_STORE.set('trn-read-' + L.topic, r); }
  }, [at]);
  const canNext = !(it.quiz != null && !solved[at]);
  const go = (d) => setAt((a) => Math.max(0, Math.min(items.length - 1, a + d)));
  React.useEffect(() => {
    const onKey = (e) => { if (e.target.closest && e.target.closest('input,textarea')) return;
      if (e.key === 'ArrowRight' && canNext && !it.done) go(1); else if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });
  window.__lesson = { items, at, go: (n) => setAt(n), solve: () => setSolved((s) => ({ ...s, [at]: true })) };

  // 진행 막대: 장면마다 한 칸, 칸 안은 그 장면의 단계+문제 중 지난 비율
  const segs = groups.map((idx, g) => { const total = idx.length + (quiz[g] ? 1 : 0);
    const mine = items.slice(0, at + 1).filter((x) => x.g === g && !x.done).length;
    return it.g > g || it.done ? 1 : it.g < g ? 0 : mine / total; });

  let body;
  if (it.done) {
    const sum = (RA.cfg && RA.cfg.summary) || lsSentences(L.wrap);
    const rq = (RA.cfg && RA.cfg.review) || [];
    const got = rq.filter((q, k) => rv[k] === q.a).length, doneN = rq.filter((q, k) => rv[k] != null).length;
    body = (
      <div className="pf-done">
        <div className="pf-eyebrow">{L.id} · {L.title}</div>
        <h1>이 장에서 배운 것</h1>
        {sum.length > 0 && <ol className="pf-sum">{sum.map((t, k) => <li key={k}>{t}</li>)}</ol>}
        {rq.length > 0 && (<section className="pf-review">
          <h2>복습 문제 <span>{doneN === rq.length ? `${rq.length}문제 중 ${got}개 맞힘` : `${rq.length}문제`}</span></h2>
          {rq.map((q, k) => { const p = rv[k], judged = p != null;
            return (<div key={k} className="pf-rq">
              <p className="q"><b>{k + 1}</b>{q.q}</p>
              <div className="pf-opts">{q.o.map((o, j) => {
                const cls = judged && j === q.a ? 'right' : judged && j === p ? 'wrong' : '';
                return (<button key={j} className={'pf-opt ' + cls} disabled={judged} onClick={() => setRv((r) => ({ ...r, [k]: j }))}>
                  <span className="mk">{'ABCD'[j]}</span>{o}</button>); })}</div>
              {judged && <div className={'pf-fb ' + (p === q.a ? 'ok' : 'no')}><b>{p === q.a ? '맞았어요' : `정답은 ${'ABCD'[q.a]}`}</b>{q.why}</div>}
            </div>); })}
        </section>)}
        <a className="pf-back" href={L.topicHref || '../index.html'}>{L.topicName ? L.topicName + ' 주제로' : '주제로'} 돌아가기</a>
      </div>
    );
  } else if (it.quiz != null) {
    const q = quiz[it.quiz];
    body = (<React.Fragment>
      <div className="pf-eyebrow">{STEPS[groups[it.quiz][0]].title} · 확인 문제</div>
      <h1>{q.q}</h1>
      <div className="pf-opts">
        {q.o.map((o, k) => {
          const cls = res === 'ok' && k === q.a ? 'right' : res === 'no' && k === pick ? 'wrong' : pick === k ? 'sel' : '';
          return (<button key={k} className={'pf-opt ' + cls} onClick={() => { if (res !== 'ok') { setPick(k); setRes(null); } }}>
            <span className="mk">{'ABCD'[k]}</span>{o}</button>);
        })}
      </div>
      {res && (<div className={'pf-fb ' + res}><b>{res === 'ok' ? '맞았어요' : '다시 생각해 봐요'}</b>{res === 'ok' ? q.why : '다른 답을 골라 다시 확인해 보세요.'}</div>)}
    </React.Fragment>);
  } else {
    const s = STEPS[it.i], b = s.beat || {}, cv = lsCode(s.code, s), snip = cv && lsSnippet(cv.code);
    // 전체 보기: 공용 틀이 파일 목록을 들고 있으면 탭을 그리고 고른 파일 하나를 CodeViewer 에 준다. 아니면 페이지 코드 그대로
    const shown = cv && cv.files && fileSel != null && cv.files[fileSel]
      ? { ...cv.files[fileSel], lang: cv.files[fileSel].lang || cv.code.lang, highlight: fileSel === cv.active ? cv.code.highlight : (cv.files[fileSel].highlight || []) }
      : cv && cv.code;
    const marks = { new: 'new', changed: 'changed', read: 'read', gone: 'gone' };
    const ref = typeof RefPanel === 'function' ? RefPanel({ step: s, stepIdx: it.i }) : null;
    const alertTone = s.alert && (s.alert.tone || 'info');
    body = (<React.Fragment>
      <div className="pf-eyebrow">{s.title}</div>
      <h1>{b.label || s.title}</h1>
      {raGroupOf(it.i).k === 0 && s.desc && <p className="pf-lead">{s.desc}</p>}
      <div className="pf-card pf-fig"><AnimStage stepIdx={it.i} /></div>
      <div className="pf-swipe">← 그림을 옆으로 밀어 보기 →</div>
      {b.caption && <p className="pf-cap">{b.caption}</p>}
      {b.changes && <div className="pf-chips">{b.changes.map((c, k) => <span key={k} className={'pf-chip ' + (marks[c.mark] || '')}>{c.text}</span>)}</div>}
      {snip && (<div className="pf-code">
        <div className="snip">{snip}</div>
        <button onClick={() => setCodeOpen((o) => !o)} aria-expanded={codeOpen}>{codeOpen ? '▴ 코드 접기' : '▾ 코드 전체 보기'} · {cv.code.filename}{cv.count > 1 ? ` 외 파일 ${cv.count - 1}개` : ''}</button>
        {codeOpen && cv.files && (<div className="pf-ftabs" role="tablist">{cv.files.map((f, k) => {
          const on = (fileSel == null ? cv.active : fileSel) === k;
          return <button key={k} role="tab" aria-selected={on} className={on ? 'on' : ''} onClick={() => setFileSel(k)}>{f.filename}</button>; })}</div>)}
        {codeOpen && <div className="full"><CodeViewer code={shown} stepIdx={it.i} total={STEPS.length} /></div>}
      </div>)}
      {s.alert && s.alert.text && s.alert.text !== s.keyPoint && <div className={'pf-note ' + alertTone}>{s.alert.text}</div>}
      {typeof SummaryTable === 'function' && s.summary && <SummaryTable summary={s.summary} />}
      {s.keyPoint && <div className="pf-key"><b>핵심</b>{s.keyPoint}</div>}
      {ref && (<div className="pf-card pf-ref">
        <button onClick={() => setRefOpen((o) => !o)} aria-expanded={refOpen}><span>📋 표·정리 보기</span><span style={{ fontWeight: 400 }}>{refOpen ? '접기 ▴' : '펼치기 ▾'}</span></button>
        {refOpen && <div className="bd ra-ref">{ref}</div>}
      </div>)}
    </React.Fragment>);
  }

  const isQuiz = it.quiz != null && !solved[at];
  const check = () => { if (pick == null) return; const ok = pick === quiz[it.quiz].a; setRes(ok ? 'ok' : 'no'); if (ok) setSolved((s) => ({ ...s, [at]: true })); };
  const pickStep = (n) => { setAt(n); setSideOpen(false); };
  return (
    <React.Fragment>
      <header className="pf-ltop"><div className="in">
        <a className="pf-x" href={L.topicHref || '../index.html'} aria-label={(L.topicName ? L.topicName + ' 주제' : '주제') + '로 돌아가기'}>✕</a>
        <button className="pf-toc" onClick={() => setSideOpen((o) => !o)} aria-expanded={sideOpen} aria-label="단계 목록">☰</button>
        <span className="pf-where">{L.topicName} · {L.id}</span>
        <div className="pf-prog">{segs.map((f, g) => <i key={g}><b style={{ width: (f * 100) + '%' }} /></i>)}</div>
        <span className="pf-cnt">{Math.min(at + 1, items.length - 1)} / {items.length - 1}</span>
      </div></header>
      <div className={'pf-lwrap' + (sideOpen ? ' open' : '')}>
        <LsSide L={L} items={items} groups={groups} quiz={quiz} at={at} solved={solved} pick={pickStep} />
        {sideOpen && <div className="pf-scrim" onClick={() => setSideOpen(false)} />}
        <main className="pf-lmain">{body}</main>
      </div>
      <footer className="pf-lfoot"><div className="in">
        <button className="pf-btn" onClick={() => go(-1)} disabled={at === 0} aria-label="이전 단계">이전</button>
        {it.done ? (L.next ? <a className="pf-btn primary" href={L.next.href}>다음 장</a> : <a className="pf-btn primary" href={L.topicHref || '../index.html'}>주제로</a>)
          : isQuiz ? <button className="pf-btn primary" disabled={pick == null || res === 'no'} onClick={check} aria-label="확인">확인</button>
          : <button className="pf-btn primary" onClick={() => go(1)} aria-label="다음 단계">{items[at + 1] && items[at + 1].done ? '마치기' : '계속'}</button>}
      </div></footer>
    </React.Fragment>
  );
}
