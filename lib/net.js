/* Laptop and phones talk through a public MQTT relay, so any network works.
   The laptop owns the game. Everything is encrypted with a key that only travels in the QR link. */
const RELAYS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
export const rid=n=>b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[-_]/g,'x');

/* smallest MQTT 3.1.1 client that does the job: connect, subscribe, publish at most once, ping */
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pack=(h,body)=>{let n=body.length,l=[];do{let d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);const out=new Uint8Array(1+l.length+body.length);out.set([h,...l]);out.set(body,1+l.length);return out};
function link(url,topic,onData,onState){
 let ws,buf=new Uint8Array(0),ping,up=false,dead=false,queue=[],wait=500;
 const open=()=>{
  if(dead)return;ws=new WebSocket(url,'mqtt');ws.binaryType='arraybuffer';const guard=setTimeout(()=>ws.close(),9000);
  ws.onopen=()=>ws.send(pack(0x10,[...str('MQTT'),4,2,0,30,...str('sg'+rid(9))]));
  ws.onmessage=e=>{const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;
   for(;;){if(buf.length<2)return;let i=1,len=0,m=1,d;do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*m;m*=128}while(d&128);if(buf.length<i+len)return;const t=buf[0]>>4,p=buf.slice(i,i+len);buf=buf.slice(i+len);
    if(t===2){if(p[1])return ws.close();ws.send(pack(0x82,[0,1,...str(topic),0]))}
    else if(t===9){clearTimeout(guard);up=true;wait=500;clearInterval(ping);ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xC0,0])),20000);queue.splice(0).forEach(x=>ws.send(x));onState(true)}
    else if(t===3)onData(p.slice(2+(p[0]<<8|p[1])))}};
  ws.onclose=()=>{clearTimeout(guard);clearInterval(ping);buf=new Uint8Array(0);if(up)onState(false);up=false;if(!dead)setTimeout(open,wait=Math.min(wait*1.6,5000))};
  ws.onerror=()=>ws.close();
 };open();
 return{pub(t,b){const x=pack(0x30,new Uint8Array([...str(t),...b]));up?ws.send(x):queue.length<40&&queue.push(x)},close(){dead=true;ws.close()},kick(){if(ws.readyState>1)open()},get up(){return up}};
}
const keyOf=k=>crypto.subtle.importKey('raw',unb64(k),'AES-GCM',false,['encrypt','decrypt']);
const seal=async(key,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return r};
const unseal=async(key,b)=>JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));
/* keeps order even though encryption is async */
const lane=()=>{let p=Promise.resolve();return f=>p=p.then(f).catch(()=>{})};
/* first relay that answers wins */
const pick=()=>Promise.any(RELAYS.map((u,i)=>new Promise((ok,no)=>{const w=new WebSocket(u,'mqtt');const t=setTimeout(()=>{w.close();no()},9000);w.onopen=()=>{clearTimeout(t);w.close();ok(i)};w.onerror=()=>{clearTimeout(t);no()}})));

/* ---- laptop ---- */
/* R.view(player) returns what that phone should show; R.event(player,data) receives its taps */
export async function hostRoom(game,{max=12}={}){
 const KEY='room-'+game;let s;try{s=JSON.parse(sessionStorage.getItem(KEY))}catch{}
 s??={b:await pick(),room:rid(8),k:b64(crypto.getRandomValues(new Uint8Array(16))),players:[]};
 const key=await keyOf(s.k),out=lane(),inn=lane(),T='sahra/'+s.room,save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(s))}catch{}};save();
 const R={players:s.players,view:()=>({p:'wait'}),event(){},live(){},changed(){},online:false,
  url:new URL('#'+[s.b,s.room,s.k].join('.'),location.href.split('#')[0]).href,
  push(only){for(const p of R.players)if(!only||p===only){const v=R.view(p);out(async()=>net.pub(`${T}/${p.id}`,await seal(key,{s:v,a:p.a||0,me:p.name})))}},
  remove(p){R.players.splice(R.players.indexOf(p),1);save();out(async()=>net.pub(`${T}/${p.id}`,await seal(key,{s:{p:'out'},a:p.a||0})));R.changed()},
  here:p=>Date.now()-(p.seen||0)<14000};
 const net=link(RELAYS[s.b],T+'/host',b=>inn(async()=>{
  const m=await unseal(key,b);if(typeof m.id!=='string'||!/^\w{6,24}$/.test(m.id))return;let p=R.players.find(x=>x.id===m.id);
  if(m.k==='hi'){
   if(!p){let n=String(m.name||'').trim().slice(0,14);if(!n)return;
    /* same name coming back from a reloaded phone takes its old seat */
    const old=R.players.find(x=>x.name===n&&!R.here(x));
    if(old){old.id=m.id;old.a=0;p=old}
    else{if(R.players.length>=max)return out(async()=>net.pub(`${T}/${m.id}`,await seal(key,{s:{p:'full'},a:0})));while(R.players.some(x=>x.name===n))n=n.slice(0,12)+' 2';p={id:m.id,name:n,a:0};R.players.push(p)}
    save()}
   const was=R.here(p);p.seen=Date.now();R.push(p);if(!was)R.changed(p);return}
  if(!p)return;p.seen=Date.now();
  if(m.k==='live')return R.live(p,m.d);
  if(m.k==='ev'){if(m.n>(p.a||0)){p.a=m.n;save();R.event(p,m.d)}R.push(p)}
 }),up=>{R.online=up;if(up)R.push();R.changed()});
 setInterval(()=>R.changed(),7000);
 return R;
}

/* ---- phone ---- */
export async function joinRoom({onState,onLink}){
 const[b,room,k]=location.hash.slice(1).split('.'),KEY='me-'+room;if(!RELAYS[b]||!room||!k)return null;
 const key=await keyOf(k),T='sahra/'+room,out=lane(),inn=lane();let me;try{me=JSON.parse(localStorage.getItem(KEY))}catch{}
 me??={id:rid(9),name:'',n:0};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch{}};
 const pend=[];let heard=0;
 const send=o=>out(async()=>net.pub(T+'/host',await seal(key,{id:me.id,...o}))),hi=()=>me.name&&send({k:'hi',name:me.name});
 const net=link(RELAYS[b],`${T}/${me.id}`,x=>inn(async()=>{const m=await unseal(key,x);heard=Date.now();onLink(true);if(m.a>me.n){me.n=m.a;save()}while(pend[0]?.n<=m.a)pend.shift();onState(m.s,m.me)}),up=>{if(heard)onLink(up);if(up){hi();pend.forEach(send)}});
 setInterval(()=>{hi();pend.forEach(send);if(heard&&Date.now()-heard>13000)onLink(false)},4000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){net.kick();hi()}});
 return{get name(){return me.name},setName(n){me.name=n;save();hi()},send(d){const e={k:'ev',n:++me.n,d};save();pend.push(e);send(e)},live(d){if(net.up)send({k:'live',d})}};
}
