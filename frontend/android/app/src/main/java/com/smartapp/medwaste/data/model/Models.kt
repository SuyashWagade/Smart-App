package com.smartapp.medwaste.data.model

import com.google.gson.annotations.SerializedName

// 1. Telemetry
data class BinDto(
    @SerializedName("category") val category: String,
    @SerializedName("level_pct") val levelPct: Float,
    @SerializedName("weight_kg") val weightKg: Float,
    @SerializedName("status") val status: String = "OK"
)

data class TelemetryDto(
    @SerializedName("type") val type: String? = "TELEMETRY",
    @SerializedName("device_id") val deviceId: String,
    @SerializedName("state") val state: String,
    @SerializedName("battery_pct") val batteryPct: Float,
    @SerializedName("lat") val lat: Double,
    @SerializedName("lon") val lon: Double,
    @SerializedName("speed_mps") val speedMps: Float = 0f,
    @SerializedName("obstacle_detected") val obstacleDetected: Boolean = false,
    @SerializedName("current_ward") val currentWard: String? = "General Ward",
    @SerializedName("bins") val bins: List<BinDto> = emptyList(),
    @SerializedName("timestamp") val timestamp: String? = null
)

// 2. Waste Logs
data class WasteLogDto(
    @SerializedName("id") val id: String,
    @SerializedName("device_id") val deviceId: String,
    @SerializedName("category") val category: String,
    @SerializedName("source_ward") val sourceWard: String,
    @SerializedName("destination_storage") val destinationStorage: String? = null,
    @SerializedName("weight_kg") val weightKg: Float,
    @SerializedName("confidence") val confidence: Float,
    @SerializedName("was_manual_override") val wasManualOverride: Boolean = false,
    @SerializedName("collection_time") val collectionTime: String
)

data class PaginatedWasteLogsDto(
    @SerializedName("total") val total: Int,
    @SerializedName("items") val items: List<WasteLogDto>
)

data class WasteCategorySummaryDto(
    @SerializedName("category") val category: String,
    @SerializedName("total_weight_kg") val totalWeightKg: Float,
    @SerializedName("event_count") val eventCount: Int
)

data class WasteSummaryAnalyticsDto(
    @SerializedName("total_weight_kg") val totalWeightKg: Float,
    @SerializedName("total_events") val totalEvents: Int,
    @SerializedName("by_category") val byCategory: List<WasteCategorySummaryDto>
)

// 3. Alerts
data class AlertDto(
    @SerializedName("id") val id: String,
    @SerializedName("device_id") val deviceId: String,
    @SerializedName("alert_type") val alertType: String,
    @SerializedName("severity") val severity: String,
    @SerializedName("message") val message: String,
    @SerializedName("bin_category") val binCategory: String? = null,
    @SerializedName("current_value") val currentValue: Float? = null,
    @SerializedName("threshold_value") val thresholdValue: Float? = null,
    @SerializedName("acknowledged") val acknowledged: Boolean = false,
    @SerializedName("created_at") val createdAt: String? = null
)

// 4. Auth & Device
data class LoginRequest(
    @SerializedName("username") val username: String,
    @SerializedName("password") val password: String
)

data class TokenResponse(
    @SerializedName("access_token") val accessToken: String,
    @SerializedName("token_type") val tokenType: String,
    @SerializedName("role") val role: String,
    @SerializedName("user_id") val userId: String,
    @SerializedName("username") val username: String
)

data class DeviceDetailDto(
    @SerializedName("id") val id: String,
    @SerializedName("name") val name: String,
    @SerializedName("assigned_ward") val assignedWard: String,
    @SerializedName("current_state") val currentState: String,
    @SerializedName("battery_pct") val batteryPct: Float,
    @SerializedName("current_lat") val currentLat: Double,
    @SerializedName("current_lon") val currentLon: Double,
    @SerializedName("connection_status") val connectionStatus: String,
    @SerializedName("bins") val bins: List<BinDto> = emptyList()
)

data class CommandRequest(
    @SerializedName("action") val action: String,
    @SerializedName("payload") val payload: Map<String, Any> = emptyMap()
)

data class GPSPointDto(
    @SerializedName("lat") val lat: Double,
    @SerializedName("lon") val lon: Double,
    @SerializedName("state") val state: String,
    @SerializedName("recorded_at") val recordedAt: String
)

