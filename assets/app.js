const art = document.querySelector('.art');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if (art && matchMedia('(pointer:fine)').matches) {
  art.addEventListener('pointermove', event => {
    if (!motion.matches) return;
    const rect = art.getBoundingClientRect();
    art.style.setProperty('--x', (event.clientX-rect.left-rect.width/2)*.025+'px');
    art.style.setProperty('--y', (event.clientY-rect.top-rect.height/2)*.025+'px');
  });
  art.addEventListener('pointerleave', () => art.removeAttribute('style'));
}
if (location.pathname.endsWith('format.html')) document.body.classList.add('format');
document.querySelectorAll('main section:first-of-type h2').forEach(title => {
  title.insertAdjacentHTML('beforebegin','<svg aria-hidden="true" class="thread" viewBox="0 0 160 42"><path pathLength="1" d="M0 30Q29 36 47 17T72 13Q85 31 60 29T80 17Q103 2 120 17T160 12" fill="none" stroke="currentColor"/></svg>');
});
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add('show');
}));
document.querySelectorAll('figure,.thread').forEach(el=>observer.observe(el));
const reason = document.querySelector('#reason');
if (reason) {
  const drafts = ['Здравствуйте! Хочу записаться на бесплатное 15-минутное знакомство. Когда вам удобно встретиться онлайн?', 'Здравствуйте! Подскажите ближайшие свободные даты для консультации.', 'Здравствуйте! Подскажите, пожалуйста, стоимость и формат индивидуальной консультации.', 'Здравствуйте! Хочу уточнить, подходит ли мой запрос для консультации.'];
  const message = document.querySelector('#message');
  const channels = document.querySelector('#channels');
  const status = document.querySelector('#status');
  function updateLinks() {
    channels.replaceChildren();
    const c = window.practice;
    const text = encodeURIComponent(message.value);
    const options = [
      ['WhatsApp',c.whatsapp && 'https://wa.me/'+c.whatsapp.replace(/\D/g,'')+'?text='+text],
      ['Telegram',c.telegram && 'https://t.me/'+c.telegram.replace(/^https:\/\/t\.me\/|^@/,'')+'?text='+text],
      ['Email',c.email && 'mailto:'+c.email+'?subject='+encodeURIComponent('Онлайн-консультация')+'&body='+text],
      ['Открыть чат',/^https:\/\//.test(c.chatUrl) && c.chatUrl]
    ];
    for (const [label,url] of options) if (url) {
      const link = document.createElement('a');
      link.href=url; link.textContent=label+' ↗'; link.className='btn'; channels.append(link);
    }
    if (!channels.children.length) channels.textContent='Онлайн-запись откроется после добавления контактов Марии.';
  }
  function selectDraft(){message.value=drafts[reason.selectedIndex];status.textContent='';updateLinks();}
  reason.addEventListener('change',selectDraft);
  message.addEventListener('input',updateLinks);
  document.querySelector('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(message.value);status.textContent='Сообщение скопировано.';}
    catch{message.select();status.textContent='Текст выделен. Выберите «Копировать».';}
  };
  selectDraft();
}
