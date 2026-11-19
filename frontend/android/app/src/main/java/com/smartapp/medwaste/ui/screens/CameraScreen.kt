package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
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

data class ModelDetection(
    val itemName: String,
    val category: String,
    val confidence: Float,
    val chuteAngle: Int,
    val cpcbRule: String,
    val treatment: String,
    val requiresReview: Boolean
)

val MODEL_CATALOG = listOf(
    ModelDetection(
        itemName = "Hypodermic Needle & Syringe",
        category = "WHITE",
        confidence = 0.96f,
        chuteAngle = 180,
        cpcbRule = "CPCB BMW 2016 Cat 3 (Sharps Waste)",
        treatment = "Dry Heat Sterilization + Sharps pit encapsulation",
        requiresReview = false
    ),
    ModelDetection(
        itemName = "Blood-Soiled Gauze & Cotton Dressing",
        category = "YELLOW",
        confidence = 0.94f,
        chuteAngle = 0,
        cpcbRule = "CPCB BMW 2016 Cat 1 (Infectious Anatomical)",
        treatment = "Incineration in double-chamber incinerator (>1050°C)",
        requiresReview = false
    ),
    ModelDetection(
        itemName = "Contaminated Examination Gloves & Tubing",
        category = "RED",
        confidence = 0.91f,
        chuteAngle = 90,
        cpcbRule = "CPCB BMW 2016 Cat 2 (Recyclable Plastics)",
        treatment = "Autoclave / Shredding for registered plastic recyclers",
        requiresReview = false
    ),
    ModelDetection(
        itemName = "Glass Medicine Vials & Ampoules",
        category = "BLUE",
        confidence = 0.89f,
        chuteAngle = 270,
        cpcbRule = "CPCB BMW 2016 Cat 4 (Glassware & Metal Implants)",
        treatment = "Disinfection in 1% sodium hypochlorite / Autoclaving",
        requiresReview = false
    ),
    ModelDetection(
        itemName = "Cytotoxic Chemotherapy Drug Residue",
        category = "YELLOW",
        confidence = 0.82f,
        chuteAngle = 0,
        cpcbRule = "CPCB Schedule I (Cytotoxic Waste)",
        treatment = "High temperature incineration at >1200°C",
        requiresReview = true
    )
)

@HiltViewModel
class CameraViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    private val _snapshotTimestamp = MutableStateFlow(System.currentTimeMillis())
    val snapshotTimestamp: StateFlow<Long> = _snapshotTimestamp

    private val _catalogIndex = MutableStateFlow(0)
    val currentDetection = MutableStateFlow(MODEL_CATALOG[0])

    val isScanning = MutableStateFlow(false)

    init {
        // Poll ESP32-CAM snapshot every 2 seconds if connected
        viewModelScope.launch {
            while (true) {
                delay(2000)
                _snapshotTimestamp.value = System.currentTimeMillis()
            }
        }
    }

    fun scanNextItem() {
        viewModelScope.launch {
            isScanning.value = true
            delay(400) // Simulate ONNX inference time
            val next = (_catalogIndex.value + 1) % MODEL_CATALOG.size
            _catalogIndex.value = next
            currentDetection.value = MODEL_CATALOG[next]
            isScanning.value = false
        }
    }

    fun submitManualOverride(category: String) {
        viewModelScope.launch {
            robotRepository.manualOverride("ROBOT-MED-01", category)
            val current = currentDetection.value
            currentDetection.value = current.copy(
                category = category,
                requiresReview = false
            )
        }
    }
}

