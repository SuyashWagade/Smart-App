import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import {
  Play,
  Pause,
  RotateCcw,
  OctagonAlert,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Cpu,
  BatteryCharging,
  Sliders,
  Clock,
  Radio,
  CheckCircle2,
  Terminal,
  Activity,
  Zap,
  Navigation,
  ShieldAlert,
} from 'lucide-react-native';
import { LineChart } from 'react-native-gifted-charts';
import { DemoBadge } from '../../components/common/DemoBadge';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type RobotId = 'ROBOT-MED-01' | 'ROBOT-MED-02';
type NavMode = 'AUTO' | 'MANUAL';
type DPadDirection = 'STOP' | 'FORWARD' | 'REVERSE' | 'LEFT' | 'RIGHT';

interface RobotProfile {
  id: RobotId;
  callsign: string;
  location: string;
  battery: number;
  voltage: string;
  sensorHealth: number;
  sensorDetail: string;
  status: 'ONLINE' | 'STANDBY';
  speed: string;
  payload: string;
}

const ROBOT_PROFILES: Record<RobotId, RobotProfile> = {
  'ROBOT-MED-01': {
    id: 'ROBOT-MED-01',
    callsign: 'AGV 01 ICU',
    location: 'ICU Ward 3F • Clean Zone',
    battery: 92,
    voltage: '25.2V LiFePO4',
    sensorHealth: 99.4,
    sensorDetail: 'LiDAR + 8x Ultrasonic OK',
    status: 'ONLINE',
    speed: '0.45 m/s',
    payload: '18.4 kg / 45 kg',
  },
  'ROBOT-MED-02': {
    id: 'ROBOT-MED-02',
    callsign: 'AGV 02 Trauma',
    location: 'Trauma Emergency • Bay 2',
    battery: 78,
    voltage: '24.1V LiFePO4',
    sensorHealth: 97.8,
    sensorDetail: 'LiDAR + RealSense Depth OK',
    status: 'ONLINE',
    speed: '0.00 m/s (Idle)',
    payload: '8.2 kg / 45 kg',
  },
};

interface BinDoorConfig {
  key: 'YELLOW' | 'RED' | 'WHITE' | 'BLUE';
  label: string;
  category: string;
  hex: string;
  chuteAngle: number;
  description: string;
}

const BIN_DOORS: BinDoorConfig[] = [
  {
    key: 'YELLOW',
    label: 'Yellow Bin',
    category: 'Infectious Waste',
    hex: '#FCD34D',
    chuteAngle: 0,
    description: 'Cotton, dressings, IV sets',
  },
  {
    key: 'RED',
    label: 'Red Bin',
    category: 'Pathological Waste',
    hex: '#EF4444',
    chuteAngle: 90,
    description: 'Anatomical tissues, organs',
  },
  {
    key: 'WHITE',
    label: 'White Bin',
    category: 'Sharps Waste',
    hex: '#F9FAFB',
    chuteAngle: 180,
    description: 'Needles, scalpels, cannulas',
  },
  {
    key: 'BLUE',
    label: 'Blue Bin',
    category: 'Pharmaceutical Waste',
    hex: '#3B82F6',
    chuteAngle: 270,
    description: 'Expired vials, ampoules',
  },
];

interface CommandLogEntry {
  id: string;
  timestamp: string;
  topic: string;
  command: string;
  details: string;
  status: 'ACK' | 'EXECUTED';
}

const INITIAL_LOGS: CommandLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '09:44:22',
    topic: 'hosp/agv/ROBOT-MED-01/cmd',
    command: 'HEARTBEAT_POLL',
    details: 'Telemetry sync • QoS 1',
    status: 'ACK',
  },
  {
    id: 'log-2',
    timestamp: '09:43:50',
    topic: 'hosp/agv/ROBOT-MED-01/cmd',
    command: 'NAV_WAYPOINT_REACHED',
    details: 'ICU Ward 3F Bay 3 reached',
    status: 'EXECUTED',
  },
  {
    id: 'log-3',
    timestamp: '09:42:15',
    topic: 'hosp/agv/ROBOT-MED-01/cmd',
    command: 'CHUTE_PURGE_CYCLE',
    details: 'Yellow chute gate closed (0°)',
    status: 'ACK',
  },
  {
    id: 'log-4',
    timestamp: '09:40:02',
    topic: 'hosp/agv/ROBOT-MED-01/cmd',
    command: 'SET_NAV_MODE',
    details: 'Autonomous Costmap SLAM',
    status: 'ACK',
  },
  {
    id: 'log-5',
    timestamp: '09:38:40',
    topic: 'hosp/agv/ROBOT-MED-01/cmd',
    command: 'START_PATROL',
    details: 'ICU scheduled waste sweep',
    status: 'EXECUTED',
  },
];

