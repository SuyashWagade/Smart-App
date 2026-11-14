#include "state_machine.h"
#include "config.h"
#include "drivers/gate_servo.h"
#include "drivers/motor_driver.h"
#include "drivers/hx711_driver.h"
#include "mqtt_manager.h"

RobotStateMachine stateMachine;

RobotStateMachine::RobotStateMachine() : _currentState(STATE_IDLE), _stateEntryTime(0) {}

void RobotStateMachine::initialize() {
    _currentState = STATE_IDLE;
    _stateEntryTime = millis();
    Serial.println("[STATE MACHINE] Initialized in STATE_IDLE.");
}

RobotState RobotStateMachine::getCurrentState() const {
    return _currentState;
}

const char* RobotStateMachine::getStateString() const {
    switch (_currentState) {
        case STATE_IDLE:           return "IDLE";
        case STATE_NAVIGATING:     return "NAVIGATING";
        case STATE_DETECTING:      return "DETECTING";
        case STATE_SEGREGATING:    return "SEGREGATING";
        case STATE_RETURNING:      return "RETURNING";
        case STATE_FULL:           return "FULL";
        case STATE_ERROR:          return "ERROR";
        case STATE_EMERGENCY_STOP: return "EMERGENCY_STOP";
        default:                   return "UNKNOWN";
    }
}

bool RobotStateMachine::_isTransitionAllowed(RobotState from, RobotState to) const {
    // E-STOP is always permitted from any state
    if (to == STATE_EMERGENCY_STOP) return true;

    // From E-STOP, only transition to IDLE is allowed upon reset
    if (from == STATE_EMERGENCY_STOP) {
        return (to == STATE_IDLE);
    }

    // From FULL, only allowed to IDLE or RETURNING after emptying
    if (from == STATE_FULL) {
        return (to == STATE_IDLE || to == STATE_RETURNING);
    }

    return true;
}

bool RobotStateMachine::transitionTo(RobotState newState, const char* reason) {
    if (_currentState == newState) return true;

    if (!_isTransitionAllowed(_currentState, newState)) {
        Serial.printf("[STATE MACHINE] Transition REJECTED: %s -> %s\n", getStateString(), reason);
        return false;
    }

    Serial.printf("[STATE MACHINE] Transition: %s -> %s (Reason: %s)\n",
                  getStateString(),
                  (newState == STATE_IDLE ? "IDLE" : (newState == STATE_NAVIGATING ? "NAVIGATING" : (newState == STATE_FULL ? "FULL" : "OTHER"))),
                  reason);

    _currentState = newState;
    _stateEntryTime = millis();

    // Side effects on transition
    if (_currentState == STATE_EMERGENCY_STOP || _currentState == STATE_FULL) {
        motorDriver.emergencyStop();
    } else if (_currentState == STATE_NAVIGATING) {
        motorDriver.driveForward();
    } else if (_currentState == STATE_IDLE) {
        motorDriver.stop();
    }

    return true;
}

bool RobotStateMachine::evaluateSafetyLimits(
    float maxBinLevelPct,
    float maxBinWeightKg,
    float obstacleDistCm,
    float batteryPct
) {
    // Safety Rule 1: Emergency Bin Full Interlock (Level >= 90%)
    if (maxBinLevelPct >= THRESHOLD_BIN_FULL_PCT && _currentState != STATE_FULL && _currentState != STATE_EMERGENCY_STOP) {
        transitionTo(STATE_FULL, "Bin level >= 90%");
        mqttManager.publishAlert("BIN_FULL", "CRITICAL", "Bin level capacity >= 90%. Robot movement stopped.", nullptr, maxBinLevelPct, THRESHOLD_BIN_FULL_PCT);
        return false;
    }

    // Safety Rule 2: Max Weight Limit
    if (maxBinWeightKg >= THRESHOLD_BIN_WEIGHT_MAX_KG && _currentState != STATE_FULL && _currentState != STATE_EMERGENCY_STOP) {
        transitionTo(STATE_FULL, "Bin weight limit reached");
        mqttManager.publishAlert("BIN_WEIGHT_LIMIT", "CRITICAL", "Bin weight limit exceeded.", nullptr, maxBinWeightKg, THRESHOLD_BIN_WEIGHT_MAX_KG);
        return false;
    }

    // Safety Rule 3: Forward Obstacle Detection
    if (obstacleDistCm > 0.0f && obstacleDistCm <= THRESHOLD_OBSTACLE_STOP_CM) {
        if (_currentState == STATE_NAVIGATING) {
            motorDriver.stop();
            mqttManager.publishAlert("OBSTACLE_DETECTED", "WARNING", "Path blocked by obstacle.", nullptr, obstacleDistCm, THRESHOLD_OBSTACLE_STOP_CM);
        }
        return false;
    }

    // Safety Rule 4: Low Battery Threshold
    if (batteryPct <= THRESHOLD_LOW_BATTERY_PCT && _currentState == STATE_NAVIGATING) {
        transitionTo(STATE_RETURNING, "Low battery return-to-base");
        mqttManager.publishAlert("LOW_BATTERY", "WARNING", "Battery critical, returning to dock.", nullptr, batteryPct, THRESHOLD_LOW_BATTERY_PCT);
    }

    return true;
}

void RobotStateMachine::handleCommand(const String& action, const String& payloadJson) {
    Serial.printf("[COMMAND DISPATCH] Received: %s\n", action.c_str());

    if (action == "START") {
        if (_currentState != STATE_FULL && _currentState != STATE_EMERGENCY_STOP) {
            transitionTo(STATE_NAVIGATING, "Remote start command");
        }
    } else if (action == "STOP") {
        transitionTo(STATE_IDLE, "Remote stop command");
    } else if (action == "RETURN_TO_BASE") {
        transitionTo(STATE_RETURNING, "Remote return command");
    } else if (action == "EMERGENCY_STOP") {
        transitionTo(STATE_EMERGENCY_STOP, "Remote E-STOP command");
    } else if (action == "RECALIBRATE") {
        loadCell.tare();
        gateServo.rotateToAngle(0);
        transitionTo(STATE_IDLE, "Sensor recalibration");
    } else if (action == "MANUAL_SEGREGATE") {
#ifndef UNIT_TEST
        JsonDocument doc;
        deserializeJson(doc, payloadJson);
        const char* cat = doc["category"] | "YELLOW";
        gateServo.rotateToCategory(String(cat));
#endif
    }
}

