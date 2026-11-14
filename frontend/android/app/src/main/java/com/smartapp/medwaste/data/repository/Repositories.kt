package com.smartapp.medwaste.data.repository

import android.content.Context
import android.content.SharedPreferences
import com.smartapp.medwaste.data.local.AlertDao
import com.smartapp.medwaste.data.local.AlertEntity
import com.smartapp.medwaste.data.local.WasteLogDao
import com.smartapp.medwaste.data.local.WasteLogEntity
import com.smartapp.medwaste.data.model.*
import com.smartapp.medwaste.data.remote.ApiService
import com.smartapp.medwaste.data.remote.RobotWebSocketClient
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val apiService: ApiService,
    private val prefs: SharedPreferences
) {
    fun getToken(): String? = prefs.getString("jwt_token", null)
    fun getRole(): String = prefs.getString("user_role", "operator") ?: "operator"
    fun getUsername(): String = prefs.getString("username", "Staff") ?: "Staff"
    fun isLoggedIn(): Boolean = getToken() != null

    suspend fun login(username: String, pass: String): Result<TokenResponse> {
        return try {
            val res = apiService.login(LoginRequest(username, pass))
            prefs.edit()
                .putString("jwt_token", res.accessToken)
                .putString("user_role", res.role)
                .putString("username", res.username)
                .apply()
            Result.success(res)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun logout() {
        prefs.edit().clear().apply()
    }
}

@Singleton
class RobotRepository @Inject constructor(
    private val apiService: ApiService,
    private val wsClient: RobotWebSocketClient,
    private val wasteLogDao: WasteLogDao,
    private val alertDao: AlertDao
) {
    val telemetryFlow = wsClient.telemetryFlow
    val alertFlow = wsClient.alertFlow
    val isConnected = wsClient.connectionState

    fun connectWebSocket(url: String) {
        wsClient.connect(url)
    }

    suspend fun getDeviceDetail(deviceId: String): Result<DeviceDetailDto> {
        return try {
            Result.success(apiService.getDeviceDetail(deviceId))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getGpsRoute(deviceId: String): Result<List<GPSPointDto>> {
        return try {
            Result.success(apiService.getGpsRoute(deviceId))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun sendCommand(deviceId: String, action: String, payload: Map<String, Any> = emptyMap()): Result<Unit> {
        return try {
            apiService.sendCommand(deviceId, CommandRequest(action, payload))
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun manualOverride(deviceId: String, category: String): Result<Unit> {
        return try {
            apiService.manualOverride(deviceId, mapOf("category" to category))
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun getCachedWasteLogs(): Flow<List<WasteLogEntity>> = wasteLogDao.getAllLogs()

    suspend fun refreshWasteLogs(deviceId: String): Result<List<WasteLogDto>> {
        return try {
            val response = apiService.getWasteLogs(deviceId = deviceId)
            val entities = response.items.map {
                WasteLogEntity(
                    id = it.id,
                    deviceId = it.deviceId,
                    category = it.category,
                    sourceWard = it.sourceWard,
                    weightKg = it.weightKg,
                    confidence = it.confidence,
                    wasManualOverride = it.wasManualOverride,
                    collectionTime = it.collectionTime
                )
            }
            wasteLogDao.clearLogs()
            wasteLogDao.insertLogs(entities)
            Result.success(response.items)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getWasteSummary(deviceId: String): Result<WasteSummaryAnalyticsDto> {
        return try {
            Result.success(apiService.getWasteSummary(deviceId))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun getCachedAlerts(): Flow<List<AlertEntity>> = alertDao.getAllAlerts()

    suspend fun refreshAlerts(deviceId: String): Result<List<AlertDto>> {
        return try {
            val alerts = apiService.getAlerts(deviceId)
            val entities = alerts.map {
                AlertEntity(
                    id = it.id,
                    deviceId = it.deviceId,
                    alertType = it.alertType,
                    severity = it.severity,
                    message = it.message,
                    binCategory = it.binCategory,
                    acknowledged = it.acknowledged,
                    createdAt = it.createdAt ?: ""
                )
            }
            alertDao.insertAlerts(entities)
            Result.success(alerts)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun acknowledgeAlert(alertId: String): Result<Unit> {
        return try {
            apiService.acknowledgeAlert(alertId, mapOf("notes" to "Acknowledged via Android App"))
            alertDao.markAcknowledged(alertId)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

