/**
 * Public Google Apps Script web-app entry point.
 * Deployment secrets and spreadsheet IDs belong in Script Properties.
 */

function doPost(e) {
  try {
    var request = parseRequestBody_(e);
    var validation = validateRequest_(request);

    if (!validation.ok) {
      return jsonOutput_(errorResponse_(validation.code, validation.message, request && request.requestId));
    }

    var config = getBackendConfig_();
    var auth = authorizeDevice_(request, config);
    if (!auth.ok) {
      return jsonOutput_(errorResponse_(auth.code, auth.message, request.requestId));
    }

    var result = processAttendanceRequest_(request, config);
    return jsonOutput_(result);
  } catch (error) {
    // Do not expose exception details, spreadsheet IDs, or credentials to callers.
    console.error("Backend request failed: " + (error && error.message ? error.message : "Unknown error"));
    return jsonOutput_(errorResponse_(
      "SERVER_ERROR",
      "The backend could not safely complete the request. Reconcile using the same request ID if the result is uncertain.",
      null
    ));
  }
}

/**
 * Optional manual setup helper. Creates only missing sheets and never clears
 * or rewrites existing data. Run once from the Apps Script editor.
 */
function initializeAttendanceSheets() {
  var config = getBackendConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);

  ensureSheetHeaders_(spreadsheet, "Students", [
    "RFID_UID", "Student_ID", "Student_Name", "Class_Division", "Active"
  ]);
  ensureSheetHeaders_(spreadsheet, "Attendance", [
    "Event_ID", "Request_ID", "Student_ID", "Student_Name", "Class_Division",
    "Attendance_Date", "Event_Timestamp", "Event_Type", "Device_ID"
  ]);

  return "Required sheets and headers verified. Existing rows were not modified.";
}

function ensureSheetHeaders_(spreadsheet, sheetName, expectedHeaders) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    sheet.setFrozenRows(1);
    return;
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    sheet.setFrozenRows(1);
    return;
  }

  var actual = sheet.getRange(1, 1, 1, expectedHeaders.length).getDisplayValues()[0];
  for (var i = 0; i < expectedHeaders.length; i++) {
    if (String(actual[i]).trim() !== expectedHeaders[i]) {
      throw new Error("Header mismatch in " + sheetName + " at column " + (i + 1));
    }
  }
}

function parseRequestBody_(e) {
  if (!e || !e.postData || typeof e.postData.contents !== "string" || !e.postData.contents.trim()) {
    return null;
  }
  try {
    return JSON.parse(e.postData.contents);
  } catch (ignored) {
    return null;
  }
}

function jsonOutput_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
