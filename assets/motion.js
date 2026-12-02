'use strict';
(() => {
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), wide=matchMedia('(min-width:1050px) and (min-height:720px)'), root=document.documentElement;
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const header=$('.header'), cover=$('.cover'), note=$('.teal-note'), home=$('.home-topics');
  if(!header||!document.body)return;
  const progress=document.createElement('div');progress.className='motion-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
  if(cover){const marker=document.createElement('span');marker.className='scroll-mark';marker.setAttribute('aria-hidden','true');cover.append(marker);$$('.cover-copy > *').forEach((el,i)=>el.style.setProperty('--order',i));}
  // Use native IntersectionObserver and rAF: no third-party trackers, no forced scrolling.
  let observer=null, raf=0, rail=null, keyboardMode=false;
  const revealed=new Set();
  const imageEls=$$('.pair-art,.topic-art,.about-grid .portrait,.invite-art,.card-img');
  const animated=$$('main .section-head, main .pair-layout > div:not(.pair-art), main .teal-note h2, main .teal-note p, main .about-grid > div:not(.portrait), main .steps article, main .tariffs article, main .values article, main .page-intro > *, main .topic-hero-grid > div:not(.topic-art), main .article-body > section > h2, main .invite-copy > *, main .contact-side > h1, main .legal > h1');
  if(home){const cards=$('.cards',home);if(cards){const mask=document.createElement('div');mask.className='topic-rail-mask';cards.before(mask);mask.append(cards);const line=document.createElement('div');line.className='rail-progress';line.setAttribute('aria-hidden','true');mask.append(line);rail={cards,mask,travel:0,run:0};}}
  function setupReveal(){if(observer)observer.disconnect();if(reduced.matches||!('IntersectionObserver' in window)){root.classList.remove('motion-ready');return;}root.classList.add('motion-ready');observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('in-view');revealed.add(entry.target);observer.unobserve(entry.target);}}},{threshold:0.06,rootMargin:'0px 0px -3% 0px'});for(const el of animated){el.classList.add('reveal');if(revealed.has(el)||el.getBoundingClientRect().top<innerHeight*0.88)el.classList.add('in-view');else observer.observe(el);}for(const el of imageEls){if(el.matches('.card-img,.invite-art'))continue;el.classList.add('scene-image');if(revealed.has(el)||el.getBoundingClientRect().top<innerHeight*0.88)el.classList.add('in-view');else observer.observe(el);}}
  function measure(){root.style.setProperty('--header-h',header.querySelector('.header-row').offsetHeight+'px');if(!rail)return;const enable=wide.matches&&!reduced.matches&&!keyboardMode;if(!enable){home.classList.remove('rail-active');rail.mask.classList.remove('is-pinned');home.style.removeProperty('--rail-height');home.style.removeProperty('--rail-x');rail.travel=0;return;}const w=rail.mask.clientWidth;if(!w)return;const gap=clamp(w*.035,24,44),card=Math.round((w-gap)/2.12);home.style.setProperty('--rail-gap',gap+'px');home.style.setProperty('--rail-card',card+'px');home.classList.add('rail-active');rail.mask.classList.add('is-pinned');rail.travel=Math.max(0,rail.cards.scrollWidth-w);rail.run=Math.max(1,rail.travel*1.05);const shell=home.firstElementChild, height=Math.max(innerHeight-header.querySelector('.header-row').offsetHeight,shell.offsetHeight);home.style.setProperty('--rail-height',Math.ceil(height+rail.run)+'px');}
  function paint(){raf=0;const top=window.scrollY||0,max=Math.max(1,root.scrollHeight-innerHeight);root.style.setProperty('--read-progress',clamp(top/max));header.classList.toggle('is-scrolled',top>25);if(reduced.matches)return;const vh=innerHeight;
    if(cover){const r=cover.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height));cover.style.setProperty('--hero-shift',Math.round(p*80)+'px');cover.style.setProperty('--hero-scale',1.1+p*.11);cover.style.setProperty('--arch-shift',Math.round(-p*100)+'px');}
    if(rail&&home.classList.contains('rail-active')){const p=clamp((header.querySelector('.header-row').offsetHeight-home.getBoundingClientRect().top)/rail.run);home.style.setProperty('--rail-x',(-p*rail.travel)+'px');home.style.setProperty('--rail-progress',p);}
    for(const el of imageEls){const r=el.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const p=clamp((vh-r.top)/(vh+r.height));const amplitude=Math.min(48,r.height*.065);el.style.setProperty('--photo-y',((p-.5)*2*amplitude).toFixed(1)+'px');}
  }
  function request(){if(!raf)raf=requestAnimationFrame(paint);}
  function resize(){measure();request();}
  // A keyboard user sees all four cards in normal flow, with no off-screen focus traps.
  addEventListener('keydown',e=>{if(e.key==='Tab'&&!keyboardMode){keyboardMode=true;resize();}},{capture:true});
  addEventListener('scroll',request,{passive:true});addEventListener('resize',resize,{passive:true});
  reduced.addEventListener('change',()=>{setupReveal();resize();});wide.addEventListener('change',resize);
  setupReveal();resize();if(document.fonts?.ready)document.fonts.ready.then(resize);addEventListener('load',resize,{once:true});
  // Leave anchor, external, download and form links untouched. Restore on bfcache.
  let leaving=false;document.addEventListener('click',e=>{if(reduced.matches||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||leaving)return;const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.protocol!==location.protocol||u.pathname===location.pathname||u.hash)return;const path=u.pathname;if(!path.endsWith('.html')&&!path.endsWith('/'))return;e.preventDefault();leaving=true;document.body.classList.add('nav-exit');setTimeout(()=>{location.href=u.href;},180);});addEventListener('pageshow',()=>{leaving=false;document.body.classList.remove('nav-exit');resize();});
})();
