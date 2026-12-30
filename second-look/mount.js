const solutions=/*SOLUTIONS*/;
const fmt=n=>n.toLocaleString('en-US');
function register(q){
 const id=lessons.length;
 const code=solutions[id-3];
 starters.push(q.alter(code));repairs.push(code);lessons.push(q);
 if(starters[id]===code)throw Error('Missing starter '+id);
 $('hero').insertAdjacentHTML('beforeend',`<div class="art" id="art${id}" hidden><svg viewBox="0 0 414 142" aria-hidden="true"><ellipse cx="222" cy="129" rx="164" ry="7" fill="#e5dfce"/><circle cx="243" cy="66" r="62" fill="#f5ca77"/><g stroke="#397065" stroke-width="2"><path d="M63 52l-24 -8m16 29H16m53 18-23 12m300-61 21-10m-11 31h38m-45 15 21 7"/></g>${q.art}</svg></div>`);
 $('whys').insertAdjacentHTML('beforeend',`<details class="why" id="why${id}" hidden><summary><span>Why this matters</span> ${q.why.title}</summary><div class="story"><div><h3>${q.why.head}</h3><p>${q.why.text}</p></div><div class="try"><h3>${q.why.ask}</h3><div class="chips">${q.why.answers.map(([v],j)=>`<button id="story${id}b${j+1}">${v}</button>`).join('')}</div><p id="story${id}note" role="status">Try a choice. You can switch at any time.</p></div></div></details>`);
 storyChoices('story'+id+'b','story'+id+'note',q.why.answers.map(a=>a[1]));
 $('play').insertAdjacentHTML('beforeend',`<div class="newboard" id="board${id}" hidden>${q.board}</div>`);
 const memory={get:()=>examples[id],keep(v){examples[id]=v;latest[id]=null;save();evidence()}};
 q.mount(memory);
}
/*LESSONS*/
