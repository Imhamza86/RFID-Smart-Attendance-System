# Project Status

**Last reviewed:** 21 December 2026  
**Repository:** [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System)  
**Companion web platform:** [Attendly-Web](https://github.com/Imhamza86/Attendly-Web)

## 1. Executive snapshot

This repository owns the RFID hardware/firmware work, hardware documentation, legacy Apps Script prototype and project dashboard. The separate Attendly-Web repository owns the staff application, Supabase database, Auth, attendance engine, reports, device registry and current scan API.

The ESP8266/RC522 firmware source has been implemented in `firmware/`. PlatformIO successfully compiled the NodeMCU target in [Firmware CI run #4](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50664007176). This is a compile result only: the exact board, wiring, TLS root CA, live device credential, physical card reads and hardware-in-loop attendance have not yet been verified.

The dashboard GitHub Pages workflow completed successfully in [deployment run #6](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50470506469). Expected site: [https://imhamza86.github.io/RFID-Smart-Attendance-System/](https://imhamza86.github.io/RFID-Smart-Attendance-System/). Clean-browser visual and responsive QA remains open. The dashboard still uses illustrative preview data and is not connected to either backend.

The original Apps Script backend remains a legacy prototype. Its 5/5 simulated smoke assertions passed, but no public Apps Script web-app endpoint was deployed or tested. The current firmware does not call that v1 API; it targets the Supabase endpoint documented by Attendly-Web.

## 2. Workstream status

| Workstream | Current status | Exit condition |
|---|---|---|
| Project definition, requirements and attendance rules | Documented | Team/owner review |
| Legacy Apps Script source | Implemented in Apps Script project and repository | Retain as prototype history; no current firmware dependency |
| Legacy Google Sheets workspace | Created; headers checked | No real data until privacy/operations approval |
| Legacy backend smoke tests | 5/5 synthetic scenarios passed | Additional legacy tests only if prototype is retained for demonstration |
| Legacy Apps Script HTTPS deployment | Not deployed | Not required for current firmware path |
| Firmware architecture | Updated to match current Supabase device protocol | Physical review against actual components |
| ESP8266 firmware source | Implemented in `firmware/src/main.cpp` | Review and test on actual board |
| Firmware compile | **Passed** in Firmware CI run #4 | Keep CI green on future changes |
| Local device configuration | Template provided; local `secrets.h` not committed | Fill with provisioned device ID/token, Wi-Fi and verified TLS root CA |
| Physical circuit | Not verified | Inspect board/modules and validate safe wiring |
| RC522 card read | Not physically verified | Demonstrate stable UID reads |
| Live device-to-Supabase request | Not verified | Provision device in Attendly-Web and send a real test scan |
| Hardware-in-loop attendance | Not performed | IN/OUT/rejection behavior verified against live web register |
| Dashboard source | React/Vite dashboard preview implemented | Responsive, accessibility and browser QA |
| GitHub Pages deployment | Workflow run #6 completed successfully | Open URL and verify clean-browser rendering |
| Submission evidence | Incomplete | Capture honest firmware build, dashboard and physical test evidence |

## 3. Verified milestones

- [x] Requirements, attendance rules, data design and legacy backend architecture documented.
- [x] Apps Script source copied to the project and configured using private Script Properties.
- [x] Google Sheets Students and Attendance tabs created and headers checked.
- [x] Five synthetic Apps Script smoke scenarios passed (first IN, idempotent retry, OUT, daily limit and unknown card).
- [x] React/Vite project dashboard implemented under `web/`.
- [x] GitHub Actions dashboard build and Pages deployment workflow completed successfully in run #5.
- [x] ESP8266 PlatformIO project created with pinned toolchain and library versions.
- [x] Firmware source implements RC522 UID capture, UUID idempotency, NTP timestamp, per-device bearer authentication, TLS trust-anchor requirement, bounded retries and server-confirmed feedback.
- [x] Firmware CI compiled the NodeMCU target successfully in run #2.
- [x] README and API docs distinguish the hardware repository from Attendly-Web and label Apps Script v1 as legacy.

## 4. Current firmware contract

The current firmware posts to:

```text
https://naueetpouqmhchyepxix.supabase.co/functions/v1/attendance-scan
```

It sends the provisioned device UUID, one request UUID per physical presentation, normalized RFID UID, UTC ISO-8601 timestamp and firmware version. Authentication is a unique per-device bearer credential. The Supabase backend is authoritative for student lookup and attendance state.

See:
- [Firmware setup](../firmware/README.md)
- [Firmware architecture](firmware-architecture.md)
- [Attendly-Web RFID protocol](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/RFID_PROTOCOL.md)

The legacy `backend-api-contract.md` describes Apps Script v1 only. It is not used by current firmware.

## 5. Remaining work before a real hardware demonstration

1. Inspect the exact NodeMCU and RC522 board revisions.
2. Confirm safe 3.3V power, ground, SPI pinout, LED resistor and power budget.
3. Obtain/verify the correct root CA certificate for the live Supabase endpoint; keep it in local ignored configuration.
4. Complete Attendly-Web Auth and institution onboarding so a device can be provisioned.
5. Provision a device and store its one-time bearer credential in local `firmware/include/secrets.h`.
6. Flash the firmware and inspect serial output.
7. Test known/unknown cards, leading-zero UID, IN/OUT, daily limit, revoked device, Wi-Fi loss, NTP failure, invalid TLS and uncertain retry.
8. Verify that a retried scan uses the same request ID and never creates duplicate attendance.
9. Verify the accepted events in the Attendly-Web attendance register.
10. Open the GitHub Pages dashboard in a clean browser and complete responsive/keyboard QA.
11. Capture genuine photos/videos and logs only after the physical checks pass.

## 6. Cross-repository boundary

- **Attendly-Web:** [GitHub repository](https://github.com/Imhamza86/Attendly-Web) · [Vercel deployment](https://attendly-web-imhamza86.vercel.app) · [Roadmap](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/ROADMAP.md) · [RFID protocol](https://github.com/Imhamza86/Attendly-Web/blob/main/docs/RFID_PROTOCOL.md)
- **Hardware repository:** [GitHub repository](https://github.com/Imhamza86/RFID-Smart-Attendance-System) · [GitHub Pages dashboard](https://imhamza86.github.io/RFID-Smart-Attendance-System/)

Do not duplicate the web application or its database schema in this repository. Do not place Supabase service-role keys, Edge Function secrets or user credentials in firmware or the dashboard.

## 7. Reporting rules

- **Designed:** architecture/documentation exists.
- **Implemented:** source code exists.
- **Build-verified:** automated compile completed successfully.
- **Deployed:** provider reports a successful deployment.
- **Live-verified:** a real request or page was opened and checked.
- **Integrated:** connected components were exercised together.
- **Hardware-verified:** the actual board and peripherals were physically tested.

A successful compile is not a hardware test; a successful Pages workflow is not visual QA; a simulated Apps Script test is not a live device integration.
