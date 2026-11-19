#pragma once

#include <string>

/// Flat configuration struct populated by ConfigLoader.
struct Config {
    // Model / inference
    std::string modelPath{"models/medwaste_yolov8n.onnx"};
    int         inputSize{640};
    float       confidenceThreshold{0.60f};
    float       iouThreshold{0.45f};

    // Camera
    int cameraIndex{0};

    // MQTT
    struct Mqtt {
        std::string host{"localhost"};
        int         port{1883};
        std::string clientId{"edge-ai-rpi"};
        std::string vehicleId{"ROBOT-MED-01"};
    } mqtt;

    // Mock mode
    bool        mockMode{false};
    std::string mockImagesDir{"sample_images/"};
    int         mockIntervalMs{3000};
};
