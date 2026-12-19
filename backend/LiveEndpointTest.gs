/**
 * Live HTTPS endpoint smoke test.
 *
 * Add this as a separate Apps Script file (for example LiveEndpointTest.gs).
 * Do not replace Code.gs. Run runLiveEndpointSmokeTest() only AFTER deploying
 * the web app and adding WEB_APP_URL to Script Properties.
 *
 * This test creates one uniquely named synthetic student and leaves its two
 * accepted test events in Attendance as evidence. It never logs the secret or
 * deployment URL.
 */
function runLiveEndpointSmokeTest() {
  var properties = PropertiesService.getScriptProperties();
  var endpointUrl = String(properties.getProperty("WEB_APP_URL") || "").trim();
  var apiKey = String(properties.getProperty("API_SHARED_SECRET") || "");
  var spreadsheetId = String(properties.getProperty("SPREADSHEET_ID") || "").trim();
  var deviceId = "NODE01";

  if (!endpointUrl || !apiKey || !spreadsheetId) {
    throw new Error("Missing WEB_APP_URL, API_SHARED_SECRET, or SPREADSHEET_ID Script Property.");
  }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(endpointUrl)) {
    throw new Error("WEB_APP_URL must be the deployed Apps Script HTTPS /exec URL.");
  }

  var spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  var studentsSheet = spreadsheet.getSheetByName("Students");
  var attendanceSheet = spreadsheet.getSheetByName("Attendance");
  if (!studentsSheet || !attendanceSheet) {
    throw new Error("Students or Attendance sheet is missing.");
  }

  var runId = Utilities.getUuid().replace(/-/g, "").substring(0, 12).toUpperCase();
  var testUid = runId.substring(0, 8);
  var studentId = "LIVE-TEST-" + runId;
  var initialAttendanceRows = attendanceSheet.getLastRow();

  // Avoid an accidental UID collision with an existing registered card.
  var existingUids = studentsSheet.getLastRow() > 1
    ? studentsSheet.getRange(2, 1, studentsSheet.getLastRow() - 1, 1).getDisplayValues()
    : [];
  for (var i = 0; i < existingUids.length; i++) {
    if (String(existingUids[i][0]).replace(/[\s:-]/g, "").toUpperCase() === testUid) {
      throw new Error("Generated test UID already exists. Run the test again.");
    }
  }

  studentsSheet.appendRow([
    testUid,
    studentId,
    "LIVE ENDPOINT TEST - SYNTHETIC",
    "TEST",
    true
  ]);

  function postRequest(requestId, uid) {
    var payload = {
      apiVersion: "1.0",
      apiKey: apiKey,
      requestId: requestId,
      deviceId: deviceId,
      rfidUid: uid
    };

    var response = UrlFetchApp.fetch(endpointUrl, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      followRedirects: true,
      muteHttpExceptions: true
    });

    var responseText = response.getContentText();
    var parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch (error) {
      throw new Error("Endpoint did not return valid JSON. HTTP " +
        response.getResponseCode() + ". Response body was not logged.");
    }
    return {
      httpStatus: response.getResponseCode(),
      body: parsed
    };
  }

  var results = [];
  function assertTest(label, condition, details) {
    if (!condition) {
      throw new Error("FAILED: " + label + " | " + JSON.stringify(details));
    }
    results.push(label + ": PASS");
  }

  var inRequestId = "NODE01-LIVE-" + runId + "-IN";
  var outRequestId = "NODE01-LIVE-" + runId + "-OUT";
  var thirdRequestId = "NODE01-LIVE-" + runId + "-THIRD";
  var unknownRequestId = "NODE01-LIVE-" + runId + "-UNKNOWN";

  var first = postRequest(inRequestId, testUid);
  assertTest(
    "Live endpoint records first scan as IN",
    first.body.ok === true && first.body.code === "RECORDED_IN" &&
      !!first.body.eventId && !!first.body.serverTimestamp,
    { httpStatus: first.httpStatus, body: first.body }
  );

  var rowsAfterIn = attendanceSheet.getLastRow();
  var retry = postRequest(inRequestId, testUid);
  assertTest(
    "Live endpoint retry returns same event without duplicate row",
    retry.body.ok === true && retry.body.eventId === first.body.eventId &&
      attendanceSheet.getLastRow() === rowsAfterIn,
    { httpStatus: retry.httpStatus, body: retry.body }
  );

  var second = postRequest(outRequestId, testUid);
  assertTest(
    "Live endpoint records second scan as OUT",
    second.body.ok === true && second.body.code === "RECORDED_OUT",
    { httpStatus: second.httpStatus, body: second.body }
  );

  var third = postRequest(thirdRequestId, testUid);
  assertTest(
    "Live endpoint rejects third scan",
    third.body.ok === false && third.body.code === "DAILY_LIMIT_REACHED",
    { httpStatus: third.httpStatus, body: third.body }
  );

  var unknown = postRequest(unknownRequestId, "DEADBEEF");
  assertTest(
    "Live endpoint rejects unknown card",
    unknown.body.ok === false && unknown.body.code === "UNKNOWN_CARD",
    { httpStatus: unknown.httpStatus, body: unknown.body }
  );

  assertTest(
    "Exactly two accepted event rows were appended",
    attendanceSheet.getLastRow() === initialAttendanceRows + 2,
    {
      initialRows: initialAttendanceRows,
      finalRows: attendanceSheet.getLastRow()
    }
  );

  Logger.log(results.join(" | "));
  Logger.log("LIVE HTTPS ENDPOINT TEST COMPLETED: 6/6 checks passed.");
  Logger.log("One synthetic test student and two accepted synthetic events remain in the workbook.");
}
