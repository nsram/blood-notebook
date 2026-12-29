// Blood compiler worker. The build embeds the unmodified upstream connect/Core logic.
'use strict';
/*ENGINE*/
let blood;
async function unpack(data){
  const bytes = decode(data);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream,{headers:{'Content-Type':'application/wasm'}});
}
// Python b85 alphabet with slash substituted for the HTML delimiter.
function decode(s) {
  const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;/=>?@^_`{|}~';
  const digit=new Int16Array(128).fill(-1);
  for(let i=0;i<85;i++) digit[alphabet.charCodeAt(i)]=i;
  if(s.length%5===1) throw Error('Truncated notebook payload');
  const out=new Uint8Array(Math.floor(s.length*4/5));
  for(let i=0,w=0;i<s.length;i+=5){
    let value=0;
    const count=Math.min(5,s.length-i);
    for(let k=0;k<5;k++){
      const d=k<count ? digit[s.charCodeAt(i+k)] : 84;
      if(!(d>=0)) throw Error('Invalid notebook payload');
      value=value*85+d;
    }
    if(value>0xffffffff) throw Error('Invalid notebook block');
    for(let j=0;j<count-1;j++) out[w++]=value>>>(24-8*j);
  }
  return out;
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
