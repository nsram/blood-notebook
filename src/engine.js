// A local engine using the same asynchronous interface as the Scala notebook.
(()=>{
 'use strict';
 const item=id=>document.getElementById(id).textContent;
 const state=()=>window.dispatchEvent(new Event('blood-state'));
 const status=detail=>window.dispatchEvent(new CustomEvent('blood-status',{detail}));
 let worker, pending, prefix=[], serial=0;
 const engine={
  ready:false,busy:false,offline:true,
  async start(){
    const ticket=++serial;
    this.ready=false;state();status('Loading Blood…');
    if(!window.Worker||!window.WebAssembly||!window.DecompressionStream)throw Error('Use a current version of Chrome, Edge, Firefox or Safari with WebAssembly and gzip support.');
    const url=URL.createObjectURL(new Blob([item('worker-src')],{type:'text/javascript'}));
    worker=new Worker(url);URL.revokeObjectURL(url);
    const fail=reason=>{
      if(ticket!==serial)return;
      this.ready=false;prefix=[];worker.terminate();
      status('Restart needed');state();
      if(pending){pending.reject(Error(reason));pending=null}
    };
    worker.onerror=e=>{e.preventDefault();fail(e.message||'Could not start Blood. Use Restart to try again.')};
    worker.onmessage=({data})=>{
      if(ticket!==serial)return;
      if(data.fatal){fail(data.fatal);return}
      if(pending){pending.resolve(data.result||data);pending=null}
    };
    await this.ask({boot:true,wasm:item('wasm'),std:item('stdlib')});
    if(ticket===serial){this.ready=true;status('Ready');state()}
  },
  ask(data){
    if(pending)throw Error('A cell is still running.');
    return new Promise((resolve,reject)=>{pending={resolve,reject};worker.postMessage(data)});
  },
  reset(){prefix=[];if(this.ready&&!this.busy)status('Ready')},
  async stop(){
    serial++; worker?.terminate();
    if(pending){pending.reject(Error('Stopped.'));pending=null}
    this.busy=false;this.ready=false;prefix=[];state();
    return this.start();
  },
  async run(cells,target,all,onCell){
    if(!this.ready||this.busy)return;
    const before=performance.now(),ticket=serial;
    this.busy=true;state();
    const keys=cells.map(c=>[c.id,c.source].join('\x00'));
    const reuse=!all&&prefix.length>0&&prefix.length<=target&&prefix.every((p,i)=>keys[i]===p);
    const begin=reuse?prefix.length:0;
    const finish=(ok,cell)=>({ok,cell,reused:reuse,milliseconds:performance.now()-before});
    try{
      if(!reuse){prefix=[];await this.ask({code:':reset'})}
      for(let i=begin;i<=target;i++){
        status('Running '+(i+1)+' / '+(target+1));
        const events=[], c=cells[i];
        const messages=c.source.split(/^\s*\/\/ %%\s*$/m).map(s=>s.trim()).filter(Boolean);
        let error='';
        for(const code of messages){
          const ans=await this.ask({code});
          if(ans.printed)events.push({kind:'stdout',text:ans.printed});
          if(['failed','error'].includes(ans.kind)){error=ans.text||'Evaluation failed.';break}
          if(ans.kind==='value')events.push({kind:'value',type:ans.type_name,text:ans.text});
          else if(ans.kind!=='quiet')events.push({kind:ans.kind,text:ans.text});
          else if(!ans.printed)events.push({kind:'quiet',text:'Binding or statement evaluated.'});
        }
        if(ticket!==serial)throw Error('Stopped.');
        onCell({id:c.id,index:i,events,error,ok:!error});
        if(error){prefix=[];return finish(false,i)}
        prefix.push(keys[i]);
      }
      return finish(true,target);
    }catch(e){prefix=[];throw e}
    finally{if(ticket===serial){this.busy=false;state()}}
  }
 };
 window.BloodEngine=engine;
})();
