#pragma once

#include <Arduino.h>
#include "config.h"

class UltrasonicDriver {
public:
    UltrasonicDriver() : _lastDistanceCm(100.0f), _lastLevelPct(0.0f) {}

    void initialize() {
        pinMode(PIN_OBSTACLE_TRIG, OUTPUT);
        pinMode(PIN_OBSTACLE_ECHO, INPUT);
        digitalWrite(PIN_OBSTACLE_TRIG, LOW);
        Serial.println("[ULTRASONIC] Sensors initialized.");
    }

    float measureDistanceCm(uint8_t trigPin = PIN_OBSTACLE_TRIG, uint8_t echoPin = PIN_OBSTACLE_ECHO) {
        digitalWrite(trigPin, LOW);
        delayMicroseconds(2);
        digitalWrite(trigPin, HIGH);
        delayMicroseconds(10);
        digitalWrite(trigPin, LOW);

        long duration = pulseIn(echoPin, HIGH, 25000); // 25ms timeout (~4m max)
        if (duration == 0) {
            return 400.0f; // No echo, path clear
        }

        float distance = (duration * 0.0343f) / 2.0f;
        _lastDistanceCm = distance;
        return distance;
    }

    float calculateBinLevelPct(float distanceCm, float binDepthCm = BIN_HEIGHT_TOTAL_CM) {
        // Distance is from lid to waste surface.
        // Full bin = distance ~ 0cm; Empty bin = distance ~ binDepthCm
        float filledHeight = max(0.0f, binDepthCm - distanceCm);
        float pct = (filledHeight / binDepthCm) * 100.0f;
        _lastLevelPct = constrain(pct, 0.0f, 100.0f);
        return _lastLevelPct;
    }

    bool isObstacleAhead() {
        float d = measureDistanceCm(PIN_OBSTACLE_TRIG, PIN_OBSTACLE_ECHO);
        return (d > 0.0f && d <= THRESHOLD_OBSTACLE_STOP_CM);
    }

    float getLastDistanceCm() const { return _lastDistanceCm; }
    float getLastLevelPct() const { return _lastLevelPct; }

private:
    float _lastDistanceCm;
    float _lastLevelPct;
};

extern UltrasonicDriver ultrasonicSensors;

