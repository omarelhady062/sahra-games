import {$,$$,esc,shuffle,draw,snd,screen,btn,countdown,openRoom,lobby,roster,phone,isPhone,awake} from '../lib/ui.js';

const THEMES=`حاجات بتوجع: 1 شكة دبوس، 100 ألم ميتوصفش|أعذار للتأخير: 1 مكشوف، 100 محدش يقدر يكدّبك|مواقف محرجة: 1 عادي، 100 تسيب البلد|حاجات بتخوّف: 1 ولا حاجة، 100 رعب|كذب: 1 كذبة بيضا، 100 كارثة|أكل: 1 مقرف، 100 تحلم بيه|حاجات تعملها الفجر: 1 عادي، 100 جنان|هدايا: 1 تترمي، 100 تعيّطك|لعيبة كورة: 1 فاشل، 100 أسطورة|أفلام: 1 تنام فيه، 100 تحفة|أماكن تصيّف فيها: 1 ولا أروحها، 100 الجنة|حاجات غالية: 1 ببلاش، 100 تبيع كليتك|شغلانات: 1 راحة، 100 طحن|حاجات تقولها لمامتك: 1 عادي، 100 مستحيل|حاجات تاخدها جزيرة مهجورة: 1 ملهاش لازمة، 100 من غيرها تموت|أصوات: 1 همس، 100 يطرش|سرعة: 1 سلحفاة، 100 صاروخ|أغاني في فرح: 1 تفضّي القاعة، 100 الكل على المسرح|حاجات تضايق في المواصلات: 1 عادي، 100 أنزل أمشي|مشاهير: 1 محدش يعرفه، 100 الكوكب كله يعرفه|أسباب تعمل بلوك: 1 تافه، 100 حقك|حاجات تضحّك: 1 سخيفة، 100 هتموت من الضحك|حيوانات: 1 تدوسه، 100 يبلعك|ريحة: 1 ولا كأنها موجودة، 100 تهرب من الشارع`.split('|');
const SEC=90;

/* a card is right only if nobody, the player included, still holds a lower one */
export const lower=(hands,n)=>[...hands].flatMap(([p,h])=>h.filter(x=>x<n).map(x=>[p,x])).sort((a,b)=>a[1]-b[1]);
console.assert(lower(new Map([['a',[5]],['b',[9,2]]]),5).length===1&&lower(new Map([['a',[5]],['b',[9]]]),5).length===0,'lower');

isPhone?phonePart():host();

async function host(){
 awake();const R=await openRoom('numbers');let mode='mind',best=0;
 for(;;){
  R.view=()=>({p:'wait'});R.event=()=>{};R.push();
  await lobby(R,{title:'الأرقام',idea:'نزّلوا الورق من الصغير للكبير، وكلكم ضد اللعبة.',min:2,
   extra:`<div class="chips">${btn('m','من غير ولا كلمة','chip '+(mode==='mind'?'on':''),'mind')}${btn('m','بموضوع وتلميحات','chip '+(mode==='topic'?'on':''),'topic')}</div><p id="how"></p>`,
   on:{m:(v,e)=>{mode=v;$$('button',e.parentElement).forEach(b=>b.classList.toggle('on',b===e));how()}},init:how});
  for(let lv=1;;lv++){const r=await level(R,mode,lv,best);best=Math.max(best,r.won?lv:lv-1);if(!r.next)break}
 }
 function how(){$('#how').textContent=mode==='mind'?'ممنوع الكلام والإشارات. حسّوا بالوقت وانزلوا في اللحظة الصح.':'قول حاجة على قد رقمك من غير ما تقوله، ورتبوا نفسكم بالكلام.'}
}

