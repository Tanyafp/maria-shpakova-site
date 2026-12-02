'use strict';
(()=>{
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const root=document.documentElement, header=$('.header'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
 if(!header)return;
 const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v)), ease='cubic-bezier(.22,.7,.18,1)';
 const photoFrames=$$('.cover-art,.about-grid .portrait,.topic-preview-photo');
 const cover=$('.cover'), coverCopy=$('.cover-copy');
 const activeAnimations=new Set(), seen=new WeakSet();let observer,raf=0;
 const sceneSelectors='main h1,main h2,main h3,main p,main .eyebrow,main .actions,main .topic-stage-actions,main .topic-choices,main .tariff-price,main .facts .shell,main .contact-identity,main .contact-prices,main .article-nav,main .request-list,main .related,main .qa,main .composer,footer .footer-grid>div,footer .footer-grid>nav';
 const scenes=$$(sceneSelectors).filter(el=>!el.closest('.topic-panel')&&!el.closest('.composer')||el.matches('.composer')).filter(el=>!el.parentElement.closest('.qa,.actions,.topic-choices,.contact-identity,.contact-prices,.article-nav,.request-list,.related,.footer-grid>div'));
 const photographs=new Map(photoFrames.map(el=>[el,{x:0,y:0,tx:0,ty:0,scroll:0}]));
 const animate=(el,frames,options)=>{if(reduced.matches||!el.animate)return;const a=el.animate(frames,options);activeAnimations.add(a);a.onfinish=a.oncancel=()=>activeAnimations.delete(a);};
 function enter(el,delay=0){
  if(seen.has(el)||reduced.matches)return;seen.add(el);
  const title=el.matches('h1,h2,h3'), photo=photographs.has(el);
  if(photo){animate(el,[{clipPath:'inset(5% 0 7% 0)',opacity:.35},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:1150,delay,easing:ease,fill:'backwards'});}
  else{animate(el,[{opacity:.08,transform:'translate3d(0,'+(title?34:18)+'px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:title?850:670,delay,easing:ease,fill:'backwards'});}
 }
 function setup(){
  if(observer)observer.disconnect();
  activeAnimations.forEach(a=>a.cancel());activeAnimations.clear();
  root.classList.toggle('cinema-ready',!reduced.matches);
  if(reduced.matches){photographs.forEach((s,el)=>{el.style.removeProperty('--cinema-x');el.style.removeProperty('--cinema-y');el.style.removeProperty('--cinema-scale');});coverCopy?.style.removeProperty('--copy-y');return;}
  if(!('IntersectionObserver' in window))return;
  observer=new IntersectionObserver(entries=>{
   let count=0;for(const e of entries){if(e.isIntersecting){enter(e.target,Math.min(count++*65,260));observer.unobserve(e.target);}}
  },{threshold:.06,rootMargin:'0px 0px -2% 0px'});
  [...new Set([...scenes,...photoFrames])].forEach(el=>{if(!seen.has(el))observer.observe(el);});
 }
 function request(){if(!raf)raf=requestAnimationFrame(paint);}
 function paint(){
  raf=0;const top=scrollY||0,vh=innerHeight;header.classList.toggle('is-scrolled',top>25);
  if(reduced.matches)return;
  let moving=false;
  for(const [el,s] of photographs){
   const r=el.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;
   const p=clamp((vh-r.top)/(vh+r.height)), amplitude=Math.min(35,r.height*.065);
   s.scroll=(p-.5)*2*amplitude;s.x+=(s.tx-s.x)*.13;s.y+=(s.ty-s.y)*.13;
   if(Math.abs(s.tx-s.x)+Math.abs(s.ty-s.y)>.15)moving=true;
   el.style.setProperty('--cinema-x',s.x.toFixed(2)+'px');el.style.setProperty('--cinema-y',(s.scroll+s.y).toFixed(2)+'px');
   el.style.setProperty('--cinema-scale',(1.12+Math.abs(p-.5)*.045).toFixed(3));
  }
  if(cover&&coverCopy){const r=cover.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height));coverCopy.style.setProperty('--copy-y',(p*28).toFixed(1)+'px');}
  if(moving)request();
 }
 for(const [el,s] of photographs){
  el.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches||e.pointerType!=='mouse')return;const r=el.getBoundingClientRect();s.tx=((e.clientX-r.left)/r.width-.5)*18;s.ty=((e.clientY-r.top)/r.height-.5)*14;request();},{passive:true});
  el.addEventListener('pointerleave',()=>{s.tx=0;s.ty=0;request();});
 }
 function resize(){root.style.setProperty('--header-h',header.querySelector('.header-row').offsetHeight+'px');request();}
 addEventListener('scroll',request,{passive:true});addEventListener('resize',resize,{passive:true});addEventListener('load',resize,{once:true});reduced.addEventListener('change',()=>{setup();resize();});
 setup();resize();if(document.fonts?.ready)document.fonts.ready.then(resize);
 // Internal navigation uses a short dissolve; links and forms retain their normal semantics.
 let leaving=false;
 document.addEventListener('click',e=>{if(reduced.matches||leaving||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.protocol!==location.protocol||u.pathname===location.pathname||u.hash||!(/\/$|\.html$/.test(u.pathname)))return;e.preventDefault();leaving=true;document.body.classList.add('cinema-exit');setTimeout(()=>{location.href=u.href;},200);});
 addEventListener('pageshow',()=>{leaving=false;document.body.classList.remove('cinema-exit');resize();});
})();