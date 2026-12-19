# Attendance Workflow and Business Rules

> **Policy status:** Agreed baseline  
> **Implementation status:** Pending  
> **Authority:** Backend and accepted events in the Attendance sheet

## 1. Core attendance rule
The prototype uses one RFID reader. For each registered active card, the backend evaluates accepted events within the configured institutional day:

1. No accepted event exists → record **IN**.
2. Exactly one accepted event exists and it is **IN** → record **OUT**.
3. Two accepted events already exist → reject further scans.

The policy is based on scan order, not physical direction. A single reader cannot independently determine whether a person is entering or leaving.

## 2. Decision table
| Registration state | Accepted events today | Result | Write |
|---|---:|---|---|
| Unknown card | Any | Reject | None |
| Inactive card | Any | Reject | None |
| Active card | 0 | Accept as IN | One IN row |
| Active card | 1, prior event IN | Accept as OUT | One OUT row |
| Active card | 2 | Reject | None |
| Active card | 1, unexpected event sequence | Reject and flag for investigation | None |

## 3. Processing sequence
1. The reader detects a card and reads its UID.
2. Firmware applies presentation/removal detection to prevent one held card from generating repeated requests.
3. Firmware normalizes the UID and creates a request ID for this physical presentation.
4. Firmware sends the request to the backend.
5. Backend validates request structure, version, device authorization and shared secret.
6. Backend acquires a server-side lock.
7. Backend checks whether the request ID already belongs to an accepted event. If so, it returns that original event.
8. Backend looks up the UID in the Students registry and checks active status.
9. Backend obtains the current date/time using the configured project timezone.
10. Backend evaluates the student's accepted events for that date.
11. Backend appends one IN or OUT event, or rejects the request.
12. Backend returns a structured result.
13. Firmware indicates success only for a confirmed accepted result.
14. Backend lock is released.

See [Backend API Contract](backend-api-contract.md) and [Backend Architecture](backend-architecture.md).

## 4. Edge-case policy
| Scenario | Required behavior |
|---|---|
| Unknown card | Reject; no attendance event |
| Inactive card | Reject; no attendance event |
| Third scan | Reject; no third event |
| Card held against reader | Do not generate repeated independent scans |
| Wi-Fi unavailable before submission | Do not claim attendance was recorded |
| Endpoint error | Show failure feedback |
| Timeout/uncertain result | Preserve request ID and reconcile/retry safely |
| Malformed/unexpected response | Treat as unconfirmed; never show success |
| No exit scan | Leave OUT unrecorded |
| Midnight boundary | Use backend's configured institutional timezone |
| Simultaneous requests | Serialize the critical read-check-write operation |
| Device restart | Backend records remain authoritative; device must not reset daily attendance state |

## 5. Data representation
Each accepted event is stored as a separate row in the append-only Attendance sheet. An IN row and an OUT row are not combined into one mutable record.

If an IN exists without an OUT, the OUT is absent. A reporting layer may display **OUT NOT RECORDED**, but must not create a synthetic exit timestamp. See [Data Design](data-design.md).

## 6. Idempotency and concurrency
Each distinct physical scan request receives a unique Request_ID. If the device cannot determine whether a request completed, it must retry with the same ID. It must not generate a new ID for the same uncertain scan.

The backend must check accepted request IDs and apply the daily attendance rule while holding a server-side lock. The lock must cover the check and append operation.

## 7. Device feedback semantics
- **Green LED:** only after a confirmed RECORDED_IN or RECORDED_OUT response.
- **Red LED:** known rejection, connection failure, malformed response or unconfirmed result.
- **Buzzer:** audible pattern corresponding to the implemented outcome; exact patterns remain subject to hardware testing.

A local card read or successful HTTP transport alone is not proof of a persisted attendance event.

## 8. Known limitations
- One reader cannot verify actual entry/exit direction.
- A student must scan again when leaving.
- Missing OUT scans remain unrecorded.
- UID-only card identification can be copied or spoofed depending on card technology.
- No offline event queue is included in the current baseline.

## 9. Verification scenarios
Use synthetic student records and record actual outcomes separately:
- First scan produces one IN event.
- Second scan produces one OUT event.
- Third scan is rejected.
- Unknown and inactive cards produce no event.
- Retry of an accepted request returns the original event without another row.
- Concurrent requests preserve the daily limit.
- Wi-Fi failure never produces green success feedback.
- Timeout after a possible write is reconciled with the same request ID.
- Missing OUT remains absent.
- Daily reset follows the configured timezone.

These are required tests, not completed test results.
