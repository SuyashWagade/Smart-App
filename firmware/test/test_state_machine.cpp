#ifdef UNIT_TEST

#include <unity.h>
#include "state_machine.h"
#include "config.h"

// Mock dependencies
MotorDriver motorDriver;
LoadCellDriver loadCell;
GateServoDriver gateServo;
MQTTManager mqttManager;

void setUp(void) {
    stateMachine.initialize();
}

void tearDown(void) {}

void test_initial_state_is_idle(void) {
    TEST_ASSERT_EQUAL(STATE_IDLE, stateMachine.getCurrentState());
    TEST_ASSERT_EQUAL_STRING("IDLE", stateMachine.getStateString());
}

void test_transition_to_navigating(void) {
    bool ok = stateMachine.transitionTo(STATE_NAVIGATING, "Start");
    TEST_ASSERT_TRUE(ok);
    TEST_ASSERT_EQUAL(STATE_NAVIGATING, stateMachine.getCurrentState());
}

void test_bin_full_interlock_triggers(void) {
    stateMachine.transitionTo(STATE_NAVIGATING, "Start");
    
    // Level 92% >= 90%
    bool safe = stateMachine.evaluateSafetyLimits(92.0f, 2.0f, 100.0f, 80.0f);
    TEST_ASSERT_FALSE(safe);
    TEST_ASSERT_EQUAL(STATE_FULL, stateMachine.getCurrentState());
}

void test_emergency_stop_overrides_any_state(void) {
    stateMachine.transitionTo(STATE_NAVIGATING, "Start");
    stateMachine.handleCommand("EMERGENCY_STOP", "{}");
    TEST_ASSERT_EQUAL(STATE_EMERGENCY_STOP, stateMachine.getCurrentState());
}

void test_cannot_navigate_from_estop_without_reset(void) {
    stateMachine.transitionTo(STATE_EMERGENCY_STOP, "E-Stop");
    bool ok = stateMachine.transitionTo(STATE_NAVIGATING, "Attempt to start");
    TEST_ASSERT_FALSE(ok);
    TEST_ASSERT_EQUAL(STATE_EMERGENCY_STOP, stateMachine.getCurrentState());
}

int main(int argc, char **argv) {
    UNITY_BEGIN();
    RUN_TEST(test_initial_state_is_idle);
    RUN_TEST(test_transition_to_navigating);
    RUN_TEST(test_bin_full_interlock_triggers);
    RUN_TEST(test_emergency_stop_overrides_any_state);
    RUN_TEST(test_cannot_navigate_from_estop_without_reset);
    return UNITY_END();
}

#endif

