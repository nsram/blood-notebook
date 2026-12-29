"""Check the rendered histories, interview times, search, and mobile layout offline."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(**({'executable_path':os.getenv('CHROME')} if os.getenv('CHROME') else {}))
    page=browser.new_page(offline=True,viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
    page.goto((root/'Blood-Notebook.html').as_uri())
    page.evaluate('async()=>{await window.initialization}')
    for n in range(1,10):
        page.locator(f'#modules [data-module="{n}"]').click()
        h=json.loads((root/'lessons'/f'M{n:02}.bloodnb').read_text(encoding='utf8'))['history']
        assert not page.locator('#history details').evaluate('d=>d.open')
        page.locator('#history summary').click()
        assert page.locator('#history li').count()==len(h['steps'])
        assert page.locator('#history li a').count()>=len(h['steps'])
        a=page.locator('#history .sources a').evaluate_all('as=>as.map(a=>a.href)')
        assert a[0].endswith('t='+str(h['seconds'])+'s')
        assert '#L'+str(h['line'])+'-' in a[1] and a[2].endswith('#lesson-'+str(h['lesson']))
        assert page.locator('#history a').evaluate_all('as=>as.every(a=>a.protocol==="https:" && a.target==="_blank")')
        assert len(a)==3*(1+len(h.get('also',[])))
        for offset,part in enumerate(h.get('also',[]),1):
            i=3*offset
            assert a[i].endswith('t='+str(part['seconds'])+'s')
            assert '#L'+str(part['line'])+'-' in a[i+1]
            assert a[i+2].endswith('#lesson-'+str(part['lesson']))
        if n==1 and os.getenv('CAPTURES'):
            page.locator('#history').screenshot(path=os.environ['CAPTURES']+'/chapter.png')
        page.set_viewport_size({'width':390,'height':850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.set_viewport_size({'width':1280,'height':900})
        print('History',n,'passed',flush=True)
    import tempfile
    page.locator('#lean-lab summary').click()
    proof=(root/'examples/Booking.lean').read_bytes()
    assert page.locator('#lean-source').text_content().encode()==proof
    with tempfile.TemporaryDirectory() as folder:
        with page.expect_download() as event:page.locator('#lean-save').click()
        saved=Path(folder)/'Booking.lean'
        event.value.save_as(saved)
        assert saved.read_bytes()==proof
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Lean proof source and download match')
    for term,expected in [('Lean · A proof',[9]),('Haskell',[6,9]),('Unison',[1]),('ZIO',[6,7,9])]:
        page.locator('#search').fill(term)
        assert page.locator('#modules button').evaluate_all("bs=>bs.map(b=>Number(b.dataset.module))")==expected
    print('Haskell, Unison and ZIO search and timestamp checks passed')
    page.locator('#search').fill('Odersky')
    assert page.locator('#modules button').count()==1
    page.locator('#modules button').click()
    assert page.evaluate('notebookApp.notebook.module')==6
    page.locator('#new-notebook').click()
    assert page.locator('#history details').count()==0 and page.locator('#lean-lab').is_hidden()
    assert not errors,errors
    browser.close()
    print('Search, blank notebook, offline and mobile checks passed')
