import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  LayoutDashboard,
  MapPin,
  ScanLine,
  ClipboardList,
  Gamepad2,
} from 'lucide-react-native';
import { theme } from '../theme';
import { OverviewScreen } from '../screens/OverviewScreen';
import { LiveMapScreen } from '../screens/LiveMapScreen';
import { AIScannerScreen } from '../screens/AIScannerScreen';
import { WasteLogsScreen } from '../screens/WasteLogsScreen';
import { ControlsScreen } from '../screens/ControlsScreen';

const Tab = createBottomTabNavigator();

export const BottomTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Overview"
        component={OverviewScreen}
        options={{
          tabBarLabel: 'Overview',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size ?? 20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="LiveMap"
        component={LiveMapScreen}
        options={{
          tabBarLabel: 'Live Map',
          tabBarIcon: ({ color, size }) => <MapPin size={size ?? 20} color={color} />,
        }}
      />
      <Tab.Screen
        name="AIScanner"
        component={AIScannerScreen}
        options={{
          tabBarLabel: 'AI Scanner',
          tabBarIcon: ({ color, size }) => (
            <ScanLine size={size ?? 20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="WasteLogs"
        component={WasteLogsScreen}
        options={{
          tabBarLabel: 'Waste Logs',
          tabBarIcon: ({ color, size }) => (
            <ClipboardList size={size ?? 20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Controls"
        component={ControlsScreen}
        options={{
          tabBarLabel: 'Controls',
          tabBarIcon: ({ color, size }) => (
            <Gamepad2 size={size ?? 20} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
