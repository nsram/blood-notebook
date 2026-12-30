/* Blood core notebook. Source-only portable files; outputs stay in memory. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pristineHTML = '<!doctype html>\n' + document.documentElement.outerHTML;
  const engine = window.BloodEngine;
  const FORMAT = 'blood-browser-notebook';
  const uid = () => crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const examples = JSON.parse($('core-examples').textContent);
  const embeddedNotebook = JSON.parse($('embedded-notebook').textContent);
  const activeKey = 'blood-notebook-active:' + embeddedNotebook.id;
  let notebook, selected, fileHandle = null, sourceName = '', deleted = null, saveTimer, markdownEditing = new Set();
  const editors = new Map(), outputs = new Map();

  /*MARKDOWN*/
  /*COURSE*/

  function normalize(data) {
    if (data?.format !== FORMAT || data.version !== 1 || !Array.isArray(data.cells)) throw new Error('Choose a Blood notebook (.bloodnb) file.');
    const ids = new Set();
    const base = examples.find(e=>e.module===data.module);
    return {format: FORMAT, version: 1, id: typeof data.id === 'string' ? data.id : uid(),
      title: String(data.title || 'Blood Notebook'), module:base?.module, aim:base?.aim, practice:base?.practice, practiceCode: typeof data.practiceCode==='string'?data.practiceCode:base?.practice?.starter, cells: data.cells.map(cell => {
        let id = typeof cell.id === 'string' ? cell.id : uid();
        if (ids.has(id)||!/^[A-Za-z0-9_-]{1,120}$/.test(id)) id = uid();
        ids.add(id);
        const lesson=base?.cells.find(c=>c.id===id);return {id,why:lesson?.why,task:lesson?.task,type: cell.type === 'markdown' ? 'markdown' : 'code', source: String(cell.source || '').replace(/\r\n?/g, '\n')};
      })};
  }
  const json = () => JSON.stringify(notebook, null, 2);
  function autosave() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem('blood-notebook:' + notebook.id, json());
      localStorage.setItem(activeKey, notebook.id);
      localStorage.setItem('blood-notebook-source:' + notebook.id, sourceName);
      $('save-state').textContent = 'Saved locally';
    } catch (_) { $('save-state').textContent = 'Local autosave unavailable · use Save'; }
  }
  function changed(code = false) {
    $('save-state').textContent = 'Saving locally…';
    clearTimeout(saveTimer); saveTimer = setTimeout(autosave, 250);
    if (code) {
      const start=code===true?0:Math.max(0,notebook.cells.findIndex(c=>c.id===code));
      for (const item of notebook.cells.slice(start)){const r=outputs.get(item.id); if(r){r.stale=true;updateCellState(item.id,'Stale','stale');}}

    }
  }
  function updateControls() {
    const stopButton = $('stop-runtime');
    stopButton.classList.toggle('is-stopping', engine.busy);
    stopButton.innerHTML = engine.busy ? '<span class="stop-icon" aria-hidden="true">■</span> Stop' : 'Restart';
    stopButton.title = engine.busy ? 'Stop compilation or execution and restart the Blood compiler' : 'Restart the Blood compiler, preserving your cells';
    $('run-all').disabled = !engine.ready || engine.busy;
    document.querySelectorAll('[data-action="run"]').forEach(b => { b.disabled = !engine.ready || engine.busy; });
    document.querySelectorAll('[data-action="up"], [data-action="down"], [data-action="delete"], [data-action="duplicate"], [data-insert]').forEach(b => {
      b.disabled = engine.busy || b.dataset.edge === 'true';
    });
    for (const id of ['undo-delete','clear-outputs','new-notebook','open-notebook','close-notebook','add-code','add-markdown']) $(id).disabled = engine.busy;
    editors.forEach(cm => cm.setOption('readOnly', engine.busy));
    document.querySelectorAll('.markdown-editor').forEach(e => { e.readOnly = engine.busy; });
    document.querySelectorAll('#modules button,#advance button,#restore,[data-action=reset],[data-action=edit],#practice button').forEach(b=>b.disabled=engine.busy);
    if($('check-work'))$('check-work').disabled=engine.busy||!engine.ready;
    if(practiceEditor)practiceEditor.setOption('readOnly',engine.busy);
    $('offline-label').textContent='Offline';
    $('runtime-status').classList.toggle('ready', engine.ready && !engine.busy);
  }
  function select(id) {
    selected = id;
    document.querySelectorAll('.cell').forEach(node => node.classList.toggle('selected', node.dataset.id === id));
  }
  function focus(id) {
    select(id);
    const node = document.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!node) return;
    node.scrollIntoView({block: 'nearest'});
    if (editors.has(id)) editors.get(id).focus();
    else node.querySelector('textarea,button')?.focus();
  }
  function updateCellState(id, text, cls) {
    const node = document.querySelector(`[data-id="${CSS.escape(id)}"] .cell-run-state`);
    if (node) { node.textContent = text; node.className = 'cell-run-state ' + (cls || ''); }
  }
  function eventText(event) {
    if(event.kind==='pass')return '✓ Passed · '+event.text;
    if(event.kind==='value')return (event.type==='str'?JSON.stringify(event.text):event.text||'⟨no printable representation⟩')+'  ·  '+event.type;
    return event.text;
  }
  function resultText(result) {
    return (result.events || []).map(eventText).concat(result.error ? [result.error] : []).join('\n');
  }
  function drawOutput(id) {
    const result = outputs.get(id);
    const box = document.querySelector(`[data-id="${CSS.escape(id)}"] .cell-output`);
    if (!box) return;
    box.hidden = !result;
    box.querySelector('.plot')?.remove();
    if (!result) return;
    const body = box.querySelector('.output-content'); body.replaceChildren();
    for (const event of result.events || []) {
      const row = document.createElement('pre');
      row.className = event.kind === 'stdout' ? 'caml_stdout' : 'caml_meta';
      if(event.kind==='value'){
        const value=document.createElement('span'),type=document.createElement('span');
        value.className='result-value';value.textContent=event.type==='str'?JSON.stringify(event.text):event.text||'⟨no printable representation⟩';
        type.className='result-type';type.textContent='   ·   '+event.type;row.append(value,type);
      }else{row.textContent=eventText(event);if(event.kind==='pass')row.className='caml_stdout'}
      body.append(row);
    }
    if (result.error) { const row = document.createElement('pre'); row.className = 'caml_stderr'; row.textContent = result.error; body.append(row); }
    if (!body.childNodes.length) { const row = document.createElement('pre'); row.className = 'output-status'; row.textContent = 'Completed · no displayed result'; body.append(row); }
    if(id==='m08-5'&&result.ok)splitPlot(box, result);
    if(id==='m09-8'&&result.ok)bookingPlot(box,result);
    updateCellState(id, result.stale ? 'Stale' : (result.ok ? 'Done' : 'Error'), result.stale ? 'stale' : result.ok ? 'done' : 'error');
  }
  function render() {
    editors.forEach(cm => cm.toTextArea()); editors.clear();
    $('cells').replaceChildren();
    let codeNumber = 0;
    notebook.cells.forEach((cell, index) => {
      const wrapper = document.createElement('section'); wrapper.className = 'cell ' + cell.type; wrapper.dataset.id = cell.id;
      const isCode = cell.type === 'code';
      if (isCode) codeNumber++;
      wrapper.innerHTML = `<div class="cell-head"><span class="cell-kind">${isCode?'Cell':cell.type}${isCode ? ' '+codeNumber : ''}</span>${isCode ? '<span class="cell-run-state">Not run</span>' : ''}<div class="cell-actions"><button data-action="${isCode ? 'run' : 'edit'}">${isCode ? 'Run' : markdownEditing.has(cell.id)?'Preview':'Edit note'}</button><button data-action="up" title="Move cell up" aria-label="Move cell up" data-edge="${index===0}">↑</button><button data-action="down" title="Move cell down" aria-label="Move cell down" data-edge="${index===notebook.cells.length-1}">↓</button><button data-action="duplicate" title="Duplicate cell" aria-label="Duplicate cell">Duplicate</button><button data-action="delete" class="delete" title="Delete cell" aria-label="Delete cell">×</button></div></div><div class="cell-body"></div><div class="cell-insert"><button data-insert="code">+ Code</button><button data-insert="markdown">+ Markdown</button></div>`;
      wrapper.addEventListener('pointerdown', () => select(cell.id));
      const body = wrapper.querySelector('.cell-body');
      if (isCode) {
        const textarea = document.createElement('textarea'); textarea.value = cell.source; textarea.setAttribute('aria-label', `Blood code cell ${codeNumber}`); body.append(textarea);
        const box = document.createElement('div'); box.className = 'cell-output'; box.hidden = true;
        box.innerHTML = '<div class="cell-output-label"><span>Output · types & values</span><div class="cell-output-actions"><button data-action="copy">Copy</button><button data-action="clear">Clear</button></div></div><div class="output-content" role="log"></div>';
        body.append(box);
        if(cell.why){
          const details=document.createElement('details');details.className='explain';
          details.innerHTML='<summary>Explanation &amp; experiment</summary><p>'+inlineMarkdown(cell.why)+'</p><p><strong>Try it</strong> &nbsp;'+inlineMarkdown(cell.task)+'</p>';
          body.append(details)
        }
        const original=examples.find(e=>e.module===notebook.module)?.cells.find(c=>c.id===cell.id);
        if(original){
          const reset=document.createElement('button');reset.textContent='Reset';reset.dataset.action='reset';reset.title='Restore this code cell';
          reset.onclick=()=>{if(!engine.busy&&cell.source!==original.source){editors.get(cell.id).setValue(original.source);outputs.delete(cell.id);drawOutput(cell.id);updateCellState(cell.id,'Not run','')}};
          wrapper.querySelector('.cell-actions').prepend(reset)
        }

      } else {
        const preview = document.createElement('div'); preview.className = 'markdown-preview'; preview.innerHTML = renderMarkdown(cell.source); body.append(preview);
        const textarea = document.createElement('textarea'); textarea.className = 'markdown-editor'; textarea.value = cell.source; textarea.setAttribute('aria-label', `Markdown cell ${index+1}`);
        textarea.hidden = !markdownEditing.has(cell.id); preview.hidden = markdownEditing.has(cell.id); body.append(textarea);
        textarea.addEventListener('input', () => { cell.source = textarea.value; changed(); });
        textarea.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey || e.metaKey)) { e.preventDefault(); renderMarkdownCell(cell.id); if (e.shiftKey) nextCell(cell.id); } });
        preview.addEventListener('dblclick', () => toggleMarkdown(cell.id));
      }
      wrapper.addEventListener('click', async event => {
        const button = event.target.closest('button'); if (!button) return;
        const action = button.dataset.action;
        if (button.dataset.insert) { addCell(button.dataset.insert, cell.id); return; }
        if (action === 'run') run(cell.id);
        if (action === 'edit' && !engine.busy) toggleMarkdown(cell.id);
        if (action === 'up' || action === 'down') {
          const to = index + (action === 'up' ? -1 : 1);
          if (to < 0 || to >= notebook.cells.length) return;
          notebook.cells.splice(index, 1); notebook.cells.splice(to, 0, cell); changed(true); engine.reset(); render(); select(cell.id);
        }
        if (action === 'duplicate') { const copy = {...cell, id: uid()}; notebook.cells.splice(index+1, 0, copy); changed(true); render(); focus(copy.id); }
        if (action === 'delete') {
          deleted = {cell, index, notebookId: notebook.id}; notebook.cells.splice(index,1); outputs.delete(cell.id); changed(true); engine.reset(); render(); $('undo-toast').hidden = false;
        }
        if (action === 'clear') { outputs.delete(cell.id); drawOutput(cell.id); updateCellState(cell.id, 'Output cleared', ''); }
        if (action === 'copy') {
          try { await navigator.clipboard.writeText(resultText(outputs.get(cell.id) || {})); button.textContent = 'Copied'; setTimeout(() => {button.textContent='Copy';},1200); }
          catch (_) { message('Clipboard unavailable. Select and copy the output text.'); }
        }
      });
      $('cells').append(wrapper);
      if (isCode) {
        const cm = CodeMirror.fromTextArea(body.querySelector('textarea'), {mode:'blood', lineNumbers:true, indentUnit:2, tabSize:2, indentWithTabs:false, lineWrapping:true, matchBrackets:true, viewportMargin:Infinity,
          extraKeys: {'Shift-Enter': () => runAndNext(cell.id), 'Ctrl-Enter': () => run(cell.id), 'Cmd-Enter': () => run(cell.id),
            'Tab': cm => cm.somethingSelected() ? cm.indentSelection('add') : cm.replaceSelection('  ', 'end'),
            'Shift-Tab': cm => cm.indentSelection('subtract'),
            'Enter': cm => { const pos=cm.getCursor(), line=cm.getLine(pos.line).slice(0,pos.ch), indentation=line.match(/^\s*/)[0]; const more=/(\{|\[|\(|=|=>)\s*$/.test(line); cm.replaceSelection('\n'+indentation+(more?'  ':''),'end'); }
          }});
        cm.on('change', () => { cell.source = cm.getValue(); changed(cell.id); });
        cm.on('focus', () => select(cell.id));
        editors.set(cell.id, cm); drawOutput(cell.id);
      }
    });
    $('notebook-title').value = notebook.title;
    $('notebook-source').textContent = sourceName ? sourceName : '';
    $('close-notebook').hidden = !sourceName;
    courseHeader();
    if (selected) select(selected);
    updateControls();
  }
  function toggleMarkdown(id) {
    if(engine.busy)return;
    if (markdownEditing.has(id)) renderMarkdownCell(id);
    else { markdownEditing.add(id); render(); const node=document.querySelector(`[data-id="${CSS.escape(id)}"] textarea`); node?.focus(); }
  }
  function renderMarkdownCell(id) { markdownEditing.delete(id); render(); }
  function addCell(type, after = selected) {
    const cell = {id: uid(), type, source: ''};
    const index = notebook.cells.findIndex(c => c.id === after);
    notebook.cells.splice(index < 0 ? notebook.cells.length : index+1, 0, cell);
    if (type === 'markdown') markdownEditing.add(cell.id);
    changed(type === 'code'); render(); focus(cell.id);
  }
  function nextCell(id) {
    const index = notebook.cells.findIndex(c => c.id === id);
    if (index === notebook.cells.length-1) addCell('code', id);
    else {const next=notebook.cells.slice(index+1).find(c=>c.type==='code');if(next)focus(next.id);else focus(notebook.cells[index+1].id);}
  }
  async function runAndNext(id) { if (engine.busy || !engine.ready) return; const result=await run(id); if (result?.ok) nextCell(id); }
  function message(text, error = false) { $('runtime-message').textContent=text; $('runtime-message').className='runtime-message show'+(error?' error':''); }
  async function run(id = null, all = false) {
    if (!engine.ready || engine.busy) return;
    autosave();
    $('runtime-message').className='runtime-message';
    const cells = notebook.cells.filter(c => c.type === 'code');
    if (!cells.length) return {ok: true};
    const target = all ? cells.length-1 : cells.findIndex(c => c.id === id);
    if (target < 0) return;
    updateCellState(cells[target].id,'Running…','running');
    try {
      const result = await engine.run(cells, target, all, output => {
        for (let i=output.index+1;i<cells.length;i++) {
          const previous=outputs.get(cells[i].id);
          if(previous){previous.stale=true;updateCellState(cells[i].id,'Stale','stale');}
        }
        outputs.set(output.id, output); drawOutput(output.id);
        if(!output.ok){message('Cell '+(output.index+1)+' needs attention. Check its output below.',true);document.querySelector('[data-id="'+output.id+'"]')?.scrollIntoView({block:'nearest'})}

      });
      if (!result) return;
      if (!result.ok && result.message) {
        const errorId = cells[result.cell ?? target]?.id;
        if (errorId) { outputs.set(errorId,{ok:false,events:[],error:result.message}); drawOutput(errorId); }
        message(result.message, true);
      }
      if (result.ok && result.diagnostics) message(result.diagnostics);
      $('runtime-status-text').textContent=(result.ok?'Done':'Error')+' · '+Math.round(result.milliseconds)+' ms'+(result.reused?' · warm':'');
      $('runtime-status').classList.toggle('error', !result.ok);
      $('timings').hidden=false; $('timing-detail').textContent=Math.round(result.milliseconds)+' ms · '+(result.reused?'earlier cells reused':'clean session');
      return result;
    } catch (error) { if (error.message !== 'Stopped.') message(error.message,true); return {ok:false}; }
    finally {
      for (const cell of cells) {
        const result=outputs.get(cell.id);
        if (result) updateCellState(cell.id,result.stale?'Stale':result.ok?'Done':'Error',result.stale?'stale':result.ok?'done':'error');
        else updateCellState(cell.id,'Not run','');
      }
    }
  }
  function setNotebook(data, name = '', handle = null) {
    autosave(); savedDrafts.set(notebook.id,JSON.parse(json())); notebook=normalize(data); menu(false); sourceName=name; fileHandle=handle;
    outputs.clear(); markdownEditing.clear(); selected=null; deleted=null; $('undo-toast').hidden=true;
    engine.reset(); render(); autosave(); window.scrollTo(0,0); $('runtime-message').className='runtime-message'; $('timings').hidden=true;
  }
  const blank = () => ({format:FORMAT,version:1,id:uid(),title:'Blood Notebook',cells:[{id:uid(),type:'code',source:''}]});
  const slug = () => (notebook.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'blood-notebook');
  function download(text, name, type) {
    const url=URL.createObjectURL(new Blob([text],{type})); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function save(as = false) {
    autosave();
    try {
      if (as && typeof window.showSaveFilePicker === 'function') {
        fileHandle=await window.showSaveFilePicker({suggestedName:slug()+'.bloodnb',types:[{description:'Blood notebook',accept:{'application/json':['.bloodnb']}}]});
      }
      if (fileHandle) {
        const writable=await fileHandle.createWritable(); await writable.write(json()); await writable.close(); sourceName=fileHandle.name;
      } else {
        let name=as ? prompt('Save notebook as:',slug()+'.bloodnb') : sourceName || slug()+'.bloodnb';
        if (!name) return; if (!name.endsWith('.bloodnb')) name += '.bloodnb';
        download(json(), name, 'application/json'); sourceName=name;
      }
      $('notebook-source').textContent=sourceName; $('close-notebook').hidden=false; autosave();
    } catch (error) { if (error.name !== 'AbortError') message('Could not save: '+error.message,true); }
  }
  function exportHTML() {
    autosave(); const copy=JSON.parse(json()); copy.id=uid();
    const pattern=/(<script id="embedded-notebook" type="application\/json">)[\s\S]*?(<\/script>)/;
    const html=pristineHTML.replace(pattern,(_,before,after)=>before+JSON.stringify(copy).replace(/</g,'\\u003c')+after);
    download(html,slug()+'.html','text/html');
  }
  const initial=normalize(embeddedNotebook);
  try { const active=localStorage.getItem(activeKey)||initial.id; notebook=normalize(JSON.parse(localStorage.getItem('blood-notebook:'+active) || JSON.stringify(initial))); sourceName=localStorage.getItem('blood-notebook-source:'+notebook.id)||''; }
  catch (_) { notebook=initial; }
  $('notebook-title').addEventListener('input',()=>{notebook.title=$('notebook-title').value;changed();});
  $('new-notebook').onclick=()=>setNotebook(blank()); $('close-notebook').onclick=()=>setNotebook(blank());
  $('add-code').onclick=()=>addCell('code'); $('add-markdown').onclick=()=>addCell('markdown');
  $('run-all').onclick=()=>run(null,true);
  $('clear-outputs').onclick=()=>{outputs.clear();notebook.cells.forEach(c=>{drawOutput(c.id);updateCellState(c.id,'Output cleared','');});};
  $('undo-delete').onclick=()=>{if(!deleted||deleted.notebookId!==notebook.id)return;notebook.cells.splice(Math.min(deleted.index,notebook.cells.length),0,deleted.cell);const id=deleted.cell.id;deleted=null;$('undo-toast').hidden=true;changed(true);render();focus(id);};
  $('download-notebook').onclick=()=>save(); $('save-as-notebook').onclick=()=>save(true); $('export-html').onclick=exportHTML;
  $('open-notebook').onclick=()=>$('import-file').click();
  $('import-file').onchange=async()=>{
    const file=$('import-file').files[0]; if(!file)return;
    try { const data=normalize(JSON.parse(await file.text())); data.id=uid(); setNotebook(data,file.name); }
    catch(error){message(error.message,true);} finally{$('import-file').value='';}
  };
  installCourse();
  $('stop-runtime').onclick=async()=>{
    autosave();for(const result of outputs.values())result.stale=true;
    message('Restarting the session. Your cells are preserved.');
    try{await engine.stop();render();message('Session restarted. Your cells are preserved.');}catch(error){message(error.message,true);}
  };
  $('help-button').onclick=()=>{$('help-dialog').showModal();}; $('help-close').onclick=()=>{$('help-dialog').close();};
  window.addEventListener('blood-status',event=>{$('runtime-status-text').textContent=event.detail;$('runtime-status').classList.remove('error');});
  window.addEventListener('blood-state',updateControls);
  window.addEventListener('blood-error',event=>message(event.detail.message,true));
  window.addEventListener('pagehide',autosave);
  document.addEventListener('keydown',event=>{if(!$('book-view').hidden&&(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='s'){event.preventDefault();save(event.shiftKey);}});
  render();
  window.notebookApp={run,save,exportHTML,setNotebook,addCell,get notebook(){return notebook;},get outputs(){return Array.from(outputs.entries());},setSource(id,source){const cell=notebook.cells.find(c=>c.id===id);if(!cell)return;if(editors.has(id))editors.get(id).setValue(source);else{cell.source=source;changed();render();}}};
  window.initialization=engine.start();
  window.initialization.catch(error=>{message(error.message,true);$('runtime-status-text').textContent='Compiler unavailable';updateControls();});
})();
