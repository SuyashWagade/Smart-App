package com.smartapp.medwaste.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.smartapp.medwaste.ui.theme.*

@Composable
fun BinCard(
    category: String,
    levelPct: Float,
    weightKg: Float,
    status: String,
    modifier: Modifier = Modifier
) {
    val (bgColor, borderColor, textColor, catTitle, barColor) = when (category.uppercase()) {
        "YELLOW" -> Quintuple(CategoryYellowBg, CategoryYellow, CategoryYellowText, "Infectious Waste", CategoryYellow)
        "RED" -> Quintuple(CategoryRedBg, CategoryRed, CategoryRedText, "Pathological Waste", CategoryRed)
        "WHITE" -> Quintuple(CategoryWhite, CategoryWhiteBorder, CategoryWhiteText, "Sharps & Needles", Color(0xFF475569))
        "BLUE" -> Quintuple(CategoryBlueBg, CategoryBlue, CategoryBlueText, "Pharmaceuticals", CategoryBlue)
        else -> Quintuple(SurfaceCard, SurfaceCard, TextPrimary, "Unknown Waste", PrimaryBlue)
    }

    Card(
        modifier = modifier
            .fillMaxWidth()
            .border(2.dp, borderColor, RoundedCornerShape(16.dp)),
        colors = CardDefaults.cardColors(containerColor = bgColor),
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = category.uppercase(),
                        fontWeight = FontWeight.Black,
                        fontSize = 18.sp,
                        color = textColor
                    )
                    Text(
                        text = catTitle,
                        fontSize = 12.sp,
                        color = textColor.copy(alpha = 0.8f)
                    )
                }

                val chipBg = when (status) {
                    "FULL" -> DangerRose
                    "WARNING" -> WarningAmber
                    else -> SuccessGreen
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(chipBg)
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = status,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Level Progress Bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(text = "Fill Level:", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = textColor)
                Text(text = "${levelPct.toInt()}%", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = textColor)
            }
            Spacer(modifier = Modifier.height(4.dp))
            LinearProgressIndicator(
                progress = { (levelPct / 100f).coerceIn(0f, 1f) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(RoundedCornerShape(4.dp)),
                color = barColor,
                trackColor = Color.LightGray.copy(alpha = 0.5f)
            )

            Spacer(modifier = Modifier.height(8.dp))

            // Weight Indicator
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(text = "Weight (Load Cell):", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = textColor)
                Text(text = String.format("%.2f kg", weightKg), fontSize = 13.sp, fontWeight = FontWeight.Bold, color = textColor)
            }
        }
    }
}

private data class Quintuple<A, B, C, D, E>(val first: A, val second: B, val third: C, val fourth: D, val fifth: E)

@Composable
fun StateBadge(state: String) {
    val (color, text) = when (state.uppercase()) {
        "NAVIGATING" -> Pair(SuccessGreen, "NAVIGATING")
        "SEGREGATING" -> Pair(CategoryBlue, "SEGREGATING")
        "FULL" -> Pair(DangerRose, "BIN FULL")
        "EMERGENCY_STOP" -> Pair(DangerRose, "E-STOP")
        "RETURNING" -> Pair(WarningAmber, "RETURNING")
        else -> Pair(TextSecondary, state)
    }

    Surface(
        color = color.copy(alpha = 0.15f),
        border = androidx.compose.foundation.BorderStroke(1.dp, color),
        shape = RoundedCornerShape(8.dp)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(color)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = text,
                color = color,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold
            )
        }
    }
}

@Composable
fun CriticalAlertBanner(message: String, onAcknowledge: () -> Unit) {
    AnimatedVisibility(visible = message.isNotEmpty()) {
        Card(
            colors = CardDefaults.cardColors(containerColor = DangerRose),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 12.dp)
        ) {
            Row(
                modifier = Modifier
                    .padding(12.dp)
                    .fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = Color.White)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = message,
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Button(
                    onClick = onAcknowledge,
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Black.copy(alpha = 0.3f)),
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text("Clear", color = Color.White, fontSize = 11.sp)
                }
            }
        }
    }
}

