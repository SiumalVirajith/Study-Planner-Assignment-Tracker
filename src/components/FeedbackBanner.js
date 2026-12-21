/**
 * Dismissible top feedback banner for displaying user-friendly error, success,
 * and informational messages across the app.
 */

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

const VARIANT_CONFIG = {
  success: {
    bg: COLORS.successSoft,
    border: '#B7E1C1',
    icon: 'checkmark-circle',
    color: COLORS.successDark,
  },
  error: {
    bg: COLORS.dangerSoft,
    border: '#F7B7BA',
    icon: 'alert-circle',
    color: COLORS.danger,
  },
  info: {
    bg: COLORS.fbBlueSoft,
    border: COLORS.fbBlueBorder,
    icon: 'information-circle',
    color: COLORS.fbBlue,
  },
};

export default function FeedbackBanner({ feedback, onDismiss }) {
  if (!feedback || !feedback.message) return null;

  const config = VARIANT_CONFIG[feedback.type] || VARIANT_CONFIG.info;

  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: config.bg, borderColor: config.border },
      ]}
    >
      <Ionicons name={config.icon} size={20} color={config.color} />
      <Text style={[styles.message, { color: COLORS.textPrimary }]} numberOfLines={2}>
        {feedback.message}
      </Text>
      {onDismiss ? (
        <TouchableOpacity
          onPress={onDismiss}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Dismiss notification"
        >
          <Ionicons name="close" size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
});
