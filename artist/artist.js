import {$,$$,esc,rnd,shuffle,draw,snd,screen,btn,every,countdown,pens,openRoom,lobby,roster,phone,isPhone,awake} from '../lib/ui.js';

/* [kind, word, close word for the "near word" mode] */
const W=`حيوان:قطة:كلب|حيوان:فيل:فرس النهر|حيوان:جمل:حصان|حيوان:بطة:وزة|حيوان:زرافة:جمل|حيوان:سمكة:دولفين|حيوان:عقرب:سرطان البحر|حيوان:نحلة:فراشة|حيوان:أرنب:كانجارو|حيوان:تمساح:سحلية|حيوان:بطريق:بومة|حيوان:سلحفاة:حلزون
أكل:بيتزا:فطيرة|أكل:بطيخة:برتقانة|أكل:موزة:خيارة|أكل:برجر:سندوتش فول|أكل:آيس كريم:غزل بنات|أكل:بيض مقلي:بان كيك|أكل:تورتة:جاتوه|أكل:كوز درة:جزرة|أكل:عنب:فراولة
في البيت:مروحة:دفاية|في البيت:تلاجة:دولاب|في البيت:كرسي:كنبة|في البيت:سرير:كنبة|في البيت:لمبة:شمعة|في البيت:غسالة:بوتاجاز|في البيت:مراية:شباك|في البيت:سلم:كوبري|في البيت:مقص:سكينة|في البيت:ساعة حيطة:بوصلة
مواصلات:توك توك:موتوسيكل|مواصلات:مركب:غواصة|مواصلات:طيارة:صاروخ|مواصلات:ميكروباص:أتوبيس|مواصلات:عجلة:موتوسيكل|مواصلات:قطر:مترو|مواصلات:هليكوبتر:طيارة
لبس:نضارة:منظار|لبس:شبشب:جزمة|لبس:طاقية:خوذة|لبس:كرافتة:كوفية|لبس:جوانتي:شراب
مكان:الأهرامات:خيمة|مكان:شاطئ:جزيرة|مكان:برج القاهرة:برج إيفل|مكان:جامع:قلعة|مكان:ملعب كورة:حمام سباحة|مكان:سينما:مسرح
موقف:عيد ميلاد:فرح|موقف:مطرة:عاصفة|موقف:زحمة مرور:حادثة|موقف:صيد سمك:غطس|موقف:حلاق:دكتور سنان`.split(/[|\n]/).map(x=>x.split(':'));

/* drawing helpers: a stroke is {c: pen, p: [x,y,x,y…]} in 0..1000 */
const ink=(cv,st)=>{const r=cv.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1),n=Math.round(r.width*k);if(cv.width!==n)cv.width=cv.height=n;const x=cv.getContext('2d'),u=n/1000;x.clearRect(0,0,n,n);x.lineCap=x.lineJoin='round';x.lineWidth=13*u;for(const s of st){if(!s.p.length)continue;x.strokeStyle=pens[s.c%pens.length];x.beginPath();x.moveTo(s.p[0]*u,s.p[1]*u);for(let i=2;i<s.p.length;i+=2)x.lineTo(s.p[i]*u,s.p[i+1]*u);if(s.p.length<4)x.lineTo(s.p[0]*u+1,s.p[1]*u);x.stroke()}};
const okStroke=p=>Array.isArray(p)&&p.length>1&&p.length<4000&&p.every(v=>Number.isFinite(v)&&v>=-50&&v<=1050);

isPhone?phonePart():host();

