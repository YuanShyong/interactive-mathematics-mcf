from pathlib import Path
import base64,re,json,sys
p=Path('mcf/src')
k=Path('node_modules/katex')
e=Path('editor')
def font(m):return 'url(data:font/woff2;base64,'+base64.b64encode((k/'dist'/m[1]).read_bytes()).decode()+') format("woff2")'
css=re.sub(r'url\((fonts/.*?\.woff2)\)[^}]+',font,(k/'dist/katex.min.css').read_text())
assert 'url(fonts' not in css
js=(k/'dist/katex.min.js').read_text()
data=json.loads((p/'content.json').read_text());data.setdefault('views',[])
payload=json.dumps(data,ensure_ascii=False).replace('<','\\u003c')
edit=(e/'layout.html').read_text()+'<script id="documentData" type="application/json">'+payload+'</script><script>/*'+(k/'LICENSE').read_text()+'*/\n'+js+'</script>'
src=(p/'shell.html').read_text().replace('@@models@@',(p/'models.html').read_text()).replace('<script>@@studio@@</script>','')
parts={'tour':(p/'tour.html').read_text(),'research':(p/'research.html').read_text(),'style':'<style>'+css+(p/'models.css').read_text()+(e/'style.css').read_text()+(p/'research.css').read_text()+(p/'tour.css').read_text()+'</style>','editor':edit}
for f in ['kernel','meshKernel','viewer']:parts[f]=(p/(f+'.js')).read_text()
parts['viewer']="'use strict';\nconst shellCopy=document.documentElement.cloneNode(true);\n"+(p/'diagnostics.js').read_text()+'\n'+(p/'research.js').read_text()+'\n'+(p/'rate-view.js').read_text()+'\n'+parts['viewer']+'\n'+(p/'models.js').read_text()+'\n'+(p/'model-view.js').read_text()+'\n'+(p/'tour.js').read_text()+'\n'+(p/'adapter.js').read_text()+'\n'+(e/'studio.js').read_text()
s=re.sub('@@(\\w+)@@',lambda m:parts[m[1]],src)
assert not re.search('[一-鿿]',s.replace(js,'')) and '@@' not in s.replace(js,'')
Path('mcf/index.html').write_text(s)
