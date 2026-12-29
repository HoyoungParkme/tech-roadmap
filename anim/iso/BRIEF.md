# 아이소 레슨 제작 브리프

기존 챕터 한 장을 "장면 하나를 이어 가는 아이소 레슨"으로 다시 만든다. 결과물은 `<주제>/iso/<ID>.html` 한 파일 (예: `redis/iso/I-1-1.html`).

## 먼저 읽을 것
1. `redis/iso/I-1-1.html`: **본보기.** 파일 짜임(좌표·경로 상수 → 수치 묶음 → `ISO.Lesson({...})`), 글투, 단계 구성을 그대로 따른다.
2. `anim/iso/lesson.js`: 맨 위 주석이 설정 형식(meta, hud, init, viewBox, boardPos, legend, learn, build, steps)과 `ctx`, `api`를 설명한다.
3. `anim/iso/iso.js`: 부품. `P(x,y,z)` 투영, `box`, `server`, `cyl`, `pawn`, `link`, `tag`, `spot`, `TONES`, `mixTone`.
4. `anim/iso/lesson.css`: 쓸 수 있는 클래스. 꼬리표 tone은 `bad`, `brand`, `mute`, `mono`, `hand`이고 섞어 쓸 수 있다. 설명 카드 글 안에서는 `<span class="hi|bad|ok">`를 쓴다.
5. 원본 챕터 `<주제>/partN/<ID>.html`과, 있으면 `<ID>.anim.js`. 단계 요약은 `node scripts/dump_steps.js <주제>/partN/<ID>.html`로 본다. 파트 이름은 `<주제>/curriculum.md`나 `<주제>/index.html`의 `window.TOPIC`에 있다.

## 내용 규칙
- **단계 수:** 9~12단계. 원본의 잘게 쪼갠 단계를 묶는다. 원본 그룹이 다루는 핵심 개념은 하나도 빠뜨리지 않는다.
- **그룹 표시:** 문제 → 원리 → 해법 → 결과 → 정리 흐름으로 쓴다. `g`는 문제, 원리, 주의, 해법, 결과, 정리 중 하나다.
- **사실:** 숫자, 명령, 사실은 **원본에 있는 것만** 쓴다. 새 수치를 지어내지 않는다.
  - 원본이 A형 레슨(`anim/lesson.jsx`)이면 검증을 한 번 거친 글이다. 원본이 예전 형식이면 **검증을 거치지 않았다**: 명령·API·버전·기본값·수치를 공식 문서나 이 PC 런타임으로 확인한다.
  - 원본에서 사실 오류를 찾으면 내 파일에서 고치고, 보고에 적는다.
  - 근거가 없는 수치는 계기판에 넣지 말고 그림으로만 보여 준다.
- **`</script>` 주의:** 문자열에 `</script>`가 들어가면 인라인 스크립트가 거기서 끝난다. `<\/script>`로 쓴다.
- **코드 보기 없음(2026-12-23):** 코드 칸은 틀에서 뺐다. `CODE` 상수나 단계의 `code` 를 넣지 않는다. 글에서 "이 코드", "N번째 줄", "원본은"처럼 화면에 없는 코드를 가리키지 않고, 꼭 필요한 한두 줄은 board 에 적는다.
- **글:**
  - 합니다체로, 짧은 문장으로 쓴다.
  - 단계마다 `<b>`는 1~2곳만 쓴다.
  - 조사는 영문·숫자 뒤에 붙인다. "Redis는", "60초로"처럼 쓰고 "Redis 는"처럼 띄우지 않는다.
  - "~할 수 있습니다"를 남발하지 않고, 번역투를 쓰지 않는다.
- **핵심 상자:** `call`은 정말 남길 한 문장이 있을 때만 쓴다(단계의 절반 이하).
- **배울 내용:** `learn`은 3~4개, 체크되는 단계 번호를 0부터 센다.