async function host(){
 awake();const R=await openRoom('artist'),score={};let mode='x',fakes=1;
 for(;;){
  R.view=()=>({p:'wait'});R.push();
  const auto=()=>R.players.length>=8?2:1;
  await lobby(R,{title:'الرسام المزيف',idea:'كلكم بترسموا نفس الحاجة، وواحد فيكم مش عارف هي إيه.',min:3,
   extra:`<div class="chips">${btn('m','المزيف مش عارف حاجة','chip '+(mode==='x'?'on':''),'x')}${btn('m','المزيف معاه كلمة قريبة','chip '+(mode==='near'?'on':''),'near')}</div><div class="chips">${btn('f','مزيف واحد','chip '+(fakes===1?'on':''),1)}${btn('f','مزيفين اتنين','chip '+(fakes===2?'on':''),2)}</div>`,
   on:{m:(v,e)=>{mode=v;pick(e)},f:(v,e)=>{fakes=+v;pick(e)}},init(){if(!R.touched&&auto()===2)$('[data-k=f][data-v="2"]').click();R.touched=1}});
  await round(R,mode,R.players.length>=5?fakes:1,score);
 }
}
const pick=e=>$$('button',e.parentElement).forEach(b=>b.classList.toggle('on',b===e));

async function round(R,mode,nf,score){
 const P=shuffle(R.players),[cat,word,near]=draw(W,'artist'),fake=shuffle(P).slice(0,nf),st=[],col=p=>P.indexOf(p);let live=null;
 const inGame=p=>P.includes(p);
 const all=(mark)=>roster(R,mark);
 /* wait until every seated phone answers; names show who is missing */
 const collect=(html,view,take,skip)=>{const got=new Map();R.view=p=>!inGame(p)?{p:'wait',m:'استنى الدور الجاي.'}:got.has(p)?{p:'wait',t:'تمام',m:'مستنيين الباقي.'}:view(p);
  return screen(html+`<div class="act" style="flex:none"><div id="ro">${all()}</div>${btn('skip',skip,'ghost')}</div>`,{on:{skip:(v,e,res)=>res(got)},init(res){const sync=()=>{if($('#ro'))$('#ro').innerHTML=all(p=>got.has(p)?'ok':'')};R.changed=()=>{sync();if(P.every(p=>got.has(p)||!R.players.includes(p)))res(got)};R.event=(p,d)=>{if(inGame(p)&&!got.has(p)&&take(p,d,got)){snd.card();R.push(p);R.changed()}};R.push();if($('#cv'))paint()}})};
 await collect('<div class="mid"><h1>بصوا على موبايلاتكم</h1><p class="lead">كل واحد يشوف كلمته ويدوس «فهمت».</p></div>',p=>({p:'secret',cat,mode,w:fake.includes(p)?(mode==='near'?near:null):word}),(p,d,g)=>d.ok&&g.set(p,1),'كمّل من غير الباقي');

 const desk=side=>`<section class="desk"><canvas class="paper" id="cv" aria-label="الرسمة"></canvas><div class="side">${side}</div></section>`;
 const paint=()=>{const c=$('#cv');if(c)ink(c,live?[...st,live]:st)};addEventListener('resize',paint);
 for(let lap=1;lap<=2;lap++){
  for(const p of P){
   if(!R.players.includes(p))continue;live={c:col(p),p:[]};
   R.view=q=>q===p?{p:'draw',c:col(p),st,cat,lap}:{p:'wait',t:`${esc(p.name)} بيرسم`,m:'بص على اللاب.'};
   await screen(desk(`<p class="lead">النوع: ${cat}. لفة ${lap}</p><h1><i class="dot" style="background:${pens[col(p)]}"></i>${esc(p.name)}</h1><p class="lead">خط واحد بس</p>${all(q=>q===p?'now':'')}${btn('skip','عدّي دوره','ghost')}`),{on:{skip:(v,e,res)=>res()},init(res){
    paint();R.changed=()=>{};R.live=(q,d)=>{if(q===p&&live&&okStroke(d.p)){live.p=d.p;paint()}};
    R.event=(q,d)=>{if(q===p&&okStroke(d.stroke)){st.push({c:col(p),p:d.stroke});live=null;snd.card();res()}};R.push()}});
   live=null;
  }
  if(lap===1){
   const g=await collect(desk('<h1>نكمل ولا نصوّت؟</h1><p class="lead">اختاروا من الموبايل.</p>'),()=>({p:'more'}),(p,d,m)=>['more','vote'].includes(d.v)&&m.set(p,d.v),'نصوّت دلوقتي');
   const v=[...g.values()],more=v.filter(x=>x==='more').length;if(more<=v.length-more)break;
  }
 }
 const pv=collect(desk(`<h1>مين المزيف؟</h1><p class="lead">${nf>1?'كل واحد يختار اتنين من موبايله.':'كل واحد يصوّت من موبايله.'}</p>`),p=>({p:'vote',n:nf,o:P.filter(q=>q!==p).map(q=>[q.id,q.name])}),(p,d,m)=>{const ids=Array.isArray(d.ids)?[...new Set(d.ids)].filter(i=>i!==p.id&&P.some(q=>q.id===i)):[];return ids.length===nf&&m.set(p,ids)},'كفاية كده');
 const votes=await pv,tally=new Map(P.map(p=>[p,0]));for(const ids of votes.values())for(const i of ids){const q=P.find(x=>x.id===i);tally.set(q,tally.get(q)+1)}
 const rank=[...tally].sort((a,b)=>b[1]-a[1]),line=rank[nf-1]?.[1]||0,out=rank[nf]?.[1]||0;
 /* a name counts as accused only when nobody outside the top is tied with it */
 const accused=rank.filter(([,n],i)=>n>0&&(n>out&&n>=line)).map(x=>x[0]),caught=fake.filter(f=>accused.includes(f));
 snd.boom();let saved=[];
 const tl=`<div class="whos">${rank.filter(x=>x[1]).map(([p,n])=>`<span class="who ${fake.includes(p)?'now':''}">${esc(p.name)} ${n}</span>`).join('')}</div>`;
 if(caught.length&&mode==='x'){
  const opts=shuffle([word,...shuffle([...new Set(W.filter(w=>w[0]===cat&&w[1]!==word).map(w=>w[1]))]).slice(0,5)]),need=new Set(caught);
  R.view=p=>need.has(p)?{p:'guess',o:opts}:{p:'wait',t:'مسكتوه!',m:'المزيف بياخد فرصة أخيرة.'};
  const pg=screen(desk(`<h1>مسكتوا ${caught.map(f=>esc(f.name)).join(' و')}!</h1>${tl}<p class="lead">فرصة أخيرة: بيخمّن الكلمة من موبايله.</p><div class="clock">20</div>`),{init(res){R.changed=()=>{};R.event=(p,d)=>{if(need.delete(p)){if(d.g===word)saved.push(p);R.push(p);if(!need.size)res()}};countdown(20,res,{hot:5});R.push()}});paint();await pg;
 }
 const free=fake.filter(f=>!caught.includes(f)||saved.includes(f));
 for(const p of P)score[p.name]=(score[p.name]||0)+(fake.includes(p)?(caught.includes(p)?(saved.includes(p)?2:0):3):free.length?0:1);
 free.length?snd.bad():snd.good();
 R.view=p=>inGame(p)?{p:'wait',t:fake.includes(p)?(free.includes(p)?'كسبت يا مزيف!':'اتمسكت!'):(free.length?'ضحك عليكم':'مسكتوه!'),m:`الكلمة كانت «${word}».`}:{p:'wait'};R.changed=()=>{};R.event=()=>{};R.push();
 const pr=screen(desk(`<h1>${free.length?`${free.map(f=>esc(f.name)).join(' و')} ضحك عليكم!`:'الرسامين كسبوا!'}</h1><p class="lead">الكلمة: <b>${word}</b>${mode==='near'?`، والمزيف كان معاه <b>${near}</b>`:''}</p><p>المزيف: <b>${fake.map(f=>esc(f.name)+(saved.includes(f)?' (عرف الكلمة)':'')).join('، ')}</b></p>${tl}<ul class="list">${Object.entries(score).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,s])=>`<li><span>${esc(n)}</span><span>${s}</span></li>`).join('')}</ul>${btn('ok','دور جديد')}`));paint();await pr;removeEventListener('resize',paint);
}

