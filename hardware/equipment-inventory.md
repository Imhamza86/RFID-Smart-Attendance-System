# Hardware Equipment Inventory

> **Purpose:** Track the physical equipment required for the prototype.  
> **Control:** Do not infer possession, purchase or verification from a proposed component list.  
> **Hardware release:** Circuit and pin mapping remain blocked until actual components are inspected.

## 1. Status definitions
| Status | Meaning |
|---|---|
| **Available** | Physically received and checked by the team |
| **Ordered** | Purchase placed; item not yet physically received |
| **Pending** | Not yet purchased or otherwise unavailable |
| **Needs verification** | Physically present, but model, specification or condition has not been checked |

All listed items remain **Needs verification** until the team confirms actual possession and condition. Update each status only from real procurement/inspection information.

## 2. Equipment register
| ID | Component | Intended role | Target quantity | Status | Verification notes |
|---|---|---|---:|---|---|
| HW-001 | ESP8266 NodeMCU development board | Main controller | 1 | Needs verification | Record board variant, USB-serial chip, pin labels and condition. |
| HW-002 | RC522/MFRC522 RFID reader module | Read compatible RFID cards/tags | 1 | Needs verification | Record module markings, pin labels and operating requirements. |
| HW-003 | Compatible 13.56 MHz RFID cards/tags | Registered-card test media | At least 5 | Needs verification | Confirm compatibility with actual reader; 125 kHz cards are not supported by RC522. |
| HW-004 | Breadboard | Temporary circuit assembly | 1 | Needs verification | Record size and condition. |
| HW-005 | Jumper wires | Interconnect modules | As required | Needs verification | Confirm connector types and lengths after inspection. |
| HW-006 | Green LED | Confirmed-event feedback | 1 | Needs verification | Confirm polarity and suitable current-limiting resistor. |
| HW-007 | Red LED | Rejection/failure feedback | 1 | Needs verification | Confirm polarity and suitable current-limiting resistor. |
| HW-008 | Current-limiting resistors | LED current protection | At least 2 | Needs verification | Read actual values; do not connect LEDs without suitable resistors. |
| HW-009 | Buzzer/module | Audible feedback | 1 | Needs verification | Confirm active/passive type, voltage, current and drive requirements. |
| HW-010 | USB data cable | Power and programming | 1 | Needs verification | Confirm connector and data capability. |
| HW-011 | Non-metallic enclosure | Protect assembled prototype | 1 | Needs verification | Select dimensions after assembly; avoid obstructing the RFID antenna. |

## 3. Inspection checklist
- [ ] Item physically received.
- [ ] Manufacturer/model or visible marking recorded.
- [ ] Pin labels photographed and transcribed.
- [ ] Voltage/current requirements checked against reliable documentation.
- [ ] Physical condition inspected.
- [ ] Compatibility with other selected components checked.
- [ ] Actual quantity recorded.
- [ ] Status updated based on evidence.

## 4. Hardware architecture release gate
Do not publish a final wiring diagram until:
1. The actual controller and reader variants are identified.
2. Card/tag compatibility is confirmed.
3. Power and logic-level requirements are checked.
4. GPIO and boot-strap constraints are reviewed for the exact board.
5. Wiring is assembled and checked for polarity and shorts.
6. The circuit is powered and tested safely.
7. The final diagram matches the working physical prototype.

The RC522 is generally a 3.3 V device; do not assume that a module is 5 V tolerant. Confirm the actual module documentation before connecting it.

## 5. Procurement and evidence
Record supplier, purchase date, cost, receipt date and verification evidence when available. Do not publish payment details, private order identifiers or personal contact information.

Suggested evidence can include a component photograph, visible model marking, datasheet link and a dated inspection note. Keep sensitive order information out of the public repository.

## 6. Update template
~~~text
Component ID:
Actual model / marking:
Quantity received:
Status:
Verification date:
Electrical / compatibility notes:
Evidence location:
~~~
