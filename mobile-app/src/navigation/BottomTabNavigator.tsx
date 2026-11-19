import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, Activity, Scan, Navigation as NavIcon } from 'lucide-react-native';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { MonitorScreen } from '../screens/monitor/MonitorScreen';
import { AISegregationScreen } from '../screens/ai/AISegregationScreen';
import { MapScreen } from '../screens/map/MapScreen';

const Tab = createBottomTabNavigator();

export const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0F172A',
          borderTopColor: '#334155',
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#64748B',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size ?? 20} color={color} />,
        }}
      />
      <Tab.Screen
        name="Monitor"
        component={MonitorScreen}
        options={{
          tabBarLabel: 'Live Bins',
          tabBarIcon: ({ color, size }) => <Activity size={size ?? 20} color={color} />,
        }}
      />
      <Tab.Screen
        name="AISegregation"
        component={AISegregationScreen}
        options={{
          tabBarLabel: 'AI Scanner',
          tabBarIcon: ({ color, size }) => <Scan size={size ?? 20} color={color} />,
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarLabel: 'GPS Fleet',
          tabBarIcon: ({ color, size }) => <NavIcon size={size ?? 20} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

