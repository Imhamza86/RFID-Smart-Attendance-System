# Live HTTPS Endpoint Test Plan

> **Status:** Prepared; execution blocked until the Apps Script web app is deployed  
> **Test method:** Apps Script UrlFetchApp POST to the deployed HTTPS /exec URL  
> **Data:** Synthetic student and synthetic RFID UID only

## 1. Purpose

The Apps Script editor smoke test already passed five core assertions by invoking `doPost` directly with a simulated event object. This plan moves the same core scenarios across the actual deployed HTTPS boundary.

The live test is deliberately a separate milestone. A successful editor smoke test is not evidence that deployment, redirects, external HTTPS access or device transport work.

## 2. Deployment prerequisites

- [ ] Confirm the Apps Script project contains the reviewed current standalone backend source.
- [ ] Confirm Script Properties `SPREADSHEET_ID`, `API_SHARED_SECRET` and `ALLOWED_DEVICE_IDS` are configured.
- [ ] Confirm the project timezone is `Asia/Kolkata`.
- [ ] Deploy as a Web app.
- [ ] Execute as the account that owns/has access to the workbook.
- [ ] Select an access setting compatible with a non-Google-sign-in ESP8266 client. If using **Anyone**, understand that the URL is publicly reachable and relies on application-level secret/device validation.
- [ ] Store the resulting HTTPS `/exec` URL privately as Script Property `WEB_APP_URL`. Never commit it to GitHub or include it in screenshots.
- [ ] Keep the shared secret private.

## 3. Test helper

`backend/LiveEndpointTest.gs` contains a ready-to-copy Apps Script helper named `runLiveEndpointSmokeTest()`.

After deployment:
1. In the Apps Script editor, create a new script file named `LiveEndpointTest.gs`.
2. Paste the complete contents of the repository file into it. Do not replace or edit `Code.gs`.
3. Add Script Property `WEB_APP_URL` with the private deployed HTTPS `/exec` URL.
4. Save and select `runLiveEndpointSmokeTest` from the function dropdown.
5. Run it and inspect the execution log and Attendance sheet.

The helper uses the existing `API_SHARED_SECRET`, `SPREADSHEET_ID` and the agreed device ID `NODE01`. It creates a unique synthetic student record for each run, sends requests through `UrlFetchApp.fetch` with redirects enabled, and does not print the secret or endpoint URL.

The test leaves one synthetic Students registry row and two accepted synthetic Attendance events as evidence. Repeated runs create new synthetic test identities; remove test records only after preserving evidence and only when the project owner decides cleanup is appropriate.

## 4. Assertions

| ID | Scenario | Expected result |
|---|---|---|
| LIVE-01 | First request for generated synthetic student | `ok=true`, `RECORDED_IN`, event ID and timestamp present |
| LIVE-02 | Retry the exact same Request_ID | Original event ID returned; no extra Attendance row |
| LIVE-03 | New Request_ID for same student | `ok=true`, `RECORDED_OUT` |
| LIVE-04 | Third distinct request | `ok=false`, `DAILY_LIMIT_REACHED` |
| LIVE-05 | Unregistered UID | `ok=false`, `UNKNOWN_CARD` |
| LIVE-06 | Row-count integrity | Exactly two accepted event rows appended |

All six assertions must pass before marking the live endpoint smoke test complete.

## 5. If the test fails

- **Authorization error:** Check Script Properties and confirm deployment executes as the account with workbook access. Do not print or share the secret.
- **HTML or invalid JSON response:** Confirm the exact deployed `/exec` URL and access setting. Do not use the Apps Script editor URL or a `/dev` test URL.
- **Permission error:** Review Apps Script authorization and account policy. Do not broaden spreadsheet sharing as a workaround.
- **Old code behavior:** Check that the deployed version contains the reviewed backend source; create a new deployment version after code changes.
- **Redirect/transport issue:** The helper follows redirects. Record the observed failure and investigate before attempting ESP8266 integration. Keep TLS validation enabled.
- **Unexpected row count:** Stop; inspect the Attendance sheet before rerunning. Do not delete rows blindly.

## 6. Scope limitations

This helper verifies the deployed Apps Script endpoint from Google's Apps Script execution environment. It does not prove that an ESP8266 can perform the same HTTPS request, handle Google's redirect behavior, validate TLS certificates with its chosen client configuration, or recover from a real device timeout. Those require a separate device-side integration test after hardware is available.

## 7. Evidence to record

Record:
- deployment date and deployed version (not the private URL or deployment ID);
- selected execution/access settings;
- test execution timestamp;
- pass/fail result for each assertion;
- synthetic test data identifiers if useful;
- whether exactly two event rows were appended;
- any errors and the corrective action.

Never include API secrets, real student details, raw real card UIDs or private spreadsheet URLs.
