#include "mqtt_manager.h"
#include "state_machine.h"

MQTTManager mqttManager;

MQTTManager::MQTTManager()
    : _lastReconnectAttempt(0), _lastTelemetryPublish(0)
#ifndef UNIT_TEST
    , _mqttClient(_wifiClient)
#endif
{}

void MQTTManager::initialize() {
#ifndef UNIT_TEST
    _connectWiFi();
    _mqttClient.setServer(MQTT_BROKER_HOST, MQTT_BROKER_PORT);
    _mqttClient.setCallback(_mqttCallback);
    _mqttClient.setBufferSize(1024); // Large buffer for JSON telemetry
#endif
    Serial.println("[MQTT] MQTT Manager initialized.");
}

void MQTTManager::update() {
#ifndef UNIT_TEST
    if (WiFi.status() != WL_CONNECTED) {
        if (millis() - _lastReconnectAttempt > WIFI_RECONNECT_MS) {
            _lastReconnectAttempt = millis();
            _connectWiFi();
        }
        return;
    }

    if (!_mqttClient.connected()) {
        if (millis() - _lastReconnectAttempt > 5000) {
            _lastReconnectAttempt = millis();
            _connectMQTT();
        }
    } else {
        _mqttClient.loop();
    }
#endif
}

bool MQTTManager::isConnected() {
#ifndef UNIT_TEST
    return _mqttClient.connected();
#else
    return true;
#endif
}

void MQTTManager::_connectWiFi() {
#ifndef UNIT_TEST
    Serial.printf("[WIFI] Connecting to SSID: %s\n", WIFI_SSID);
    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
#endif
}

void MQTTManager::_connectMQTT() {
#ifndef UNIT_TEST
    String clientId = "ESP32_" + String(DEVICE_ID);
    String willTopic = "medwaste/v1/" + String(DEVICE_ID) + "/status";
    const char* willMessage = "{\"status\":\"OFFLINE\"}";

    Serial.printf("[MQTT] Connecting to broker %s:%d...\n", MQTT_BROKER_HOST, MQTT_BROKER_PORT);
    if (_mqttClient.connect(clientId.c_str(), willTopic.c_str(), 1, true, willMessage)) {
        Serial.println("[MQTT] Connected successfully.");
        // Subscribe to commands
        String cmdTopic = "medwaste/v1/" + String(DEVICE_ID) + "/command";
        _mqttClient.subscribe(cmdTopic.c_str(), 1);
        Serial.printf("[MQTT] Subscribed to %s\n", cmdTopic.c_str());

        // Publish Online Status (LWT cleared)
        String onlinePayload = "{\"device_id\":\"" + String(DEVICE_ID) + "\",\"status\":\"ONLINE\",\"version\":\"" + String(FIRMWARE_VERSION) + "\"}";
        _mqttClient.publish(willTopic.c_str(), onlinePayload.c_str(), true);
    }
#endif
}

void MQTTManager::_mqttCallback(char* topic, byte* payload, unsigned int length) {
#ifndef UNIT_TEST
    char buffer[512];
    if (length >= sizeof(buffer)) length = sizeof(buffer) - 1;
    memcpy(buffer, payload, length);
    buffer[length] = '\0';

    Serial.printf("[MQTT RX] %s -> %s\n", topic, buffer);

    JsonDocument doc;
    DeserializationError error = deserializeJson(doc, buffer);
    if (!error) {
        const char* action = doc["action"] | "";
        const char* cmdId = doc["command_id"] | "";
        String payloadStr;
        serializeJson(doc["payload"], payloadStr);

        stateMachine.handleCommand(String(action), payloadStr);
        mqttManager.publishCommandAck(cmdId, action, "EXECUTED");
    }
#endif
}

void MQTTManager::publishTelemetry(
    const char* stateStr,
    float batteryPct,
    double lat,
    double lon,
    float speedMps,
    bool obstacleDetected,
    float yellowLvl, float yellowWt,
    float redLvl,    float redWt,
    float whiteLvl,  float whiteWt,
    float blueLvl,   float blueWt
) {
#ifndef UNIT_TEST
    if (!isConnected()) return;

    JsonDocument doc;
    doc["device_id"] = DEVICE_ID;
    doc["timestamp"] = millis(); // UTC synced via NTP in prod
    doc["state"] = stateStr;
    doc["battery_pct"] = round(batteryPct * 10.0f) / 10.0f;
    doc["lat"] = lat;
    doc["lon"] = lon;
    doc["speed_mps"] = speedMps;
    doc["obstacle_detected"] = obstacleDetected;

    JsonArray bins = doc["bins"].to<JsonArray>();

    auto addBin = [&](const char* cat, float lvl, float wt) {
        JsonObject b = bins.add<JsonObject>();
        b["category"] = cat;
        b["level_pct"] = round(lvl * 10.0f) / 10.0f;
        b["weight_kg"] = round(wt * 100.0f) / 100.0f;
        b["status"] = (lvl >= THRESHOLD_BIN_FULL_PCT) ? "FULL" : ((lvl >= 75.0f) ? "WARNING" : "OK");
    };

    addBin("YELLOW", yellowLvl, yellowWt);
    addBin("RED", redLvl, redWt);
    addBin("WHITE", whiteLvl, whiteWt);
    addBin("BLUE", blueLvl, blueWt);

    String output;
    serializeJson(doc, output);

    String topic = "medwaste/v1/" + String(DEVICE_ID) + "/telemetry";
    _mqttClient.publish(topic.c_str(), output.c_str(), false);
#endif
}

void MQTTManager::publishAlert(
    const char* alertType,
    const char* severity,
    const char* message,
    const char* binCategory,
    float currentVal,
    float thresholdVal
) {
#ifndef UNIT_TEST
    if (!isConnected()) return;

    JsonDocument doc;
    doc["device_id"] = DEVICE_ID;
    doc["alert_type"] = alertType;
    doc["severity"] = severity;
    doc["message"] = message;
    if (binCategory) doc["bin_category"] = binCategory;
    doc["current_value"] = currentVal;
    doc["threshold_value"] = thresholdVal;
    doc["timestamp"] = millis();

    String output;
    serializeJson(doc, output);

    String topic = "medwaste/v1/" + String(DEVICE_ID) + "/alert";
    _mqttClient.publish(topic.c_str(), output.c_str(), true);
#endif
}

void MQTTManager::publishCommandAck(const char* cmdId, const char* action, const char* status) {
#ifndef UNIT_TEST
    if (!isConnected()) return;

    JsonDocument doc;
    doc["command_id"] = cmdId;
    doc["device_id"] = DEVICE_ID;
    doc["action"] = action;
    doc["status"] = status;

    String output;
    serializeJson(doc, output);

    String topic = "medwaste/v1/" + String(DEVICE_ID) + "/command/ack";
    _mqttClient.publish(topic.c_str(), output.c_str(), false);
#endif
}