## 장면 규칙
- **장면은 하나:** `build()`에서 전부 세우고, 단계는 `show`, `tags`, `spot`, `flows`, `v`(수치)만 바꾼다. 단계마다 장면을 새로 그리지 않는다.
- **주제 자체를 그린다:** 방법은 아래를 참고하고, 상자와 화살표만으로 때우지 않는다.

  | 대상 | 그리는 법 |
  |---|---|
  | 키 | 이름표가 붙은 블록 |
  | List | 한 줄로 늘어선 큐브. LPUSH는 왼쪽 끝에 붙고, RPOP은 오른쪽에서 빠진다 |
  | Hash | 서랍이 여러 칸인 상자 |
  | Sorted Set | 점수 높이의 기둥 |
  | TTL | 줄어드는 막대나 모래시계 |
  | Eviction | 가득 찬 메모리 칸에서 빠지는 블록 |
  | RDB | 사진 찍듯 통째로 복사되는 파일 |
  | AOF | 한 줄씩 쌓이는 로그 테이프 |
  | Replica | 따라 쓰는 두 번째 원통 |
  | Cluster | 16384 슬롯을 나눈 칸, 노드 3대 |
  | Streams | 번호가 붙은 로그 테이프와 consumer 표시 |
  | ACL·TLS | 문과 자물쇠, 암호화된 패킷 |

- **움직임:** 개념을 설명하는 움직임이어야 한다.
  - 상시 흐름은 `FLOW` 패킷으로 만든다.
  - 한 번만 보여 줄 순서(명령 → 응답, 장애 → 승격 등)는 `run: async (api) => {}`으로 만든다.
  - `run`이 있는 단계는 10초 안에 끝내고, `api.alive()`를 확인한다.
- **수치:** 바뀌는 수치는 `init`/`v`에 두고 `draw(v)`에서 장면에 반영한다. 칸 채우기, 색 변화, 숫자 꼬리표 등이다.
- **계기판:** `hud`에는 챕터에 실제로 나오는 수치 0~4개만 넣는다. 없으면 `[]`이다.
- **색:** `TONES`를 쓴다(app, db, cache, user, bad, mute, ok, dark). Redis는 `cache`(청록)이다. 브랜드 색처럼 꼭 필요하면 tone 에 [윗면, 왼쪽, 오른쪽] 색 배열을 줄 수 있다(한 파일 안에서 같은 뜻에 같은 색).
- **화면 틀:** `viewBox`는 고정한다. 흐름은 왼쪽 위 → 오른쪽 아래 대각선으로 두고, 설명 카드(`boardPos`) 자리로 구석 하나를 비운다.
- **꼬리표:** 한 단계에 6개 이하, 짧게 쓴다. 손글씨(`hand`)는 단계에 1개까지다.
- **틀에 있는 것 (먼저 쓴다):** 띄운 상자 `box({..., z})`, 높이 바꾸기 `reshape(g, {h, z})`, 다시 칠하기 `paint(g, tone)`, 면 위 글자 `faceText(par, {at, face, text})`, 꼬리표 글 바꾸기 `api.say(id, 글)`, run 안 흐름 `api.flow(id, on)`, 일부 수치만 바꾸기 `api.set(vals)`, 단계별 계기판 끄기 `step.hudOff`. 자세한 건 lesson.js 맨 위 주석.
- **부품 보충:** 그 밖에 필요하면 내 파일 안에 도우미 함수를 만든다.
  - `iso.js`, `lesson.js`, `lesson.css`, 본보기 챕터, 다른 사람 파일은 **절대 고치지 않는다.** 여러 명이 동시에 쓴다.
  - 틀에 꼭 필요한 기능이 있으면 보고에 적는다.

## meta
- `back: '../index.html'` (주제 페이지)
- `old` 는 쓰지 않는다(2026-12-23: 이전 형식 링크를 틀에서 뺐다)
- `topicId: '<주제 폴더 이름>'` (진도 기록)
- `next: './<다음 ID>.html'`. 마지막 V-2-2는 next를 빼고, 순서는 I-1-1 → I-1-2 → I-2-1 → I-2-2 → II-1-1 → … → V-2-2다.
- `kick: 'Part N · <파트 이름> · 챕터 k / 4'`
- `chips: ['입문'|'중급'|'실무']`

