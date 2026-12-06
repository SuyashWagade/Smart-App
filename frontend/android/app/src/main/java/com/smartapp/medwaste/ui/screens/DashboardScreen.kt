package com.smartapp.medwaste.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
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
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // 1. Robot Status Header
        item {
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
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    text = telemetryState.deviceId,
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color.White
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Box(
                                    modifier = Modifier
                                        .background(Color(0xFF2563EB).copy(alpha = 0.2f), RoundedCornerShape(6.dp))
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text("DEMO DATA", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF60A5FA))
                                }
                            }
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
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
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

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(if (isConnected) SuccessGreen else DangerRose)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = if (isConnected) "Live Telemetry Active (MQTT)" else "Telemetry Offline",
                                color = if (isConnected) SuccessGreen else DangerRose,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Text(
                            text = String.format("Speed: %.1f m/s", telemetryState.speedMps),
                            color = TextSecondary,
                            fontSize = 11.sp
                        )
                    }
                }
            }
        }

        // 2. Alert Banner if any
        if (alertMessage.isNotEmpty()) {
            item {
                CriticalAlertBanner(message = alertMessage, onAcknowledge = { viewModel.clearAlert() })
            }
        }

        // 3. KPI Cards Row (Total kg, Near-full bins, Accuracy %, Active Robots)
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard(
                    title = "Collected Today",
                    value = "142.8",
                    unit = "kg",
                    color = Color(0xFF10B981),
                    modifier = Modifier.weight(1f)
                )
                KpiCard(
                    title = "Bins >80% Full",
                    value = "2",
                    unit = "bins",
                    color = Color(0xFFEF4444),
                    modifier = Modifier.weight(1f)
                )
            }
        }

        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard(
                    title = "Active Robots",
                    value = "2",
                    unit = "online",
                    color = Color(0xFF3B82F6),
                    modifier = Modifier.weight(1f)
                )
                KpiCard(
                    title = "AI Accuracy",
                    value = "97.4%",
                    unit = "YOLOv8",
                    color = Color(0xFF8B5CF6),
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // 4. CPCB Category Weight Breakdown Chart
        item {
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
                        Text(
                            text = "CPCB CATEGORY BREAKDOWN",
                            color = TextSecondary,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.5.sp
                        )
                        Text(
                            text = "Total: 142.8 kg",
                            color = Color(0xFF94A3B8),
                            fontSize = 11.sp
                        )
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    val categories = listOf(
                        CategoryChartItem("YELLOW", "Infectious", 58.4f, 0.41f, Color(0xFFFCD34D)),
                        CategoryChartItem("RED", "Pathological", 46.2f, 0.32f, Color(0xFFEF4444)),
                        CategoryChartItem("WHITE", "Sharps", 14.8f, 0.10f, Color(0xFFE2E8F0)),
                        CategoryChartItem("BLUE", "Pharmaceutical", 23.4f, 0.17f, Color(0xFF3B82F6))
                    )

                    categories.forEach { item ->
                        CategoryBarRow(item)
                        Spacer(modifier = Modifier.height(10.dp))
                    }
                }
            }
        }

        // 5. 7-Day Trend Visualizer
        item {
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
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.TrendingUp, contentDescription = null, tint = Color(0xFF10B981), modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "7-DAY COLLECTION TREND",
                                color = TextSecondary,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Text(
                            text = "Avg: 134 kg/day",
                            color = Color(0xFF94A3B8),
                            fontSize = 11.sp
                        )
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    val weekDays = listOf(
                        Pair("Thu", 122f),
                        Pair("Fri", 145f),
                        Pair("Sat", 130f),
                        Pair("Sun", 108f),
                        Pair("Mon", 152f),
                        Pair("Tue", 139f),
                        Pair("Today", 143f)
                    )

                    TrendBarChart(data = weekDays)
                }
            }
        }

        item {
            Text(
                text = "Segregated Waste Bins (Live Telemetry)",
                color = TextSecondary,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        // 6. Clinical Bins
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

data class CategoryChartItem(
    val category: String,
    val label: String,
    val weightKg: Float,
    val proportion: Float,
    val color: Color
)

@Composable
fun CategoryBarRow(item: CategoryChartItem) {
    Column {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(item.color)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "${item.category} (${item.label})",
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
            Text(
                text = "${item.weightKg} kg (${(item.proportion * 100).toInt()}%)",
                color = Color(0xFF94A3B8),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
        }
        Spacer(modifier = Modifier.height(4.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(Color(0xFF0F172A))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxHeight()
                    .fillMaxWidth(item.proportion)
                    .clip(RoundedCornerShape(4.dp))
                    .background(item.color)
            )
        }
    }
}

@Composable
fun TrendBarChart(data: List<Pair<String, Float>>) {
    val maxVal = 180f
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(110.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.Bottom
    ) {
        data.forEach { (day, value) ->
            val isToday = day == "Today"
            val barHeightPct = (value / maxVal).coerceIn(0.1f, 1f)
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Bottom,
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = "${value.toInt()}",
                    fontSize = 9.sp,
                    color = if (isToday) Color(0xFF60A5FA) else Color(0xFF64748B),
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(4.dp))
                Box(
                    modifier = Modifier
                        .width(14.dp)
                        .height((70 * barHeightPct).dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(if (isToday) Color(0xFF3B82F6) else Color(0xFF334155))
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = day,
                    fontSize = 10.sp,
                    color = if (isToday) Color(0xFF60A5FA) else Color(0xFF64748B),
                    fontWeight = if (isToday) FontWeight.Black else FontWeight.Normal
                )
            }
        }
    }
}

@Composable
fun KpiCard(
    title: String,
    value: String,
    unit: String,
    color: Color,
    modifier: Modifier = Modifier
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = SurfaceDark),
        shape = RoundedCornerShape(14.dp),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(text = title, fontSize = 11.sp, color = TextSecondary, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.Bottom) {
                Text(
                    text = value,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = unit,
                    fontSize = 11.sp,
                    color = color,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 2.dp)
                )
            }
        }
    }
}
