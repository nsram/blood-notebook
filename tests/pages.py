"""Serve index.html at a project subpath, then disconnect and run a cell."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assert (root / '.nojekyll').is_file()
assert (root / 'index.html').stat().st_size < 50_000_000

class Project(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        # Model the project prefix even when the checkout is named "course".
        self.path = path.removeprefix('/blood-notebook')
        return super().translate_path(self.path)

handler = partial(Project, directory=str(root))
with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/blood-notebook/'
    browser=p.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
    page=browser.new_page()
    requests=[]
    page.on('request',lambda req:requests.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
    response=page.goto(url, timeout=90000)
    assert response.status==200 and page.url==url
    page.context.set_offline(True)
    page.evaluate('async()=>await window.initialization')
    assert page.locator('#modules button').count()==9
    page.locator('[data-action=run]').first.click()
    page.locator('#run-all:enabled').wait_for(state='attached',timeout=90000)
    assert 'Hello, Blood!' in page.locator('.cell-output .output-content').first.inner_text()
    assert requests==[url],requests
    browser.close()
    server.shutdown()
    print('Project root served index.html, then ran Blood offline with no asset requests.')
