// Maintained single-file deployment bundle.
// Generated from the modular backend source files in this directory.
// Copy this entire file into one Apps Script file named Code.gs.
// Keep all private values in Script Properties; never add secrets here.

// ===== Code.gs =====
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

// ===== Config.gs =====
/**
 * Required Script Properties:
 *   SPREADSHEET_ID       Google Sheets workbook ID
 *   API_SHARED_SECRET   Prototype device/backend shared secret
 *   ALLOWED_DEVICE_IDS  Comma-separated device IDs, e.g. NODE01
 *
 * Never place real values in this source file or commit them to Git.
 */

function getBackendConfig_() {
  var properties = PropertiesService.getScriptProperties();
  var spreadsheetId = String(properties.getProperty("SPREADSHEET_ID") || "").trim();
  var sharedSecret = String(properties.getProperty("API_SHARED_SECRET") || "");
  var allowedRaw = String(properties.getProperty("ALLOWED_DEVICE_IDS") || "");

  if (!spreadsheetId || !sharedSecret || !allowedRaw.trim()) {
    throw new Error("Required backend Script Properties are not configured");
  }

  var allowedDeviceIds = allowedRaw
    .split(",")
    .map(function (value) { return value.trim(); })
    .filter(function (value) { return value.length > 0; });

  if (allowedDeviceIds.length === 0) {
    throw new Error("No allowed device IDs configured");
  }

  return {
    spreadsheetId: spreadsheetId,
    sharedSecret: sharedSecret,
    allowedDeviceIds: allowedDeviceIds,
    apiVersion: "1.0",
    timeZone: Session.getScriptTimeZone()
  };
}

// ===== RequestValidator.gs =====
function validateRequest_(request) {
  if (!request || typeof request !== "object" || Array.isArray(request)) {
    return { ok: false, code: "INVALID_REQUEST", message: "A valid JSON request object is required." };
  }

  var required = ["apiVersion", "apiKey", "requestId", "deviceId", "rfidUid"];
  for (var i = 0; i < required.length; i++) {
    var field = required[i];
    if (typeof request[field] !== "string" || !request[field].trim()) {
      return { ok: false, code: "INVALID_REQUEST", message: "Required string field is missing or invalid: " + field };
    }
  }

  if (request.apiVersion !== "1.0") {
    return { ok: false, code: "UNSUPPORTED_VERSION", message: "This API version is not supported." };
  }

  if (request.apiKey.length > 256 ||
      request.requestId.length > 100 ||
      request.deviceId.length > 32 ||
      request.rfidUid.length > 32) {
    return { ok: false, code: "INVALID_REQUEST", message: "One or more fields exceed the allowed length." };
  }

  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(request.deviceId)) {
    return { ok: false, code: "INVALID_REQUEST", message: "Device ID format is invalid." };
  }

  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{7,99}$/.test(request.requestId)) {
    return { ok: false, code: "INVALID_REQUEST", message: "Request ID format is invalid." };
  }

  var normalizedUid = normalizeUid_(request.rfidUid);
  if (!/^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/.test(normalizedUid)) {
    return { ok: false, code: "INVALID_REQUEST", message: "RFID UID must be 4, 7, or 10 bytes of hexadecimal text." };
  }

  request.rfidUid = normalizedUid;
  request.deviceId = request.deviceId.trim();
  request.requestId = request.requestId.trim();
  return { ok: true };
}

function normalizeUid_(uid) {
  return String(uid || "").replace(/[\s:-]/g, "").toUpperCase();
}

function errorResponse_(code, message, requestId) {
  return {
    ok: false,
    code: code,
    message: message,
    requestId: requestId || null
  };
}

function successResponse_(event) {
  var code = event.eventType === "IN" ? "RECORDED_IN" : "RECORDED_OUT";
  return {
    ok: true,
    code: code,
    message: event.eventType + " attendance recorded",
    requestId: event.requestId,
    eventId: event.eventId,
    eventType: event.eventType,
    serverTimestamp: event.serverTimestamp
  };
}

// ===== DeviceAuth.gs =====
function authorizeDevice_(request, config) {
  if (request.apiKey !== config.sharedSecret) {
    return { ok: false, code: "AUTH_FAILED", message: "Device authentication failed." };
  }

  if (config.allowedDeviceIds.indexOf(request.deviceId) === -1) {
    return { ok: false, code: "DEVICE_NOT_REGISTERED", message: "This device is not registered." };
  }

  return { ok: true };
}

