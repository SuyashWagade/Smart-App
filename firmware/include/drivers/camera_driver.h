#pragma once

#include <Arduino.h>
#include "esp_camera.h"
#include "esp_http_server.h"
#include "config.h"

class CameraDriver {
public:
    CameraDriver() : _server(nullptr), _flashEnabled(false) {}

    bool initialize() {
        camera_config_t config;
        config.ledc_channel = LEDC_CHANNEL_0;
        config.ledc_timer = LEDC_TIMER_0;
        config.pin_d0 = Y2_GPIO_NUM;
        config.pin_d1 = Y3_GPIO_NUM;
        config.pin_d2 = Y4_GPIO_NUM;
        config.pin_d3 = Y5_GPIO_NUM;
        config.pin_d4 = Y6_GPIO_NUM;
        config.pin_d5 = Y7_GPIO_NUM;
        config.pin_d6 = Y8_GPIO_NUM;
        config.pin_d7 = Y9_GPIO_NUM;
        config.pin_xclk = XCLK_GPIO_NUM;
        config.pin_pclk = PCLK_GPIO_NUM;
        config.pin_vsync = VSYNC_GPIO_NUM;
        config.pin_href = HREF_GPIO_NUM;
        config.pin_sccb_sda = SIOD_GPIO_NUM;
        config.pin_sccb_scl = SIOC_GPIO_NUM;
        config.pin_pwdn = PWDN_GPIO_NUM;
        config.pin_reset = RESET_GPIO_NUM;
        config.xclk_freq_hz = 20000000;
        config.pixel_format = PIXFORMAT_JPEG;

        // Allocate optimal frame buffer size in PSRAM
        if (psramFound()) {
            config.frame_size = FRAMESIZE_VGA;  // 640x480
            config.jpeg_quality = 10;           // 0-63 (lower = higher quality)
            config.fb_count = 2;
        } else {
            config.frame_size = FRAMESIZE_QVGA; // 320x240 fallback
            config.jpeg_quality = 15;
            config.fb_count = 1;
        }

        // Camera init
        esp_err_t err = esp_camera_init(&config);
        if (err != ESP_OK) {
            Serial.printf("[CAMERA] Error: Camera Init Failed with error 0x%x\n", err);
            return false;
        }

        // Configure on-board high-brightness Flash LED (GPIO 4)
        pinMode(FLASH_LED_PIN, OUTPUT);
        digitalWrite(FLASH_LED_PIN, LOW);

        // Adjust camera sensor registers for hospital lighting
        sensor_t* s = esp_camera_sensor_get();
        if (s) {
            s->set_brightness(s, 1);    // slight boost for dark chute
            s->set_contrast(s, 1);
            s->set_saturation(s, 0);
            s->set_whitebal(s, 1);      // auto white balance
        }

        Serial.println("[CAMERA] OV2640 initialized successfully.");
        return true;
    }

    void setFlash(bool state) {
        _flashEnabled = state;
        digitalWrite(FLASH_LED_PIN, state ? HIGH : LOW);
    }

    camera_fb_t* captureSnapshot(bool triggerFlash = true) {
        if (triggerFlash) setFlash(true);
        delay(60); // Allow sensor AGC/AEC to adjust to flash
        camera_fb_t* fb = esp_camera_fb_get();
        if (triggerFlash) setFlash(false);
        return fb;
    }

    void releaseFrameBuffer(camera_fb_t* fb) {
        if (fb) {
            esp_camera_fb_return(fb);
        }
    }

    void startHttpServer() {
        httpd_config_t config = HTTPD_DEFAULT_CONFIG();
        config.server_port = 80;

        httpd_uri_t capture_uri = {
            .uri       = "/capture",
            .method    = HTTP_GET,
            .handler   = _captureHandler,
            .user_ctx  = this
        };

        if (httpd_start(&_server, &config) == ESP_OK) {
            httpd_register_uri_handler(_server, &capture_uri);
            Serial.println("[CAMERA SERVER] HTTP snapshot server active at: http://<ESP32_IP>/capture");
        }
    }

private:
    httpd_handle_t _server;
    bool _flashEnabled;

    static esp_err_t _captureHandler(httpd_req_t* req) {
        CameraDriver* instance = (CameraDriver*)req->user_ctx;
        camera_fb_t* fb = instance->captureSnapshot(true);
        if (!fb) {
            httpd_resp_send_500(req);
            return ESP_FAIL;
        }

        httpd_resp_set_type(req, "image/jpeg");
        httpd_resp_set_hdr(req, "Content-Disposition", "inline; filename=capture.jpg");
        httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");

        esp_err_t res = httpd_resp_send(req, (const char*)fb->buf, fb->len);
        instance->releaseFrameBuffer(fb);
        return res;
    }
};

extern CameraDriver cameraDriver;

