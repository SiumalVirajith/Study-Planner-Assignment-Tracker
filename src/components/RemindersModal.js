/**
 * Modal displaying active assignment reminders sorted by due date.
 * Lets students review reminder lead times, mark tasks done, or mute reminders.
 */

import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { formatTime12h, getRelativeDueInfo } from '../utils/dateUtils';

function formatLeadTime(minutes) {
  if (minutes >= 1440) return '1 day before';
  if (minutes >= 60) return `${Math.round(minutes / 60)}h before`;
  return `${minutes}m before`;
}

export default function RemindersModal({
  visible,
  tasks,
  subjects,
  onToggleReminder,
  onEditTask,
  onClose,
}) {
  const activeReminders = tasks
    .filter((t) => !t.completed && t.reminderEnabled)
    .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`));

  const getSubject = (id) => subjects.find((s) => s.id === id);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.bellCircle}>
                <Ionicons name="notifications" size={18} color={COLORS.fbBlue} />
              </View>
              <View>
                <Text style={styles.title}>Study Reminders</Text>
                <Text style={styles.subtitle}>
                  {activeReminders.length} active deadline alert{activeReminders.length === 1 ? '' : 's'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {activeReminders.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons
                  name="notifications-off-outline"
                  size={34}
                  color={COLORS.textMuted}
                />
                <Text style={styles.emptyTitle}>All caught up!</Text>
                <Text style={styles.emptyText}>
                  Enable reminders on any assignment to see upcoming alerts here.
                </Text>
              </View>
            ) : (
              activeReminders.map((task) => {
                const subj = getSubject(task.subjectId);
                const dueInfo = getRelativeDueInfo(task.dueDate, task.completed);
                return (
                  <View key={task.id} style={styles.item}>
                    <View style={styles.itemTop}>
                      <View
                        style={[
                          styles.subjectPill,
                          { backgroundColor: subj ? `${subj.color}18` : COLORS.fbBlueSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.subjectCode,
                            { color: subj?.color || COLORS.fbBlue },
                          ]}
                        >
                          {subj?.code || 'COURSE'}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.dueText,
                          dueInfo.isOverdue && { color: COLORS.danger },
                        ]}
                      >
                        {dueInfo.label} · {formatTime12h(task.dueTime)}
                      </Text>
                    </View>

                    <Text style={styles.taskTitle}>{task.title}</Text>

                    <View style={styles.itemActions}>
                      <View style={styles.leadBadge}>
                        <Ionicons name="alarm-outline" size={14} color={COLORS.fbBlue} />
                        <Text style={styles.leadText}>
                          Alert {formatLeadTime(task.reminderLeadMinutes || 60)}
                        </Text>
                      </View>

                      <View style={styles.btnGroup}>
                        <TouchableOpacity
                          style={styles.smallBtn}
                          onPress={() => {
                            onClose();
                            onEditTask(task.id);
                          }}
                        >
                          <Text style={styles.smallBtnText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.smallBtn, styles.muteBtn]}
                          onPress={() => onToggleReminder(task.id)}
                        >
                          <Text style={styles.muteBtnText}>Mute</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 5, 5, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.lg + 4,
    borderTopRightRadius: RADIUS.lg + 4,
    maxHeight: '78%',
    padding: SPACING.xl,
    ...SHADOWS.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  bellCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.iconCircleBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    marginTop: SPACING.md,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    maxWidth: 260,
  },
  item: {
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  subjectPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  subjectCode: {
    fontSize: 11,
    fontWeight: '700',
  },
  dueText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leadBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.fbBlueSoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  leadText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.fbBlue,
  },
  btnGroup: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  smallBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  muteBtn: {
    backgroundColor: COLORS.iconCircleBg,
    borderColor: 'transparent',
  },
  muteBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
