package com.smartapp.medwaste

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.*
import com.smartapp.medwaste.data.repository.AuthRepository
import com.smartapp.medwaste.ui.navigation.Screen
import com.smartapp.medwaste.ui.screens.*
import com.smartapp.medwaste.ui.theme.BackgroundDark
import com.smartapp.medwaste.ui.theme.PrimaryBlue
import com.smartapp.medwaste.ui.theme.SmartMedWasteTheme
import com.smartapp.medwaste.ui.theme.SurfaceDark
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var authRepository: AuthRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            SmartMedWasteTheme {
                val navController = rememberNavController()
                val startDestination = if (authRepository.isLoggedIn()) Screen.Dashboard.route else Screen.Login.route

                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route
                val showBottomBar = currentRoute != Screen.Login.route

                Scaffold(
                    modifier = Modifier.fillMaxSize(),
                    containerColor = BackgroundDark,
                    topBar = {
                        if (showBottomBar) {
                            @OptIn(ExperimentalMaterial3Api::class)
                            TopAppBar(
                                title = { Text("Smart Med-Waste Robot", color = Color.White) },
                                colors = TopAppBarDefaults.topAppBarColors(containerColor = SurfaceDark),
                                actions = {
                                    IconButton(onClick = { navController.navigate(Screen.About.route) }) {
                                        Icon(Icons.Default.Info, contentDescription = "About Project", tint = Color.White)
                                    }
                                    IconButton(onClick = { navController.navigate(Screen.Settings.route) }) {
                                        Icon(Icons.Default.Settings, contentDescription = "Settings", tint = Color.White)
                                    }
                                }
                            )
                        }
                    },
                    bottomBar = {
                        if (showBottomBar) {
                            NavigationBar(containerColor = SurfaceDark) {
                                Screen.bottomNavScreens.forEach { screen ->
                                    NavigationBarItem(
                                        icon = { screen.icon?.let { Icon(it, contentDescription = screen.title) } },
                                        label = { Text(screen.title) },
                                        selected = currentRoute == screen.route,
                                        colors = NavigationBarItemDefaults.colors(
                                            selectedIconColor = PrimaryBlue,
                                            selectedTextColor = PrimaryBlue,
                                            unselectedIconColor = Color.LightGray,
                                            unselectedTextColor = Color.LightGray
                                        ),
                                        onClick = {
                                            navController.navigate(screen.route) {
                                                popUpTo(navController.graph.findStartDestination().id) {
                                                    saveState = true
                                                }
                                                launchSingleTop = true
                                                restoreState = true
                                            }
                                        }
                                    )
                                }
                            }
                        }
                    }
                ) { innerPadding ->
                    NavHost(
                        navController = navController,
                        startDestination = startDestination,
                        modifier = Modifier.padding(innerPadding)
                    ) {
                        composable(Screen.Login.route) {
                            LoginScreen(onLoginSuccess = {
                                navController.navigate(Screen.Dashboard.route) {
                                    popUpTo(Screen.Login.route) { inclusive = true }
                                }
                            })
                        }
                        composable(Screen.Dashboard.route) { DashboardScreen() }
                        composable(Screen.LiveMap.route) { LiveMapScreen() }
                        composable(Screen.Camera.route) { CameraScreen() }
                        composable(Screen.WasteLog.route) { WasteLogScreen() }
                        composable(Screen.Alerts.route) { AlertsScreen() }
                        composable(Screen.RemoteControl.route) { RemoteControlScreen() }
                        composable(Screen.Reports.route) { ReportsScreen() }
                        composable(Screen.About.route) { AboutScreen() }
                        composable(Screen.Settings.route) {
                            SettingsScreen(onLogout = {
                                navController.navigate(Screen.Login.route) {
                                    popUpTo(Screen.Dashboard.route) { inclusive = true }
                                }
                            })
                        }
                    }
                }
            }
        }
    }
}

