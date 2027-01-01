/* Shared screens: laptop lobby, phone shell, sound, small helpers. */
import {hostRoom,joinRoom} from './net.js';
export const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const rnd=n=>Math.floor(Math.random()*n);
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* never repeat an item until the pool runs dry; remembered on this device */
export function draw(pool,name){let u;const K='used-'+name;try{u=JSON.parse(localStorage.getItem(K))}catch{}u=Array.isArray(u)?u:[];let left=pool.map((_,i)=>i).filter(i=>!u.includes(i));if(!left.length){u=[];left=pool.map((_,i)=>i)}const i=left[rnd(left.length)];u.push(i);try{localStorage.setItem(K,JSON.stringify(u))}catch{}return pool[i]}
/* sound */
let ac;const wake=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}};
for(const e of['pointerdown','keydown','touchend'])addEventListener(e,wake);
export function beep(f=880,d=.06,type='square',v=.07,w=0){if(!ac)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const noise=(d,f,v)=>{if(!ac)return;const n=ac.sampleRate*d,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;l.type='lowpass';l.frequency.value=f;g.gain.value=v;s.connect(l).connect(g).connect(ac.destination);s.start()};
export const snd={tick:h=>beep(h?1500:1000,.04,'square',h?.16:.1),tap:()=>noise(.05,2400,.3),good:()=>[523,659,784].forEach((f,i)=>beep(f,.35,'triangle',.18,i*.09)),bad:()=>{beep(185,.5,'sawtooth',.12);beep(139,.7,'sawtooth',.12,.12)},boom:()=>{noise(2,700,1.4);noise(.5,3000,.6);beep(50,1.6,'sine',.7)},card:()=>noise(.09,3200,.4)};
export const awake=()=>{const f=()=>navigator.wakeLock?.request('screen').catch(()=>{});f();document.addEventListener('visibilitychange',()=>document.hidden||f());addEventListener('pointerdown',f,{once:true})};
/* screens */
let timers=[];
export const every=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t};
export const btn=(k,t,c='go',v='')=>`<button data-k="${k}" data-v="${esc(v)}" class="${c}">${t}</button>`;
/* shows html; resolves with what was clicked unless on[k] handles it */
export function screen(html,{on={},init}={}){
 timers.forEach(clearInterval);timers=[];const root=$('#ui');root.innerHTML=html;
 return new Promise(res=>{for(const e of $$('[data-k]',root))e.addEventListener('click',()=>{snd.tap();const h=on[e.dataset.k];h?h(e.dataset.v,e,res):res(e.dataset.v||e.dataset.k)});init?.(res,root)});
}
export function countdown(sec,done,{el=$('.clock'),hot=10,from=sec}={}){let l=from,prev=performance.now(),w=Math.ceil(l),run=true;const paint=()=>{if(el?.isConnected){el.textContent=Math.ceil(l);el.style.setProperty('--p',l/sec*100+'%');el.classList.toggle('hot',l<=hot)}};paint();const id=every(()=>{const n=performance.now();if(run)l=Math.max(0,l-(n-prev)/1000);prev=n;if(!run)return;paint();if(Math.ceil(l)<w){w=Math.ceil(l);snd.tick(w<=hot)}if(l<=0){run=false;clearInterval(id);done()}},100);return{left:()=>l,stop(){run=false},go(){run=true}}}
export const qr=url=>{const q=window.qrcode(0,'L');q.addData(url);q.make();return`<div class="qr">${q.createSvgTag({cellSize:4,margin:0,scalable:true})}</div>`};
export const pens=['#e5383b','#2677f0','#12a374','#ff8c1a','#8a3ffc','#111118','#d61f8c','#8a5a2b','#00a5b8','#7a9a01','#5b6b8c','#b30059'];

