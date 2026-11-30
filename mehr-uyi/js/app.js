/* ===================== Yordamchilar ===================== */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const TYPE_NAME = { it: "It", mushuk: "Mushuk", boshqa: "Boshqa" };

const store = {
  get(key, def) { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 2600);
}

function avatar(a) {
  return a.photo ? `<img src="${a.photo}" alt="${a.name}">` : `<span>${a.emoji}</span>`;
}

/* ===================== Header / menyu ===================== */
const burger = $("#burger"), nav = $("#nav");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  nav.classList.toggle("open");
});
$$("#nav a").forEach(a => a.addEventListener("click", () => {
  burger.classList.remove("open");
  nav.classList.remove("open");
}));

window.addEventListener("scroll", () => {
  $("#header").classList.toggle("scrolled", scrollY > 10);
  $("#toTop").classList.toggle("show", scrollY > 600);
});
$("#toTop").addEventListener("click", () => scrollTo({ top: 0 }));

/* ===================== Statistika sanagich ===================== */
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / 1500, 1);
      el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString("ru-RU") + (p === 1 && end > 100 ? "+" : "");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObs.unobserve(el);
  });
});
$$("[data-count]").forEach(el => counterObs.observe(el));

/* ===================== Sevimlilar ===================== */
let favs = store.get("favs", []);
function updateFavCount() { $("#favCount").textContent = favs.length; }
function toggleFav(id) {
  const a = ANIMALS.find(x => x.id === id);
  if (favs.includes(id)) { favs = favs.filter(x => x !== id); toast(`${a.name} sevimlilardan olib tashlandi`); }
  else { favs.push(id); toast(`❤️ ${a.name} sevimlilarga qo'shildi`); }
  store.set("favs", favs);
  updateFavCount();
  renderAnimals();
  if (!$("#favModal").hidden) renderFavs();
}
function renderFavs() {
  const list = ANIMALS.filter(a => favs.includes(a.id));
  $("#favList").innerHTML = list.length ? list.map(a => `
    <div class="fav-item">
      <div class="fav-item__ava" style="background:${a.color}">${a.emoji}</div>
      <div><b>${a.name}</b><small>${TYPE_NAME[a.type]} · ${a.ageText}</small></div>
      <button data-view="${a.id}">Ko'rish</button>
      <button data-unfav="${a.id}" title="O'chirish">✕</button>
    </div>`).join("")
    : `<p class="muted" style="margin-top:12px">Hali sevimlilar yo'q. Kartochkadagi 🤍 belgisini bosing.</p>`;
}
$("#favOpen").addEventListener("click", () => { renderFavs(); openModal("favModal"); });
$("#favList").addEventListener("click", e => {
  const v = e.target.dataset.view, u = e.target.dataset.unfav;
  if (v) { closeModal("favModal"); showAnimal(+v); }
  if (u) toggleFav(+u);
});

/* ===================== Hayvonlar katalogi ===================== */
const filters = { type: "all", q: "", age: "all", gender: "all", size: "all", urgent: false, kids: false };

function filtered() {
  const q = filters.q.trim().toLowerCase();
  return ANIMALS.filter(a =>
    (filters.type === "all" || a.type === filters.type) &&
    (filters.age === "all" || a.age === filters.age) &&
    (filters.gender === "all" || a.gender === filters.gender) &&
    (filters.size === "all" || a.size === filters.size) &&
    (!filters.urgent || a.urgent) &&
    (!filters.kids || a.kids) &&
    (!q || a.name.toLowerCase().includes(q) || a.breed.toLowerCase().includes(q))
  );
}

