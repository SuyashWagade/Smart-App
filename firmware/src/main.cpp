#include <Arduino.h>
#include "config.h"
#include "state_machine.h"
#include "mqtt_manager.h"
#include "drivers/camera_driver.h"
#include "drivers/gate_servo.h"
#include "drivers/hx711_driver.h"
#include "drivers/ultrasonic_driver.h"
#include "drivers/motor_driver.h"
#include "drivers/gps_driver.h"

// Instantiate drivers
CameraDriver cameraDriver;
GateServoDriver gateServo;
LoadCellDriver loadCell;
UltrasonicDriver ultrasonicSensors;
MotorDriver motorDriver;
GPSDriver gpsDriver;

// Task Handles for FreeRTOS Dual-Core Execution
TaskHandle_t TaskNetworkHandle;
TaskHandle_t TaskControlHandle;

// Shared sensor values (thread-safe reads)
volatile float g_batteryPct = 95.0f;
volatile float g_yellowLvl = 15.0f, g_yellowWt = 0.5f;
volatile float g_redLvl = 10.0f,    g_redWt = 0.3f;
volatile float g_whiteLvl = 25.0f,  g_whiteWt = 1.1f;
volatile float g_blueLvl = 18.0f,   g_blueWt = 0.7f;
volatile bool  g_obstacleAhead = false;

// Core 0: Network & Camera Server Task
void TaskNetworkCode(void* pvParameters) {
    Serial.println("[FreeRTOS Core 0] Network, MQTT & Camera Web Server task active.");
    
    // Start camera HTTP server on port 80
    cameraDriver.startHttpServer();

    for (;;) {
        mqttManager.update();
        vTaskDelay(pdMS_TO_TICKS(10)); // Yield to FreeRTOS scheduler
    }
}

// Core 1: Robotics Control & Sensor Loop Task
void TaskControlCode(void* pvParameters) {
    Serial.println("[FreeRTOS Core 1] Sensor read, Gate & Motion control task active.");

    unsigned long lastTelemetryTime = 0;

    for (;;) {
        // 1. Update GPS
        gpsDriver.update();

        // 2. Measure Obstacle Distance
        float obstacleDist = ultrasonicSensors.measureDistanceCm();
        g_obstacleAhead = (obstacleDist > 0.0f && obstacleDist <= THRESHOLD_OBSTACLE_STOP_CM);

        // 3. Read Load Cell
        float currentWeight = loadCell.readWeightKg(2);
        g_whiteWt = currentWeight; // Primary test bin

        // 4. Evaluate Safety Interlocks
        float maxBinLevel = max(max(g_yellowLvl, g_redLvl), max(g_whiteLvl, g_blueLvl));
        float maxBinWeight = max(max(g_yellowWt, g_redWt), max(g_whiteWt, g_blueWt));

        stateMachine.evaluateSafetyLimits(
            maxBinLevel,
            maxBinWeight,
            obstacleDist,
            g_batteryPct
        );

        // 5. Check Hardware Serial Commands from Python Edge AI Node
        if (Serial.available()) {
            String line = Serial.readStringUntil('\n');
            line.trim();
            if (line.startsWith("CMD:SEGREGATE")) {
                // Parse: CMD:SEGREGATE,CAT:<CAT>,ANG:<ANG>,EVT:<UUID>
                int catIdx = line.indexOf("CAT:");
                int angIdx = line.indexOf("ANG:");
                if (catIdx != -1 && angIdx != -1) {
                    String cat = line.substring(catIdx + 4, line.indexOf(',', catIdx));
                    int angle = line.substring(angIdx + 4, line.indexOf(',', angIdx)).toInt();

                    stateMachine.transitionTo(STATE_SEGREGATING, "AI waste segregation triggered");
                    gateServo.rotateToAngle(angle);

                    // Update bin metrics simulation
                    if (cat == "WHITE") {
                        g_whiteLvl = min(100.0f, g_whiteLvl + 4.0f);
                    } else if (cat == "YELLOW") {
                        g_yellowLvl = min(100.0f, g_yellowLvl + 3.5f);
                    }
                    delay(500);
                    stateMachine.transitionTo(STATE_NAVIGATING, "Segregation completed");
                }
            } else if (line.startsWith("CMD:ESTOP")) {
                stateMachine.transitionTo(STATE_EMERGENCY_STOP, "Physical UART E-STOP");
            }
        }

        // 6. Periodic Telemetry Publish
        if (millis() - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
            lastTelemetryTime = millis();
            mqttManager.publishTelemetry(
                stateMachine.getStateString(),
                g_batteryPct,
                gpsDriver.getLatitude(),
                gpsDriver.getLongitude(),
                gpsDriver.getSpeedMps(),
                g_obstacleAhead,
                g_yellowLvl, g_yellowWt,
                g_redLvl,    g_redWt,
                g_whiteLvl,  g_whiteWt,
                g_blueLvl,   g_blueWt
            );
        }

        vTaskDelay(pdMS_TO_TICKS(SENSOR_READ_MS));
    }
}

void setup() {
    Serial.begin(115200);
    delay(1000);
    Serial.println("\n========================================================");
    Serial.printf("  Smart Med-Waste Robot Firmware (ESP32-CAM) v%s\n", FIRMWARE_VERSION);
    Serial.println("========================================================");

    // 1. Initialize OV2640 Camera
    if (!cameraDriver.initialize()) {
        Serial.println("[!] Warning: Camera failed to initialize. Check ribbon cable.");
    }

    // 2. Initialize Subsystems
    stateMachine.initialize();
    gateServo.initialize();
    loadCell.initialize();
    ultrasonicSensors.initialize();
    motorDriver.initialize();
    gpsDriver.initialize();
    mqttManager.initialize();

    // 3. Pin tasks to respective Xtensa cores
    xTaskCreatePinnedToCore(
        TaskNetworkCode,
        "TaskNetwork",
        8192,
        NULL,
        1,
        &TaskNetworkHandle,
        0 // Core 0
    );

    xTaskCreatePinnedToCore(
        TaskControlCode,
        "TaskControl",
        8192,
        NULL,
        2,
        &TaskControlHandle,
        1 // Core 1
    );

    Serial.println("[INIT] All FreeRTOS tasks scheduled successfully.");
}

void loop() {
    // Empty: Task execution handled by FreeRTOS scheduler
    vTaskDelay(pdMS_TO_TICKS(1000));
}

