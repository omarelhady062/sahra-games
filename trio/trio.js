import {$,$$,shuffle,screen,btn,countdown,snd,draw,awake} from '../lib/ui.js';
awake();
const Q=s=>s.trim().split('\n').map(l=>{const i=l.lastIndexOf('=');return[l.slice(0,i).trim(),+l.slice(i+1)]});
const NUM={
'كورة':Q(`محمد صلاح جاب كام جون في أول موسم دوري مع ليفربول؟=32
سنة كام اتأسس النادي الأهلي؟=1907
سنة كام اتأسس نادي الزمالك؟=1911
أول كأس عالم كان سنة كام؟=1930
ألمانيا والبرازيل 2014: كام جون في الماتش كله؟=8
جاست فونتين جاب كام جون في كأس عالم واحد؟=13
ميسي جاب كام جون في سنة 2012 كلها؟=91
نقطة الجزاء بعيدة عن المرمى كام متر؟=11
عرض المرمى كام سنتيمتر؟=732
مصر لعبت كأس العالم لأول مرة سنة كام؟=1934
نيمار راح باريس بكام مليون يورو؟=222
نهائي كأس العالم 2022: كام جون من غير ركلات الترجيح؟=6`),
'أفلام ومسلسلات':Q(`تيتانيك خد كام أوسكار؟=11
كام حلقة في مسلسل فريندز؟=236
كام حلقة في بريكنج باد؟=62
كام حلقة في جيم أوف ثرونز؟=73
كام متسابق في أول موسم من لعبة الحبار؟=456
كام فيلم في سلسلة هاري بوتر الأصلية؟=8
صعيدي في الجامعة الأمريكية نزل سنة كام؟=1998
فيلم اللمبي نزل سنة كام؟=2002
فيلم الناظر نزل سنة كام؟=2000
الفيل الأزرق الجزء الأول سنة كام؟=2014
أول أفاتار نزل سنة كام؟=2009
الأسد الملك الكارتون نزل سنة كام؟=1994`),
'جسم وطبيعة':Q(`كام عضمة في جسم الإنسان البالغ؟=206
حمل الفيلة بيقعد كام شهر؟=22
كام عين عند النحلة؟=5
الأخطبوط عنده كام قلب؟=3
كام كروموسوم في خلية الإنسان؟=46
كام فقرة في رقبة الزرافة؟=7
السنة على المريخ كام يوم من أيامنا؟=687
القمر بعيد عننا كام ألف كيلو تقريبًا؟=384
قطر الأرض كام كيلو تقريبًا؟=12742
الضوء بيمشي كام ألف كيلو في الثانية تقريبًا؟=300
كام سنة عند الإنسان البالغ؟=32`),
'مصر':Q(`ارتفاع برج القاهرة كام متر؟=187
سنة كام اتفتحت قناة السويس؟=1869
سنة كام اتفتح مترو القاهرة؟=1987
كام محافظة في مصر؟=27
الهرم الأكبر كان ارتفاعه كام متر أول ما اتبنى؟=146
السد العالي خلص سنة كام؟=1970
مقبرة توت عنخ آمون اكتشفوها سنة كام؟=1922
طول أبو الهول كام متر تقريبًا؟=73
قناة السويس طولها كام كيلو تقريبًا؟=193
طول النيل كام كيلو تقريبًا؟=6650
نجيب محفوظ خد نوبل سنة كام؟=1988`),
'عالم وأرقام':Q(`برج خليفة ارتفاعه كام متر؟=828
برج إيفل ارتفاعه كام متر دلوقتي؟=330
إفرست ارتفاعه كام متر؟=8849
كام مفتاح في البيانو؟=88
كام مربع في رقعة الشطرنج؟=64
كام قطعة في الدومينو؟=28
كام دقيقة في اليوم؟=1440
كام ثانية في اليوم؟=86400
الماراثون كام متر؟=42195
كام دولة أفريقية في الأمم المتحدة؟=54
كام دولة ليها حدود مع الصين؟=14
سنة كام غرقت تيتانيك؟=1912
سنة كام نزل أول آيفون؟=2007
سنة كام بدأ يوتيوب؟=2005
كام سورة في القرآن؟=114
أرمسترونج كان عنده كام سنة لما نزل القمر؟=38`)};
const O=s=>s.trim().split('\n').map(l=>{const[t,x]=l.split('=');return[t.trim(),x.split('|').map(y=>y.trim())]});
const ORD={
'كورة':O(`فرق لعب فيها محمد صلاح: من الأول للآخر=المقاولون|بازل|تشيلسي|روما|ليفربول
فرق لعب فيها رونالدو: من الأول للآخر=سبورتينج|مانشستر يونايتد|ريال مدريد|يوفنتوس|النصر
مين نظّم كأس العالم: من الأقدم للأحدث=ألمانيا|جنوب أفريقيا|البرازيل|روسيا|قطر`),
'فن':O(`أفلام أحمد حلمي: من الأقدم للأحدث=زكي شان|جعلتني مجرمًا|كده رضا|آسف على الإزعاج|عسل إسود
أفلام مصرية: من الأقدم للأحدث=صعيدي في الجامعة الأمريكية|اللمبي|تيتو|عمارة يعقوبيان|الفيل الأزرق
مسرحيات عادل إمام: من الأقدم للأحدث=مدرسة المشاغبين|شاهد ماشافش حاجة|الواد سيد الشغال|الزعيم|بودي جارد
أغاني عمرو دياب: من الأقدم للأحدث=ميال|نور العين|تملي معاك|ليلي نهاري|وياه
أفلام مارفل: من الأقدم للأحدث=آيرون مان|أفنجرز|بلاك بانثر|إند جيم|سبايدر مان نو واي هوم
كارتون: من الأقدم للأحدث=ميكي ماوس|توم وجيري|سكوبي دو|سبونج بوب|بن 10
أغاني أجنبي: من الأقدم للأحدث=Billie Jean|My Heart Will Go On|Waka Waka|Gangnam Style|Despacito`),
'تاريخ وتكنولوجيا':O(`حكموا مصر: من الأقدم للأحدث=خوفو|حتشبسوت|رمسيس التاني|كليوباترا|صلاح الدين
رؤساء مصر: من الأقدم للأحدث=محمد نجيب|جمال عبد الناصر|أنور السادات|حسني مبارك
تطبيقات: من الأقدم للأحدث=فيسبوك|يوتيوب|واتساب|إنستجرام|تيك توك
اختراعات: من الأقدم للأحدث=التليفون|اللمبة الكهربا|الطيارة|التليفزيون|شبكة الويب
ألعاب: من الأقدم للأحدث=باك مان|سوبر ماريو|جي تي إيه سان أندرياس|ماين كرافت|فورتنايت`),
'عالم وطبيعة':O(`كواكب: من الأقرب للشمس للأبعد=عطارد|الزهرة|الأرض|المريخ|المشتري
دول: من الأكبر مساحة للأصغر=روسيا|كندا|البرازيل|الهند|مصر
دول: من الأكتر سكان للأقل=الهند|أمريكا|إندونيسيا|البرازيل|مصر
ارتفاع: من الأعلى للأقصر=برج خليفة|برج إيفل|برج القاهرة|تمثال الحرية|برج بيزا
من القاهرة: من الأقرب للأبعد=طنطا|إسكندرية|الغردقة|الأقصر|أسوان
وزن: من الأتقل للأخف=الحوت الأزرق|الفيل|الحصان|الخروف|القطة
سرعة: من الأسرع للأبطأ=الفهد|الأسد|القطة|الفرخة|السلحفاة
حرارة: من الأبرد للأسخن=تلج بيسيح|جسم الإنسان|مية بتغلي|حمم البركان|سطح الشمس`)};
const T=['الفريق الأحمر','الفريق الأزرق'],C=['r','bl'],tag=t=>`<span class="tm ${C[t]}">${T[t]}</span>`,sc=p=>`<div class="sc"><span class="r">${p[0]}</span><span class="bl">${p[1]}</span></div>`;
const end=async p=>{snd.good();await screen(`<div class="mid"><h1>${p[0]===p[1]?'تعادل!':T[p[0]>p[1]?0:1]+' كسب!'}</h1><p class="lead">${p[0]} ضد ${p[1]}</p>${btn('ok','كمّل')}</div>`)};
const pickCat=async(title,set)=>{const v=await screen(`<div class="w"><h1>${title}</h1><p class="lead">اختاروا الفئة</p><div class="chips">${btn('c','كله','chip on','*')}${Object.keys(set).map(c=>btn('c',c,'chip on',c)).join('')}</div></div>`);return v==='*'?[Object.values(set).flat(),'all']:[set[v],v]};

