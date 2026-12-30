"""Exercise both directions under a project prefix and without a server."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
doc=(root/'index.html').read_text(encoding='utf8')
for part in ['worker-src','wasm','stdlib']:
 assert doc.count(f'<script id="{part}"')==1
assert (root/'second-look/index.html').stat().st_size<1024
with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root.parent))) as server,sync_playwright() as w:
 Thread(target=server.serve_forever,daemon=True).start()
 b=w.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
 page=b.new_page()
 page.set_default_timeout(6000)
 errors=[]; requests=[]
 page.on('pageerror',lambda e:(print(e,e.stack),errors.append(e)))
 page.on('request',lambda r:requests.append(r.url))
 site=f'http://127.0.0.1:{server.server_port}/{root.name}/'
 page.goto(site+'second-look/#puzzle-04',timeout=90000)
 page.wait_for_url(site+'#puzzle-04',timeout=35000)
 page.locator('#board3').wait_for()
 page.evaluate('()=>window.initialization')
 page.context.set_offline(True)
 page.evaluate('window.oneEngine=BloodEngine')
 print('Deep link:',page.title())
 assert not page.evaluate("[...document.querySelectorAll('[id]')].map(x=>x.id).filter((x,i,a)=>a.indexOf(x)!==i)")
 def route(dest):
  page.evaluate('d=>location.hash=d',dest)
  if dest.startswith('module'):
   page.wait_for_function('i=>!document.getElementById("book-view").hidden && notebookApp.notebook.module===i',arg=int(dest[-2:]))
  else:page.locator('#puzzles button[aria-pressed=true]').filter(has_text=dest[-2:]).wait_for()
 def follow(box,dest):
  page.locator(f'#{box} a[href="#{dest}"]').click()
  page.locator('#book-view' if dest.startswith('module') else '#puzzle-view').wait_for()
 def click(q):page.locator(q).click()
 click('#s1');click('#demo');click('#run')
 page.locator('#run:enabled').wait_for(timeout=60000)
 assert 'All 13' in page.locator('#testTitle').inner_text()
 follow('related-notes','module-05')
 assert page.evaluate('notebookApp.notebook.module')==5
 page.go_back()
 page.locator('#board3').wait_for()
 before=len(requests)
 seen=set();pairs=0
 for i in range(1,10):
  module=f'module-{i:02}'
  route(module)
  ids=page.locator('#related-puzzles a').evaluate_all('a=>a.map(v=>v.hash.slice(1))')
  assert ids
  for dest in ids:
   follow('related-puzzles',dest)
   assert page.locator('#puzzles [aria-pressed=true]').inner_text()==dest[-2:]
   seen.add(dest);pairs+=1
   follow('related-notes',module)
   assert page.evaluate('notebookApp.notebook.module')==i
 print('Pairs',pairs, 'puzzles',len(seen))
 assert len(seen)==8 and len(requests)==before and page.evaluate('oneEngine===BloodEngine')
 route('module-01')
 click('[data-action=run] >> nth=0');page.locator('#run-all:enabled').wait_for(timeout=60000)
 assert 'Hello, Blood!' in page.locator('.cell-output .output-content').first.inner_text()
 print('Offline round trips and both views passed')
 page.goto((root/'index.html').as_uri()+'#module-09',timeout=90000)
 page.locator('#related-puzzles a[href="#puzzle-08"]').wait_for()
 follow('related-puzzles','puzzle-08')
 follow('related-notes','module-09')
 assert not errors
 print('Local HTML passed')
 b.close()