function renderAnimals() {
  const list = filtered();
  $("#animalGrid").innerHTML = list.map((a, i) => `
    <article class="card" data-id="${a.id}" style="animation-delay:${i * 40}ms">
      <div class="card__img" style="background:${a.color}">
        ${avatar(a)}
        ${a.urgent ? `<span class="card__tag">Shoshilinch</span>` : ""}
        <button class="heart" data-fav="${a.id}" aria-label="Sevimli">${favs.includes(a.id) ? "❤️" : "🤍"}</button>
      </div>
      <div class="card__body">
        <div class="card__top">
          <span class="card__name">${a.name}</span>
          <span class="card__gender">${a.gender === "erkak" ? "♂ erkak" : "♀ urg'ochi"}</span>
        </div>
        <div class="card__meta">${a.breed} · ${a.ageText}</div>
        <div class="tags">
          ${a.vaccinated ? `<span class="tag tag--ok">💉 Emlangan</span>` : ""}
          ${a.character.slice(0, 2).map(c => `<span class="tag">${c}</span>`).join("")}
        </div>
      </div>
    </article>`).join("");
  $("#emptyState").hidden = list.length > 0;
  $("#resultInfo").textContent = `${list.length} ta hayvon topildi`;
}

$("#animalGrid").addEventListener("click", e => {
  const fav = e.target.closest("[data-fav]");
  if (fav) { e.stopPropagation(); toggleFav(+fav.dataset.fav); return; }
  const card = e.target.closest(".card");
  if (card) showAnimal(+card.dataset.id);
});

$("#typeChips").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  setType(chip.dataset.type);
});
function setType(type) {
  filters.type = type;
  $$("#typeChips .chip").forEach(c => c.classList.toggle("active", c.dataset.type === type));
  renderAnimals();
}
$("#search").addEventListener("input", e => { filters.q = e.target.value; renderAnimals(); });
$("#fAge").addEventListener("change", e => { filters.age = e.target.value; renderAnimals(); });
$("#fGender").addEventListener("change", e => { filters.gender = e.target.value; renderAnimals(); });
$("#fSize").addEventListener("change", e => { filters.size = e.target.value; renderAnimals(); });
$("#fUrgent").addEventListener("change", e => { filters.urgent = e.target.checked; renderAnimals(); });
$("#fKids").addEventListener("change", e => { filters.kids = e.target.checked; renderAnimals(); });
$("#resetFilters").addEventListener("click", resetFilters);

function resetFilters() {
  Object.assign(filters, { q: "", age: "all", gender: "all", size: "all", urgent: false, kids: false });
  $("#search").value = ""; $("#fAge").value = $("#fGender").value = $("#fSize").value = "all";
  $("#fUrgent").checked = $("#fKids").checked = false;
  setType("all");
}

/* ===================== Hayvon batafsil (modal) ===================== */
function showAnimal(id) {
  const a = ANIMALS.find(x => x.id === id);
  const yesNo = v => v ? "✅" : "⏳";
  $("#animalDetail").innerHTML = `
    <div class="detail">
      <div class="detail__img" style="background:${a.color}">${avatar(a)}</div>
      <div>
        ${a.urgent ? `<span class="card__tag" style="position:static;display:inline-block;margin-bottom:8px">Shoshilinch uy kerak</span>` : ""}
        <h3>${a.name}</h3>
        <p class="muted">${a.breed}</p>
        <div class="facts">
          <div class="fact"><small>Turi</small><b>${TYPE_NAME[a.type]}</b></div>
          <div class="fact"><small>Yoshi</small><b>${a.ageText}</b></div>
          <div class="fact"><small>Jinsi</small><b>${a.gender === "erkak" ? "Erkak ♂" : "Urg'ochi ♀"}</b></div>
          <div class="fact"><small>O'lchami</small><b>${a.size[0].toUpperCase() + a.size.slice(1)}</b></div>
        </div>
        <div class="health">
          <span class="tag ${a.vaccinated ? "tag--ok" : ""}">${yesNo(a.vaccinated)} Emlash</span>
          <span class="tag ${a.sterilized ? "tag--ok" : ""}">${yesNo(a.sterilized)} Sterilizatsiya</span>
          <span class="tag ${a.kids ? "tag--ok" : ""}">${a.kids ? "✅" : "⚠️"} Bolalarga ${a.kids ? "mos" : "mos emas"}</span>
        </div>
        <div class="tags" style="margin-bottom:14px">${a.character.map(c => `<span class="tag">${c}</span>`).join("")}</div>
        <p class="detail__story">${a.story}</p>
        <div class="detail__btns">
          <button class="btn btn--primary" data-adopt="${a.id}">🏡 Asrab olish</button>
          <button class="btn btn--ghost" data-fav-detail="${a.id}">${favs.includes(a.id) ? "❤️ Sevimlida" : "🤍 Sevimliga"}</button>
        </div>
      </div>
    </div>`;
  openModal("animalModal");
}
$("#animalDetail").addEventListener("click", e => {
  const adopt = e.target.closest("[data-adopt]");
  const fav = e.target.closest("[data-fav-detail]");
  if (adopt) { closeModal("animalModal"); openForm("adopt", +adopt.dataset.adopt); }
  if (fav) {
    const id = +fav.dataset.favDetail;
    toggleFav(id);
    fav.textContent = favs.includes(id) ? "❤️ Sevimlida" : "🤍 Sevimliga";
  }
});

