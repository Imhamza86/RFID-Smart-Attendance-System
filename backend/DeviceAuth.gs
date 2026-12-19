function authorizeDevice_(request, config) {
  if (request.apiKey !== config.sharedSecret) {
    return { ok: false, code: "AUTH_FAILED", message: "Device authentication failed." };
  }

  if (config.allowedDeviceIds.indexOf(request.deviceId) === -1) {
    return { ok: false, code: "DEVICE_NOT_REGISTERED", message: "This device is not registered." };
  }

  return { ok: true };
}