## 이 PC에서 확인할 수 있는 것
- 런타임: node 24, python 3.12, rustc/cargo, dotnet, zig, kubectl(클러스터 없음), WSL Ubuntu(`wsl.exe -d Ubuntu -- bash -c '…'`, /tmp/<내 이름> 안에서만, sudo 금지). JVM·Go·Docker·DB 서버·검색 엔진 서버 없음.
- Docker 금지, bash heredoc 금지(파일은 Write 도구로). python 라이브러리는 `pip install --target "$TEMP/<내 이름>/site"`(막히면 문서로 확인).
- 서버 없이 확인 못 하는 응답 예시는 공식 문서 예시와 맞추고, 그래도 확인 못 하면 본문에 "예시"라고 밝힌다.
- 임시 파일은 scratchpad 안의 `<내 이름>/` 폴더에만 둔다(다른 에이전트와 공유하는 폴더다).

## 점검 (반드시)
- **자동 점검:** `cd C:/Users/edgar/dev/tech-roadmap && node anim/iso/tools/check.cjs <주제>/iso/<ID>`를 돌려 **문제 합계 0**을 만든다.
  - 8766 서버는 이미 떠 있다. 서버를 새로 띄우거나 끄지 않는다.
- **화면 확인:** 찍힌 `anim/iso/shots/<주제>-iso-<ID>/step-XX.png` 중 적어도 4장(처음, run 단계, 가운데, 끝)을 Read로 직접 보고 고친다.
  - 겹침, 어색한 배치, 장면이 개념을 말해 주는지를 본다.
  - "다른 주제로 제목만 바꿔도 성립하는 그림"이면 다시 그린다.
- **금지:** git 커밋, 내 파일 밖 수정.

## 보고 (챕터마다 짧게)
- 단계 수와 장면 한 줄 설명
- 원본과 다르게 쓴 사실(고친 오류)과 근거
- 틀이나 부품에 있었으면 하는 기능
- 점검 결과(문제 합계)

## 사이트에 붙이기
- 주제 페이지 `<주제>/index.html` 의 `window.TOPIC` 항목 `file` 을 `./iso/<ID>.html` 로 바꾼다 (`scripts/to_topic.py` 를 다시 돌려도 유지된다).
- `meta.topicId` 를 주면 마지막 단계에 닿을 때 주제 페이지 진도(trn-read-<주제>)에 완료로 기록된다.

- 꺾쇠: meta.title·sub, 단계 title·nm 은 글자로 들어간다(`defineProps<T>` 그대로 써도 됨). learn·board `l`처럼 HTML로 들어가는 칸에서는 `&lt;` 로 쓴다.
- mover() 바깥 g 는 기본으로 class 'n' 이라 node 로 등록하면 켜고 끄기가 된다. 직접 만든 묶음 g 를 끄고 켜려면 class 'n' 을 꼭 준다.
- paint·dashed 는 묶음 g 도 받는다: 안에 든 상자·원통·판을 모두 칠한다(바깥 묶음 하나만 node 로 등록해도 된다).
- check.cjs 의 "무대 밖" 은 어느 쪽으로 몇 px 넘었는지 함께 찍는다(예: 무대 밖(오른 12px)).
- node(id, el) 로 켜고 끄기는 class 'n' 이 있는 요소에만 먹는다. link()·label() 이 돌려준 선·글자를 바로 등록하지 말고, el('g', { class: 'n' }) 묶음에 넣어 그 묶음을 등록한다.
- 설명 카드 `l` 한 줄 안에서 공백 두 칸은 열 구분으로 쓰인다.
- run 안의 api.paint·api.dashed 는 단계를 넘겨도 남는다. ISO.Lesson({ resetRun: true, ... }) 를 주면 단계를 넘길 때 run 이 바꾼 색·점선을 처음 모양으로 되돌린다(enter() 에서 직접 칠한 것은 그대로. enter() 가 끝난 뒤 run·타이머에서 부른 ISO.paint·ISO.dashed 도 되돌린다). 새 장은 resetRun: true 를 권한다.
- 계기판 값이 칸보다 길면 틀이 글자를 12px 까지 줄인다. 그래도 넘치면 check 가 "· 주의: 계기판 값이 칸을 넘침" 을 띄운다.
- 상자나 판 위에 올린 것을 고리로 가리킬 때는 ctx.spot(id, at, r, { front: true }) 로 노드 위 층에 그린다(기본은 노드 아래 바닥 층이라 상자에 가려진다).
- 패킷(shoot·FLOW)의 tone·backTone 도 이름 대신 [윗면, 왼쪽, 오른쪽] 색 배열을 받는다.

