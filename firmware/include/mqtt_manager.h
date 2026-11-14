#pragma once

#include <Arduino.h>
#include "config.h"

#ifndef UNIT_TEST
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#endif

class MQTTManager {
public:
    MQTTManager();

    void initialize();
    void update();

    bool isConnected();
    void publishTelemetry(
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
    );

    void publishAlert(
        const char* alertType,
        const char* severity,
        const char* message,
        const char* binCategory = nullptr,
        float currentVal = 0.0f,
        float thresholdVal = 0.0f
    );

    void publishCommandAck(const char* cmdId, const char* action, const char* status);

private:
#ifndef UNIT_TEST
    WiFiClient _wifiClient;
    PubSubClient _mqttClient;
#endif
    unsigned long _lastReconnectAttempt;
    unsigned long _lastTelemetryPublish;

    void _connectWiFi();
    void _connectMQTT();
    static void _mqttCallback(char* topic, byte* payload, unsigned int length);
};

extern MQTTManager mqttManager;

