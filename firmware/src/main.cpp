#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecureBearSSL.h>
#include <MFRC522.h>
#include <SPI.h>
#include <ArduinoJson.h>
#include <time.h>
#include <user_interface.h>
#include <string.h>

#if __has_include("secrets.h")
#include "secrets.h"
#else
#include "secrets.example.h"
#endif

// NodeMCU pin map from documentation/RFID_PROTOCOL.md.
// Verify the exact board revision and wiring before powering the reader.
static constexpr uint8_t RFID_SS_PIN = D2;
static constexpr uint8_t RFID_RST_PIN = D1;
static constexpr uint8_t GREEN_LED_PIN = D0;
static constexpr uint8_t ERROR_LED_PIN = LED_BUILTIN; // onboard LED is active-low

static constexpr char FIRMWARE_VERSION[] = "0.1.0";
static constexpr uint32_t WIFI_TIMEOUT_MS = 15000;
static constexpr uint32_t NTP_TIMEOUT_MS = 20000;
static constexpr uint32_t HTTP_TIMEOUT_MS = 8000;
static constexpr uint8_t MAX_ATTEMPTS = 3;

MFRC522 reader(RFID_SS_PIN, RFID_RST_PIN);
BearSSL::WiFiClientSecure tlsClient;
BearSSL::X509List *trustedRoot = nullptr;

enum class ScanResult { Accepted, Rejected, Unconfirmed };

bool configured() {
  return strlen(WIFI_SSID) > 0 &&
         strlen(WIFI_PASSWORD) > 0 &&
         strlen(ATTENDLY_DEVICE_ID) > 0 &&
         strlen(ATTENDLY_DEVICE_TOKEN) >= 40 &&
         strlen(ATTENDLY_ROOT_CA) > 100 &&
         strlen(ATTENDLY_SCAN_URL) > 0;
}

void setErrorLed(bool on) {
  digitalWrite(ERROR_LED_PIN, on ? LOW : HIGH);
}

void successFeedback() {
  for (uint8_t i = 0; i < 3; ++i) {
    digitalWrite(GREEN_LED_PIN, HIGH);
    delay(140);
    digitalWrite(GREEN_LED_PIN, LOW);
    delay(120);
  }
  setErrorLed(false);
}

void rejectionFeedback() {
  digitalWrite(GREEN_LED_PIN, LOW);
  setErrorLed(true);
  delay(900);
  setErrorLed(false);
}

void uncertainFeedback() {
  digitalWrite(GREEN_LED_PIN, LOW);
  for (uint8_t i = 0; i < 4; ++i) {
    setErrorLed(true);
    delay(180);
    setErrorLed(false);
    delay(180);
  }
}

bool connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return true;
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  const uint32_t started = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - started < WIFI_TIMEOUT_MS) {
    delay(250);
    yield();
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print(F("Wi-Fi connected; IP="));
    Serial.println(WiFi.localIP());
    return true;
  }
  Serial.println(F("Wi-Fi unavailable; no attendance success will be shown."));
  return false;
}

bool synchronizeClock() {
  configTime(0, 0, "pool.ntp.org", "time.google.com", "time.cloudflare.com");
  const uint32_t started = millis();
  while (millis() - started < NTP_TIMEOUT_MS) {
    const time_t now = time(nullptr);
    if (now > 1700000000) return true;
    delay(250);
    yield();
  }
  Serial.println(F("NTP time unavailable; refusing to send a stale timestamp."));
  return false;
}

bool isoTimestamp(char *buffer, size_t length) {
  const time_t now = time(nullptr);
  if (now <= 1700000000) return false;
  struct tm utc;
  if (gmtime_r(&now, &utc) == nullptr) return false;
  return strftime(buffer, length, "%Y-%m-%dT%H:%M:%SZ", &utc) > 0;
}

String makeUuid() {
  uint8_t bytes[16];
  for (uint8_t i = 0; i < sizeof(bytes); i += 4) {
    const uint32_t randomWord = os_random();
    bytes[i] = static_cast<uint8_t>(randomWord >> 24);
    bytes[i + 1] = static_cast<uint8_t>(randomWord >> 16);
    bytes[i + 2] = static_cast<uint8_t>(randomWord >> 8);
    bytes[i + 3] = static_cast<uint8_t>(randomWord);
  }
  bytes[6] = static_cast<uint8_t>((bytes[6] & 0x0F) | 0x40);
  bytes[8] = static_cast<uint8_t>((bytes[8] & 0x3F) | 0x80);
  char uuid[37];
  snprintf(uuid, sizeof(uuid),
    "%02x%02x%02x%02x-%02x%02x-%02x%02x-%02x%02x-%02x%02x%02x%02x%02x%02x",
    bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7],
    bytes[8], bytes[9], bytes[10], bytes[11], bytes[12], bytes[13], bytes[14], bytes[15]);
  return String(uuid);
}

