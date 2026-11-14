package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BatteryChargingFull
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.smartapp.medwaste.BuildConfig
import com.smartapp.medwaste.data.model.BinDto
import com.smartapp.medwaste.data.model.TelemetryDto
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.components.BinCard
import com.smartapp.medwaste.ui.components.CriticalAlertBanner
import com.smartapp.medwaste.ui.components.StateBadge
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    val telemetry = robotRepository.telemetryFlow
    val alerts = robotRepository.alertFlow
    val isConnected = robotRepository.isConnected

    private val _currentAlertMessage = MutableStateFlow("")
    val currentAlertMessage: StateFlow<String> = _currentAlertMessage

    init {
        // Connect live WebSocket stream to backend
        robotRepository.connectWebSocket(BuildConfig.DEFAULT_WS_URL + "ROBOT-MED-01")

        viewModelScope.launch {
            alerts.collect { alert ->
                if (!alert.acknowledged && alert.severity == "CRITICAL") {
                    _currentAlertMessage.value = alert.message
                }
            }
        }
    }

    fun clearAlert() {
        _currentAlertMessage.value = ""
    }
}

@Composable
fun DashboardScreen(
    viewModel: DashboardViewModel = hiltViewModel()
) {
    val telemetryState by viewModel.telemetry.collectAsState(
        initial = TelemetryDto(
            deviceId = "ROBOT-MED-01",
            state = "IDLE",
            batteryPct = 95f,
            lat = 12.971598,
            lon = 77.594566,
            currentWard = "ICU Complex B",
            bins = listOf(
                BinDto("YELLOW", 24f, 0.85f, "OK"),
                BinDto("RED", 18f, 0.42f, "OK"),
                BinDto("WHITE", 45f, 1.60f, "OK"),
                BinDto("BLUE", 32f, 1.10f, "OK")
            )
        )
    )
    val alertMessage by viewModel.currentAlertMessage.collectAsState()
    val isConnected by viewModel.isConnected.collectAsState(initial = true)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            // Header: Unit ID, State, Battery
            Card(
                colors = CardDefaults.cardColors(containerColor = SurfaceDark),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = telemetryState.deviceId,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black,
                                color = Color.White
                            )
                            Text(
                                text = telemetryState.currentWard ?: "ICU Wing",
                                fontSize = 12.sp,
                                color = TextSecondary
                            )
                        }

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            StateBadge(state = telemetryState.state)
                            Spacer(modifier = Modifier.width(8.dp))
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .background(SurfaceCard, RoundedCornerShape(8.dp))
                                    .padding(horizontal = 6.dp, vertical = 4.dp)
                            ) {
                                Icon(
                                    Icons.Default.BatteryChargingFull,
                                    contentDescription = null,
                                    tint = SuccessGreen,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "${telemetryState.batteryPct.toInt()}%",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = SuccessGreen
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = if (isConnected) "• Live Telemetry Active" else "• Offline",
                            color = if (isConnected) SuccessGreen else DangerRose,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = String.format("Speed: %.1f m/s", telemetryState.speedMps),
                            color = TextSecondary,
                            fontSize = 11.sp
                        )
                    }
                }
            }
        }

        // Active Alert Banner
        if (alertMessage.isNotEmpty()) {
            item {
                CriticalAlertBanner(message = alertMessage, onAcknowledge = { viewModel.clearAlert() })
            }
        }

        item {
            Text(
                text = "Segregated Waste Bins",
                color = TextSecondary,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        // 4 Clinical Bins
        items(telemetryState.bins) { bin ->
            BinCard(
                category = bin.category,
                levelPct = bin.levelPct,
                weightKg = bin.weightKg,
                status = bin.status
            )
        }
    }
}

