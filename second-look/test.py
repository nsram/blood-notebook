import os,sys,time,pathlib,math,tempfile
os.chdir(pathlib.Path(__file__).resolve().parent.parent)
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or os.getenv('CHROME'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(offline=True,viewport={'width':1320,'height':910})
 errs=[];net=[]
 def error(e):
  print(e);errs.append(str(e))
 p.on("pageerror",error)
 p.on("console",lambda m:print('ERROR',m.text[:200]) if m.type=='error' else None)
 p.on('request',lambda r:net.append(r.url[:50]) if r.url.startswith('http') else None)
 def snap(n):
  p.screenshot(path=f'{tempfile.gettempdir()}/{n}.png',full_page=True)
 def c(x):
  p.locator('#'+x).click(timeout=4500)
 def text(x):
  return p.locator('#'+x).inner_text()
 p.goto(pathlib.Path('index.html').resolve().as_uri()+'#puzzle-01',timeout=40000)
 def check():
  print(text('noteTitle'),text('note'),text('testTitle'),text('errors')[:350])
 def run():
  t=time.time()
  p.locator('button#run:enabled').wait_for(state='visible',timeout=50000)
  c('run')
  p.locator('button#run:enabled').wait_for(state='visible',timeout=52000)
  print('time',time.time()-t)
  check()
 def add(x):
  p.locator(f'[data-add="{x}"]').click()
 print('started',text('title'),errs)
 assert text('title')=='Digits in a mirror'
 snap('first')
 c('why2 > summary');c('ticket2');c('ticket1');assert 'printed' in text('clerk')
 c('why2 > summary');c('sum');c('sum');c('sum');assert 'met' in text('noteTitle')
 c('undo2');c('append');assert 'reversed' in text('noteTitle')
 c('newNumber');c('demo');c('demo');c('demo');assert '501' in text('note')
 p.locator('#number').fill('0');c('loadNumber');c('append');assert 'reversed' in text('noteTitle')
 p.locator('#number').fill('0110');c('loadNumber');assert 'leading' in text('range')
 p.locator('#number').fill('120');c('loadNumber')
 c('s1');run();snap('digitscode');assert 'digit sum' in text('noteTitle')
 c('demo');run();assert 'all fit' in text('noteTitle')
 c('next');c('choice0');c('choice2');c('choice1');assert 'disagree' in text('noteTitle')
 c('next');assert text('title')=='The return trip'
 c('map');assert p.locator('.mapwhy').count()==8
 for i in range(8):
  story=p.locator('.mapwhy').nth(i);story.locator('summary').click()
  assert story.locator('p').first.is_visible()
  story.locator('summary').click()
 c('close')
 c('why0 > summary')
 for n in ['1','3','2']: c('lift'+n)
 assert 'Two breakdowns' in text('crew')
 snap('why0')
 c('why0 > summary')
 add('B');print(text('noteTitle'));c('undo0');add('C');print(text('noteTitle'));c('undo0');add('A');snap('firstplay')
 assert 'A A B A' in text('evidence')
 c('s1');run();snap('firstcode')
 assert 'each station once' in text('noteTitle')
 c('demo');run();snap('firstfixed')
 assert 'all fit' in text('noteTitle')
 c('undoEdit');assert 'contains' in text('edit')
 c('demo');c('next');c('choice0');print(text('noteTitle'));c('choice1');print(text('noteTitle'));snap('stamps');c('next')
 snap('second')
 c('why1 > summary')
 for n in ['3','1','2']: c('cafe'+n)
 assert '$12' in text('books')
 c('why1 > summary')
 c('take2');print(text('noteTitle'));c('undo1');c('take1');c('take0');c('take0');c('take1');print(text('noteTitle'));assert 'Every tile' in text('noteTitle')
 c('s1');run();snap('secondcode')
 assert 'tile missing' in text('noteTitle')
 c('demo');run();snap('secondfixed');assert 'all fit' in text('noteTitle')
 c('s2');c('choice0');print(text('noteTitle'));c('choice2');print(text('noteTitle'));snap('twist')
 for i in [3,4,5,6,7]:
  c('p'+str(i));print('PUZZLE',i+1,text('title'))
  c('why'+str(i)+' > summary')
  for j in range(1,p.locator('#why'+str(i)+' button').count()+1):
   c(f'story{i}b{j}');assert len(text('story'+str(i)+'note'))>12
  c('why'+str(i)+' > summary')
  c('hint');c('hint');assert p.locator('#extra').is_visible()
  if i==3:
   c('demo');assert 'Visit file' in text('noteTitle')
   c('reveal');assert text('pathA').startswith('practice/') and text('pathB').startswith('live/')
   c('swap');assert text('pathA').startswith('live/')
   c('leaf3');assert text('pathA')==text('pathB')
   c('leaf1');assert text('pathA')=='No match'
   c('treeReset');c('reveal')
   c('reflect > summary');p.locator('#journal').fill('Two paths. One name.');c('bookmark')
  if i==4:
   c('include');c('skip');c('again');c('skip');c('include')
   assert 'Same count' in text('noteTitle')
   for n in range(5,21):
    p.locator('#size').evaluate('(el,n)=>{el.value=n;el.dispatchEvent(new Event("input"))}',n)
    assert int(text('committees').replace(',',''))==math.comb(n,n//2)
   assert text('calls')=='369,511' and text('distinct')=='120'
  if i==5:
   c('send3');assert text('live6')=='3 s' and text('all6')=='9 s'
   c('undo6');assert text('live6')=='9 s';c('demo')
  if i==6:
   c('five7');assert '(0, 5)' in text('position')
   c('diag');c('five7');c('back7');assert '(1, 1)' in text('position')
   c('cell11');assert 'reached' in text('noteTitle')
  if i==7:
   for turn in [0,1,0,1]:c('clerk'+str(turn))
   assert text('issued')=='2 tickets'
   c('safe');assert text('issued')=='1 ticket'
   c('board7 details > summary');assert '0 of 20' in text('compare8')
   c('safe');assert '18 of 20' in text('compare8')
   c('order8_0');assert text('issued')=='1 ticket';c('unmove')
   c('board7 details > summary');c('clear8')
  snap(f'board{i+1}')
  c('s1');run();assert 'Compare your output' in text('testTitle')
  if i==7:assert '18 of 20' in text('note')
  c('hint');c('demo');run()
  assert 'all fit' in text('noteTitle')
  expected=[13,10,8,12,69][i-3]
  assert text('testTitle')==f'All {expected} examples agree'
  snap(f'repair{i+1}')
  c('next');c('hint')
  for opt in range(3):c('choice'+str(opt))
  c('demo');assert text('noteLabel').lower()=='a worked example'
  c('next')
  assert text('kicker').startswith('0'+str(i+2 if i<7 else 1))
 c('p0');c('s1');assert 'contains' not in text('edit')
 c('s0');p.goto(pathlib.Path('index.html').resolve().as_uri()+'#puzzle-01');p.reload()
 p.set_viewport_size({'width':393,'height':852})
 c('map');assert '★' in text('go3');c('go3');c('reflect > summary');assert p.locator('#journal').input_value()=='Two paths. One name.'
 c('s1');assert 'first(left)' in text('edit')
 c('p2');snap('smalldigits');c('p0');assert 'A A B A' in text('evidence')
 c('why0 > summary');c('lift1');snap('phone')
 assert p.locator('body').evaluate('(e)=>e.scrollWidth')==393
 c('p1');c('why1 > summary');c('cafe2');snap('phone2');c('s1')
 assert 'out.push(b[j])' in text('edit')
 snap('phonecode')
 print('mobile width',p.locator('body').evaluate('(e)=>e.scrollWidth'))
 for width in [320,393,1024,1280]:
  p.set_viewport_size({'width':width,'height':850})
  for i in range(8):
   c('p'+str(i))
   assert p.locator('body').evaluate('(e)=>e.scrollWidth')<=width,(width,i)
   c('s2');c('demo')
   assert p.locator('body').evaluate('(e)=>e.scrollWidth')<=width,(width,i)
  print('Layout passed',width)
 print('issues',net,errs)
 assert not errs and not net
 b.close()
