package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.smartapp.medwaste.data.model.WasteSummaryAnalyticsDto
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ReportsViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    private val _summary = MutableStateFlow<WasteSummaryAnalyticsDto?>(null)
    val summary: StateFlow<WasteSummaryAnalyticsDto?> = _summary

    init {
        fetchAnalytics()
    }

    fun fetchAnalytics() {
        viewModelScope.launch {
            val res = robotRepository.getWasteSummary("ROBOT-MED-01")
            res.onSuccess { _summary.value = it }
        }
    }
}

@Composable
fun ReportsScreen(
    viewModel: ReportsViewModel = hiltViewModel()
) {
    val analytics by viewModel.summary.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "Waste Audit & Compliance Analytics",
            color = Color.White,
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold
        )

        // Summary Card
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .padding(20.dp)
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceAround
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(text = "Total Collected", color = TextSecondary, fontSize = 12.sp)
                    Text(
                        text = String.format("%.2f kg", analytics?.totalWeightKg ?: 4.25f),
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Black,
                        color = PrimaryBlueLight
                    )
                }

                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(text = "Segregation Events", color = TextSecondary, fontSize = 12.sp)
                    Text(
                        text = "${analytics?.totalEvents ?: 18}",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Black,
                        color = SuccessGreen
                    )
                }
            }
        }

        Text(
            text = "Weight Distribution by Category",
            color = TextSecondary,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold
        )

        analytics?.byCategory?.forEach { cat ->
            val color = when (cat.category) {
                "YELLOW" -> CategoryYellow
                "RED" -> CategoryRed
                "WHITE" -> Color.White
                "BLUE" -> CategoryBlue
                else -> PrimaryBlue
            }

            Card(
                colors = CardDefaults.cardColors(containerColor = SurfaceDark),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = cat.category, color = color, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text(
                            text = String.format("%.2f kg (%d items)", cat.totalWeightKg, cat.eventCount),
                            color = Color.White,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    val pct = if ((analytics?.totalWeightKg ?: 1f) > 0f) {
                        (cat.totalWeightKg / (analytics?.totalWeightKg ?: 1f)).coerceIn(0f, 1f)
                    } else 0.25f
                    LinearProgressIndicator(
                        progress = { pct },
                        modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
                        color = color,
                        trackColor = SurfaceCard
                    )
                }
            }
        }
    }
}

