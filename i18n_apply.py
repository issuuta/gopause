# web-source.html 의 다국어 블록(I18N)을 i18n_en.py 사전으로 다시 채운다. 여러 번 실행해도 안전.
import json,re,sys
sys.path.insert(0,'.')
from i18n_en import JS,HTML
d=dict(HTML);d.update(JS)
p='web-source.html';s=open(p).read()
blk='/*I18N-BEGIN*/var I18N={en:'+json.dumps(d,ensure_ascii=False,separators=(',',':'))+'};/*I18N-END*/'
assert '/*I18N-BEGIN*/' in s
s=re.sub(r'/\*I18N-BEGIN\*/.*?/\*I18N-END\*/',lambda m:blk,s,flags=re.S)
open(p,'w').write(s)
print('ok',len(d))
