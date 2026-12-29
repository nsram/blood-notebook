// Use the actual embedded worker decoder and compare each result with the npm files.
import {readFileSync,readdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {runInNewContext} from 'node:vm';
const html=readFileSync('index.html','utf8');
const section=id=>{
  const tag='<script id="'+id+'" type="text/plain">';
  const start=html.indexOf(tag);
  assert(start>=0);
  return html.slice(start+tag.length,html.indexOf('</script>',start));
};
const worker=section('worker-src');
const decode=runInNewContext(worker.slice(worker.indexOf('function decode(s)'),worker.indexOf('onmessage=async'))+'\ndecode');
const dir='vendor/blood-wasm/data/';
for(const [id,part] of [['wasm','wasm'],['stdlib','std']]){
  const chunks=readdirSync(dir).filter(n=>n.startsWith(part+'.')&&n.endsWith('.bin')).sort((a,b)=>+a.split('.')[1]-b.split('.')[1]);
  const expected=Buffer.concat(chunks.map(n=>readFileSync(dir+n)));
  assert(Buffer.from(decode(section(id))).equals(expected),id);
  console.log(id,expected.length,'bytes match');
}
