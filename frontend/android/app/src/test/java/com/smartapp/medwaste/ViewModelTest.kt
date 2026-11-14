package com.smartapp.medwaste

import com.smartapp.medwaste.data.model.TokenResponse
import com.smartapp.medwaste.data.repository.AuthRepository
import com.smartapp.medwaste.data.repository.RobotRepository
import com.smartapp.medwaste.ui.screens.DashboardViewModel
import com.smartapp.medwaste.ui.screens.LoginUiState
import com.smartapp.medwaste.ui.screens.LoginViewModel
import io.mockk.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.emptyFlow
import kotlinx.coroutines.test.*
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class ViewModelTest {

    private val testDispatcher = StandardTestDispatcher()
    private val authRepo = mockk<AuthRepository>(relaxed = true)
    private val robotRepo = mockk<RobotRepository>(relaxed = true)

    @Before
    fun setUp() {
        Dispatchers.setMain(testDispatcher)
        every { robotRepo.telemetryFlow } returns emptyFlow()
        every { robotRepo.alertFlow } returns emptyFlow()
        every { robotRepo.isConnected } returns emptyFlow()
    }

    @After
    fun tearDown() {
        Dispatchers.resetMain()
    }

    @Test
    fun `login success sets success state with user role`() = runTest {
        coEvery { authRepo.login("admin", "admin123") } returns Result.success(
            TokenResponse("jwt.token", "bearer", "admin", "u-1", "admin")
        )

        val vm = LoginViewModel(authRepo)
        vm.login("admin", "admin123")
        testDispatcher.scheduler.advanceUntilIdle()

        assertTrue(vm.loginState.value is LoginUiState.Success)
        assertEquals("admin", (vm.loginState.value as LoginUiState.Success).role)
    }

    @Test
    fun `login failure sets error state with message`() = runTest {
        coEvery { authRepo.login("wrong", "pass") } returns Result.failure(
            Exception("Invalid credentials")
        )

        val vm = LoginViewModel(authRepo)
        vm.login("wrong", "pass")
        testDispatcher.scheduler.advanceUntilIdle()

        assertTrue(vm.loginState.value is LoginUiState.Error)
        assertEquals("Invalid credentials", (vm.loginState.value as LoginUiState.Error).message)
    }

    @Test
    fun `dashboard connects websocket on init`() = runTest {
        val vm = DashboardViewModel(robotRepo)
        verify { robotRepo.connectWebSocket(any()) }
    }
}

