const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
if (burger && nav) {
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
}

const filterBtns = document.querySelectorAll(".filter-btn");
const rows = document.querySelectorAll(".member-row");
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    rows.forEach((row) => {
      const groups = row.dataset.group.split(" ");
      row.style.display = (filter === "all" || groups.includes(filter)) ? "flex" : "none";
    });
  });
});

const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lightbox-img");
const lbCap = document.getElementById("lightbox-caption");
document.querySelectorAll(".gallery-tile").forEach((tile) => {
  tile.addEventListener("click", () => {
    lbImg.src = tile.dataset.img;
    lbImg.alt = tile.dataset.caption;
    lbCap.textContent = tile.dataset.caption;
    lightbox.classList.add("open");
  });
});
const lbClose = document.getElementById("lightbox-close");
if (lbClose && lightbox) {
  lbClose.addEventListener("click", () => lightbox.classList.remove("open"));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.classList.remove("open"); });
}

const form = document.getElementById("inquiry-form");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("form-status").textContent =
      "Entwurf geprüft – im Live-Betrieb mit einem DSGVO-konformen Formular-Endpunkt verknüpfen.";
  });
}

document.querySelectorAll(".year").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbym9Ko25U2lR7mUg31VVkhANuyPdQCOZx0SyYuyOgHA9n15W_cXWJdnOk60UIRwo0hnPA/exec";
  const bookingForm = document.getElementById("booking-form");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    statusEl.style.color = "var(--navy-900)";
    statusEl.textContent = "Anfrage wird gesendet…";

    try {
      const formData = new FormData(bookingForm);
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        body: new URLSearchParams(formData)
      });
      const json = await res.json();
      if (json.ok) {
        statusEl.style.color = "#1b7f4c";
        statusEl.textContent = "Vielen Dank! Ihre Anfrage wurde gesendet. Sie erhalten eine Bestätigung oder Rückmeldung per E-Mail.";
        bookingForm.reset();
      } else {
        throw new Error(json.error || "Fehler");
      }
    } catch (err) {
      statusEl.style.color = "#b02a37";
      statusEl.textContent = "Senden fehlgeschlagen. Bitte rufen Sie uns kurz unter 06182 2 96 45 an.";
    } finally {
      submitBtn.disabled = false;
    }
  });
