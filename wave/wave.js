import {$,$$,esc,rnd,screen,btn,countdown,snd,beep,draw,qr,awake} from '../lib/ui.js';
import {Q} from './q.js';
awake();
const wedge=(a,b,f)=>{const p=v=>{const t=Math.PI*(1-Math.max(0,Math.min(100,v))/100);return`${200+170*Math.cos(t)} ${190-170*Math.sin(t)}`};return`<path d="M200 190L${p(a)}A170 170 0 0 1 ${p(b)}Z" fill="${f}"/>`};
const dial=(v,t)=>`<svg viewBox="0 0 400 212" aria-hidden="true"><path d="M8 200a192 192 0 01384 0z" fill="#fff"/>${wedge(0,100,'#dfe7ff')}${t==null?'':wedge(t-17,t+17,'#ffd166')+wedge(t-10,t+10,'#ff9a3c')+wedge(t-4,t+4,'#f0473a')}${Array.from({length:21},(_,i)=>{const a=Math.PI*(1-i/20),k=i%5?160:150;return`<path d="M${200+170*Math.cos(a)} ${190-170*Math.sin(a)}L${200+k*Math.cos(a)} ${190-k*Math.sin(a)}" stroke="#1b1b22" stroke-width="${i%5?1.5:3}"/>`}).join('')}${v==null?'':`<g transform="rotate(${v*1.8-90} 200 190)"><path d="M193 190L198 38h4l5 152z" fill="#1b1b22"/></g>`}<circle cx="200" cy="190" r="17" fill="#1b1b22"/></svg>`;
const ends=q=>`<div class="ends"><b>${q[0]}</b><b>${q[1]}</b></div>`;
/* distance to points; the other team steals one by naming the right side */
export const points=d=>d<=4?4:d<=10?3:d<=17?2:0;
console.assert(points(4)===4&&points(11)===2&&points(18)===0,'points');
const pack=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const T=['الفريق الأحمر','الفريق الأزرق'],C=['r','bl'];

if(location.hash.startsWith('#s'))secretPage();else menu();

