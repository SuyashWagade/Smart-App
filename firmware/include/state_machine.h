#pragma once

#include <Arduino.h>

enum RobotState {
    STATE_IDLE,
    STATE_NAVIGATING,
    STATE_DETECTING,
    STATE_SEGREGATING,
    STATE_RETURNING,
    STATE_FULL,
    STATE_ERROR,
    STATE_EMERGENCY_STOP
};

class RobotStateMachine {
public:
    RobotStateMachine();

    void initialize();
    RobotState getCurrentState() const;
    const char* getStateString() const;

    // State Transition Requests
    bool transitionTo(RobotState newState, const char* reason = "");

    // Safety Invariants Check
    bool evaluateSafetyLimits(
        float maxBinLevelPct,
        float maxBinWeightKg,
        float obstacleDistCm,
        float batteryPct
    );

    // Operator & Remote Commands
    void handleCommand(const String& action, const String& payloadJson);

private:
    RobotState _currentState;
    unsigned long _stateEntryTime;
    bool _isTransitionAllowed(RobotState from, RobotState to) const;
};

extern RobotStateMachine stateMachine;

