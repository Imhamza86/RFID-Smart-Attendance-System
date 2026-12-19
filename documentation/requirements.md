# System Requirements Specification

> **Document ID:** SRS-001  
> **Status:** Initial baseline  
> **Verification:** Requirements are targets, not evidence of implementation or test completion.

## 1. Purpose
This specification defines the functional behavior and quality constraints for the RFID attendance prototype. Stable requirement IDs support design traceability, implementation review and test reporting.

## 2. Functional requirements
| ID | Requirement | Priority | Verification method |
|---|---|---|---|
| FR-001 | The device shall read a UID from a supported RFID card/tag using the selected reader. | Must | Compatible-card test |
| FR-002 | The backend shall distinguish registered active cards from unknown or inactive cards. | Must | Registry validation tests |
| FR-003 | The first accepted scan for a student in an institutional day shall create an IN event. | Must | First-scan test |
| FR-004 | The second accepted scan for that student/day shall create an OUT event. | Must | Second-scan test |
| FR-005 | The third and subsequent scans for that student/day shall be rejected. | Must | Daily-limit test |
| FR-006 | Unknown and inactive cards shall not create attendance events. | Must | Negative tests |
| FR-007 | The device shall indicate a confirmed accepted event using the green LED. | Must | Hardware observation |
| FR-008 | The device shall indicate a rejection or failure using the red LED. | Must | Hardware observation |
| FR-009 | The device shall provide audible feedback for scan outcomes. | Must | Hardware observation |
| FR-010 | The controller shall submit scan requests to the configured backend over Wi-Fi and HTTPS. | Must | Integration test |
| FR-011 | The backend shall validate request fields, API version, device authorization and card status before writing. | Must | Endpoint tests |
| FR-012 | The backend shall append accepted attendance events to Google Sheets. | Must | Sheet inspection |
| FR-013 | The backend shall generate the authoritative attendance date and timestamp using the configured institutional timezone. | Must | Time-boundary tests |
| FR-014 | Repeating an accepted request ID shall not create another attendance row. | Must | Idempotency test |
| FR-015 | Concurrent requests shall not bypass the daily two-event rule. | Must | Concurrency test |
| FR-016 | The device shall not indicate successful recording when a request fails or its result is unknown. | Must | Failure-injection test |
| FR-017 | The device shall require card removal/new presentation before treating a held card as a new scan. | Must | Reader behavior test |
| FR-018 | Missing OUT scans shall remain unrecorded; the system shall not fabricate an exit timestamp. | Must | Missing-OUT scenario |
| FR-019 | Daily attendance state shall reset according to the configured backend timezone. | Must | Midnight rollover test |
| FR-020 | The project website shall explain the problem, objectives, architecture, implementation status, limitations and verified results. | Should | Content review |

## 3. Non-functional requirements
| ID | Attribute | Requirement | Verification method |
|---|---|---|---|
| NFR-001 | Reliability | A failed or uncertain request shall never be shown as a confirmed successful write. | Failure-injection test |
| NFR-002 | Data integrity | Each accepted event shall reference the correct registered student. | Dataset reconciliation |
| NFR-003 | Consistency | The backend shall apply the same attendance policy throughout the configured institutional day. | Boundary tests |
| NFR-004 | Usability | LED and buzzer patterns shall distinguish confirmed acceptance from rejection/failure. | User observation |
| NFR-005 | Maintainability | Firmware, backend, website and documentation shall have clear responsibility boundaries. | Repository review |
| NFR-006 | Reproducibility | Setup and test instructions shall allow a team member to repeat the demonstration. | Independent setup |
| NFR-007 | Security | Secrets, private student data and real card UID lists shall not be committed to the public repository. | Repository/secret scan |
| NFR-008 | Transparency | Documentation shall distinguish defined, implemented, tested and future functionality. | Documentation review |
| NFR-009 | Portability | Selected board packages, libraries and configuration requirements shall be documented. | Build review |
| NFR-010 | Privacy | Public demonstrations shall use synthetic or anonymized records. | Dataset/site review |
| NFR-011 | Observability | Debug output shall support diagnosis without exposing credentials or unnecessary personal data. | Log review |

## 4. Data requirements
The logical data model is defined in [Data Design](data-design.md).

### 4.1 Students registry
- RFID_UID — normalized UID stored as text.
- Student_ID — stable student identifier stored as text.
- Student_Name — display name.
- Class_Division — class/section grouping.
- Active — Boolean authorization state.

### 4.2 Attendance event log
- Event_ID — backend-generated identifier.
- Request_ID — device-generated idempotency key.
- Student_ID, Student_Name, Class_Division — identity snapshot.
- Attendance_Date, Event_Timestamp — backend-generated date/time.
- Event_Type — IN or OUT.
- Device_ID — source device identifier.

Unknown, inactive and definitively rejected scans do not create attendance event rows.

## 5. Business rules
1. Only a registered active card may create attendance events.
2. The first accepted event per student/institutional day is IN.
3. The second accepted event is OUT.
4. Further events that day are rejected.
5. The backend is authoritative for event type, date, timestamp and event ID.
6. The same accepted request ID must resolve to the original event.
7. Server-side locking must protect the attendance read-check-write sequence.
8. A missing OUT remains missing.
9. Device-side debounce/removal detection complements, but does not replace, server-side idempotency.
10. A timeout or malformed response is not proof of failure or success; the same request ID must be used for safe reconciliation.

## 6. Constraints
- One reader infers IN/OUT from scan order; it cannot verify physical direction.
- UID-based identification is not clone-proof authentication.
- Online recording depends on Wi-Fi, Apps Script and Google Sheets availability.
- Offline queueing is outside the current baseline.
- Hardware electrical design remains pending physical inspection.

## 7. Traceability and verification
Use requirement IDs in implementation notes and test cases. A requirement is **implemented** only when corresponding code or hardware behavior exists. It is **verified** only when a recorded test demonstrates the expected result, with test environment and outcome documented.

Related: [Project Definition](project-definition.md), [Attendance Workflow](attendance-workflow.md), [Data Design](data-design.md), [Backend API Contract](backend-api-contract.md), [Project Status](project-status.md).
