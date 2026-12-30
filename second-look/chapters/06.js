(()=>{
 let values=[9,1,2],mem;
 const peaks=a=>a.map((_,i)=>Math.max(...a.slice(Math.max(0,i-2),i+1)));
 function display(){
  clearHint();
  const ring=values.slice(0,3);values.forEach((x,i)=>ring[i%3]=x);
  const next=values.length%3,now=Math.max(...ring),all=values.reduce((a,b)=>Math.max(a,b));
  for(let i=0;i<3;i++){
   set('slot'+i,ring[i]+' s');set('age'+i,['Oldest','Middle','Newest'][(i-next+3)%3]);
   $('slot'+i).parentElement.classList.toggle('oldest',i===next);
  }
  set('live6',now+' s');set('all6',all+' s');set('order6',values.slice(-3).join(' → '));
  set('expired',values.length===3?'Three readings fill the slots.':'Last replacement · '+values.at(-4)+' s left, '+values.at(-1)+' s entered.');
  $('undo6').disabled=values.length===3;
  if(now<all)note('A record can outlive its window.','The last three readings peak at '+now+' seconds. The longer history still contains '+all+'. A useful test has to make those two numbers disagree.','You found a test');
  else if(values.length>3)note('Both displays still agree.','The old record is still in the last three readings, or a new high took its place. Follow a big reading with three smaller ones.');
  else note('Watch the nine.','The highlighted slot is next to go. Before adding a three, predict which display will drop.','Your move');
  evidence();
 }
 function add(v){
  values.push(v);
  if(values.length<=18&&Math.max(...values.slice(-3))<Math.max(...values))mem.keep([...values]);
  display()
 }
 register({
  title:'The vanishing maximum',topic:'Sliding windows',sub:'Yesterday’s worst delay still lights up the dashboard. Is the website slow right now?',
  art:`<path d="M64 112H364" stroke="#21453c" stroke-width="3"/><rect x="153" y="22" width="200" height="100" rx="12" fill="#fdf7e9" stroke="#226755" stroke-width="3" stroke-dasharray="6 4"/>${[9,1,2,3].map((n,i)=>`<rect x="${85+i*65}" width="36" y="${111-n*10}" height="${n*10}" rx="4" fill="${i?'#206751':'#ad3950'}"/><text x="${103+i*65}" y="${105-n*10}" text-anchor="middle" font-family="monospace" font-size="19" fill="#173e33">${n}</text>`).join('')}`,
  why:{title:'Is the website still slow?',head:'A nine-second page load',text:'Someone calls support after a long delay. The next three pages load in one, two and three seconds. Two people ask for the worst delay, one for a report on the whole incident and one for the latest three pages.',ask:'Who should still see the nine?',answers:[['Incident reviewer','The long delay is part of the incident record. The last three readings tell a different story.'],['Current dashboard','The latest three pages took 1, 2 and 3 seconds. Which number is their maximum?'],['Both','That would work until the fourth page. Which of the four readings has now left the window?']]},
  board:`<h2>Make the record disappear.</h2><p>Send a new reading. It replaces the oldest of three slots. The next replacement moves one slot to the right, wrapping back to the start.</p>
  <div class="slots">${[0,1,2].map(i=>`<div><span>Slot ${i+1}</span><strong id="slot${i}"></strong><small id="age${i}"></small></div>`).join('')}</div>
  <div class="controls"><span>In time order</span><b id="order6"></b></div><div class="readout"><div>Last three · peak<strong id="live6"></strong></div><div>Run · peak<strong id="all6"></strong></div></div>
  <div class="controls"><div class="chips">${[3,8,1,9].map(v=>`<button id="send${v}">+ ${v} s</button>`).join('')}</div><div class="chips"><button class="plain" id="undo6">Undo</button><button class="plain" id="reset6">Reset</button></div></div><p id="expired" role="status"></p>`,
  mount(m){mem=m;for(const v of [1,3,8,9])click('send'+v,()=>add(v));click('undo6',()=>{values.pop();display()});click('reset6',()=>{values=[9,1,2];display()})},
  play:display,demo(){add(3)},evidence:()=>mem.get()?'Saved test · compare the latest three with the earlier peak.':'Keep an example by making the two displays disagree.',
  alter:src=>src.replace('ring[next] = x','if x > ring[next] { ring[next] = x }'),
  tests(){
   const v=mem.get(),cases=[[9,1,2,3],[],[4],[2,1],[4,4,4,1,1,1],[-2,-5,-3,-4],[1,2,3,4,5,6,1,1,1],[0,0,0,5,0,0,0]];
   if(Array.isArray(v)&&v.length<=18&&v.every(x=>[1,2,3,8,9].includes(x))&&!cases.some(x=>equal(x,v)))cases.unshift(v);
   return cases.map(x=>({call:'peaks('+JSON.stringify(x)+')',want:peaks(x)}))
  },
  codeTitle:'Let old readings leave.',brief:'After each reading, report the largest of the most recent three, or all readings if fewer than three exist. The input is borrowed. The local ring has three reusable slots.',
  typeHint:'Return out, a Vec<i64> of peaks. The slot next uses u64 indices.',
  before:['An old habit','Look for the condition on writing to ring[next]. Does age or size decide which entry leaves?'],
  after:['Replace the oldest entry.','Always write the new reading in the next slot. The percentage sign takes the remainder, so the slot number after 2 is 0. Then inspect the three live entries.'],
  feedback:(c,v)=>['Which reading is still there?','Trace the first time the two peak lists disagree. An old high can stay trapped if a smaller number is never allowed to overwrite it.'],
  success:'This rule handles a falling peak, tied values and negative numbers. What would it cost to scan each slot if the window held ten thousand readings?',
  hints:[['Which slot holds the oldest entry?','Send 3 seconds. The nine will leave the window.'],['An arriving value can be smaller than the value it replaces.','In the else branch, use ring[next] = x without a comparison.'],['Do two equal values always have the same age?','Only the first eight is leaving this time.']],
  twist:{title:'When there are two peaks',text:'The oldest reading leaves. A new one arrives. Another copy of the old maximum might still be present.',scene:'<p>Oldest first · 8, 8, 2</p><p>Incoming · 1</p>',prompt:'What is the maximum now?',options:['1','2','8'],answer:2,before:['Remove one reading.','Cross out just the oldest entry.'],responses:[['That is the new arrival.','The other two live readings are 8 and 2.'],['One eight is gone.','The second eight is still here. Values and positions play different roles.'],['One eight survives.','The window holds 8, 2, 1. A second incoming 1 would leave 2 as the peak.']]},
  lead:'In M07 Q35 the buffer stores the newest readings in a fixed space. Try a simpler reference model as in M09 Q33. Retain the whole list, take the last three after each update, and compare the two peak lists.'
 });
})();
