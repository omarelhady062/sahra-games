import {$,$$,esc,draw,snd,screen,btn,countdown,openRoom,lobby,roster,phone,isPhone,awake} from '../lib/ui.js';
import {WORDS} from './words.js';
const LV=['سهل','متوسط','صعب'],PTS=[5,7,10],HELP=2;
const M={say:['شرح','اشرحها من غير الكلمات الممنوعة',60],one:['كلمة واحدة','كل كلمة تقولها بتنقّص نقطة',60],act:['تمثيل','من غير ولا صوت',90]};
/* what the performer earns */
export const worth=(lv,m,said)=>Math.max(0,PTS[lv]-(m==='one'?said:0));
console.assert(worth(0,'one',3)===2&&worth(2,'say',9)===10&&worth(0,'one',9)===0,'worth');
isPhone?phonePart():host();

async function host(){
 awake();const R=await openRoom('bowl'),score={};let turn=-1;
 const pts=p=>score[p.name]||0,add=(p,n)=>score[p.name]=pts(p)+n;
 R.view=()=>({p:'wait'});R.push();
 await lobby(R,{title:'السلطانية',idea:'قدامك 12 كلمة. اختار 3، وكل واحدة بطريقة: شرح، وكلمة واحدة، وتمثيل.',min:3});
 for(;;){
  R.view=()=>({p:'wait',t:'استنى دورك',m:'واللي بيأدي دلوقتي حاول تعرف كلمته.'});R.event=()=>{};R.push();
  const nx=(turn+1)%R.players.length,tops=[...R.players].sort((a,b)=>pts(b)-pts(a));
  const v=await screen(`<section class="two"><div style="display:grid;gap:20px"><h1>مين عليه الدور؟</h1><div class="whos">${R.players.map((p,i)=>`<button class="who ${i===nx?'now':''}" data-k="p" data-v="${p.id}">${esc(p.name)}</button>`).join('')}</div><div class="act">${btn('p',`يلا يا ${esc(R.players[nx].name)}`,'go',R.players[nx].id)}${btn('qr','حد جديد يدخل','ghost','qr')}</div></div><ul class="list">${tops.map(p=>`<li><span>${esc(p.name)}</span><span>${pts(p)}</span></li>`).join('')}</ul></section>`);
  if(v==='qr'){await lobby(R,{title:'حد جديد؟',idea:'امسح الكود وادخل باسمك.',min:3});continue}
  const me=R.players.find(p=>p.id===v);if(!me)continue;turn=R.players.indexOf(me);
  const grid=WORDS.map((l,i)=>Array.from({length:4},()=>draw(l,'bowl'+i))),used=[],res=[];
  for(let s=0;s<3;s++){
   const top=()=>`<div class="steps">${LV.map((l,i)=>`<span class="${i<res.length?(res[i]?'ok':'no1'):i===s?'cur':''}">${l} ${i<res.length?'+'+res[i]:PTS[i]}</span>`).join('')}</div>`;
   R.view=p=>p===me?{p:'grid',g:grid.map(l=>l.map(x=>x.w)),s,used}:{p:'wait',t:`${esc(me.name)} بيختار`,m:'جهّزوا نفسكم تخمّنوا.'};
   const c=await screen(`<section class="two"><div style="display:grid;gap:22px">${top()}<h1>${esc(me.name)} بيختار كلمة</h1><p class="lead">كلمة ${LV[s]} بـ${PTS[s]} نقط</p>${btn('skip','عدّي الدور','ghost')}</div><img src="../lib/art/bowl.webp" alt=""></section>`,{init(done){R.changed=()=>{};R.event=(p,d)=>{if(p===me&&grid[s][d.w]&&M[d.m]&&!used.includes(d.m))done(d)};R.push()}});
   if(c==='skip')break;
   used.push(c.m);const w=grid[s][c.w];let said=0;
   const view=()=>p=>p===me?{p:'play',w:w.w,f:c.m==='say'?w.f:null,m:c.m,said,v:worth(s,c.m,said),o:R.players.filter(q=>q!==me).map(q=>[q.id,q.name])}:{p:'wait',t:'خمّن بصوت عالي!',m:`اللي يعرفها ياخد ${HELP} نقط.`};
   const r=await screen(`<section class="two"><div style="display:grid;gap:22px">${top()}<p class="lead">${esc(me.name)}</p><h1 style="font-size:clamp(50px,7vw,110px)">${M[c.m][0]}</h1><p class="lead">${M[c.m][1]}</p>${c.m==='one'?'<h2>قال <span id="sd">0</span> كلمات</h2>':''}</div><div class="mid"><div class="clock" style="width:min(30vw,300px);font-size:clamp(60px,9vw,130px)">${M[c.m][2]}</div></div></section>`,{init(done){
    countdown(M[c.m][2],()=>done({x:'time'}));R.view=view();
    R.event=(p,d)=>{if(p!==me)return;if(d.x==='word'&&c.m==='one'){said++;$('#sd').textContent=said;snd.tap();return}if(['got','ban','quit'].includes(d.x))done(d)};R.push()}});
   const got=r.x==='got',v2=got?worth(s,c.m,said):0,by=got&&R.players.find(p=>p.id===r.by);res.push(v2);add(me,v2);if(by&&by!==me)add(by,HELP);got?snd.good():snd.bad();
   R.view=p=>({p:'wait',t:got?'جابوها!':'راحت الكلمة',m:`الكلمة كانت «${w.w}».`});R.event=()=>{};R.push();
   await screen(`<div class="mid">${top()}<div class="word">${w.w}</div><h2>${got?`${esc(me.name)} +${v2}${by?`، و${esc(by.name)} +${HELP}`:''}`:{time:'الوقت خلص',ban:'قال كلمة ممنوعة',quit:'غلب حماره'}[r.x]}</h2>${btn('ok',s<2?'الكلمة اللي بعدها':'خلص الدور')}</div>`);
  }
 }
}

