function doPost(event) {
  const respond = (ok) => ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON);
  let inquiry;
  try {
    inquiry = JSON.parse(event.postData.contents);
  } catch {
    return respond(false);
  }
  const properties = PropertiesService.getScriptProperties();
  const secret = properties.getProperty('INQUIRY_SECRET');
  const spreadsheetId = properties.getProperty('SPREADSHEET_ID');
  if (!secret || !spreadsheetId || !inquiry || inquiry.secret !== secret ||
      !/^[0-9a-f-]{36}$/i.test(inquiry.id)) {
    return respond(false);
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName('Inquiries') || spreadsheet.insertSheet('Inquiries');
    const lastRow = sheet.getLastRow();
    if (!lastRow) {
      sheet.appendRow(['ID', 'Received at', 'Name', 'Email', 'Phone', 'Check-in', 'Check-out', 'Message']);
    } else if (lastRow > 1 && sheet.getRange(2, 1, lastRow - 1, 1)
      .createTextFinder(inquiry.id).matchEntireCell(true).findNext()) {
      return respond(true);
    }

    const text = (value) => value ? "'" + String(value) : '';
    sheet.appendRow([
      inquiry.id, new Date(), text(inquiry.name), text(inquiry.email), text(inquiry.phone),
      text(inquiry.arrival), text(inquiry.departure), text(inquiry.message),
    ]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  try {
    notifyOwnerOnWhatsApp_(properties, inquiry.id);
  } catch {
    console.error(`WhatsApp notification request failed for inquiry ${inquiry.id}.`);
  }
  return respond(true);
}

function notifyOwnerOnWhatsApp_(properties, inquiryId) {
  const accountSid = properties.getProperty('TWILIO_ACCOUNT_SID');
  const apiKey = properties.getProperty('TWILIO_API_KEY');
  const apiSecret = properties.getProperty('TWILIO_API_SECRET');
  const from = properties.getProperty('TWILIO_WHATSAPP_FROM');
  const to = properties.getProperty('OWNER_WHATSAPP_NUMBER');
  const contentSid = properties.getProperty('TWILIO_WHATSAPP_CONTENT_SID');
  const settings = [accountSid, apiKey, apiSecret, from, to, contentSid];

  if (!settings.some(Boolean)) return;
  if (!settings.every(Boolean)) {
    console.error('WhatsApp notification settings are incomplete.');
    return;
  }

  const response = UrlFetchApp.fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
    {
      method: 'post',
      headers: { Authorization: `Basic ${Utilities.base64Encode(`${apiKey}:${apiSecret}`)}` },
      payload: { From: `whatsapp:${from}`, To: `whatsapp:${to}`, ContentSid: contentSid },
      muteHttpExceptions: true,
      followRedirects: false,
    },
  );
  const status = response.getResponseCode();
  if (status !== 201) {
    console.error(`WhatsApp notification request for inquiry ${inquiryId} returned HTTP ${status}.`);
  }
}
