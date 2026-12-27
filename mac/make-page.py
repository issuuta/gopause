"""web-source.html(윈도우용과 같은 화면) → app/index.html(맥용). 맥에서 달라지는 말과 동작만 바꾸고, 바꿀 자리가 없어지면 멈춘다."""
import re, sys
v = sys.argv[1]
s = open('web-source.html', encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)

# 윈도우용 build.sh 와 같은 손질: 인터넷 글꼴 대신 앱에 넣은 글꼴, 버전 표시
i = s.index('<link rel="preconnect"'); j = s.index('<style>'); s = s[:i] + s[j:]
rep('<style>\n', '<style>\n' + ''.join('@font-face{font-family:"Barlow Semi Condensed";font-weight:%d;font-style:normal;font-display:swap;src:url(fonts/barlow-semi-condensed-latin-%d-normal.woff2) format("woff2")}\n' % (w, w) for w in (500, 600, 700)))
rep('--ui:"Gothic A1","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;', '--ui:"Apple SD Gothic Neo",system-ui,sans-serif;')
rep('--fig:"Barlow Semi Condensed","Gothic A1",system-ui,sans-serif;', '--fig:"Barlow Semi Condensed","Apple SD Gothic Neo",system-ui,sans-serif;')
assert len(re.findall(r'GoPause [0-9.]+ 웹', s)) == 2
s = re.sub(r'GoPause [0-9.]+ 웹', 'GoPause ' + v, s)
assert 'googleapis' not in s

# 맥 글꼴에서는 큐 추가 도구줄이 1~2px 넘쳐 세로 스크롤 막대가 생기므로 가로로만 넘기게 한다
rep('</style>', '.tools{overflow-y:hidden}\n</style>')

# 찾기(⌘F)는 막되 맥의 전체 화면 단축키(Control+⌘+F)는 메뉴로 넘긴다
rep('var k=e.key,c=e.ctrlKey||e.metaKey;', 'var k=e.key,c=e.ctrlKey!==e.metaKey;')

# 말: PC → 맥
rep("'이 브라우저에 저장됨'", "'이 맥에 저장됨'")
rep('"이 PC에 저장됨":"Saved on this PC"', '"이 맥에 저장됨":"Saved on this Mac"')
rep('. 이 PC 안에는 저장되었습니다.', '. 이 맥 안에는 저장되었습니다.', 2)
rep('It is still saved on this PC.', 'It is still saved on this Mac.')

# 맥에서 만든 한글 파일 이름은 자모가 풀려 있을 수 있어, 모아 쓴 이름으로 맞춘다(같은 곡이 두 번 등록되는 것 방지)
rep('function regFile(f){\n', "function regFile(f){\n  var nn=f.name.normalize('NFC');if(nn!==f.name)f=new File([f],nn,{type:f.type});\n")
rep("fetch('/api/lib/scan').then(function(r){return r.json()}).then(function(list){\n", "fetch('/api/lib/scan').then(function(r){return r.json()}).then(function(list){\n    list.forEach(function(x){x.name=x.name.normalize('NFC')});\n")

# 새 버전 안내: 맥용 파일(GoPause-MAC-v번호)이 들어 있는 릴리스만 알린다
rep("https://api.github.com/repos/issuuta/gopause/releases/latest'", "https://api.github.com/repos/issuuta/gopause/releases?per_page=30'")
rep("var m=j&&/^v?(\\d+\\.\\d+\\.\\d+)$/.exec(j.tag_name||'');if(!m||!newer(m[1],cur))return;",
    "var best='';(Array.isArray(j)?j:[]).forEach(function(x){var t=/^v?(\\d+\\.\\d+\\.\\d+)$/.exec(x&&x.tag_name||'');if(!t||x.draft||x.prerelease)return;"
    "if((x.assets||[]).some(function(a){return a.name.indexOf('GoPause-MAC-v'+t[1]+'.')===0})&&newer(t[1],best||cur))best=t[1]});if(!best)return;")
rep("b.textContent=_t('새 버전 ')+m[1]+' '+_t('받기');b.hidden=false;", "b.textContent=_t('새 버전 ')+best+' '+_t('받기');b.dataset.v=best;b.hidden=false;")
rep("api('/api/update/open','')", "api('/api/update/open?v='+encodeURIComponent($('#updBtn').dataset.v||''),'')")

open('app/index.html', 'w', encoding='utf-8').write(s)
print('app/index.html', v, len(s))
