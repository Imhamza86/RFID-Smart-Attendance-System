# RFID-Based Smart Attendance Management System

> **Project type:** Academic IoT engineering prototype  
> **Primary platform:** ESP8266 + RC522 RFID + Google Apps Script + Google Sheets  
> **Lifecycle phase:** Engineering definition and interface design  
> **Status:** Design baseline; implementation and verification pending

## 1. Overview
The RFID-Based Smart Attendance Management System is an academic prototype exploring contactless card identification and network-connected attendance recording. A compatible RFID card is presented to an RC522 reader connected to an ESP8266-based controller. The controller reads the card UID and submits a request over Wi-Fi to a Google Apps Script web application. The backend validates the request, determines the attendance event and records accepted events in Google Sheets.

The project follows the core ESP8266/RFID/Google Sheets approach demonstrated in the team's reference tutorial. The design adds explicit request validation, server-authoritative attendance rules, duplicate-request handling, structured documentation and failure-aware device feedback.

This is a learning prototype, not a production attendance, identity-verification or physical access-control system.

## 2. Problem statement
Manual attendance workflows can require repeated administrative effort and later data entry. This project investigates a low-cost way to capture card-presented attendance events and transfer accepted records to a centralized digital log.

## 3. Objectives
- Read compatible RFID cards using an RC522/MFRC522-family reader.
- Use an ESP8266-class NodeMCU board as the embedded controller.
- Validate card registration and active status on the backend.
- Apply a deterministic first-scan IN / second-scan OUT policy.
- Send scan requests over Wi-Fi using an HTTPS JSON interface.
- Store accepted events in an append-only Google Sheets log.
- Provide green/red LED and buzzer feedback consistent with confirmed outcomes.
- Handle duplicate requests, timeouts and service failures without false success indications.
- Verify the system through documented tests and evidence.
- Present the work through a clear repository and project website.

## 4. System context
| Element | Responsibility |
|---|---|
| RFID card/tag | Presents a card identifier |
| RC522 reader | Reads a supported card UID |
| ESP8266 NodeMCU-class board | Coordinates card reading, Wi-Fi and device feedback |
| Google Apps Script | Validates requests and applies attendance rules |
| Google Sheets | Stores the student registry and accepted event history |
| Project website | Explains design, implementation, evidence and limitations; it is not the attendance database |

The controller is not authoritative for student identity, attendance date, event type or final write confirmation. Those decisions belong to the backend.

## 5. Scope

### 5.1 Current baseline
- One RFID reader and one controller.
- RC522-compatible 13.56 MHz RFID cards/tags, subject to compatibility verification.
- Backend-managed registered/active card validation.
- First accepted scan per student per institutional day recorded as IN.
- Second accepted scan recorded as OUT.
- Third and subsequent scans rejected.
- Green LED for confirmed accepted events; red LED for rejection or failure.
- Audible buzzer feedback.
- Wi-Fi communication with a Google Apps Script HTTPS endpoint.
- Google Sheets storage using separate Students and Attendance sheets.
- Server-generated attendance date, timestamp and event ID.
- Idempotent handling of retries for accepted requests.
- Project documentation, testing evidence and a project website.

### 5.2 Exclusions
- Biometric or secondary identity verification.
- Multiple readers or independent physical direction detection.
- Offline attendance queueing and later synchronization.
- Official college ERP or student-information-system integration.
- Native mobile applications.
- Production-grade anti-cloning, tamper resistance or cryptographic card authentication.
- Multi-campus or high-availability deployment.

### 5.3 Future scope
Potential enhancements include an offline queue, multiple readers with explicit direction, stronger card authentication, an administrative dashboard, reports, alerts, mobile access, institutional integration and monitoring. These remain future work unless separately implemented and verified.

## 6. Attendance policy
For a registered active card, the backend applies the following sequence within one configured institutional day:

| Accepted events already recorded | Decision |
|---:|---|
| 0 | Accept and record IN |
| 1, where the existing event is IN | Accept and record OUT |
| 2 | Reject further scans |

Unknown and inactive cards are rejected without attendance writes. A missing OUT scan remains missing; no exit time is estimated or fabricated.

A single reader cannot determine actual physical direction. IN and OUT are inferred from scan order, and the cardholder must scan again when leaving.

## 7. High-level operation
1. The reader detects a card and the controller reads its UID.
2. Firmware normalizes the UID and creates a unique request ID.
3. The controller submits the request to the configured HTTPS endpoint.
4. The backend validates the request, device and card registration.
5. The backend checks for an already-processed request ID.
6. The backend applies the daily attendance rule using server-side date/time.
7. An accepted event is appended to the Attendance sheet.
8. The backend returns a structured result.
9. The controller indicates success only after parsing a confirmed success response.

The detailed device interface is defined in [Backend API Contract](backend-api-contract.md). Firmware and backend responsibilities are described in [Firmware Architecture](firmware-architecture.md) and [Backend Architecture](backend-architecture.md).

## 8. Constraints and assumptions
- Exact board and module variants must be confirmed from physical equipment.
- RC522 compatibility is limited to supported 13.56 MHz protocols/cards; 125 kHz cards are not compatible.
- The RC522 is a 3.3 V logic/power device; final wiring must follow actual module documentation.
- Wi-Fi, Apps Script availability and Google Sheets availability are required for online recording.
- Backend timezone must be explicitly configured and verified.
- RFID UID lookup is not strong proof of identity and may be vulnerable to cloning or replay.
- Device credentials, endpoint secrets and real student data must remain outside public source control.
- Pin assignments and circuit diagrams remain pending physical inspection and bench verification.

## 9. Success criteria
The project may be described as demonstrated only after evidence confirms that:
- A compatible card UID can be read reliably.
- Registered active cards are accepted and unknown/inactive cards rejected.
- First and second accepted scans create IN and OUT events respectively.
- A third scan is rejected.
- Repeated accepted request IDs do not create duplicate rows.
- Concurrent requests preserve the daily two-event limit.
- Device feedback reflects the backend result.
- Network failures and uncertain responses never produce false success indications.
- Backend timestamps and daily reset follow the configured timezone.
- The team can explain the single-reader and UID-security limitations.

## 10. Project status
This document defines the intended system. It does not certify that hardware has been assembled, firmware has been compiled, a backend has been deployed or tests have passed. Current progress is tracked in [Project Status](project-status.md).

## 11. Change control
Material changes to scope, attendance policy, hardware platform, data model, API behavior or security assumptions must be recorded in the [Engineering Decision Log](decisions/decision-log.md). Superseded decisions should remain traceable.

---
**Repository:** [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System)  
**Document role:** System-level project definition
