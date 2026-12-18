# Engineering Decision Log

This register records decisions that shape the project. It distinguishes agreed policy from implementation choices that are still open.

## Status vocabulary

- **Agreed** — accepted as the current project baseline.
- **Proposed** — recommended but not yet approved.
- **Pending verification** — cannot be finalized until hardware or implementation evidence is available.
- **Superseded** — replaced by a later recorded decision.

## Decision register

| ID | Decision | Status | Rationale / consequence |
|---|---|---|---|
| DEC-001 | Build an RFID-based smart attendance academic prototype. | Agreed | Establishes the project's core purpose. |
| DEC-002 | Use an ESP8266 NodeMCU-class controller. | Proposed / verify board | Confirm the exact board received before wiring and build configuration are frozen. |
| DEC-003 | Use an RC522/MFRC522-compatible 13.56 MHz RFID reader. | Proposed / verify module | Confirm the actual module and card compatibility. |
| DEC-004 | Use green LED, red LED and buzzer for feedback; no LCD in current scope. | Agreed | Keeps the user interface simple and aligned with the project plan. |
| DEC-005 | Use Wi-Fi to send attendance events to a Google Apps Script endpoint. | Agreed direction | Provides a lightweight web integration path. |
| DEC-006 | Store attendance events in Google Sheets. | Agreed direction | Provides simple, inspectable storage for an academic demonstration. |
| DEC-007 | First accepted daily scan is IN; second is OUT; third and later scans are rejected. | Agreed | Defines deterministic attendance behavior for a single-reader prototype. |
| DEC-008 | Unknown or inactive cards are rejected. | Agreed | Prevents unregistered identifiers from creating attendance events. |
| DEC-009 | Use the institutional/server timezone for daily reset and authoritative timestamps. | Agreed | Avoids dependence on an incorrectly configured device clock. Exact timezone configuration must be recorded during backend setup. |
| DEC-010 | Do not indicate successful online recording when the request fails or its result is uncertain. | Agreed | Avoids false attendance confirmation. |
| DEC-011 | If OUT is not scanned, leave it unrecorded rather than inventing a timestamp. | Agreed | Preserves data integrity. |
| DEC-012 | Use one reader; IN/OUT is inferred from scan order, not physical direction. | Agreed | Explicitly documents the limitation. |
| DEC-013 | Keep hardware architecture and pin assignments pending until all equipment is received and inspected. | Agreed | Prevents inaccurate diagrams and unsafe assumptions. |
| DEC-014 | Store IN and OUT events as separate attendance rows in an append-only event log. | Agreed | Preserves a clear event history, supports auditing and reporting, and represents a missing OUT scan without fabricating a timestamp. |
| DEC-015 | Use server-side locking and request idempotency for attendance writes. | Agreed design constraint | Prevents simultaneous requests and retries from creating conflicting or duplicate events. |
| DEC-016 | Treat biometric verification, offline queueing, multi-reader direction sensing, dashboards, mobile apps and advanced analytics as future scope. | Agreed as future scope | Avoids presenting unbuilt enhancements as current features. |

| DEC-017 | Use a Students registry sheet plus an append-only Attendance event sheet; store one row per accepted IN/OUT event. | Agreed | Separates identity data from attendance history and supports reliable reporting. See documentation/data-design.md. |

## Open decisions

| Topic | Current position | When to resolve |
|---|---|---|
| Exact controller board and USB-serial chip | Not verified | After equipment arrives |
| Exact RFID module and card/tag compatibility | Not verified | After equipment arrives |
| Actual wiring, GPIO assignments and power requirements | Deliberately not finalized | After physical inspection and bench verification |
| LED/buzzer module electrical characteristics | Not verified | After equipment arrives |
| Final spreadsheet column names | Defined in documentation/data-design.md; implementation still pending | Backend implementation |
| Request authentication | Prototype shared secret in JSON request body; implementation and secret provisioning pending | Backend implementation |
| Exact request-ID generation and lock implementation | Contract defined; code not implemented | Firmware/backend implementation |
| Cooldown duration and buzzer patterns | Open | Firmware implementation and testing |
| Website hosting platform | Open | Website phase |
| Repository license | Not selected | Confirm ownership and intended reuse with the team |

## Change record

Add a new row for every material decision. Do not silently rewrite a decision that has already informed implementation. If a decision changes, mark the previous row as superseded and record the replacement with its reason and date.
