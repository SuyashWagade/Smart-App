import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, Line, Circle, G } from 'react-native-svg';
import { theme } from '../theme';

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

interface TelemetryChartProps {
  title: string;
  subtitle?: string;
  data: BarDatum[];
  unit?: string;
  variant?: 'bar' | 'donut';
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  title,
  subtitle,
  data,
  unit = 'kg',
  variant = 'bar',
}) => {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((acc, d) => acc + d.value, 0) || 1;

  if (variant === 'donut') {
    const size = 128;
    const strokeWidth = 16;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        <View style={styles.donutContainer}>
          <Svg width={size} height={size}>
            <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={theme.colors.elevated}
                strokeWidth={strokeWidth}
                fill="none"
              />
              {data.map((item, idx) => {
                const pct = item.value / total;
                const dashLen = pct * circumference;
                const dashOffset = -cumulative * circumference;
                cumulative += pct;
                return (
                  <Circle
                    key={idx}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={item.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${dashLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                    fill="none"
                  />
                );
              })}
            </G>
            <SvgText
              x={size / 2}
              y={size / 2 - 2}
              textAnchor="middle"
              fill={theme.colors.text}
              fontSize="16"
              fontWeight="800"
            >
              {total.toFixed(1)}
            </SvgText>
            <SvgText
              x={size / 2}
              y={size / 2 + 14}
              textAnchor="middle"
              fill={theme.colors.textSecondary}
              fontSize="10"
            >
              {unit}
            </SvgText>
          </Svg>

          <View style={styles.legendCol}>
            {data.map((item, idx) => (
              <View key={idx} style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <Text style={styles.legendLabel}>{item.label}</Text>
                <Text style={styles.legendVal}>
                  {item.value.toFixed(1)} {unit} ({Math.round((item.value / total) * 100)}%)
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  // Bar Chart using react-native-svg
  const chartWidth = 300;
  const chartHeight = 148;
  const barAreaHeight = 104;
  const step = chartWidth / Math.max(data.length, 1);
  const barWidth = Math.min(28, step * 0.52);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={styles.svgWrapper}>
        <Svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
          {[0.25, 0.5, 0.75, 1].map((frac, i) => {
            const y = 16 + barAreaHeight * (1 - frac);
            return (
              <Line
                key={i}
                x1="0"
                y1={y}
                x2={chartWidth}
                y2={y}
                stroke={theme.colors.border}
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            );
          })}

          {data.map((item, idx) => {
            const barH = Math.max(6, (item.value / maxVal) * barAreaHeight);
            const x = idx * step + (step - barWidth) / 2;
            const y = 16 + (barAreaHeight - barH);

            return (
              <G key={idx}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx={6}
                  fill={item.color}
                />
                <SvgText
                  x={x + barWidth / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fill={theme.colors.textSecondary}
                  fontSize="9"
                  fontWeight="700"
                >
                  {item.value.toFixed(0)}
                </SvgText>
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight - 6}
                  textAnchor="middle"
                  fill={theme.colors.textSecondary}
                  fontSize="10"
                  fontWeight="700"
                >
                  {item.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
  },
  svgWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  donutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  legendCol: {
    flex: 1,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendLabel: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  legendVal: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
});