@Composable
fun CameraScreen(
    viewModel: CameraViewModel = hiltViewModel()
) {
    val timestamp by viewModel.snapshotTimestamp.collectAsState()
    val detection by viewModel.currentDetection.collectAsState()
    val isScanning by viewModel.isScanning.collectAsState()

    val camUrl = "${BuildConfig.DEFAULT_ESP32_CAM_URL}capture?t=$timestamp"

    val categoryColor = when (detection.category) {
        "YELLOW" -> CategoryYellow
        "RED" -> CategoryRed
        "WHITE" -> Color.White
        "BLUE" -> CategoryBlue
        else -> PrimaryBlueLight
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Top status row
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "AI Vision Scanner",
                    color = Color.White,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Black
                )
                Text(
                    text = "YOLOv8n ONNX • Point-of-Care Classifier",
                    color = TextSecondary,
                    fontSize = 12.sp
                )
            }
            Surface(
                color = Color(0xFFF59E0B).copy(alpha = 0.2f),
                shape = RoundedCornerShape(8.dp),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFF59E0B).copy(alpha = 0.5f))
            ) {
                Text(
                    text = "Demo Data",
                    color = Color(0xFFF59E0B),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                )
            }
        }

        // Live Camera Frame / Viewfinder Box
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(240.dp)
                .clip(RoundedCornerShape(16.dp))
                .border(2.dp, categoryColor.copy(alpha = 0.8f), RoundedCornerShape(16.dp))
                .background(Color(0xFF0F172A)),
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

            // Scanning reticle box
            Box(
                modifier = Modifier
                    .size(160.dp, 120.dp)
                    .border(2.dp, categoryColor, RoundedCornerShape(12.dp))
                    .background(categoryColor.copy(alpha = 0.08f)),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = if (isScanning) "ANALYZING..." else detection.itemName.take(20),
                    color = Color.White,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier
                        .background(Color.Black.copy(alpha = 0.7f), RoundedCornerShape(4.dp))
                        .padding(horizontal = 6.dp, vertical = 2.dp)
                )
            }

            // HUD Footer Overlay
            Box(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .fillMaxWidth()
                    .background(Color.Black.copy(alpha = 0.75f))
                    .padding(horizontal = 12.dp, vertical = 8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "ITEM: ${detection.itemName.uppercase()}",
                        color = categoryColor,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Black
                    )
                    Text(
                        text = "Conf: ${(detection.confidence * 100).toInt()}% • ${detection.chuteAngle}° Gate",
                        color = Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        // Trigger Scan Button
        Button(
            onClick = { viewModel.scanNextItem() },
            modifier = Modifier.fillMaxWidth(),
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryBlue),
            shape = RoundedCornerShape(12.dp),
            enabled = !isScanning
        ) {
            Icon(Icons.Default.CameraAlt, contentDescription = null, tint = Color.White)
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = if (isScanning) "Analyzing..." else "Scan Next Waste Item (AI Model)",
                color = Color.White,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp
            )
        }

        // Classification Card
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
                        text = "Target Chute: ${detection.category} BIN",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Black,
                        color = categoryColor
                    )
                    Surface(
                        color = if (detection.requiresReview) DangerRose.copy(alpha = 0.2f) else SuccessGreen.copy(alpha = 0.2f),
                        shape = RoundedCornerShape(6.dp)
                    ) {
                        Text(
                            text = if (detection.requiresReview) "⚠️ Review Req." else "✅ Verified",
                            color = if (detection.requiresReview) DangerRose else SuccessGreen,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = detection.cpcbRule,
                    color = Color.White.copy(alpha = 0.85f),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "Mandated Treatment: ${detection.treatment}",
                    color = TextSecondary,
                    fontSize = 11.sp,
                    modifier = Modifier.padding(top = 2.dp)
                )
            }
        }

        // Manual Override Controls
        Text(
            text = "Manual Category Override (Servo Chute Actuation)",
            color = TextSecondary,
            fontSize = 12.sp,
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
                Text("Yellow", color = CategoryYellowText, fontWeight = FontWeight.Bold, fontSize = 11.sp)
            }
            Button(
                onClick = { viewModel.submitManualOverride("RED") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = CategoryRed),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Red", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
            }
            Button(
                onClick = { viewModel.submitManualOverride("WHITE") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("White", color = Color.Black, fontWeight = FontWeight.Bold, fontSize = 11.sp)
            }
            Button(
                onClick = { viewModel.submitManualOverride("BLUE") },
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = CategoryBlue),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Blue", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
            }
        }
    }
}