String normalizeCardUid() {
  String uid;
  uid.reserve(reader.uid.size * 2);
  for (byte i = 0; i < reader.uid.size; ++i) {
    if (reader.uid.uidByte[i] < 0x10) uid += '0';
    uid += String(reader.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  return uid;
}

ScanResult submitScan(const String &uid, const String &requestId) {
  for (uint8_t attempt = 1; attempt <= MAX_ATTEMPTS; ++attempt) {
    if (!connectWiFi() || !synchronizeClock()) {
      if (attempt < MAX_ATTEMPTS) delay(1000UL * attempt);
      continue;
    }

    char sentAt[32];
    if (!isoTimestamp(sentAt, sizeof(sentAt))) continue;

    JsonDocument payload;
    payload["deviceId"] = ATTENDLY_DEVICE_ID;
    payload["requestId"] = requestId;
    payload["rfidUid"] = uid;
    payload["sentAt"] = sentAt;
    payload["firmwareVersion"] = FIRMWARE_VERSION;
    String body;
    serializeJson(payload, body);

    HTTPClient http;
    http.setTimeout(HTTP_TIMEOUT_MS);
    if (!http.begin(tlsClient, ATTENDLY_SCAN_URL)) {
      Serial.println(F("HTTPS initialization failed."));
      if (attempt < MAX_ATTEMPTS) delay(1000UL * attempt);
      continue;
    }
    http.addHeader(F("Content-Type"), F("application/json"));
    http.addHeader(F("Authorization"), String(F("Bearer ")) + ATTENDLY_DEVICE_TOKEN);
    const int status = http.POST(body);
    const String response = status > 0 ? http.getString() : String();
    http.end();

    JsonDocument result;
    const DeserializationError parseError = deserializeJson(result, response);
    const char *code = parseError ? "UNPARSEABLE_RESPONSE" : (result["code"] | "UNKNOWN_RESULT");
    const bool ok = !parseError && (result["ok"] | false);
    Serial.printf("Scan response: HTTP %d, code=%s, attempt=%u\n", status, code, attempt);

    if (status == 200 && ok &&
        (strcmp(code, "RECORDED_IN") == 0 || strcmp(code, "RECORDED_OUT") == 0)) {
      Serial.println(F("Attendance confirmed by server."));
      return ScanResult::Accepted;
    }

    if (status >= 400 && status < 500 && strcmp(code, "RATE_LIMITED") != 0) {
      Serial.println(F("Scan rejected by server; not retrying this result."));
      return ScanResult::Rejected;
    }

    // Transport errors, 5xx and rate limiting are uncertain/transient.
    // Keep the same UUID for every retry; refresh sentAt on the next attempt.
    if (attempt < MAX_ATTEMPTS) delay(1500UL * attempt);
  }
  Serial.println(F("Attendance result unconfirmed. Never indicate success."));
  return ScanResult::Unconfirmed;
}

void waitForCardRemoval() {
  reader.PICC_HaltA();
  reader.PCD_StopCrypto1();
  const uint32_t started = millis();
  while (millis() - started < 12000) {
    if (!reader.PICC_IsNewCardPresent()) return;
    delay(180);
    yield();
  }
  Serial.println(F("Card removal was not detected within 12 seconds."));
}

void setup() {
  Serial.begin(115200);
  delay(100);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(ERROR_LED_PIN, OUTPUT);
  digitalWrite(GREEN_LED_PIN, LOW);
  setErrorLed(false);

  if (!configured()) {
    Serial.println(F("CONFIGURATION REQUIRED: copy include/secrets.example.h to include/secrets.h and fill local values."));
    setErrorLed(true);
    return;
  }

  trustedRoot = new BearSSL::X509List(ATTENDLY_ROOT_CA);
  tlsClient.setTrustAnchors(trustedRoot);
  tlsClient.setTimeout(HTTP_TIMEOUT_MS);

  SPI.begin();
  reader.PCD_Init();
  Serial.println(F("Attendly RFID reader ready."));
  Serial.println(F("Backend-authoritative mode: only confirmed server responses show success."));
}

void loop() {
  if (!configured()) {
    delay(1000);
    return;
  }
  if (!reader.PICC_IsNewCardPresent() || !reader.PICC_ReadCardSerial()) {
    delay(40);
    return;
  }

  const String uid = normalizeCardUid();
  const String requestId = makeUuid();
  Serial.println(F("Card detected; submitting one idempotent scan request."));

  const ScanResult result = submitScan(uid, requestId);
  if (result == ScanResult::Accepted) successFeedback();
  else if (result == ScanResult::Rejected) rejectionFeedback();
  else uncertainFeedback();

  waitForCardRemoval();
}
