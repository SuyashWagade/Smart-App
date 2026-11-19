cmake_minimum_required(VERSION 3.16)
project(EdgeAIMedWaste CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# ── Build type default ────────────────────────────────────────────────────────
if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Release CACHE STRING "Build type" FORCE)
endif()

# ── Options ───────────────────────────────────────────────────────────────────
option(BUILD_TESTS "Build unit tests" ON)

# ── Dependencies ──────────────────────────────────────────────────────────────
find_package(OpenCV REQUIRED)

# ONNX Runtime – try system package first, fall back to FetchContent tarball
find_package(onnxruntime QUIET)
if(NOT onnxruntime_FOUND)
  include(FetchContent)
  # On Raspberry Pi the user should install the aarch64 release manually;
  # on x86-64 dev machines we pull the Linux x64 release for a quick build check.
  if(CMAKE_SYSTEM_PROCESSOR MATCHES "aarch64|arm")
    set(ONNXRT_URL "https://github.com/microsoft/onnxruntime/releases/download/v1.17.3/onnxruntime-linux-aarch64-1.17.3.tgz")
  else()
    set(ONNXRT_URL "https://github.com/microsoft/onnxruntime/releases/download/v1.17.3/onnxruntime-linux-x64-1.17.3.tgz")
  endif()
  FetchContent_Declare(onnxruntime_bin URL ${ONNXRT_URL})
  FetchContent_MakeAvailable(onnxruntime_bin)
  add_library(onnxruntime SHARED IMPORTED)
  set_target_properties(onnxruntime PROPERTIES
    IMPORTED_LOCATION "${onnxruntime_bin_SOURCE_DIR}/lib/libonnxruntime.so"
    INTERFACE_INCLUDE_DIRECTORIES "${onnxruntime_bin_SOURCE_DIR}/include"
  )
endif()

find_package(yaml-cpp REQUIRED)

# paho-mqtt-cpp – try system package, guide user if missing
find_package(PahoMqttCpp QUIET)
if(NOT PahoMqttCpp_FOUND)
  # Try alternate cmake name used by some distros
  find_package(paho-mqttpp3 QUIET)
  if(paho-mqttpp3_FOUND)
    add_library(PahoMqttCpp::paho-mqttpp3 ALIAS paho-mqttpp3)
  else()
    message(WARNING
      "paho-mqtt-cpp not found via find_package. "
      "Install with: sudo apt install libpaho-mqtt-dev libpaho-mqttpp-dev  "
      "Or set CMAKE_PREFIX_PATH to your install prefix. "
      "Building with MQTT disabled stub."
    )
    set(MQTT_STUB ON)
  endif()
endif()

# ── Sources ───────────────────────────────────────────────────────────────────
set(EDGE_AI_SOURCES
  src/main.cpp
  src/Detector.cpp
  src/ClassMapper.cpp
  src/MqttPublisher.cpp
  src/MockImageReader.cpp
  src/ConfigLoader.cpp
)

add_executable(edge-ai ${EDGE_AI_SOURCES})

target_include_directories(edge-ai PRIVATE src)

target_link_libraries(edge-ai
  PRIVATE
    ${OpenCV_LIBS}
    onnxruntime
    yaml-cpp
)

if(NOT MQTT_STUB)
  target_link_libraries(edge-ai PRIVATE PahoMqttCpp::paho-mqttpp3)
else()
  target_compile_definitions(edge-ai PRIVATE MQTT_STUB=1)
endif()

target_compile_options(edge-ai PRIVATE
  -Wall -Wextra -Wpedantic
  $<$<CONFIG:Release>:-O3>
)

# ── Tests ─────────────────────────────────────────────────────────────────────
if(BUILD_TESTS)
  enable_testing()
  add_subdirectory(tests)
endif()
