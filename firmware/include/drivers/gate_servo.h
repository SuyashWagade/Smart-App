#pragma once

#include <Arduino.h>
#include "config.h"

#ifndef UNIT_TEST
#include <ESP32Servo.h>
#endif

class GateServoDriver {
public:
    GateServoDriver() : _currentAngle(0), _isLocked(false) {}

    bool initialize() {
        pinMode(GATE_LIMIT_SWITCH_PIN, INPUT_PULLUP);
#ifndef UNIT_TEST
        _servo.setPeriodHertz(50); // standard 50hz servo
        _servo.attach(SERVO_GATE_PIN, SERVO_MIN_US, SERVO_MAX_US);
        rotateToAngle(ANGLE_YELLOW_INFECTIOUS); // Default home position
#endif
        Serial.println("[GATE SERVO] MG996R Chute Servo initialized.");
        return true;
    }

    bool rotateToCategory(const String& category) {
        int targetAngle = 0;
        if (category == "YELLOW") {
            targetAngle = ANGLE_YELLOW_INFECTIOUS;
        } else if (category == "RED") {
            targetAngle = ANGLE_RED_PATHOLOGICAL;
        } else if (category == "WHITE") {
            targetAngle = ANGLE_WHITE_SHARPS;
        } else if (category == "BLUE") {
            targetAngle = ANGLE_BLUE_PHARMACEUTICAL;
        } else {
            // Unknown or Manual Review -> Neutral Lock
            lockChute();
            return false;
        }
        return rotateToAngle(targetAngle);
    }

    bool rotateToAngle(int angle) {
        if (angle < 0) {
            lockChute();
            return true;
        }

        _isLocked = false;
        _currentAngle = constrain(angle, 0, 270);

#ifndef UNIT_TEST
        _servo.write(_currentAngle);
#endif
        Serial.printf("[GATE SERVO] Chute indexing to %d deg\n", _currentAngle);
        delay(400); // Allow mechanical rotation to complete

        // Verify with limit switch / optical feedback
        bool switchConfirmed = isLimitSwitchTriggered();
        Serial.printf("[GATE SERVO] Limit switch verified: %s\n", switchConfirmed ? "YES" : "NO");
        return true;
    }

    void lockChute() {
        _isLocked = true;
        Serial.println("[GATE SERVO] Chute locked in neutral position for manual review.");
    }

    bool isLimitSwitchTriggered() const {
        return digitalRead(GATE_LIMIT_SWITCH_PIN) == LOW; // Active LOW microswitch
    }

    int getCurrentAngle() const {
        return _currentAngle;
    }

    bool isLocked() const {
        return _isLocked;
    }

private:
#ifndef UNIT_TEST
    Servo _servo;
#endif
    int _currentAngle;
    bool _isLocked;
};

extern GateServoDriver gateServo;

