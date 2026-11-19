import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import {
  LayoutDashboard,
  CheckSquare,
  Trash2,
  Navigation,
  BarChart3,
  FileText,
  FileCheck2,
  AlertTriangle,
  Users,
  Cpu,
  Settings,
  Info,
  LogOut,
  Shield,
  Menu,
} from 'lucide-react-native';
import { BottomTabNavigator } from './BottomTabNavigator';
import { CollectionTasksScreen } from '../screens/tasks/CollectionTasksScreen';
import { BinManagementScreen } from '../screens/bins/BinManagementScreen';
import { RobotControlScreen } from '../screens/robot/RobotControlScreen';
import { AnalyticsScreen } from '../screens/analytics/AnalyticsScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { WasteRecordsScreen } from '../screens/records/WasteRecordsScreen';
import { AlertsScreen } from '../screens/alerts/AlertsScreen';
import { UsersScreen } from '../screens/users/UsersScreen';
import { DevicesScreen } from '../screens/devices/DevicesScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { AboutProjectScreen } from '../screens/about/AboutProjectScreen';
import { useAuthStore } from '../store/authStore';
import { ROLE_COLORS, ROLE_SCREENS } from '../constants/roles';

const Drawer = createDrawerNavigator();

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const { user, logout } = useAuthStore();
  const currentRole = user?.role ?? 'ADMIN';
  const allowedScreens = ROLE_SCREENS[currentRole] ?? [];

  const roleColor = (ROLE_COLORS as any)[currentRole] ?? '#3B82F6';

  const groups = [
    {
      title: 'OPERATIONS',
      items: [
        { name: 'CollectionTasks', label: 'Collection Tasks', icon: CheckSquare },
        { name: 'BinManagement', label: 'Bin Management', icon: Trash2 },
      ],
    },
    {
      title: 'FLEET',
      items: [{ name: 'RobotControl', label: 'Robot Teleoperation', icon: Navigation }],
    },
    {
      title: 'INSIGHTS',
      items: [
        { name: 'Analytics', label: 'Waste Analytics', icon: BarChart3 },
        { name: 'Reports', label: 'Reports & Audit Logs', icon: FileText },
      ],
    },
    {
      title: 'COMPLIANCE',
      items: [{ name: 'WasteRecords', label: 'Waste Records & Manifests', icon: FileCheck2 }],
    },
    {
      title: 'SYSTEM',
      items: [
        { name: 'Alerts', label: 'Alerts & Hazards', icon: AlertTriangle },
        { name: 'Users', label: 'Users & Roles', icon: Users },
        { name: 'Devices', label: 'Devices & Sensors', icon: Cpu },
        { name: 'Settings', label: 'Settings', icon: Settings },
        { name: 'About', label: 'About Project', icon: Info },
      ],
    },
  ];

  return (
    <View style={styles.drawerRoot}>
      {/* User Header */}
      <View style={styles.userSection}>
        <View style={styles.userRow}>
          <View style={[styles.avatar, { backgroundColor: roleColor }]}>
            <Shield size={20} color="#FFFFFF" />
          </View>
          <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={styles.nameText}>{user?.name ?? 'Admin Officer'}</Text>
            <View style={[styles.roleBadge, { backgroundColor: `${roleColor}25` }]}>
              <Text style={[styles.roleBadgeText, { color: roleColor }]}>{currentRole}</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {/* Main Tab shortcut */}
        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => props.navigation.navigate('MainTabs')}
        >
          <LayoutDashboard size={18} color="#60A5FA" />
          <Text style={[styles.drawerItemText, { color: '#60A5FA', fontWeight: '800' }]}>
            Main Overview
          </Text>
        </TouchableOpacity>

        {groups.map((grp) => {
          const visibleItems = grp.items.filter((it) => allowedScreens.includes(it.name));
          if (visibleItems.length === 0) return null;
          return (
            <View key={grp.title} style={styles.groupContainer}>
              <Text style={styles.groupTitle}>{grp.title}</Text>
              {visibleItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <TouchableOpacity
                    key={item.name}
                    style={styles.drawerItem}
                    onPress={() => props.navigation.navigate(item.name)}
                  >
                    <IconComponent size={16} color="#94A3B8" />
                    <Text style={styles.drawerItemText}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <LogOut size={16} color="#EF4444" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
};

export const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0F172A',
          borderBottomWidth: 1,
          borderBottomColor: '#334155',
        },
        headerTintColor: '#F8FAFC',
        headerTitleStyle: {
          fontSize: 16,
          fontWeight: '800',
        },
        drawerStyle: {
          backgroundColor: '#0B1120',
          width: 280,
        },
      }}
    >
      <Drawer.Screen
        name="MainTabs"
        component={BottomTabNavigator}
        options={{ title: 'MedWaste Operations' }}
      />
      <Drawer.Screen
        name="CollectionTasks"
        component={CollectionTasksScreen}
        options={{ title: 'Collection Tasks' }}
      />
      <Drawer.Screen
        name="BinManagement"
        component={BinManagementScreen}
        options={{ title: 'Bin Fleet' }}
      />
      <Drawer.Screen
        name="RobotControl"
        component={RobotControlScreen}
        options={{ title: 'Robot Teleoperation' }}
      />
      <Drawer.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ title: 'Analytics' }}
      />
      <Drawer.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ title: 'Reports & Logs' }}
      />
      <Drawer.Screen
        name="WasteRecords"
        component={WasteRecordsScreen}
        options={{ title: 'CPCB Manifests' }}
      />
      <Drawer.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{ title: 'Safety Alerts' }}
      />
      <Drawer.Screen
        name="Users"
        component={UsersScreen}
        options={{ title: 'Users & Roles' }}
      />
      <Drawer.Screen
        name="Devices"
        component={DevicesScreen}
        options={{ title: 'Sensors & Hardware' }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Drawer.Screen
        name="About"
        component={AboutProjectScreen}
        options={{ title: 'About Project' }}
      />
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerRoot: {
    flex: 1,
    backgroundColor: '#0B1120',
    paddingTop: 44,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  userSection: {
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingBottom: 16,
    marginBottom: 10,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  roleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 3,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  groupContainer: {
    marginTop: 12,
  },
  groupTitle: {
    color: '#475569',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
    marginLeft: 6,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 2,
    gap: 10,
  },
  drawerItemText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingHorizontal: 8,
    gap: 8,
    marginTop: 10,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '700',
  },
});

