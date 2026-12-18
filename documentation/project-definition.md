# RFID-Based Smart Attendance Management System

> **Project type:** Academic engineering prototype  
> **Domain:** Internet of Things (IoT), embedded systems and web integration  
> **Project status:** Engineering definition  
> **Document status:** Initial baseline — subject to team review

## 1. Project overview

The RFID-Based Smart Attendance Management System is an academic prototype intended to demonstrate how contactless RFID identification, an ESP8266-based embedded controller, wireless connectivity and a cloud-connected spreadsheet workflow can be combined to record attendance events.

A registered RFID card is presented to a compatible reader. The controller reads the card identifier, checks whether it is registered, applies the project's attendance rules and communicates an eligible event to a web endpoint. The proposed endpoint uses Google Apps Script and stores attendance events in Google Sheets.

The prototype demonstrates an end-to-end IoT workflow. It is not represented as a production-grade identity-verification or access-control system.

## 2. Problem statement

Manual attendance processes can require time, repeated administrative effort and later data entry. They can also make it inconvenient to maintain a consistent digital record of attendance events.

This project explores a low-cost prototype that captures attendance events using RFID cards and transfers accepted records to a centralized spreadsheet through Wi-Fi connectivity.

## 3. Proposed solution

The proposed system combines these logical elements:

1. **RFID identification:** An RC522/MFRC522-compatible reader reads a supported RFID card or tag.
2. **Embedded control:** An ESP8266-based NodeMCU controller processes the scan and applies registration and scan-state logic.
3. **User feedback:** Green and red LEDs and a buzzer provide scan feedback. No LCD is included in the current scope.
4. **Wireless communication:** The controller uses Wi-Fi to send an eligible event to a web endpoint.
5. **Data handling:** A Google Apps Script endpoint validates and processes the request and records the event in Google Sheets.
6. **Project website:** A separate website is planned to explain the problem, research, design, contributors, implementation, limitations and results. It is documentation and presentation infrastructure, not the attendance database.

Exact hardware models, electrical connections, firmware architecture and deployment details remain subject to physical component verification and implementation.

## 4. Project objectives

- Build an RFID-based attendance prototype using an ESP8266-class controller.
- Read and distinguish registered from unregistered card identifiers.
- Apply a defined first-scan/second-scan attendance policy.
- Provide visible and audible feedback for accepted and rejected scans.
- Transfer valid attendance events over Wi-Fi to a web endpoint.
- Store accepted events in a structured Google Sheets record.
- Handle duplicate scans and communication failures without falsely reporting success.
- Test the complete workflow and document observed results.
- Produce clear engineering documentation and a professional project website.
- Identify security, reliability and deployment limitations honestly.

## 5. Intended users and stakeholders

| Stakeholder | Interest |
|---|---|
| Students / cardholders | Present a registered card and receive scan feedback |
| Faculty / evaluators | Review the design, demonstration and evidence |
| Project team | Build, test, document and maintain the prototype |
| Attendance administrator (demonstration role) | Review resulting attendance records |

These are intended prototype roles. Institutional deployment, official student-record integration and operational use are outside the currently approved scope.

## 6. Scope

### 6.1 Included in the current project

- One RFID reader for the prototype.
- ESP8266-based NodeMCU controller, subject to board verification.
- Compatible 13.56 MHz RFID cards/tags, subject to verification.
- Registered-card validation.
- First valid scan of the day recorded as IN.
- Second valid scan of the day recorded as OUT.
- Further scans that day rejected.
- Green LED, red LED and buzzer feedback.
- Wi-Fi communication with a Google Apps Script endpoint.
- Google Sheets attendance storage.
- Server-side/institutional-timezone date and time handling.
- Duplicate and failed-request handling.
- Project documentation, testing evidence and a project website.

### 6.2 Explicitly excluded from the current baseline

- Biometric verification, face recognition or fingerprint scanning.
- A second reader or independent physical direction detection.
- Guaranteed detection of whether a person is physically entering or leaving.
- Production-grade anti-cloning or cryptographic card authentication.
- Official college ERP/student-information-system integration.
- A native Android or iOS application.
- A production multi-campus or multi-device attendance platform.
- Claims that the system is tamper-proof, fraud-proof or suitable for high-security access control.

