#pragma once
#include <Arduino.h>
#include "config.h"

// ============================================================
//  GpsTracker — NEO-6M via Serial2 + TinyGPS++
//  Publishes GPS JSON every GPS_PUBLISH_INTERVAL_MS if fix is valid.
// ============================================================

struct GpsData {
    double lat;
    double lng;
    double speedKmh;
    uint32_t satellites;
    bool valid;
    unsigned long fixAgeMs;  // age of last fix in ms
};

class GpsTracker {
public:
    GpsTracker();

    /// Call once in setup() — opens Serial2 on GPS_RX_PIN / GPS_TX_PIN
    void begin();

    /// Call every loop() — feeds TinyGPS++ and triggers publish
    void update(unsigned long nowMs);

    /// Latest GPS fix data
    GpsData getData() const { return _data; }

    using PublishCallback = void(*)(const GpsData&);
    void setPublishCallback(PublishCallback cb) { _publishCb = cb; }

private:
    GpsData _data;
    unsigned long _lastPublishMs;
    PublishCallback _publishCb;

    // TinyGPS++ object — defined in .cpp to avoid header pulling TinyGPS++ everywhere
    // We forward-declare via void* and cast in .cpp
    void* _gpsPtr;  // TinyGPS* stored as void*
};
