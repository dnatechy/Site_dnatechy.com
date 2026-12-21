"use strict";
const by=id=>document.getElementById(id);
const modal=document.querySelector("dialog");
let timer;
function notify(text){
  clearTimeout(timer);
  const target=by(modal.open?"hint":"notice");
  target.textContent=text;
  timer=setTimeout(()=>target.textContent="",3200);
}
function web(url){
  try{return new URL(url).protocol==="https:"?url:""}catch{return ""}
}
function render(c){
  document.title=c.brand;
  document.documentElement.style.setProperty("--accent",c.accent);
  const p=c.popup;
  for(const [id,text] of Object.entries({connect:c.connect||"Connect",explore:c.explore||"Explore",brand:c.brand,tag:c.tagline,label:c.eyebrow,desc:c.description,title:p.title,intro:p.text,later:p.later,share:c.share}))
    by(id).textContent=text;
  function add(id,label,url,fn,icon,color){
    const el=document.createElement(url?"a":"button");
    if(url) el.href=url;
    else el.onclick=fn||(()=>notify(c.preview));
    if(icon){
      const mark=document.createElement("i");
      mark.textContent=icon;
      mark.style.backgroundColor=color;
      el.append(mark);
    }
    const span=document.createElement("span");
    span.textContent=label;
    if(!url&&!fn){
      const demo=document.createElement("small");
      demo.textContent=c.demoLabel;
      span.append(demo);
    }
    el.append(span);
    by(id).append(el);
    return el;
  }
  const digits=s=>/^\+?[1-9]\d{7,14}$/.test(s)?s.replace("+",""):"";
  const wa=digits(c.whatsapp),tel=digits(c.phone);
  for(const id of ["actions","options"]){
    add(id,p.chat,wa?"https://wa.me/"+wa+"?text="+encodeURIComponent(c.message):"").className="primary";
    add(id,p.join,web(c.channel)).className="channel";
  }
  add("actions",c.call+" · "+(tel?"+"+tel:c.numberLabel),tel?"tel:+"+tel:"");
  add("actions",c.save,"",tel?()=>{
    const a=document.createElement("a");
    const card=["BEGIN:VCARD","VERSION:3.0","N:;"+c.brand+";;;","FN:"+c.brand,"TEL;TYPE=WORK:+"+tel,"URL:"+c.shareLink,"END:VCARD",""].join("\r\n");
    a.href=URL.createObjectURL(new Blob([card],{type:"text/vcard"}));
    a.download="contact.vcf";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }:null);
  for(const item of c.links) add("links",item.name,web(item.url),null,item.icon,item.color);
  by("share").hidden=false;
  by("share").onclick=async()=>{
    try{
      if(navigator.share) await navigator.share({title:c.brand,url:c.shareLink});
      else {await navigator.clipboard.writeText(c.shareLink);notify(c.copied)}
    }catch(err){if(err.name!=="AbortError") notify(c.shareLink)}
  };
  by("close").onclick=by("later").onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal&&e.target.getBoundingClientRect().top>e.clientY) modal.close()};
  if(p.enabled&&modal.showModal) modal.showModal();
}
fetch("/pages/visiting-card/card.json",{cache:"no-store"})
.then(r=>r.json()).then(render).catch(()=>by("notice").textContent="Unable to load card. Please refresh.");
