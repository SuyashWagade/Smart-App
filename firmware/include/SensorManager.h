#pragma once
#include <Arduino.h>
#include "config.h"

// ============================================================
//  SensorManager — HX711 load cells + HC-SR04 ultrasonics
//  Provides smoothed weight (kg) and fill percentage per bin.
// ============================================================

enum class BinId : uint8_t {
    YELLOW = 0,
    RED    = 1,
    WHITE  = 2,
    BLUE   = 3,
    COUNT  = 4
};

struct BinSensorData {
    BinId   binId;
    float   weightKg;
    float   fillPct;      // 0–100
    float   distanceCm;
    bool    valid;        // false if sensor read failed
};

class SensorManager {
public:
    SensorManager();

    /// Call once in setup()
    void begin();

    /// Call every loop() — publishes on its own timer
    void update(unsigned long nowMs);

    /// Get latest smoothed data for a bin
    BinSensorData getData(BinId bin) const;

    /// Force an immediate re-tare (zero) of all load cells
    void tare();

    /// Set a custom scale factor for one bin's load cell
    void setScaleFactor(BinId bin, float factor);

    /// Set a pointer to the publish callback so SensorManager can trigger MQTT publish.
    /// Signature: void callback(const BinSensorData* data, uint8_t count)
    using PublishCallback = void(*)(const BinSensorData*, uint8_t);
    void setPublishCallback(PublishCallback cb) { _publishCb = cb; }

private:
    static constexpr uint8_t N = static_cast<uint8_t>(BinId::COUNT);

    // Load cell pins
    static const uint8_t _doutPins[N];
    static const uint8_t _sckPins[N];

    // Ultrasonic pins
    static const uint8_t _trigPins[N];
    static const uint8_t _echoPins[N];

    // Smoothing buffers
    float _weightBuf[N][SMOOTHING_SAMPLES];
    float _distBuf[N][SMOOTHING_SAMPLES];
    uint8_t _bufIdx[N];
    bool  _bufFull[N];

    // HX711 scale factors
    float _scaleFactor[N];

    // Latest smoothed readings
    BinSensorData _data[N];

    unsigned long _lastPublishMs;
    PublishCallback _publishCb;

    // Raw reads
    float readWeight(uint8_t idx);
    float readDistance(uint8_t idx);

    // HX711 bit-bang helpers
    bool  hx711IsReady(uint8_t dout) const;
    long  hx711Read(uint8_t dout, uint8_t sck);

    // Smoothing
    float pushAndAverage(float* buf, uint8_t& idx, bool& full, float val);
};
