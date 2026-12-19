# Backend Smoke Test Report

> **Execution date:** 19 December 2026  
> **Execution time:** 12:54:32–12:54:39 (Apps Script execution log; local project timezone configured as Asia/Kolkata)  
> **Environment:** Google Apps Script editor, project `RFID Smart Attendance Backend`  
> **Test function:** `runBackendSmokeTest()` in a separate `BackendTest.gs` file  
> **Result:** 5/5 checks passed  
> **Evidence type:** Runtime execution log reported by the project owner

## 1. Purpose

Record the first successful runtime smoke test of the Apps Script backend. The test exercised the backend's direct `doPost` handler using synthetic JSON requests and checked the core attendance state transitions, accepted-request idempotency and rejection behavior.

This report is intentionally limited to what the executed test demonstrated. It is not a claim that the web application has been deployed, that a live HTTPS endpoint has been tested, or that physical RFID hardware has been integrated.

## 2. Environment prepared

The following setup actions were completed before the successful run:

1. A Google Apps Script project named **RFID Smart Attendance Backend** was created.
2. The maintained single-file backend bundle, `backend/Standalone.gs`, was pasted into the Apps Script editor's `Code.gs` file.
3. The project was authorized to use the required Google Apps Script services.
4. The backend workspace-creation function was run successfully.
5. A Google Sheets workbook was created with two tabs:
   - `Students`
   - `Attendance`
6. The sheet headers were visually checked against the agreed schema.
7. Script Properties were configured for the spreadsheet ID, prototype shared secret and allowed device ID (`NODE01`). Secret values and spreadsheet identifiers are deliberately not reproduced here.
8. The `initializeAttendanceSheets` function completed without an execution error.
9. A separate `BackendTest.gs` file was used for the test function so that the maintained backend `Code.gs` source did not need to be edited for testing.

The synthetic test student used UID `A1B2C3D4` and student identifier `TEST001`. These are test values, not real student credentials.

## 3. Test cases and observed results

| ID | Scenario | Expected behavior | Observed result |
|---|---|---|---|
| SMK-01 | First valid scan for the synthetic student | Accept and record an IN event | **PASS** — “First scan records IN: PASS” |
| SMK-02 | Repeat the same accepted Request ID | Return the original accepted event without appending a duplicate | **PASS** — “Same request ID does not create a duplicate: PASS” |
| SMK-03 | Second scan with a new Request ID | Accept and record an OUT event | **PASS** — “Second scan records OUT: PASS” |
| SMK-04 | Third distinct scan for the same student/day | Reject with the daily attendance limit | **PASS** — “Third scan is rejected: PASS” |
| SMK-05 | Scan an unregistered UID (`DEADBEEF`) | Reject as an unknown card | **PASS** — “Unknown card is rejected: PASS” |

### Execution log captured from the Apps Script editor

```text
12:54:32  Notice  Execution started
12:54:39  Info    First scan records IN: PASS | Same request ID does not create a duplicate: PASS | Second scan records OUT: PASS | Third scan is rejected: PASS | Unknown card is rejected: PASS
12:54:39  Info    SMOKE TEST COMPLETED.
12:54:39  Info    Check the Attendance sheet for the two synthetic test events.
12:54:39  Notice  Execution completed
```

**Outcome:** all five assertions passed, and the Apps Script execution completed without an execution error. The test generated two accepted synthetic attendance events: one IN and one OUT. The duplicate retry returned the original event rather than creating another accepted row. The third scan and unknown UID were rejected.

## 4. Engineering issues encountered and resolutions

This section records the actual setup/debugging sequence. Where the exact root cause was not established, it is described as an observed symptom rather than a proven diagnosis.

### Issue 1 — Running the web-handler function as the setup function

- **Symptom:** The initial attempt selected `doPost` in the function dropdown.
- **Cause/context:** `doPost(e)` is the request entry point for incoming web-app POST requests; it is not the workspace-creation function to run manually during initial setup.
- **Resolution:** The correct setup function, `createAttendanceWorkspace()`, was selected and run.
- **Outcome:** The execution completed and the spreadsheet workspace was created.