function phonePart(){
 phone('الرسام المزيف',{
  secret:(s,J)=>screen(`<div class="mid"><p>النوع: ${s.cat}</p>${s.w===null?'<h1>إنت المزيف!</h1><p>إنت مش عارف الكلمة. ارسم كأنك عارف.</p>':`<p>الكلمة</p><div class="word">${s.w}</div><p>${s.mode==='near'?'خد بالك: ممكن تكون إنت المزيف ومعاك كلمة قريبة.':'في مزيف وسطكم. متفضحش الكلمة.'}</p>`}${btn('ok','فهمت، خبّيها')}</div>`).then(()=>J.send({ok:1})),
  draw(s,J){
   let p=[],down=false,done=false,t=0;
   screen(`<div class="pen"><div class="top"><h2>دورك! خط واحد</h2><b>${s.cat}</b></div><canvas id="cv" aria-label="ارسم هنا"></canvas><div class="act"><button class="go wide" data-k="ok" disabled>خلصت الخط</button>${btn('un','امسح وارسم تاني','ghost wide')}</div></div>`,{on:{
    ok:(v,e)=>{e.disabled=true;J.send({stroke:p})},un:()=>{p=[];done=down=false;$('[data-k=ok]').disabled=true;paint();J.live({p:[0,0]})}},init(){
     navigator.vibrate?.(200);const c=$('#cv');paint();
     const at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height].map(v=>Math.round(Math.max(0,Math.min(1,v))*1000))};
     c.onpointerdown=e=>{if(done||down)return;down=true;try{c.setPointerCapture(e.pointerId)}catch{}p=at(e);paint()};
     c.onpointermove=e=>{if(!down||done)return;const[x,y]=at(e),n=p.length;if(Math.hypot(x-p[n-2],y-p[n-1])<5||n>3900)return;p.push(x,y);paint();const now=Date.now();if(now-t>150){t=now;J.live({p})}};
     c.onpointerup=c.onpointercancel=()=>{if(!down)return;down=false;done=true;if(p.length<4)p.push(p[0]+1,p[1]);$('[data-k=ok]').disabled=false;J.live({p})};
    }});
   function paint(){ink($('#cv'),[...s.st,{c:s.c,p}])}
  },
  more:(s,J)=>screen(`<div class="mid"><h1>إيه رأيك؟</h1>${btn('v','نكمل لفة تانية','go','more')}${btn('v','نصوّت دلوقتي','ghost wide','vote')}</div>`).then(v=>J.send({v})),
  vote(s,J){const ids=[];screen(`<div class="mid"><h1>مين المزيف؟</h1><p>${s.n>1?'اختار اتنين':'اختار واحد'}</p><div class="chips">${s.o.map(([i,n])=>btn('p',esc(n),'chip',i)).join('')}</div><button class="go" data-k="ok" disabled>ده صوتي</button></div>`,{on:{p(v,e){const i=ids.indexOf(v);if(i>=0)ids.splice(i,1);else{if(ids.length>=s.n)ids.shift();ids.push(v)}$$('.chip').forEach(b=>b.classList.toggle('on',ids.includes(b.dataset.v)));$('[data-k=ok]').disabled=ids.length!==s.n}}}).then(()=>J.send({ids}))},
  guess:(s,J)=>screen(`<div class="mid"><h1>اتمسكت! الكلمة إيه؟</h1><p>معاك 20 ثانية</p><div class="chips">${s.o.map(w=>btn('g',w,'chip',w)).join('')}</div></div>`).then(g=>J.send({g}))
 });
}
