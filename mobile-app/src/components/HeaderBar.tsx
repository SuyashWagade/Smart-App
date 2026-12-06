import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Bell, Settings, Radio } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';

interface HeaderBarProps {
  title: string;
  subtitle?: string;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ title, subtitle }) => {
  const navigation = useNavigation<any>();
  const dataMode = useRobotStore((s) => s.dataMode);
  const alerts = useRobotStore((s) => s.alerts);
  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.right}>
        <View
          style={[
            styles.modePill,
            dataMode === 'DEMO' ? styles.demoPill : styles.livePill,
          ]}
        >
          <Radio
            size={11}
            color={dataMode === 'DEMO' ? theme.colors.warning : theme.colors.success}
          />
          <Text
            style={[
              styles.modeText,
              { color: dataMode === 'DEMO' ? theme.colors.warning : theme.colors.success },
            ]}
          >
            {dataMode === 'DEMO' ? 'DEMO' : 'LIVE'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => navigation.navigate('Alerts')}
          activeOpacity={0.75}
        >
          <Bell size={18} color={theme.colors.text} />
          {unresolvedCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unresolvedCount > 9 ? '9+' : unresolvedCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => navigation.navigate('Settings')}
          activeOpacity={0.75}
        >
          <Settings size={18} color={theme.colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  left: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.screenTitle,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    gap: 4,
  },
  demoPill: {
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  livePill: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  modeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: theme.colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: theme.colors.background,
  },
  badgeText: {
    color: '#0B1220',
    fontSize: 9,
    fontWeight: '900',
  },
});

