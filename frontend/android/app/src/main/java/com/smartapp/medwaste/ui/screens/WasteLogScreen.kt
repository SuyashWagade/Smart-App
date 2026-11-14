package com.smartapp.medwaste.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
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
import com.smartapp.medwaste.data.local.WasteLogEntity
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.theme.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class WasteLogViewModel @Inject constructor(
    private val robotRepository: RobotRepository
) : ViewModel() {
    val cachedLogs = robotRepository.getCachedWasteLogs()

    private val _selectedCategory = MutableStateFlow("ALL")
    val selectedCategory: StateFlow<String> = _selectedCategory

    init {
        refreshLogs()
    }

    fun selectCategory(cat: String) {
        _selectedCategory.value = cat
    }

    fun refreshLogs() {
        viewModelScope.launch {
            robotRepository.refreshWasteLogs("ROBOT-MED-01")
        }
    }
}

@Composable
fun WasteLogScreen(
    viewModel: WasteLogViewModel = hiltViewModel()
) {
    val logs by viewModel.cachedLogs.collectAsState(initial = emptyList())
    val selectedCat by viewModel.selectedCategory.collectAsState()

    val categories = listOf("ALL", "YELLOW", "RED", "WHITE", "BLUE")

    val filteredLogs = if (selectedCat == "ALL") {
        logs
    } else {
        logs.filter { it.category == selectedCat }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(BackgroundDark)
            .padding(16.dp)
    ) {
        // Filter Chips Row
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(bottom = 12.dp)
        ) {
            items(categories) { cat ->
                FilterChip(
                    selected = (selectedCat == cat),
                    onClick = { viewModel.selectCategory(cat) },
                    label = { Text(cat) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = PrimaryBlue,
                        selectedLabelColor = Color.White
                    )
                )
            }
        }

        // List of Collection Events
        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(filteredLogs) { log ->
                WasteLogRow(log = log)
            }
        }
    }
}

@Composable
fun WasteLogRow(log: WasteLogEntity) {
    val catColor = when (log.category) {
        "YELLOW" -> CategoryYellow
        "RED" -> CategoryRed
        "WHITE" -> Color.White
        "BLUE" -> CategoryBlue
        else -> TextSecondary
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = SurfaceDark),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .padding(14.dp)
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = log.category,
                        fontWeight = FontWeight.Black,
                        color = catColor,
                        fontSize = 15.sp
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = if (log.wasManualOverride) "Manual" else "AI Auto",
                        fontSize = 10.sp,
                        color = if (log.wasManualOverride) WarningAmber else SuccessGreen,
                        fontWeight = FontWeight.Bold
                    )
                }
                Text(
                    text = "${log.sourceWard} • ${log.collectionTime.take(16).replace("T", " ")}",
                    fontSize = 11.sp,
                    color = TextSecondary
                )
            }

            Text(
                text = String.format("%.2f kg", log.weightKg),
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = Color.White
            )
        }
    }
}

