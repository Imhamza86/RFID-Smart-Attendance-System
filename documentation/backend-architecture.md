# Backend Architecture

> **Status:** Implemented in the Google Apps Script project; five core smoke-test scenarios passed  
> **Deployment status:** Web app not yet deployed  
> **Platform:** Google Apps Script + Google Sheets  
> **API:** Version 1.0 HTTPS POST JSON

## 1. Purpose

This document describes the implemented server-side structure for the attendance prototype. It translates the [Backend API Contract](backend-api-contract.md) and [Data Design](data-design.md) into a maintainable Apps Script design.

The backend is authoritative for request validation, device authorization, card registration, attendance sequence, event identifiers, timestamps, idempotency and persistence.

## 2. Logical architecture

```text
ESP8266 device
    |
    | HTTPS POST / JSON
    v
Google Apps Script Web App
    |
    +--> Request parsing and validation
    +--> Device and shared-secret authorization
    +--> Server-side lock
    +--> Request-ID idempotency check
    +--> Students registry lookup
    +--> Daily attendance state evaluation
    +--> Attendance event append
    |
    v
Google Sheets workbook
    |-- Students
    |-- Attendance
```

The website is separate from this data path. It documents and presents the project; it does not act as the attendance backend.

## 3. Source organization

The maintained source is split into modular files under `backend/`. `backend/Standalone.gs` is the synchronized single-file deployment bundle for teams that prefer copying one file into the Apps Script editor. The current Apps Script project uses this standalone bundle in its `Code.gs` file, with a separate `BackendTest.gs` test helper.

Do not paste both the modular files and the standalone bundle into the same Apps Script project, because that duplicates function definitions. Private Script Properties and spreadsheet identifiers must not be stored in public source files.

## 4. Module responsibilities

| Module | Responsibility |
|---|---|
| Code.gs | Public doPost(e) entry point and top-level error boundary |
| Config.gs | Read required deployment settings from Script Properties |
| RequestValidator.gs | Parse JSON and validate field types, lengths, version and UID format |
| DeviceAuth.gs | Validate shared secret and allowlisted device ID |
| StudentRepository.gs | Find a card in Students and return its active student record |
| AttendanceRepository.gs | Find accepted Request_ID, read today's events and append a new event |
| AttendanceService.gs | Apply the IN/OUT/daily-limit business rules under a lock |
| Standalone.gs | Synchronized single-file bundle of the modular backend source |

## 5. Configuration

The Apps Script project uses private Script Properties for:
- spreadsheet ID;
- prototype shared secret;
- allowed device identifier(s).

The configured device allowlist currently contains `NODE01`. The project timezone was checked in Apps Script settings as India Standard Time (Kolkata), corresponding to `Asia/Kolkata`.

Never expose Script Properties, spreadsheet identifiers, secrets, stack traces or private student records in responses, public logs or repository commits.

## 6. Request processing pipeline

1. Confirm that a request body is present.
2. Parse JSON safely; reject malformed input.
3. Validate required fields, types, lengths and API version.
4. Normalize and validate the RFID UID string.
5. Validate the shared secret and device allowlist.
6. Acquire a script-wide lock with a bounded wait.
7. Check whether Request_ID already exists in accepted Attendance rows.
8. If it exists, return the original accepted event details.
9. Look up the UID in the Students sheet.
10. Reject unknown or inactive cards.
11. Determine current server date/time using the configured project timezone.
12. Read the student's accepted events for that institutional date.
13. Apply the attendance state rule.
14. Generate Event_ID and append the event row.
15. Flush the spreadsheet write.
16. Release the lock in a finally block.
17. Return a structured JSON response.

The lock must cover the idempotency check, attendance-state read and event append. Acquiring a lock only around the final append is insufficient.

## 7. Attendance service rules

| Existing accepted events for current day | Action |
|---:|---|
| 0 | Create IN |
| 1 and event is IN | Create OUT |
| 1 but event is not IN | Reject as invalid attendance state |
| 2 | Reject with DAILY_LIMIT_REACHED |
| More than 2 | Reject and flag inconsistent data |

