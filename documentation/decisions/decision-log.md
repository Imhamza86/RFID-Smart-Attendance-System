# Engineering Decision Log

This register records material decisions and unresolved choices that affect the project. It is the change-control history for the engineering baseline.

## Status vocabulary
- **Agreed** — accepted as the current project baseline.
- **Proposed** — recommended but not yet approved.
- **Pending verification** — requires physical or implementation evidence.
- **Superseded** — replaced by a later decision; retained for traceability.

## Decision register
| ID | Decision | Status | Rationale / consequence |
|---|---|---|---|
| DEC-001 | Build an RFID-based smart attendance academic prototype. | Agreed | Establishes the project's core purpose. |
| DEC-002 | Use an ESP8266 NodeMCU-class controller. | Proposed; verify board | Confirm the exact received board before wiring and build configuration are frozen. |
| DEC-003 | Use an RC522/MFRC522-compatible 13.56 MHz RFID reader. | Proposed; verify module | Confirm the actual module and card compatibility. |
| DEC-004 | Use green LED, red LED and buzzer; no LCD in the current scope. | Agreed | Keeps feedback simple and aligned with the selected reference build. |
| DEC-005 | Use Wi-Fi to send scan requests to a Google Apps Script web application. | Agreed | Preserves the reference project's core connectivity approach. |
| DEC-006 | Store registration and attendance data in Google Sheets. | Agreed | Provides inspectable storage suitable for the academic prototype. |
| DEC-007 | First accepted daily scan is IN; second is OUT; later scans are rejected. | Agreed | Defines deterministic single-reader attendance behavior. |
| DEC-008 | Unknown and inactive cards are rejected. | Agreed | Prevents unregistered identifiers from creating attendance events. |
| DEC-009 | Use backend institutional timezone for attendance date, timestamp and daily reset. | Agreed | Avoids reliance on an incorrectly configured device clock. |
| DEC-010 | Never indicate successful recording when the result is failed or uncertain. | Agreed | Prevents false attendance confirmation. |
| DEC-011 | If OUT is not scanned, leave it unrecorded. | Agreed | Preserves data integrity; no timestamp is fabricated. |
| DEC-012 | Use one reader; infer IN/OUT from scan order rather than physical direction. | Agreed | Makes the prototype's directional limitation explicit. |
| DEC-013 | Defer pin assignments and final circuit until physical equipment is inspected. | Agreed | Prevents unsafe or inaccurate hardware assumptions. |
| DEC-014 | Store IN and OUT as separate rows in an append-only event log. | Agreed | Preserves event history and makes missing OUT visible. |
| DEC-015 | Use server-side locking and request idempotency for attendance writes. | Agreed design constraint | Protects the read-check-write sequence and prevents duplicate accepted writes. |
| DEC-016 | Treat biometric verification, offline queueing, multiple readers, dashboards, mobile apps and analytics as future scope. | Agreed | Keeps current claims aligned with the actual prototype scope. |
| DEC-017 | Use a Students registry sheet and an Attendance event sheet. | Agreed | Separates registration data from accepted attendance history; see [Data Design](../data-design.md). |
| DEC-018 | Use a versioned HTTPS POST JSON contract between device and backend. | Agreed | Defines a stable interface and structured success/rejection outcomes; see [Backend API Contract](../backend-api-contract.md). |
| DEC-019 | Organize firmware into small responsibility-based Arduino-compatible modules. | Agreed design direction | Improves readability and maintainability without requiring a different development platform. |
| DEC-020 | Keep backend attendance decisions and timestamps authoritative; device submits card/device/request identifiers only. | Agreed | Prevents device-side state or clock drift from corrupting attendance records. |
| DEC-021 | Keep hardware pin mapping, exact libraries and electrical details pending component verification. | Agreed | Final implementation must match the actual board and modules. |
| DEC-022 | Separate Apps Script request handling, validation, repositories, attendance rules and response formatting into clear modules. | Agreed design direction | Keeps backend code reviewable, testable and maintainable; see [Backend Architecture](../backend-architecture.md). 
| DEC-023 | Keep the repository owner as the sole owner and give confirmed team members collaborator access; use review-before-merge for changes to the main project baseline. | Agreed | Contributors can work on branches and submit pull requests while the repository owner retains ownership and final merge control. |

## Open decisions
| Topic | Current position | Resolution point |
|---|---|---|
| Exact controller and USB-serial variant | Not verified | Physical inspection |
| Exact RFID module and compatible card type | Not verified | Physical inspection and reader test |
| Actual wiring, GPIO and power design | Not finalized | Bench verification |
| LED/buzzer electrical characteristics | Not verified | Component inspection |
| Exact Arduino library versions | Not selected | Firmware implementation |
| Request-ID boot-session generation | Design requirement defined; method pending | Firmware implementation and collision testing |
| TLS trust configuration on selected ESP8266 core | Certificate validation must remain enabled; method pending | Firmware build/integration |
| Apps Script timezone and private properties | Timezone checked; properties configured; web-app deployment pending | Web-app deployment and live endpoint verification |
| Spreadsheet and Script Properties provisioning | Workspace created; sheet headers checked; properties configured | Live endpoint and operational verification |
| Website hosting platform | Open | Website phase |
| Repository license | Not selected | Team ownership/reuse discussion |

## Change record
Add a new decision for each material change. Do not silently rewrite a decision that has already informed implementation. If a decision changes, mark the old row **Superseded** and record the replacement, rationale and date.
