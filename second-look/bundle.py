"""Assemble the puzzle UI using the parent notebook's editor and Blood engine."""
from pathlib import Path
import json, re
from stories import map_with_stories

base = Path(__file__).resolve().parent
def read(name):
    return (base/name).read_text(encoding='utf8')

def assemble():
    files = sorted((base/'chapters').glob('*.blood'))
    assert len(files)==5
    solutions = json.dumps([read(f).strip() for f in files], ensure_ascii=False)
    mount = read('mount.js').replace('/*SOLUTIONS*/',solutions).replace('/*LESSONS*/','\n'.join(read(f.with_suffix('.js')) for f in files))
    app = read('app.js').replace('/*DIGIT_GAME*/',read('digits.js')).replace('/*MOUNT*/',mount)
    assert '</script' not in app.lower()
    parts = dict(VERSION='@@VERSION@@',MARK=read('mark.svg'), RAIL=read('rail.svg'), SIX=read('six.svg'),
                 MAP=map_with_stories(read('map.html')), WHY=read('why.html'),
                 TICKET=read('digits.svg'), DIGITS=read('digits.html'))
    body = re.sub(r'@@([A-Z]+)@@',lambda m:parts[m[1]],read('shell.html'))
    return body, read('style.css')+'\n'+read('chapters.css'), app
