"""Build the single, continuously readable course page with Python 3."""
from pathlib import Path
from html import escape
import json
import re

SOURCE = Path(__file__).resolve().parent
PUBLIC = SOURCE.parent / 'docs'
DAYS = json.loads((SOURCE / 'lessons.json').read_text(encoding='utf-8'))
SHORT = ['첫 실행', '조건문', '화면 구성', '오류 찾기', '개별 과제']
assert len(DAYS) == 5
assert [b['n'] for day in DAYS for b in day['blocks']] == list(range(1, 21))

def code(src):
    pattern = r'//[^\n]*|"[^"\n]*"|\b(?:const|val|var|fun|return|if|else|true|false|\d+(?:\.sp)?)\b'
    out, start = [], 0
    for match in re.finditer(pattern, src):
        word = match.group()
        cls = ('comment' if word.startswith('//') else 'literal' if word.startswith('"')
               else 'number' if word[0].isdigit() else 'keyword')
        out.extend((escape(src[start:match.start()]), f'<span class="{cls}">{escape(word)}</span>'))
        start = match.end()
    out.append(escape(src[start:]))
    return '<pre><code>' + ''.join(out) + '</code></pre>'

def example(frame):
    if frame.get('pics'):
        items = []
        for file, caption in frame['pics']:
            assert (PUBLIC/'assets'/f'{file}.png').is_file()
            items.append(f'<figure><img loading="lazy" src="assets/{file}.png" width="720" height="1520" alt="{escape(caption)} 앱 화면"><figcaption>{escape(caption)}</figcaption></figure>')
        return '<div class="shots">' + ''.join(items) + '</div>'
    kind, data = frame['ex'][0], frame['ex'][1:]
    if kind == 'C':
        return code(data)
    if kind == 'Q':
        return '<blockquote>' + escape(data) + '</blockquote>'
    assert kind == 'T'
    head, *body = data.split('|')
    def row(text, tag):
        cells = ''.join(f'<{tag}>{escape(v)}</{tag}>' for v in text.split('~'))
        return f'<tr>{cells}</tr>'
    return '<table><thead>'+row(head, 'th')+'</thead><tbody>'+''.join(row(r, 'td') for r in body)+'</tbody></table>'

def unit(frame):
    steps = ''.join('<li>'+escape(t)+'</li>' for t in frame['steps'])
    return f'''<section class="unit">
<h4>{escape(frame['title'])}</h4>
<p>{escape(frame['lead'])}</p>
{example(frame)}
<ol>{steps}</ol>
<p class="explain">{escape(frame['explanation'])}</p>
</section>'''

def period(b, nth):
    intro = ''
    if b['n'] in (10, 14):
        adv = b['n'] == 10
        path = 'day3-button' if adv else 'day4-bug'
        label = '심화반 시작 파일' if adv else '공통 시작 파일'
        anchor = 'button' if adv else 'reproduce'
        intro = f'''<section class="starter" id="{anchor}">
<h4>{label}</h4>
<code>exercises/{path}/AlbumScreen.kt</code>
<p>프로젝트 밖에 현재 작업을 보관합니다. 강사 시연에 맞춰 위 파일의 내용으로 <code>app/src/main/java/kr/albumlab/AlbumScreen.kt</code>를 교체하고 다시 실행합니다.</p></section>'''
    return f'''<article id="block-{b['n']}">
<div class="overline">{nth}교시　 {b['time']}</div>
<h3>{escape(b['topic'])}</h3><p>{escape(b['intro'])}</p>
<dl class="tracks"><dt>기본반</dt><dd>{escape(b['basic'])}</dd>
<dt>심화반</dt><dd>{escape(b['advanced'])}</dd></dl>
{intro}
{''.join(unit(f) for f in b['frames'])}
</article>'''

def art(i):
    if i == 1:
        return '<div id="preview">'+(SOURCE/'cover.html').read_text(encoding='utf-8')+'</div>'
    if i == 2:
        return '<figure class="rule"><figcaption>최저가가 1,000원일 때</figcaption>'+code('1000 >  1000     // false\n1000 >= 1000     // true')+'</figure>'
    if i == 3:
        return '<figure class="rule"><figcaption>등록 버튼을 눌렀을 때</figcaption>'+code('onClick = {\n    result = registrationMessage(input)\n}')+'</figure>'
    if i == 4:
        return example({'pics':[['04_bug_1000','수정 전, 1,000원 거절'],['04_fix_1000','수정 후, 1,000원 허용']]})
    return '<div class="request"><p><b>기본반</b>2,000원 이상</p><p><b>심화반</b>1,000원 이상 50,000원 이하</p></div>'