### Issue 2 — Locating and verifying the generated spreadsheet

- **Symptom:** The generated workbook was not immediately easy to locate/open from the Drive interface.
- **Resolution:** The workbook was opened and its two tabs and headers were inspected directly.
- **Outcome:** The `Students` and `Attendance` sheets were confirmed with the expected column names.

### Issue 3 — Backend configuration was incomplete before initialization

- **Symptom/context:** The backend needs private configuration values before normal request processing and initialization checks can operate.
- **Resolution:** Script Properties were populated with `API_SHARED_SECRET` and `ALLOWED_DEVICE_IDS=NODE01`, alongside the spreadsheet ID created by the setup function. The initialization function was then run.
- **Outcome:** `initializeAttendanceSheets` completed without an execution error.
- **Security note:** Secret values are not included in this report or the public repository.

### Issue 4 — Syntax error while adding the test function

- **Symptom:** The first attempt to save/run the separate test file produced a syntax error reported at line 70. The mobile editor also showed an earlier save/function-selection problem.
- **Investigation:** The test function was isolated in `BackendTest.gs`, leaving the backend's `Code.gs` untouched. The original pasted function appeared syntactically valid in the chat, so the precise editor-side cause of the line-70 error was not conclusively identified.
- **Resolution:** The test file was replaced as a complete block rather than edited line by line. The final version used a simplified single-line log summary.
- **Outcome:** The function saved, appeared in the function dropdown, ran, and all five assertions passed.

### Issue 5 — Avoiding unnecessary changes to backend source during testing

- **Risk:** Repeated manual edits to the main backend file could introduce accidental changes while trying to debug a test helper.
- **Resolution:** The test helper was kept in a separate Apps Script file, `BackendTest.gs`.
- **Outcome:** The backend source remained separate from the smoke-test code, and the test could be run independently.

## 5. What this test proves

The successful run provides evidence that, in the configured Apps Script project and test spreadsheet:

- the backend request handler can process the synthetic request object;
- the first accepted scan produces an IN result;
- a repeated accepted Request ID is idempotent for the tested case;
- the second distinct accepted request produces OUT;
- a third scan is rejected by the daily limit;
- an unknown UID is rejected;
- the test function completed without a runtime execution error.

## 6. What this test does not prove

The following remain unverified and must not be represented as completed:

- deployment of the Apps Script project as a web application;
- access to the deployed HTTPS URL from an external client;
- redirect and TLS certificate-validation behavior of the selected ESP8266 HTTP client;
- invalid shared-secret and unregistered-device test cases;
- malformed JSON and unsupported API version tests;
- inactive-card rejection in a separate executed test;
- concurrent request behavior under simultaneous execution;
- timezone boundary and midnight rollover tests;
- live RFID reader/card behavior;
- firmware compilation, LED/buzzer behavior and physical wiring;
- end-to-end device-to-Google-Sheets attendance recording.

## 7. Evidence handling and reproducibility

- Keep the original Apps Script execution log available in the project account as primary execution evidence.
- Keep the two synthetic attendance rows in the controlled test workbook until the team decides they are no longer needed.
- Do not publish the spreadsheet URL, spreadsheet ID, API secret, deployment URL or real student data.
- If the smoke test is repeated, use a fresh synthetic student/test workbook or a clean test-day state. The daily limit is intentionally enforced, so repeating the same sequence against the same student on the same institutional day is not a clean repeat test.
- Record future test runs with their date, environment, exact cases, outcome and any deviations.

## 8. Sign-off status

| Area | Status |
|---|---|
| Apps Script project created | Complete |
| Script Properties configured | Complete |
| Students and Attendance sheets created and headers checked | Complete |
| Five smoke-test assertions | **5/5 passed** |
| Backend web-app deployment | Pending |
| External HTTPS endpoint tests | Pending |
| ESP8266 integration | Pending |
| Physical hardware verification | Pending |

**Conclusion:** The core backend smoke-test scenarios passed in the Apps Script runtime. The next backend milestone is controlled web-app deployment followed by live HTTPS endpoint tests. Hardware integration remains a separate milestone.
