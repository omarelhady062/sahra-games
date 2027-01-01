import {$,$$,screen,btn,every,snd,draw,awake} from '../lib/ui.js';
import {CATS} from './cats.js';
document.body.classList.add('phone');awake();
const names=Object.keys(CATS),KEY='boom-themes';let on;
try{on=JSON.parse(localStorage.getItem(KEY))?.filter(n=>CATS[n])}catch{}if(!on?.length)on=[...names];
const next=()=>{const n=on[Math.floor(Math.random()*on.length)];return[n,draw(CATS[n],'boom-'+n)]};
const art='<img class="bomb" src="../lib/art/bomb.webp" alt="">';
navigator.serviceWorker?.register('sw.js').catch(()=>{});
let cur=next();
for(;;){
 document.body.style.background='';
 const a=await screen(`<div class="b"><p><b>${cur[0]}</b></p><div class="q">${cur[1]}</div><div style="display:grid;gap:12px">${btn('fire','ولّع القنبلة')}${btn('new','غيّر السؤال','ghost')}${btn('set','الفئات','alt')}</div></div>`);
 if(a==='new'){cur=next();continue}
 if(a==='set'){await settings();cur=on.includes(cur[0])?cur:next();continue}
 /* hidden fuse, 20 to 70 seconds; the tick follows time passed, never time left */
 const fuse=20000+Math.random()*50000;let gone=0,prev=performance.now(),beat=0,pause=false;
 const r=await screen(`<div class="b"><div class="q" style="font-size:clamp(28px,8vw,46px)">${cur[1]}</div>${art}<div style="display:grid;gap:10px"><p>جاوب وناول الموبايل للي جنبك</p>${btn('p','وقّف ثانية','ghost')}</div></div>`,{on:{p:(v,e)=>{pause=!pause;prev=performance.now();e.textContent=pause?'كمّل':'وقّف ثانية';$('.bomb').style.animationPlayState=pause?'paused':''}},init(res){const id=every(()=>{
   const n=performance.now(),d=n-prev;prev=n;if(pause)return;gone+=d;beat-=d;
   if(beat<=0){snd.tick(gone>30000);beat=Math.max(190,1000-gone/50);$('.bomb').style.setProperty('--s',Math.max(.22,1-gone/55000)+'s')}
   if(gone>=fuse){clearInterval(id);res()}},40)}});void r;
 snd.boom();navigator.vibrate?.([400,80,700]);const f=document.createElement('div');f.className='flash';document.body.append(f);setTimeout(()=>f.remove(),900);document.body.style.background='#f0473a';
 await screen(`<div class="b"><p></p><div><div class="bang">بوم!</div><p class="lead">اللي ماسك الموبايل خسر.</p></div><button class="go" data-k="ok" style="background:#fff;color:#c62a1d" disabled>سؤال جديد</button></div>`,{init(){setTimeout(()=>{const b=$('[data-k=ok]');if(b)b.disabled=false},1200)}});
 cur=next();
}
async function settings(){
 const total=()=>on.reduce((a,n)=>a+CATS[n].length,0);
 await screen(`<div class="b"><h1>الفئات</h1><div class="chips themes" style="align-content:center">${names.map(n=>btn('t',`${n} ${CATS[n].length}`,'chip '+(on.includes(n)?'on':''),n)).join('')}</div><div style="display:grid;gap:12px"><p><b id="n">${total()}</b> سؤال شغالين</p>${btn('ok','تمام')}</div></div>`,{on:{t(v,e){if(on.includes(v)){if(on.length===1)return;on=on.filter(x=>x!==v)}else on.push(v);e.classList.toggle('on',on.includes(v));$('#n').textContent=total();try{localStorage.setItem(KEY,JSON.stringify(on))}catch{}}}});
}