function phonePart(){
 phone('السلطانية',{
  grid(s,J){let w=null;
   screen(`<div class="sheet"><h2>اختار كلمة ${LV[s.s]}</h2>${s.g.map((l,i)=>`<section class="${i===s.s?'':'off'}"><div class="lv"><span>${LV[i]}</span><span>${PTS[i]} نقط</span></div><div class="g4">${l.map((x,j)=>`<button class="wd" ${i===s.s?`data-k="w" data-v="${j}"`:'disabled'}>${x}</button>`).join('')}</div></section>`).join('')}<div id="how" hidden><h2>هتعملها إزاي؟</h2><div style="display:grid;gap:10px;margin-top:10px">${Object.entries(M).filter(([k])=>!s.used.includes(k)).map(([k,m])=>btn('m',m[0],'go wide',k)).join('')}</div></div></div>`,{on:{w(v,e){w=+v;$$('.wd').forEach(b=>b.classList.toggle('on',b===e));$('#how').hidden=false;$('#how').scrollIntoView({behavior:'smooth',block:'end'})},m(v,e){$$('#how button').forEach(b=>b.disabled=true);J.send({w,m:v})}}})},
  play(s,J,old){
   /* counting a spoken word must not rebuild the screen under the finger */
   if(old?.p==='play'&&old.w===s.w&&$('#sd')){$('#sd').textContent=s.said;$('#vl').textContent=s.v;return}
   navigator.vibrate?.(150);
   screen(`<div class="mid"><p><b>${M[s.m][0]}</b>، ${M[s.m][1]}</p><div class="word">${s.w}</div>${s.f?`<p>ممنوع تقول:</p><div class="no">${s.f.map(x=>`<b>${x}</b>`).join('')}</div>`:''}${s.m==='one'?`<h2><span id="sd">${s.said}</span> كلمات، فاضلك <span id="vl">${s.v}</span></h2>${btn('word','قلت كلمة','alt wide')}`:''}${btn('got','حد جابها!')}${s.f?btn('ban','قلت كلمة ممنوعة','ghost wide'):''}${btn('quit','غلب حماري','ghost wide')}</div>`,{on:{
    word:()=>J.send({x:'word'}),ban:()=>J.send({x:'ban'}),quit:()=>J.send({x:'quit'}),
    got:()=>{screen(`<div class="mid"><h1>مين جابها؟</h1><div class="chips">${s.o.map(([i,n])=>btn('n',esc(n),'chip',i)).join('')}</div></div>`,{on:{n:(v,e)=>{$$('.chip').forEach(b=>b.disabled=true);J.send({x:'got',by:v})}}})}}});
  }
 });
}