/* ===================== Modal boshqaruvi ===================== */
function openModal(id) { $("#" + id).hidden = false; document.body.classList.add("lock"); }
function closeModal(id) {
  $("#" + id).hidden = true;
  if ($$(".modal").every(m => m.hidden)) document.body.classList.remove("lock");
}
$$(".modal").forEach(m => m.addEventListener("click", e => {
  if (e.target.closest("[data-close]")) closeModal(m.id);
}));
document.addEventListener("keydown", e => {
  if (e.key === "Escape") $$(".modal").forEach(m => !m.hidden && closeModal(m.id));
});

/* ===================== Ariza formasi ===================== */
const FORM_TEXT = {
  adopt: { title: "Asrab olish arizasi", sub: a => `Siz ${a.emoji} ${a.name}ni asrab olmoqchisiz. Ma'lumotlaringizni qoldiring.` },
  volunteer: { title: "Ko'ngilli bo'lish arizasi", sub: () => "Jamoamizga xush kelibsiz! Qachon va qanday yordam bera olishingizni yozing." },
  foster: { title: "Vaqtincha boqish arizasi", sub: () => "Rahmat! Uyingiz sharoiti haqida qisqacha ma'lumot bering." }
};
function openForm(kind, animalId) {
  const form = $("#applyForm");
  form.reset();
  $$(".invalid, .invalid-check", form).forEach(el => el.classList.remove("invalid", "invalid-check"));
  const a = ANIMALS.find(x => x.id === animalId);
  form.kind.value = kind;
  form.animal.value = a ? a.name : "";
  $("#formTitle").textContent = FORM_TEXT[kind].title;
  $("#formSub").textContent = FORM_TEXT[kind].sub(a);
  $$(".only-adopt", form).forEach(el => el.hidden = kind === "volunteer");
  form.hidden = false;
  $("#formSuccess").hidden = true;
  openModal("formModal");
}
$$("[data-open-form]").forEach(b => b.addEventListener("click", () => openForm(b.dataset.openForm)));

function validate(form) {
  let ok = true;
  $$("[required]", form).forEach(el => {
    let valid = el.type === "checkbox" ? el.checked : el.value.trim() !== "";
    if (el.type === "tel") valid = /^\+?[\d\s\-()]{9,}$/.test(el.value.trim());
    if (el.type === "number" && valid) valid = +el.value >= +(el.min || 0) && +el.value <= +(el.max || 999);
    if (el.type === "checkbox") el.closest("label").classList.toggle("invalid-check", !valid);
    else el.classList.toggle("invalid", !valid);
    if (!valid) ok = false;
  });
  return ok;
}