for(;;){
 document.body.className='';
 const g=await screen(`<div class="w"><h1>نلعب إيه؟</h1><div class="pair"><button class="gm" style="background:#fff" data-k="g" data-v="bet"><b>راهن على الرقم</b>فريق يخمّن، والتاني يراهن: أعلى ولا أقل؟<img src="../lib/art/bet.webp" alt=""></button><button class="gm" style="background:#b5d334" data-k="g" data-v="rank"><b>رتّبها</b>5 حاجات متلخبطة في 40 ثانية.<img src="../lib/art/rank.webp" alt=""></button><a class="gm" style="background:#ff9dbb" href="../artist/"><b>الرسام المزيف</b>من الموبايلات.<img src="../lib/art/fake.webp" alt=""></a></div></div>`);
 await(g==='bet'?bet():rank());
}
async function bet(){
 const[pool,k]=await pickCat('راهن على الرقم',NUM),p=[0,0];
 for(let i=0;i<8;i++){
  const t=i%2,[q,a]=draw(pool,'bet-'+k);let n=0;
  await screen(`<div class="w"><div class="top">${tag(t)}<b>سؤال ${i+1} من 8</b><div class="clock">45</div></div><h1 style="text-align:center">${q}</h1><div class="mid"><input class="num" type="text" inputmode="numeric" id="n" autocomplete="off" aria-label="رقمكم"><p role="alert" id="er">&nbsp;</p>${btn('ok','ده رقمنا')}</div></div>`,{on:{ok(v,e,res){const x=$('#n').value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g,'');if(!x)return void($('#er').textContent='اكتبوا رقم الأول.');n=+x;res()}},init(){$('#n').focus();$('#n').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('[data-k=ok]').click()}});countdown(45,()=>{snd.bad();if($('#er'))$('#er').textContent='الوقت خلص! اكتبوا أي رقم.'})}});
  let b=1;
  const d=await screen(`<div class="w"><div class="top">${tag(1-t)}${sc(p)}</div><p class="lead" style="text-align:center">${q}</p><div class="huge" style="text-align:center">${n}</div><p class="lead" style="text-align:center">الرقم الحقيقي أعلى ولا أقل؟ وتراهنوا بكام؟</p><div class="chips" style="justify-content:center">${[1,2,3].map(x=>btn('b',x+(x===1?' نقطة':' نقط'),'chip '+(x===1?'on':''),x)).join('')}</div><div class="act" style="justify-content:center">${btn('up','أعلى')}${btn('dn','أقل')}</div></div>`,{on:{b(v,e){b=+v;$$('.chip').forEach(c=>c.classList.toggle('on',c===e))}}});
  const exact=n===a,win=!exact&&(d==='up')===(a>n),w=exact||!win?t:1-t,g=exact?4:b;p[w]+=g;snd.good();
  await screen(`<div class="w"><div class="top"><b>الإجابة</b>${sc(p)}</div><p class="lead" style="text-align:center">${q}</p><div class="huge" style="text-align:center">${a}</div><h2 style="text-align:center">${exact?'بالظبط! ':''}${T[w]} كسب ${g}</h2><div class="act" style="justify-content:center">${btn('ok',i<7?'اللي بعده':'النتيجة')}</div></div>`);
 }
 await end(p);
}
async function rank(){
 document.body.className='rank';const[pool,k]=await pickCat('رتّبها',ORD),p=[0,0];
 for(let i=0;i<6;i++){
  const t=i%2,[title,right]=draw(pool,'rank-'+k);let o;do o=shuffle(right);while(o.every((x,j)=>x===right[j]));
  await screen(`<div class="w"><div class="top">${tag(t)}<h2>${title}</h2><div class="clock">40</div></div><ol class="ord"></ol><div class="act">${btn('ok','ثبّتوا الترتيب')}</div></div>`,{init(res){const paint=()=>{$('.ord').innerHTML=o.map((x,j)=>`<li><span>${x}</span><button aria-label="طلّع ${x}" data-i="${j}" data-d="-1">▲</button><button aria-label="نزّل ${x}" data-i="${j}" data-d="1">▼</button></li>`).join('');$$('.ord button').forEach(b=>b.onclick=()=>{const a=+b.dataset.i,c=a+ +b.dataset.d;if(o[c]===undefined)return;[o[a],o[c]]=[o[c],o[a]];snd.tap();paint()})};paint();countdown(40,res)}});
  const c=o.filter((x,j)=>x===right[j]).length;p[t]+=c;c===right.length?snd.good():snd.bad();
  await screen(`<div class="w"><div class="top"><h2>${c} من ${right.length} صح</h2>${sc(p)}</div><ol class="ord">${right.map((x,j)=>`<li class="${o[j]===x?'ok':'no'}"><span>${x}</span>${o[j]===x?'':'كتبتوا: '+o[j]}</li>`).join('')}</ol><div class="act">${btn('ok',i<5?'اللي بعده':'النتيجة')}</div></div>`);
 }
 await end(p);
}