The backend must not trust event type, date, student identity or timestamp supplied by the device.

## 8. Idempotency design

Request_ID is stored on each accepted Attendance row. While holding the script lock:
1. Search accepted Attendance records for the incoming Request_ID.
2. If found, reconstruct the original response from that row.
3. Return the original Event_ID, Event_Type and Event_Timestamp.
4. Do not append another row.

This supports safe retry after a client timeout, provided the client retains the same Request_ID. Rejected requests are not written to the Attendance event log and are not automatically retried by the device.

For the current single-device prototype and small demonstration dataset, a straightforward sheet lookup is acceptable. If the dataset grows, the lookup strategy may need indexing or a separate idempotency store, but that is not required for the current baseline.

## 9. Concurrency and write integrity

Use Apps Script LockService.getScriptLock() to serialize the critical attendance operation across executions of the script project. Use a bounded lock acquisition strategy and always release an acquired lock in a finally block.

After appending an accepted row, call SpreadsheetApp.flush() before releasing the lock so pending spreadsheet operations are committed before another request evaluates the state. Handle lock acquisition failure as a server error/uncertain result; do not proceed without the lock.

## 10. Data access

The repository layer should:
- locate sheets by configured names rather than relying on arbitrary active-sheet state;
- verify expected headers before processing;
- read only the ranges needed for the operation;
- treat UIDs and student identifiers as strings;
- validate the Active field explicitly as a Boolean or documented accepted representation;
- append one complete event row;
- avoid overwriting existing attendance rows;
- return controlled errors if a required sheet or column is missing.

Expected sheet headers are defined in [Data Design](data-design.md). The Students and Attendance sheets have been created in the configured workbook and their headers were visually checked.

## 11. Response handling

Return JSON objects matching [Backend API Contract](backend-api-contract.md). At minimum, each response should contain:
- ok — Boolean;
- code — stable machine-readable result;
- message — concise human-readable description;
- requestId — when safely available;
- eventId, eventType and serverTimestamp — for accepted events.

A repeated accepted request returns the original success response. Do not expose internal exception details, credentials or spreadsheet configuration.

Apps Script ContentService may not provide granular application-level HTTP status behavior. The device must inspect JSON fields, not rely only on the HTTP status.

## 12. Security and privacy

- Use HTTPS and validate TLS certificates on the device.
- Store the shared secret in Script Properties, not in public source.
- Allow only configured device IDs.
- Keep spreadsheet sharing restricted.
- Do not publish student registry or attendance data.
- Do not log API keys or raw private records.
- Treat the device-embedded secret as extractable; it is prototype-level protection only.
- UID lookup does not provide clone-resistant identity verification.

## 13. Operational limits and failure behavior

The backend depends on Apps Script execution limits, Google account permissions, spreadsheet availability and network connectivity. The implementation should fail closed: if it cannot safely validate or persist an event, it must not return a success response.

A timeout after an append may leave the client uncertain. The client must retry with the same Request_ID so the backend can return the original event if it was committed.

## 14. Verification record

A controlled Apps Script smoke test was executed on 19 December 2026. **Five of five assertions passed**:
- first valid scan records IN;
- same accepted Request_ID returns the original event without a duplicate;
- second scan records OUT;
- third scan is rejected with the daily limit;
- unknown UID is rejected.

The test invoked `doPost` directly with a simulated request object. It did not use a deployed web-app URL or physical hardware. See [Backend Smoke Test Report](backend-smoke-test-report.md) for the exact execution output, setup/debugging history and limitations.

## 15. Remaining verification

Before backend deployment is considered fully verified, test:
- malformed JSON and missing/invalid fields;
- unsupported API version;
- invalid secret and unregistered device;
- inactive cards;
- concurrent requests preserve the two-event limit;
- missing sheets/headers and spreadsheet service errors;
- timezone and midnight rollover;
- append persistence and response consistency;
- no secret or internal details in returned errors;
- live HTTPS endpoint behavior, including redirects and TLS validation.

These remain required tests. Passing the initial smoke test is a verified milestone, not a substitute for deployment and integration testing.