$("#applyForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  if (!validate(form)) { toast("⚠️ Iltimos, belgilangan maydonlarni to'ldiring"); return; }
  const data = Object.fromEntries(new FormData(form));
  data.date = new Date().toLocaleString("uz-UZ");
  const apps = store.get("applications", []);
  apps.push(data);
  store.set("applications", apps);
  // Haqiqiy loyihada bu yerda ma'lumot serverga yoki Telegram botga yuboriladi.
  form.hidden = true;
  $("#formSuccess").hidden = false;
});

$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!validate(e.target)) { toast("⚠️ Iltimos, barcha maydonlarni to'ldiring"); return; }
  e.target.reset();
  toast("✅ Xabaringiz yuborildi. Tez orada javob beramiz!");
});

/* ===================== Xayriya ===================== */
const HINTS = { 20000: "≈ 1 ta mushukka 1 haftalik ozuqa", 50000: "≈ 1 ta itga 1 haftalik ozuqa", 100000: "≈ 1 ta hayvonni to'liq emlash", 250000: "≈ 1 ta sterilizatsiya operatsiyasi" };
let donation = 50000;
function setAmount(v) {
  donation = v;
  $$("#amounts button").forEach(b => b.classList.toggle("active", +b.dataset.v === v));
  $("#amountHint").textContent = HINTS[v];
}
$("#amounts").addEventListener("click", e => { if (e.target.dataset.v) setAmount(+e.target.dataset.v); });
$("#donateBtn").addEventListener("click", () =>
  toast(`💛 ${donation.toLocaleString("ru-RU")} so'm uchun rahmat! To'lov tizimi (Click/Payme) ulanishi kerak.`));
setAmount(50000);

/* ===================== Test (quiz) ===================== */
const QUIZ = [
  { q: "Qayerda yashaysiz?", o: [
    { t: "🏢 Kichik kvartira", s: { mushuk: 2, boshqa: 2 } },
    { t: "🏠 Katta kvartira", s: { mushuk: 2, it: 1 } },
    { t: "🌳 Hovlili uy", s: { it: 3 } } ] },
  { q: "Kuniga hayvonga qancha vaqt ajrata olasiz?", o: [
    { t: "⏱ 30 daqiqagacha", s: { boshqa: 2, mushuk: 1 }, r: -1 },
    { t: "🕐 1–2 soat", s: { mushuk: 2, it: 1 } },
    { t: "🕒 2 soatdan ko'p", s: { it: 3 }, r: 1 } ] },
  { q: "Qanchalik faol hayot kechirasiz?", o: [
    { t: "🛋 Uyda dam olishni yoqtiraman", s: { mushuk: 2, boshqa: 1 } },
    { t: "🚶 O'rtacha, sayrga chiqaman", s: { it: 1, mushuk: 1 } },
    { t: "🏃 Juda faolman, sport qilaman", s: { it: 3 } } ] },
  { q: "Uyda kichik bolalar bormi?", o: [
    { t: "👶 Ha, 6 yoshgacha", s: { it: 1, boshqa: 1 } },
    { t: "🧒 Ha, kattaroq bolalar", s: { it: 2, mushuk: 1 } },
    { t: "🙅 Yo'q", s: { mushuk: 1 } } ] },
  { q: "Ozuqa va veterinar uchun oyiga byudjetingiz?", o: [
    { t: "💵 200 ming so'mgacha", s: { boshqa: 2, mushuk: 1 }, r: -1 },
    { t: "💰 200–500 ming so'm", s: { mushuk: 2, it: 1 } },
    { t: "💎 500 ming so'mdan ko'p", s: { it: 2 }, r: 1 } ] }
];
const RESULTS = {
  it: { emoji: "🐕", title: "Sizga IT mos keladi!", text: "Siz faol, vaqtingiz va joyingiz yetarli. Sodiq to'rt oyoqli do'st sizni kutmoqda." },
  mushuk: { emoji: "🐈", title: "Sizga MUSHUK mos keladi!", text: "Mushuklar mustaqil, kvartiraga mos va kam vaqt talab qiladi — lekin mehrni juda yaxshi ko'radi." },
  boshqa: { emoji: "🐇", title: "Sizga kichik hayvon mos keladi!", text: "Quyon yoki to'tiqush kabi kichik do'stlar kam joy va vaqt talab qiladi. Birinchi tajriba uchun ajoyib." }
};
let qi = 0, scores = {}, ready = 0;

