package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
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
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class RemoteControlViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    private val _lastAck = MutableStateFlow<String?>(null)
    val lastAck: StateFlow<String?> = _lastAck

    fun sendCommand(action: String) {
        viewModelScope.launch {
            val res = robotRepository.sendCommand("ROBOT-MED-01", action)
            res.onSuccess {
                _lastAck.value = "Action '$action' dispatched successfully via MQTT."
            }.onFailure {
                _lastAck.value = "Failed to dispatch '$action': ${it.message}"
            }
        }
    }
}

@Composable
fun RemoteControlScreen(
    viewModel: RemoteControlViewModel = hiltViewModel()
) {
    val ackMessage by viewModel.lastAck.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "Robot Teleoperation & Commands",
            color = Color.White,
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold
        )

        if (ackMessage != null) {
            Card(
                colors = CardDefaults.cardColors(containerColor = SurfaceCard),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = ackMessage!!,
                    color = PrimaryBlueLight,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }

        // Navigation Controls Grid
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Button(
                onClick = { viewModel.sendCommand("START") },
                modifier = Modifier.weight(1f).height(60.dp),
                colors = ButtonDefaults.buttonColors(containerColor = SuccessGreen),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Default.PlayArrow, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("START", fontWeight = FontWeight.Black)
            }

            Button(
                onClick = { viewModel.sendCommand("STOP") },
                modifier = Modifier.weight(1f).height(60.dp),
                colors = ButtonDefaults.buttonColors(containerColor = WarningAmber),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Default.Pause, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("HALT", fontWeight = FontWeight.Black)
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Button(
                onClick = { viewModel.sendCommand("RETURN_TO_BASE") },
                modifier = Modifier.weight(1f).height(50.dp),
                colors = ButtonDefaults.buttonColors(containerColor = PrimaryBlue),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Default.Home, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("RETURN BASE")
            }

            Button(
                onClick = { viewModel.sendCommand("RECALIBRATE") },
                modifier = Modifier.weight(1f).height(50.dp),
                colors = ButtonDefaults.buttonColors(containerColor = SurfaceCard),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Default.Scale, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("TARE SCALES")
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // EMERGENCY STOP BUTTON
        Button(
            onClick = { viewModel.sendCommand("EMERGENCY_STOP") },
            modifier = Modifier
                .fillMaxWidth()
                .height(90.dp),
            colors = ButtonDefaults.buttonColors(containerColor = DangerRose),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Default.StopCircle, contentDescription = null, modifier = Modifier.size(32.dp))
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "EMERGENCY STOP",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 1.sp
                )
            }
        }
    }
}

