"""Use the eight reviewed motivation stories in the course map."""
from pathlib import Path
import html, re

def map_with_stories(page):
    plan = Path(__file__).with_name('stories.md').read_text(encoding='utf8')
    stories = re.findall(r'<summary><strong>\d+\. (.*?)</strong> · (.*?)</summary>(.*?)</details>', plan, re.S)
    assert len(stories) == page.count('</li>') == 8
    for name,question,body in stories:
        def text(s):
            s=html.escape(s)
            s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
            return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
        pos=page.index('</li>',page.index('<li><b>'+name+'</b>'))
        section='<details class="mapwhy"><summary>Why this matters · '+text(question)+'</summary>'
        section+=''.join('<p>'+text(para)+'</p>' for para in body.strip().split('\n\n'))+'</details>'
        page=page[:pos]+section+page[pos:]
    return page
