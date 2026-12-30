(()=>{
 const cache=new Map();
 function comb(n,k){
  if(k<0||k>n)return 0;
  if(!k||k===n)return 1;
  const pair=n+','+k;
  if(!cache.has(pair))cache.set(pair,comb(n-1,k-1)+comb(n-1,k));
  return cache.get(pair);
 }
 let mem,steps=[],past=[];
 const pairFor=str=>[5-str.length,2-[...str].filter(x=>x==='+').length];
 const label=str=>{const [n,k]=pairFor(str);return 'choose '+k+' of '+n};
 const choice=str=>[...str].map((x,i)=>(x==='+'?'Take ':'Skip ')+['Ana','Bo'][i]).join(' · ');
 function stats(){
  const n=Number($('size').value),k=Math.floor(n/2);cache.clear();
  const answer=comb(n,k),seen=new Set();
  function visit(a,b){
   const key=a+','+b;if(seen.has(key))return;seen.add(key);
   if(b&&b!==a){visit(a-1,b-1);visit(a-1,b)}
  }
  visit(n,k);set('people',n+' people · '+k+' seats');set('committees',fmt(answer));set('calls',fmt(2*answer-1));set('distinct',fmt(seen.size));
 }
 function render(){
  clearHint();const key=steps.join(''),done=steps.length===2;
  set('decisions',choice(key)||'No decisions yet');set('smaller',label(key));
  set('include','Take '+(steps.length?'Bo':'Ana'));set('skip','Skip '+(steps.length?'Bo':'Ana'));
  show('binary',!done);show('again',done);$('back5').disabled=!steps.length;
  if(done&&!past.includes(key)){past.push(key);mem.keep(past.slice())}
  $('past').replaceChildren();
  for(const v of past){
   const a=document.createElement('div');
   a.className='history'+(past.includes('+-')&&past.includes('-+')&&v[0]!==v[1]?' shared':'');
   a.textContent=choice(v)+'  →  '+label(v);$('past').append(a);
  }
  if(done&&key[0]!==key[1]&&past.includes('+-')&&past.includes('-+')){
   note('Different people. Same count.','Both routes leave three people and one open seat. Each has three possible endings. Reuse that count, but add it once for each route.','A reusable answer');
  }else if(done){
   note('You reached a smaller question.',key[0]===key[1]?'You made the same choice twice. Try taking just one of Ana and Bo. Can you get the same remaining question in two ways?':'Try the opposite first choice, then reverse your second choice too. Look for the same number of people and open seats.','A route to compare');
  }else if(steps.length)note('Now decide about Bo.','You have four people left. What choice would leave exactly one seat open after Bo?');
  else note('Two seats, five volunteers.','Choose whether Ana joins. Decide about Bo next. Keep both decisions, then use a fresh route to look for a question you already answered.','Your move');
  stats();evidence();
 }
 function route(x){steps.push(x);render()}
 function demo(){
  if(steps.length===2)steps=[];
  const aim=past.includes('+-')?'-+':'+-';
  route(!steps.length?aim[0]:steps[0]==='+'?'-':'+');
 }
 register({
  title:'The same question twice',topic:'Memoization',sub:'Can you count every committee without solving the same smaller problem over and over?',
  art:`<g stroke="#245647" stroke-width="3" fill="none"><path d="M213 20L141 69L213 116L285 69Z"/></g>${[[213,22,'5,2'],[141,69,'4,1'],[285,69,'4,2'],[213,114,'3,1']].map(([x,y,t],j)=>`<g transform="translate(${x} ${y})"><rect x="-36" y="-19" width="72" height="38" rx="13" fill="${j===3?'#aa344c':'#216753'}"/><text y="7" font-family="monospace" font-size="19" fill="white" text-anchor="middle">${t}</text></g>`).join('')}`,
  why:{title:'Why does a small committee create so much work?',head:'Twenty volunteers for ten seats',text:'A program counts committees by including or skipping each volunteer. It makes 369,511 calls to count 184,756 committees. Only 120 different questions occur, including the stopping cases.',ask:'What would you keep to answer a repeated question?',answers:[['The whole guest list','You need the names to list committees. For a count, when everyone is eligible, two smaller numbers suffice.'],['People left and seats left','Yes. Three eligible people for one seat always give three choices, whatever the names.'],['Just people left','Four people can fill one seat in four ways and two seats in six. The number of seats matters.']]},
  board:`<h2>Find two routes to one question.</h2><p>Ana, Bo, Cy, Dev and Eve can all serve. Choose two. For now, decide only about Ana and Bo.</p>
  <div class="board selectclub"><span id="decisions"></span><strong id="smaller"></strong>
  <div class="controls"><div class="chips" id="binary"><button id="include" class="primary"></button><button id="skip"></button></div><button id="again">Try another route</button><button id="back5" class="plain">Undo</button></div></div>
  <div id="past" aria-live="polite"></div><div class="controls"><label for="size">Scale it up</label><strong id="people"></strong></div>
  <input type="range" min="5" max="20" value="5" id="size"><div class="readout three"><div>Committees<strong id="committees"></strong></div><div>Calls without cache<strong id="calls"></strong></div><div>Distinct questions<strong id="distinct"></strong></div></div>`,
  mount(m){mem=m;if(Array.isArray(m.get()))past=[...new Set(m.get().filter(v=>typeof v==='string'&&/^[+-]{2}$/.test(v)))];
   click('include',()=>route('+'));click('skip',()=>route('-'));click('again',()=>{steps=[];render()});click('back5',()=>{steps.pop();render()});$('size').oninput=stats},
  play:render,demo,evidence:()=>past.length?'Routes kept · '+past.length+' of 4 possible pairs of decisions':'Each pair of decisions leaves a smaller problem.',
  alter:src=>src.replace('n * width + k','n'),scalar:true,
  tests:()=>[[4,2],[0,0],[1,1],[3,0],[5,2],[5,3],[4,5],[8,4],[12,5],[20,10]].map(([n,k])=>({call:'choose('+n+', '+k+')',want:comb(n,k)})),
  codeTitle:'Which question did we answer?',brief:'A cache stores an answer for reuse. The starter puts every question with the same n in one slot. Look at key. The table has width = original seats + 1 columns.',
  typeHint:'The key must be a u64 index. Keep choose returning an i64, and pass the cache with mut.',
  before:['Two numbers, one slot','Treat n as the row and k as the column. A row holds width answers. How far do you move to get to row n?'],
  after:['A separate slot for each pair.','Skip n complete rows, then move k places into the next row. We can now distinguish three people filling one seat from three people filling two, even when their counts happen to agree.'],
  feedback:()=>['A useful answer, reused too soon.','The same number of people can face different numbers of open seats. Does your slot identify both numbers? Try n = 4 with one seat and then two.'],
  success:'The memoized count agrees with these examples. If a volunteer becomes ineligible, which information would the cache need now?',
  hints:[['Take Ana and skip Bo. Record what is left.','Try skipping Ana and taking Bo. Compare the remaining seats.'],['Each row has width cells. Use n to find its start.','Use n * width + k as the key.'],['Would the same product always cost two customers the same amount?','Include both the product and the discount group when those fully determine the price.']],
  twist:{title:'A discount that travels',text:'A store remembers a discounted price for a student. The next customer orders the same book at full price. Only the book and discount group affect the price.',scene:'<p>Book 42 · Student · $12</p><p>Book 42 · Standard · $16</p>',prompt:'Which key can safely distinguish all prices?',options:['Book alone','Discount group alone','Book and discount group'],answer:2,before:['Test one key at a time.','Try to find two purchases that share a key but need different prices.'],responses:[['The book matches.','These two customers would share one price even though the prices differ.'],['That separates these two buyers.','Two different books in the same group could still have different prices.'],['Both inputs matter.','If prices change tomorrow, you will also need to clear old entries or include a price version.']]},
  lead:'Pascal’s rule in M03 Q25 becomes a cache in M07 Q16, then a question about keys in M07 Q54. The slider chooses half the volunteers, rounded down. A binary recursion with one leaf per committee makes twice as many calls as leaves, minus one. The distinct count includes base cases.'
 });
})();
