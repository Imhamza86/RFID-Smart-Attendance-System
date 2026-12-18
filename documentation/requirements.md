# System Requirements

> **Status:** Initial requirements baseline  
> **Related document:** [Project Definition](project-definition.md)  
> **Verification status:** Requirements are not evidence of implementation or testing.

## 1. Purpose

This document defines what the RFID attendance prototype is expected to do and the quality constraints it should satisfy. Requirement identifiers are stable references for implementation, review and testing.

## 2. Functional requirements

| ID | Requirement | Priority | Verification approach |
|---|---|---:|---|
| FR-001 | The system shall read a supported RFID card/tag using the selected reader. | Must | Demonstration with compatible card |
| FR-002 | The system shall distinguish registered active identifiers from unknown or inactive identifiers. | Must | Registered/unregistered card tests |
| FR-003 | The first accepted scan for a registered card in an institutional day shall be classified as IN. | Must | First-scan test |
| FR-004 | The second accepted scan for that card in the same day shall be classified as OUT. | Must | Second-scan test |
| FR-005 | The third and subsequent scans for that card in the same day shall be rejected. | Must | Repeated-scan test |
| FR-006 | Unknown or inactive cards shall not create attendance records. | Must | Negative validation test |
| FR-007 | The device shall provide green LED feedback for a successfully accepted scan. | Must | Hardware observation |
| FR-008 | The device shall provide red LED feedback for a rejected or invalid scan. | Must | Hardware observation |
| FR-009 | The device shall provide buzzer feedback for scan outcomes according to the implemented feedback pattern. | Must | Hardware observation |
| FR-010 | The controller shall communicate eligible attendance events to the configured web endpoint over Wi-Fi. | Must | Integration test |
| FR-011 | The backend shall validate an incoming event before writing it to the attendance store. | Must | Endpoint tests |
| FR-012 | The backend shall record accepted attendance events in Google Sheets. | Must | Spreadsheet inspection |
| FR-013 | Attendance date and time shall be generated using the configured institutional/server timezone. | Must | Timestamp boundary tests |
| FR-014 | The system shall prevent repeated requests from creating unintended duplicate events. | Must | Duplicate/replay test |
| FR-015 | The device shall not indicate that an event was recorded when the endpoint request fails or its outcome is unknown. | Must | Network/server failure test |
| FR-016 | If no OUT scan is received, the system shall leave OUT unrecorded rather than generate an assumed exit time. | Must | Missing-OUT scenario |
| FR-017 | The daily scan state shall reset according to the configured institutional timezone. | Must | Midnight rollover test |
| FR-018 | The system shall communicate a clear failure/rejection outcome where the implemented interface permits. | Should | Demonstration and review |
| FR-019 | The project website shall explain the problem, objectives, design, contributions, implementation status, limitations and results. | Should | Website content review |

## 3. Non-functional requirements

| ID | Quality attribute | Requirement | Verification approach |
|---|---|---|---|
| NFR-001 | Reliability | A failed or uncertain network request must not be reported as a confirmed successful record. | Failure injection |
| NFR-002 | Data integrity | Each accepted event must be associated with the correct registered student record. | Test dataset reconciliation |
| NFR-003 | Consistency | The same attendance policy must be applied throughout the configured day. | Boundary and repeated-scan tests |
| NFR-004 | Usability | LED and buzzer feedback should make accepted and rejected scans distinguishable. | User observation |
| NFR-005 | Maintainability | Firmware, backend, website and documentation should be separated into understandable project areas. | Repository review |
| NFR-006 | Reproducibility | Setup and test instructions should allow another team member to repeat the demonstration. | Independent setup review |
| NFR-007 | Security | Wi-Fi passwords, deployment secrets, private student data and real card UID lists shall not be committed to the public repository. | Repository and secret scan |
| NFR-008 | Transparency | Documentation shall distinguish proposed, implemented, tested and future features. | Documentation review |
| NFR-009 | Portability | Required board package, libraries and configuration versions shall be documented once selected. | Build/setup review |
| NFR-010 | Privacy | Public demonstrations shall use synthetic or anonymized student data. | Website and dataset review |

## 4. Data requirements

The proposed logical data model separates student registration from attendance events.

### 4.1 Student registry

| Field | Purpose | Notes |
|---|---|---|
| Card identifier | Maps a card to a student | Sensitive operational identifier; never publish real values |
| Student identifier | Internal project/student reference | Use synthetic data in public examples |
| Student name | Display/association field | Avoid publishing personal records |
| Class / section | Optional grouping | Confirm institutional terminology |
| Active status | Enables/disables registration | Inactive records must be rejected |

The final column names and validation rules must be confirmed during backend implementation.

### 4.2 Attendance event

| Field | Purpose | Notes |
|---|---|---|
| Event identifier | Unique event reference | Format to be selected during implementation |
| Student identifier | Links event to registry | Prefer a stable internal identifier |
| Event type | IN or OUT | Derived from the agreed scan policy |
| Event date | Institutional day | Server-side timezone |
| Event timestamp | Time accepted by backend | Do not trust device time as authoritative |
| Device identifier | Identifies source device | Useful if multi-device support is later added |
| Processing status | Records processing outcome | Exact status vocabulary to be finalized |

**Storage approach under consideration:** separate IN and OUT event rows in an attendance sheet. This is the current proposed model, to be confirmed when the Apps Script backend and sheet are implemented.

## 5. Business rules

- A registered active card may produce at most two accepted events per institutional day under the current policy.
- The first accepted event is IN; the second is OUT.
- A third or later scan is rejected.
- Unknown or inactive identifiers are rejected.
- The backend's configured timezone defines the attendance day.
- The backend is the intended authority for event timestamps.
- A failed or indeterminate request must not be represented as a confirmed attendance write.
- Missing OUT data remains missing; no synthetic exit timestamp is permitted.
- Duplicate protection must be enforced at the server/data layer, not only by a device-side delay.

## 6. Constraints and quality boundaries

- One reader cannot determine physical travel direction. IN/OUT is inferred from scan order.
- A card UID check is not equivalent to strong authentication. The project must not claim that UID-based validation prevents cloning.
- Online recording depends on Wi-Fi, endpoint availability and spreadsheet service availability.
- Offline queueing is not part of the current baseline unless separately approved and implemented.
- Hardware-specific electrical requirements remain pending actual component inspection.

## 7. Requirement traceability

Implementation and verification work should reference these IDs. For example, third-scan rejection maps to FR-005, and failed-network handling maps to FR-015 and NFR-001.

A requirement may be marked **implemented** only after corresponding code or hardware behavior exists. It may be marked **verified** only after a recorded test demonstrates the expected result.
