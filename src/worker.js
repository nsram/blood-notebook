// Blood compiler worker. The build embeds the unmodified upstream connect/Core logic.
'use strict';
/*ENGINE*/
let blood;
async function unpack(data){
  const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : decode(data);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream,{headers:{'Content-Type':'application/wasm'}});
}
function decode(s) {
  const out = new Uint8Array(s.length*3/4); let w=0;
  for (let p=0;p<s.length;p+=65536) {
    const a=atob(s.slice(p,p+65536));
    for(let j=0;j<a.length;j++)out[w++]=a.charCodeAt(j);
  }
  return out.subarray(0,w);
}
onmessage=async ({data})=>{
  try{
    if(data.boot){
      const [module,lib]=await Promise.all([
        unpack(data.wasm).then(r=>WebAssembly.compileStreaming(r)),
        unpack(data.std).then(r=>r.arrayBuffer())]);
      blood=await Core.start(module,new Uint8Array(lib));
      postMessage({ready:true});
    }else{
      const result=blood.evaluate(data.code);
      delete result.names;
      postMessage({result});
    }
  }catch(err){postMessage({fatal:String(err.message||err)})}
};