/* ---- laptop: open the room, show the QR, wait for players ---- */
export async function openRoom(game){
 const ui=$('#ui');ui.innerHTML='<div class="mid"><h1>بنفتح الجلسة…</h1></div>';
 try{return await hostRoom(game)}catch{await screen(`<div class="mid"><h1>مفيش نت كفاية</h1><p>الموبايلات بتدخل عن طريق النت. اتأكدوا من النت وجربوا تاني.</p>${btn('ok','جرّب تاني')}</div>`);location.reload();return new Promise(()=>{})}
}
export function lobby(R,{title,idea,min,extra='',on={},init}){
 const list=()=>R.players.map(p=>`<button class="who ${R.here(p)?'':'off'}" data-id="${p.id}" title="شيله من اللعبة">${esc(p.name)}</button>`).join('')||'<p>مستنيين أول واحد يمسح الكود…</p>';
 return screen(`<section class="lobby"><div class="scan">${qr(R.url)}<b>امسح وادخل باسمك</b></div><div class="info"><h1>${title}</h1><p class="lead">${idea}</p>${extra}<h3><span id="cnt">${R.players.length}</span> دخلوا</h3><div class="whos" id="whos">${list()}</div><div class="act">${btn('start','يلا نبدأ')}<span id="need"></span></div></div></section>`,{on,init(res,root){
  const sync=()=>{if(!$('#whos'))return;$('#whos').innerHTML=list();$('#cnt').textContent=R.players.length;const ok=R.players.length>=min;$('[data-k=start]').disabled=!ok;$('#need').textContent=ok?(R.online?'':'النت فصل، بيرجع لوحده…'):`محتاجين ${min} على الأقل`;
   $$('.who').forEach(b=>b.onclick=()=>{if(b.dataset.s){R.remove(R.players.find(p=>p.id===b.dataset.id));return}b.dataset.s=1;b.textContent='أشيله؟'})};
  R.changed=sync;sync();init?.(res,root)}});
}
/* small strip of names with who is connected */
export const roster=(R,mark=()=>'' )=>`<div class="whos sm">${R.players.map(p=>`<span class="who ${R.here(p)?'':'off'} ${mark(p)}">${esc(p.name)}</span>`).join('')}</div>`;

/* ---- phone: ask the name once, then draw whatever the laptop says ---- */
export async function phone(title,draws){
 document.body.classList.add('phone');awake();const ui=$('#ui');let last='',started=false;
 const J=await joinRoom({onLink:ok=>document.body.classList.toggle('cut',!ok),onState(s,me){if(!started&&!J?.name)return;started=true;const k=JSON.stringify(s);if(k===last)return;const old=last&&JSON.parse(last);last=k;
  if(s.p==='out'){ui.innerHTML='<div class="mid"><h1>خرجت من اللعبة</h1><p>امسح الكود تاني لو عايز ترجع.</p></div>';return}
  if(s.p==='full'){ui.innerHTML='<div class="mid"><h1>الجلسة مليانة</h1></div>';return}
  if(s.p==='wait'){screen(`<div class="mid"><h1>${s.t||'إنت جوه!'}</h1><p>${s.m||'بص على اللاب، اللعبة هتبدأ دلوقتي.'}</p></div>`);return}
  draws[s.p]?.(s,J,old,me)}});
 if(!J){ui.innerHTML='<div class="mid"><h1>اللينك ناقص</h1><p>امسح الكود من على شاشة اللاب.</p></div>';return}
 const wait=()=>{if(!started)ui.innerHTML='<div class="mid"><h1>بندخّلك…</h1><p>لو طوّلت، اتأكد إن صفحة اللعبة مفتوحة على اللاب.</p></div>'};
 if(J.name)return wait();
 screen(`<div class="mid"><h1>${title}</h1><p>اسمك إيه؟</p><input type="text" id="nm" maxlength="14" autocomplete="off" aria-label="اسمك">${btn('ok','ادخل')}</div>`,{on:{ok(){const n=$('#nm').value.trim();if(!n)return $('#nm').focus();J.setName(n);wait()}},init(){$('#nm').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('[data-k=ok]').click()}})}});
}
export const isPhone=location.hash.split('.').length===3;
