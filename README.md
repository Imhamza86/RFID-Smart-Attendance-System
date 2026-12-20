# RFID Smart Attendance System

![Project](https://img.shields.io/badge/project-academic%20prototype-blue)
![Controller](https://img.shields.io/badge/controller-ESP8266-informational)
[![Firmware CI](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/workflows/firmware.yml/badge.svg?branch=main)](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/workflows/firmware.yml)
[![Website deployment](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions)

An academic RFID attendance project with a separate hardware/firmware repository and a companion web platform. This repository owns the ESP8266 + RC522 firmware, hardware documentation, legacy Apps Script prototype and a project dashboard preview.

> **Status — 21 December 2026:** the ESP8266 firmware source has been added and the PlatformIO NodeMCU build passed in [Firmware CI run #2](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50664007176). The dashboard's GitHub Pages deployment workflow also completed successfully in [run #5](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50470506469). The physical board, TLS trust configuration, real reader scans and hardware-in-loop integration have **not** yet been verified. The legacy Apps Script backend passed 5/5 simulated smoke tests, but its public endpoint was not deployed.

## Two separate repositories, one project

| Repository | Owns | Deployment |
|---|---|---|
| [Attendly-Web](https://github.com/Imhamza86/Attendly-Web) | Staff web app, Supabase database, Auth, attendance engine, reports, device registry and scan API | [Vercel deployment](https://attendly-web-imhamza86.vercel.app) |
| **This repository** | ESP8266/RC522 firmware, circuit and component documentation, hardware validation, legacy backend prototype and project dashboard | [GitHub Pages dashboard](https://imhamza86.github.io/RFID-Smart-Attendance-System/) |

They are maintained, tested and deployed independently. The hardware website is a project dashboard/preview; it is not the staff application, device API or live attendance database.

## Current target architecture

```text
RFID card
   ↓
RC522 reader
   ↓ SPI
ESP8266 NodeMCU firmware
   ↓ HTTPS + per-device bearer token
Attendly-Web / Supabase attendance-scan Edge Function
   ↓
Supabase Postgres (tenant-scoped, idempotent attendance)
   ↓
Attendly-Web staff workspace and reports
```

The current firmware targets the device contract in [Attendly-Web's RFID protocol](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/RFID_PROTOCOL.md). It sends the provisioned device UUID, request UUID, normalized card UID, UTC timestamp and firmware version. The backend derives the student, institution, attendance date and IN/OUT event. A green success indication is permitted only after a server-confirmed response.

### Legacy Apps Script prototype

The earlier ESP8266 → Google Apps Script → Google Sheets design remains in this repository as a documented prototype and test artifact. Its v1 shared-secret payload is **not** the contract used by the new firmware. Do not deploy both backends as if they were one system, and do not point the current firmware at the old Apps Script endpoint.

The original Apps Script `doPost` smoke test passed 5/5 scenarios in the Apps Script editor. It did not test a deployed HTTPS endpoint or physical hardware.

## Repository structure

```text
.
├── backend/                 # Legacy Google Apps Script prototype
├── documentation/           # Requirements, decisions, API history and QA
├── firmware/                # PlatformIO ESP8266 firmware
│   ├── include/
│   │   └── secrets.example.h
│   ├── src/main.cpp
│   └── platformio.ini
├── hardware/                # Equipment inventory and circuit evidence
└── web/                     # Separate project dashboard preview (React/Vite)
```

## Firmware build

Requirements: PlatformIO Core. From the repository root:

```bash
cd firmware
pio run
```

The same build runs in GitHub Actions. See [firmware setup](firmware/README.md) for local configuration, TLS trust-anchor requirements, the proposed pin map and verification checklist.

**Never commit** `firmware/include/secrets.h`, Wi-Fi credentials, per-device bearer credentials, private TLS material, student data or real card UIDs. Provision a device in Attendly-Web and enter its one-time credential only in the ignored local secrets header.

## Dashboard website

The project dashboard is built from `web/` and published through GitHub Pages:

- [Open dashboard](https://imhamza86.github.io/RFID-Smart-Attendance-System/)
- [Dashboard source and local setup](web/README.md)
- [Website deployment and QA guide](documentation/website-deployment.md)

The dashboard contains illustrative preview data and local-only interactions. It is not connected to Supabase or the Apps Script prototype and must not be described as live attendance data.

## Hardware safety and validation

- RC522 supply is **3.3V only**; never connect VCC to 5V.
- Confirm the exact NodeMCU and RC522 revisions before wiring.
- Use suitable series resistors for bare LEDs.
- Confirm LCD backpack logic levels before connecting I2C.
- Do not drive an unknown buzzer directly from a GPIO; inspect current requirements and use a driver transistor where needed.
- Keep common ground and verify the power budget.
- TLS certificate validation is required. The firmware has no insecure-TLS fallback.

See [hardware equipment inventory](hardware/equipment-inventory.md), [firmware architecture](documentation/firmware-architecture.md), [RFID protocol](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/RFID_PROTOCOL.md) and [project status](documentation/project-status.md).

## Verified versus pending

| Workstream | Evidence/status |
|---|---|
| Apps Script prototype logic | 5/5 synthetic smoke assertions passed; no public endpoint deployment |
| Firmware source | Implemented in this branch |
| Firmware compile | PlatformIO NodeMCU build passed in Firmware CI run #2 |
| GitHub Pages workflow | Deployment job passed in run #5; clean-browser visual QA still pending |
| Actual board and wiring | Not physically verified |
| RC522 card reads | Not verified on physical hardware |
| TLS root certificate | Must be configured and verified against the live endpoint |
| Device provisioning and scan | Requires an onboarded Attendly institution and one-time device credential |
| Hardware-in-loop attendance | Not yet performed |

## Project documentation

- [Project status](documentation/project-status.md)
- [Firmware architecture](documentation/firmware-architecture.md)
- [Firmware setup](firmware/README.md)
- [Legacy Apps Script API contract](documentation/backend-api-contract.md)
- [Backend deployment guide](backend/DEPLOYMENT.md)
- [Backend smoke-test report](documentation/backend-smoke-test-report.md)
- [Website deployment and QA](documentation/website-deployment.md)
- [Cross-repository integration notes](documentation/web-platform-integration.md)

## Security and privacy

This is an academic prototype, not a security certification. RFID UIDs are cloneable identifiers, ESP8266 flash can be physically extracted, and real attendance processing must be authorized by the server. Use synthetic records for demonstrations. Keep private credentials out of Git and public screenshots.

## License

No open-source license has been selected. All rights remain with the applicable copyright holders until a license is added.
