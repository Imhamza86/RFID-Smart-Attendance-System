# Data Design

> **Status:** Logical schema agreed; implementation pending  
> **Storage:** Google Sheets via Google Apps Script  
> **Important:** This is the planned schema, not evidence that the spreadsheet or backend has already been implemented or tested.

## 1. Design choice

Use two sheets:

1. **Students** — one current registry row per registered card/student.
2. **Attendance** — append-only event history, with one row for each accepted scan.

Do not store IN and OUT in a single wide row. Separate event rows preserve the actual sequence of accepted events, make missing OUT scans explicit, simplify filtering and reporting, and avoid overwriting earlier attendance information.

## 2. Students sheet

One row per registered student/card.

| Column | Type / example | Purpose |
|---|---|---|
| RFID_UID | Text | Card identifier used to look up the student; format as text to preserve leading zeros |
| Student_ID | Text | Stable institutional student identifier |
| Student_Name | Text | Display name |
| Class_Division | Text | Class, year or division |
| Active | Boolean | Whether the card is currently authorized |

### Registry rules

- RFID_UID must be unique among active registrations.
- Student_ID must be unique.
- Unknown or inactive cards must not create attendance events.
- Treat UIDs and student identifiers as text, not numbers.
- Keep this sheet restricted; it contains the mapping between card identifiers and student identities.

## 3. Attendance sheet

One row per accepted event. The backend appends rows; normal device requests must never edit or overwrite an existing event.

| Column | Type / example | Purpose |
|---|---|---|
| Event_ID | Server-generated unique text | Permanent identifier for the accepted event |
| Request_ID | Device-generated unique text | Makes retries idempotent so a timeout retry cannot create another event |
| Student_ID | Text | Links the event to the student |
| Student_Name | Text | Name snapshot at event time for readable historical reports |
| Class_Division | Text | Class snapshot at event time |
| Attendance_Date | Date | Institutional date determined by the backend |
| Event_Timestamp | Date/time | Authoritative server-side timestamp |
| Event_Type | Enum: IN / OUT | Accepted scan type |
| Device_ID | Text | Identifies the reader device |

The raw RFID UID should not be repeated in every attendance row. The backend uses it to find the student in the Students registry, then stores the student reference in the event. This reduces unnecessary exposure of card identifiers.

## 4. Event rules

- First accepted scan for a student on an institutional day creates an IN row.
- Second accepted scan creates an OUT row.
- Third and later scans are rejected and do not create attendance rows.
- An OUT without a prior IN must never be created.
- If no OUT scan occurs, there is simply no OUT row. Reports may display OUT NOT RECORDED.
- The backend determines the date and timestamp using the configured institutional timezone; the device must not be trusted to supply authoritative attendance time.
- The backend generates Event_ID; the device supplies a unique Request_ID.
- If the same Request_ID is received again, the backend returns the original outcome and must not append a second row.

## 5. Why this structure fits the prototype

- **Data integrity:** accepted events are appended, not overwritten.
- **Auditability:** IN and OUT are independently timestamped.
- **Simple reporting:** filter by student, date, event type or device.
- **Missing scans:** a missing OUT remains visibly missing rather than being represented by a blank field in a combined row.
- **Future flexibility:** daily summaries, monthly reports and dashboards can be generated from the event log without changing the core event model.
- **Privacy:** the raw card UID is kept in the restricted registry rather than copied into every attendance event.

## 6. Backend safeguards required

The Apps Script backend must:

1. Validate the request and look up the card in the Students sheet.
2. Reject unknown or inactive cards.
3. Acquire a server-side lock around the sequence check and append operation.
4. Check whether the Request_ID has already been processed.
5. Count the student's accepted events for the current institutional date.
6. Create IN, create OUT, or reject according to the agreed two-event rule.
7. Generate the event ID and authoritative timestamp on the server.
8. Return a structured result so the device can distinguish success, rejection and an uncertain/failed request.

Request fields, response codes, retry behavior and the prototype shared-secret approach are defined in [Backend API Contract](backend-api-contract.md). The shared secret is only basic prototype protection because it is extractable from device firmware.

## 7. Reporting interpretation

A daily summary can pair the first IN event and second OUT event for each student/date. If only IN exists, show OUT NOT RECORDED. Do not create a synthetic OUT event or estimate a departure time.

## 8. Implementation and privacy notes

- Use synthetic/test student records during development and demonstrations.
- Do not publish real student names, card UIDs, attendance records, Wi-Fi credentials or backend secrets in the public repository or website.
- Restrict edit access to the spreadsheet and Apps Script deployment.
- This prototype's RFID UID lookup is not high-security authentication; do not describe it as clone-proof or tamper-proof.
- Test the lock, request retry and daily boundary behavior before claiming the backend is reliable.
