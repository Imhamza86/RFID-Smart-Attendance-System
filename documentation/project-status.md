# Project Status

> **Last reviewed:** 2026-12-19  
> **Overall phase:** Backend smoke testing and dashboard production build complete; GitHub Pages enablement and hardware integration next  
> **Status source:** This repository

## 1. Executive snapshot

The project scope, requirements, attendance policy, data model, API contract and firmware/backend architecture baselines are documented. The Apps Script backend source has been copied into the project owner's Google Apps Script project and configured using private Script Properties. The workspace-creation function created the `Students` and `Attendance` sheets, and their headers were visually checked.

A separate `BackendTest.gs` helper was used to exercise the Apps Script `doPost` handler with synthetic requests. **All five smoke-test assertions passed**: first scan records IN, same-Request-ID retry returns the original event without a duplicate, second scan records OUT, third scan is rejected, and unknown card is rejected. The execution completed without an error and generated two synthetic accepted attendance events. Full context, observed output, debugging history and remaining test gaps are recorded in the [Backend Smoke Test Report](backend-smoke-test-report.md).

The Apps Script project has **not** yet been deployed as a web app. No external HTTPS endpoint or ESP8266-to-backend request has been tested. Physical hardware architecture remains pending actual component receipt and inspection. The React dashboard is now implemented under `web/`; GitHub Actions successfully installed dependencies and completed the TypeScript + Vite production build. Publishing is currently blocked because GitHub Pages has not yet been enabled/configured for Actions in repository settings.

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
| [Backend Smoke Test Report](backend-smoke-test-report.md) | Executed test cases, exact outcomes, debugging history and remaining gaps |
| [Reference Implementation Review](reference-implementation-review.md) | Cross-check of the uploaded tutorial ZIP against maintained backend |
| [Backend Deployment Guide](../backend/DEPLOYMENT.md) | Setup, private configuration, deployment and verification procedure |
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
| Backend API contract | Implemented in source; five core smoke scenarios passed | Remaining contract tests and live endpoint verification |
| Backend architecture | Implemented in Apps Script project; core smoke tests passed | Deployment and operational verification |
| Backend source | Committed to repository and copied into Apps Script project | Source/deployment parity maintained |
| Google Sheets workspace | Created; required headers visually verified | Controlled data handling and operational checks |
| Backend smoke testing | **5/5 assertions passed** | Expand coverage to authorization, malformed requests, concurrency and timezone |
| Backend web-app deployment | Not deployed; deployment runbook and live test helper prepared | Deploy and verify HTTPS endpoint |
| End-to-end integration | Pending | Device-to-sheet flow demonstrated |
| Testing and evidence | Initial smoke-test report committed | Complete contract, hardware and acceptance evidence |
| Project dashboard source | React + TypeScript dashboard implemented under web/; production build passed in GitHub Actions | Publish through GitHub Pages and complete browser QA |\n| Project website deployment | Blocked by repository Pages configuration | Enable GitHub Pages with GitHub Actions, rerun workflow and verify published site |
| Presentation and submission | Planned | Evidence and final materials reviewed |

## 4. Completed milestones

- [x] Public repository created.
- [x] Project concept and scope baseline documented.
- [x] Attendance workflow and business rules defined.
- [x] Logical data model documented.
- [x] Device/backend API contract documented.
- [x] Firmware architecture documented.
- [x] Backend architecture documented.
- [x] Uploaded RFID tutorial source cross-checked against maintained backend.
- [x] Google Apps Script project created.
- [x] Standalone backend source copied into Apps Script `Code.gs`.
- [x] Private Script Properties configured.
- [x] Students and Attendance sheets created; headers visually checked.
- [x] Sheet initialization function completed without an execution error.
- [x] Five backend smoke-test assertions passed.
- [x] Smoke-test execution output and debugging history recorded in the repository.\n- [x] Live HTTPS endpoint test helper and deployment test plan prepared in the repository.
- [x] Project README and collaboration guidance added.\n- [x] Initial responsive project overview source retained under docs/.\n- [x] React + TypeScript dashboard added under web/ with six interactive views.\n- [x] GitHub Actions TypeScript check and Vite production build passed.\n- [x] GitHub Pages workflow updated to publish web/dist.\n- [x] Website deployment and QA guide updated for the dashboard.

## 5. Next milestones

- [ ] Deploy Apps Script as a web application using reviewed access settings.
- [ ] Test the live HTTPS endpoint with controlled requests.
- [ ] Test invalid secret, unregistered device, malformed JSON and unsupported API version.
- [ ] Test inactive-card rejection, concurrency, timeout/retry reconciliation and timezone boundaries.
- [ ] Confirm actual equipment status and update the inventory.
- [ ] Inspect hardware and verify the circuit against the received components.
- [ ] Implement and compile firmware.
- [ ] Demonstrate device-to-backend-to-Sheets integration.
- [ ] Enable GitHub Pages using GitHub Actions in repository Settings → Pages.\n- [ ] Rerun the deployment workflow after Pages is enabled.\n- [ ] Verify the published dashboard at desktop, tablet and mobile sizes; check navigation and interactions.
- [ ] Review presentation and final submission evidence.
- [ ] Verify team member names, roll numbers and GitHub handles before publishing them.

## 6. Reporting rules

- **Defined** means the design is documented.
- **Implemented** means corresponding code or configuration exists.
- **Verified** means a documented test demonstrates the expected result.
- **Deployed** means the service has been published to its target runtime.
- **Integrated** means connected components have been exercised together.
- **Blocked** must identify the dependency.
- **Future scope** must not be presented as a current capability.

Update this document when a meaningful milestone changes. Record test evidence and implementation status rather than changing labels based on intention.
