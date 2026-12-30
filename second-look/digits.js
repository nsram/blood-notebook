let num=/^(0|[1-9]\d{0,5})$/.test(stored.num)?String(stored.num):'120';
$('number').value=num;
let digitsDone=[];
const reversed=n=>Number([...String(n)].reverse().join(''));
function digitBoard(){
 clearHint();
 const start=digitsDone.length,remaining=num.slice(0,num.length-start);
 const state=digitsDone.at(-1)||{value:0,line:'Ready'};
 tiles('remaining',remaining,'result',remaining.length-1);
 tiles('built',String(state.value),'result');
 set('math',state.line);
 set('sum',remaining?'Add '+remaining.at(-1):'Add');
 set('append',remaining?'Append '+remaining.at(-1):'Append');
 for(const k of ['sum','append'])$(k).disabled=!remaining;
 $('undo2').disabled=!start;
 if(!start)note('What happens to the first digit?','Start at the right edge. Adding a digit to zero and appending it to zero give the same number. When will these moves begin to disagree?','Your first move');
 else if(state.value!==Number([...num].reverse().slice(0,start).join(''))){
  const at=digitsDone.findIndex((d,i)=>d.value!==Number([...num].reverse().slice(0,i+1).join('')));
  note('Two digits met in one place.','At move '+(at+1)+', '+digitsDone[at].line+'. Addition combines the values. To keep both digits, make room for the next one. Undo to that step or ask for a demonstration.','A different calculation');
 }else if(!remaining){
  note('The number is reversed.',num+' becomes '+state.value+'. '+(num.endsWith('0')&&num!=='0'?'A zero at the front of a number disappears. What would you keep for a printed ticket?':num===String(state.value)?'It reads the same both ways. Try 120 to see a zero change position.':'Try another number, or test the rule in Blood.'),'Your result');
 }else if(state.value===0)note('Where did the zero go?','Your first digit was zero. The number built so far is still zero. Move another digit and watch the result.','One step');
 else note('Keep the digits you have.','You have '+state.value+'. If the next digit is '+remaining.at(-1)+', which move keeps '+state.value+' in front of it?','One step');
 evidence();
}
function takeDigit(append){
 if(digitsDone.length===num.length)return;
 const before=digitsDone.at(-1)?.value||0,d=Number(num[num.length-digitsDone.length-1]);
 const value=(append?10:1)*before+d;
 digitsDone.push({value,line:before+(append?' × 10':'')+' + '+d+' = '+value});
 digitBoard();
}
function digitDemo(){
 const wrong=digitsDone.findIndex((d,i)=>d.value!==Number([...num].reverse().slice(0,i+1).join('')));
 if(wrong!==-1)digitsDone.length=wrong;
 else if(digitsDone.length===num.length)digitsDone=[];
 takeDigit(true);addHint('Multiplying by ten moves the current digits one place left. The new digit fits on the right.');
}
function loadNumber(){
 const next=$('number').value.trim();
 if(!/^(0|[1-9]\d{0,5})$/.test(next)){set('range','Try 0 to 999999 without leading zeros. The ticket exercise keeps those zeros.');return}
 num=next;digitsDone=[];latest[2]=null;save();digitBoard();
 set('range','Use a whole number from 0 to 999999.');
}
click('loadNumber',loadNumber);
$('number').addEventListener('keydown',e=>{if(e.key==='Enter')loadNumber()});
click('newNumber',()=>{const a=['120','105','1221','4300','91'];$('number').value=a[(a.indexOf(num)+1)%a.length];loadNumber()});
click('sum',()=>takeDigit(false));click('append',()=>takeDigit(true));
click('reset2',()=>{digitsDone=[];digitBoard()});click('undo2',()=>{digitsDone.pop();digitBoard()});
storyChoices('ticket','clerk',[
 'The four printed digits match in both directions. A program can preserve them as text, even when the first digit is zero.',
 'The number alone cannot distinguish 0110 from 110. Look at the two end digits on each ticket. Which one wins?'
]);
function digitReport(result,fail){
 if(fail<0){note('These examples all fit.','You reversed the digits, including zeros in the middle. Can you tell if a number is a palindrome by comparing it with its reversal?','A working rule');return}
 const t=result.cases[fail],a=result.output[fail],summary=t.call+' returned '+a+'. We expected '+t.want+'. ';
 const same=result.output.every((v,i)=>v===[...result.cases[i].call.replace(/\D/g,'')].reduce((x,y)=>x+Number(y),0));
 if(same)note('You found a digit sum.',summary+'Take 12. The loop sees 2 and then 1. How can you turn 2 into 20 before adding the 1?','A useful alternative');
 else note('Try this example.',summary+'Watch the last digit move. How should the value of out change before the next addition?','One step');
}
function ticketChoice(i){
 note(['That preserves the first zero.','The two checks disagree.','Check the two ends.'][i],
 ['On paper, 0220 matches its reverse. The numeric checker sees 220. What number does 220 become when reversed?',
 'The code 0220 reads the same backwards. As a number it becomes 220, which reverses to 22. Can you create another ticket that wins only on paper?',
 'The left and right ends are both 0. Remove the pair. The remaining digits are both 2. What happens when only the first zero disappears?'][i],'The ticket checker');
}
