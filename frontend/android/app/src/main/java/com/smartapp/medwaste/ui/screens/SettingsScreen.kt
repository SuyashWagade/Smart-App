package com.smartapp.medwaste.ui.screens

import android.content.SharedPreferences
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
import com.smartapp.medwaste.BuildConfig
import com.smartapp.medwaste.data.repository.AuthRepository
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val authRepository: AuthRepository,
    private val prefs: SharedPreferences
) : ViewModel() {
    fun getServerUrl(): String = prefs.getString("server_url", BuildConfig.DEFAULT_SERVER_URL) ?: BuildConfig.DEFAULT_SERVER_URL
    fun getCamUrl(): String = prefs.getString("esp32_cam_url", BuildConfig.DEFAULT_ESP32_CAM_URL) ?: BuildConfig.DEFAULT_ESP32_CAM_URL

    fun saveSettings(serverUrl: String, camUrl: String) {
        prefs.edit()
            .putString("server_url", serverUrl)
            .putString("esp32_cam_url", camUrl)
            .apply()
    }

    fun getRole(): String = authRepository.getRole()
    fun getUsername(): String = authRepository.getUsername()

    fun logout() {
        authRepository.logout()
    }
}

@Composable
fun SettingsScreen(
    onLogout: () -> Unit,
    viewModel: SettingsViewModel = hiltViewModel()
) {
    var serverUrl by remember { mutableStateOf(viewModel.getServerUrl()) }
    var camUrl by remember { mutableStateOf(viewModel.getCamUrl()) }
    var savedNotice by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "System Configuration & Pairing",
            color = Color.White,
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold
        )

        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(text = "Staff Identity", color = TextSecondary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(text = "Operator: ${viewModel.getUsername()}", color = Color.White, fontWeight = FontWeight.SemiBold)
                    Text(text = "Role: ${viewModel.getRole().uppercase()}", color = PrimaryBlueLight, fontWeight = FontWeight.Bold)
                }
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(text = "Network & Endpoint Settings", color = TextSecondary, fontSize = 12.sp, fontWeight = FontWeight.Bold)

                OutlinedTextField(
                    value = serverUrl,
                    onValueChange = { serverUrl = it },
                    label = { Text("Cloud API Base URL") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp)
                )

                OutlinedTextField(
                    value = camUrl,
                    onValueChange = { camUrl = it },
                    label = { Text("ESP32-CAM Stream/Capture URL") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp)
                )

                Button(
                    onClick = {
                        viewModel.saveSettings(serverUrl, camUrl)
                        savedNotice = true
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = PrimaryBlue),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Save Settings")
                }

                if (savedNotice) {
                    Text("Settings saved successfully.", color = SuccessGreen, fontSize = 12.sp)
                }
            }
        }

        Button(
            onClick = {
                viewModel.logout()
                onLogout()
            },
            colors = ButtonDefaults.buttonColors(containerColor = SurfaceCard),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Sign Out", color = DangerRose, fontWeight = FontWeight.Bold)
        }
    }
}

