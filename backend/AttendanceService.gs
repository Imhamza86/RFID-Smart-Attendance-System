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