### 6.3 Future scope

These are potential enhancements, not current features:

- Biometric or secondary identity verification.
- Stronger card authentication and encrypted device-to-server security.
- Multiple readers with explicit entry/exit direction handling.
- Offline event queueing and later synchronization.
- An administrative dashboard and role-based access.
- Daily, weekly and monthly attendance reports.
- Low-attendance and missed-scan notifications.
- Mobile application and institutional-system integration.
- Multi-device management, monitoring and analytics.

A future feature must be separately designed, implemented and tested before it is described as available.

## 7. Attendance policy baseline

The current policy is based on scan order at a single reader:

| Scan for a registered card on a given day | Expected result |
|---|---|
| First valid scan | Record an IN event |
| Second valid scan | Record an OUT event |
| Third and subsequent scans | Reject the scan |
| Unknown or inactive card | Reject the scan |
| Event not accepted by the server | Do not claim attendance was recorded |
| No second scan | Leave OUT unrecorded; do not invent an exit time |

The daily sequence resets according to the configured institutional/server timezone. The server-side date and time are the intended source of record timestamps.

A single reader cannot independently determine a person's physical direction of travel. IN and OUT are inferred from scan order. The cardholder must present the card again when leaving. If that scan does not occur, the record must show that OUT was not recorded rather than fabricate a timestamp.

## 8. High-level logical operation

1. A card is presented to the reader.
2. The controller reads the card identifier.
3. The system checks registration and active status.
4. The attendance state is evaluated for the current institutional day.
5. An eligible first or second scan is submitted to the web endpoint.
6. The endpoint validates the request and records the event.
7. The device provides feedback consistent with the actual outcome.
8. A rejected, duplicate or failed request is not presented as a successfully recorded event.

This is a logical workflow only. The final firmware sequence, communication protocol, retry behavior and exact feedback timing will be documented after implementation.

## 9. Constraints and assumptions

- The prototype depends on compatible RFID cards/tags and reader hardware.
- Wi-Fi and the web endpoint are required for online recording.
- Google Apps Script deployment and spreadsheet permissions must be configured correctly.
- The project uses one reader; direction is inferred from scan order.
- RFID UID-based identification is not strong proof of identity and may be susceptible to cloning or replay depending on card technology.
- Device credentials and student information must not be committed to a public repository.
- Hardware pin assignments and power requirements must be based on the actual received board and modules, not assumed from product names.

## 10. Success criteria

The project will be considered demonstrably successful only when evidence shows that:

- A supported registered card can be read reliably.
- An unregistered card is rejected.
- The first and second valid daily scans are handled as IN and OUT respectively.
- A third scan is rejected.
- Duplicate requests do not create unintended extra events.
- A successful server response corresponds to a persisted record.
- A failed network/server request is not shown as a successful recording.
- Date and time are recorded using the configured institutional timezone.
- The team can explain the single-reader and security limitations.
- Tested behavior, known issues and unimplemented features are documented accurately.

Specific test cases and pass/fail evidence will be maintained separately.

## 11. Project status

This document establishes the initial project definition. It does not certify that hardware has been assembled or that any feature has been implemented or tested.

| Area | Current status |
|---|---|
| Project concept and objectives | Defined |
| Attendance policy | Agreed baseline |
| Requirements | Initial baseline |
| Equipment inventory | Awaiting team verification |
| Hardware architecture and circuit | Pending physical inspection |
| Firmware | Not verified as implemented |
| Backend integration | Not verified as implemented |
| Website | Planned |
| System testing | Pending implementation |

## 12. Change control

Changes to attendance policy, scope, hardware platform, data model or security assumptions should be recorded in the [decision log](decisions/decision-log.md). A change must not silently overwrite an earlier decision: record the replacement, rationale and status of the superseded choice.

---
**Document owner:** Project team  
**Repository:** [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System)  
**Baseline:** Initial engineering definition
