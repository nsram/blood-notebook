  let practiceEditor, prevPractice, checkedText='',checkedOK=false;
  const savedDrafts=new Map();
  const storageGet=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
  const storageSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
  const progressKey='blood-course-v1-practice-';
  const number=n=>('0'+n).slice(-2);
  const lesson=i=>examples[i-1];
  function menu(open){
    document.querySelector('.frame').classList.toggle('menu',open);
    $('mobile-menu').setAttribute('aria-expanded',String(open));
  }
  function go(n,reset=false){
    if(engine.busy||!lesson(n))return;
    menu(false);
    if(n===notebook.module&&!reset&&notebook.id===lesson(n).id){window.scrollTo(0,0);return}
    if(reset&&!confirm('Restore all starter cells and the practice exercise for this module? Save a copy first if you want to keep the edits.'))return;
    const base=lesson(n);
    savedDrafts.set(notebook.id,JSON.parse(json()));
    let draft;
    if(!reset){
      draft=savedDrafts.get(base.id);
      if(!draft)try{draft=JSON.parse(storageGet('blood-notebook:'+base.id))}catch(_){}
    }else{
      savedDrafts.delete(base.id);storageSet(progressKey+n,'');
    }
    $('search').value='';
    setNotebook(draft||base);
  }
  function refreshMenu(){
    const query=$('search').value.trim().toLowerCase();
    const nav=$('modules');nav.replaceChildren();let passes=0;
    const track=document.createElement('div');track.className='track';
    for(const m of examples){
      const done=storageGet(progressKey+m.module)==='yes';
      const part=document.createElement('i');part.className=done?'filled':'';track.append(part);
      if(done)passes++;
      if(query&&!JSON.stringify(m).toLowerCase().includes(query))continue;
      const b=document.createElement('button');
      b.dataset.module=m.module;b.disabled=engine.busy;
      b.setAttribute('aria-current',String(m.module===notebook.module));
      b.innerHTML='<b>'+number(m.module)+'</b><span>'+escapeHtml(m.title)+'</span><em>'+(done?'✓':'')+'</em>';
      b.onclick=()=>go(m.module);
      nav.append(b);
    }
    $('matches').textContent=nav.children.length?'':'No matching module. Try “mean” or “borrow”.';
    $('courseprogress').textContent=passes+' of '+examples.length+' practices passed';$('courseprogress').append(track);
  }
  function installCourse(){
    companions.registerBook({open:go,current:()=>notebook.module,save:autosave});
    $('lean-save').onclick=()=>download($('lean-source').textContent,'Booking.lean','text/plain');
    $('lean-copy').onclick=async()=>{
      try{await navigator.clipboard.writeText($('lean-source').textContent);$('lean-msg').textContent='Proof copied.'}
      catch{const r=document.createRange();r.selectNodeContents($('lean-source'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);$('lean-msg').textContent='Selected. Press Ctrl+C or ⌘C.'}
    };
    $('search').oninput=refreshMenu;
    $('mobile-menu').onclick=()=>menu($('mobile-menu').getAttribute('aria-expanded')!=='true');
    $('restore').onclick=()=>go(notebook.module,true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
  }
  function courseHeader(){
    companions.sync('module',notebook.module);
    const m=lesson(notebook.module);
    showHistory(m?.history);
    $('lean-lab').hidden=m?.module!==9;
    if($('lean-lab').hidden)$('lean-lab').open=false;
    $('lean-msg').textContent='';
    $('context').textContent=m?'Module '+number(m.module)+' / '+number(examples.length)+'   ·   '+notebook.cells.filter(c=>c.type==='code').length+' code cells':'Personal notebook';
    $('intro').textContent=m?.aim||'Enter a Blood expression, definition or test. Use the + Markdown button to add notes.';
    $('restore').hidden=!m;
    refreshMenu();
    const nav=$('advance');nav.replaceChildren();
    for(const [i,txt] of [[-1,'← Previous module'],[1,'Next module →']]){
      const entry=lesson(notebook.module+i),b=document.createElement('button');
      if(entry){b.textContent=txt;b.onclick=()=>go(entry.module);nav.append(b)}
      else nav.append(document.createElement('span'));
    }
    practiceEditor?.toTextArea();practiceEditor=null;
    if(prevPractice!==notebook){checkedOK=false;checkedText='';prevPractice=notebook}
    const box=$('practice');box.replaceChildren();
    if(!m)return;
    const p=m.practice;
    box.innerHTML='<div class="practice-label">Independent practice</div><h2>'+escapeHtml(p.title)+'</h2><p class="markdown-preview">'+inlineMarkdown(p.prompt)+'</p><textarea aria-label="Practice editor"></textarea><div class="checkrow"><button class="primary" id="check-work">Check answer</button><button id="retry">Reset practice</button></div><pre id="feedback" role="status"></pre><details><summary>Show hint</summary><p>'+inlineMarkdown(p.hint)+'</p></details><details><summary>View tests</summary><pre>'+escapeHtml(p.test)+'</pre></details><details><summary>Reference solution</summary><pre>'+escapeHtml(p.solution)+'</pre><p>'+inlineMarkdown(p.explain)+'</p><button id="use-solution">Load solution</button></details>';
    if(m.review) addReview(box,m.review);
    const el=box.querySelector('textarea');el.value=notebook.practiceCode??p.starter;
    practiceEditor=CodeMirror.fromTextArea(el,{mode:'blood',lineNumbers:true,matchBrackets:true,lineWrapping:true,viewportMargin:Infinity,indentUnit:2,extraKeys:{'Shift-Enter':check,'Ctrl-Enter':check,'Cmd-Enter':check,'Tab':cm=>cm.replaceSelection('  ')}});
    function feedback(text,ok=false){checkedText=text;checkedOK=ok;$('feedback').textContent=text;$('feedback').className=ok?'pass':(text.startsWith('Check')?'error':'')}
    feedback(checkedText,checkedOK);
    practiceEditor.on('change',()=>{notebook.practiceCode=practiceEditor.getValue();feedback('');changed()});
    $('use-solution').onclick=()=>{practiceEditor.setValue(p.solution);practiceEditor.focus()};
    $('retry').onclick=()=>{practiceEditor.setValue(p.starter);practiceEditor.focus()};
    $('check-work').onclick=check;
    async function check(){
      if(engine.busy||!engine.ready)return;
      const source=practiceEditor.getValue().trim();
      if(!source){feedback('Check your answer. Write a function before running the tests.');return}
      feedback('Testing in a fresh Blood session…');autosave();
      const id=uid();
      try{
        let last;
        const r=await engine.run([{id,source},{id:uid(),source:p.test}],1,true,x=>{last=x});
        const passed=r.ok&&last?.events.some(e=>e.kind==='pass');
        if(passed){feedback('✓ All practice checks passed.',true);storageSet(progressKey+m.module,'yes');refreshMenu()}
        else feedback('Check your answer\n'+(last?.error||'No successful test was reported.'));
        $('runtime-status-text').textContent=passed?'Passed':'Review';
      }catch(e){feedback(e.message)}
      finally{engine.reset()}
    }
  }
  function splitPlot(box,result){
    const source=notebook.cells.find(c=>c.id===result.id)?.source;
    const match=source?.match(/scores\(\[([\d\s.,-]+)\]\)\s*$/);
    if(!match)return;
    let xs,costs;
    try{xs=match[1].split(',').map(Number);costs=JSON.parse(result.events.at(-1).text)}catch(_){return}
    if(!Array.isArray(costs)||!costs.length||costs.length!==xs.length-1||xs.length>18||[...xs,...costs].some(x=>!Number.isFinite(x))||xs.some((x,i)=>i&&x<=xs[i-1]))return;
    const holder=document.createElement('div');holder.className='plot';
    holder.innerHTML='<label for="divider">Move the divider to inspect each split</label><svg role="img" viewBox="0 0 580 84"></svg><input id="divider" type="range" min="1" step="1" max="'+costs.length+'" value="1"><output></output>';
    const range=holder.querySelector('input'),svg=holder.querySelector('svg');
    const pos=x=>32+516*((x-xs[0])/(xs.at(-1)-xs[0]));
    const mean=arr=>arr.reduce((x,y)=>x+y,0)/arr.length;
    const format=x=>String(Math.round(x*10000)/10000);
    function redraw(){
      const k=Number(range.value),d=(pos(xs[k-1])+pos(xs[k]))/2;
      const best=costs.indexOf(Math.min(...costs))+1;
      const text='Cut '+k+'   ·   Means '+format(mean(xs.slice(0,k)))+' and '+format(mean(xs.slice(k)))+'   ·   Squared error '+format(costs[k-1])+(k===best?'   ✓ Best split':'');
      svg.setAttribute('aria-label',text);
      svg.innerHTML='<path d="M24 37H556" stroke="currentColor" opacity=".3"/><path d="M'+d+' 8V75" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>'+xs.map((x,i)=>'<circle cx="'+pos(x)+'" cy="37" r="9" fill="'+(i<k?'#c33856':'#168783')+'"/><text x="'+pos(x)+'" y="68" text-anchor="middle" fill="currentColor" font-size="16">'+x+'</text>').join('');
      holder.querySelector('output').textContent=text;
    }
    range.oninput=redraw;redraw();box.append(holder);
  }
  function addReview(box,review) {
    const reviewBox=document.createElement('section');
    reviewBox.className='review';
    reviewBox.setAttribute('aria-labelledby','review-q');
    reviewBox.innerHTML='<div class="practice-label">Exit question</div><p id="review-q">'+inlineMarkdown(review.question)+'</p>';
    const feedback=document.createElement('div');
    feedback.setAttribute('role','status');
    review.options.forEach((option,i)=>{
      const answer=document.createElement('button');
      answer.setAttribute('aria-pressed','false');
      answer.innerHTML=String.fromCharCode(65+i)+'. &nbsp;'+inlineMarkdown(option);
      answer.onclick=()=>{
        reviewBox.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===answer)));
        const ok=i===review.correct;
        answer.className=feedback.className=ok?'right':'again';
        feedback.textContent=ok?'Correct. '+review.explanation:'Try again. '+review.explanation;
      };
      reviewBox.append(answer);
    });
    reviewBox.append(feedback);
    box.append(reviewBox);
  }
  function showHistory(history){
    const root=$('history');root.replaceChildren();
    if(!history)return;
    const {title,lead,steps,example,seconds,line,lesson,note,ask}=history;
    const link=(url,label)=>'<a href="'+escapeHtml(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(label)+'</a>';
    function passage({seconds,line,lesson,note}){
      const time=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(number).join(':');
      const transcript='https://github.com/nsram/podcast-courses/blob/00fa02568201b130b9ae903be680fe5bf6b209e3/happy-path-programming-128-transcript-dec-2026.md#L'+line+'-L'+(line+2);
      const related='https://nsram.github.io/podcast-courses/happy-path-programming-128-power-in-the-blood-dec-2026.html#lesson-'+lesson;
      return '<p>'+escapeHtml(note)+'</p><div class="sources">'+link('https://www.youtube.com/watch?v=BBFHAtO5sQE&t='+seconds+'s','Watch '+time)+' '+link(transcript,'Transcript')+' '+link(related,'Podcast course · Lesson '+lesson)+'</div>';
    }
    root.innerHTML='<details><summary>How we got here <span>'+escapeHtml(title)+'</span></summary>'+
     '<p>'+escapeHtml(lead)+'</p><ol>'+steps.map(([date,name,person,place,url,story,source])=>
      '<li><small>'+escapeHtml(date)+'</small><h3>'+escapeHtml(name)+'</h3><div>'+link(url,person)+' · '+escapeHtml(place)+'</div><p>'+escapeHtml(story)+(source?' '+link(source,'Read more'):'')+'</p></li>').join('')+
     '</ol><div class="practice-label">Compare the notation</div><pre>'+escapeHtml(example)+'</pre>'+
     '<div class="interview"><div class="practice-label">Power in the Blood · Happy Path Programming #128</div>'+
     '<h3>'+link('https://github.com/kitlangton','Kit Langton')+' <span>· Creator of '+link('https://github.com/anomalyco/blood','Blood')+' at Anomaly</span></h3>'+
     [history,...(history.also||[])].map(passage).join('')+
     '<p><strong>In this notebook</strong> &nbsp;'+escapeHtml(ask)+'</p></div>'+
     '<small>Read offline. Links open in a new tab and need a connection.</small></details>';
  }
  // Search the actual successor arrays emitted by the two Blood implementations.
  function bookingPlot(box,result) {
    const text=result.events.at(-1)?.text||'';
    if(!/^\(\[[0-9, ]+\], \[[0-9, ]+\]\)$/.test(text))return;
    let tables;
    try{tables=JSON.parse('['+text.slice(1,-1)+']')}catch{return}
    if(tables.some(t=>t.length!==6||t.some(n=>!Number.isSafeInteger(n)||n<0)))return;
    const actions=['Book','Cancel'];
    function search(table){
      const queue=[[0,[]]],seen=new Set([0]);
      while(queue.length){
        const [n,path]=queue.shift();
        for(const a of [0,1]){
          const target=table[2*n+a],next=path.concat(a);
          if(target>2)return next;
          if(!seen.has(target)){seen.add(target);queue.push([target,next])}
        }
      }
      return null;
    }
    const paths=tables.map(search);
    const panel=document.createElement('div');
    panel.className='plot booking';
    panel.innerHTML='<div class="practice-label">Explore the paths · 2 seats</div><div class="trace-buttons"><button>Book</button><button>Cancel</button><button>Undo</button><button>Start over</button><button>Shortest violation</button></div><div class="trace-steps"></div><div class="trace-compare" aria-live="polite"></div><small>Each move uses the last two tables returned by Blood. Rerun after edits.</small>';
    const buttons=panel.querySelectorAll('button'),compare=panel.querySelector('.trace-compare');
    let steps=[];
    function redraw(){
      compare.replaceChildren();
      panel.querySelector('.trace-steps').textContent=steps.length?steps.map(s=>actions[s]).join(' → '):'Start empty. Choose an action or replay a counterexample.';
      let stopped=false;
      tables.forEach((table,i)=>{
        const path=[0];
        for(const action of steps){
          if(path.at(-1)>2)break;
          path.push(table[path.at(-1)*2+action]);
        }
        const n=path.at(-1),bad=n>2;
        stopped=stopped||bad;
        const card=document.createElement('div');
        card.className=bad?'violated':'';
        card.innerHTML='<strong></strong><div class="seats" aria-hidden="true"></div><output></output><div class="path"></div><small></small>';
        card.querySelector('strong').textContent=i?'Repaired rule':'Original rule';
        for(let j=0;j<(bad?3:2);j++){
          const seat=document.createElement('i');seat.className=j<n?'filled':'';
          card.querySelector('.seats').append(seat);
        }
        card.querySelector('output').textContent=bad?'Violation · '+n+' guests for 2 seats':n+' of 2 seats taken';
        card.querySelector('.path').textContent=path.join(' → ');
        card.querySelector('small').textContent=paths[i]?'Shortest violation in '+paths[i].length+' move'+(paths[i].length===1?'':'s'):'No reachable violation in this table';
        compare.append(card);
      });
      buttons[0].disabled=buttons[1].disabled=stopped;
      buttons[2].disabled=buttons[3].disabled=!steps.length;
      buttons[4].disabled=!paths.some(Boolean);
    }
    buttons[0].onclick=()=>{steps.push(0);redraw()};
    buttons[1].onclick=()=>{steps.push(1);redraw()};
    buttons[2].onclick=()=>{steps.pop();redraw()};
    buttons[3].onclick=()=>{steps=[];redraw()};
    buttons[4].onclick=()=>{steps=paths.filter(Boolean).sort((a,b)=>a.length-b.length)[0].slice();redraw()};
    box.append(panel);redraw();
  }