async function level(R,mode,lv,best){
 const P=[...R.players],each=Math.min(lv,Math.floor(100/P.length)),deck=shuffle(Array.from({length:100},(_,i)=>i+1)),hands=new Map(P.map(p=>[p,deck.splice(0,each).sort((a,b)=>a-b)])),played=[],theme=mode==='topic'?draw(THEMES,'themes'):'';
 const total=P.length*each,[tt,ts]=theme.split(':');
 R.view=p=>hands.has(p)?{p:'hand',h:hands.get(p),top:played.at(-1)?.n||0,t:tt||'',s:ts||'',lv}:{p:'wait',m:'استنى الدور الجاي.'};
 const face=(x,c='')=>`<div class="pc ${c}">${x.n}<small>${esc(x.p.name)}</small></div>`;
 const end=await screen(`<section class="table"><div class="top"><div><h2>الدور ${lv}</h2><p>${each===1?'ورقة':each===2?'ورقتين':each+' ورقات'} لكل واحد</p></div><div class="theme">${theme?`${tt}<br><small style="font-size:.55em;font-weight:600">${ts}</small>`:'من غير ولا كلمة'}</div><div class="clock" role="timer">${SEC}</div></div><div class="pile" id="pile"></div><div class="top"><div id="ro"></div><b id="left"></b></div></section>`,{init(res){
  let cd;const arm=()=>{cd?.stop();cd=countdown(SEC,()=>res({why:'time'}))};
  const paint=()=>{$('#pile').innerHTML=played.length?played.slice(0,-1).map(x=>face(x)).join('')+face(played.at(-1),'last'):`<div class="pc back last"></div>`;$('#ro').innerHTML=roster(R,p=>hands.get(p)?.length===0?'ok':'');$('#left').textContent=`فاضل ${total-played.length} من ${total}`};
  R.changed=()=>{if($('#ro'))$('#ro').innerHTML=roster(R,p=>hands.get(p)?.length===0?'ok':'')};
  R.event=(p,d)=>{const h=hands.get(p),n=d.n;if(!h?.includes(n)||played.bad)return;
   h.splice(h.indexOf(n),1);const low=lower(hands,n);played.push({n,p});
   if(low.length){played.bad=true;cd.stop();paint();$('.last').classList.add('bad');R.push();setTimeout(()=>res({why:'low',n,p,low}),1100);return}
   snd.card();paint();R.push();if(played.length===total){cd.stop();setTimeout(()=>res({why:'win'}),900)}else arm()};
  paint();R.push();arm();
 }});
 R.event=()=>{};R.changed=()=>{};const won=end.why==='win';won?snd.good():snd.boom();
 R.view=()=>({p:'wait',t:won?'كسبتوا الدور!':'خسرتوا',m:won?'الدور الجاي فيه ورقة زيادة.':'بصوا على اللاب.'});R.push();
 const rest=[...hands].flatMap(([p,h])=>h.map(n=>({n,p}))).sort((a,b)=>a.n-b.n);
 const v=await screen(`<section class="table"><div class="mid" style="flex:none"><h1>${won?'كسبتوا الدور '+lv+'!':end.why==='time'?'الوقت خلص!':'غلط! خسرتوا'}</h1><p class="lead">${won?'كله نزل بالترتيب.':end.why==='time'?'محدش نزّل في دقيقة ونص.':`${esc(end.p.name)} نزّل ${end.n}، و${esc(end.low[0][0].name)} كان معاه ${end.low[0][1]}.`}</p></div><div class="pile">${played.map((x,i)=>face(x,!won&&end.why==='low'&&i===played.length-1?'bad':'')).join('')}${rest.length?`<b style="flex-basis:100%;text-align:center">اللي كان فاضل</b>${rest.slice(0,24).map(x=>face(x)).join('')}`:''}</div><div class="act" style="justify-content:center">${won&&each<Math.floor(100/P.length)?btn('next','الدور اللي بعده'):btn('again','من الأول')}${btn('home','غيّر النوع','ghost')}<b>أحسن دور: ${Math.max(best,won?lv:lv-1)}</b></div></section>`);
 if(v==='again'){return{won,next:await restart(R,mode,best)}}
 return{won,next:v==='next'};
}
/* losing starts again from one card without going back to the lobby */
async function restart(R,mode,best){for(let lv=1;;lv++){const r=await level(R,mode,lv,best);best=Math.max(best,r.won?lv:lv-1);if(!r.next)return false}}

function phonePart(){
 let sel=null;
 phone('الأرقام',{hand(s,J,old){
  if(!s.h.includes(sel))sel=s.h.length===1?s.h[0]:null;
  if(!s.h.length){screen(`<div class="mid"><h1>ورقك خلص</h1><p>آخر ورقة نزلت: ${s.top}</p></div>`);return}
  if(old?.p!=='hand')navigator.vibrate?.(120);
  const w=s.h.length===1?'min(62vw,40vh)':s.h.length<=4?'min(38vw,26vh)':'min(25vw,17vh)';
  screen(`<div class="hand"><div class="mid" style="gap:4px">${s.t?`<h2>${s.t}</h2><p>${s.s}</p>`:'<h2>من غير ولا كلمة</h2>'}<p>${s.top?`آخر ورقة على الترابيزة: <b>${s.top}</b>`:'لسه مفيش ورق نزل'}</p></div><div class="cards" style="--w:${w}">${s.h.map(n=>`<button class="pc ${n===sel?'on':''}" data-k="c" data-v="${n}">${n}</button>`).join('')}</div><button class="go wide" style="margin:auto" data-k="ok" ${sel?'':'disabled'}>${sel?'نزّل '+sel:'اختار ورقة'}</button></div>`,{on:{
   c(v){sel=+v;$$('.pc').forEach(b=>b.classList.toggle('on',+b.dataset.v===sel));const g=$('[data-k=ok]');g.disabled=false;g.textContent='نزّل '+sel},ok:(v,e)=>{e.disabled=true;J.send({n:sel})}}});
 }});
}
