#pragma once

#include <Arduino.h>
#include "config.h"

#ifndef UNIT_TEST
#include <TinyGPSPlus.h>
#endif

class GPSDriver {
public:
    GPSDriver() : _lat(12.971598), _lon(77.594566), _speedMps(0.0f), _hasFix(false) {}

    void initialize() {
        Serial.println("[GPS] NEO-6M GPS driver initialized.");
    }

    void update() {
#ifndef UNIT_TEST
        while (Serial.available() > 0) {
            char c = Serial.read();
            _gps.encode(c);
        }

        if (_gps.location.isUpdated()) {
            _lat = _gps.location.lat();
            _lon = _gps.location.lng();
            _hasFix = true;
        }
        if (_gps.speed.isUpdated()) {
            _speedMps = _gps.speed.mps();
        }
#endif
    }

    double getLatitude() const { return _lat; }
    double getLongitude() const { return _lon; }
    float getSpeedMps() const { return _speedMps; }
    bool hasFix() const { return _hasFix; }

private:
#ifndef UNIT_TEST
    TinyGPSPlus _gps;
#endif
    double _lat;
    double _lon;
    float _speedMps;
    bool _hasFix;
};

extern GPSDriver gpsDriver;

