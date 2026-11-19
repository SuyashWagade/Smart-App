#include "ConfigLoader.h"

#include <yaml-cpp/yaml.h>
#include <stdexcept>

Config ConfigLoader::load(const std::string& path) {
    YAML::Node node;
    try {
        node = YAML::LoadFile(path);
    } catch (const YAML::Exception& e) {
        throw std::runtime_error("ConfigLoader: cannot parse '" + path + "': " + e.what());
    }

    Config cfg;

    // Model / inference
    if (node["model_path"])           cfg.modelPath           = node["model_path"].as<std::string>();
    if (node["input_size"])           cfg.inputSize           = node["input_size"].as<int>();
    if (node["confidence_threshold"]) cfg.confidenceThreshold = node["confidence_threshold"].as<float>();
    if (node["iou_threshold"])        cfg.iouThreshold        = node["iou_threshold"].as<float>();

    // Camera
    if (node["camera_index"])         cfg.cameraIndex         = node["camera_index"].as<int>();

    // MQTT
    if (node["mqtt"]) {
        const auto& m = node["mqtt"];
        if (m["host"])      cfg.mqtt.host      = m["host"].as<std::string>();
        if (m["port"])      cfg.mqtt.port      = m["port"].as<int>();
        if (m["client_id"]) cfg.mqtt.clientId  = m["client_id"].as<std::string>();
        if (m["vehicle_id"])cfg.mqtt.vehicleId = m["vehicle_id"].as<std::string>();
    }

    // Mock mode
    if (node["mock_mode"])        cfg.mockMode       = node["mock_mode"].as<bool>();
    if (node["mock_images_dir"])  cfg.mockImagesDir  = node["mock_images_dir"].as<std::string>();
    if (node["mock_interval_ms"]) cfg.mockIntervalMs = node["mock_interval_ms"].as<int>();

    return cfg;
}
