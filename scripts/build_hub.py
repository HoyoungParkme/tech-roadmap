# 사용: PYTHONUTF8=1 python scripts/build_hub.py
# 루트 index.html(첫 화면)을 다시 만든다.
#  - 주제 목록 CATS 는 기존 파일의 리터럴을 그대로 옮긴다 (check_pages.js 와 regression.yml 이 이 형식을 읽는다)
#  - anim(지도용): 주제별로 레슨 화면(A형 anim/lesson.jsx 또는 아이소 anim/iso/lesson.js)으로 바뀐 장 수 — 주제를 변환할 때마다 다시 돌린다
import hashlib, json, pathlib, re, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text(encoding="utf-8")
cats = re.search(r"(const CATS = \[[\s\S]*?\n    \];)", src).group(1)
anim = {}
for d in sorted(ROOT.iterdir()):
    if not d.is_dir() or d.name.startswith('.'): continue
    # A형 레슨(part*/ 의 anim/lesson.jsx)과 아이소 레슨(iso/ 의 anim/iso/lesson.js)을 장 번호로 합쳐 센다
    ids = {f.stem for f in d.glob("part*/*.html") if "anim/lesson.jsx" in f.read_text(encoding="utf-8")}
    ids |= {f.stem for f in d.glob("iso/*.html") if "anim/iso/lesson.js" in f.read_text(encoding="utf-8")}
    if ids: anim[d.name] = len(ids)

PAGE = """<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>개발자 학습 노트</title>
  <meta name="description" content="개발 기술의 동작 원리를 움직이는 그림으로 한 단계씩 배우는 무료 학습 사이트">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><text y='14' font-size='14'>📓</text></svg>" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
  <link rel="stylesheet" href="./anim/platform.css">
  <link rel="stylesheet" href="./anim/home.css">
</head>
<body class="pf hm">
  <!-- 첫 화면 — scripts/build_hub.py 가 만든다. 화면 코드는 ./anim/home.js, 모양은 ./anim/home.css, 색·부품은 ./anim/platform.css -->
  <header class="pf-nav"><div class="in">
    <a class="pf-logo" href="./index.html"><span>개발자 학습 노트</span></a>
    <nav class="pf-links" id="links"></nav>
    <div class="hm-search" role="search">
      <input id="q" type="search" placeholder="주제, 레슨 제목 검색" aria-label="주제, 레슨 제목 검색" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="res">
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/></svg><kbd aria-hidden="true">/</kbd>
      <div class="hm-res" id="res" role="listbox" aria-label="검색 결과" hidden></div>
    </div>
  </div></header>
  <main>
    <div class="hm-top" id="top"></div>
    <section class="hm-in hm-sec" id="paths">
      <h2>직무별 학습 순서</h2><p class="hm-lead">직무를 선택하면 추천 주제를 학습 순서대로 보여 줍니다.</p>
      <div class="hm-tabs" id="ptabs" role="tablist" aria-label="직무"></div><div id="path"></div>
    </section>
    <section class="hm-in hm-sec" id="topics">
      <div class="hm-head"><h2>전체 주제</h2><div class="hm-filter" id="filters"></div></div><div id="cats"></div>
    </section>
  </main>
  <footer class="hm-foot"><div class="hm-in"><div><a class="pf-logo" href="./index.html"><span>개발자 학습 노트</span></a><p>학습 진도는 현재 브라우저에 저장됩니다. <span id="upd"></span></p></div><nav id="foot" aria-label="바닥 메뉴"></nav></div></footer>
  <script>
    // 주제 목록: [폴더, 이름, 한 줄 설명, Part 수, 장 수]  (check_pages.js 가 이 형식을 읽는다)
    {cats}
  </script>
  <script src="./anim/icons.js"></script>
  <script src="./anim/catalog.js"></script>
  <script src="./anim/home.js"></script>
</body>
</html>
"""
(ROOT / "index.html").write_text(PAGE.replace("{cats}", cats.strip()), encoding="utf-8", newline="\n")
# 지도(mindmap/index.html)도 같은 주제 목록과 레슨 장 수를 쓴다
groups = [[m.group(1), [[a, b, c, int(d), int(e)] for a, b, c, d, e in re.findall(r"\['([\w-]+)','([^']+)','([^']*)',(\d+),(\d+)\]", m.group(2))]]
          for m in re.finditer(r"name:'([^']+)', items:\[([\s\S]*?)\]\}", cats)]
(ROOT / "mindmap" / "topics.js").write_text(
    "// scripts/build_hub.py 가 만든다. 직접 고치지 않는다.\nwindow.TOPIC_GROUPS = " + json.dumps(groups, ensure_ascii=False)
    + ";\nwindow.TOPIC_ANIM = " + json.dumps(anim) + ";\n", encoding="utf-8", newline="\n")
# 장 제목 목록(anim/catalog.js): 첫 화면의 검색과 '이어서 보기'가 쓴다. [장 번호, 제목] — 파일이 iso/<장 번호>.html 이 아니면 셋째 칸에 경로
chap, parts = {}, {}
for t in re.findall(r"\['([\w-]+)','[^']+','[^']*',\d+,\d+\]", cats):
    m = re.search(r"window\.TOPIC = (\{.*\});?[ \t]*\r?$", (ROOT / t / "index.html").read_text(encoding="utf-8"), re.M)
    secs = json.loads(m.group(1))["sections"]
    items = [i for sec in secs for i in sec["items"]]
    parts[t] = [[sec["label"], len(sec["items"])] for sec in secs]  # 레슨 화면 사이드바가 쓴다
    chap[t] = [[i["id"], i["title"]] + ([] if i["file"] == f"./iso/{i['id']}.html" else [i["file"].removeprefix("./")]) for i in items]
# 레슨이 마지막으로 바뀐 날 (바닥 글에 보인다)
updated = subprocess.run(["git", "log", "-1", "--format=%cs", "--", ":(glob)*/iso/*.html"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
(ROOT / "anim" / "catalog.js").write_text(
    "// scripts/build_hub.py 가 만든다. 직접 고치지 않는다.\nwindow.CHAPTERS = " + json.dumps(chap, ensure_ascii=False, separators=(",", ":")) + ";\nwindow.PARTS = " + json.dumps(parts, ensure_ascii=False, separators=(",", ":")) + ";\nwindow.UPDATED = " + json.dumps(updated) + ";\n", encoding="utf-8", newline="\n")
missing = [t for t in chap if not (ROOT / "anim" / "thumbs" / f"{t}.webp").exists()]
print("ok", len(chap), "주제", sum(map(len, chap.values())), "장 / 그림 없는 주제:", missing)

# 첫 화면이 쓰는 파일 주소에 내용 해시를 붙인다. 붙이지 않으면 브라우저에 남은 옛 home.js 가 새 index.html 과 어긋나 목록이 비어 보인다
page = ROOT / "index.html"
html = re.sub(
    r'(?:href|src)="\./(anim/[\w.-]+\.(?:css|js))"',
    lambda m: m.group(0)[:-1] + "?v=" + hashlib.sha1((ROOT / m.group(1)).read_bytes().replace(b"\r\n", b"\n")).hexdigest()[:8] + '"',
    page.read_text(encoding="utf-8"),
)
page.write_text(html, encoding="utf-8", newline="\n")
