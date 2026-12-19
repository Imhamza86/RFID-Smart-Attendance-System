# Firmware Architecture

> **Status:** Approved design baseline for implementation planning  
> **Target:** ESP8266 NodeMCU-class board; exact variant pending inspection  
> **Development environment:** Arduino IDE-compatible project structure  
> **Implementation status:** Not yet implemented or hardware-tested

## 1. Purpose
This document defines the proposed firmware structure and runtime behavior for the RFID attendance device. It follows the reference build's ESP8266, RC522, Wi-Fi and Google Sheets integration approach while separating responsibilities and defining failure-safe behavior.

Hardware pin assignments, exact library versions and board-specific electrical details are intentionally deferred until the actual components are inspected.

## 2. Firmware responsibilities
The firmware is responsible for:
- initializing the RFID reader, network interface and feedback outputs;
- detecting a new card presentation and reading its UID;
- normalizing the UID as text;
- creating and retaining a request ID for the scan;
- connecting to Wi-Fi and sending the API request over HTTPS;
- parsing the backend response;
- controlling LEDs and buzzer based on the confirmed outcome;
- preventing a continuously held card from creating repeated independent requests;
- recovering from transient network conditions without falsely reporting success.

The firmware is not authoritative for student registration, attendance type, institutional date/time or final event persistence.

## 3. Proposed source layout
An Arduino IDE-compatible sketch can be organized as follows:

~~~text
firmware/
└── RFID_Smart_Attendance/
    ├── RFID_Smart_Attendance.ino
    ├── Config.h
    ├── RfidManager.h
    ├── RfidManager.cpp
    ├── NetworkManager.h
    ├── NetworkManager.cpp
    ├── AttendanceApi.h
    ├── AttendanceApi.cpp
    ├── RequestId.h
    ├── RequestId.cpp
    ├── Feedback.h
    ├── Feedback.cpp
    ├── secrets.example.h
    └── README.md
~~~

A local secrets.h may be created from the example file, but must be ignored by Git. Do not commit Wi-Fi credentials, API secrets or a private deployment URL.

### Module responsibilities
| Module | Responsibility |
|---|---|
| Main sketch | Setup, loop and coordination of states |
| Config | Non-secret defaults, device ID and configuration constants |
| RfidManager | Reader initialization, UID reading and card-removal detection |
| NetworkManager | Bounded Wi-Fi connection and connection-state reporting |
| AttendanceApi | HTTPS request creation, transmission, timeout and JSON response parsing |
| RequestId | Unique scan request identifiers and retry identity |
| Feedback | LED and buzzer output patterns |

Keep interfaces small. Avoid putting attendance policy or student identity logic in the firmware.

## 4. Runtime state model
| State | Purpose | Exit condition |
|---|---|---|
| BOOT | Start the controller | Runtime begins |
| INITIALIZE | Initialize modules and outputs | Required modules report ready |
| IDLE | Wait for a new card | New card detected |
| READ_CARD | Read and normalize UID | Valid UID or read failure |
| CREATE_REQUEST | Generate Request_ID | Request prepared |
| CONNECT_NETWORK | Check/connect to Wi-Fi with bounded wait | Connected or timeout |
| SEND_REQUEST | Submit HTTPS JSON request | Response or transport timeout |
| PROCESS_RESPONSE | Validate JSON and application result | Confirmed success, rejection or uncertain result |
| FEEDBACK | Indicate the actual outcome | Feedback sequence complete |
| WAIT_FOR_REMOVAL | Require card removal before re-arming | Card no longer detected |
| RECOVERY | Handle initialization/network errors | Retry condition or safe idle state |

Use non-blocking or bounded operations wherever practical. Avoid infinite connection loops and long delays that prevent the reader from being serviced.