// ===== StudentRepository.gs =====
var STUDENT_HEADERS_ = ["RFID_UID", "Student_ID", "Student_Name", "Class_Division", "Active"];

function findStudentByUid_(spreadsheet, uid) {
  var sheet = requireSheetWithHeaders_(spreadsheet, "Students", STUDENT_HEADERS_);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return { status: "NOT_FOUND" };

  // Display values preserve identifiers such as student IDs with leading zeros.
  var rows = sheet.getRange(2, 1, lastRow - 1, STUDENT_HEADERS_.length).getDisplayValues();
  var matches = [];
  var studentIdCounts = {};

  for (var i = 0; i < rows.length; i++) {
    var rowStudentId = String(rows[i][1] == null ? "" : rows[i][1]).trim();
    if (rowStudentId) {
      studentIdCounts[rowStudentId] = (studentIdCounts[rowStudentId] || 0) + 1;
    }
    var rowUid = normalizeUid_(rows[i][0]);
    if (rowUid === uid) {
      matches.push({
        studentId: String(rows[i][1] == null ? "" : rows[i][1]).trim(),
        studentName: String(rows[i][2] == null ? "" : rows[i][2]).trim(),
        classDivision: String(rows[i][3] == null ? "" : rows[i][3]).trim(),
        active: parseActiveValue_(rows[i][4])
      });
    }
  }

  if (matches.length === 0) return { status: "NOT_FOUND" };
  if (matches.length > 1) return { status: "DATA_ERROR" };

  var student = matches[0];
  if (!student.studentId || !student.studentName || !student.classDivision || student.active === null) {
    return { status: "DATA_ERROR" };
  }
  // Student_ID must identify exactly one registry record; otherwise events
  // from different cards could be combined into the same daily attendance.
  if (studentIdCounts[student.studentId] !== 1) {
    return { status: "DATA_ERROR" };
  }
  if (!student.active) return { status: "INACTIVE" };
  return { status: "FOUND", student: student };
}

function parseActiveValue_(value) {
  if (value === true) return true;
  if (value === false) return false;
  if (typeof value === "string") {
    var normalized = value.trim().toUpperCase();
    if (normalized === "TRUE") return true;
    if (normalized === "FALSE") return false;
  }
  return null;
}

// ===== AttendanceRepository.gs =====
var ATTENDANCE_HEADERS_ = [
  "Event_ID", "Request_ID", "Student_ID", "Student_Name", "Class_Division",
  "Attendance_Date", "Event_Timestamp", "Event_Type", "Device_ID"
];

function findAcceptedRequest_(sheet, requestId) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  var requestIds = sheet.getRange(2, 2, lastRow - 1, 1).getDisplayValues();
  var foundRow = -1;
  for (var i = 0; i < requestIds.length; i++) {
    if (String(requestIds[i][0]).trim() === requestId) {
      if (foundRow !== -1) {
        throw new Error("Duplicate Request_ID values found in Attendance sheet");
      }
      foundRow = i + 2;
    }
  }
  if (foundRow === -1) return null;

  var row = sheet.getRange(foundRow, 1, 1, ATTENDANCE_HEADERS_.length).getValues()[0];
  return {
    eventId: String(row[0]),
    requestId: String(row[1]),
    studentId: String(row[2]),
    studentName: String(row[3]),
    classDivision: String(row[4]),
    attendanceDate: normalizeSheetDate_(row[5]),
    serverTimestamp: normalizeSheetTimestamp_(row[6]),
    eventType: String(row[7]),
    deviceId: String(row[8])
  };
}

function getStudentEventsForDate_(sheet, studentId, attendanceDate) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  var rows = sheet.getRange(2, 1, lastRow - 1, ATTENDANCE_HEADERS_.length).getValues();
  var events = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][2]).trim() === studentId &&
        normalizeSheetDate_(rows[i][5]) === attendanceDate) {
      events.push({
        eventId: String(rows[i][0]),
        requestId: String(rows[i][1]),
        eventType: String(rows[i][7]).trim(),
        serverTimestamp: normalizeSheetTimestamp_(rows[i][6])
      });
    }
  }
  return events;
}