function renderQuiz() {
  const box = $("#quizBox");
  $("#quizBar").style.width = (qi / QUIZ.length * 100) + "%";
  if (qi < QUIZ.length) {
    const item = QUIZ[qi];
    box.innerHTML = `
      <div class="quiz__q">Savol ${qi + 1} / ${QUIZ.length}</div>
      <h3>${item.q}</h3>
      <div class="quiz__opts">${item.o.map((o, i) => `<button class="quiz__opt" data-i="${i}">${o.t}</button>`).join("")}</div>`;
    return;
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  const r = RESULTS[best];
  const note = ready < 0 ? "<br><b>Maslahat:</b> avval vaqtincha boqishni sinab ko'rishingiz mumkin." : "";
  box.innerHTML = `
    <div class="quiz__result">
      <div class="big">${r.emoji}</div>
      <h3>${r.title}</h3>
      <p>${r.text}${note}</p>
      <div class="btns">
        <button class="btn btn--primary" id="quizShow">Mos hayvonlarni ko'rish</button>
        <button class="btn btn--ghost" id="quizAgain">Qayta boshlash</button>
      </div>
    </div>`;
  $("#quizShow").onclick = () => { resetFilters(); setType(best); $("#animals").scrollIntoView(); };
  $("#quizAgain").onclick = () => { qi = 0; scores = {}; ready = 0; renderQuiz(); };
}
$("#quizBox").addEventListener("click", e => {
  const btn = e.target.closest(".quiz__opt");
  if (!btn) return;
  const opt = QUIZ[qi].o[+btn.dataset.i];
  for (const k in opt.s) scores[k] = (scores[k] || 0) + opt.s[k];
  ready += opt.r || 0;
  qi++;
  renderQuiz();
});

/* ===================== Hikoyalar, ehtiyojlar, FAQ ===================== */
$("#storyGrid").innerHTML = STORIES.map(s => `
  <div class="story reveal">
    <div class="story__head"><div class="story__ava">${s.emoji}</div><div><b>${s.name}</b><small>${s.family} · ${s.year}</small></div></div>
    <p>${s.text}</p>
  </div>`).join("");

$("#needsGrid").innerHTML = NEEDS.map(n => `
  <div class="need"><div>${n.icon}</div><b>${n.title}</b><small>${n.text}</small></div>`).join("");

$("#faqList").innerHTML = FAQ.map(f => `
  <div class="faq__item">
    <button class="faq__q">${f.q}<i>+</i></button>
    <div class="faq__a"><div><p>${f.a}</p></div></div>
  </div>`).join("");
$("#faqList").addEventListener("click", e => {
  const q = e.target.closest(".faq__q");
  if (!q) return;
  const item = q.parentElement, wasOpen = item.classList.contains("open");
  $$(".faq__item").forEach(i => i.classList.remove("open"));
  if (!wasOpen) item.classList.add("open");
});

/* ===================== Scroll animatsiya ===================== */
$$(".step, .req, .help-card, .need, .section__head, .quiz").forEach(el => el.classList.add("reveal"));
const revealObs = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); }
}), { threshold: .12 });
$$(".reveal").forEach(el => revealObs.observe(el));

/* ===================== Ishga tushirish ===================== */
updateFavCount();
renderAnimals();
renderQuiz();
