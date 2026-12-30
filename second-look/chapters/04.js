(()=>{
 const paths=['No match','practice/theme/settings.json','practice/layout/settings.json','live/settings.json'];
 let mask=5,swap=false,reveal=false,memory,step=0;
 const exists=(m,i)=>!!(m & (1<<(i-1)));
 const order=(flip)=>flip?[3,1,2]:[1,2,3];
 const found=(m,flip,back=false)=>(back?order(flip).reverse():order(flip)).find(i=>exists(m,i))||0;
 function folder(m,flip){
  const file=i=>'.File('+i+', '+exists(m,i)+')';
  const a='.Folder('+file(1)+', '+file(2)+')',b=file(3);
  return 'first(Entry.Folder('+(flip?b+', '+a:a+', '+b)+'))';
 }
 function tests(){
  const cases=[['Entry.Folder(.File(1, true), .File(2, true))',1],['Entry.Empty',0],['Entry.File(1, false)',0],['Entry.File(1, true)',1],['Entry.Folder(.Empty, .File(2, true))',2]].map(([t,want])=>({call:'first('+t+')',want}));
  for(let m=0;m<8;m++)cases.push(example(m,false));
  const v=memory.get();
  if(v&&Number.isInteger(v.mask)&&v.mask>=0&&v.mask<8){
   const c=example(v.mask,!!v.swap);
   return [c,...cases.filter(t=>t.call!==c.call)];
  }
  return cases;
 }
 function example(m,flip){
  return {call:folder(m,flip),label:(flip?'Live on left':'Practice on left')+' · matches '+([1,2,3].filter(x=>exists(m,x)).join(', ')||'none'),want:found(m,flip)};
 }
 function render(){
  clearHint();
  const l=found(mask,swap),r=found(mask,swap,true);
  $('folders').classList.toggle('swapped',swap);
  for(let i=1;i<=3;i++){
   press('leaf'+i,exists(mask,i));set('filename'+i,exists(mask,i)?'settings.json':'other.json');
   $('leaf'+i).classList.remove('traced');
  }
  set('pathA',reveal?paths[l]:l?'Found':'Missing');set('pathB',reveal?paths[r]:r?'Found':'Missing');
  set('reveal',reveal?'Hide paths':'Show paths');
  set('pathStep','');show('pathStep',false);
  if(reveal&&l!==r){
   memory.keep({mask,swap});note('Two real matches.','Left first found file '+l+'. Right first found file '+r+'. Both searches passed the “found?” test. Ask for the file ID to tell them apart. Try swapping the two folders.','Your test caught it');
  }else if(!l)note('No match in this project.','The search has to check every file. Tap a filename to make it settings.json, then see which search reaches it first.');
  else if(l===r)note('Both searches pick file '+l+'.','A single match gives each search the same destination. Give a second file the name settings.json. What could a yes-or-no test miss?');
  else note('Both searches say “Found.”','One starts on the left and the other starts on the right. Would you know which file to edit? Reveal the paths or follow a search one step at a time.','Same name, different folders');
 }
 function update(){step=0;render()}
 function demo(){
  const list=order(swap),first=list.findIndex(i=>exists(mask,i)),n=first===-1?list.length:first+1;
  if(step>=n+1)step=0;
  if(step===n){reveal=true;render();step++;return}
  reveal=false;render();
  const i=list[step++],hit=exists(mask,i);
  $('leaf'+i).classList.add('traced');show('pathStep',true);
  set('pathStep','Left first · '+list.slice(0,step).join(' → '));
  note('Visit file '+i,hit?'It matches. This search can stop. Which file would the other search find? Choose Show paths to compare.':step===n?'No files left. Both searches must report a miss.':'This file has another name. Ask for the next step to keep going in left-first order.','Trace a search');
 }
 function init(mem){
  memory=mem;
  const v=mem.get();if(v&&Number.isInteger(v.mask)&&v.mask>0&&v.mask<=7){mask=v.mask;swap=!!v.swap}
  for(let i=1;i<=3;i++)click('leaf'+i,()=>{mask^=1<<(i-1);update()});
  click('swap',()=>{swap=!swap;$('folders').prepend(swap?$('live'):$('practice-folder'));update()});
  if(swap)$('folders').prepend($('live'));
  click('reveal',()=>{reveal=!reveal;update()});
  click('treeReset',()=>{mask=5;swap=reveal=false;$('folders').prepend($('practice-folder'));update()});
 }
 const leaf=(i,folder)=>`<button id="leaf${i}"><span>${i} · ${folder}</span><strong id="filename${i}"></strong></button>`;
 register({
  title:'The tree with two answers',topic:'Recursive search',sub:'“I changed my practice page to purple. It’s still white.” Two files share a name. Which one did the editor open?',
  art:`<g stroke="#234f46" stroke-width="4" fill="none"><path d="M212 40V64H121V92M212 64H310V92"/></g>
  <g fill="#236c5b"><path d="M158 12h39l9 10h59v37H158z"/><path d="M60 81h40l12 10h66v35H60z"/></g><path fill="#ac384e" d="M251 81h39l11 10h67v35H251z"/>
  <path d="M75 102h56m-56 11h32m159-11h56m-56 11h32M173 33h48m-48 12h68" stroke="#fff7dc" stroke-width="5"/>`,
  why:{title:'Which settings file did I just change?',head:'A preview and a public site',text:'Both folders contain settings.json. The search box opens the first match. Reordering the folders can change which page you edit.',ask:'Before saving a change, what would you ask to see?',answers:[['The filename','Both copies are called settings.json. What else could identify one of them?'],['The full path','The folders in the path tell you whether this is the preview or the live page.'],['All matches','That gives you a choice. Later you’ll design a warning for this situation.']]},
  board:`<h2>Catch the difference.</h2><p>Tap a file to switch its name. Both searches look for <code>settings.json</code>. Each finishes its first branch before trying the next.</p>
  <div class="tree"><strong>project /</strong><div id="folders"><div id="practice-folder"><b>practice /</b>${leaf(1,'theme /')}${leaf(2,'layout /')}</div><div id="live"><b>live /</b>${leaf(3,'direct file')}</div></div></div>
  <div class="readout" aria-live="polite"><div>Left first<strong id="pathA"></strong></div><div>Right first<strong id="pathB"></strong></div></div><p id="pathStep"></p>
  <div class="chips"><button id="reveal" class="primary">Show paths</button><button id="swap">Swap folders</button><button id="treeReset" class="plain">Reset</button></div>`,
  mount:init,play:update,demo,tests,scalar:true,
  evidence:()=>memory.get()&&Number.isInteger(memory.get().mask)?'Kept for testing · '+example(memory.get().mask,!!memory.get().swap).label:'Reveal different paths to keep a test.',
  alter:code=>code.replace('first(left)','first(TEMP)').replace('first(right)','first(left)').replace('first(TEMP)','first(right)'),
  codeTitle:'Find the first match on the left.',brief:'File(id, hit) stores a positive ID and whether the filename matches. Return 0 for a miss. The starter searches right first. Change the two calls inside Folder.',
  typeHint:'Keep first(t: Entry) returning an i64 file ID. Keep the // %% divider after the enum.',
  before:['One folder at a time','When a branch contains another folder, first calls itself on that smaller tree. A nonzero ID ends the search. Try the starter on two matching files.'],
  after:['Look left, then fall back.','Ask the left branch first. If it returns zero, try the right. The same two decisions now apply inside every folder.'],
  feedback:(c,v,run)=>run.cases.every((t,i)=>!!t.want===!!run.output[i])?['Every “found?” check passed.','The IDs reveal what the simpler test missed. Which branch does the first recursive call visit?']:['Try a one-file tree.','A missing name should give zero. If the first branch misses, check whether the other branch gets a turn.'],
  success:'You checked the destination as well as the name. Would left first always pick the practice folder if the folders traded places?',
  hints:[['Start with a match on each side.','Show paths reveals the file IDs that “Found” hides.'],['Read the argument inside let found = first(…).','Pass left to the first call and right to the fallback.'],['A second match is enough to justify a warning.','Once you see two matches, any later file leaves the warning unchanged.']],
  twist:{title:'Warn about a second match.',text:'A file chooser reports none, one or several. It visits these files in order. It only needs the category.',scene:'<p>1 · practice/settings.json</p><p>2 · live/settings.json</p><p>3 · archive/…</p>',prompt:'When can it safely say “several”?',options:['After file 1','After file 2','Only after file 3'],answer:1,before:['A different stopping rule','If the last file has an unexpected name, can it undo an earlier match?'],responses:[['One is enough for “found.”','A second file could have another name. Look at the next one before deciding whether to warn.'],['Two matches settle it.','A third file cannot undo them. Now imagine two contacts named Sam. What should a messaging app show you before sending?'],['That would give a complete list.','For a warning alone, the second match already rules out both none and one.']]},
  lead:'Compare M05 Q35 and M09 Q32. Two matching siblings suffice to tell the search orders apart. Test a missing branch too. This model reads an in-memory tree and never opens a real file.'
 });
})();
