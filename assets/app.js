"use strict";

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");
  function setOpen(open, restoreFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    if (restoreFocus) toggle.focus();
  }
  toggle.addEventListener("click", () => setOpen(menu.hidden));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !menu.hidden) setOpen(false, true);
  });
  document.addEventListener("click", event => {
    if (!menu.hidden && !event.target.closest(".site-header")) setOpen(false);
  });
  document.addEventListener("focusin", event => {
    if (!menu.hidden && !event.target.closest(".site-header")) setOpen(false);
  });
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
  });
  matchMedia("(min-width: 961px)").addEventListener("change", () => setOpen(false));
  window.addEventListener("pageshow", () => setOpen(false));
}

function setupMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 721px)");
  const pointer = matchMedia("(pointer: fine)");
  const cover = document.querySelector(".cover");
  const topicSection = document.querySelector(".home-topics");
  const note = document.querySelector(".teal-note");
  const thread = note?.querySelector(".thread-ink");
  const clamp = value => Math.min(1, Math.max(0, value));
  let pending = false;
  function updateScroll() {
    pending = false;
    if (preference.matches) return;
    if (cover && wide.matches) {
      const rect = cover.getBoundingClientRect();
      if (rect.bottom > 0) {
        const amount = clamp(-rect.top / rect.height);
        cover.style.setProperty("--zoom", String(1.027 + amount * .045));
        cover.style.setProperty("--sy", Math.round(amount * 7) + "px");
        cover.style.setProperty("--inlay-y", -Math.round(amount * 14) + "px");
      }
    }
    if (topicSection) {
      const rect = topicSection.getBoundingClientRect();
      const t = clamp((innerHeight - rect.top) / (innerHeight + rect.height * .4));
      topicSection.style.setProperty("--topic-paper", [251,245,235].map((c,i) => Math.round(c + ([-2,-12,-10][i]) * t)).join(" "));
    }
    if (thread) {
      const rect = note.getBoundingClientRect();
      const t = clamp((innerHeight - rect.top) / Math.max(rect.height * .9, 120));
      thread.style.strokeDasharray = "1";
      thread.style.strokeDashoffset = String(1 - t);
    }
  }
  function requestFrame() {
    if (!pending && !preference.matches) {
      pending = true;
      requestAnimationFrame(updateScroll);
    }
  }
  if (cover || thread) {
    window.addEventListener("scroll", requestFrame, {passive:true});
    window.addEventListener("resize", requestFrame, {passive:true});
    updateScroll();
  }
  if (cover) {
    cover.addEventListener("pointermove", event => {
      if (!pointer.matches || !wide.matches || preference.matches) return;
      const rect = cover.getBoundingClientRect();
      cover.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width - .5) * 5 + "px");
      cover.style.setProperty("--my", ((event.clientY - rect.top) / rect.height - .5) * 5 + "px");
    });
    cover.addEventListener("pointerleave", () => {
      cover.style.removeProperty("--mx");
      cover.style.removeProperty("--my");
    });
  }
  preference.addEventListener("change", () => {
    if (preference.matches) {
      for (const el of [cover,thread,topicSection]) el?.removeAttribute("style");
    } else requestFrame();
  });
  if ("IntersectionObserver" in window) {
    const arrivals = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("arrived");
        arrivals.unobserve(entry.target);
      }
    }, {threshold:.15});
    document.querySelectorAll(".portrait-art,.stack-card").forEach(el => arrivals.observe(el));
  }
}

