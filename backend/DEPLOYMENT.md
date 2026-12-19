# Backend Setup, Deployment and Verification Guide

> **Current project state:** Apps Script project configured; Sheets workspace created; five core smoke-test assertions passed.  
> **Not yet complete:** Web-app deployment, external HTTPS endpoint testing and ESP8266 integration.  
> **Platform:** Google Apps Script + Google Sheets

This guide is the operational runbook for the backend. Keep real student records, secrets, spreadsheet identifiers and deployment URLs private.

## 1. Existing project setup

The project owner has already completed the following steps in a Google Apps Script project named **RFID Smart Attendance Backend**:

1. Created the Apps Script project.
2. Copied the complete contents of `backend/Standalone.gs` into the editor's `Code.gs` file.
3. Ran `createAttendanceWorkspace()`.
4. Authorized the requested Apps Script services.
5. Created a Google Sheets workbook containing `Students` and `Attendance`.
6. Configured Script Properties for the spreadsheet ID, prototype shared secret and allowed device ID `NODE01`.
7. Checked the project timezone as India Standard Time (Kolkata), corresponding to `Asia/Kolkata`.
8. Ran `initializeAttendanceSheets()` successfully.
9. Added a separate `BackendTest.gs` file and ran `runBackendSmokeTest()`.
10. Passed all five smoke-test assertions. See [Backend Smoke Test Report](../documentation/backend-smoke-test-report.md).

Do not recreate the project or workbook if they already exist. Do not run workspace creation against a different project unless intentionally creating a separate test environment.

## 2. Source synchronization rule

The modular files under `backend/` are the maintained source organization. `backend/Standalone.gs` is the synchronized single-file bundle for Apps Script editor use.

For the current editor setup:
- Keep the standalone bundle in `Code.gs`.
- Keep the test helper in the separate `BackendTest.gs` file.
- Do not paste the modular files on top of the standalone bundle.
- Do not paste both the modular source files and `Standalone.gs` into one Apps Script project; this duplicates function definitions.
- When maintained backend source changes, regenerate/review the standalone bundle and copy the complete updated bundle into `Code.gs` as one controlled change.

## 3. Workbook schema

The backend expects these exact sheet names and headers.

**Students** — row 1:

```text
RFID_UID | Student_ID | Student_Name | Class_Division | Active
```

**Attendance** — row 1:

```text
Event_ID | Request_ID | Student_ID | Student_Name | Class_Division | Attendance_Date | Event_Timestamp | Event_Type | Device_ID
```

Keep `RFID_UID` and `Student_ID` columns formatted as plain text. The `Active` column must contain Boolean TRUE/FALSE or the text TRUE/FALSE. The backend must reject incomplete or inactive student records.

## 4. Private Script Properties

In **Apps Script → Project Settings → Script Properties**, verify that these properties exist:

| Property | Purpose |
|---|---|
| `SPREADSHEET_ID` | ID of the private Google Sheets workbook |
| `API_SHARED_SECRET` | Random prototype shared secret |
| `ALLOWED_DEVICE_IDS` | Comma-separated device allowlist; currently `NODE01` |

Do not paste secret values into this repository, public issues, screenshots or chat. The device secret is extractable from ESP8266 firmware; it is prototype-level protection, not strong authentication.

## 5. Test data handling

Use synthetic student records and test-only RFID UIDs. Never use actual student details in public examples or screenshots.

The initial smoke test used synthetic UID `A1B2C3D4` and Student_ID `TEST001`. It produced two accepted synthetic attendance events (IN and OUT). Keep these rows as test evidence until the project owner decides they are no longer needed.

The daily attendance limit means the same test student cannot be used for a clean first-IN/second-OUT/third-scan sequence repeatedly on the same institutional day without resetting a controlled test environment. Prefer a separate test workbook or a fresh synthetic test identity for repeat runs. Do not delete real attendance data to make a test pass.

## 6. Verified smoke-test coverage

The following scenarios passed in the Apps Script runtime on 19 December 2026:

