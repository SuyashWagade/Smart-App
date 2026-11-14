package com.smartapp.medwaste.data.local

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "cached_waste_logs")
data class WasteLogEntity(
    @PrimaryKey val id: String,
    val deviceId: String,
    val category: String,
    val sourceWard: String,
    val weightKg: Float,
    val confidence: Float,
    val wasManualOverride: Boolean,
    val collectionTime: String
)

@Entity(tableName = "cached_alerts")
data class AlertEntity(
    @PrimaryKey val id: String,
    val deviceId: String,
    val alertType: String,
    val severity: String,
    val message: String,
    val binCategory: String?,
    val acknowledged: Boolean,
    val createdAt: String
)

@Dao
interface WasteLogDao {
    @Query("SELECT * FROM cached_waste_logs ORDER BY collectionTime DESC")
    fun getAllLogs(): Flow<List<WasteLogEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLogs(logs: List<WasteLogEntity>)

    @Query("DELETE FROM cached_waste_logs")
    suspend fun clearLogs()
}

@Dao
interface AlertDao {
    @Query("SELECT * FROM cached_alerts ORDER BY createdAt DESC")
    fun getAllAlerts(): Flow<List<AlertEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAlerts(alerts: List<AlertEntity>)

    @Query("UPDATE cached_alerts SET acknowledged = 1 WHERE id = :alertId")
    suspend fun markAcknowledged(alertId: String)
}

@Database(entities = [WasteLogEntity::class, AlertEntity::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() {
    abstract fun wasteLogDao(): WasteLogDao
    abstract fun alertDao(): AlertDao
}

