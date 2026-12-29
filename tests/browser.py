"""Offline application tests. Run after build.py with Playwright and a Chromium installation."""
import os,json,sys,time,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
doc=root/'Blood-Notebook.html'
browser_name=os.getenv('BROWSER','chromium')
def test(p):
    opts={}
    if os.getenv('CHROME'):opts['executable_path']=os.environ['CHROME']
    browser=getattr(p,browser_name).launch(**opts)
    context=browser.new_context(offline=True,accept_downloads=True,viewport={'width':1370,'height':895})
    page=context.new_page()
    page.set_default_timeout(90000)
    errors=[]; requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('https:', 'http:')) else None)
    def load(file):
        started=time.monotonic()
        page.goto(file.as_uri())
        page.evaluate('async()=>{await window.initialization}')
        assert page.evaluate('BloodEngine.ready')
        print('Open to ready (ms)',round((time.monotonic()-started)*1000),flush=True)
    def wait():
        page.locator('#run-all:enabled').wait_for(state='attached')
    def runAll():
        page.locator('#run-all').click()
        wait()
        values=page.evaluate('notebookApp.outputs')
        assert len(values)==page.locator('.cell.code').count() and all(v['ok'] and not v.get('stale') for _,v in values),str(values)[-560:]
        return values
    def module(n):
        page.locator(f'#modules [data-module="{n}"]').click()
        assert page.evaluate('notebookApp.notebook.module')==n
    def snap(name):
        if os.getenv('CAPTURES'):page.screenshot(path=os.environ['CAPTURES']+'/'+name+'.png')
    load(doc)
    print(browser.version, 'opened offline',flush=True)
    if 'core' in sys.argv or len(sys.argv)==1:
        expected=json.loads((root/'tests/verification.json').read_text(encoding='utf8'))
        expected={x['id']:x for x in expected['report']}
        for i in range(1,10):
            module(i)
            outputs=runAll()
            for key,r in outputs:
                v=r['events'][-1];loc=expected[key]
                if v['kind']=='value':assert loc['type']==v['type'], (v,loc)
                assert loc['kind']==v['kind'] and loc['value']==('pass ' if v['kind']=='pass' else '')+v['text'], (v,loc)
            print('Module',i,len(outputs),'passed',flush=True)
            if i==1:snap('run')
            assert page.evaluate("document.getElementById('notebook-title').scrollWidth <= document.getElementById('notebook-title').clientWidth+1")
            answer=json.loads((root/'lessons'/f'M{i:02}.bloodnb').read_text(encoding='utf8'))['review']['correct']
            choices=page.locator('.review button')
            choices.nth((answer+1)%3).click()
            assert 'Try again' in page.locator('.review [role=status]').inner_text()
            choices.nth(answer).click()
            assert 'Correct.' in page.locator('.review [role=status]').inner_text()
            if i==6:snap('review')
            if i==8:
                slider=page.locator('#divider')
                slider.scroll_into_view_if_needed()
                slider.press('ArrowRight')
                assert '12.5' in page.locator('.plot output').inner_text()
                snap('split')
                print('Interactive split checked',flush=True)
        steps=page.locator('.trace-buttons button')
        steps.last.click()
        assert '0 → 1 → 2 → 3' in page.locator('.booking .path').first.inner_text()
        assert '0 → 1 → 2 → 2' in page.locator('.booking .path').last.inner_text()
        assert steps.first.is_disabled()
        steps.nth(2).click()
        steps.nth(1).click()
        assert '0 → 1 → 2 → 1' in page.locator('.booking .path').first.inner_text()
        steps.nth(3).click()
        steps.last.click()
        snap('paths')
        page.locator('#check-work').click();wait()
        assert 'assertion' in page.locator('#feedback').inner_text()
        page.locator('#practice details').last.locator('summary').click()
        page.locator('#use-solution').click()
        page.locator('#check-work').click();wait()
        assert 'passed' in page.locator('#feedback').inner_text()
        print('Path explorer and practice 9 checked',flush=True)
    if 'ux' in sys.argv or len(sys.argv)==1:
        module(1)
        page.locator('#check-work').click();wait()
        assert 'assertion' in page.locator('#feedback').inner_text()
        page.locator('#practice details').last.locator('summary').click()
        page.locator('#use-solution').click()
        page.locator('#check-work').click();wait()
        assert 'passed' in page.locator('#feedback').inner_text()
        snap('practice')
        print('Practice checked',flush=True)
        page.locator('#new-notebook').click()
        page.locator('#add-code').click()
        keys=page.evaluate('notebookApp.notebook.cells.map(c=>c.id)')
        def write(i,src):page.evaluate('([k,s])=>notebookApp.setSource(k,s)',[keys[i],src])
        def run():
            page.locator('[data-action=run]').last.click(); wait()
            return page.locator('.cell-output .output-content').last.inner_text()
        write(0,'fn double(x: i64) -> i64 { x + x }')
        write(1,'double(double(3))')
        assert '12' in run()
        print('First pair',page.locator('#timing-detail').text_content(),flush=True)
        assert '12' in run()
        print('Repeat pair',page.locator('#timing-detail').text_content(),flush=True)
        write(0,'fn double(x: i64) -> i64 { x + x + x }')
        assert page.locator('.cell-run-state').last.inner_text()=='Stale'
        assert '27' in run()
        print('Edited pair',page.locator('#timing-detail').text_content(),flush=True)
        write(1,'double("three")')
        assert 'type_mismatch' in run()
        write(1,'double(4)')
        assert '12' in run()
        print('Replay, edit and recovery checked',flush=True)
        write(1,'loop { continue }')
        page.locator('[data-action=run]').last.click()
        page.locator('#stop-runtime.is-stopping').click()
        wait()
        assert 'loop' in page.evaluate('notebookApp.notebook.cells[1].source')
        write(1,'double(5)')
        assert '15' in run()
        print('Stop and restart checked',flush=True)
        with tempfile.TemporaryDirectory() as temp:
            file=Path(temp)/'edited.bloodnb'
            with page.expect_download() as d:page.locator('#download-notebook').click()
            d.value.save_as(file)
            assert json.loads(file.read_text(encoding='utf8'))['cells'][1]['source']=='double(5)'
            page.locator('#new-notebook').click()
            page.locator('#import-file').set_input_files(str(file))
            page.locator('.cell.code').nth(1).wait_for()
            assert page.evaluate('notebookApp.outputs')==[]
            assert '15' in run()
            print('Save and open checked',flush=True)
            out=Path(temp)/'export.html'
            with page.expect_download() as d:page.locator('#export-html').click()
            d.value.save_as(out)
            load(out)
            assert '15' in run()
            write(1,'double(6)')
            assert '18' in run()
            load(out)
            assert page.evaluate('notebookApp.notebook.cells[1].source')=='double(6)'
            print('Export, offline re-edit and autosave checked',flush=True)
        module(8)
        page.set_viewport_size({'width':390,'height':850})
        page.wait_for_timeout(300)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        snap('phone')
    assert not errors,errors
    assert not requests,requests
    print('No network requests or page errors',flush=True)
    browser.close()
with sync_playwright() as p:test(p)
