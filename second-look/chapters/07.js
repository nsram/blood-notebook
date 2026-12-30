(()=>{
 let index=0,diagonal=false,target=[1,1],mem;
 function rank(r,c){const d=r+c;return d*(d+1)/2+r}
 function pair(i){const d=Math.floor((Math.sqrt(8*i+1)-1)/2),r=i-d*(d+1)/2;return [r,d-r]}
 function render(){
  clearHint();press('straight',!diagonal);press('diag',diagonal);
  const at=diagonal?pair(index):[0,index],hit=diagonal?rank(...target):target[0]===0?target[1]:Infinity;
  for(let r=0;r<5;r++)for(let c=0;c<5;c++){
   const el=$('cell'+r+c),n=diagonal?rank(r,c):r===0?c:Infinity;
   const here=n===index,aim=target[0]===r&&target[1]===c;
   el.classList.toggle('visited',n<=index);el.classList.toggle('aim',aim);el.classList.toggle('here',here);
   el.setAttribute('aria-pressed',aim);el.setAttribute('aria-label','Row '+r+', column '+c+(here?', current':'')+(n<=index?', visited':''));
   el.textContent=n<=index?n:aim?'?':'·';
  }
  set('position','Step '+index+' · ('+at.join(', ')+')');set('target','Target ('+target.join(', ')+')');set('walkLabel',at.some(n=>n>4)?'The walk continues outside this view.':'Numbers mark the steps, starting at zero.');
  $('back7').disabled=!index;
  if(index>=hit)note('You reached the target.','The pair ('+target.join(', ')+') first appeared at step '+hit+'. '+(diagonal?'Every pair on this diagonal has sum '+(target[0]+target[1])+'. Can you predict the next diagonal?':'What happens if you select a pair in the second row?'),'A reachable pair');
  else if(!diagonal&&target[0]===0)note('This row contains your target.','Walk along to column '+target[1]+' and check the step number. Then try a target in another row.');
  else if(!diagonal)note('When would row zero end?',index<4?'Step forward. What has to happen before the walk moves to row one? The grid is a small view of an unlimited table.':'The columns keep coming. The next column after four is five, even though the picture ends. Try diagonals to give other rows a turn.','Your move');
  else note('Finish a short diagonal.', 'On a diagonal, add one to the row and subtract one from the column. At column zero, start the next diagonal at the top. Follow the numbered squares.','A different order');
  evidence();
 }
 function mode(v){diagonal=v;index=0;render()}
 function step(n){index=Math.min(1000000,Math.max(0,index+n));render()}
 register({
  title:'A grid with no last column',topic:'Fair enumeration',sub:'A test program tries longer and longer inputs. Can it run forever and still miss a pair of one-letter words?',
  art:`<g transform="translate(132 12) skewX(-12)">${Array.from({length:24},(_,i)=>`<rect x="${i%6*34}" y="${Math.floor(i/6)*29}" width="29" height="25" rx="6" fill="${Math.floor(i/6)+i%6===3?'#a9324b':Math.floor(i/6)+i%6<3?'#1c6958':'#d1dfce'}"/>`).join('')}</g>`,
  why:{title:'How can a million tests miss a tiny bug?',head:'A bug with two one-letter words',text:'A tester tries every length for the second word before changing the length of the first. Lengths start at zero and have no upper bound. A failure occurs when both words have length one.',ask:'When will that first length change?',answers:[['After a long wait','For a finite maximum, yes. Here the second length always has a successor.'],['Never','Exactly. A rule that always has one more column to try cannot finish its first row.']]},
  board:`<h2>Give every pair a turn.</h2><p>Tap any square to choose a target. Switch between two walks from (0, 0). The dashed outline marks the target, even if the walk never reaches it.</p><div class="chips walks"><button id="straight">Stay in row 0</button><button id="diag">Diagonals</button></div>
  <div class="lattice"><div id="grid7"></div><div class="legend"><b id="target"></b><strong id="position"></strong><span id="walkLabel"></span></div></div>
  <div class="controls"><div class="chips"><button class="primary" id="one7">Next pair</button><button id="five7">+5 steps</button></div><div class="chips"><button class="plain" id="back7">Undo step</button><button class="plain" id="start7">Restart</button></div></div>`,
  mount(m){
   mem=m;const v=m.get();if(Number.isInteger(v)&&v>=0&&v<=40&&pair(v).every(x=>x<5))target=pair(v);
   const grid=$('grid7');
   for(let i=-1;i<5;i++)for(let j=-1;j<5;j++){
    const axis=i<0||j<0,el=document.createElement(axis?'span':'button');
    if(axis)el.textContent=i===j?'':Math.max(i,j);
    else{el.id='cell'+i+j;el.onclick=()=>{target=[i,j];m.keep(rank(i,j));render()}}
    grid.append(el);
   }
   click('straight',()=>mode(false));click('diag',()=>mode(true));click('one7',()=>step(1));click('five7',()=>step(5));click('back7',()=>step(-1));click('start7',()=>mode(diagonal))
  },play:render,demo(){if(!diagonal)mode(true);else step(1)},
  evidence:()=>mem.get()==null?'Select a pair to add a test.':'Saved pair · ('+target.join(', ')+')',
  scalar:false,alter:code=>code.replace(/        if col == 0 [\s\S]*?\n        }\n    }/,'        col += 1\n    }'),
  tests(){
   const ids=[0,1,2,3,4,5,6,10,14,15,28,51];if(!ids.includes(rank(...target)))ids.unshift(rank(...target));
   return ids.map(i=>({call:'pair_at('+i+')',want:pair(i)}))
  },
  codeTitle:'Walk one diagonal at a time.',brief:'pair_at(0) returns [0, 0]. The starter keeps increasing the column. Edit the loop to visit every diagonal in order, moving down and left within each one.',
  typeHint:'Return the pair as a Vec<i64>. Update row and col inside the loop.',
  before:['What happens at the edge?','On the top edge, the start of a diagonal is (0, d). The last cell on it is (d, 0). What should come next?'],
  after:['Two kinds of step.','At column zero, the row tells you which diagonal just ended. Set the next column before resetting the row. Otherwise move down one row and left one column.'],
  feedback:()=>['Which row gets a turn?','Follow the first three steps. They should visit (0, 0), (0, 1), then (1, 0). How does the sum of the coordinates change?'],
  success:'To see why every pair is reached, notice that a pair (r, c) sits on diagonal r + c. Only finitely many squares precede that diagonal.',
  hints:[['A row has no final column. A diagonal has a final square.','Choose Diagonals and take four steps from the origin.'],['At column zero, jump to (0, row + 1).','Otherwise increase row by one and decrease col by one.'],['Add the coordinates of each pair.','Diagonal four finishes before diagonal five starts.']],
  twist:{title:'Which test comes first?',text:'A test service schedules pairs of file sizes. It completes each diagonal before beginning the next. Both sizes start at zero.',scene:'<p>A · (0, 5)</p><p>B · (3, 1)</p>',prompt:'Which pair gets a turn first?',options:['A','B','They tie'],answer:1,before:['Think in diagonals','Find the total size of each pair before counting the individual steps.'],responses:[['A is in the first row.','The diagonal rule uses the total first. A has total five, B has total four.'],['Four before five.','B comes first. A’s smaller first coordinate only helps when two totals tie.'],['Test the totals.','One pair has a sum of five and the other has a sum of four.']]},
  lead:'M07 Q47 asks for a stream of natural-number pairs. The Blood example recomputes a finite prefix for one index. A stateful iterator could instead keep the last pair and advance just once per request.'
 });
})();
