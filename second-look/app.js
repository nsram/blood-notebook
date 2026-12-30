(()=>{
'use strict';
const starters=["fn visits(xs: [i64]) -> Vec<i64> {\n    let out: Vec<i64> = []\n    for x in xs {\n        if !out.contains(x) { out.push(x) }\n    }\n    out\n}", "fn merge(a: [i64], b: [i64]) -> Vec<i64> {\n    let out: Vec<i64> = []\n    let i = 0u64\n    let j = 0u64\n    while i < a.len() && j < b.len() {\n        if a[i] < b[j] {\n            out.push(a[i])\n            i += 1\n        } else if b[j] < a[i] {\n            out.push(b[j])\n            j += 1\n        } else {\n            out.push(a[i])\n            i += 1\n            j += 1\n        }\n    }\n    while i < a.len() { out.push(a[i]); i += 1 }\n    while j < b.len() { out.push(b[j]); j += 1 }\n    out\n}"];
const repairs=["fn visits(xs: [i64]) -> Vec<i64> {\n    let out: Vec<i64> = []\n    for x in xs {\n        if out.len() == 0 || out[out.len() - 1] != x {\n            out.push(x)\n        }\n    }\n    out\n}", "fn merge(a: [i64], b: [i64]) -> Vec<i64> {\n    let out: Vec<i64> = []\n    let i = 0u64\n    let j = 0u64\n    while i < a.len() && j < b.len() {\n        if a[i] < b[j] {\n            out.push(a[i])\n            i += 1\n        } else if b[j] < a[i] {\n            out.push(b[j])\n            j += 1\n        } else {\n            out.push(a[i])\n            out.push(b[j])\n            i += 1\n            j += 1\n        }\n    }\n    while i < a.len() { out.push(a[i]); i += 1 }\n    while j < b.len() { out.push(b[j]); j += 1 }\n    out\n}"];
const $=id=>document.getElementById(id);
const set=(id,t)=>$(id).textContent=t;
const show=(id,v)=>$(id).hidden=!v;
const press=(id,v)=>$(id).setAttribute('aria-pressed',String(v));
const click=(id,f)=>$(id).addEventListener('click',f);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const key='second-look.pilot.1';
let stored={};
try{stored=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
starters.push("fn flip(n: i64) -> i64 {\n    let left = n\n    let out = 0i64\n    while left > 0 {\n        let digit = left % 10\n        out = out + digit\n        left = left / 10\n    }\n    out\n}");
repairs.push("fn flip(n: i64) -> i64 {\n    let left = n\n    let out = 0i64\n    while left > 0 {\n        let digit = left % 10\n        out = out * 10 + digit\n        left = left / 10\n    }\n    out\n}");
const lessons=[null,null,null];
let notes=Array.from({length:8},(_,i)=>typeof stored.notes?.[i]==='string'?stored.notes[i].slice(0,600):'');
let stars=notes.map((_,i)=>stored.stars?.[i]===true);
const examples=Array.from({length:8},(_,i)=>stored.examples?.[i]??null);
let writable=true;
/*MOUNT*/
const drafts=starters.map((d,i)=>typeof stored.drafts?.[i]==='string'?stored.drafts[i]:d);
let trip=typeof stored.trip==='string'&&/^[ABC]{3,9}$/.test(stored.trip)?stored.trip:'',tie=!!stored.tie;
function save(){try{localStorage.setItem(key,JSON.stringify({drafts,trip,tie,num,notes,stars,examples}));writable=true}catch(e){writable=false}}
let p=0,s=0,log='AAB',moves=[0,1,0],twistChoices=Array(8).fill(-1),clues=0,turn=0;
let lang=window.BloodEngine,booting=false,loading=false,busy=false,rev=0,latest=Array(8).fill(null);
const titles=['The return trip','Two sixes'];
const texts=['“I rode back to A,” says a passenger. One screen has lost her return stop. Can you make it happen again?','Two sorted rows meet at a pair of sixes. What should happen when the numbers match?'];
const leads=['A run is a group of equal neighbors. Keep one letter for each run and you get the visits. Keep a count with each letter and you can reconstruct the entire radio log. Try it with A A B A A. This connects M05 Q33, M06 Q24 and Q31 with the idea of small counterexamples in M09 Q32. The train setting borrows from M12 Q7.','An ordinary merge keeps every copy. M05 Q25 asks for that merge, and M09 Q23 asks how to test it. In M07 Q44 the number 6 arrives as both 2 × 3 and 3 × 2. A Hamming number generator wants it only once. Our twist uses finite, strictly increasing rows to isolate that choice.'];
titles.push('Digits in a mirror');
texts.push('Reverse 120. Did you get 21 or 021? The answer depends on what the digits stand for.');
leads.push('Repeated division lets you read a number one digit at a time. The same loop can reverse it, add its digits or check a numeric palindrome. For a ticket with leading zeros, keep the original characters. See M03 Q20–22.');
for(const q of lessons.slice(3)){titles.push(q.title);texts.push(q.sub);leads.push(q.lead)}
const cm=CodeMirror($('edit'),{value:'',mode:'blood',lineNumbers:true,indentUnit:4,tabSize:4,matchBrackets:true,viewportMargin:40,screenReaderLabel:'Editable Blood function',extraKeys:{'Ctrl-Enter':()=>run(),'Cmd-Enter':()=>run()}});
const docs=drafts.map(x=>new CodeMirror.Doc(x,'blood'));
cm.on('change',()=>{
 if(loading)return;
 drafts[p]=cm.getValue();latest[p]=null;rev++;save();
 if(s===1){
  clearHint();show('errorBox',false);paintTests();note('Your draft is here.','Run it to see what changed. You can undo an edit, or bring the starter back at any time.','In the editor');
 }
});
function note(title,body,label='A thought'){
 set('noteTitle',title);set('note',body);set('noteLabel',label);
}
function clearHint(){show('followup',false);$('followup').open=false;clues=0;show('extra',false);set('hint','A clue')}
function addHint(text){set('extra',text);show('extra',true)}
function evidence(){
 if(lessons[p])return set("evidence",lessons[p].evidence());
 if(p===2){set('evidence','Saved test · flip('+num+') → '+reversed(num));return}
 const t=p?(tie?'Test saved · [6] + [6] → [6, 6]':'A tie makes a useful test.'):(trip?'Test saved · '+[...trip].join(' ')+' → '+[...runs(trip)].join(' '):'Find a difference to keep it as a Blood test.');
 set('evidence',t);
}
function tiles(target,values,mode='',last=-1){
 const box=typeof target==='string'?$(target):target;
 box.replaceChildren();
 if(!values.length){const tag=document.createElement('em');tag.textContent='Empty';box.append(tag);return}
 Array.from(values).forEach((x,i)=>{
  const el=document.createElement('span');el.className='tile '+(mode==='rail'?({A:'',B:'b',C:'c'}[x]):mode==='top'?'':mode==='bottom'?'b':'d');
  if((mode==='top'||mode==='bottom')&&i===0)el.classList.add('first');
  if(i===last)el.classList.add('new');
  el.textContent=x;box.append(el,document.createTextNode(' '));
 });
}
function runs(t){return [...t].filter((x,i)=>x!==t[i-1]).join('')}
function unique(t){return [...new Set(t)].join('')}
function radio(demo=false){
 clearHint();
 const a=unique(log),b=runs(log),diff=a!==b;
 tiles('raw',log,'rail');tiles('one',a,'rail');tiles('two',b,'rail',diff?[...b].findIndex((x,i)=>a[i]!==x):-1);
 $('undo0').disabled=!log.length;
 document.querySelectorAll('[data-add]').forEach(el=>el.disabled=log.length>=9);
 if(diff){
  if(!trip||log.length<trip.length){trip=log;save()}
  const i=[...b].findIndex((x,i)=>a[i]!==x);
  note(demo?'Watch the return to A.':'There’s the missing stop!','Screen 1 keeps each station once. Screen 2 keeps each visit. The return to '+b[i]+' belongs in a journey history.'+(log.length===3?' Three reports are enough to tell the rules apart.':' Can you show the same difference in just three reports? Undo can take you back to an empty log.'),'What changed');
 }else if(log==='AAB'){
  note('Two possible rules','Both screens turned A A B into A B. Try any letter. Even if the screens agree, you’ll learn something about what they keep.','Your first move');
 }else if(!log.length){
  note('A clean slate','Build a trip from scratch. What would it take to leave a station and come back?');
 }else if(log.length===9){
  note('The radio log is full.','Both screens still agree. Undo the last report and try bringing back a station the train has already left.');
 }else if(log.at(-1)===log.at(-2)){
  note('The train stayed put.','Both screens ignore a second report from the same stop. Can you send the train somewhere it visited earlier, after leaving it?','You ruled something out');
 }else{
  note('A new stop made both lists.','Both screens keep the first visit to '+log.at(-1)+'. What if the next letter is one you’ve seen before, but different from the last one?','You found a shared rule');
 }
 evidence();
}
const rows=[[2,4,6,8],[3,6,9]];
function trace(){
 const left=[...rows[0]],right=[...rows[1]],out=[];
 for(const m of moves){
  if(m===0)out.push(left.shift());
  if(m===1)out.push(right.shift());
  if(m===2){out.push(left.shift());right.shift()}
 }
 return {left,right,out};
}
function mergeBoard(demo=false){
 clearHint();
 const {left,right,out}=trace(),l=left[0],r=right[0],tied=l===r&&l!==undefined;
 const dropped=moves.includes(2);
 const want=[2,3,4,6,6,8,9].filter((x,i)=>!(dropped&&i===4));
 const off=out.findIndex((v,i)=>v!==want[i]);
 tiles('topRow',left,'top');tiles('lowRow',right,'bottom');tiles('merged',out,'result',off);
 $('take0').disabled=!left.length;$('take1').disabled=!right.length;$('take2').disabled=!tied;$('undo1').disabled=!moves.length;
 set('take0',left.length?'Top '+l:'Top');set('take1',right.length?'Bottom '+r:'Bottom');
 if(moves.includes(2)||out.filter(x=>x===6).length===2){tie=true;save()}
 if(off>=0){
  note('Where does '+want[off]+' fit?','Your output agrees with the sorted row for '+off+' move'+(off===1?'':'s')+'. Then '+out[off]+' came out while '+want[off]+' was waiting. Undo to that point, or choose Show one step for a replay.','Look at the two fronts');
 }else if(dropped){
  note('You found a second merge.','Taking both sixes as one keeps the numbers in order. That’s useful for a list of distinct values. For this job we need both tiles. Undo the tie or try the new rule.','A useful alternative');
 }else if(!left.length&&!right.length){
  note('Every tile arrived.','The two sixes are neighbors. Both possible tie orders work here. What test would catch a program that threw one away?','One possible test');
 }else if(tied){
  note('A tie at the front','Take either six, or combine them into one. Watch what changes in the output and in the two rows. Every move can be undone.','Your move');
 }else if(out.filter(x=>x===6).length===1){
  note('One six is still waiting.','You kept the first copy. Which front should come next if the row has to stay in order?',demo?'A step together':'Look again');
 }else{
  note('The smallest front goes next.',left.length&&right.length?'Everything behind a front is at least as large. Compare '+l+' and '+r+'.':'One row is empty. Its neighbor is already in order, so you can take the rest.',demo?'A step together':'A clue in the rows');
 }
 evidence();
}
document.querySelectorAll('[data-add]').forEach(el=>el.addEventListener('click',()=>{if(log.length<9){log+=el.dataset.add;radio()}}));
click('undo0',()=>{log=log.slice(0,-1);radio()});click('reset0',()=>{log='AAB';radio()});
[0,1,2].forEach(x=>click('take'+x,()=>{moves.push(x);mergeBoard()}));
click('undo1',()=>{moves.pop();mergeBoard()});click('reset1',()=>{moves=[];mergeBoard()});
function play(){for(let i=3;i<lessons.length;i++)show('board'+i,i===p);show('digits',p===2);show('rail',p===0);show('merge',p===1);if(lessons[p])return lessons[p].play();if(p===2)return digitBoard();if(p)mergeBoard();else radio()}
function testsFor(which){
 if(lessons[which])return lessons[which].tests();
 if(which===2)return [...new Set([Number(num),12,120,0,7,105,1221,4300,999999])].slice(0,8).map(x=>({call:'flip('+x+')',want:reversed(x)}));
 const cases=which?[[[6],[6]],[[2,4,6,8],[3,6,9]],[[],[]],[[1,4],[]],[[],[2]],[[1,3],[2,4]],[[1,1,4],[1,1,3]],[[3],[1,2]]]:
 [...new Set([trip||'AABA','ABA','AA','AABBA','','C','AB','ABACCA'])].map(t=>[[...t].map(x=>'ABC'.indexOf(x)+1)]);
 return cases.map(args=>{
 const call=(which?'merge':'visits')+'('+args.map(x=>JSON.stringify(x)).join(', ')+')';
 const want=which?args.flat().sort((a,b)=>a-b):args[0].filter((x,i)=>x!==args[0][i-1]);
 return {call,want};
 });
}
function runtime(){
 set('runtime',busy?'Running locally…':booting?'Loading compiler…':lang.ready?'Blood 0.0.25 · ready':'Compiler paused');
 $('run').disabled=!lang.ready||busy||booting;
 show('restart',!lang.ready&&!booting);show('stop',busy);
}
async function boot(reset=false){
 if(booting||(!reset&&lang.ready))return;
 booting=true;runtime();
 try{await (reset?lang.stop():window.initialization)}
 catch(e){if(s===1)note('The compiler paused.','Try Restart Blood in a recent desktop Chrome window. Both puzzles still work by hand.','Browser support')}
 finally{booting=false;runtime()}
}
function paintTests(){
 const cases=testsFor(p),data=latest[p];
 const tested=data&&data.fn===drafts[p]&&equal(data.cases,cases);
 const results=tested?data.output:null;
 const box=$('tests');box.replaceChildren();
 const extra=document.createElement('details'),summary=document.createElement('summary');extra.className='in';extra.append(summary);
 let preview=0;
 let differences=0;
 for(const [i,c] of cases.entries()){
  const el=document.createElement('div');el.className='test';
  const match=results&&equal(c.want,results[i]);
  if(results){el.classList.add(match?'ok':'look');if(!match)differences++}
  el.textContent=(c.label||c.call)+' → '+JSON.stringify(c.want)+(results?(match?'   ✓ matches':'\nYour code returned '+JSON.stringify(results[i])):'');
  if(c.label){const det=document.createElement('details');const cap=document.createElement('summary');cap.textContent='Blood call';det.append(cap,document.createTextNode(c.call));el.append(det)}
  if(cases.length>10&&results&&match&&preview++>=2)extra.append(el);
  else box.append(el);
 }
 if(extra.children.length>1){summary.textContent='See '+(extra.children.length-1)+' more matching examples';box.append(extra)}
 set('testTitle',!results?'See the '+cases.length+' test cases':differences?'Compare your output with the examples':'All '+cases.length+' examples agree');
 show('errorBox',!!(tested&&data.error));
 if(tested&&data.error)set('errors',data.error);
 return tested;
}
function report(result){
 if(result.error){
  let feedback='Your draft is safe. Check the compiler message below the editor for the expression to revisit. You can also load a working version and undo it.';
  if(result.error.includes('unbound_name'))feedback='Blood couldn’t find a name. Compare the spelling with the function inputs and the names introduced by let. Your idea is still here.';
  if(result.error.includes('type_mismatch'))feedback=lessons[p]?lessons[p].typeHint:p===2?'The last expression should give back an integer. Is out still the final line inside flip?':'The function should produce a vector of numbers. Look at the last line inside the function. Does it give back out?';
  if(result.error.includes('parse')||result.error.includes('syntax'))feedback='Check that each opening brace has a partner. Undo edit can bring back the last version while you compare.';
  note('Let’s check the wording.',feedback,'Blood needs a detail');return;
 }
 const fail=result.cases.findIndex((c,i)=>!equal(c.want,result.output[i]));
 if(lessons[p]){
  const q=lessons[p];
  if(fail<0)return note('These examples all fit.',q.success,'A working rule');
  const c=result.cases[fail],v=result.output[fail];
  const summary=(c.label||c.call)+' gave '+JSON.stringify(v)+'. We expected '+JSON.stringify(c.want)+'.';
  const [title,body]=q.feedback(c,v,result);
  note(title,body,'An example to trace');addHint(summary);return;
 }
 if(p===2)return digitReport(result,fail);
 if(fail<0){
  note('These examples all fit.',p?'Your function kept the tie and handled empty rows. Imagine the same number arriving by two different calculations. Would you still keep both copies?':'Your code kept a return visit, skipped a repeated check-in and handled an empty log. What would change if we only wanted the stations we visited at least once?','A working rule');
  return;
 }
 const example=result.cases[fail],actual=result.output[fail],gap=example.call+' gave '+JSON.stringify(actual)+'. We wanted '+JSON.stringify(example.want)+'.';
 let body=gap+' Follow this one example and find the first item that changes.';
 let head='One example to explore';
 if(!p&&equal(actual,[...new Set(example.want)])&&actual.length<example.want.length){
  head='You kept each station once.';body=gap+' The last stop can be a return visit. Try comparing only with the most recent stop.';
 }else if(p&&equal(actual,[6])&&equal(example.want,[6,6])){
  head='Sorted, with one tile missing.';body='Each row offered a 6. The code advanced both rows but wrote just one 6. That works for distinct values. What could we write before the two counters move?';
 }else if(!p&&equal(actual,[1,1])&&equal(example.want,[1])){
  head='Both radio signals survived.';body=gap+' A second signal from the same stop belongs to the current visit.';
 }
 note(head,body,'A difference worth keeping');
}
function editor(){
 set('codeTitle',lessons[p]?.codeTitle|| (p===2?'Make room for the next digit.':p?'Keep both sixes.':'Keep the return visit.'));
 set('codeBrief',lessons[p]?.brief || (p===2?'Run the starter unchanged. It takes the last digit with % 10 and removes it with integer division by 10. Look at the line that updates out.':p?'The starter merges two sorted rows. When the front values tie, it advances both counters. Run the tests and look at the final else block.':'The starter keeps each station once. A, B and C are 1, 2 and 3 in Blood. Run it as written, then see if changing one condition keeps every visit.'));
 loading=true;if(cm.getDoc()!==docs[p])cm.swapDoc(docs[p]);loading=false;
 cm.refresh();
 if(paintTests())report(latest[p]);
 else if(lessons[p])note(...lessons[p].before,'Your move');
 else if(p===2)note('Follow 12 through the loop.','The loop meets 2 and then 1. Try predicting what the starter gives before you run it. You can see a repair whenever you like.','Your move');
 else note('Start with a working program.',p?'A and B are the two rows. The counters i and j point to the next tiles. Read just the tie case first, or watch a complete repair.':'The vector out is your answer so far. The loop reads the reports in order. You can run the starter unchanged, or see a worked repair.','Your move');
 $('testBox').open=!!latest[p]?.output;
 $('errorBox').open=false;
 set('demo','Show a repair');runtime();boot();
}
async function run(){
 if(s!==1||busy||!lang.ready||booting)return;
 const which=p,source=cm.getValue(),version=rev,cases=testsFor(p),id=++turn;
 busy=true;runtime();clearHint();
 note('Following your function…','Blood is running locally. Your draft stays in the editor. You can stop the run at any time.','At work');
 const scalar=which===2||lessons[which]?.scalar;
 const probe='{ let outputs: '+(scalar?'Vec<i64>':'Vec<Vec<i64>>')+' = ['+cases.map(x=>x.call).join(', ')+']; outputs }';
 let result={fn:source,cases,error:'',output:null};
 const timer=setTimeout(()=>{if(id===turn&&busy)stopRun(true)},45000);
 try{
  let answer;
  if(!source.trim())result.error='Write a function or use Restore starter.';
  else await lang.run([{id:'draft',source},{id:'check',source:probe}],1,true,cell=>{
   if(cell.error)result.error=cell.error;
   if(cell.index===1)answer=cell.events.filter(x=>x.kind==='value').at(-1)?.text;
  });
  if(!result.error){
   let values;
   try{values=JSON.parse(answer)}catch(e){}
   if(Array.isArray(values)&&values.length===cases.length&&values.every(x=>scalar?Number.isInteger(x):Array.isArray(x)))result.output=values;
   else result.error=lessons[which]?lessons[which].typeHint:which===2?'Keep the function name flip and return an i64.':'The tests need a function returning Vec<i64>. Check the name, arguments and result type against the starter.';
  }
 }catch(e){result.error=String(e.message||e)}
 finally{clearTimeout(timer);if(id===turn){busy=false;runtime()}}
 if(id!==turn)return;
 if(drafts[which]===source&&equal(testsFor(which),cases))latest[which]=result;
 if(s===1&&p===which&&version===rev){
  if(paintTests()){
   $('testBox').open=!!result.output; $('errorBox').open=!!result.error; report(result);
  }else note('The example changed.','Run once more to try your latest version.');
 }
}
function stopRun(timed=false){
 turn++;busy=false;
 if(s===1)note(timed?'This run is taking a while.':'Run stopped.','Your draft is safe. If a loop keeps going, check that each branch moves at least one counter.','Take your time');
 boot(true);
}
function replaceWith(t){
 if(cm.getValue()!==t)cm.operation(()=>cm.replaceRange(t,{line:0,ch:0},{line:cm.lastLine(),ch:cm.getLine(cm.lastLine()).length},'load-version'));
 cm.scrollTo(0,0);
}
function repair(){
 replaceWith(repairs[p]);clearHint();
 if(lessons[p]){
  const q=lessons[p],lines=repairs[p].split('\n');
  const diff=lines.findIndex((l,i)=>l!==starters[p].split('\n')[i]);
  if(diff>=0){cm.setSelection({line:diff,ch:lines[diff].search(/\S/)},{line:diff,ch:lines[diff].length});cm.scrollIntoView({line:diff,ch:0},40)}
  note(...q.after,'A worked repair');addHint('Run the tests, or use Undo edit to return to your draft.');return;
 }
 if(p===2){
  cm.setSelection({line:5,ch:8},{line:5,ch:cm.getLine(5).length});
  note('Make space, then add.','The highlighted line multiplies out by 10 before adding the new digit. Two becomes twenty, then twenty-one. Try the tests and change the input on the board.','A worked repair');
  addHint('Undo edit returns to your previous draft.');return;
 }
 cm.setSelection({line:p?13:3,ch:p?12:8},{line:p?13:3,ch:cm.getLine(p?13:3).length});
 note(p?'Write both, then advance.':'Check only the last stop.',p?'The new line writes the bottom six before both counters advance. Follow the two pushes, then try the smallest test. What will the output contain?':'An empty output always takes the first stop. The || means “or” and skips the second check when the first is true. Otherwise we compare the last stop with x. What will happen to A B A?','A worked repair');
 addHint('Try Run tests. Undo edit brings back the draft you were working on.');
}
click('run',run);click('stop',()=>stopRun());click('restart',()=>boot(true));click('starter',()=>replaceWith(starters[p]));click('undoEdit',()=>cm.undo());
const options=[['A B C A','A B C','A A B C A'],['2 3 4 6 6','2 3 4','2 3 4 6']];
options.push(['Both win','Only the printed ticket wins','Neither wins']);
const correct=[1,2,1];for(const q of lessons.slice(3)){options.push(q.twist.options);correct.push(q.twist.answer)}
function choose(i,shown=false){
 twistChoices[p]=i;
 options[p].forEach((x,j)=>press('choice'+j,i===j));
 clearHint();
 if(lessons[p]){const t=lessons[p].twist;note(...t.responses[i],shown?'A worked example':'A second look');return}
 if(p===2)return ticketChoice(i);
 if(i===correct[p]){
  note(p?'One number, two origins.':'The first screen has a job.',p?'2 × 3 and 3 × 2 both give 6. The catalog needs it once. Each row has no repeats of its own, so the original tie rule works. What should happen if 10 arrives twice?':'The passport keeps A, B and C. You can ride back to A without collecting another A stamp. The original Blood function already does this. What will B C B earn?',shown?'A worked example':'The rule changed');
  set('followAnswer',p?'2 × 5 and 5 × 2 both produce 10. The catalog needs one 10.':'Keep B and C on the passport. A journey log would show all three visits.');show('followup',true);
 }else if(i===0){
  note('That fits the earlier goal.',p?'You kept both tiles. This time the catalog needs each numerical value once. Which value did both rows produce?':'You recorded each visit. This time you have space for one stamp per station. Does returning to A add a new stamp?','Two sensible answers');
 }else{
  note(p?'Both copies disappeared.':'That’s the complete radio log.',p?'The number 6 still belongs in the catalog. If it has two origins, how many entries will you need?':'A was reported three times, but it’s only one place. Keep your finger on the first A and look for another new station.','Try a smaller decision');
 }
}
function twist(){
 $('options').classList.toggle('prose',!!lessons[p]);
 if(lessons[p]){
  const t=lessons[p].twist;set('twistTitle',t.title);set('twistText',t.text);set('prompt',t.prompt);
  $('fresh').innerHTML=t.scene;$('options').replaceChildren();
  t.options.forEach((v,i)=>{const b=document.createElement('button');b.id='choice'+i;b.textContent=v;b.onclick=()=>choose(i);$('options').append(b)});
  if(twistChoices[p]>=0)choose(twistChoices[p]);else note(...t.before,'A fresh problem');return
 }
 set('prompt',p===2?'Which checker awards the prize?':'Which output would you keep?');
 set('twistTitle',p===2?'Check a palindrome.':p?'Build a catalog of distinct numbers.':'Collect one stamp per station.');
 set('twistText',p===2?'One checker compares all four printed characters. Another reads a number and compares it with its numeric reversal. Each awards a prize for a match.':p?'Each row lists a few products in increasing order. The two origins of 6 are 2 × 3 and 3 × 2. Include every value once.':'A travel passport gives you a stamp on the first visit to each station. List the stamps in the order you earn them.');
 const fresh=$('fresh');fresh.replaceChildren();
 const groups=p===2?[['Ticket','0220','result']]:p?[['× 2',[2,4,6],'top'],['× 3',[3,6],'bottom']]:[['Radio','AABCA','rail']];
 for(const [label,values,style] of groups){
  const row=document.createElement('div');row.className='row';const cap=document.createElement('span');cap.textContent=label;
  const box=document.createElement('div');box.className='tiles';tiles(box,values,style);row.append(cap,box);fresh.append(row);
 }
 const box=$('options');box.replaceChildren();
 options[p].forEach((t,i)=>{const btn=document.createElement('button');btn.id='choice'+i;btn.textContent=t;btn.onclick=()=>choose(i);box.append(btn)});
 if(twistChoices[p]>=0)choose(twistChoices[p]);
 else if(p===2)note('Read it in both directions.','Try covering the first zero with your finger. Does the answer change?','One small change');
 else note('Could the old code help?',p?'A tile and a value sound similar. Could two tiles represent the same value?':'Think back to the screen that lost the return visit. Who would be glad to use that screen?','A second look');
}
function hint(){
 const hs=lessons[p]?lessons[p].hints[s]:p===2?[
 ['Appending puts the next digit on the right.','To append 1 to 2, make 20 and then add 1.'],
 ['Which operation shifts every digit left by one place?','Try out = out * 10 + digit inside the loop.'],
 ['Keep both zeros when comparing printed characters.','As a number the ticket is 220. Its reverse is 22.']
 ][s]:s===0?(p?['Look at the outlined tiles. When both are six, how many actual tiles are waiting?','Take either six. The next move can still take the other one.']:['One screen forgets every station except the last one. The other remembers all the stations it has seen.','The trip A B A is enough. A second A after B means a return.']):
 s===1?(p?['When the front tiles are equal, find the final else block. Count the pushes and compare them with the number of counters that advance.','In the tie block, add out.push(b[j]) after out.push(a[i]). Each tile will get its turn.']:['out.contains(x) checks every station kept so far. For a journey, only the previous station matters.','Replace !out.contains(x) with out.len() == 0 || out[out.len() - 1] != x. The empty check protects the first visit.']):
 (p?['Compare a list of numbers with a list of ways to calculate them.','Keep one 6. The last candidate in the bottom row is 6.']:['Only a station you have never seen gives a new stamp.','Cross off every A after the first.']);
 addHint(hs[clues%hs.length]);clues++;set('hint',clues%hs.length?'Another clue':'First clue');
}
function demo(){
 if(s===1){repair();return}
 if(s===2){choose(correct[p],true);return}
 if(lessons[p])return lessons[p].demo();if(p===2)return digitDemo();
 if(!p){log='AABA';radio(true);addHint('Try replacing the last A with C. Will the two screens agree again?');return}
 const ideal=[0,1,0,0,1,0,1];
 if(!equal(moves,ideal.slice(0,moves.length))||moves.length>=ideal.length)moves=ideal.slice(0,3);
 moves.push(ideal[moves.length]);mergeBoard(true);
 if(moves.length===4)addHint('I took the top 6. Try taking the bottom 6 yourself, or ask for another step.');
}
function storyChoices(group,feedback,messages){
 messages.forEach((msg,i)=>click(group+(i+1),()=>{
  messages.forEach((_,j)=>press(group+(j+1),i===j));
  set(feedback,msg);
 }));
}
storyChoices('lift','crew',[
 'That catches the first breakdown. The lift worked at 09:04. Does the ticket from 09:02 tell the crew it failed again at 09:05?',
 'Two breakdowns. At 09:03 the first one was still in progress. The report at 09:04 separates the two incidents. What plays the same role in a train journey?',
 'You counted three minutes marked broken. That helps track downtime. At 09:03 the lift was still broken from 09:02. Should that start a new ticket?'
]);
storyChoices('cafe','books',[
 'One entry preserves the price. The bookkeeper must account for $12. Which receipt would go missing if the report showed only $6?',
 'The menu shows one price. The bookkeeper keeps both receipts and gets $12. The puzzle below asks you to keep every tile, like the bookkeeper.',
 'Both people need the price. Only one also needs the number of lunches sold. Could you reconstruct the day’s takings from the menu?'
]);
/*DIGIT_GAME*/
const order=[2,0,1,3,4,5,6,7];
const following=()=>order[(order.indexOf(p)+1)%order.length];
const number=i=>'0'+(order.indexOf(i)+1);
function journal(){
 $('journal').value=notes[p];$('reflect').open=false;
 set('recorded',notes[p]?'Note saved in this browser.':'');
 mark();
}
function mark(){
 press('bookmark',stars[p]);set('bookmark',stars[p]?'Marked for later ✓':'Revisit later');
 set('go'+p,number(p)+' · '+titles[p]+(stars[p]?'  ★':''));
 $('p'+p).classList.toggle('saved',stars[p]);
}
$('journal').addEventListener('input',()=>{notes[p]=$('journal').value;save();set('recorded',writable?(notes[p]?'Note saved in this browser.':'Note cleared.'):'Storage unavailable. This note lasts until reload.')});
click('bookmark',()=>{stars[p]=!stars[p];mark();save();if(!writable)set('recorded','Storage unavailable. This mark lasts until reload.')});
function switchView(which,mode){
 if(s===1&&busy){if(which===p&&mode===1)return;stopRun()}
 p=which;s=mode;rev++;
 journal();document.title=titles[p]+' · Second Look';$('title').classList.toggle('long',titles[p].length>20);
 for(let i=0;i<8;i++){press('p'+i,p===i);show('art'+i,p===i);show('why'+i,p===i)}
 for(let i=0;i<3;i++)press('s'+i,s===i);
 companions.sync('puzzle',order.indexOf(p)+1);set('title',titles[p]);set('sub',texts[p]);set('behind',leads[p]);
 set('kicker',lessons[p]?number(p)+'  /  '+lessons[p].topic:p===2?'01  /  Digits and loops':p?'03  /  Sorted merge':'02  /  Repeated values');
 set('next',s===0?'Try it in Blood':s===1?'Change the rule':p===7?'Return to puzzle 01':'Try puzzle '+number(following()));
 set('other','Open puzzle 0'+number(following()).slice(-1)+' · '+titles[following()]+' →');
 set('demo',p&&s===0?'Show one step':'Show me');clearHint();
 show('play',s===0);show('code',s===1);show('twist',s===2);
 if(s===0)play();else if(s===1)editor();else twist();evidence();
}
function go(which,mode){
 const switched=which!==p;
 switchView(which,mode);
 const top=document.querySelector('.tabs').getBoundingClientRect().top;
 if(switched)window.scrollTo(0,0);
 else if(top<0||window.innerWidth<851)document.querySelector('.tabs').scrollIntoView();
}
click('hint',hint);click('demo',demo);
click('next',()=>s===2?go(following(),0):go(p,s+1));
click('other',()=>go(following(),0));
order.forEach(i=>{
 const pill=document.createElement('button');pill.id='p'+i;pill.textContent=number(i);pill.title=titles[i];pill.setAttribute('aria-label',number(i)+' '+titles[i]);pill.classList.toggle('saved',stars[i]);$('puzzles').append(pill);
 const jump=document.createElement('button');jump.id='go'+i;jump.textContent=number(i)+' · '+titles[i]+(stars[i]?'  ★':'');$('jump').append(jump);
 click('p'+i,()=>go(i,0));click('go'+i,()=>{$('sheet').close();go(i,0)})});
[0,1,2].forEach(i=>click('s'+i,()=>go(p,i)));
function dialog(plan){
 show('plan',plan);show('credits',!plan);set('sheetTitle',plan?'The course map':'About Second Look');
 $('sheet').showModal();$('sheet').scrollTop=0;
}
click('map',()=>dialog(true));click('about',()=>dialog(false));click('close',()=>$('sheet').close());
click('clear',()=>{
 if(confirm('Clear all drafts, examples, bookmarks and notes on this browser?')){
  try{localStorage.removeItem(key)}catch(e){}
  location.reload();
 }
});
$('puzzle-licenses').textContent=$('licenses').textContent;
window.addEventListener('blood-state',runtime);
companions.start();
companions.registerPuzzles({title:n=>titles[order[n-1]],open:n=>switchView(order[n-1],0)});
})();
