#pragma once

#include <Arduino.h>
#include "config.h"

#ifndef UNIT_TEST
#include "HX711.h"
#endif

class LoadCellDriver {
public:
    LoadCellDriver() : _currentWeightKg(0.0f), _isCalibrated(false) {}

    bool initialize() {
#ifndef UNIT_TEST
        _scale.begin(HX711_DOUT_PIN, HX711_SCK_PIN);
        if (_scale.wait_ready_timeout(1000)) {
            _scale.set_scale(LOAD_CELL_CAL_FACTOR);
            _scale.tare(); // Zero out scale
            _isCalibrated = true;
            Serial.println("[HX711] Load cell initialized and zero tared.");
            return true;
        } else {
            Serial.println("[HX711] Warning: Load cell not responding, running in simulated weight mode.");
            return false;
        }
#else
        _isCalibrated = true;
        return true;
#endif
    }

    float readWeightKg(int samples = 3) {
#ifndef UNIT_TEST
        if (_scale.is_ready()) {
            float grams = _scale.get_units(samples);
            _currentWeightKg = max(0.0f, grams / 1000.0f);
        }
#endif
        return _currentWeightKg;
    }

    void tare() {
#ifndef UNIT_TEST
        if (_scale.is_ready()) {
            _scale.tare();
            Serial.println("[HX711] Scale re-tared to zero.");
        }
#endif
        _currentWeightKg = 0.0f;
    }

    bool isOverweightLimit() const {
        return _currentWeightKg >= THRESHOLD_BIN_WEIGHT_MAX_KG;
    }

    float getCachedWeightKg() const {
        return _currentWeightKg;
    }

private:
#ifndef UNIT_TEST
    HX711 _scale;
#endif
    float _currentWeightKg;
    bool _isCalibrated;
};

extern LoadCellDriver loadCell;

