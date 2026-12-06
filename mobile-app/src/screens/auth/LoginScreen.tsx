import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import {
  ShieldAlert,
  User,
  Lock,
  Server,
  ArrowRight,
  Shield,
  Activity,
  CheckCircle2,
} from 'lucide-react-native';
import { useAuthStore } from '../../store/authStore';
import { ROLES, Role, ROLE_COLORS, ROLE_LABELS } from '../../constants/roles';

export const LoginScreen = () => {
  const { setUser } = useAuthStore();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [selectedRole, setSelectedRole] = useState<Role>('ADMIN');
  const [serverUrl, setServerUrl] = useState('http://127.0.0.1:8000/api');
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    if (role === 'ADMIN') {
      setUsername('admin');
      setPassword('admin123');
    } else if (role === 'SUPERVISOR') {
      setUsername('supervisor');
      setPassword('super123');
    } else if (role === 'HANDLER') {
      setUsername('handler');
      setPassword('hand123');
    } else if (role === 'AUDITOR') {
      setUsername('auditor');
      setPassword('audit123');
    }
  };

  const handleLogin = async () => {
    setIsLoading(true);
    // Simulate auth token generation
    await new Promise((resolve) => setTimeout(resolve, 400));
    setUser({
      id: `USR-${selectedRole}-${Date.now().toString().slice(-4)}`,
      username,
      role: selectedRole,
      name: `${ROLE_LABELS[selectedRole]} Officer`,
      email: `${username}@hospital.gov.in`,
      token: `demo-jwt-token-${selectedRole.toLowerCase()}-2026`,
    });
    setIsLoading(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header Branding */}
        <View style={styles.brandBox}>
          <View style={styles.iconCircle}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.brandTitle}>MedSort</Text>
          <Text style={styles.brandSubtitle}>Autonomous Biohazard Segregation System</Text>
          <View style={styles.cpcbTag}>
            <Text style={styles.cpcbText}>CPCB BMW Rules 2016 Compliant</Text>
          </View>
        </View>

        {/* Quick Role Preset Picker */}
        <View style={styles.rolePickerSection}>
          <Text style={styles.sectionHeader}>SELECT ACTIVE ROLE</Text>
          <View style={styles.roleGrid}>
            {(Object.keys(ROLES) as Role[]).map((r) => {
              const active = selectedRole === r;
              const color = ROLE_COLORS[r];
              return (
                <TouchableOpacity
                  key={r}
                  activeOpacity={0.8}
                  style={[
                    styles.roleBtn,
                    active && { borderColor: color, backgroundColor: `${color}25` },
                  ]}
                  onPress={() => handleRoleSelect(r)}
                >
                  <Shield size={16} color={active ? color : '#64748B'} />
                  <Text
                    style={[
                      styles.roleBtnText,
                      active && { color: '#F8FAFC', fontWeight: '800' },
                    ]}
                  >
                    {r}
                  </Text>
                  {active && <CheckCircle2 size={12} color={color} style={styles.checkIcon} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Credentials Form */}
        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>USERNAME</Text>
          <View style={styles.inputWrapper}>
            <User size={18} color="#64748B" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Username"
              placeholderTextColor="#475569"
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.inputLabel}>PASSWORD</Text>
          <View style={styles.inputWrapper}>
            <Lock size={18} color="#64748B" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Password"
              placeholderTextColor="#475569"
            />
          </View>

          {/* Server Config Toggle */}
          <TouchableOpacity
            style={styles.serverToggle}
            onPress={() => setShowServerConfig(!showServerConfig)}
          >
            <Server size={14} color="#60A5FA" />
            <Text style={styles.serverToggleText}>
              {showServerConfig ? 'Hide Server Endpoint' : 'Configure Server (USB / LAN)'}
            </Text>
          </TouchableOpacity>

          {showServerConfig && (
            <View style={styles.serverBox}>
              <Text style={styles.serverHint}>
                Physical phone via USB debugging: use http://127.0.0.1:8000/api
              </Text>
              <TextInput
                style={styles.serverInput}
                value={serverUrl}
                onChangeText={setServerUrl}
                placeholder="http://127.0.0.1:8000/api"
                placeholderTextColor="#475569"
                autoCapitalize="none"
              />
            </View>
          )}

          {/* Sign In Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.loginBtn, isLoading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Activity size={18} color="#FFFFFF" style={styles.btnIcon} />
            <Text style={styles.loginBtnText}>
              {isLoading ? 'Authenticating...' : `Sign In as ${selectedRole}`}
            </Text>
            <ArrowRight size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Footer info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Autonomous IoT Robot • ESP32 • RPi Edge AI • Jetpack / React Native
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scroll: {
    padding: 24,
    paddingTop: 48,
    alignItems: 'center',
  },
  brandBox: {
    alignItems: 'center',
    marginBottom: 28,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  brandLogo: {
    width: 56,
    height: 56,
  },
  brandTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1,
  },
  brandSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
  },
  cpcbTag: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    marginTop: 8,
  },
  cpcbText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  rolePickerSection: {
    width: '100%',
    marginBottom: 20,
  },
  sectionHeader: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleBtn: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  roleBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  formCard: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    paddingVertical: 12,
    fontSize: 14,
  },
  serverToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  serverToggleText: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  serverBox: {
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  serverHint: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 6,
  },
  serverInput: {
    color: '#F8FAFC',
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 6,
    fontSize: 12,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 10,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnIcon: {
    marginRight: 8,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginRight: 6,
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerText: {
    color: '#475569',
    fontSize: 11,
    textAlign: 'center',
  },
});

