# Backend Deployment Guide

> **Status:** Deployment instructions drafted; no backend has been deployed or live-tested.
> **Platform:** Google Apps Script + Google Sheets

## 1. Create the project workbook in your Google account

1. Sign in to the Google account where the project spreadsheet should live.
2. Open https://script.google.com/ and create a new project.
3. Open [backend/Standalone.gs](https://github.com/Imhamza86/RFID-Smart-Attendance-System/blob/main/backend/Standalone.gs), copy its entire contents, and paste them into the Apps Script project's `Code.gs` file. This single-file bundle avoids creating each `.gs` file separately.
4. In the editor, select `createAttendanceWorkspace` and click **Run**.
5. Review the Google permission prompt and authorize the script.
6. Open the execution log; the function returns the spreadsheet URL. The workbook ID is saved automatically in Script Properties.

The current backend implementation enforces the agreed UID registry lookup, active-card validation, IN-then-OUT sequence, daily limit, accepted-request idempotency, server-side locking, server-generated timestamps and structured JSON responses. The function creates the `Students` and `Attendance` tabs with the required headers and basic formatting. Running it again reuses the same workbook and does not clear existing rows. Keep spreadsheet sharing restricted. Add real student records directly in the private **Students** tab; never commit names, roll numbers, RFID UIDs, or attendance records to this public repository.

**Students roster fields:** enter the roll number in `Student_ID`, the exact student name in `Student_Name`, and the class/division in `Class_Division`. Keep `RFID_UID` blank until each card is assigned. Set `Active` to TRUE only after the student's card UID and record have been verified. The backend will not accept a student record with missing required fields.

## 2. Before deployment

You need:
- a Google account authorized to create Apps Script projects and Sheets;
- a new or dedicated Google Sheets workbook;
- the backend source files in this directory;
- a private device shared secret;
- the device ID that firmware will use (the current example is `NODE01`).

Do not use real student records during initial testing. Use synthetic records and test-only RFID UIDs.

## 2. Create the spreadsheet

Create a Google Sheets workbook and keep its sharing restricted to the project members who need access.

The backend expects two sheets with these exact names and headers.

**Students** — row 1:

```text
RFID_UID | Student_ID | Student_Name | Class_Division | Active
```

**Attendance** — row 1:

```text
Event_ID | Request_ID | Student_ID | Student_Name | Class_Division | Attendance_Date | Event_Timestamp | Event_Type | Device_ID
```

Keep `RFID_UID` and `Student_ID` columns formatted as plain text. The `Active` column must contain Boolean TRUE/FALSE or the text TRUE/FALSE. Do not add sample rows to a real attendance workbook.

## 3. Create the Apps Script project

1. Open [Google Apps Script](https://script.google.com/) and create a standalone project.
2. Copy each `.gs` file from this repository's `backend/` directory into a matching script file in the Apps Script editor.
3. Open the project settings and confirm the project timezone is **Asia/Kolkata** (the configured baseline for this Pune-based project).
4. In the project editor, add the `appsscript.json` manifest content from this repository if the manifest is visible under project settings.

Apps Script source files in this repository are the maintained source of truth. Copy changes into the deployed Apps Script project whenever the backend source is updated.

## 4. Configure Script Properties

In **Project Settings → Script Properties**, add these keys:

| Property | Value |
|---|---|
| `SPREADSHEET_ID` | ID from the private Google Sheets workbook URL |
| `API_SHARED_SECRET` | A newly generated, long random secret |
| `ALLOWED_DEVICE_IDS` | Comma-separated allowlist, initially `NODE01` |

Never commit these values to GitHub, paste them into public issues, or include them in screenshots. Keep the shared secret in a local, ignored firmware configuration file when firmware integration begins.

The device secret is extractable from ESP8266 firmware. This is prototype-level protection, not strong authentication.

## 5. Initialize and verify the workbook

1. In the Apps Script editor, select `initializeAttendanceSheets`.
2. Run it and approve the requested Google permissions.
3. Confirm that the **Students** and **Attendance** sheets exist with the exact headers.
4. The helper creates missing sheets but does not clear or rewrite existing rows. If an existing header is different, it stops with an error; fix the header deliberately rather than deleting data.

Add only synthetic test student records at this stage. Ensure each test UID is unique and is stored as text.

## 6. Deploy the web app

1. Select **Deploy → New deployment**.
2. Choose **Web app** as the deployment type.
3. Set **Execute as** to the account that owns/has access to the workbook.
4. Set access to **Anyone** only if required for the ESP8266 to reach the endpoint. The shared secret and device allowlist still gate application requests, but this makes the endpoint publicly reachable and should be treated as a prototype exposure.
5. Deploy and copy the HTTPS web-app URL into private local firmware configuration. Do not commit it to the public repository.

Google Apps Script ContentService responses can involve a redirect to a Google-hosted content URL. During firmware integration, verify how the selected ESP8266 HTTP client handles redirects; do not disable TLS certificate validation to work around a transport issue.

## 7. Safe test sequence

Use a synthetic student and a test-only card UID. Verify the following in a controlled workbook:

1. Valid first request records exactly one IN row.
2. Repeating the exact same Request_ID returns the original event and does not append another row.
3. A new Request_ID for that student records OUT.
4. A third new Request_ID is rejected with `DAILY_LIMIT_REACHED` and appends no row.
5. Unknown and inactive cards are rejected without attendance rows.
6. Wrong shared secret and unregistered device are rejected.
7. Malformed JSON is rejected.
8. Two simultaneous requests do not create more than two accepted events for the student/day.
9. A request retried after a simulated uncertain response uses the same Request_ID.
10. The date and timestamp match the configured project timezone.

Do not connect the ESP8266 until the backend's request/response behavior has been tested independently. Do not describe the backend as tested or deployed until these checks have actually passed.

## 8. Important operational notes

- The backend derives attendance date and timestamp from the Apps Script server environment, not from the device.
- The device must parse the JSON `ok` and `code` fields; HTTP status alone is not sufficient.
- A timeout after a possible write must be reconciled with the same Request_ID.
- Keep the workbook private. Do not publish student names, RFID UIDs or attendance records.
- If the shared secret is exposed, replace it in Script Properties and in the local device configuration.
- Apps Script quotas, account permissions and Google service availability can affect operation.
