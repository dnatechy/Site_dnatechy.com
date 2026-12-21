async function launch(c){
 const list=await (await fetch(base+'languages.json',{cache:'no-store'})).json();
 const url=new URL(location.href),requested=url.searchParams.get('lang');
 const row=list.find(r=>r[0]===requested)||list[0],mother=row[0],lang=url.searchParams.get("read")==="en"?"en":mother,t=Object.assign([...list.find(r=>r[0]==='en')],list.find(r=>r[0]===lang));
 document.documentElement.lang=lang;
 const dlg=document.createElement('dialog');
 dlg.innerHTML='<b>வணக்கம் · नमस्ते · Welcome</b><h2>Choose your mother tongue</h2><p>We respect every mother tongue in India.</p><select aria-label="Language"></select><button class="pill">Continue →</button>';
 document.body.append(dlg);
 const sel=dlg.querySelector('select');
 list.forEach(r=>sel.add(new Option(r[1]+' · '+r[0],r[0])));
 sel.value=mother;
 const choice=document.createElement('label');
 choice.innerHTML='<input type="checkbox"> Read in English';
 choice.firstChild.checked=url.searchParams.get('read')==='en';
 sel.after(choice);
 function set(l){url.searchParams.set('lang',l);if(choice.firstChild.checked)url.searchParams.set('read','en');else url.searchParams.delete('read');history.replaceState(null,'',url);dlg.close();if(l!==mother||(choice.firstChild.checked?"en":l)!==lang)location.reload();else invite()}
 dlg.querySelector('button').onclick=()=>set(sel.value);
 dlg.oncancel=e=>{e.preventDefault();set(mother)};
 if(!requested||requested!==mother)dlg.showModal();
 const v=document.createElement('section');v.id='cinema';
 v.innerHTML='<div class="vtop"><button id="language"></button><span id="position"></span><button id="back" aria-label="Previous video">←</button><button id="forward" aria-label="Next video">→</button></div><div id="stage"></div><div id="topics"></div>';
 $('show').before(v);
 $('language').textContent='◎  '+t[1]+' ⌄';$('language').onclick=()=>dlg.showModal();
 c.shareLink=new URL(c.shareLink).origin+'/visiting-card?lang='+mother+(choice.firstChild.checked?'&read=en':'');
 const items=c.videos;
 let k=0,clock;
 const stop=()=>{clearInterval(clock);window.speechSynthesis?.cancel()};
 function scene(n){
  stop();k=(n+items.length)%items.length;
  const entry=items[k],link=entry[mother]||entry.default||'';
  const stage=$('stage');stage.replaceChildren();
  $('position').textContent=(k+1)+' / '+items.length;
  const id=link.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  if(id){
   const frame=document.createElement('iframe');frame.title=c.brand;
   frame.src='https://www.youtube-nocookie.com/embed/'+id[1]+'?playsinline=1&hl='+mother+'&cc_lang_pref='+mother+'&cc_load_policy=1';
   frame.allowFullscreen=true;stage.append(frame);return;
  }
  if(link.endsWith('.mp4')){
   const film=document.createElement('video');film.src=link.startsWith('https://')?link:base+link;film.controls=true;film.playsInline=true;stage.append(film);return;
  }
  stage.innerHTML='<div id="story"><div><small>DnA Techy Solutions</small><h2 id="greet"></h2><p id="storyline"></p><button id="watch" aria-label="Play introduction">▶</button></div><img alt=""></div>';
  const frames=[[t[2],t[3],0],...c.slides.map((s,i)=>[t[7+i]||s.category,s.description,i])];
  let j=k%frames.length;
  function show(read){
   const [title,line,i]=frames[j];$('greet').textContent=title;$('storyline').textContent=line;
   const img=stage.querySelector('img');img.src=base+c.slides[i].image;
   if(!motion.matches)img.animate([{opacity:0,transform:'translateX(25px)'},{opacity:1}],{duration:700});
   if(read&&window.speechSynthesis){
    const voice=speechSynthesis.getVoices().find(x=>x.lang.split('-')[0]===lang);
    if(voice){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(title+'. '+line);u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u)}
   }
  }
  show(false);
  $('watch').onclick=()=>{
   if($('watch').textContent==='Ⅱ'){stop();$('watch').textContent='▶';return}
   $('watch').textContent='Ⅱ';show(true);
   clock=setInterval(()=>{j=(j+1)%frames.length;if(j===k%frames.length){stop();$('watch').textContent='▶'}show($('watch').textContent==='Ⅱ')},5400);
  }
 }
 $('back').onclick=()=>scene(k-1);$('forward').onclick=()=>scene(k+1);
 if(lang!=='en'){
  c.share=t[5];c.save=t[6];c.connect=t[4];c.explore=t[4];c.popup.chat=t[2];c.message=t[2];c.popup.enabled=false;
  const details={ta:['இணையம் இல்லாமலும் மொபைலில் பில் போட்டு உடனே ரசீது அச்சிடலாம்.','ஆர்டர், சரக்கு, தினசரி விற்பனையை ஒரே இடத்தில் பாருங்கள்.','விற்பனையை ஒப்பிட்டு அதிகம் விற்கும் நாட்களைக் கண்டறியுங்கள்.','ஆர்டரில் இருந்து அறிக்கை வரை மீண்டும் செய்யும் வேலைகளைக் குறையுங்கள்.','படங்களின் அளவை மாற்றவும் கோப்புகளை மாற்றவும்.'],hi:['बिना इंटरनेट भी फ़ोन से बिल बनाएं और रसीद छापें।','ऑर्डर, स्टॉक और बिक्री एक जगह देखें।','बिक्री की तुलना करें और रुझान जानें।','बार-बार होने वाले काम आसान बनाएं।','फ़ाइलें बदलें और तस्वीरों का आकार घटाएं।']};
  c.slides.forEach((s,i)=>{if(t[7+i])s.category=s.title=t[7+i];s.description=details[lang]?.[i]||t[3];s.cta=i===4?t[11]:t[4];if(s.url.startsWith('whatsapp:'))s.url='whatsapp:'+t[2]+'! '+s.category});
 }
 c.slides.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.category;b.onclick=()=>{$('dots').children[i].click();$('show').scrollIntoView()};$('topics').append(b)});
 scene(0);start(c);const invite=upgrade(c,lang,dlg,row);if(!dlg.open)invite();
 const w=document.createElement('dialog');document.body.append(w);
 w.innerHTML='<button id="exitWA" aria-label="Close">×</button><h2>WhatsApp</h2><a class="pill" id="normal">WhatsApp ↗</a><a id="browserWA">WhatsApp Web ↗</a><button id="copyWA"></button>';
 $('exitWA').onclick=()=>w.close();
 $('copyWA').textContent='⧉ '+c.phone;
 $('copyWA').onclick=async()=>{try{await navigator.clipboard.writeText(c.phone);$('copyWA').textContent='✓ '+c.phone}catch{prompt('WhatsApp',c.phone)}};
 document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||a.closest('dialog')||e.defaultPrevented||a.hostname!=='wa.me'||!navigator.userAgent.includes('Android'))return;
 e.preventDefault();
 const q='phone='+c.whatsapp+'&text='+encodeURIComponent(new URL(a.href).searchParams.get('text')||'');
 const web='https://web.whatsapp.com/send?'+q;
 $('normal').href='intent://send?'+q+'#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url='+encodeURIComponent(web)+';end';
 $('browserWA').href=web;w.showModal();
 });
 $('normal').onclick=$('browserWA').onclick=()=>w.close();
 window.addEventListener('pagehide',stop)
}