def chapter(day, i):
    _, first, second, summary = day['intro']
    title = 'h1' if i == 1 else 'h2'
    toc = ''.join(f'<a href="#block-{b["n"]}"><span>0{j}</span><b>{escape(b["topic"])}</b><small>{b["time"]}</small></a>' for j, b in enumerate(day['blocks'], 1))
    return f'''<section class="day wrap" id="day-{i}">
<div class="hero">
<div class="intro"><div class="date">{i}일차　 /　 {day['date']}　 18:00~22:00</div>
<{title} class="headline">{escape(first)}<br>{escape(second)}</{title}>
<p class="brief">{escape(summary)}</p></div>
{art(i)}
</div>
<div class="sectionhead"><h2>{i}일차 수업</h2><a href="present.html?day={i}">강사용 발표 화면 ↗</a></div>
<div class="path">
<aside><div class="sticky"><nav aria-label="{i}일차 교시">{toc}</nav>
<p>매시 50분 수업 후 10분간 쉽니다. 마지막 10분은 작업한 파일과 자리를 정리합니다.</p></div></aside>
<div class="lessons">{''.join(period(b, j) for j, b in enumerate(day['blocks'],1))}</div>
</div></section>'''

links = ''.join(
    f'<a href="#day-{n}"><span>{n}일차</span><b class="long">{escape(d["intro"][0])}</b>'
    f'<b class="short">{SHORT[n-1]}</b></a>' for n, d in enumerate(DAYS, 1))
out = f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>모바일앱개발 강의 교재</title>
<meta name="description" content="Kotlin과 Jetpack Compose로 중고 음반 등록 앱을 고치는 5일간의 모바일앱개발 강의 교재">
<meta name="theme-color" content="#faf9f5">
<link rel="icon" href="assets/disc.svg">
<link rel="preload" href="assets/pretendard.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css?v=read">
<script defer src="reading.js"></script>
</head>
<body>
<a class="skip" href="#course">수업 본문으로 이동</a>
<header class="mast"><div class="wrap head">
<a class="brand" href="#day-1"><img src="assets/disc.svg" alt="" width="36" height="36">모바일앱개발 강의 교재</a>
<span>2027. 1. 11. ~ 1. 15.</span><a class="setup" href="#setup">Android Studio 준비</a>
<a class="present" href="present.html">강사용 발표 화면 ↗</a></div></header>
<div class="rail"><nav class="wrap" id="days" aria-label="날짜별 차례">{links}</nav></div>
<main id="course">
{''.join(chapter(d, i) for i, d in enumerate(DAYS, 1))}
<div class="wrap lower">
<section id="setup"><h2>Android Studio 준비</h2>
<p>강사는 수업 전 각 PC에서 프로젝트를 한 번 실행해 둡니다. 학생은 Android Studio에서 준비된 프로젝트를 열어 바로 실습합니다.</p>
<pre><code>https://github.com/zeusk302-png/mobile-app-lab.git</code></pre>
<ol>
<li>Git과 Android Studio가 설치된 PC에서 Clone Repository 또는 Get from VCS를 선택합니다. 위 주소로 저장소를 복제하고 새 폴더를 지정합니다. 예시는 <code>C:\\Lab\\AlbumLab</code>입니다.</li>
<li>Gradle 동기화가 끝나면 실행 대상에서 app과 기기를 고르고 Run을 누릅니다. 첫 빌드에는 인터넷 연결이 필요합니다.</li>
<li>준비된 프로젝트는 Open으로 <code>settings.gradle.kts</code>가 있는 폴더를 엽니다. 앱 첫 화면에 ‘파란 오후’와 999가 보이는지 확인합니다.</li>
</ol>
<p>JDK 17, Android SDK Platform 36, Build Tools 36.0.0, API 24 이상인 기기 또는 에뮬레이터를 사용합니다.</p>
</section>
<section><h2>실습의 바탕이 된 자료</h2>
<p>2026년도 전국기능경기대회 모바일앱개발 과제 <i>Vinyl Groove</i> 20쪽과 25~26쪽의 상품 등록 조건을 활용했습니다. 이 예제는 가격만 검사하며 실제 거래나 서버 저장은 하지 않습니다. 마지막 날에는 수업용 변경 조건을 적용합니다.</p>
<div class="refs"><a href="https://kotlinlang.org/docs/basic-syntax.html">Kotlin 기초 문법 ↗</a>
<a href="https://developer.android.com/studio/run?hl=ko">앱 실행 ↗</a>
<a href="https://developer.android.com/develop/ui/compose/state?hl=ko">Compose 상태 ↗</a></div>
</section>
</div></main>
<footer><div class="wrap">모바일앱개발 강의 교재　 2027년 1월 11~15일<a href="#day-1">첫 수업으로 ↑</a></div></footer>
</body></html>'''
(PUBLIC / 'index.html').write_text(out, encoding='utf-8')