/* opened from the QR: shows the hidden target, nothing else */
function secretPage(){let o;try{o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(2).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch{}
 document.body.classList.add('phone');addEventListener('hashchange',()=>location.reload());
 if(!Array.isArray(o)){$('#ui').innerHTML='<div class="mid"><h1>اللينك ناقص</h1></div>';return}
 screen(`<div class="mid"><h1>الهدف ليك إنت بس</h1><p>اتأكد إن محدش شايف شاشتك.</p>${btn('ok','وريني')}</div>`).then(()=>{$('#ui').innerHTML=`<div class="w"><h2 style="text-align:center">الهدف في الأحمر</h2><div class="dial">${dial(null,+o[0])}</div>${ends([esc(o[1]),esc(o[2])])}<p style="text-align:center">قول جملة واحدة توصّلهم للمكان ده، واسكت.</p></div>`})}

async function menu(){
 let cats=Object.keys(Q),mode='teams';const all=[...cats];
 await screen(`<div class="w"><h1>على الموجة</h1><p class="lead">واحد شايف الهدف، ويوصّلكم ليه بجملة واحدة.</p><div class="chips">${btn('m','فريقين ضد بعض','chip on','teams')}${btn('m','كلنا ضد اللعبة','chip','all')}</div><h3>الفئات</h3><div class="chips">${all.map(c=>btn('c',c,'chip on',c)).join('')}</div><p><b id="n">${all.length*20}</b> سؤال</p><div class="act">${btn('ok','يلا')}</div></div>`,{on:{m(v,e){mode=v;$$('button',e.parentElement).forEach(b=>b.classList.toggle('on',b===e))},c(v,e){if(cats.includes(v)){if(cats.length===1)return;cats=cats.filter(x=>x!==v)}else cats.push(v);e.classList.toggle('on',cats.includes(v));$('#n').textContent=cats.length*20}}});
 const p=[0,0];let lives=3,won=0;
 const sc=()=>mode==='teams'?`<div class="sc"><span class="r">${p[0]}</span><span class="bl">${p[1]}</span></div>`:`<b>النقط ${won}، فاضل ${lives} أرواح</b>`;
 for(let i=0;;i++){
  const t=i%2,who=mode==='teams'?`<h2>${T[t]}</h2>`:`<h2>سؤال ${i+1}</h2>`;let cat,q;
  do{cat=cats[rnd(cats.length)];q=draw(Q[cat],'wave-'+cat)}while(await screen(`<div class="w"><div class="top">${who}${sc()}</div><p class="lead">${cat}</p>${ends(q)}<div class="act">${btn('ok','حلو، نلعبه')}${btn('new','غيّره','ghost')}</div></div>`)==='new');
  const aim=6+rnd(89),url=location.href.split('#')[0]+'#s'+pack([aim,...q]);
  const s=await screen(`<div class="w"><div class="top">${who}<b>اللي هيوصّل بس</b></div><div class="shareq">${qr(url)}<div style="display:grid;gap:16px"><h1>مين هيوصّلكم؟</h1><p class="lead">يمسح الكود بموبايله ويشوف الهدف لوحده.</p><div class="act">${btn('ok','شافه، نخمّن')}${btn('here','وريني على الجهاز ده','ghost')}</div></div></div></div>`);
  if(s==='here')await screen(`<div class="w"><div class="top"><h2>الهدف في الأحمر</h2><b>الباقي يبص بعيد</b></div><div class="dial">${dial(null,aim)}</div>${ends(q)}<div class="act">${btn('ok','حفظته، خبّيه')}</div></div>`);
  let v=50;
  await screen(`<div class="w"><div class="top">${who}<div class="clock">60</div></div><div class="dial" id="d">${dial(50)}</div>${ends(q)}<div class="act">${btn('ok','ثبّتوا المؤشر')}<p>حرّكوا المؤشر بإيدكم.</p></div></div>`,{init(res){const d=$('#d');const at=e=>{const b=d.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*400-200,y=190-(e.clientY-b.top)/b.height*212;v=Math.max(0,Math.min(100,Math.round(100-Math.atan2(Math.max(0,y),x)/Math.PI*100)));d.innerHTML=dial(v);beep(300+v*5,.03,'triangle',.04)};d.onpointerdown=e=>{try{d.setPointerCapture(e.pointerId)}catch{}at(e)};d.onpointermove=e=>{if(e.buttons)at(e)};d.tabIndex=0;d.setAttribute('role','slider');d.setAttribute('aria-label','مكان المؤشر');d.onkeydown=e=>{const k={ArrowLeft:-2,ArrowRight:2}[e.key];if(k){v=Math.max(0,Math.min(100,v+k));d.innerHTML=dial(v)}};countdown(60,res)}});
  const dist=Math.abs(v-aim),got=points(dist);let steal=false;
  if(mode==='teams'){const a=await screen(`<div class="w"><div class="top"><h2>${T[1-t]} يخطف نقطة</h2>${sc()}</div><div class="dial">${dial(v)}</div>${ends(q)}<p class="lead" style="text-align:center">الهدف الحقيقي فين من المؤشر؟</p><div class="half">${btn('s','ناحية الشمال','go','L')}${btn('s','ناحية اليمين','go','R')}</div></div>`);steal=dist>4&&(a==='L')===(aim<v);p[t]+=got;p[1-t]+=steal?1:0}
  else{won+=got;if(!got)lives--}
  got?snd.good():snd.bad();const over=mode==='teams'?i%2===1&&Math.max(...p)>=15&&p[0]!==p[1]:!lives;
  await screen(`<div class="w"><div class="top"><h1>${got===4?'في قلب الهدف!':got?'قريبة! +'+got:'بعيد خالص'}</h1>${sc()}</div><div class="dial">${dial(v,aim)}</div>${ends(q)}${steal?`<p class="lead">${T[1-t]} خطف نقطة.</p>`:''}<div class="act">${btn('ok',over?'النتيجة':'السؤال اللي بعده')}</div></div>`);
  if(over){snd.good();await screen(`<div class="mid"><h1>${mode==='teams'?`${T[p[0]>p[1]?0:1]} كسب!`:`جبتوا ${won} نقطة`}</h1><p class="lead">${mode==='teams'?`${p[0]} ضد ${p[1]}`:`في ${i+1} سؤال`}</p>${btn('ok','نلعب تاني')}</div>`);return menu()}
 }
}
