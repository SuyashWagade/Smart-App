#pragma once

#include <Arduino.h>

// =============================================================================
// 1. DEVICE IDENTIFICATION & NETWORK SETTINGS
// =============================================================================
#define DEVICE_ID             "ROBOT-MED-01"
#define FIRMWARE_VERSION      "1.2.0-ESP32CAM"

#define WIFI_SSID             "Hospital_Staff_WiFi"
#define WIFI_PASSWORD         "BioSafe2026Secure"
#define WIFI_RECONNECT_MS     5000

#define MQTT_BROKER_HOST      "192.168.1.100"  // IP of Mosquitto broker / laptop
#define MQTT_BROKER_PORT      1883
#define MQTT_KEEPALIVE_SEC    30

#define TELEMETRY_INTERVAL_MS 2500  // Publish telemetry every 2.5 seconds
#define SENSOR_READ_MS        500   // Sensor loop rate: 2 Hz

// =============================================================================
// 2. AI-THINKER ESP32-CAM PIN DEFINITIONS (OV2640 CAMERA MODULE)
// =============================================================================
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

#define FLASH_LED_PIN      4  // High-brightness on-board LED flash for chute chamber

// =============================================================================
// 3. ACTUATORS & PERIPHERALS PIN MAPPING
// =============================================================================
// Chute Segregation Servo (MG996R Metal Gear, PWM channel 2)
#define SERVO_GATE_PIN         12
#define SERVO_MIN_US           500
#define SERVO_MAX_US           2500

// Chute Optical Limit Feedback Microswitch (Active LOW)
#define GATE_LIMIT_SWITCH_PIN  13

// Ultrasonic Distance Sensor (Obstacle detection)
#define PIN_OBSTACLE_TRIG      14
#define PIN_OBSTACLE_ECHO      15

// Battery Monitor ADC (Voltage Divider 3S 12V Li-ion to 3.3V)
#define PIN_BATTERY_ADC        33
#define BATTERY_VOLTAGE_MAX    12.6f
#define BATTERY_VOLTAGE_MIN    9.6f

// L298N Dual DC Motor Driver (Differential Drive Base)
// Note: When using standalone ESP32-CAM, motors can be driven via serial to sub-controller
// or via available IO pins:
#define MOTOR_L_PWM_PIN        2
#define MOTOR_R_PWM_PIN        16
#define MOTOR_DEFAULT_SPEED    160   // PWM 0-255

// NEO-6M GPS Module (Hardware UART2)
#define GPS_RX_PIN             3     // Shared with U0RXD in field mode
#define GPS_TX_PIN             1     // Shared with U0TXD
#define GPS_BAUD_RATE          9600

// HX711 Load Cell Interface (Base bin load cell)
#define HX711_DOUT_PIN         14
#define HX711_SCK_PIN          15
#define LOAD_CELL_CAL_FACTOR   2280.0f  // Pre-calibrated counts per gram

// =============================================================================
// 4. CHUTE POSITIONING ANGLES (SINGLE SOURCE OF TRUTH)
// =============================================================================
#define ANGLE_YELLOW_INFECTIOUS      0    // 0 deg: Infectious / Soiled
#define ANGLE_RED_PATHOLOGICAL       90   // 90 deg: Pathological / Organs
#define ANGLE_WHITE_SHARPS           180  // 180 deg: Needles / Blades
#define ANGLE_BLUE_PHARMACEUTICAL    270  // 270 deg: Vials / Ampoules
#define ANGLE_NEUTRAL_LOCKED         -1   // Locked during manual review

// =============================================================================
// 5. SAFETY LIMITS & CLINICAL GUARDRAILS
// =============================================================================
#define THRESHOLD_BIN_FULL_PCT       90.0f  // Emergency stop when level >= 90%
#define THRESHOLD_BIN_WEIGHT_MAX_KG  15.0f  // Max weight per bin
#define THRESHOLD_OBSTACLE_STOP_CM   20.0f  // Stop motors if obstacle < 20cm
#define THRESHOLD_LOW_BATTERY_PCT    20.0f  // Force return to base if battery < 20%
#define BIN_HEIGHT_TOTAL_CM          30.0f  // Physical depth of waste bins

