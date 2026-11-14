package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import coil.compose.AsyncImage
import coil.request.ImageRequest
import com.smartapp.medwaste.BuildConfig
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class CameraViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    private val _snapshotTimestamp = MutableStateFlow(System.currentTimeMillis())
    val snapshotTimestamp: StateFlow<Long> = _snapshotTimestamp

    val detectedCategory = MutableStateFlow("WHITE")
    val detectedItem = MutableStateFlow("hypodermic_needle")
    val confidence = MutableStateFlow(0.94f)
    val requiresManualReview = MutableStateFlow(false)

    init {
        // Poll ESP32-CAM snapshot every 2 seconds
        viewModelScope.launch {
            while (true) {
                delay(2000)
                _snapshotTimestamp.value = System.currentTimeMillis()
            }
        }
    }

    fun submitManualOverride(category: String) {
        viewModelScope.launch {
            robotRepository.manualOverride("ROBOT-MED-01", category)
            detectedCategory.value = category
            requiresManualReview.value = false
        }
    }
}

@Composable
fun CameraScreen(
    viewModel: CameraViewModel = hiltViewModel()
) {
    val timestamp by viewModel.snapshotTimestamp.collectAsState()
    val category by viewModel.detectedCategory.collectAsState()
    val item by viewModel.detectedItem.collectAsState()
    val confidence by viewModel.confidence.collectAsState()
    val requiresReview by viewModel.requiresManualReview.collectAsState()

    val camUrl = "${BuildConfig.DEFAULT_ESP32_CAM_URL}capture?t=$timestamp"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Live Camera Frame Box
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(280.dp)
                .clip(RoundedCornerShape(16.dp))
                .border(2.dp, SurfaceCard, RoundedCornerShape(16.dp))
                .background(Color.Black),
            contentAlignment = Alignment.Center
        ) {
            AsyncImage(
                model = ImageRequest.Builder(LocalContext.current)
                    .data(camUrl)
                    .crossfade(true)
                    .build(),
                contentDescription = "ESP32-CAM Chute View",
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )

            // Detection Tag Overlay
            Box(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(12.dp)
                    .background(Color.Black.copy(alpha = 0.7f), RoundedCornerShape(8.dp))
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Column {
                    Text(
                        text = "DETECTION: ${item.uppercase()}",
                        color = SuccessGreen,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Black
                    )
                    Text(
                        text = "Confidence: ${(confidence * 100).toInt()}% • Priority: $category",
                        color = Color.White,
                        fontSize = 11.sp
                    )
                }
            }
        }

        // Classification Card
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "AI Classification Result",
                    color = TextSecondary,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(4.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Target Chute: $category",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black,
                        color = when (category) {
                            "YELLOW" -> CategoryYellow
                            "RED" -> CategoryRed
                            "WHITE" -> Color.White
                            "BLUE" -> CategoryBlue
                            else -> PrimaryBlueLight
                        }
                    )
                    Text(
                        text = if (requiresReview) "Manual Review Needed" else "Autonomous",
                        fontSize = 12.sp,
                        color = if (requiresReview) DangerRose else SuccessGreen,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        // Manual Override Controls
        Text(
            text = "Manual Category Override (Gate Positioning)",
            color = TextSecondary,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Button(
                onClick = { viewModel.submitManualOverride("YELLOW") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = CategoryYellow),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Yellow", color = CategoryYellowText, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
            Button(
                onClick = { viewModel.submitManualOverride("RED") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = CategoryRed),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Red", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
            Button(
                onClick = { viewModel.submitManualOverride("WHITE") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("White", color = Color.Black, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
            Button(
                onClick = { viewModel.submitManualOverride("BLUE") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = CategoryBlue),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Blue", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
        }
    }
}