1. First valid scan records IN.
2. Repeating the same accepted Request_ID returns the original event without a duplicate.
3. Second valid scan records OUT.
4. Third scan is rejected with the daily limit.
5. Unknown card is rejected.

The test called `doPost` directly with a simulated request object. It did not call a deployed web-app URL. Full execution output and debugging history are in [Backend Smoke Test Report](../documentation/backend-smoke-test-report.md).

## 7. Remaining pre-deployment checks

Before publishing the web app, review:
- the correct Google account owns or can access the workbook;
- the project timezone remains `Asia/Kolkata`;
- Script Properties are present and private;
- the workbook is shared only with authorized team members;
- the Students registry contains only approved records;
- no secret, spreadsheet ID or deployment URL is present in public source;
- the source in Apps Script matches the reviewed repository bundle.

Additional backend tests still required:
- invalid shared secret;
- unregistered device;
- inactive card;
- malformed JSON and missing fields;
- unsupported API version;
- concurrent requests;
- timeout after a possible write and same-Request_ID reconciliation;
- timestamp and midnight-boundary behavior.

## 8. Deploy the web app

Deployment is a separate milestone and has not yet been completed.

1. In the Apps Script editor, select **Deploy → New deployment**.
2. Choose **Web app** as the deployment type.
3. Set **Execute as** to the account that owns or has access to the workbook.
4. Review the access setting. Choose **Anyone** only if required for an ESP8266 client that cannot sign in. This makes the endpoint publicly reachable; the application-level shared secret and device allowlist are not a substitute for a hardened authentication system.
5. Deploy and copy the HTTPS web-app URL into private local firmware configuration.
6. Do not commit the URL or deployment identifier to GitHub.
7. Run controlled external POST tests before connecting the physical reader.

Google Apps Script ContentService responses can involve redirects to Google-hosted content URLs. During firmware integration, verify how the selected ESP8266 HTTP client handles redirects. Keep TLS certificate validation enabled; do not disable TLS checks to work around a transport issue.

## 9. Prepared live endpoint test helper\n\nA complete helper is committed at [LiveEndpointTest.gs](LiveEndpointTest.gs), with the accompanying [Live Endpoint Test Plan](../documentation/live-endpoint-test-plan.md). It is designed to be added as a separate Apps Script file after deployment; it does not replace `Code.gs`. It reads the private `WEB_APP_URL` Script Property, reuses the existing private secret and spreadsheet properties, creates a unique synthetic student, and runs six assertions through the deployed HTTPS URL. It leaves two synthetic accepted events as evidence.\n\n## 10. Live endpoint acceptance tests

After deployment, test from an external client using synthetic data and verify both the JSON response and the spreadsheet:

1. Valid registered card returns `RECORDED_IN` and appends one IN row.
2. Repeating the exact Request_ID returns the original event and appends no duplicate.
3. A new Request_ID returns `RECORDED_OUT` and appends one OUT row.
4. A third distinct Request_ID is rejected with `DAILY_LIMIT_REACHED` and appends no row.
5. Unknown and inactive cards are rejected without attendance rows.
6. Wrong shared secret and unregistered device are rejected.
7. Malformed JSON and unsupported API version are rejected.
8. Concurrent requests do not create more than two accepted events for the student/day.
9. A request retried after a simulated uncertain response uses the same Request_ID.
10. The date and timestamp match the configured project timezone.
11. The endpoint does not reveal secrets, spreadsheet IDs or internal exception details.

Record each test's date, request class (never the secret), expected result, observed result and evidence reference.

## 11. Operational and security notes

- The backend derives attendance date and timestamp from the Apps Script server environment.
- The device must parse the JSON `ok` and `code` fields; HTTP status alone is not sufficient.
- A timeout after a possible write must be reconciled with the same Request_ID.
- Keep the workbook private. Do not publish student names, RFID UIDs or attendance records.
- If the shared secret is exposed, rotate it in Script Properties and in the local device configuration.
- Apps Script quotas, account permissions and Google service availability can affect operation.
- A successful Apps Script smoke test does not prove web deployment or physical hardware integration.
