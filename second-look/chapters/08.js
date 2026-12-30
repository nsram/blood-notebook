(()=>{
 let moves=[],fixed=false,mem;
 const names=['A','B'],verbs=['Check','Confirm','Mark'];
 const label=s=>s.map(x=>names[x]).join(' ');
 function simulate(list,safe){
  const phase=[0,0],ok=[false,false],tickets=[false,false],report=[];
  let free=true;
  for(const i of list){
   let desc='';
   if(phase[i]===0){
    ok[i]=free;desc=free?'saw a free seat':'saw a sold seat';
   }else if(phase[i]===1){
    if(ok[i]&&(!safe||free)){
     tickets[i]=true;if(safe)free=false;
     desc=safe?'claimed and confirmed':'sent a confirmation';
    }else desc='did not issue a ticket';
   }else{
    if(tickets[i])free=false;
    desc=tickets[i]?(safe?'recorded the receipt':'marked the seat sold'):'closed the request';
   }
   report.push(names[i]+' · '+desc);phase[i]++;
  }
  return {phase,tickets,report,free,n:tickets.filter(Boolean).length}
 }
 const schedules=[],prefixes=[];
 function generate(a,b,list){
  if(!a&&!b)schedules.push(list);else prefixes.push(list);
  if(a)generate(a-1,b,[...list,0]);if(b)generate(a,b-1,[...list,1]);
 }
 generate(3,3,[]);prefixes.sort((a,b)=>a.length-b.length);
 function render(){
  clearHint();const r=simulate(moves,fixed);
  for(const i of [0,1]){
   const b=$('clerk'+i);b.disabled=r.phase[i]===3;
   b.textContent=names[i]+' · '+(verbs[r.phase[i]]||'Done');
   for(let j=0;j<3;j++){
    const slot=$('move'+i+j);slot.classList.toggle('ran',r.phase[i]>j);
    slot.classList.toggle('waiting',r.phase[i]===j);slot.textContent=verbs[j];
   }
  }
  $('unmove').disabled=!moves.length;const outcomes=schedules.map(a=>simulate(a,fixed).n);
  set('compare8',outcomes.filter(x=>x>1).length+' of 20 complete orders double-book');
  outcomes.forEach((n,k)=>{
    const el=$('order8_'+k);
    el.classList.toggle('conflict',n>1);el.setAttribute('aria-pressed',equal(schedules[k],moves));
    el.textContent=schedules[k].map(i=>names[i]).join('')+' · '+n;
    el.title=label(schedules[k])+' gives '+n+(n===1?' ticket':' tickets');
  });
  set('available',r.free?'Free':'Sold');set('issued',r.n+' ticket'+(r.n===1?'':'s'));
  set('schedule',label(moves)||'No actions yet');
  set('explain8',r.report.at(-1)||'Choose either clerk to begin.');press('safe',fixed);
  set('safe',fixed?'Use separate steps':'Replay with claim + confirm');
  set('method8',fixed?'Claim and confirm together':'Check, confirm, then mark');
  if(!fixed&&r.n===2&&(!Array.isArray(mem.get())||moves.length<mem.get().length))mem.keep([...moves]);
  if(fixed){
   const prior=simulate(moves,false);
   note('Same order, different rule.',prior.n===2?'The first confirmation also took the seat. The next clerk could no longer claim it. Would a restart remember this promise?':'Confirm now checks and takes the seat in one indivisible move. The later Mark step records a receipt. Continue the schedule or compare with separate steps.','Replay');
  }else if(r.n===2){
   note('Two promises for seat 12A.',r.free?'The display still reads Free because nobody marked the seat. Finish the moves or replay the same actions with the repair.':'The display says Sold. A check of that final word alone would miss the second ticket. Replay with a claim at confirmation.','A useful failure');
  }else if(r.phase.every(x=>x===3)){
   note('One ticket this time.','The second clerk saw a sold seat. Try a different order. Can both clerks look before either marks it sold?','One safe schedule');
  }else if(r.phase.every(x=>x>0)&&r.free){
   note('Two clerks saw “Free.”','Each is allowed to rely on that first observation. Try letting both send a confirmation.','An opening');
  }else note('You control the timing.','You can take a turn for either clerk. The steps within each clerk’s request stay in order. Try to send two confirmations. Undo any move.','Your move');
  evidence()
 }
 function move(i){if(simulate(moves,fixed).phase[i]<3){moves.push(i);render()}}
 function demo(){
  const path=[0,1,0,1,0,1];
  if(moves.length===6||moves.some((x,i)=>path[i]!==x))moves=[];
  move(path[moves.length]);
 }
 function good(v){return Array.isArray(v)&&v.length<=6&&v.every(i=>i===0||i===1)&&names.every((_,i)=>v.filter(x=>x===i).length<=3)}
 register({
  title:'The last seat',topic:'Concurrency',sub:'Two clerks. One seat. Both passengers have confirmations, and the screen says “Sold.” Can you replay the mistake?',
  art:`<g transform="rotate(-10 210 70)"><rect x="80" y="24" width="210" height="84" rx="12" fill="#216652"/><path d="M235 24v84" stroke="#f4dfba" stroke-dasharray="5 4" stroke-width="3"/><text x="107" y="73" fill="#fff" font-size="36" font-family="monospace">12A</text></g><g transform="rotate(10 255 78)"><rect x="158" y="42" width="194" height="78" rx="12" fill="#b53d51"/><path d="M292 42v78" stroke="#f6d5a3" stroke-dasharray="5 4" stroke-width="3"/><text x="181" y="94" fill="#fff4d3" font-size="36" font-family="monospace">12A</text><path d="M304 65v30m6-30v30m9-30v30m5-30v30m8-30v30" stroke="white" stroke-width="3"/></g>`,
  why:{title:'How did two passengers get seat 12A?',head:'Both passengers have a receipt.',text:'A booking screen has one flag for seat 12A, free or sold. Each clerk reads it, sends a confirmation if the seat looked free, then marks it sold.',ask:'What would reveal a double booking?',answers:[['Final seat flag','The flag reads Sold after one sale or two. What else can we count?'],['Confirmations for 12A','Two distinct passengers with active confirmations reveal the problem, even if the flag looks right.']]},
  board:`<h2>Sell one seat twice.</h2><p>Take the next step for A or B. Each clerk follows the same three steps. The original rule trusts the result of Check until the end.</p>
  <div class="dispatch"><div class="small" id="method8"></div>
  ${[0,1].map(i=>`<div class="schedule"><button id="clerk${i}"></button>${verbs.map((v,j)=>`<span id="move${i}${j}">${v}</span>`).join('')}</div>`).join('')}</div>
  <div class="readout"><div>Seat 12A<strong id="available"></strong></div><div>Confirmations<strong id="issued"></strong></div><div>Order<strong id="schedule"></strong></div></div>
  <div id="explain8" role="status"></div><div class="controls"><button id="safe">Replay with claim + confirm</button><div class="chips"><button id="unmove" class="plain">Undo</button><button id="clear8" class="plain">Reset</button></div></div>
  <details class="in"><summary>Compare all 20 orders</summary><p id="compare8"></p><p>Each letter gives a clerk one turn. The number is the final ticket count. Pick an order to replay it, then switch the rule.</p><div id="orders8"></div></details>`,
  mount(m){mem=m;schedules.forEach((a,k)=>{
   const el=document.createElement('button');el.id='order8_'+k;
   el.onclick=()=>{moves=a.slice();render()};$('orders8').append(el);
  });for(let i of [0,1])click('clerk'+i,()=>move(i));click('unmove',()=>{moves.pop();render()});click('clear8',()=>{moves=[];fixed=false;render()});click('safe',()=>{fixed=!fixed;render()})},
  play:render,demo,evidence:()=>good(mem.get())?'Saved double booking · '+label(mem.get()):'A double booking becomes a test you can replay.',
  scalar:true,alter:code=>code.replace('saw_free[i] && free','saw_free[i]').replace('                free = false\n',''),
  tests(){
   const list=[...prefixes,...schedules],v=mem.get();
   const i=list.findIndex(a=>equal(a,v));if(i>0)list.unshift(...list.splice(i,1));
   return list.map(a=>({call:'tickets('+JSON.stringify(a)+')',label:label(a)||'Before either clerk acts',complete:a.length===6,
    want:names.some((_,i)=>a.filter(x=>x===i).length>=2)?1:0}));
  },
  codeTitle:'Keep each promise unique.',brief:'0 means clerk A and 1 means B. Each occurrence advances that clerk one phase. Check 20 complete orders and 49 shorter sequences, including the empty one. Expect zero tickets until the first Confirm, then one.',
  typeHint:'Return issued as an i64. phase and saw_free use the clerk index i.',
  before:['A model you can replay','The loop runs one whole phase per turn. A check in one phase can be stale by the next. Look at phase 1, when the clerk confirms.'],
  after:['Claim before issuing.','In phase 1, check free again and immediately set it to false before increasing issued. No clerk can interrupt a single phase in this model. A shared service needs an actual atomic claim.'],
  feedback:(c,v,r)=>c.want===0?['A ticket appeared too early.','Checking a seat does not issue a ticket. A clerk must reach Confirm first. A constant answer of one passes all 20 final counts but misses this moment.']:v===0?['Someone is still waiting.','Once either clerk has taken two turns, one ticket should exist. Check that a free seat can still be claimed.']:['Check the promises.',r.cases.filter((t,i)=>r.output[i]>1&&t.complete).length+' of 20 complete schedules issued extra tickets. Look at the first disagreement. Could another clerk use the same free seat before Mark?'],
  success:'The 20 full orders and 49 shorter checks agree. Our model assumes an uninterrupted phase. It leaves open what happens at a crash, a retry, or an interruption inside a phase.',
  hints:[['Let both clerks check before either marks the seat.','Try A, B, A, B. Count the confirmations before the final two moves.'],['The first observation may be stale. Check free again in phase 1.','Use if saw_free[i] && free and set free = false inside it before issuing.'],['What survives a restart?','Use the same request ID to find a committed result.']],
  twist:{title:'The reply never arrived.',text:'A clerk commits the booking. Before the passenger gets the reply, the service restarts. The passenger retries with the same request ID.',scene:'<p>Request R7 · seat 12A</p><p>Committed · reply lost · R7 retried</p>',prompt:'How could the service honor the first booking once?',options:['Start with every seat free','Return a saved result for R7','Decline every retry'],answer:1,before:['A promise across restarts','The passenger needs a confirmation. What would the recovered service have to remember?'],responses:[['A fast restart is useful.','But a blank seat table would allow the same seat to be sold again. Which promise has already been made?'],['One durable booking.','Store the booking and request result together. For the same authenticated request, return the stored confirmation. A new request for the occupied seat cannot claim it.'],['No extra ticket, but no answer either.','The passenger whose reply was lost still needs the original confirmation. How could you recognize that request?']]},
  lead:'M10 Q21 asks how individually safe operations can still race. M11 Q24–25 and M12 Q12 raise different issues. A single-use value can prevent a local second use. Competing clerks require a coordinated claim, and a restart requires durable state. This simulation assumes one indivisible phase per turn and does not run a network service.'
 });
})();
