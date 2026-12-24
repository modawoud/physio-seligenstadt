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
