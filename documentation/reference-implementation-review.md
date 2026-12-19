# Reference ZIP Cross-Verification

> **Review date:** 2026-12-19  
> **Reference archive:** `RFID Card Google Sheets.zip`  
> **Repository:** `Imhamza86/RFID-Smart-Attendance-System`  
> **Review status:** Source comparison completed; live deployment and hardware tests pending.

## 1. Files inspected

The archive contains:

- `Apps Script.txt`
- `RFID_Card_Name_Tag/RFID_Card_Name_Tag.ino`
- `RFID_Attendance_GoogleSheets/RFID_Attendance_GoogleSheets.ino`

No exported Google Sheets workbook, actual student roster, card UID list, wiring diagram, or library manifest is included in this ZIP.

## 2. Reference implementation behavior

### Apps Script

The reference attendance path is a `doGet(e)` handler. It reads a `name` query parameter, generates a date/time using the `Asia/Kolkata` timezone, and appends date, time and name to `Sheet1`. Its `doPost(e)` helper writes a supplied value into cell A2; it is not the attendance path used by the included ESP8266 sketch.

### RFID card writer

`RFID_Card_Name_Tag.ino` writes the literal name `Alex` (or a user-edited name) into MIFARE block 2 using the default Key A. It then reads that block back. This is a card-personalization demonstration, not the UID-registry approach used by this project.

### Attendance firmware

`RFID_Attendance_GoogleSheets.ino` targets an ESP8266, MFRC522 reader, I2C LCD and buzzer. It authenticates and reads block 2 from the card, displays the stored name, then sends that name as a GET query to the Apps Script URL. The example calls `setInsecure()`, which disables TLS certificate verification. Its Wi-Fi connection loop can wait indefinitely, and it treats a positive HTTP response code as a recorded attendance result without validating a structured application response.

## 3. Comparison with the maintained project backend

The repository backend uses:

- HTTPS POST with a JSON request;
- a normalized RFID UID rather than a name stored on the card;
- a private `Students` registry with active-card validation;
- server-generated student identity snapshots, attendance date, timestamp and event ID;
- first accepted scan = IN, second = OUT, subsequent scans rejected;
- a server-side script lock around idempotency lookup, daily-state evaluation and append;
- same-request-ID reconciliation after an uncertain accepted request;
- structured JSON response codes and fail-closed device feedback requirements.

The repository's modular Apps Script files and `backend/Standalone.gs` contain the same overall request-processing design. The standalone bundle is intended to be copied as one Apps Script file; the modular files are the maintainable source layout in GitHub.

## 4. Compatibility decision

**Do not replace the maintained backend with the ZIP's Apps Script.** The reference script cannot support the agreed two-event IN/OUT workflow, UID-to-student registry, device authorization, duplicate protection or structured response contract. Replacing it would be a functional regression and would require changing the project requirements and firmware protocol.

The ZIP is retained as a conceptual/hardware reference only. The project intentionally adapts its approach rather than copying its implementation verbatim.

The following tutorial-specific features are not part of the current agreed design:

- writing student names into RFID card memory;
- reading cardholder names from MIFARE block 2;
- the LCD display;
- the tutorial's GET/name query protocol;
- TLS certificate bypass.

## 5. Findings requiring attention before real deployment

1. The tutorial firmware's `setInsecure()` must not be copied into the project.
2. The tutorial's card-writer sketch uses a default MIFARE key and writes a name to a data block. It is not needed for UID registration; cards should be registered by reading their UID.
3. The tutorial attendance sketch's LCD and buzzer pin choices must not be treated as the final wiring plan. The actual board, reader and feedback components must be inspected first.
4. The maintained backend source has been inspected in GitHub, but it has not been deployed to the user's Google account or exercised against a live spreadsheet in this review.
5. The backend's acceptance tests remain unexecuted. In particular, test duplicate accepted requests, retries after uncertain responses, simultaneous scans, unknown/inactive cards, and the institutional timezone before calling the backend verified.
6. The ZIP contains no actual Google Sheets workbook or student/card records, so sheet contents, card compatibility and UID values cannot be verified from this archive.

## 6. Next implementation sequence

1. Confirm the actual ESP8266 board, RC522 module, cards/tags, LEDs and buzzer when available.
2. Create the private Google Sheets workbook using the maintained `Students` and `Attendance` headers.
3. Configure Apps Script Script Properties and timezone; deploy the maintained JSON POST backend.
4. Test the backend independently with synthetic student data and a test UID before connecting hardware.
5. Implement firmware against the maintained API contract, then compile and test it on the actual board.
6. Perform end-to-end tests and record only observed results.

No deployment, compilation, live API test, or physical hardware test is claimed by this review.
