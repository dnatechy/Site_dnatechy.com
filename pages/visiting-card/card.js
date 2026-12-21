"use strict";
const $=id=>document.getElementById(id);
const base='/pages/visiting-card/';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const icons={
 save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 share:'M12 16V3m-5 5 5-5 5 5M6 11H4v10h16V11h-2',
 email:'M2 5h20v14H2z M2 6l10 8 10-8',
 call:'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q-1 2-5 1C9 19 5 15 3 8Q2 4 4 3Z',
 chat:'M3 21l1.4-5A9 9 0 1 1 8 20Z M8 8q1 6 8 8m-8-8 2 2m6 6-2-2'
};
function decorate(el,key,label){
 el.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
 const span=document.createElement('span');
 span.textContent=label;
 el.append(span);
}
let timer;
function toast(text){
 clearTimeout(timer);
 $('notice').textContent=text;
 timer=setTimeout(()=>$('notice').textContent='',4500);
}
function start(c){
 const number=c.phone.replace(/\D/g,'');
 const wa=msg=>'https://wa.me/'+c.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(msg);
 const dest=u=>u?.startsWith('whatsapp:')?wa(u.slice(9)):/^https:\/\//i.test(u)?u:'';
 const src=u=>/^https:\/\//i.test(u)?u:base+u;
 for(const id of ['brand','tagline','connect','explore']) $(id).textContent=c[id];
 document.title=c.brand+' | '+c.explore;
 decorate($('share'),'share',c.share);
 $('share').onclick=async()=>{
  try{
   if(navigator.share) await navigator.share({title:c.brand,url:c.shareLink});
   else {await navigator.clipboard.writeText(c.shareLink);toast('Link copied')}
  }catch(e){if(e.name!=='AbortError')toast(c.shareLink)}
 };
 const clean=t=>t.replace(/[\r\n]/g,' ').replace(/[\\;,]/g,s=>'\\'+s);
 const name=clean(c.brand);
 const vcf=['BEGIN:VCARD','VERSION:3.0','N:;'+name+';;;','FN:'+name,'ORG:'+name,'TEL;TYPE=CELL,WORK:+'+number,'EMAIL;TYPE=WORK:'+clean(c.email),'URL:'+c.shareLink,'END:VCARD',''].join('\r\n');
 decorate($('save'),'save',c.save);
 $('save').href=URL.createObjectURL(new Blob([vcf],{type:'text/vcard;charset=utf-8'}));
 $('save').download='DnA-Techy.vcf';
 $('save').onclick=()=>toast('Open the .vcf file and select Add Contact or Import.');
 decorate($('call'),'call',('+'+number).replace(/^\+91(\d{5})(\d{5})$/,'+91 $1 $2'));
 $('call').href='tel:+'+number;
 decorate($('email'),'email',c.email);
 $('email').href='mailto:'+c.email;
 decorate($('chat'),'chat',"WhatsApp · "+c.popup.chat);
 $('chat').href=wa(c.message);
 for(const link of c.links.filter(x=>dest(x.url))){
  const a=document.createElement('a');a.textContent=link.name+' ↗';a.href=dest(link.url);$('links').append(a);
 }
 const slides=c.slides.filter(s=>dest(s.url)&&s.image);
 let i=0,delay,paused=motion.matches,hover=false;
 const dots=[],tiles=[];
 function schedule(){
  clearTimeout(delay);
  $('pause').textContent=paused?'▶':'Ⅱ';
  $('pause').setAttribute('aria-label',paused?'Play slides':'Pause slides');
  if(!paused&&!hover&&!document.hidden&&slides.length>1)delay=setTimeout(()=>go(i+1),Math.max(5000,+c.interval||9000));
 }
 function go(n){
  i=(n+slides.length)%slides.length;
  const s=slides[i];
  $('show').dataset.theme=s.theme;
  $('poster').href=dest(s.url);
  $('label').textContent=s.label;
  $('headline').textContent=s.title;
  $('desc').textContent=s.description;
  $('cta').textContent=s.cta+'  ↗';
  $('art').src=src(s.image);
  $('show').classList.toggle('full',!!s.fullPoster);
  $('poster').setAttribute('aria-label',s.title+' — '+s.cta);
  $('count').textContent=String(i+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  dots.forEach((d,j)=>d.setAttribute('aria-current',String(i===j)));
  if(!motion.matches)$('poster').animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:360});
  schedule();
 }
 slides.forEach((s,j)=>{
  const dot=document.createElement('button');
  dot.setAttribute('aria-label','Show '+s.category);
  dot.onclick=()=>go(j);$('dots').append(dot);dots.push(dot);
  const tile=document.createElement('a');
  tile.href=dest(s.url);tile.dataset.theme=s.theme;
  const img=new Image();img.alt='';img.loading='lazy';img.src=src(s.image);
  const t=document.createElement('strong');t.textContent=s.category+' ↗';
  tile.append(img,t);$('rail').append(tile);tiles.push(tile);
 });
 $('controls').hidden=slides.length<2;
 $('prev').onclick=()=>go(i-1);$('next').onclick=()=>go(i+1);
 $('pause').onclick=()=>{paused=!paused;schedule()};
 $('poster').onfocus=()=>{hover=true;schedule()};
 $('poster').onblur=()=>{hover=false;schedule()};
 $('show').onmouseenter=()=>{hover=true;schedule()};
 $('show').onmouseleave=()=>{hover=false;schedule()};
 document.addEventListener('visibilitychange',schedule);
 let x,y,swiped=false;
 $('poster').ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;swiped=false;clearTimeout(delay)};
 $('poster').ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x;
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)){
   swiped=true;go(i+(dx<0?1:-1));setTimeout(()=>swiped=false,420);
  }else schedule();
 };
 $('poster').onclick=e=>{if(swiped)e.preventDefault()};
 function move(dir){
  const el=$('rail'),end=el.scrollWidth-el.clientWidth;
  el.scrollTo({left:dir>0&&el.scrollLeft>=end-2?0:dir<0&&el.scrollLeft<2?end:el.scrollLeft+dir*(tiles[0].offsetWidth+16),behavior:motion.matches?'instant':'smooth'});
 }
 $('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
 go(0);
 const p=c.popup;
 $('title').textContent=p.title;$('intro').textContent=p.text;
 $('hi').textContent=p.chat+' ↗';$('hi').href=wa(c.message);
 if(dest(c.channel)){$('channel').href=c.channel;$('channel').textContent=p.join}
 else $('channel').hidden=true;
 const hide=()=>$('welcome').hidden=true;
 $('close').onclick=hide;
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 if(p.enabled)setTimeout(()=>{
  try{if(sessionStorage.getItem('card-welcome'))return;sessionStorage.setItem('card-welcome','1')}catch{}
  $('welcome').hidden=false;setTimeout(hide,9500);
 },p.delay||4500);
}
fetch(base+'card.json',{cache:'no-store'}).then(r=>r.json()).then(launch).catch(()=>toast('Could not load the catalogue. Please refresh.'));
