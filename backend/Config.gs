/**
 * Required Script Properties:
 *   SPREADSHEET_ID       Google Sheets workbook ID
 *   API_SHARED_SECRET   Prototype device/backend shared secret
 *   ALLOWED_DEVICE_IDS  Comma-separated device IDs, e.g. NODE01
 *
 * Never place real values in this source file or commit them to Git.
 */

function getBackendConfig_() {
  var properties = PropertiesService.getScriptProperties();
  var spreadsheetId = String(properties.getProperty("SPREADSHEET_ID") || "").trim();
  var sharedSecret = String(properties.getProperty("API_SHARED_SECRET") || "");
  var allowedRaw = String(properties.getProperty("ALLOWED_DEVICE_IDS") || "");

  if (!spreadsheetId || !sharedSecret || !allowedRaw.trim()) {
    throw new Error("Required backend Script Properties are not configured");
  }

  var allowedDeviceIds = allowedRaw
    .split(",")
    .map(function (value) { return value.trim(); })
    .filter(function (value) { return value.length > 0; });

  if (allowedDeviceIds.length === 0) {
    throw new Error("No allowed device IDs configured");
  }

  return {
    spreadsheetId: spreadsheetId,
    sharedSecret: sharedSecret,
    allowedDeviceIds: allowedDeviceIds,
    apiVersion: "1.0",
    timeZone: Session.getScriptTimeZone()
  };
}
