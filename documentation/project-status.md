# Project Status

> **Last reviewed:** 2026-12-19  
> **Overall phase:** Backend source implementation and engineering preparation  
> **Status source:** This repository

## 1. Current snapshot
The project definition, attendance policy, requirements, logical data model and device/backend API contract are documented. Firmware and backend architecture baselines are documented. The Apps Script source has been copied into a Google Apps Script project, configured with Script Properties, and used to create the Students and Attendance sheets. The sheet headers were visually verified. A backend smoke test completed successfully for five scenarios: first scan records IN, retry with the same request ID returns the original event, second scan records OUT, third scan is rejected, and an unknown card is rejected. The test produced two synthetic attendance events in the test spreadsheet. The uploaded RFID tutorial ZIP has been inspected and compared with the maintained backend; its simpler GET/name-based implementation is not API-compatible and is not being copied because it omits the agreed attendance controls. The backend has not been deployed as a web app, and no physical device-to-backend integration has been tested. Physical hardware architecture remains blocked until the actual equipment is received and inspected.

No claim is made that the prototype has been assembled, firmware has been compiled, the Apps Script web endpoint has been deployed, or end-to-end hardware tests have passed.

## 2. Document map

| Document | Purpose |
|---|---|
| [Project Definition](project-definition.md) | Scope, objectives, system context and success criteria |
| [System Requirements](requirements.md) | Functional and non-functional requirements |
| [Attendance Workflow](attendance-workflow.md) | Scan policy, edge cases and feedback semantics |
| [Data Design](data-design.md) | Students registry and append-only event schema |
| [Backend API Contract](backend-api-contract.md) | Device-to-backend request and response interface |
| [Firmware Architecture](firmware-architecture.md) | ESP8266 firmware modules and runtime behavior |
| [Backend Architecture](backend-architecture.md) | Apps Script processing and data-access design |
| [Reference Implementation Review](reference-implementation-review.md) | Cross-check of the uploaded tutorial ZIP against maintained code |
| [Backend Deployment Guide](../backend/DEPLOYMENT.md) | Private setup, deployment and verification procedure |
| [Engineering Decision Log](decisions/decision-log.md) | Agreed decisions and unresolved design choices |
| [Hardware Equipment Inventory](../hardware/equipment-inventory.md) | Component status and hardware release checklist |

## 3. Workstream status
| Workstream | Status | Exit condition |
|---|---|---|
| Project concept and scope | Defined | Team confirms baseline |
| Attendance policy | Agreed | Changes recorded through decision log |
| Requirements | Initial baseline | Review and traceability to tests |
| Equipment procurement | Awaiting team confirmation | Actual item statuses recorded |
| Physical component inspection | Pending | Models, markings and electrical requirements verified |
| Hardware architecture and circuit | Blocked pending inspection | Diagram matches verified working hardware |
| Firmware architecture | Defined | Review against reference and hardware constraints |
| Firmware implementation | Not verified as implemented | Code builds and device behavior demonstrated |
| Backend API contract | Defined | Implementation conforms to contract |
| Backend architecture | Defined | Apps Script and Sheets implementation reviewed |
| Backend source | Initial Apps Script source committed; runtime verification pending | Review, deploy and execute test cases |\n| Backend deployment | Not deployed | Endpoint tests and sheet writes demonstrated |
| Data model | Sheets created; headers verified | Populate approved student registry and verify operational data handling |
| End-to-end integration | Pending | Device-to-sheet flow demonstrated |
| Testing and evidence | Pending | Test cases executed and outcomes recorded |
| Project website | Planned | Reviewed and published/demonstrated |
| Presentation and submission | Planned | Evidence and final materials reviewed |

## 4. Milestones
- [x] Public repository created.
- [x] Project concept and scope baseline documented.
- [x] Attendance workflow and business rules defined.
- [x] Logical data model documented.
- [x] Device/backend API contract documented.
- [x] Firmware architecture documented.
- [x] Backend architecture documented.
- [x] Uploaded RFID tutorial source cross-checked against the maintained backend.
- [ ] Team member names and roll numbers verified for official use.
- [ ] Actual equipment status confirmed and inventory updated.
- [ ] Hardware inspected and circuit verified.
- [ ] Firmware implemented and compiled.
- [x] Apps Script backend copied into a project, configured, and Students/Attendance sheets created.
- [x] Backend smoke test passed five scenarios (IN, idempotent retry, OUT, third-scan rejection, unknown-card rejection).
- [ ] Full contract tests and live HTTPS/device integration tests executed.
- [ ] Website completed.
- [ ] Presentation and submission package reviewed.

## 5. Reporting rules
- **Defined** means the design is documented.
- **Implemented** means corresponding code or hardware behavior exists.
- **Verified** means a documented test demonstrates the expected result.
- **Blocked** must identify the dependency.
- **Future scope** must not be presented as a current capability.

Update this document when a meaningful milestone changes. Record test evidence and implementation status rather than changing labels based on intention.
