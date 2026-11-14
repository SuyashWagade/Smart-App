#pragma once

#include <Arduino.h>
#include "config.h"

class MotorDriver {
public:
    MotorDriver() : _currentSpeed(MOTOR_DEFAULT_SPEED), _isMoving(false) {}

    void initialize() {
        pinMode(MOTOR_L_PWM_PIN, OUTPUT);
        pinMode(MOTOR_R_PWM_PIN, OUTPUT);
        emergencyStop();
        Serial.println("[MOTOR] L298N Differential Drive initialized.");
    }

    void driveForward(uint8_t speed = MOTOR_DEFAULT_SPEED) {
        _currentSpeed = speed;
        _isMoving = true;
        analogWrite(MOTOR_L_PWM_PIN, _currentSpeed);
        analogWrite(MOTOR_R_PWM_PIN, _currentSpeed);
    }

    void turnLeft(uint8_t speed = 120) {
        _isMoving = true;
        analogWrite(MOTOR_L_PWM_PIN, 0);
        analogWrite(MOTOR_R_PWM_PIN, speed);
    }

    void turnRight(uint8_t speed = 120) {
        _isMoving = true;
        analogWrite(MOTOR_L_PWM_PIN, speed);
        analogWrite(MOTOR_R_PWM_PIN, 0);
    }

    void stop() {
        _isMoving = false;
        analogWrite(MOTOR_L_PWM_PIN, 0);
        analogWrite(MOTOR_R_PWM_PIN, 0);
    }

    void emergencyStop() {
        stop();
        Serial.println("[MOTOR] EMERGENCY STOP ENGAGED: Motor PWM cut to 0.");
    }

    bool isMoving() const { return _isMoving; }
    uint8_t getSpeed() const { return _currentSpeed; }

private:
    uint8_t _currentSpeed;
    bool _isMoving;
};

extern MotorDriver motorDriver;

