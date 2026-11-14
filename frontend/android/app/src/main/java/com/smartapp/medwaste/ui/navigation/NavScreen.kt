package com.smartapp.medwaste.ui.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.ui.graphics.vector.ImageVector

sealed class Screen(val route: String, val title: String, val icon: ImageVector? = null) {
    object Login : Screen("login", "Sign In")
    object Dashboard : Screen("dashboard", "Dashboard", Icons.Default.Dashboard)
    object LiveMap : Screen("live_map", "GPS Map", Icons.Default.Map)
    object Camera : Screen("camera", "Camera", Icons.Default.Videocam)
    object WasteLog : Screen("waste_log", "Waste Logs", Icons.Default.ListAlt)
    object Alerts : Screen("alerts", "Alerts", Icons.Default.Warning)
    object RemoteControl : Screen("remote_control", "Teleoperation", Icons.Default.Gamepad)
    object Reports : Screen("reports", "Reports", Icons.Default.Analytics)
    object Settings : Screen("settings", "Settings", Icons.Default.Settings)

    companion object {
        val bottomNavScreens = listOf(Dashboard, LiveMap, Camera, WasteLog, Alerts, RemoteControl)
    }
}

