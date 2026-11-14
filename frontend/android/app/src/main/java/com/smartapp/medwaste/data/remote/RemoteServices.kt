package com.smartapp.medwaste.data.remote

import com.google.gson.Gson
import com.smartapp.medwaste.data.model.*
import kotlinx.coroutines.channels.BufferOverflow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import okhttp3.*
import retrofit2.http.*
import java.util.concurrent.TimeUnit

interface ApiService {
    @POST("api/v1/auth/login")
    suspend fun login(@Body req: LoginRequest): TokenResponse

    @GET("api/v1/devices/{id}")
    suspend fun getDeviceDetail(@Path("id") deviceId: String): DeviceDetailDto

    @GET("api/v1/devices/{id}/gps-route")
    suspend fun getGpsRoute(@Path("id") deviceId: String, @Query("limit") limit: Int = 100): List<GPSPointDto>

    @POST("api/v1/devices/{id}/commands")
    suspend fun sendCommand(@Path("id") deviceId: String, @Body req: CommandRequest): Map<String, Any>

    @POST("api/v1/devices/{id}/manual-override")
    suspend fun manualOverride(@Path("id") deviceId: String, @Body body: Map<String, String>): Map<String, Any>

    @GET("api/v1/waste-logs")
    suspend fun getWasteLogs(
        @Query("device_id") deviceId: String? = null,
        @Query("category") category: String? = null,
        @Query("limit") limit: Int = 50
    ): PaginatedWasteLogsDto

    @GET("api/v1/waste-logs/summary")
    suspend fun getWasteSummary(@Query("device_id") deviceId: String? = null): WasteSummaryAnalyticsDto

    @GET("api/v1/alerts")
    suspend fun getAlerts(@Query("device_id") deviceId: String? = null): List<AlertDto>

    @POST("api/v1/alerts/{id}/acknowledge")
    suspend fun acknowledgeAlert(@Path("id") alertId: String, @Body body: Map<String, String>): AlertDto
}

class RobotWebSocketClient(private val client: OkHttpClient, private val gson: Gson) {
    private var webSocket: WebSocket? = null

    private val _telemetryFlow = MutableSharedFlow<TelemetryDto>(
        replay = 1,
        onBufferOverflow = BufferOverflow.DROP_OLDEST
    )
    val telemetryFlow: SharedFlow<TelemetryDto> = _telemetryFlow.asSharedFlow()

    private val _alertFlow = MutableSharedFlow<AlertDto>(
        replay = 1,
        onBufferOverflow = BufferOverflow.DROP_OLDEST
    )
    val alertFlow: SharedFlow<AlertDto> = _alertFlow.asSharedFlow()

    private val _connectionState = MutableSharedFlow<Boolean>(replay = 1)
    val connectionState: SharedFlow<Boolean> = _connectionState.asSharedFlow()

    fun connect(wsUrl: String) {
        val request = Request.Builder().url(wsUrl).build()
        webSocket = client.newWebSocket(request, object : WebSocketListener() {
            override fun onOpen(ws: WebSocket, response: Response) {
                _connectionState.tryEmit(true)
            }

            override fun onMessage(ws: WebSocket, text: String) {
                try {
                    if (text.contains("\"TELEMETRY\"")) {
                        val telemetry = gson.fromJson(text, TelemetryDto::class.java)
                        _telemetryFlow.tryEmit(telemetry)
                    } else if (text.contains("\"ALERT\"")) {
                        val alert = gson.fromJson(text, AlertDto::class.java)
                        _alertFlow.tryEmit(alert)
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }

            override fun onClosed(ws: WebSocket, code: Int, reason: String) {
                _connectionState.tryEmit(false)
            }

            override fun onFailure(ws: WebSocket, t: Throwable, response: Response?) {
                _connectionState.tryEmit(false)
            }
        })
    }

    fun disconnect() {
        webSocket?.close(1000, "App closed")
        webSocket = null
    }
}

