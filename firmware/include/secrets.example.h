#pragma once

// Copy this file to secrets.h and fill it locally. Never commit secrets.h.
// Provision DEVICE_ID and DEVICE_TOKEN in the Attendly-Web Devices workspace.
// The device token is shown only once when a device credential is provisioned.

#define WIFI_SSID ""
#define WIFI_PASSWORD ""

#define ATTENDLY_DEVICE_ID ""
#define ATTENDLY_DEVICE_TOKEN ""

// Supabase project endpoint; this is public routing information, not a secret.
#define ATTENDLY_SCAN_URL "https://naueetpouqmhchyepxix.supabase.co/functions/v1/attendance-scan"

// Paste the PEM certificate for the trusted root CA that validates the Supabase
// endpoint's TLS chain. Do not use setInsecure() or disable certificate checks.
// Keep the PEM in a C string literal, including BEGIN/END lines and newline escapes.
#define ATTENDLY_ROOT_CA ""
