// One document, one editor library, one compiler worker. The array positions
// are notebook modules, the values are the related public puzzle numbers.
const companions = (() => {
  const links = [[],[1],[2],[1,5,7],[4],[4],[3,6],[5,6],[7,8],[3,8]];
  const el = id => document.getElementById(id);
  const two = n => String(n).padStart(2,'0');
  const lessons = JSON.parse(el('core-examples').textContent);
  let book, puzzles, active, waiting=false;
  function showLinks(isPuzzle,n) {
    const line=el(isPuzzle?'related-notes':'related-puzzles');
    const title=document.createElement('strong');
    title.textContent=isPuzzle?'Blood Notebook':'Second Look';
    line.replaceChildren(title);
    const ids=isPuzzle ? links.flatMap((xs,i)=>xs.includes(n)?[i]:[]) : links[n]||[1];
    for(const i of ids){
      const a=document.createElement('a');
      a.href='#'+(isPuzzle?'module':'puzzle')+'-'+two(i);
      a.textContent=two(i)+' · '+(isPuzzle?lessons[i-1].title:puzzles.title(i));
      line.append(a);
    }
  }
  function sync(kind,n){
    if(!active || kind!==active)return;
    const hash=n?'#'+kind+'-'+two(n):'';
    if(location.hash!==hash)history.replaceState(null,'',location.href.split('#')[0]+hash);
    showLinks(kind==='puzzle',n);
  }
  function open(){
    if(window.BloodEngine.busy){waiting=true;return}
    waiting=false;
    const match=/^#(module-0[1-9]|puzzle-0[1-8])$/.exec(location.hash);
    const puzzle=!!match && match[1].startsWith('puzzle');
    const n=match?Number(match[1].slice(-1)):null;
    if(active==='module'&&puzzle)book.save();
    active=puzzle?'puzzle':'module';
    el('book-view').hidden=puzzle; el('puzzle-view').hidden=!puzzle;
    el('book-theme').media=puzzle?'not all':'all';el('puzzle-theme').media=puzzle?'all':'not all';
    document.title='Blood Notebook';
    if(puzzle)puzzles.open(n);
    else if(n)book.open(n);
    showLinks(puzzle,puzzle?n:book.current());
    for(const cm of el(puzzle?'puzzle-view':'book-view').querySelectorAll('.CodeMirror'))cm.CodeMirror?.refresh();
    if(match)window.scrollTo(0,0);
  }
  return {
    registerBook(api){book=api},
    registerPuzzles(api){puzzles=api;open()},
    sync,
    start(){
      window.addEventListener('hashchange',open);
      window.addEventListener('blood-state',()=>{if(waiting&&!window.BloodEngine.busy)setTimeout(open,0)});
    }
  };
})();