const drafts = {
  intro:"Здравствуйте! Хочу записаться на бесплатное 15-минутное знакомство. Когда удобно встретиться онлайн?",
  dates:"Здравствуйте! Подскажите, пожалуйста, ближайшие свободные даты для онлайн-консультации.",
  price:"Здравствуйте! Интересует индивидуальная онлайн-консультация. Подскажите, пожалуйста, стоимость встречи и условия оплаты.",
  question:"Здравствуйте! Хочется уточнить, подходит ли мой запрос для индивидуальной консультации. Можно задать вопрос?"
};
const topicDrafts = {
  stress:"Здравствуйте! Хочется уточнить формат консультации по вопросам тревоги и напряжения.",
  move:"Здравствуйте! Интересует возможность консультации по вопросам адаптации после переезда.",
  relationships:"Здравствуйте! Интересует индивидуальная консультация об отношениях. Можно уточнить формат?",
  burnout:"Здравствуйте! Хочется обсудить эмоциональную перегрузку. Можно уточнить, как проходит первая встреча?"
};
function incomingTopic() {
  // Only a predefined topic name travels between pages in this tab. No free text is stored.
  try {
    const item = JSON.parse(sessionStorage.getItem("practice-intent") || "null");
    sessionStorage.removeItem("practice-intent");
    return item && Date.now() - item.time < 120000 && topicDrafts[item.topic] ? item.topic : "";
  } catch { return ""; }
}
function setupIntentLinks() {
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try {
      sessionStorage.removeItem("practice-intent");
      if (link.dataset.topic && topicDrafts[link.dataset.topic]) {
        sessionStorage.setItem("practice-intent", JSON.stringify({topic:link.dataset.topic,time:Date.now()}));
      }
    } catch { /* Basic links also work when browser storage is unavailable. */ }
  });
}
function parseTelegram(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^@?[A-Za-z0-9_]{5,32}$/.test(raw)) return "https://t.me/" + raw.replace(/^@/,"");
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && url.hostname === "t.me" && /^\/(?:m\/[A-Za-z0-9_-]+|[A-Za-z0-9_]{5,32})\/?$/.test(url.pathname)) return url.origin + url.pathname;
  } catch { /* Empty or unfinished contact settings are not shown. */ }
  return "";
}
function parseHttps(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}
function setupChat(config) {
  const url = parseHttps(config.chatUrl);
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.className = "button solid chat-launch";
  link.rel = "noreferrer";
  link.textContent = "Открыть чат";
  document.getElementById("chat-slot").append(link);
}
function setupComposer(config) {
  const message = document.getElementById("message");
  if (!message) return;
  const radios = Array.from(document.querySelectorAll("input[name=intent]"));
  const status = document.getElementById("status");
  const channels = document.getElementById("channels");
  const topic = incomingTopic();
  const values = {...drafts};
  if (topic) values.question = topicDrafts[topic];
  let intent = "intro";
  const phone = String(config.whatsapp || "").replace(/[\s()+-]/g,"");
  const mail = String(config.email || "").trim();
  const telegram = parseTelegram(config.telegram);
  // Only an external channel receives the draft when the visitor opens that channel.
  function addChannel(label, destination, note) {
    const a = document.createElement("a");
    a.className = "button outline";
    a.textContent = label;
    a.href = destination();
    a.rel = "noreferrer";
    a.addEventListener("click", () => { a.href = destination(); });
    channels.append(a);
    if (note) a.setAttribute("title",note);
  }
  function buildChannels() {
    channels.replaceChildren();
    if (/^[1-9]\d{6,14}$/.test(phone)) addChannel("WhatsApp", () => "https://wa.me/" + phone + "?text=" + encodeURIComponent(message.value));
    if (telegram) addChannel("Telegram", () => telegram,"Скопируйте текст и вставьте его в переписку");
    if (/^[^\s@,;?]+@[^\s@,;?]+\.[^\s@,;?]+$/.test(mail)) {
      addChannel("Email", () => "mailto:" + mail + "?subject=" + encodeURIComponent("Онлайн-консультация") + "&body=" + encodeURIComponent(message.value));
    }
    if (!channels.children.length || telegram) {
      const info = document.createElement("p");
      info.className = "channel-note";
      info.textContent = channels.children.length ? "Для Telegram скопируйте текст и вставьте его в переписку." : "Запись через сайт скоро откроется. Пока можно сохранить подготовленный текст.";
      channels.append(info);
    }
  }
  function select(key) {
    values[intent] = message.value;
    intent = Object.hasOwn(drafts,key) ? key : "intro";
    radios.forEach(radio => { radio.checked = radio.value === intent; });
    message.value = values[intent];
    status.textContent = "";
    buildChannels();
  }
  const initialIntent = new URLSearchParams(location.search).get("intent") || location.hash.slice(1);
  select(initialIntent);
  radios.forEach(radio => radio.addEventListener("change", () => select(radio.value)));
  window.addEventListener("hashchange", () => select(location.hash.slice(1)));
  message.addEventListener("input", () => {
    status.textContent = "";
    const existing = channels.querySelectorAll("a");
    for (const a of existing) {
      if (a.textContent === "WhatsApp") a.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message.value);
      if (a.textContent === "Email") a.href = "mailto:" + mail + "?subject=" + encodeURIComponent("Онлайн-консультация") + "&body=" + encodeURIComponent(message.value);
    }
  });
  document.getElementById("copy").addEventListener("click", async () => {
    if (!message.value.trim()) { message.focus(); status.textContent = "Сначала введите текст сообщения."; return; }
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = "Сообщение скопировано.";
    } catch {
      message.focus();
      message.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { /* Selection stays available. */ }
      status.textContent = copied ? "Сообщение скопировано." : "Текст выделен. Выберите «Копировать».";
    }
  });
}
setupMenu();
setupIntentLinks();
setupMotion();
setupChat(window.practice || {});
setupComposer(window.practice || {});