## 5. Scan lifecycle
1. Detect a new card presentation.
2. Read the UID and convert it to a normalized uppercase hexadecimal string, preserving leading zero bytes.
3. Create one Request_ID for that physical presentation.
4. Check network availability.
5. Submit the versioned JSON request defined in [Backend API Contract](backend-api-contract.md).
6. Parse and validate the response body.
7. For RECORDED_IN or RECORDED_OUT with ok=true, activate green feedback.
8. For a definitive rejection, activate red rejection feedback and do not automatically retry.
9. For a timeout or uncertain response, preserve the same Request_ID for bounded reconciliation.
10. Wait until the card is removed before accepting a new presentation.

The firmware must not decide IN versus OUT locally.

## 6. Request identity and retry behavior
Each distinct submitted scan requires a unique Request_ID. The planned composition is:

~~~text
DEVICE_ID + BOOT_SESSION_ID + SCAN_COUNTER
~~~

The boot-session identifier must prevent collisions across restarts. The exact generation and persistence strategy remains an implementation decision and must be tested. The counter increments for each new physical scan request.

If a request times out after the backend may have written an event, a retry must use the same Request_ID and identical scan identity. Never create a new ID for an uncertain retry.

A power loss can destroy a pending in-memory request. Recovery of a request across sudden power loss is not claimed in this baseline unless a persistent pending-request mechanism is implemented and tested.

## 7. Network and API behavior
- Use HTTPS and retain certificate validation.
- Use bounded connection and response timeouts.
- Check both transport outcome and the JSON application-level result.
- Treat malformed JSON, missing required response fields and unexpected codes as unconfirmed/error outcomes.
- Retry only transient/uncertain outcomes, using the same Request_ID and a bounded retry policy.
- Do not automatically retry definitive rejections such as UNKNOWN_CARD, INACTIVE_CARD or DAILY_LIMIT_REACHED.
- Do not store an offline attendance queue in the current baseline.
- Do not log secrets or full private student information.

TLS certificate configuration on the selected ESP8266 core must be verified during implementation. Do not use insecure TLS bypasses to make a request succeed.

## 8. Feedback contract
| Outcome | LED | Buzzer |
|---|---|---|
| Confirmed RECORDED_IN | Green | Success pattern |
| Confirmed RECORDED_OUT | Green | Success pattern |
| Definitive rejection | Red | Rejection pattern |
| Wi-Fi unavailable | Red | Error pattern |
| Timeout / malformed response | Red | Error pattern |
| Reader initialization failure | Red/error indication if outputs are available | Error pattern if safe |

Exact durations, patterns, polarity and drive circuitry must be selected after hardware inspection and verified on the assembled board. A buzzer must not be driven directly from a GPIO if its current requirements exceed the pin's safe capability.

## 9. Configuration and secret handling
Configuration will include device identifier, Wi-Fi SSID/password, Apps Script HTTPS endpoint, prototype API shared secret, request timeout/retry settings and feedback timing settings.

Keep private values in a local ignored secrets.h or equivalent local configuration. Commit only secrets.example.h with placeholders. Never place secrets in screenshots, logs, website source or example payloads.

## 10. Dependencies
The likely implementation uses the ESP8266 Arduino core, an MFRC522-compatible library, core Wi-Fi/TLS/HTTP facilities and a JSON parser such as ArduinoJson. Exact libraries and versions are not frozen until the actual board/core version and compilation environment are confirmed.

Record selected library names and versions in firmware setup documentation when implementation begins.

## 11. Diagnostics
Serial diagnostics should report useful state transitions and error categories without printing Wi-Fi passwords, API secrets or unnecessary personal data. UID logging should be disabled or restricted in public/demo builds.

## 12. Verification plan
Before marking firmware implemented or verified, test:
- successful reader initialization and compatible UID reads;
- UID normalization including leading zero bytes;
- card held against reader does not create repeated independent scans;
- new presentation creates a new Request_ID;
- retry preserves the same Request_ID;
- successful IN and OUT responses activate green feedback;
- unknown/inactive/daily-limit rejections activate red feedback;
- Wi-Fi loss and server timeout never activate success feedback;
- malformed/unexpected JSON is handled safely;
- TLS validation remains enabled;
- firmware compiles for the exact inspected board.

No hardware pin map or test result is asserted by this design document.
