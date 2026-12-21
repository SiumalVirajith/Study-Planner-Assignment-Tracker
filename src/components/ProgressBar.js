/**
 * Reusable progress bar component styled with Facebook brand colors.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

export default function ProgressBar({
  progress = 0, // 0 to 100
  color = COLORS.fbBlue,
  trackColor = COLORS.border,
  height = 8,
  label,
  rightText,
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <View style={styles.wrapper}>
      {label || rightText ? (
        <View style={styles.headerRow}>
          <Text style={styles.label}>{label}</Text>
          {rightText ? <Text style={[styles.rightText, { color }]}>{rightText}</Text> : null}
        </View>
      ) : null}
      <View style={[styles.track, { height, backgroundColor: trackColor }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: color,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  rightText: {
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    width: '100%',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: RADIUS.pill,
  },
});
