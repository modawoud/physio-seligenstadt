const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

$$(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

const toggle = $(".nav-toggle");
const menu = $(".site-nav");
function setMenu(open) {
  menu.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".site-header")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

$$(".gallery-tile img").forEach((img) => {
  const missing = () => {
    img.parentElement.classList.add("empty");
    img.parentElement.disabled = true;
    img.remove();
  };
  if (img.complete && !img.naturalWidth) missing();
  else img.addEventListener("error", missing);
});

$$(".filter-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    $$(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
    $$("[data-group], [data-category]").forEach((item) => {
      const groups = (item.dataset.group || item.dataset.category).split(" ");
      item.hidden = btn.dataset.filter !== "all" && !groups.includes(btn.dataset.filter);
    });
  })
);

$$(".gallery-tile").forEach((tile) =>
  tile.addEventListener("click", () => {
    $("#lightbox-img").src = tile.dataset.img;
    $("#lightbox-img").alt = tile.dataset.caption;
    $("#lightbox-caption").textContent = tile.dataset.caption;
    $("#lightbox").showModal();
  })
);

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbym9Ko25U2lR7mUg31VVkhANuyPdQCOZx0SyYuyOgHA9n15W_cXWJdnOk60UIRwo0hnPA/exec";
const form = $("#booking-form");
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = $("#form-status");
  const button = $("#submit-btn");
  button.disabled = true;
  status.className = "";
  status.textContent = "Anfrage wird gesendet…";
  try {
    const res = await fetch(SCRIPT_URL, { method: "POST", body: new URLSearchParams(new FormData(form)) });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    status.className = "ok";
    status.textContent = "Vielen Dank! Ihre Anfrage wurde gesendet.";
    form.reset();
  } catch {
    status.className = "error";
    status.textContent = "Senden fehlgeschlagen. Bitte rufen Sie uns unter 06182 2 96 45 an.";
  } finally {
    button.disabled = false;
  }
});

// Foto-Animation im Startbereich: nutzt praxis-1 bis praxis-4, sonst das Teamfoto
const hero = $(".hero-home");
if (hero) {
  const load = (name) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.src);
      img.onerror = () => resolve(null);
      img.src = `assets/img/${name}.jpg`;
    });
  Promise.all([1, 2, 3, 4].map((i) => load(`praxis-${i}`))).then((found) => {
    let photos = found.filter(Boolean);
    if (!photos.length) {
      photos = ["assets/img/team.jpg"];
      hero.classList.add("photo-only");
    }
    const slides = photos.map((src) => {
      const slide = document.createElement("div");
      slide.className = "hero-slide";
      slide.style.backgroundImage = `url("${src}")`;
      hero.prepend(slide);
      return slide;
    });
    let current = 0;
    slides[0].classList.add("is-active");
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setInterval(() => {
      slides[current].classList.remove("is-active");
      current = (current + 1) % slides.length;
      slides[current].classList.add("is-active");
    }, 6000);
  });
}
