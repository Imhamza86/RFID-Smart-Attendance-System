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
 * Creates the project workbook in the Google account running this function.
 * The workbook ID is saved in this Apps Script project's Script Properties.
 * Re-running this function reuses the existing workbook and never clears data.
 */
function createAttendanceWorkspace() {
  var properties = PropertiesService.getScriptProperties();
  var spreadsheetId = String(properties.getProperty('SPREADSHEET_ID') || '').trim();
  var spreadsheet;
  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create('RFID Smart Attendance System');
    spreadsheetId = spreadsheet.getId();
    properties.setProperty('SPREADSHEET_ID', spreadsheetId);
  }
  var students = ensureWorkspaceSheet_(spreadsheet, 'Students', [
    'RFID_UID', 'Student_ID', 'Student_Name', 'Class_Division', 'Active'
  ]);
  var attendance = ensureWorkspaceSheet_(spreadsheet, 'Attendance', [
    'Event_ID', 'Request_ID', 'Student_ID', 'Student_Name', 'Class_Division',
    'Attendance_Date', 'Event_Timestamp', 'Event_Type', 'Device_ID'
  ]);
  students.setColumnWidth(1, 180);
  students.setColumnWidth(2, 110);
  students.setColumnWidth(3, 240);
  students.setColumnWidth(4, 150);
  students.setColumnWidth(5, 90);
  students.getRange('A:A').setNumberFormat('@');
  students.getRange('B:B').setNumberFormat('@');
  attendance.setColumnWidths(1, 9, 170);
  attendance.getRange('A:E').setNumberFormat('@');
  attendance.getRange('F:F').setNumberFormat('yyyy-mm-dd');
  attendance.getRange('G:G').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  return 'Attendance workspace ready: ' + spreadsheet.getUrl();
}

function ensureWorkspaceSheet_(spreadsheet, name, headers) {
  var sheet = spreadsheet.getSheetByName(name);
  if (!sheet) {
    var sheets = spreadsheet.getSheets();
    if (sheets.length === 1 && sheets[0].getLastRow() === 0 &&
        sheets[0].getLastColumn() === 0 && sheets[0].getName() === 'Sheet1') {
      sheet = sheets[0];
      sheet.setName(name);
    } else {
      sheet = spreadsheet.insertSheet(name);
    }
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  } else {
    var actual = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
    for (var i = 0; i < headers.length; i++) {
      if (String(actual[i]).trim() !== headers[i]) {
        throw new Error('Header mismatch in ' + name + ' at column ' + (i + 1) +
          '. No existing data was changed.');
      }
    }
  }
  return sheet;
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
