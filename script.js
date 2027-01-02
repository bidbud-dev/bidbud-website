/* BidBud landing page script.

   SETTINGS: the only lines you may ever need to change.
   1. WEB_APP_URL: where every "Get started" button goes (the browser version of the app).
   2. STORE_LINKS: paste the App Store and Google Play links once the apps are live.
      The store buttons then open the stores, and "Coming soon" disappears. */

const WEB_APP_URL = 'https://app-staging.bidbud.co/';

const STORE_LINKS = {
  ios: '',      // e.g. https://apps.apple.com/app/idXXXXXXXXX
  android: '',  // e.g. https://play.google.com/store/apps/details?id=co.bidbud.app
};

/* Motion: brand curve cubic-bezier(.22,1,.36,1). Visitors who ask for less motion get still pictures and short fades. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,EASE='cubic-bezier(.22,1,.36,1)';
const money=n=>'$'+n.toFixed(2);
const onceSeen=(el,fn,at=.35)=>{const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();fn(el)}},{threshold:at});io.observe(el)};
const whileSeen=(el,fn,at=.25)=>{new IntersectionObserver(e=>fn(e.at(-1).isIntersecting),{threshold:at}).observe(el)};

/* ---- links ---- */
$$('[data-webapp]').forEach(a=>{a.href=WEB_APP_URL});
$$('[data-store]').forEach(a=>{const url=STORE_LINKS[a.dataset.store];if(!url)return;a.href=url;a.rel='noopener';$('[data-store-label]',a).textContent=a.dataset.store==='ios'?'Download on the':'Get it on'});
if(STORE_LINKS.ios&&STORE_LINKS.android)$('[data-store-soon]').textContent='Free on iPhone, Android and in your browser, in English and Arabic.';

/* ---- menu and header ---- */
const top=$('#top'),menu=$('#menu'),drawer=$('#drawer'),hero=$('.hero');
const setMenu=o=>{drawer.hidden=!o;menu.setAttribute('aria-expanded',o);head()};
const head=()=>top.classList.toggle('solid',scrollY>=hero.offsetHeight-80||!drawer.hidden);
menu.onclick=()=>setMenu(drawer.hidden);drawer.onclick=e=>{if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden){setMenu(false);menu.focus()}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const id=a.getAttribute('href'),t=$(id);if(!t)return;e.preventDefault();
  scrollTo({top:id==='#main'?0:t.getBoundingClientRect().top+scrollY-(id==='#how'||id==='#crowd'||id==='#clock'?-2:72),behavior:calm?'auto':'smooth'})});

/* ---- headlines: light line first, heavy line lands 120 ms later ---- */
$$('h1.two,h2.two').forEach(h=>{h.classList.add('rv');onceSeen(h,()=>h.classList.add('in'),.3)});
$$('.lim').forEach(l=>onceSeen(l,()=>l.classList.add('in'),.6));
onceSeen($('#printer'),p=>p.classList.add('in'),.1);

