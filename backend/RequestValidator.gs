function validateRequest_(request) {
  if (!request || typeof request !== "object" || Array.isArray(request)) {
    return { ok: false, code: "INVALID_REQUEST", message: "A valid JSON request object is required." };
  }

  var required = ["apiVersion", "apiKey", "requestId", "deviceId", "rfidUid"];
  for (var i = 0; i < required.length; i++) {
    var field = required[i];
    if (typeof request[field] !== "string" || !request[field].trim()) {
      return { ok: false, code: "INVALID_REQUEST", message: "Required string field is missing or invalid: " + field };
    }
  }

  if (request.apiVersion !== "1.0") {
    return { ok: false, code: "UNSUPPORTED_VERSION", message: "This API version is not supported." };
  }

  if (request.apiKey.length > 256 ||
      request.requestId.length > 100 ||
      request.deviceId.length > 32 ||
      request.rfidUid.length > 32) {
    return { ok: false, code: "INVALID_REQUEST", message: "One or more fields exceed the allowed length." };
  }

  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(request.deviceId)) {
    return { ok: false, code: "INVALID_REQUEST", message: "Device ID format is invalid." };
  }

  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{7,99}$/.test(request.requestId)) {
    return { ok: false, code: "INVALID_REQUEST", message: "Request ID format is invalid." };
  }

  var normalizedUid = normalizeUid_(request.rfidUid);
  if (!/^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/.test(normalizedUid)) {
    return { ok: false, code: "INVALID_REQUEST", message: "RFID UID must be 4, 7, or 10 bytes of hexadecimal text." };
  }

  request.rfidUid = normalizedUid;
  request.deviceId = request.deviceId.trim();
  request.requestId = request.requestId.trim();
  return { ok: true };
}

function normalizeUid_(uid) {
  return String(uid || "").replace(/[\s:-]/g, "").toUpperCase();
}

function errorResponse_(code, message, requestId) {
  return {
    ok: false,
    code: code,
    message: message,
    requestId: requestId || null
  };
}

function successResponse_(event) {
  var code = event.eventType === "IN" ? "RECORDED_IN" : "RECORDED_OUT";
  return {
    ok: true,
    code: code,
    message: event.eventType + " attendance recorded",
    requestId: event.requestId,
    eventId: event.eventId,
    eventType: event.eventType,
    serverTimestamp: event.serverTimestamp
  };
}
