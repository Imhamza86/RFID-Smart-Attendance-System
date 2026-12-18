# Attendance Workflow and Business Rules

> **Status:** Agreed policy baseline  
> **Implementation status:** Not yet verified  
> **Timezone:** Institutional timezone to be configured and recorded during backend setup

## 1. Core rule

The prototype uses one RFID reader. For each registered active card, the accepted scan sequence within one institutional day is:

1. First valid scan → **IN**
2. Second valid scan → **OUT**
3. Third and later scans → **REJECTED**

The system infers IN and OUT from scan order. It does not independently sense whether a person is physically entering or leaving.

## 2. Decision table

| Card state | Accepted events already recorded today | Expected decision | Attendance event |
|---|---:|---|---|
| Unknown | Any | Reject | None |
| Inactive | Any | Reject | None |
| Registered and active | 0 | Accept as IN | IN |
| Registered and active | 1 | Accept as OUT | OUT |
| Registered and active | 2 | Reject | None |

The count is based on accepted server-side events, not merely on the number of times the reader has detected a card.

## 3. Event processing sequence

1. Detect a card and read its identifier.
2. Apply a short scan debounce/cooldown to avoid processing one continuous presentation multiple times. The exact duration is an implementation parameter and must be tested.
3. Confirm that the card is registered and active.
4. Send the event request to the configured backend.
5. The backend determines the institutional date and timestamp.
6. The backend checks existing accepted events for that card and date.
7. If no accepted event exists, create IN.
8. If exactly one accepted event exists and it is IN, create OUT.
9. If two accepted events already exist, reject the scan.
10. Return a clear result to the device.
11. The device gives feedback that matches the returned result.

The backend must be the authority for daily sequence decisions. A device-only counter is insufficient because it can reset, lose power or become inconsistent with stored records.

## 4. Edge-case policy

| Scenario | Required behavior |
|---|---|
| Unknown card | Reject; do not create an attendance event |
| Inactive registered card | Reject; do not create an attendance event |
| Third scan | Reject; do not create a third event |
| Rapid repeated presentation | Apply a short device-side cooldown and server-side duplicate protection |
| Wi-Fi unavailable | Do not claim that an online attendance record was created |
| Endpoint error | Show failure/rejection feedback; do not show success |
| Request timeout / uncertain response | Treat the outcome as unconfirmed; reconcile safely before retrying to avoid duplicate writes |
| No exit scan | Leave OUT unrecorded; do not invent a timestamp |
| Midnight boundary | Use the configured institutional timezone and backend date |
| Duplicate simultaneous requests | Backend should serialize/check writes to prevent conflicting event creation |
| Device restart | Reconstruct the day's scan state from backend records; do not rely solely on volatile device memory |

## 5. Data representation

The preferred logical representation is one row per accepted event:

| Example event | Event type | Timestamp |
|---|---|---|
| First accepted scan | IN | Backend-generated timestamp |
| Second accepted scan | OUT | Backend-generated timestamp |

If a student has an IN event but no OUT event, the absence of an OUT row represents the missing exit scan. A reporting layer may display this as **OUT NOT RECORDED**. It must not fabricate an exit timestamp.

The final sheet columns, event identifier format and status vocabulary will be finalized during backend implementation.

## 6. Concurrency and idempotency

The backend must protect the read-check-write sequence. Two near-simultaneous requests must not both read the same prior count and create conflicting events. The implementation should use an appropriate server-side lock or equivalent atomic strategy.

Requests should carry a unique request/event identifier or another idempotency mechanism so a retry after a timeout does not create a duplicate event. The exact mechanism is an implementation decision and must be documented after it is built.

## 7. User feedback semantics

The green LED must only mean that the system has received a confirmed successful result for the attendance event. A card being read locally is not sufficient to indicate that the spreadsheet was updated.

The red LED should indicate a rejected or failed operation. Buzzer patterns may distinguish outcomes, but the final patterns are an implementation detail to be tested.

## 8. Known limitation

Because there is only one reader, the system cannot confirm physical direction. A person who forgets to scan on exit will have no OUT event. This limitation must be explained in the project presentation and website.

## 9. Verification scenarios

At minimum, test with synthetic student records:

- Registered card: first scan accepted as IN.
- Same card: second scan accepted as OUT.
- Same card: third scan rejected.
- Unknown card: rejected without a write.
- Inactive card: rejected without a write.
- Repeated request: no unintended duplicate row.
- Network unavailable: no false success indication.
- Timeout after server write: retry does not create an extra event.
- Missing OUT: no fabricated exit time.
- Institutional-day rollover: sequence resets on the correct timezone boundary.
- Two simultaneous requests: backend preserves the two-event limit.

Test results must be recorded separately; this document does not claim these tests have already passed.
