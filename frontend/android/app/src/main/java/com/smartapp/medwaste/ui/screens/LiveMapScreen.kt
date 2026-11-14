package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.android.gms.maps.model.CameraPosition
import com.google.android.gms.maps.model.LatLng
import com.google.maps.android.compose.*
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class LiveMapViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    val telemetry = robotRepository.telemetryFlow

    private val _routeHistory = MutableStateFlow<List<LatLng>>(emptyList())
    val routeHistory: StateFlow<List<LatLng>> = _routeHistory

    init {
        fetchRouteHistory()
    }

    fun fetchRouteHistory() {
        viewModelScope.launch {
            val result = robotRepository.getGpsRoute("ROBOT-MED-01")
            result.onSuccess { points ->
                _routeHistory.value = points.map { LatLng(it.lat, it.lon) }
            }
        }
    }
}

@Composable
fun LiveMapScreen(
    viewModel: LiveMapViewModel = hiltViewModel()
) {
    val telemetry by viewModel.telemetry.collectAsState(initial = null)
    val routeHistory by viewModel.routeHistory.collectAsState()

    val currentPos = LatLng(
        telemetry?.lat ?: 12.971598,
        telemetry?.lon ?: 77.594566
    )

    val cameraPositionState = rememberCameraPositionState {
        position = CameraPosition.fromLatLngZoom(currentPos, 18f)
    }

    LaunchedEffect(currentPos) {
        cameraPositionState.position = CameraPosition.fromLatLngZoom(currentPos, 18f)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
    ) {
        // Map Info Header
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = "Current Ward Location",
                        fontSize = 12.sp,
                        color = TextSecondary
                    )
                    Text(
                        text = telemetry?.currentWard ?: "ICU Complex B",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
                Column(horizontalAlignment = androidx.compose.ui.Alignment.End) {
                    Text(
                        text = String.format("Lat: %.6f", currentPos.latitude),
                        fontSize = 11.sp,
                        color = TextSecondary
                    )
                    Text(
                        text = String.format("Lon: %.6f", currentPos.longitude),
                        fontSize = 11.sp,
                        color = TextSecondary
                    )
                }
            }
        }

        // Google Maps View
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .padding(bottom = 16.dp)
        ) {
            GoogleMap(
                modifier = Modifier.fillMaxSize(),
                cameraPositionState = cameraPositionState,
                uiSettings = MapUiSettings(zoomControlsEnabled = false, myLocationButtonEnabled = false)
            ) {
                // Robot Marker
                Marker(
                    state = MarkerState(position = currentPos),
                    title = "ROBOT-MED-01",
                    snippet = "State: ${telemetry?.state ?: "IDLE"}"
                )

                // Trajectory Path
                if (routeHistory.isNotEmpty()) {
                    Polyline(
                        points = routeHistory,
                        color = PrimaryBlue,
                        width = 8f
                    )
                }
            }
        }
    }
}