const TELEMETRY_SPEED_DATA = [
  { value: 0.15, label: '09:40' },
  { value: 0.38, label: '09:41' },
  { value: 0.45, label: '09:42' },
  { value: 0.42, label: '09:43' },
  { value: 0.28, label: '09:44' },
  { value: 0.45, label: '09:45' },
];

export const RobotControlScreen = () => {
  const [selectedRobot, setSelectedRobot] = useState<RobotId>('ROBOT-MED-01');
  const [mode, setMode] = useState<NavMode>('AUTO');
  const [currentDirection, setCurrentDirection] = useState<DPadDirection>('STOP');
  const [lastCommand, setLastCommand] = useState<string>('START_MISSION');
  const [lastCommandTime, setLastCommandTime] = useState<string>('09:44:22');
  const [commandLogs, setCommandLogs] = useState<CommandLogEntry[]>(INITIAL_LOGS);
  const [isEmergencyStopped, setIsEmergencyStopped] = useState<boolean>(false);

  const activeRobot = ROBOT_PROFILES[selectedRobot];

  // Helper to publish command to MQTT and update command logs
  const transmitMqttCommand = (
    command: string,
    details: string,
    alertTitle: string,
    alertDescription: string
  ) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour12: false });
    const topic = `hosp/agv/${selectedRobot}/cmd`;

    setLastCommand(command);
    setLastCommandTime(timeStr);

    const newLogEntry: CommandLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeStr,
      topic,
      command,
      details,
      status: 'ACK',
    };

    setCommandLogs((prevLogs) => [newLogEntry, ...prevLogs.slice(0, 4)]);

    Alert.alert(
      alertTitle,
      `${alertDescription}\n\n📡 MQTT Topic: ${topic}\n📦 Payload: {"command": "${command}", "target": "${selectedRobot}", "details": "${details}"}`
    );
  };

  // Robot selection handler
  const handleSelectRobot = (robotId: RobotId) => {
    if (robotId === selectedRobot) return;
    setSelectedRobot(robotId);
    transmitMqttCommand(
      'SELECT_ACTIVE_AGV',
      `Switched teleoperation target to ${ROBOT_PROFILES[robotId].callsign}`,
      'Active AGV Target Changed',
      `Connected teleoperation session to ${ROBOT_PROFILES[robotId].callsign} (${robotId}).`
    );
  };

  // Navigation mode toggle handler
  const handleToggleMode = (newMode: NavMode) => {
    setMode(newMode);
    if (newMode === 'AUTO') {
      setCurrentDirection('STOP');
    }
    transmitMqttCommand(
      'SET_NAVIGATION_MODE',
      newMode === 'AUTO' ? 'Autonomous SLAM Route' : 'Manual Teleoperation Mode',
      `Navigation Mode: ${newMode}`,
      newMode === 'AUTO'
        ? 'Autonomous SLAM navigation engaged. AGV will follow scheduled hospital costmap waypoints.'
        : 'Manual teleoperation enabled. Safety LiDAR collision-avoidance remains active.'
    );
  };

  // Quick mission actions handlers
  const handleStartMission = () => {
    if (isEmergencyStopped) {
      Alert.alert(
        'E-Stop Active',
        'Cannot start mission while Emergency Brake is engaged. Clear E-Stop first.'
      );
      return;
    }
    transmitMqttCommand(
      'START_MISSION',
      'Autonomous Patrol & Waste Collection Route',
      'Mission Started',
      `AGV ${activeRobot.callsign} has started its scheduled waste collection run.`
    );
  };

  const handlePauseMission = () => {
    transmitMqttCommand(
      'PAUSE_MISSION',
      'Hold position at current coordinate',
      'Mission Paused',
      `AGV ${activeRobot.callsign} is holding its current position. Drive motors are idle.`
    );
  };

  const handleReturnBase = () => {
    transmitMqttCommand(
      'RETURN_BASE',
      'Route to Charging Dock Station A',
      'Return to Base Initiated',
      `AGV ${activeRobot.callsign} is calculating return route to autonomous docking station.`
    );
  };

  // Emergency Stop handler
  const handleEmergencyStop = () => {
    setIsEmergencyStopped(true);
    setCurrentDirection('STOP');
    setLastCommand('EMERGENCY_STOP');
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour12: false });
    setLastCommandTime(timeStr);

    const estopEntry: CommandLogEntry = {
      id: `estop-${Date.now()}`,
      timestamp: timeStr,
      topic: `hosp/agv/${selectedRobot}/estop`,
      command: 'EMERGENCY_STOP',
      details: 'Instant motor brake & all chute doors locked',
      status: 'ACK',
    };
    setCommandLogs((prev) => [estopEntry, ...prev.slice(0, 4)]);

    Alert.alert(
      '🚨 EMERGENCY STOP ACTIVATED',
      `CRITICAL HALT transmitted to ${activeRobot.callsign} (${selectedRobot})!\n\n• Drive propulsion killed immediately\n• Dynamic electromagnetic brakes locked\n• All 4 servo waste chute gates latched shut\n\nTopic: hosp/agv/${selectedRobot}/estop`,
      [
        {
          text: 'RESET / RESUME',
          style: 'destructive',
          onPress: () => {
            setIsEmergencyStopped(false);
            transmitMqttCommand(
              'CLEAR_ESTOP',
              'Safety interlock reset to STANDBY',
              'E-Stop Cleared',
              `Emergency brake released on ${activeRobot.callsign}. System standing by.`
            );
          },
        },
        { text: 'KEEP LOCKED', style: 'cancel' },
      ]
    );
  };

  // D-Pad Directional Controller handlers
  const handleDPadPress = (direction: DPadDirection) => {
    if (isEmergencyStopped) {
      Alert.alert(
        'E-Stop Active',
        'Cannot teleoperate robot while Emergency Stop is engaged. Reset E-Stop first.'
      );
      return;
    }

    if (mode === 'AUTO') {
      Alert.alert(
        'Autonomous Mode Active',
        'Switch to MANUAL mode to use the D-Pad teleoperation controller.',
        [
          {
            text: 'Switch to MANUAL',
            onPress: () => handleToggleMode('MANUAL'),
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
      return;
    }

    setCurrentDirection(direction);

    const directionDetails: Record<DPadDirection, { cmd: string; desc: string }> = {
      FORWARD: { cmd: 'MOVE_FORWARD', desc: 'Forward vector • 0.35 m/s' },
      REVERSE: { cmd: 'MOVE_REVERSE', desc: 'Reverse vector • 0.20 m/s' },
      LEFT: { cmd: 'TURN_LEFT', desc: 'Pivot Left • +0.40 rad/s' },
      RIGHT: { cmd: 'TURN_RIGHT', desc: 'Pivot Right • -0.40 rad/s' },
      STOP: { cmd: 'HOLD_POSITION', desc: 'Active brake • 0.00 m/s' },
    };

    const { cmd, desc } = directionDetails[direction];

    transmitMqttCommand(
      cmd,
      desc,
      `Teleop: ${direction}`,
      `Published directional pulse: ${cmd} to ${activeRobot.callsign}.`
    );
  };

  // Bin door actuation handler
  const handleBinChuteActuation = (door: BinDoorConfig) => {
    if (isEmergencyStopped) {
      Alert.alert(
        'E-Stop Active',
        'Cannot actuate waste chutes while Emergency Stop is engaged.'
      );
      return;
    }

    transmitMqttCommand(
      `ACTUATE_CHUTE_${door.key}`,
      `${door.category} • Servo angle ${door.chuteAngle}° • 5s Cycle`,
      `Chute Actuated: ${door.label}`,
      `Opening ${door.category} (${door.label}) chute gate via ESP32 servo at ${door.chuteAngle}°.\nGate will auto-close after 5-second deposition window.`
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Header: Robot Teleoperation + DemoBadge */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Robot Teleoperation</Text>
          <Text style={styles.headerSubtitle}>
            Direct MQTT Telemetry & Chute Actuation
          </Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Emergency Stop Active Banner (if triggered) */}
      {isEmergencyStopped && (
        <View style={styles.emergencyWarningBanner}>
          <ShieldAlert size={18} color="#EF4444" />
          <Text style={styles.emergencyWarningText}>
            E-STOP ACTIVE: Propulsion halted & all chutes locked shut
          </Text>
        </View>
      )}

      {/* 2. Robot Selector: two selectable cards */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>SELECT TARGET AGV UNIT</Text>
        <View style={styles.livePulseContainer}>
          <View style={styles.pulseDot} />
          <Text style={styles.livePulseText}>MQTT BROKER LIVE</Text>
        </View>
      </View>

      <View style={styles.robotSelectorContainer}>
        {(['ROBOT-MED-01', 'ROBOT-MED-02'] as const).map((rId) => {
          const robot = ROBOT_PROFILES[rId];
          const isSelected = selectedRobot === rId;

          return (
            <TouchableOpacity
              key={rId}
              style={[
                styles.robotCard,
                isSelected && styles.robotCardSelected,
              ]}
              onPress={() => handleSelectRobot(rId)}
              activeOpacity={0.8}
            >
              <View style={styles.robotCardHeader}>
                <View style={styles.robotNameRow}>
                  <Text style={[styles.robotCallsign, isSelected && styles.robotCallsignSelected]}>
                    {robot.callsign}
                  </Text>
                  {isSelected && (
                    <View style={styles.activeCheckBadge}>
                      <CheckCircle2 size={12} color="#3B82F6" />
                    </View>
                  )}
                </View>
                <View style={styles.statusDotRow}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.statusText}>{robot.status}</Text>
                </View>
              </View>

              <Text style={styles.robotIdSubtext}>{robot.id}</Text>
              <Text style={styles.robotLocation}>{robot.location}</Text>

              <View style={styles.robotCardDivider} />

              <View style={styles.robotMetricsRow}>
                <View style={styles.robotMetricItem}>
                  <BatteryCharging
                    size={14}
                    color={robot.battery > 80 ? '#10B981' : '#F59E0B'}
                  />
                  <Text style={styles.robotMetricValue}>{robot.battery}%</Text>
                </View>

                <View style={styles.robotMetricItem}>
                  <Cpu size={14} color="#60A5FA" />
                  <Text style={styles.robotMetricValue}>{robot.sensorHealth}%</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 3. Navigation Mode Card: AUTO / MANUAL toggle buttons */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleWithIcon}>
            <Sliders size={16} color="#60A5FA" />
            <Text style={styles.cardTitle}>NAVIGATION MODE</Text>
          </View>
          <View
            style={[
              styles.modePill,
              mode === 'AUTO' ? styles.modePillAuto : styles.modePillManual,
            ]}
          >
            <Text
              style={[
                styles.modePillText,
                mode === 'AUTO' ? styles.textEmerald : styles.textAmber,
              ]}
            >
              {mode === 'AUTO' ? 'AUTONOMOUS SLAM' : 'MANUAL OVERRIDE'}
            </Text>
          </View>
        </View>

        <Text style={styles.cardDescription}>
          {mode === 'AUTO'
            ? 'Nav2 costmap path planner dynamically navigates hospital corridors with collision-avoidance.'
            : 'Direct teleoperation enabled. Operator controls directional pulses via the D-Pad joystick below.'}
        </Text>

        <View style={styles.modeToggleGroup}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'AUTO' && styles.modeButtonAutoActive,
            ]}
            onPress={() => handleToggleMode('AUTO')}
            activeOpacity={0.8}
          >
            <Navigation
              size={16}
              color={mode === 'AUTO' ? '#FFFFFF' : '#94A3B8'}
            />
            <View style={styles.modeButtonTextContainer}>
              <Text
                style={[
                  styles.modeButtonTitle,
                  mode === 'AUTO' && styles.modeButtonTitleActive,
                ]}
              >
                AUTO (SLAM)
              </Text>
              <Text
                style={[
                  styles.modeButtonSub,
                  mode === 'AUTO' && styles.modeButtonSubActive,
                ]}
              >
                Waypoint Routing
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeButton,
              mode === 'MANUAL' && styles.modeButtonManualActive,
            ]}
            onPress={() => handleToggleMode('MANUAL')}
            activeOpacity={0.8}
          >
            <Sliders
              size={16}
              color={mode === 'MANUAL' ? '#FFFFFF' : '#94A3B8'}
            />
            <View style={styles.modeButtonTextContainer}>
              <Text
                style={[
                  styles.modeButtonTitle,
                  mode === 'MANUAL' && styles.modeButtonTitleActive,
                ]}
              >
                MANUAL PILOT
              </Text>
              <Text
                style={[
                  styles.modeButtonSub,
                  mode === 'MANUAL' && styles.modeButtonSubActive,
                ]}
              >
                Direct D-Pad
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* 4. Status Dashboard: 4 metric tiles in a 2x2 grid */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>STATUS DASHBOARD</Text>
        <Text style={styles.sectionSubtitle}>ESP32 & ROS 2 TELEMETRY</Text>
      </View>

      <View style={styles.dashboardGrid}>
        {/* Tile 1: Battery */}
        <View style={styles.metricTile}>
          <View style={styles.metricTileHeader}>
            <Text style={styles.metricLabel}>BATTERY</Text>
            <View style={[styles.iconBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
              <BatteryCharging size={16} color="#10B981" />
            </View>
          </View>
          <Text style={styles.metricValue}>{activeRobot.battery}%</Text>
          <Text style={styles.metricFootnote}>{activeRobot.voltage}</Text>
        </View>

        {/* Tile 2: Sensor Health */}
        <View style={styles.metricTile}>
          <View style={styles.metricTileHeader}>
            <Text style={styles.metricLabel}>SENSOR HEALTH</Text>
            <View style={[styles.iconBadge, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
              <Cpu size={16} color="#3B82F6" />
            </View>
          </View>
          <Text style={styles.metricValue}>{activeRobot.sensorHealth}%</Text>
          <Text style={styles.metricFootnote}>LiDAR & Depth Nominal</Text>
        </View>

        {/* Tile 3: Mode */}
        <View style={styles.metricTile}>
          <View style={styles.metricTileHeader}>
            <Text style={styles.metricLabel}>NAV MODE</Text>
            <View style={[styles.iconBadge, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
              <Sliders size={16} color="#F59E0B" />
            </View>
          </View>
          <Text style={styles.metricValue}>
            {mode === 'AUTO' ? 'AUTO' : 'MANUAL'}
          </Text>
          <Text style={styles.metricFootnote}>
            {mode === 'AUTO' ? 'SLAM Costmap' : 'Operator Control'}
          </Text>
        </View>

        {/* Tile 4: Last Command */}
        <View style={styles.metricTile}>
          <View style={styles.metricTileHeader}>
            <Text style={styles.metricLabel}>LAST COMMAND</Text>
            <View style={[styles.iconBadge, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
              <Clock size={16} color="#A855F7" />
            </View>
          </View>
          <Text style={styles.metricValueSmall} numberOfLines={1}>
            {lastCommand}
          </Text>
          <Text style={styles.metricFootnote}>
            {lastCommandTime} • ACK
          </Text>
        </View>
      </View>

      {/* 5. Quick Mission Actions: row of 3 buttons */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>QUICK MISSION ACTIONS</Text>
      </View>

      <View style={styles.missionActionsRow}>
        <TouchableOpacity
          style={[styles.missionButton, styles.startButton]}
          onPress={handleStartMission}
          activeOpacity={0.8}
        >
          <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
          <Text style={styles.missionButtonText}>Start Mission</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.missionButton, styles.pauseButton]}
          onPress={handlePauseMission}
          activeOpacity={0.8}
        >
          <Pause size={16} color="#FFFFFF" fill="#FFFFFF" />
          <Text style={styles.missionButtonText}>Pause</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.missionButton, styles.returnButton]}
          onPress={handleReturnBase}
          activeOpacity={0.8}
        >
          <RotateCcw size={16} color="#FFFFFF" />
          <Text style={styles.missionButtonText}>Return Base</Text>
        </TouchableOpacity>
      </View>

      {/* 7. Emergency Stop: large red button full width */}
      <TouchableOpacity
        style={styles.estopButton}
        onPress={handleEmergencyStop}
        activeOpacity={0.85}
      >
        <OctagonAlert size={24} color="#FFFFFF" />
        <View style={styles.estopTextContainer}>
          <Text style={styles.estopTitle}>EMERGENCY STOP (E-STOP)</Text>
          <Text style={styles.estopSubtitle}>
            Instant Motor Brake & Mechanical Chute Lock
          </Text>
        </View>
      </TouchableOpacity>

      {/* 6. D-Pad Controller (Manual Mode): 4 arrow buttons arranged in a cross pattern */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleWithIcon}>
            <Activity size={16} color="#3B82F6" />
            <Text style={styles.cardTitle}>D-PAD CONTROLLER (MANUAL MODE)</Text>
          </View>
          <View style={styles.dpadStatusBadge}>
            <Text style={styles.dpadStatusBadgeText}>
              {mode === 'MANUAL' ? 'JOYSTICK ACTIVE' : 'AUTO MODE (STANDBY)'}
            </Text>
          </View>
        </View>

        {mode === 'AUTO' && (
          <TouchableOpacity
            style={styles.manualNotice}
            onPress={() => handleToggleMode('MANUAL')}
          >
            <Radio size={14} color="#F59E0B" />
            <Text style={styles.manualNoticeText}>
              In Auto Mode. Tap here to enable manual teleoperation joystick.
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.dpadOuterWrapper}>
          {/* Top Arrow: ArrowUp */}
          <TouchableOpacity
            style={[
              styles.dpadButton,
              currentDirection === 'FORWARD' && styles.dpadButtonActive,
            ]}
            onPress={() => handleDPadPress('FORWARD')}
            activeOpacity={0.7}
          >
            <ArrowUp
              size={26}
              color={currentDirection === 'FORWARD' ? '#FFFFFF' : '#F8FAFC'}
            />
          </TouchableOpacity>

          {/* Middle Row: Left Arrow, Center Direction Box, Right Arrow */}
          <View style={styles.dpadMiddleRow}>
            {/* Left Arrow: ArrowLeft */}
            <TouchableOpacity
              style={[
                styles.dpadButton,
                currentDirection === 'LEFT' && styles.dpadButtonActive,
              ]}
              onPress={() => handleDPadPress('LEFT')}
              activeOpacity={0.7}
            >
              <ArrowLeft
                size={26}
                color={currentDirection === 'LEFT' ? '#FFFFFF' : '#F8FAFC'}
              />
            </TouchableOpacity>

            {/* Center: Shows current direction/status */}
            <TouchableOpacity
              style={[
                styles.dpadCenterBox,
                currentDirection !== 'STOP' && styles.dpadCenterBoxActive,
              ]}
              onPress={() => handleDPadPress('STOP')}
              activeOpacity={0.8}
            >
              <Text style={styles.dpadCenterLabel}>HEADING</Text>
              <Text style={styles.dpadCenterDirection}>
                {currentDirection === 'STOP' && 'STOP'}
                {currentDirection === 'FORWARD' && '▲ FWD'}
                {currentDirection === 'REVERSE' && '▼ REV'}
                {currentDirection === 'LEFT' && '◀ LEFT'}
                {currentDirection === 'RIGHT' && '▶ RIGHT'}
              </Text>
              <Text style={styles.dpadCenterSpeed}>
                {currentDirection === 'STOP' ? '0.00 m/s' : '0.35 m/s'}
              </Text>
            </TouchableOpacity>

            {/* Right Arrow: ArrowRight */}
            <TouchableOpacity
              style={[
                styles.dpadButton,
                currentDirection === 'RIGHT' && styles.dpadButtonActive,
              ]}
              onPress={() => handleDPadPress('RIGHT')}
              activeOpacity={0.7}
            >
              <ArrowRight
                size={26}
                color={currentDirection === 'RIGHT' ? '#FFFFFF' : '#F8FAFC'}
              />
            </TouchableOpacity>
          </View>

          {/* Bottom Arrow: ArrowDown */}
          <TouchableOpacity
            style={[
              styles.dpadButton,
              currentDirection === 'REVERSE' && styles.dpadButtonActive,
            ]}
            onPress={() => handleDPadPress('REVERSE')}
            activeOpacity={0.7}
          >
            <ArrowDown
              size={26}
              color={currentDirection === 'REVERSE' ? '#FFFFFF' : '#F8FAFC'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 8. Bin Door Controls: 4 colored buttons for Yellow/Red/White/Blue chute actuation */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleWithIcon}>
            <Zap size={16} color="#FCD34D" />
            <Text style={styles.cardTitle}>BIN DOOR CONTROLS (ESP32 SERVO)</Text>
          </View>
          <Text style={styles.chuteStandardLabel}>CPCB 2016 RULES</Text>
        </View>

        <Text style={styles.cardDescription}>
          Actuate waste deposit chute gates for 5-second deposition cycle. Each chute opens at calibrated servo angle.
        </Text>

        <View style={styles.binDoorsGrid}>
          {BIN_DOORS.map((door) => (
            <TouchableOpacity
              key={door.key}
              style={[
                styles.binDoorCard,
                { borderColor: door.hex },
              ]}
              onPress={() => handleBinChuteActuation(door)}
              activeOpacity={0.8}
            >
              <View style={styles.binDoorTopRow}>
                <View
                  style={[styles.binDoorColorDot, { backgroundColor: door.hex }]}
                />
                <Text style={[styles.binAnglePill, { borderColor: door.hex, color: door.hex }]}>
                  {door.chuteAngle}° Servo
                </Text>
              </View>

              <Text style={styles.binDoorTitle}>{door.label}</Text>
              <Text style={styles.binDoorCategory}>{door.category}</Text>
              <Text style={styles.binDoorDesc}>{door.description}</Text>

              <View
                style={[
                  styles.binActuateBtn,
                  { backgroundColor: door.hex === '#F9FAFB' ? '#E2E8F0' : door.hex },
                ]}
              >
                <Text
                  style={[
                    styles.binActuateBtnText,
                    { color: door.hex === '#FCD34D' || door.hex === '#F9FAFB' ? '#0F172A' : '#FFFFFF' },
                  ]}
                >
                  Actuate Chute
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Telemetry Velocity Profile (Chart Card) */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleWithIcon}>
            <Activity size={16} color="#60A5FA" />
            <Text style={styles.cardTitle}>VELOCITY & TELEMETRY STREAM</Text>
          </View>
          <Text style={styles.chartLegend}>Linear Speed (m/s)</Text>
        </View>

        <View style={styles.chartContainer}>
          <LineChart
            data={TELEMETRY_SPEED_DATA}
            height={110}
            width={SCREEN_WIDTH - 80}
            color="#3B82F6"
            thickness={2.5}
            startFillColor="rgba(59, 130, 246, 0.35)"
            endFillColor="rgba(15, 23, 42, 0.05)"
            startOpacity={0.3}
            endOpacity={0.05}
            noOfSections={3}
            yAxisColor="#334155"
            xAxisColor="#334155"
            yAxisTextStyle={{ color: '#94A3B8', fontSize: 10 }}
            xAxisLabelTextStyle={{ color: '#94A3B8', fontSize: 10 }}
            backgroundColor="#1E293B"
            hideDataPoints={false}
            dataPointsColor="#60A5FA"
            dataPointsRadius={4}
          />
        </View>
      </View>

      {/* 9. MQTT Command Log at bottom: shows last 5 commands sent with timestamps */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleWithIcon}>
            <Terminal size={16} color="#10B981" />
            <Text style={styles.cardTitle}>MQTT COMMAND LOG (LAST 5 COMMANDS)</Text>
          </View>
          <View style={styles.mqttStatusPill}>
            <Text style={styles.mqttStatusPillText}>QoS 1 • CONNECTED</Text>
          </View>
        </View>

        <Text style={styles.cardDescription}>
          Real-time broker feed to commands/{selectedRobot}. Packets confirmed with broker ACK.
        </Text>

        <View style={styles.logList}>
          {commandLogs.map((entry, index) => (
            <View key={entry.id || index} style={styles.logRow}>
              <View style={styles.logLeftCol}>
                <Text style={styles.logTimestamp}>[{entry.timestamp}]</Text>
                <View style={styles.logCommandBadge}>
                  <Text style={styles.logCommandName}>{entry.command}</Text>
                </View>
              </View>

              <View style={styles.logRightCol}>
                <Text style={styles.logDetails} numberOfLines={1}>
                  {entry.details}
                </Text>
                <Text style={styles.logTopic} numberOfLines={1}>
                  {entry.topic}
                </Text>
              </View>

              <View style={styles.logStatusBadge}>
                <Text style={styles.logStatusText}>{entry.status}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  emergencyWarningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  emergencyWarningText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
  },
  livePulseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  livePulseText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  robotSelectorContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  robotCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  robotCardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#1E293B',
    shadowColor: '#3B82F6',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  robotCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  robotNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  robotCallsign: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  robotCallsignSelected: {
    color: '#60A5FA',
  },
  activeCheckBadge: {
    marginLeft: 2,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  statusText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
  },
  robotIdSubtext: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  robotLocation: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 4,
  },
  robotCardDivider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 10,
  },
  robotMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  robotMetricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  robotMetricValue: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardDescription: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  modePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#0F172A',
    borderWidth: 1,
  },
  modePillAuto: {
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  modePillManual: {
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  modePillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  textEmerald: {
    color: '#10B981',
  },
  textAmber: {
    color: '#F59E0B',
  },
  modeToggleGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
    gap: 10,
  },
  modeButtonAutoActive: {
    backgroundColor: '#065F46',
    borderColor: '#10B981',
  },
  modeButtonManualActive: {
    backgroundColor: '#78350F',
    borderColor: '#F59E0B',
  },
  modeButtonTextContainer: {
    flex: 1,
  },
  modeButtonTitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
  },
  modeButtonTitleActive: {
    color: '#FFFFFF',
  },
  modeButtonSub: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 1,
  },
  modeButtonSubActive: {
    color: '#E2E8F0',
  },
  dashboardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricTile: {
    width: '48.5%',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  metricTileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  metricLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  iconBadge: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '800',
    marginVertical: 2,
  },
  metricValueSmall: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    marginVertical: 4,
  },
  metricFootnote: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 2,
  },
  missionActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  missionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
    elevation: 2,
  },
  startButton: {
    backgroundColor: '#10B981',
  },
  pauseButton: {
    backgroundColor: '#F59E0B',
  },
  returnButton: {
    backgroundColor: '#475569',
  },
  missionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  estopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    borderWidth: 1.5,
    borderColor: '#EF4444',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 16,
    gap: 12,
    shadowColor: '#EF4444',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  estopTextContainer: {
    alignItems: 'center',
  },
  estopTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  estopSubtitle: {
    color: '#FCA5A5',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  dpadStatusBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  dpadStatusBadgeText: {
    color: '#60A5FA',
    fontSize: 10,
    fontWeight: '700',
  },
  manualNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
    gap: 8,
  },
  manualNoticeText: {
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  dpadOuterWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  dpadMiddleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    gap: 12,
  },
  dpadButton: {
    width: 62,
    height: 62,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3B82F6',
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  dpadButtonActive: {
    backgroundColor: '#1D4ED8',
    borderColor: '#60A5FA',
    transform: [{ scale: 0.96 }],
  },
  dpadCenterBox: {
    width: 84,
    height: 84,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  dpadCenterBoxActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#172554',
  },
  dpadCenterLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dpadCenterDirection: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '900',
    marginVertical: 2,
  },
  dpadCenterSpeed: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  chuteStandardLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
  },
  binDoorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  binDoorCard: {
    width: '48.5%',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
  },
  binDoorTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  binDoorColorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  binAnglePill: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  binDoorTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  binDoorCategory: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  binDoorDesc: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 4,
    marginBottom: 10,
    lineHeight: 13,
  },
  binActuateBtn: {
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  binActuateBtnText: {
    fontSize: 11,
    fontWeight: '800',
  },
  chartLegend: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  chartContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  mqttStatusPill: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  mqttStatusPillText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  logList: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 8,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 8,
  },
  logLeftCol: {
    minWidth: 90,
  },
  logTimestamp: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  logCommandBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  logCommandName: {
    color: '#F8FAFC',
    fontSize: 9,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  logRightCol: {
    flex: 1,
  },
  logDetails: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  logTopic: {
    color: '#64748B',
    fontSize: 9,
    fontFamily: 'monospace',
    marginTop: 1,
  },
  logStatusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  logStatusText: {
    color: '#10B981',
    fontSize: 9,
    fontWeight: '800',
  },
});
