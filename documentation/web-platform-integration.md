# Web platform and hardware integration boundary

**Last reviewed:** 21 December 2026

## Repositories

| Concern | Repository | Runtime |
|---|---|---|
| Staff UI, Auth, institution data, attendance, reports and device management | [Attendly-Web](https://github.com/Imhamza86/Attendly-Web) | [Vercel deployment](https://attendly-web-imhamza86.vercel.app) |
| ESP8266/RC522 firmware, circuit, hardware tests and project documentation | [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System) | [GitHub Pages project dashboard](https://imhamza86.github.io/RFID-Smart-Attendance-System/) |
| Device scan API and database | Attendly-Web | Supabase Edge Function + Postgres |
| Legacy backend prototype | Hardware repository `backend/` | Google Apps Script/Sheets (not deployed as a public endpoint) |

The repositories remain separate. The hardware dashboard is a preview and is not the staff application. The staff application does not contain firmware source.

## Current device request

The current firmware sends:

- `deviceId`: UUID of the device provisioned in Attendly-Web.
- `requestId`: UUID created once for a physical card presentation; reused for retries.
- `rfidUid`: uppercase hexadecimal UID text.
- `sentAt`: timezone-qualified ISO-8601 timestamp (firmware currently sends UTC with `Z`).
- `firmwareVersion`: firmware semantic version.

Endpoint:

```text
POST https://naueetpouqmhchyepxix.supabase.co/functions/v1/attendance-scan
Authorization: Bearer <one-time-provisioned-device-credential>
Content-Type: application/json
```

The server verifies the per-device credential, device state, timestamp freshness, rate limit, RFID credential fingerprint and attendance transition. The backend determines IN/OUT and event identity. Firmware shows green only for an explicit `ok=true` response with `RECORDED_IN` or `RECORDED_OUT`.

## Credential lifecycle

1. An authorized owner/admin signs in to Attendly-Web with MFA.
2. The admin provisions a device in the Devices workspace and assigns its class.
3. The one-time bearer credential is copied into the local ignored firmware configuration.
4. The credential is never placed in the dashboard, public repository or browser bundle.
5. If the credential is lost or exposed, rotate or revoke it in Attendly-Web and update the device's local configuration.

A real device cannot be provisioned until an institution exists and the authorized onboarding flow is complete.

## Legacy Apps Script contract

The Apps Script v1 API in `documentation/backend-api-contract.md` uses a prototype shared secret and a different payload. It is retained only to preserve the earlier Google Sheets prototype and its 5/5 simulated smoke-test evidence. The current firmware does not call it. Do not combine the Apps Script and Supabase credentials or payloads.

## Release gates

- [x] Separate repository responsibilities documented.
- [x] Firmware request shape aligned to Attendly-Web RFID protocol.
- [x] PlatformIO NodeMCU compile passes in Firmware CI run #2.
- [x] GitHub Pages dashboard deployment workflow passes.
- [ ] Attendly-Web Auth redirect and owner onboarding verified.
- [ ] Device provisioned against a real institution.
- [ ] TLS root CA configured and verified on ESP8266.
- [ ] Physical RC522 read and live scan tested.
- [ ] IN, OUT, duplicate retry, unknown/inactive card, revoked device and daily-limit behavior verified.
- [ ] Accepted events visible in Attendly-Web attendance register.
- [ ] Browser QA completed on both deployed websites.

No integration claim is complete until the device and hosted backend have been exercised together.