function appendAttendanceEvent_(sheet, event) {
  sheet.appendRow([
    event.eventId,
    event.requestId,
    event.studentId,
    event.studentName,
    event.classDivision,
    event.attendanceDate,
    event.serverTimestamp,
    event.eventType,
    event.deviceId
  ]);
}

function requireSheetWithHeaders_(spreadsheet, sheetName, expectedHeaders) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) throw new Error("Required sheet is missing: " + sheetName);
  if (sheet.getLastRow() < 1 || sheet.getLastColumn() < expectedHeaders.length) {
    throw new Error("Required headers are missing in sheet: " + sheetName);
  }

  var headers = sheet.getRange(1, 1, 1, expectedHeaders.length).getDisplayValues()[0];
  for (var i = 0; i < expectedHeaders.length; i++) {
    if (String(headers[i]).trim() !== expectedHeaders[i]) {
      throw new Error("Unexpected header in " + sheetName + " at column " + (i + 1));
    }
  }
  return sheet;
}

function normalizeSheetDate_(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return String(value == null ? "" : value).trim();
}

function normalizeSheetTimestamp_(value) {
  if (value instanceof Date) {
    return formatTimestamp_(value, Session.getScriptTimeZone());
  }
  return String(value == null ? "" : value).trim();
}

// ===== AttendanceService.gs =====
function processAttendanceRequest_(request, config) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return errorResponse_(
      "SERVER_ERROR",
      "The attendance service is busy. Reconcile using the same request ID.",
      request.requestId
    );
  }

  try {
    var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
    var attendanceSheet = requireSheetWithHeaders_(spreadsheet, "Attendance", ATTENDANCE_HEADERS_);

    // Idempotency is checked first inside the lock. A retry returns the
    // original accepted event, even if the student's registry changed later.
    var prior = findAcceptedRequest_(attendanceSheet, request.requestId);
    if (prior) {
      if (prior.deviceId !== request.deviceId) {
        return errorResponse_("INVALID_REQUEST", "Request ID is already associated with another device.", request.requestId);
      }
      return successResponse_(prior);
    }

    var studentResult = findStudentByUid_(spreadsheet, request.rfidUid);
    if (studentResult.status === "NOT_FOUND") {
      return errorResponse_("UNKNOWN_CARD", "This RFID card is not registered.", request.requestId);
    }
    if (studentResult.status === "INACTIVE") {
      return errorResponse_("INACTIVE_CARD", "This RFID card is inactive.", request.requestId);
    }
    if (studentResult.status !== "FOUND") {
      throw new Error("Student registry data is inconsistent");
    }

    var student = studentResult.student;
    var now = new Date();
    var attendanceDate = Utilities.formatDate(now, config.timeZone, "yyyy-MM-dd");
    var timestamp = formatTimestamp_(now, config.timeZone);
    var events = getStudentEventsForDate_(attendanceSheet, student.studentId, attendanceDate);

    var eventType;
    if (events.length === 0) {
      eventType = "IN";
    } else if (events.length === 1 && events[0].eventType === "IN") {
      eventType = "OUT";
    } else if (events.length === 2 &&
               events[0].eventType === "IN" &&
               events[1].eventType === "OUT") {
      return errorResponse_("DAILY_LIMIT_REACHED", "IN and OUT have already been recorded for today.", request.requestId);
    } else {
      // More than two events, or any malformed sequence, indicates data
      // corruption/manual edits and must not be mislabeled as a normal limit.
      return errorResponse_("INVALID_ATTENDANCE_STATE", "The existing attendance sequence is inconsistent.", request.requestId);
    }

    var event = {
      eventId: "EVT-" + Utilities.getUuid(),
      requestId: request.requestId,
      studentId: student.studentId,
      studentName: student.studentName,
      classDivision: student.classDivision,
      attendanceDate: attendanceDate,
      serverTimestamp: timestamp,
      eventType: eventType,
      deviceId: request.deviceId
    };

    appendAttendanceEvent_(attendanceSheet, event);
    SpreadsheetApp.flush();
    return successResponse_(event);
  } finally {
    lock.releaseLock();
  }
}

function formatTimestamp_(date, timeZone) {
  var localPart = Utilities.formatDate(date, timeZone, "yyyy-MM-dd'T'HH:mm:ss");
  var rawOffset = Utilities.formatDate(date, timeZone, "Z"); // e.g. +0530
  var offset = rawOffset.slice(0, 3) + ":" + rawOffset.slice(3);
  return localPart + offset;
}
