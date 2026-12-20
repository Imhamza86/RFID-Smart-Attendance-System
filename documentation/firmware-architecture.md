# Firmware Architecture

**Target:** ESP8266 NodeMCU + RC522/MFRC522 reader  
**Build system:** PlatformIO / ESP8266 Arduino framework  
**Source:** `firmware/src/main.cpp`  
**Status:** Firmware source implemented; NodeMCU PlatformIO compile passed in [Firmware CI run #4](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50664007176). Physical hardware, TLS trust-anchor configuration and hardware-in-loop behavior remain unverified.

## 1. System boundary

The firmware is a thin RFID capture and transport client. It does not decide student identity, institution, attendance date or IN/OUT state.

The current target is the Attendly-Web Supabase device protocol:

```text
RC522 → ESP8266 → validated HTTPS
     → /functions/v1/attendance-scan
     → Supabase attendance transaction
     → authoritative response
```

The older Google Apps Script/Sheets v1 contract is retained as a historical prototype. The current firmware does not send its `apiKey`, `apiVersion` or `deviceId` string payload.

## 2. Firmware responsibilities

- Initialize the SPI bus and RC522 reader.
- Detect a card presentation and normalize its UID to uppercase hexadecimal, preserving leading zero bytes.
- Create one UUID request ID for each distinct card presentation.
- Connect to Wi-Fi with a bounded timeout.
- Synchronize the clock with NTP and send a UTC ISO-8601 timestamp.
- Authenticate with a unique provisioned device bearer credential over TLS.
- Send the exact request fields required by Attendly-Web.
- Parse the server response and show success only for `RECORDED_IN` or `RECORDED_OUT`.
- Reuse the same request ID for bounded retries after transport errors, rate limits or uncertain server errors.
- Wait for card removal before arming another physical presentation.
- Never print the raw UID or device token to the serial log.

## 3. Source layout

```text
firmware/
├── include/
│   └── secrets.example.h
├── src/
│   └── main.cpp
├── platformio.ini
├── .gitignore
└── README.md
```

Create a local `include/secrets.h` from the example. It is ignored by Git and contains Wi-Fi details, the provisioned device UUID/token and the TLS root CA trust anchor.

## 4. Pin map

The current code uses the proposed NodeMCU mapping from the RFID protocol document. Confirm the exact board revision and wiring before powering the circuit.

| Signal | NodeMCU pin | Notes |
|---|---|---|
| RC522 SS/SDA | D2 | SPI chip select |
| RC522 RST | D1 | Reset |
| RC522 SCK | D5 | SPI clock |
| RC522 MISO | D6 | SPI MISO |
| RC522 MOSI | D7 | SPI MOSI |
| RC522 VCC | 3V3 | RC522 is 3.3V only |
| RC522 GND | GND | Common ground |
| Green success LED | D0 | External LED with suitable series resistor |
| Error indicator | D4 / onboard LED | Active-low NodeMCU LED |

LCD and buzzer outputs are not driven by this first firmware build. Their voltage/current and pin mapping must be verified from the actual modules before adding them.

## 5. Request contract

POST to:

```text
https://naueetpouqmhchyepxix.supabase.co/functions/v1/attendance-scan
```

Headers:
- `Content-Type: application/json`
- `Authorization: Bearer <per-device credential>`

JSON body:
- `deviceId`: provisioned device UUID
- `requestId`: UUID for one physical presentation
- `rfidUid`: normalized hexadecimal UID string
- `sentAt`: UTC ISO-8601 timestamp with timezone marker
- `firmwareVersion`: semantic version string

The backend validates device state, credential, timestamp freshness and request identity, then derives the attendance event. It enforces per-device rate limits and atomic IN/OUT processing.

## 6. Runtime state flow

1. **BOOT** — initialize serial output and status LEDs.
2. **CONFIG_CHECK** — fail closed if local credentials or TLS trust anchor are missing.
3. **INITIALIZE_READER** — initialize SPI and RC522.
4. **IDLE** — wait for a new card.
5. **READ_UID** — normalize UID in memory.
6. **CREATE_REQUEST** — generate a UUID once.
7. **CONNECT_WIFI** — bounded connection attempt.
8. **SYNC_TIME** — obtain a current UTC timestamp; fail closed if unavailable.
9. **SEND_SCAN** — submit HTTPS JSON with device bearer authentication.
10. **PROCESS_RESPONSE** — accept only explicit server-confirmed IN/OUT codes.
11. **RETRY_OR_FINISH** — retry transient/uncertain results with the same request ID; definitive 4xx rejections are not retried.
12. **FEEDBACK** — green only for accepted; error indication for rejected or unconfirmed.
13. **WAIT_FOR_REMOVAL** — prevent a held card from creating repeated independent scans.

## 7. Idempotency and time

- A new UUID is generated for each new physical presentation.
- The UUID remains unchanged across all retries for that scan.
- The UTC timestamp is refreshed on each retry so a delayed retry can still pass the backend freshness window; the request ID and UID remain unchanged.
- The backend is authoritative for attendance date/time and IN/OUT state.
- Device clock must be synchronized before a request is sent.
- Firmware never treats a timeout or network transmission as proof of attendance.

## 8. TLS and credentials

- TLS certificate validation is mandatory. The firmware uses a BearSSL trust anchor supplied in the ignored local secrets header.
- There is no `setInsecure()` fallback.
- Device UUID is an identifier, not a secret.
- The bearer credential is unique per device and should be provisioned, rotated or revoked from Attendly-Web.
- Never log the bearer token, raw UID, Wi-Fi password or full private response payload.
- ESP8266 flash can be physically extracted; this is a residual hardware security risk.

## 9. Feedback behavior

| Server/transport result | Green LED | Error LED |
|---|---:|---:|
| `ok=true`, `RECORDED_IN` | Yes | No |
| `ok=true`, `RECORDED_OUT` | Yes | No |
| Definitive rejection (unknown/inactive/limit/revoked) | No | Brief |
| Wi-Fi/NTP/TLS failure | No | Error pattern |
| Timeout, 5xx or unconfirmed result | No | Error pattern |

The current implementation does not drive a buzzer. Add it only after identifying the active/passive type, current requirement, driver circuit and safe GPIO.

## 10. Build and verification

Run:

```bash
cd firmware
pio run
```

The pinned PlatformIO CI job compiles the `nodemcuv2` target. A green compile proves source/build compatibility only; it does not prove the physical circuit or network behavior.

Before marking hardware integration complete:
- [ ] Inspect exact NodeMCU and RC522 revisions.
- [ ] Verify power, ground, SPI wiring and LED resistor.
- [ ] Install the verified root CA trust anchor.
- [ ] Provision a device in Attendly-Web and store its one-time token locally.
- [ ] Flash the board and review serial startup output.
- [ ] Verify supported card reads and leading-zero UID normalization.
- [ ] Verify accepted IN and OUT produce green feedback.
- [ ] Verify unknown/inactive/revoked devices never produce green feedback.
- [ ] Simulate response loss and verify the same request ID is retried.
- [ ] Verify invalid TLS, NTP failure, Wi-Fi loss and timeout fail closed.
- [ ] Confirm resulting attendance appears in the Attendly-Web register.

## 11. Known limitations

- No physical hardware test has been performed yet.
- TLS root certificate still needs to be supplied and verified locally.
- Device provisioning requires an active Attendly institution; that onboarding path remains a separate web release gate.
- No offline attendance queue is implemented.
- LCD and buzzer are not integrated in this firmware version.
- Firmware OTA, signed update integrity and secure-element support are out of scope.
