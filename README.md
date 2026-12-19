# RFID Smart Attendance Management System

![Project](https://img.shields.io/badge/project-academic%20prototype-blue)
![Controller](https://img.shields.io/badge/controller-ESP8266-informational)
![Backend](https://img.shields.io/badge/backend-Google%20Apps%20Script-4285F4)
![Storage](https://img.shields.io/badge/storage-Google%20Sheets-34A853)
![Verification](https://img.shields.io/badge/backend%20smoke%20tests-5%2F5%20passed-success)

A Wi-Fi-connected RFID attendance prototype built around an ESP8266-class controller, an RC522-compatible RFID reader, Google Apps Script and Google Sheets. The system is designed to identify registered cards, apply a controlled daily IN/OUT sequence, and retain accepted attendance events in an append-only log.

> **Project stage:** Backend source is configured in a Google Apps Script project and its five-scenario smoke test has passed. The web app has **not** yet been deployed, and physical hardware integration has **not** yet been demonstrated. This repository distinguishes implemented and verified work from planned work.

## Contents

- [Overview](#overview)
- [Project goals](#project-goals)
- [System architecture](#system-architecture)
- [Attendance rules](#attendance-rules)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Backend implementation and verification](#backend-implementation-and-verification)
- [Current status](#current-status)
- [Setup documentation](#setup-documentation)
- [Security and privacy](#security-and-privacy)
- [Known limitations](#known-limitations)
- [Team and collaboration](#team-and-collaboration)
- [Contribution workflow](#contribution-workflow)
- [Suggested repository topics](#suggested-repository-topics)
- [License](#license)

## Overview

The project aims to replace a manual attendance step with a card-based workflow:

1. A student presents a registered RFID card to the reader.
2. The controller reads the card UID.
3. The controller sends a versioned JSON request to the backend over HTTPS.
4. The backend validates the request, device and card registration.
5. The backend determines whether the accepted event is IN or OUT.
6. The backend appends the accepted event to Google Sheets.
7. The device is intended to show success or rejection feedback only after interpreting the backend response.

The backend is the authority for student identity, attendance state, event IDs and timestamps. The device must not decide or submit authoritative attendance data.

## Project goals

- Build a practical RFID-based attendance prototype using accessible hardware and cloud services.
- Keep card registration separate from the attendance event history.
- Enforce a predictable daily IN/OUT sequence.
- Prevent duplicate accepted writes when a request is retried.
- Keep attendance timestamps server-generated.
- Make implementation decisions, test outcomes, limitations and engineering changes auditable.
- Keep private student information and deployment credentials out of public source control.

## System architecture

```text
RFID card
   |
   v
RC522-compatible reader
   |
   v
ESP8266 controller
   |  HTTPS POST / JSON
   v
Google Apps Script web application
   |
   +--> Request validation
   +--> Device authorization
   +--> Request-ID idempotency check
   +--> Registered-card lookup
   +--> Daily IN/OUT state validation
   +--> Server-side locking
   +--> Event creation and append
   |
   v
Google Sheets workbook
   |-- Students registry
   |-- Attendance event log
```

The project website/documentation is a separate presentation layer. It is not the attendance API or data store.

## Attendance rules

| Condition for a student on the institutional day | Backend action |
|---|---|
| No accepted event yet | Record IN |
| One valid IN event exists | Record OUT |
| IN and OUT already exist | Reject further scans |
| Card UID is unknown | Reject |
| Card is registered but inactive | Reject |
| Same accepted Request ID is retried | Return the original result; do not append again |
| Network outcome is uncertain | Client must reconcile using the same Request ID |

Additional rules:

- The backend generates the attendance date and timestamp using its configured timezone.
- IN and OUT are separate append-only event rows.
- If the student does not scan on exit, OUT remains unrecorded. The system does not invent an exit time.
- A single reader infers IN/OUT from scan order; it does not physically detect direction of movement.
- A held card must not generate multiple independent scan requests.

## Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Controller | ESP8266 NodeMCU-class board (planned hardware baseline) | Wi-Fi and reader control |
| RFID | RC522 / MFRC522-compatible 13.56 MHz reader (planned hardware baseline) | Card UID reading |
| Firmware | Arduino IDE and ESP8266 Arduino core (planned) | Embedded application |
| Reader library | MFRC522 library (planned) | RFID interface |
| Transport | HTTPS + JSON POST | Device/backend communication |
| Backend | Google Apps Script | Validation and attendance rules |
| Data store | Google Sheets | Student registry and event history |
| Version control | Git and GitHub | Source, decisions, evidence and collaboration |

Exact board/module variants, wiring, pin assignments and library versions remain subject to physical component inspection and testing.

## Repository structure

```text
.
├── .github/
│   └── CODEOWNERS
├── backend/
│   ├── Code.gs
│   ├── Config.gs
│   ├── RequestValidator.gs
│   ├── DeviceAuth.gs
│   ├── StudentRepository.gs
│   ├── AttendanceRepository.gs
│   ├── AttendanceService.gs
│   ├── Standalone.gs
│   ├── appsscript.json
│   └── DEPLOYMENT.md
├── documentation/
│   ├── decisions/
│   │   └── decision-log.md
│   ├── project-definition.md
│   ├── project-status.md
│   ├── requirements.md
│   ├── attendance-workflow.md
│   ├── data-design.md
│   ├── backend-api-contract.md
│   ├── backend-architecture.md
│   ├── firmware-architecture.md
│   ├── reference-implementation-review.md
│   └── backend-smoke-test-report.md
├── hardware/
│   └── equipment-inventory.md
└── README.md
```

The modular backend files are the maintained source organization. `backend/Standalone.gs` is the synchronized single-file bundle for copying into a new Apps Script project. Do not paste the modular files and the standalone bundle together into the same Apps Script project; that would duplicate function definitions.

## Backend implementation and verification

### Implemented in the Apps Script project

- A Google Apps Script project was created for the backend.
- The standalone backend source was copied into its `Code.gs` editor file.
- Script Properties were configured privately for the spreadsheet ID, shared secret and allowed device ID.
- The workspace-creation function created the `Students` and `Attendance` sheets.
- The sheet names and column headers were visually checked.
- The sheet initialization function completed without an execution error.
- A separate `BackendTest.gs` file was used for smoke testing, leaving the backend source file untouched.

### Smoke-test result

**5 of 5 checks passed** in the Apps Script editor on 19 December 2026.

| Test | Expected result | Observed result |
|---|---|---|
| First valid scan | Record IN | PASS |
| Retry with the same Request ID | Return original event; no duplicate | PASS |
| Second valid scan | Record OUT | PASS |
| Third scan | Reject with daily limit | PASS |
| Unknown card | Reject without attendance | PASS |

The run completed successfully and produced two synthetic accepted attendance events (IN and OUT) in the test spreadsheet. The exact execution output and test context are recorded in [Backend Smoke Test Report](documentation/backend-smoke-test-report.md).

**Scope of this evidence:** the smoke test invoked the Apps Script `doPost` handler directly with a simulated request object. It verifies core backend behavior in the Apps Script runtime. It does **not** prove that a deployed public HTTPS web-app URL works, that an ESP8266 can reach it, or that physical RFID hardware is operational.

## Current status

| Workstream | Current status |
|---|---|
| Project scope and attendance rules | Documented and agreed |
| Backend source | Committed and copied into Apps Script |
| Google Sheets workspace | Created; required headers verified |
| Backend smoke test | 5/5 scenarios passed |
| Web app deployment | Pending |
| Live HTTPS endpoint verification | Pending |
| Firmware implementation/build | Pending |
| Physical circuit and reader test | Pending component receipt/inspection |
| Device-to-backend integration | Pending |
| Website | Planned |
| Final demonstration and submission evidence | Pending |

See [Project Status](documentation/project-status.md) for the detailed workstream tracker and exit conditions.

## Setup documentation

Do not guess deployment settings from the README. Follow the maintained [Backend Deployment Guide](backend/DEPLOYMENT.md), which covers:

- Apps Script project setup;
- spreadsheet creation and expected headers;
- private Script Properties;
- timezone configuration;
- web-app deployment considerations;
- controlled acceptance testing;
- operational and security precautions.

The [Backend API Contract](documentation/backend-api-contract.md) defines the request and response schema. The [Backend Architecture](documentation/backend-architecture.md) explains the server-side processing design.

## Security and privacy

This is an academic prototype, not a hardened production attendance platform.

- Never commit API secrets, Wi-Fi credentials, spreadsheet IDs, deployment URLs or real student records.
- Keep the Google Sheet and Apps Script project access restricted to authorized team members.
- Use synthetic student records and test UIDs in public demonstrations.
- A shared secret embedded in ESP8266 firmware can be extracted from a physical device; it is prototype-level protection.
- RFID UID validation is not clone-resistant authentication.
- Use HTTPS with certificate validation. Do not disable TLS verification to work around connectivity problems.
- Do not publish screenshots containing private Script Properties, student details or attendance records.

## Known limitations

- One reader infers IN/OUT from scan order; it cannot establish physical entry or exit direction.
- A student who does not scan on exit has no recorded OUT event.
- The backend depends on Google Apps Script, Google Sheets, network availability and applicable service quotas.
- The web app has not yet been deployed or tested through its live URL.
- Physical wiring, electrical behavior, firmware and device integration remain unverified.
- The prototype shared-secret model is not equivalent to strong device authentication.

## Team and collaboration

The repository owner retains overall project administration and merge control. Team members should be added as GitHub collaborators using their GitHub usernames.

Recommended access model for this personal-account repository:

- **Repository owner:** Retains owner-level control of settings, collaborators and the default branch.
- **Project contributors:** GitHub grants collaborators pull/read and push/write access on a personal repository. They can create branches and pull requests, but they do not become repository owners.
- **Review/merge control:** A `.github/CODEOWNERS` rule requests owner review for all changed files. To enforce this on `main`, enable branch protection that requires pull requests and code-owner approval before merging. The owner should perform the final merge.

Do not share the owner account or credentials. Add the actual team names, roll numbers and GitHub handles only after the team confirms the details. If the team later needs more granular permission levels, consider moving the repository to a GitHub organization. See GitHub's [repository collaborator documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/inviting-collaborators-to-a-personal-repository).

## Contribution workflow

1. Discuss the change and agree on its scope.
2. Create a focused branch from the latest `main`.
3. Make the change and keep credentials/test data out of commits.
4. Update the relevant documentation, decision record or test report.
5. Open a pull request describing the change, evidence, risks and remaining work.
6. Have the repository owner review and merge it.
7. Update the project status only when the relevant exit criteria are met.

For small documentation-only corrections, a direct commit may be acceptable at the owner's discretion. Material changes to attendance rules, data schema, API behavior or security assumptions should be reviewed before merge.

## Suggested repository topics

Add these in the repository's **About → Topics** field on GitHub:

`rfid` `smart-attendance` `attendance-management` `esp8266` `arduino` `rc522` `iot` `google-apps-script` `google-sheets` `btech-project` `engineering-project`

Topics help people discover the repository. They are separate from the README badges and do not imply a release or production certification.

## License

No open-source license has been selected yet. Until the team and repository owner choose one, all rights remain with the applicable copyright holders; do not assume the code is licensed for unrestricted reuse.


## Dashboard website

The repository includes a React + TypeScript dashboard in `web/`. It provides Overview, Live Attendance, Students, Reports, Devices and Settings views with responsive layouts and interactive preview controls.

- [Dashboard source and local setup](web/README.md)
- [Website deployment and QA guide](documentation/website-deployment.md)

**Data status:** dashboard metrics, student rows, event history and device status are illustrative preview data. The frontend is not yet connected to the Apps Script endpoint or Google Sheets. The device shared secret and private backend configuration are not included in the browser application.
