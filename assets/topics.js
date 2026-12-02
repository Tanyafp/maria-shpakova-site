'use strict';
(()=>{const stage=document.querySelector('.topic-stage');if(!stage)return;
const group=stage.querySelector('.topic-choices'),buttons=[...stage.querySelectorAll('.topic-choice')],panels=[...stage.querySelectorAll('.topic-panel')];
if(!group||buttons.length!==4||panels.length!==4)return;
let active=-1;
function select(i){if(i===active||!panels[i])return;active=i;stage.dataset.topic=String(i);
buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
panels.forEach((p,j)=>{p.hidden=i!==j;p.classList.remove('is-entering');});
panels[i].classList.add('is-entering');
}
buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i));b.addEventListener('focus',()=>select(i));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches)select(i);});});
select(0);stage.classList.add('is-enhanced');group.hidden=false;
})();