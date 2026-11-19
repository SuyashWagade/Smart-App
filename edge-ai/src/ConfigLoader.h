#pragma once

#include "Config.h"
#include <string>

/// Loads config/config.yaml and returns a populated Config struct.
class ConfigLoader {
public:
    /// Throws std::runtime_error if the file cannot be parsed.
    static Config load(const std::string& path);
};
