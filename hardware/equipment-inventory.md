# Hardware Equipment Inventory

> Hardware architecture, pin mapping and power design remain pending until the actual components are received and inspected.

## Status definitions

| Status | Meaning |
|---|---|
| **Available** | Physically received and checked by the team |
| **Ordered** | Purchased, but not yet physically received |
| **Pending** | Not purchased or otherwise unavailable |
| **Needs verification** | Present, but model/specification/condition not yet checked |

Do not mark an item Available merely because it has been quoted, selected or ordered.

## Equipment tracker

All initial statuses are **Pending verification** until the team confirms actual possession and condition.

| ID | Component | Intended role | Quantity target | Status | Verification notes |
|---|---|---|---:|---|---|
| HW-001 | ESP8266 NodeMCU development board | Main controller | 1 | Pending verification | Confirm board variant, USB-serial chip, pin labels and condition. |
| HW-002 | RC522 / MFRC522 RFID reader module | Read compatible cards/tags | 1 | Pending verification | Confirm module variant, pin labels and operating requirements. |
| HW-003 | Compatible 13.56 MHz RFID cards/tags | Test registered cards | At least 5 | Pending verification | Confirm compatibility; do not assume 125 kHz cards work. |
| HW-004 | Breadboard | Temporary circuit assembly | 1 | Pending verification | Confirm size and condition. |
| HW-005 | Jumper wires | Interconnect modules | As required | Pending verification | Confirm connector types after inspecting headers. |
| HW-006 | Green LED | Accepted-event feedback | 1 | Pending verification | Confirm polarity and current-limiting resistor. |
| HW-007 | Red LED | Rejected/error feedback | 1 | Pending verification | Confirm polarity and current-limiting resistor. |
| HW-008 | Current-limiting resistors | Protect LEDs | At least 2 | Pending verification | Confirm values; do not connect LEDs without suitable resistors. |
| HW-009 | Active buzzer/module | Audible feedback | 1 | Pending verification | Confirm voltage, current, polarity and GPIO drive suitability. |
| HW-010 | USB data cable | Power/programming | 1 | Pending verification | Confirm connector and data capability. |
| HW-011 | Non-metallic project enclosure | Protect prototype | 1 | Pending verification | Choose dimensions after assembly; keep RFID antenna unobstructed. |

## Physical verification checklist

- [ ] Component physically received.
- [ ] Manufacturer/model or visible marking recorded.
- [ ] Pin labels photographed and transcribed.
- [ ] Voltage and current requirements checked against reliable documentation.
- [ ] Physical condition inspected.
- [ ] Compatibility with other components checked.
- [ ] Status changed to Available only after receipt and inspection.

## Hardware architecture release gate

Before finalizing the circuit document:

1. All required components are received.
2. Exact controller and RFID module variants are identified.
3. Card/tag compatibility is confirmed.
4. Voltage and current requirements are checked.
5. GPIO and boot-strap constraints are reviewed for the actual board.
6. Wiring is assembled and checked for shorts and polarity errors.
7. The working circuit is tested.
8. The final diagram reflects the real assembled prototype, not a generic reference circuit.

Until then, pin assignments and circuit diagrams are intentionally not specified.

## Procurement notes

Add supplier, purchase date, cost, receipt date and verification evidence when known. Do not place personal payment details or private order information in this public repository.

## Update template

- **Component ID:**
- **Status:** Available / Ordered / Pending / Needs verification
- **Actual model/marking:**
- **Quantity received:**
- **Verification date:**
- **Notes / evidence path:**
