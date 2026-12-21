/**
 * Facebook-inspired top application bar used on the primary tab screens.
 * Displays the StudyFlow wordmark/title alongside circular icon actions for
 * Reminders and quick New Task creation.
 */

import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

export default function AppHeader({
  title = 'StudyFlow',
  subtitle,
  isBrandHeader = false,
  reminderCount = 0,
  onPressReminders,
  onPressAdd,
}) {
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="cover"
        />
        <View style={styles.titleBlock}>
          <Text
            style={[
              styles.title,
              isBrandHeader ? styles.brandTitle : styles.screenTitle,
            ]}
          >
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      <View style={styles.actions}>
        {onPressAdd ? (
          <TouchableOpacity
            style={styles.circleBtn}
            onPress={onPressAdd}
            activeOpacity={0.75}
            accessibilityLabel="Create new assignment"
          >
            <Ionicons name="add" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        ) : null}

        {onPressReminders ? (
          <TouchableOpacity
            style={styles.circleBtn}
            onPress={onPressReminders}
            activeOpacity={0.75}
            accessibilityLabel="View upcoming reminders"
          >
            <Ionicons
              name={reminderCount > 0 ? 'notifications' : 'notifications-outline'}
              size={20}
              color={reminderCount > 0 ? COLORS.fbBlue : COLORS.textPrimary}
            />
            {reminderCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {reminderCount > 9 ? '9+' : reminderCount}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  brandRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    paddingRight: SPACING.sm,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm + 2,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    letterSpacing: -0.4,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.fbBlue,
  },
  screenTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.iconCircleBg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: COLORS.surface,
  },
  badgeText: {
    color: COLORS.textOnBlue,
    fontSize: 10,
    fontWeight: '800',
  },
});
