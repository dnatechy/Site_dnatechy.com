function upgrade(c,lang,dlg,row){
 const ta=lang==='ta',logo=base+'assets/logo.webp';
 const img=new Image();img.src=logo;img.alt='';document.querySelector('.identity svg').replaceWith(img);
 $('share').before($('language'));$('language').textContent='◎ '+row[1]+(row[0]!==lang?' · '+lang.toUpperCase():'')+' ⌄';
 $('topics').replaceWith($('rail'));
 $('rail').before(document.querySelector('.row'));
 $('explore').textContent=ta?'எங்கள் சேவைகள்':'Explore solutions';
 Array.from($('rail').children).forEach((a,i)=>{
 const s=c.slides[i];a.setAttribute('aria-label',s.title);
 if(s.poster){a.firstChild.src=s.poster.startsWith('https:')?s.poster:base+s.poster;a.className='custom'}
 });
 const logos=['◎','✦','▣','f','in','▶'];
 Array.from($('links').children).forEach((a,i)=>{
 const [name,handle]=a.textContent.replace(' ↗','').split(' @');
 a.innerHTML='<i></i><div><b></b><small></small></div>↗';
 a.querySelector('i').textContent=logos[i]||'◎';a.querySelector('b').textContent=name;
 a.querySelector('small').textContent=handle?'@'+handle:new URL(a.href).hostname;
 });
 const box=document.createElement('dialog');document.body.append(box);
 box.innerHTML='<img width="86" alt=""><h2></h2><strong></strong><p></p><a class="pill"></a><button></button>';
 box.querySelector('img').src=logo;
 box.querySelector('strong').textContent=c.phone;
 box.querySelector('h2').textContent=ta?'எங்கள் எண்ணை சேமித்துக் கொள்ளுங்கள்':lang==='hi'?'हमारा नंबर सेव करें':'Keep DnA Techy in your contacts';
 box.querySelector('p').textContent=ta?'பின்னர் எளிதாகத் தொடர்புகொள்ள, கீழே அழுத்தி .vcf கோப்பைத் திறக்கவும். Add Contact அல்லது Import தேர்வு செய்து சேமிக்கவும்.':lang==='hi'?'डाउनलोड की गई .vcf फ़ाइल खोलें और Add Contact या Import चुनें।':'We recommend saving our number. Open the downloaded .vcf file and choose Add Contact or Import.';
 box.querySelector('button').textContent=ta?'பிறகு':'Later';
 box.querySelector('button').onclick=()=>box.close();
 const banner=document.createElement("a");banner.href=location.origin+base+"assets/calling-card.webp";banner.download="DnA-Calling-Card.webp";banner.textContent=ta?"↓ அழைப்புப் படம்":"↓ Download calling card";buttonsPlace(banner);function buttonsPlace(el){box.querySelector("button").before(el)};c.websites.push(banner.href);
 const buttons=[$('save'),box.querySelector('a')];
 buttons[1].textContent='↓ '+c.save+' · VCF';
 function update(pic){
 const esc=x=>String(x).replace(/[\r\n]/g,' ').replace(/[;,\\]/g,x=>'\\'+x);
 const name=esc(c.brand);
 const lines=['BEGIN:VCARD','VERSION:3.0','N:;'+name+';;;','FN:'+name,'ORG:'+name,...[c.phone,...c.extraPhones].map(n=>'TEL;TYPE=CELL:'+esc(n)),...[c.email,...c.extraEmails].map(m=>'EMAIL;TYPE=WORK:'+esc(m)),...[...c.websites,c.shareLink,...c.links.map(l=>l.url)].filter(u=>u.startsWith('https://')).map(u=>'URL:'+esc(u))];
 if(pic)lines.push('PHOTO;ENCODING=b;TYPE=JPEG:'+pic);
 lines.push('END:VCARD','');
 const file=lines.map(l=>l.replace(/(.{72})(?=.)/g,'$1\r\n ')).join('\r\n');
 const href=URL.createObjectURL(new Blob([file],{type:'text/vcard;charset=utf-8'}));
 buttons.forEach(b=>{b.href=href;b.download='DnA-Techy.vcf';b.onclick=()=>{box.close();navigator.sendBeacon(base+'count.php','vcard')}});
 }
 update('');
 const photo=new Image();photo.crossOrigin='anonymous';
 photo.onload=()=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=400;
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,400,400);
 const scale=380/Math.max(photo.width,photo.height),w=scale*photo.width,h=scale*photo.height;
 ctx.drawImage(photo,200-w/2,200-h/2,w,h);
 update(canvas.toDataURL('image/jpeg',.9).split(',')[1]);
 };
 photo.onerror=()=>{if(photo.src!==location.origin+logo)photo.src=logo};
 photo.src=c.photo.startsWith('https:')?c.photo:base+c.photo;
 return ()=>{if(!box.open)box.showModal()};
}
