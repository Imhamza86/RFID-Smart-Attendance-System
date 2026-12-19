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