/* ---- take a seat: the dot falls, squashes, settles. The chair gives a little under it. ---- */
function sit(seat,on,drop=-340){
  const ball=$('.ball',seat),shade=$('.contact',seat),chair=$('.chair',seat),cs=getComputedStyle(ball),from={transform:cs.transform==='none'?'translateY(0)':cs.transform,opacity:cs.opacity};
  seat.getAnimations({subtree:true}).forEach(a=>{if(a.id==='sit')a.cancel()});
  const go=(el,k,o)=>{const a=el.animate(k,{fill:'both',...o});a.id='sit';return a};
  if(calm){ball.style.opacity=shade.style.opacity=on?1:0;return}
  if(!on){go(ball,[from,{transform:`translateY(${drop*.5}%)`,opacity:0}],{duration:260,easing:'ease-in'});go(shade,[{opacity:getComputedStyle(shade).opacity},{opacity:0}],{duration:160});return}
  const start=from.opacity==='1'&&seat.dataset.sat?from:{transform:`translateY(${drop}%)`,opacity:1};seat.dataset.sat=1;
  go(ball,[{...start,easing:'cubic-bezier(.5,0,.9,.55)'},{transform:'translateY(4%) scale(1.07,.9)',opacity:1,offset:.5,easing:EASE},{transform:'translateY(-9%) scale(.985,1.02)',offset:.7,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:'translateY(1%) scale(1.02,.975)',offset:.86,easing:EASE},{transform:'none',opacity:1}],{duration:840});
  go(shade,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.1)',offset:.5},{opacity:.75,transform:'scale(.92)',offset:.7},{opacity:1,transform:'none'}],{duration:840});
  go(chair,[{transform:'none'},{transform:'none',offset:.48},{transform:'scale(1.014,.978)',offset:.56},{transform:'none'}],{duration:840,easing:'ease-out'});
}
/* opening: the cards arrive with the landing */
if(!calm){$$('.hero .card').forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(18px) scale(.96)'},{opacity:1,transform:'none'}],{duration:500,delay:780+i*110,easing:EASE,fill:'backwards'}));
  const b=$('#heroBall');b.style.opacity=0;const im=$('#heroSeat .chair');(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(()=>setTimeout(()=>{b.style.opacity='';sit($('#heroSeat'),true)},300))}
$('#heroBall').onclick=()=>{if(calm)return;const b=$('#heroBall');b.getAnimations().forEach(a=>a.cancel());
  b.animate([{transform:'none',easing:EASE},{transform:'scale(1.06,.92)',offset:.12,easing:'cubic-bezier(.2,.7,.4,1)'},{transform:'translateY(-62%) scale(.97,1.03)',offset:.45,easing:'cubic-bezier(.6,0,.85,.5)'},{transform:'translateY(3%) scale(1.07,.91)',offset:.76,easing:EASE},{transform:'none'}],{duration:820})};
{const c=[['lea.b',169.7],['nour.a',174.7],['karim.s',179.7],['lea.b',184.7]];let i=0;const el=$('#hcBid');
 if(!calm){const t=setInterval(()=>{if(document.hidden||scrollY>hero.offsetHeight)return;const[w,p]=c[i++];el.textContent=`${w} bid ${money(p)}`;el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick');if(i===c.length)clearInterval(t)},3200)}}

/* closing: the orange dot takes the blue armchair, once */
{const s=$('#endSeat');if(!calm){$('.ball',s).style.opacity=$('.contact',s).style.opacity=0;onceSeen(s,()=>{$('.ball',s).style.opacity=$('.contact',s).style.opacity='';sit(s,true,-420)},.45)}}

/* ---- practice round ---- */
{
const map=$('#map'),YOU=61,COLS=18,N=107,names=['karim.s','nour.a','rami_k','lea.b','maya.h','jad.t'],home={'karim.s':23,'nour.a':48,'rami_k':84,'lea.b':30,'maya.h':96,'jad.t':9};
map.innerHTML=Array.from({length:N},(_,i)=>`<i${i===YOU?' class="you"':''}></i>`).join('');
const dots=$$('i',map),tag=document.createElement('span');tag.className='tag';tag.hidden=true;map.append(tag);
const bidEl=$('#bid'),sec=$('#sec'),ring=$('#ring'),feed=$('#feed'),btn=$('#bidBtn'),lbl=$('#lbl'),done=$('#done'),chip=$('#chip'),arc=$('.p',ring);
let bid,left,win,lead,rows,timer,seen=false,over=false,answers,quiet,mine;
/* a bid: that seat hops and a ripple crosses the room */
function wave(i,text){
  const x=i%COLS,y=i/COLS|0;
  const d=dots[i];tag.textContent=text;tag.hidden=false;
  const tx=Math.max(0,Math.min(map.clientWidth-tag.offsetWidth,d.offsetLeft+d.offsetWidth/2-tag.offsetWidth/2)),ty=d.offsetTop-44;
  tag.style.transform=`translate(${tx}px,${ty}px)`;
  if(calm)return;
  tag.animate([{opacity:0,transform:`translate(${tx}px,${ty+12}px) scale(.92)`},{opacity:1,transform:`translate(${tx}px,${ty}px)`}],{duration:250,easing:EASE});
  dots.forEach((e,j)=>{const r=Math.hypot(j%COLS-x,(j/COLS|0)-y);if(r>7)return;const h=j===i?-75:-30*(1-r/7.5);e.getAnimations().forEach(a=>a instanceof CSSTransition||a.cancel());
    e.animate([{transform:'none'},{transform:`translateY(${h}%)`,offset:.35},{transform:'none'}],{duration:420,delay:r*34,easing:EASE})});
}
function draw(){
  sec.textContent=left;arc.style.strokeDashoffset=100-left/win*100;ring.classList.toggle('hot',left<=3);
  lbl.textContent=left<=1?'Going twice':left<=3?'Going once':'Current bid';
  const you=lead==='You';btn.textContent=you?'You have the top bid':'Bid '+money(bid+5);btn.setAttribute('aria-disabled',you);
}
function list(){feed.replaceChildren(...rows.slice(0,3).map(([w,p])=>{const li=document.createElement('li');if(w==='You')li.className='me';const b=document.createElement('b');b.textContent=money(p);li.append(document.createElement('i'),w,b);return li}))}
function place(who){
  bid+=5;lead=who;rows.unshift([who,bid]);win=left=bid>=175?5:10;bidEl.textContent=money(bid);bidEl.classList.remove('tick');void bidEl.offsetWidth;bidEl.classList.add('tick');
  list();draw();wave(who==='You'?YOU:home[who],`${who} ${money(bid)}`);
  /* someone answers your first two bids; after that the room goes quiet */
  quiet=who==='You'?mine>=3:answers>=5;
}
function end(){
  over=true;clearTimeout(timer);const you=lead==='You';chip.textContent='Closed';chip.classList.add('off');
  $('#doneT span').textContent=you?'It’s yours at':'Not this time.';$('#doneT b').textContent=you?money(bid):'Yours for $494.';
  $('#doneS').textContent=you?'Shop price $499. Pay within 24 hours.':`${lead} took it at ${money(bid)}. For 24 hours you can buy it at shop price minus your seat, while stock lasts.`;
  done.classList.add('on');done.inert=false;map.classList.add('end');dots[you?YOU:home[lead]].classList.add('top');
  $('#say').textContent=you?`It’s yours at ${money(bid)}.`:`${lead} took it at ${money(bid)}.`;
}
function tick(){
  if(!seen||document.hidden||over)return;left--;
  if(left<=0){left=0;draw();return end()}
  const at=win===10?6:3;
  if(!quiet&&left===at){const c=names.filter(n=>n!==lead&&n!==rows[1]?.[0]);answers++;place(c[(answers*2+mine)%c.length])}else draw();
  timer=setTimeout(tick,1000);
}
const run=()=>{clearTimeout(timer);if(seen&&!over&&!calm)timer=setTimeout(tick,1000)};
function reset(){
  bid=164.7;lead='karim.s';rows=[['karim.s',164.7],['nour.a',159.7],['rami_k',154.7]];win=left=10;answers=mine=0;quiet=over=false;
  chip.textContent='Live';chip.classList.remove('off');done.classList.remove('on');done.inert=true;map.classList.remove('end');dots.forEach(d=>d.classList.remove('top'));tag.hidden=true;bidEl.textContent=money(bid);list();draw();run();
}
btn.onclick=()=>{if(lead==='You'||over)return;mine++;place('You');
  if(calm){if(mine<3){answers++;setTimeout(()=>place('lea.b'),900)}else setTimeout(end,1500)}else run()};
$('#again').onclick=()=>{reset();btn.focus({preventScroll:true})};
reset();whileSeen($('#phone'),v=>{seen=v;run()},.35);document.addEventListener('visibilitychange',run);
}

/* ---- four steps: scroll picks the step, the scene moves between them (can reverse at any point) ---- */
const how=$('.how'),stage=$('#stage'),steps=$$('#steps li'),pips=$$('#pips button'),seat=$('#howSeat'),crowd=$('#crowd'),crowdImg=$('#crowdImg'),heroArt=$('#heroArt');
let step=-1,bidT;
function setStep(n){
  if(n===step)return;const was=step;step=n;stage.dataset.s=n;
  steps.forEach((l,i)=>{l.classList.toggle('on',i===n);l.classList.toggle('up',i<n)});
  pips.forEach((p,i)=>{p.classList.toggle('on',i===n);p.toggleAttribute('aria-current',i===n)});
  if(n>0!==was>0||was<0){if(was<0&&n===0){$('.ball',seat).style.opacity=$('.contact',seat).style.opacity=0}else{$('.ball',seat).style.opacity=$('.contact',seat).style.opacity='';if(n===0)delete seat.dataset.sat;sit(seat,n>0,-300)}}
  clearInterval(bidT);const b=$('#howBid');
  if(n===2){let p=calm?169.7:154.7;const up=()=>{p+=5;b.textContent=money(p);if(!calm){b.classList.remove('tick');void b.offsetWidth;b.classList.add('tick')}if(p>=174.7)clearInterval(bidT)};up();if(!calm)bidT=setInterval(up,700)}
}
pips.forEach((p,i)=>p.onclick=()=>{const r=how.getBoundingClientRect(),span=how.offsetHeight-innerHeight;scrollTo({top:scrollY+r.top+span*(i+.5)/4,behavior:calm?'auto':'smooth'})});

onceSeen(stage,()=>stage.classList.add('seen'),.3);
/* ---- the clock: scroll sets how long you get to answer. At 5 it really counts down. ---- */
const clock=$('#clock'),pin=$('#clockPin'),secs=$('#secs'),arc5=$('#arc'),WIN=[[20,'At the start'],[15,'After 45 seconds'],[10,'After 90 seconds'],[5,'In the last 45 seconds']];
let k=-1,cT,pinned=false;
const face=n=>{secs.textContent=n;arc5.style.strokeDasharray=`${n/20*100} 100`;arc5.style.opacity=n?1:0};
function setClock(n,on){
  if(n===k&&on===pinned)return;const moved=n!==k;k=n;pinned=on;clearTimeout(cT);pin.dataset.k=n;
  if(moved||!on){arc5.classList.remove('step');face(WIN[n][0]);$('#when').textContent=WIN[n][1];if(moved&&!calm){secs.classList.remove('tick');void secs.offsetWidth;secs.classList.add('tick')}}
  if(n===3&&on&&!calm){let s=5;cT=setTimeout(function f(){arc5.classList.add('step');s=s?s-1:5;face(s);cT=setTimeout(f,s?1000:1600)},1300)}
}

let queued=false;
function frame(){queued=false;head();
  const r=how.getBoundingClientRect(),span=how.offsetHeight-innerHeight;setStep(Math.max(0,Math.min(3,Math.floor(-r.top/span*4))));
  const q=clock.getBoundingClientRect(),qs=clock.offsetHeight-innerHeight;setClock(Math.max(0,Math.min(3,Math.floor(-q.top/qs*4))),q.top<innerHeight*.5&&q.bottom>innerHeight*.5);
  if(calm)return;
  if(scrollY<hero.offsetHeight&&innerWidth>860)heroArt.style.transform=`translateY(${(scrollY*.12).toFixed(1)}px)`;
  const c=crowd.getBoundingClientRect();if(c.top<innerHeight&&c.bottom>0){const t=Math.max(0,Math.min(1,(innerHeight*.6-c.top)/(c.height-innerHeight*.4)));crowdImg.style.transform=`scale(${(1+t*t*(innerWidth>860?.5:.15)).toFixed(4)})`}
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',frame);frame();

/* ---- money settles ---- */
const count=(el,a,b,f,ms)=>onceSeen(el,()=>{if(calm)return;const t0=performance.now();(function s(t){const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-(1-k)**3;el.textContent=f(a+(b-a)*e);if(k<1)requestAnimationFrame(s)})(t0)},.8);
count($('#sum'),499,494,v=>'$'+Math.round(v),1100);count($('#wal'),0,15,money,900);
}
