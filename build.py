"""Build the offline notebook from the bundled components. Python 3.9+."""
from pathlib import Path
import json,base64,re,html,os
os.chdir(Path(__file__).resolve().parent)
def read(p):return Path(p).read_text(encoding='utf8')
def src(p):return read('src/'+p)
def dump(d):return json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def b64(b):return base64.b64encode(b).decode()
v=Path('vendor/blood-wasm')
version=json.loads((v/'package.json').read_text())['version']
lessons=[json.loads(f.read_text(encoding='utf8')) for f in sorted(Path('lessons').glob('M*.bloodnb'))]
assert [sum(c['type']=='code' for c in x['cells']) for x in lessons]==[6,5,5,5,4,5,5,7,9]
def pack(part):
    # Encode aligned chunks to bound Python's temporary memory. Replacing "<"
    # prevents an embedded closing script tag. Only the final chunk can be short.
    files=sorted((v/'data').glob(part+'.*.bin'),key=lambda p:int(p.name.split('.')[1]))
    assert files and all(f.stat().st_size % 4 == 0 for f in files[:-1])
    chunks=[]
    for f in files:
        with f.open('rb') as data:
            while chunk:=data.read(256*1024):
                chunks.append(base64.b85encode(chunk).replace(b'<',b'/'))
    return b''.join(chunks).decode('ascii')
def bundle(*files):return '\n'.join(re.sub('^import .*?;$','',read(v/'dist'/f),flags=re.M).replace('export ','') for f in files)
worker=src('worker.js').replace('/*ENGINE*/',bundle('compiler.js','download.js','core.js'))
app=src('app.js').replace('/*MARKDOWN*/',src('markdown.js')).replace('/*COURSE*/',src('course.js'))
licenses=['vendor/LICENSE',v/'LICENSE',*sorted((v/'blood-licenses').iterdir()),'licenses/Scala-upstream.txt']
parts=dict(LEAN=html.escape(read('examples/Booking.lean')),CSS=src('notebook.css')+read('vendor/lib/codemirror.css')+src('theme.css'),
 ICON='data:image/svg+xml;base64,'+b64(src('icon.svg').encode()),INITIAL=dump(lessons[0]),LESSONS=dump(lessons),VERSION=version,
 EDITOR=read('vendor/lib/codemirror.js')+'\n'+read('vendor/addon/edit/matchbrackets.js')+'\n'+src('mode.js'),
 ENGINE=src('engine.js'),WORKER=worker,APP=app,WASM=pack('wasm'),STD=pack('std'),
 LICENSES=html.escape('\n\n'.join(str(p)+'\n'+read(p) for p in licenses)))
for k in ['WORKER','APP','ENGINE','EDITOR']:assert '</script' not in parts[k].lower(),k
out=re.sub(r'@@([A-Z]+)@@',lambda m:parts[m[1]],src('shell.html'))
out=out.encode('utf8')
Path('index.html').write_bytes(out)
print('Built index.html', len(out))
