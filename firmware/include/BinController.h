#pragma once
#include <Arduino.h>
#include "config.h"

// ============================================================
//  BinController — servo-driven bin doors
//  4 bins: YELLOW, RED, WHITE, BLUE
//  open = 90°, closed = 0°
//  Auto-closes 5 s after openBin() unless closeAll() is called.
// ============================================================

enum class BinColor : uint8_t {
    YELLOW = 0,
    RED    = 1,
    WHITE  = 2,
    BLUE   = 3,
    COUNT  = 4
};

class BinController {
public:
    BinController();

    /// Call once in setup() — attaches servos and closes all doors
    void begin();

    /// Call every loop() — handles auto-close timers
    void update(unsigned long nowMs);

    /// Open a bin door; auto-close after BIN_AUTO_CLOSE_MS
    void openBin(BinColor color);

    /// Immediately close all bin doors (fail-safe, e.g. MQTT disconnect)
    void closeAll();

    /// Query whether a bin is currently open
    bool isOpen(BinColor color) const;

private:
    static constexpr uint8_t N = static_cast<uint8_t>(BinColor::COUNT);
    static const uint8_t _servoPins[N];

    // We use raw PWM via ledc to avoid library conflicts with Serial2 pins.
    // Channel assignments: 0–3 for bins YELLOW–BLUE
    static const uint8_t _pwmChannels[N];
    static constexpr uint8_t  PWM_FREQ   = 50;   // 50 Hz servo
    static constexpr uint8_t  PWM_RES    = 16;   // 16-bit resolution
    // Duty counts for 0° and 90° at 50 Hz, 16-bit
    // Period = 20 ms. 0° ≈ 0.5 ms pulse → duty = 0.5/20 * 65535 ≈ 1638
    // 90° ≈ 1.5 ms pulse → duty = 1.5/20 * 65535 ≈ 4915
    static constexpr uint32_t DUTY_CLOSED = 1638;
    static constexpr uint32_t DUTY_OPEN   = 4915;

    bool          _isOpen[N];
    unsigned long _openedAtMs[N];   // millis() when openBin was called
};
