# ESP8266 firmware

This firmware targets a NodeMCU ESP8266 + RC522 reader and sends scans to the **Attendly-Web Supabase Edge Function**. It does not call the legacy Google Apps Script endpoint.

## Current implementation

- Reads and normalizes the RC522 UID as uppercase hexadecimal while preserving leading zero bytes.
- Generates a UUID request ID for each card presentation.
- Uses Wi-Fi and NTP to obtain a timezone-qualified UTC timestamp.
- Sends the device UUID, request UUID, UID, timestamp and firmware version to `POST /functions/v1/attendance-scan`.
- Authenticates with the per-device bearer credential provisioned in Attendly-Web.
- Requires a trusted root CA for TLS; there is no insecure TLS fallback.
- Retries transport errors, rate limits and server errors a bounded number of times using the **same request ID**.
- Displays success only for server-confirmed `RECORDED_IN` / `RECORDED_OUT` responses.
- Uses the green D0 output for confirmed success and the NodeMCU onboard LED for rejection/uncertain feedback. A buzzer is intentionally not driven until its type, current and safe driver circuit are confirmed.

The firmware is implemented and **build-verified** by [Firmware CI run #4](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50664007176). This proves the NodeMCU target compiles; it is not hardware-verified until flashed and tested on the actual board.

## Build

Install PlatformIO Core, then run:

```bash
cd firmware
pio run
```

The CI workflow performs the same compile using pinned PlatformIO and library versions.

## Local configuration

1. Copy `include/secrets.example.h` to `include/secrets.h`.
2. Fill in Wi-Fi SSID/password.
3. Provision a device in the Attendly-Web Devices workspace and copy its device UUID and one-time bearer credential into the local header.
4. Add the trusted root CA certificate for the Supabase endpoint's TLS chain to `ATTENDLY_ROOT_CA`.
5. Build and flash the firmware.

`secrets.h` is ignored by Git. Never commit Wi-Fi credentials, device bearer credentials or private keys. The device credential is shown only once at provisioning; rotate it in Attendly-Web if lost or exposed.

## Pin map

The current source uses the proposed mapping documented in [Attendly-Web RFID protocol](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/RFID_PROTOCOL.md):

| Signal | NodeMCU pin |
|---|---|
| RC522 SS/SDA | D2 |
| RC522 RST | D1 |
| RC522 SCK | D5 |
| RC522 MISO | D6 |
| RC522 MOSI | D7 |
| RC522 power | 3V3 only |
| RC522 ground | GND |
| External green LED | D0 through a suitable series resistor |
| Error indicator | Onboard LED (active-low) |

Confirm the exact NodeMCU and RC522 board revisions before wiring. Do not power the RC522 from 5V. Do not connect an unknown buzzer directly to a GPIO. LCD wiring is not included in this first firmware build.

## Backend contract

The target contract is documented in [Attendly-Web RFID protocol](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/RFID_PROTOCOL.md). The legacy Apps Script v1 contract remains in this repository as a historical prototype and is not used by this firmware.

Expected JSON fields:
- `deviceId`: provisioned device UUID
- `requestId`: UUID generated once per physical scan; reused for retries
- `rfidUid`: uppercase hexadecimal UID
- `sentAt`: UTC ISO-8601 timestamp
- `firmwareVersion`: semantic version string

Endpoint: `https://naueetpouqmhchyepxix.supabase.co/functions/v1/attendance-scan`.

## Verification still required

- [ ] Firmware CI compile is green.
- [ ] Exact board and module revision inspected.
- [ ] Wiring and power rails checked before connecting USB.
- [ ] Root CA trust anchor verified against the live endpoint.
- [ ] Firmware flashed and serial boot log reviewed.
- [ ] Test card reads, including leading-zero UID bytes.
- [ ] Confirmed IN and OUT trigger green feedback.
- [ ] Unknown/inactive card and revoked device never trigger success.
- [ ] Retry after response loss reuses the same request ID.
- [ ] Wi-Fi loss, NTP failure, invalid TLS and server timeout never trigger success.
- [ ] Hardware-in-loop attendance event appears in Attendly-Web.

Until these checks pass, describe the work as implemented firmware source / CI build, not a physically integrated reader.