## 추가 (12-18)
- **화살표 부품** `ISO.arrow(L.fx, [[x,y,z], [x,y,z], ...], { arc: 60, cls: 'bad', head: 9 })` — 끝점에 화살촉. 포인터·가리킴은 이걸 L.fx 에 그려 노드 위로 보이게 한다. 점 2개 + arc 면 화면 위로 띄운 곡선. 가리키는 곳이 바뀌면 `g._set(새 path)`. link 에도 `bad`·`brand` 색이 생겼다.
- resetRun 은 이제 `const { paint } = ISO` 로 꺼내 쓴 paint·dashed 도 기록한다(직접 바꾼 style·class 는 여전히 안 됨 → enter 에서 다시 그린다).
- faceText `fit` 은 한 번에 몰아서 재므로 많이 써도 된다.
- 글자 규칙: tag·faceText·label 은 일반 글자(`<` 그대로), board(h·l·rows)·body 는 HTML(`&lt;` 로 쓴다). board.l 은 공백을 그대로 지키며(pre-wrap) 카드가 좁으면 줄이 바뀐다. 정렬용 공백을 길게 넣으면 줄이 깨지니 짧게 쓴다(열 구분 기능은 없다).
- `ISO.dashed(g, false, tone)` 의 tone 은 실선으로 돌아갈 때 다시 칠할 색이다.
- check.cjs 의 "첫 프레임까지 N초 멈춤"은 참고 줄이다(새 브라우저 첫 로드·동시 부하에서 흔함). 문제 합계에 들지 않는다.
- faceText·label·arrow 에 class `off` 를 붙이면 이제 숨는다(투명도 전환). label 도 `t._say('새 글')` 로 글자를 바꾼다.
- faceText `t._say('글', 새폭)` — 둘째 인자로 fit 폭을 바꿀 수 있다(reshape 로 면이 줄었을 때).
- `step.view` 는 세계 좌표가 아니라 화면(viewBox) 좌표 [x, y, w, h] 다. 세계 점의 화면 위치는 `ISO.P(x, y, z)` 로 구해 잡는다.
- label 에 `size`(px) 옵션이 생겼다.
- arrow 에 `color: '#ea580c'` 처럼 아무 색을 줄 수 있다.
- run 콜백은 `run(api)` 하나만 받는다. 장면 손잡이는 `api.scene` 으로 꺼낸다.
- **카메라 자동 틀**: `step.view: { fit: ['노드id', '꼬리표id', ...], pad: 30 }` 로 주면 그것들을 감싸는 틀을 기본 viewBox 비율로 잡는다(손 계산 불필요). 그 단계에 보이는 것만 넣는다(숨은 꼬리표는 자리가 어긋날 수 있음).
- `api.say(id, 글, 'bad mono')` 처럼 tone 에 여러 단어를 줘도 된다(다음 단계에서 모두 원래대로).
- `step.show` 에 없는 노드는 그 단계에서 자동으로 숨는다. 계속 보일 노드는 모든 단계의 show 에 넣는다(공용 배열 BASE 를 펼쳐 쓰면 편하다).
- run 안에서 `api.hide(id)`·`api.show(id)` 는 꼬리표 전용이다. 노드를 켜고 끄려면 `api.node(id, true|false)`.
- **핵심 물체**: 장면마다 핵심 물체가 노란빛으로 세 번 반짝인다. `spot`이 있으면 고리 안의 물체를 알아서 고른다. 고리가 없는 장면은 `key: ['물체 id']`로 1~3개를 적는다. 여럿을 똑같이 견주거나 전체를 훑는 장면, 마지막 정리 장면은 적지 않는다.
- **step 예약 키**(장마다 쓰는 자기 필드 이름으로 쓰지 않는다): g nm title body board boardPos call v hudOff show dim tags spot key say flows view run enter instant force. 자기 데이터는 `my: {...}` 처럼 따로 묶는다.
- 면 글자 크기 기준: 무대 배율이 대략 0.9px/단위라 `size ≥ 11` 로 쓰고, fit 폭은 글자 수 × 6.6 이상 잡아야 8px 아래로 줄지 않는다.
- `learn`·`title`·`body`·board 는 HTML 로 들어간다. `Box<T>` 처럼 꺾쇠는 `Box&lt;T&gt;` 로 쓴다(안 그러면 <T> 가 사라진다).
- (12-18 고침) `label({size})` 는 이제 실제로 먹는다(전에는 .stage-t CSS 가 덮어 12.5px 고정). 우회로 넣은 el.style.fontSize 는 그대로 둬도 된다.
- 원 숫자(①②③)는 mono 글꼴에서 깨진다. "1." 처럼 쓴다.
- HUD 숫자 값은 천 단위 쉼표가 붙는다(4000 → 4,000). 포트·연도처럼 쉼표가 없어야 하면 문자열로 넣는다.
- faceText face 'right' 는 글자가 -y 방향(앞→뒤)으로 읽힌다. 기준점은 앞쪽 끝(y 큰 쪽)에 둔다.
- 꼬리표(tag)는 at+dx 가 글상자 가운데다. dx·dy 는 화면 px 라서 step.view 로 확대하면 같은 값이라도 더 멀리 간다.
- resetRun 은 단계를 떠날 때 run 이 칠한 색을 되돌린다. draw 에서 "이미 칠함" 캐시를 두면 되돌린 뒤 어긋나므로 캐시하지 말고 매번 칠하거나 실제 색을 비교한다.
- (12-18) check.cjs 는 시작 실패(시간 초과·연결 거부)면 스스로 한 번 더 돌린다. 출력은 끝난 뒤 한꺼번에 나온다.
- `ISO.quiet(() => { paint(...); dashed(...); })` — 안에서 칠한 것은 resetRun 이 기록·되돌리지 않는다. draw() 에서 매 프레임 칠할 때 쓴다(대신 그 단계를 떠날 때 원래 색으로 돌아오지 않으므로 다음 단계 draw/enter 가 다시 칠해야 한다).
- 무대 글자(label)·바닥 판은 L.floor 에 두면 늘 보인다. 노드와 함께 켜고 끄려면 그 노드 그룹 안에 만든다. 노드 안의 자식 g 를 따로 node 로 등록하면 show 에 없을 때 숨는다.
- api.show/hide 는 꼬리표 id 용이지만 노드 id 를 넘겨도 그 노드를 켜고 끈다. 본문(body·learn·board)은 HTML 이라 &lt; 로 쓰고, 꼬리표·label 글자는 textContent 라 그대로 < 를 쓴다.
- dark 톤 상자 위 faceText 는 기본 글자색이 어두워 안 보인다. faceText 에 cls 'light' 를 준다.
- reshape 로 바꾼 모양은 resetRun 이 되돌리지 않는다. 모양은 draw(v) 에서 v 값으로 정하면 단계를 넘겨도 안전하다.
- 'off' 로 숨기기는 class 'n' 이 붙은 g 에만 먹는다. 직접 만든 <g> 를 켜고 끄려면 class 'n' 을 붙이거나 style.display 를 쓴다.
