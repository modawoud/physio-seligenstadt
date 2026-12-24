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
const PRAXIS_EMAIL = "alaa.n.99@outlook.de"; // <- Hier anpassen
const PRAXIS_NAME  = "PhysioTeam am Wasserturm";
const PRAXIS_TEL   = "06182 2 96 45";

function doPost(e) {
  try {
    const data = e.parameter;
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const id = "T-" + Date.now();
    const timestamp = new Date().toLocaleString("de-DE");

    sheet.appendRow([
      id,
      timestamp,
      data.name || "",
      data.email || "",
      data.phone || "",
      data.wunschtermin || "",
      data.message || "",
      "Offen"
    ]);

    const webAppUrl = ScriptApp.getService().getUrl();
    const approveUrl = webAppUrl + "?action=approve&id=" + encodeURIComponent(id);
    const rejectUrl  = webAppUrl + "?action=reject&id="  + encodeURIComponent(id);

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;border:1px solid #dce3ee;border-radius:12px;overflow:hidden;">
        <div style="background:#0b223f;color:#ebd193;padding:18px 24px;">
          <h2 style="margin:0;">Neue Terminanfrage (${id})</h2>
        </div>
        <div style="padding:24px;color:#0e1d30;">
          <p><strong>Name:</strong> ${data.name}</p>
          <p><strong>E-Mail:</strong> ${data.email}</p>
          <p><strong>Telefon:</strong> ${data.phone}</p>
          <p><strong>Wunschtermin:</strong> ${data.wunschtermin || "nicht angegeben"}</p>
          <p><strong>Anliegen:</strong> ${data.message || "-"}</p>
          <div style="margin-top:24px;display:flex;gap:12px;">
            <a href="${approveUrl}" style="background:#1b7f4c;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;margin-right:10px;">
              ✅ Termin bestätigen
            </a>
            <a href="${rejectUrl}" style="background:#b02a37;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">
              ❌ Termin ablehnen
            </a>
          </div>
        </div>
      </div>
    `;

    MailApp.sendEmail({
      to: PRAXIS_EMAIL,
      subject: `Neue Terminanfrage von ${data.name} (${data.wunschtermin || "ohne Datum"})`,
      htmlBody: htmlBody,
      replyTo: data.email || PRAXIS_EMAIL
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const action = e.parameter.action;
  const id = e.parameter.id;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const rows = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === id) {
      const name = rows[i][2];
      const patientEmail = rows[i][3];
      const wunschtermin = rows[i][5] || "Ihren angefragten Termin";
      const currentStatus = rows[i][7];

      if (currentStatus !== "Offen") {
        return HtmlService.createHtmlOutput(
          `<h2>Diese Anfrage wurde bereits bearbeitet (Status: ${currentStatus}).</h2>`
        );
      }

      if (action === "approve") {
        sheet.getRange(i + 1, 8).setValue("Bestätigt");
        MailApp.sendEmail({
          to: patientEmail,
          subject: `Terminbestätigung – ${PRAXIS_NAME}`,
          body:
            `Guten Tag ${name},\n\n` +
            `wir bestätigen hiermit Ihren Termin am ${wunschtermin} in unserer Praxis.\n\n` +
            `Adresse: Kortenbacher Weg 2–10, 63500 Seligenstadt\n` +
            `Bei Fragen erreichen Sie uns unter: ${PRAXIS_TEL}\n\n` +
            `Freundliche Grüße\n${PRAXIS_NAME}`
        });
        return HtmlService.createHtmlOutput(
          `<div style="font-family:Arial,sans-serif;padding:32px;text-align:center;">
             <h2 style="color:#1b7f4c;">✅ Termin bestätigt!</h2>
             <p>Die Bestätigungs-E-Mail wurde automatisch an <strong>${patientEmail}</strong> gesendet.</p>
           </div>`
        );
      }

      if (action === "reject") {
        sheet.getRange(i + 1, 8).setValue("Abgelehnt");
        MailApp.sendEmail({
          to: patientEmail,
          subject: `Rückmeldung zu Ihrer Terminanfrage – ${PRAXIS_NAME}`,
          body:
            `Guten Tag ${name},\n\n` +
            `leider können wir Ihren gewünschten Termin am ${wunschtermin} aktuell nicht anbieten.\n\n` +
            `Bitte rufen Sie uns für einen Alternativtermin kurz unter ${PRAXIS_TEL} an.\n\n` +
            `Freundliche Grüße\n${PRAXIS_NAME}`
        });
        return HtmlService.createHtmlOutput(
          `<div style="font-family:Arial,sans-serif;padding:32px;text-align:center;">
             <h2 style="color:#b02a37;">❌ Termin abgelehnt</h2>
             <p>Die Absage-E-Mail wurde automatisch an <strong>${patientEmail}</strong> gesendet.</p>
           </div>`
        );
      }
    }
  }

  return HtmlService.createHtmlOutput("<h2>Anfrage nicht gefunden.</h2>");
}
