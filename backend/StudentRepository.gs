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
