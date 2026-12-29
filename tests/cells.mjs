import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {load,BLOOD} from '../vendor/blood-wasm/dist/direct.js';
const b=await load(), report=[];
const evaluate=src=>{let last;for(const q of src.split(/^\s*\/\/ %%\s*$/m)){if(!q.trim())continue;last=b.evaluate(q.trim());if(['error','failed'].includes(last.kind))break}return last};
for(const file of readdirSync('lessons').sort().filter(f=>f.endsWith('.bloodnb')&&(!process.argv[2]||new RegExp(process.argv[2]).test(f)))){
  const doc=JSON.parse(readFileSync('lessons/'+file));b.evaluate(':reset');
  function check(id,src,want,negative=false){
   let r=evaluate(src);const failed=['error','failed'].includes(r.kind),out=(r.kind==='pass'?'pass ':'')+r.text;
   let ok=negative?r.kind==='failed':!failed&&out.includes(want);
   console.log(id,ok?'OK':'FAIL',r.type_name,JSON.stringify(out).slice(0,680));report.push({id,ok,kind:r.kind,type:r.type_name,value:out});
  }
  for(const c of doc.cells){if(c.type==='code')check(c.id,c.source,c.expected)}
  const p=doc.practice;
  for(const source of ['starter','solution']){b.evaluate(':reset');check(file+'-'+source,p[source]+'\n// %%\n'+p.test,'pass Practice',source==='starter')}
}
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify({version:BLOOD,report},null,2));
if(report.some(r=>!r.ok))process.exitCode=1;
