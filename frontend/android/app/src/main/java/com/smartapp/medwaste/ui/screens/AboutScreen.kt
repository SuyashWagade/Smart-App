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
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.smartapp.medwaste.ui.theme.*

@Composable
fun AboutScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Hero Header Card
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(
                    imageVector = Icons.Default.Shield,
                    contentDescription = null,
                    tint = PrimaryBlueLight,
                    modifier = Modifier.size(48.dp)
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Smart Medical Waste System",
                    color = Color.White,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Black
                )
                Text(
                    text = "Autonomous Biohazard Collection & Segregation",
                    color = TextSecondary,
                    fontSize = 12.sp
                )
                Spacer(modifier = Modifier.height(10.dp))
                Surface(
                    color = PrimaryBlue.copy(alpha = 0.2f),
                    shape = RoundedCornerShape(8.dp),
                    border = androidx.compose.foundation.BorderStroke(1.dp, PrimaryBlue)
                ) {
                    Text(
                        text = "CPCB BMW Rules 2016 Compliant • v2.0",
                        color = PrimaryBlueLight,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }
        }

        // Project Objective
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "PROJECT OBJECTIVE",
                    color = PrimaryBlueLight,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 1.sp
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Automates point-of-care medical waste segregation in hospital wards using an autonomous robot AGV, embedded sensors (HX711 Load Cells + HC-SR04 Ultrasonic), an Edge-AI YOLO vision coprocessor, and cloud telemetry to eliminate needle-stick injuries and ensure regulatory compliance.",
                    color = Color.White.copy(alpha = 0.9f),
                    fontSize = 13.sp,
                    lineHeight = 18.sp
                )
            }
        }

        // CPCB 2016 Color Coding
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "CPCB BMW RULES 2016 CATEGORIES",
                    color = CategoryYellow,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 1.sp
                )
                Spacer(modifier = Modifier.height(10.dp))

                CategoryItem(
                    colorName = "YELLOW BIN",
                    itemDesc = "Human tissues, soiled cotton, blood bags, dressings, chemotherapy drugs",
                    treatment = "Incineration / Plasma Pyrolysis (>1050°C)",
                    accent = CategoryYellow
                )
                Spacer(modifier = Modifier.height(8.dp))
                CategoryItem(
                    colorName = "RED BIN",
                    itemDesc = "Contaminated recyclable plastics: tubing, bottles, catheters, gloves, syringes without needles",
                    treatment = "Autoclaving / Shredding followed by recycling",
                    accent = CategoryRed
                )
                Spacer(modifier = Modifier.height(8.dp))
                CategoryItem(
                    colorName = "WHITE TRANSLUCENT",
                    itemDesc = "Sharps waste: needles, scalpels, surgical blades, cannulas, broken glass",
                    treatment = "Dry Heat Sterilization + Sharps pit encapsulation",
                    accent = Color.White
                )
                Spacer(modifier = Modifier.height(8.dp))
                CategoryItem(
                    colorName = "BLUE BIN",
                    itemDesc = "Glassware & Metallic Implants: medicine vials, ampoules, orthopedic pins",
                    treatment = "1% Sodium Hypochlorite soaking / Autoclaving",
                    accent = CategoryBlue
                )
            }
        }

        // Hardware & Embedded Specifications
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "HARDWARE & SENSOR ARCHITECTURE",
                    color = SuccessGreen,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 1.sp
                )
                Spacer(modifier = Modifier.height(10.dp))

                SpecRow("ESP32 Controller", "Dual-Core 240MHz, FreeRTOS C++")
                SpecRow("Load Cells (Weight)", "4x HX711 24-bit ADC, ±5g precision")
                SpecRow("Fill Level Sensors", "4x HC-SR04 Ultrasonic Range Transducers")
                SpecRow("Chute Actuators", "SG90 Servo Motors (0°, 90°, 180°, 270°)")
                SpecRow("GPS Tracking", "U-Blox NEO-6M High Precision Satellite")
                SpecRow("Edge AI Coprocessor", "Raspberry Pi 4B+ (YOLOv8n ONNX C++17)")
                SpecRow("IoT Communication", "Eclipse Mosquitto MQTT (Port 1883, QoS 1)")
            }
        }

        // Team & System Info
        Card(
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Designed for Hospital Safety & Biomedical Automation",
                    color = TextSecondary,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Developed by Suyash Wagade & Team • 2026",
                    color = PrimaryBlueLight,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@Composable
fun CategoryItem(colorName: String, itemDesc: String, treatment: String, accent: Color) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(BackgroundDark, RoundedCornerShape(8.dp))
            .border(1.dp, accent.copy(alpha = 0.5f), RoundedCornerShape(8.dp))
            .padding(10.dp)
    ) {
        Text(text = colorName, color = accent, fontSize = 12.sp, fontWeight = FontWeight.Black)
        Text(text = "Items: $itemDesc", color = Color.White.copy(alpha = 0.85f), fontSize = 11.sp)
        Text(text = "Treatment: $treatment", color = TextSecondary, fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun SpecRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(text = label, color = TextSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
        Text(text = value, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
    }
}

