/**
 * Reusable Facebook-feed style assignment card.
 * Supports conditional subtask expansion, completion toggle, reminder toggle,
 * editing via Stack navigation, and delete action.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { formatDurationMinutes, formatTime12h, getRelativeDueInfo } from '../utils/dateUtils';
import ProgressBar from './ProgressBar';

const PRIORITY_STYLES = {
  High: { bg: COLORS.dangerSoft, text: COLORS.danger },
  Medium: { bg: COLORS.warningSoft, text: '#B27B00' },
  Low: { bg: COLORS.successSoft, text: COLORS.successDark },
};

export default function TaskCard({
  task,
  subject,
  onToggleComplete,
  onToggleSubtask,
  onToggleReminder,
  onEdit,
  onDelete,
  onStartFocus,
}) {
  const [expanded, setExpanded] = useState(false);

  const subtasks = task.subtasks || [];
  const doneSubtasks = subtasks.filter((s) => s.done).length;
  const subtaskProgress =
    subtasks.length > 0 ? Math.round((doneSubtasks / subtasks.length) * 100) : task.completed ? 100 : 0;

  const dueInfo = getRelativeDueInfo(task.dueDate, task.completed);
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;

  return (
    <View style={[styles.card, task.completed && styles.completedCard]}>
      {/* Top Meta Row: Subject Pill + Priority + Due Status */}
      <View style={styles.metaRow}>
        <View style={styles.metaLeft}>
          <View
            style={[
              styles.subjectBadge,
              { backgroundColor: subject ? `${subject.color}18` : COLORS.fbBlueSoft },
            ]}
          >
            <View
              style={[
                styles.subjectDot,
                { backgroundColor: subject?.color || COLORS.fbBlue },
              ]}
            />
            <Text
              style={[
                styles.subjectCode,
                { color: subject?.color || COLORS.fbBlue },
              ]}
            >
              {subject?.code || 'GENERAL'}
            </Text>
          </View>

          <View style={[styles.priorityBadge, { backgroundColor: priorityStyle.bg }]}>
            <Text style={[styles.priorityText, { color: priorityStyle.text }]}>
              {task.priority}
            </Text>
          </View>

          {task.taskType ? (
            <Text style={styles.typeLabel}>{task.taskType}</Text>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={() => onToggleReminder?.(task.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Toggle reminder"
        >
          <Ionicons
            name={task.reminderEnabled ? 'notifications' : 'notifications-off-outline'}
            size={18}
            color={task.reminderEnabled ? COLORS.fbBlue : COLORS.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Main Content Row: Checkbox + Title & Description */}
      <View style={styles.bodyRow}>
        <TouchableOpacity
          style={styles.checkboxHit}
          onPress={() => onToggleComplete?.(task.id)}
          activeOpacity={0.7}
          accessibilityLabel="Mark assignment complete"
        >
          <Ionicons
            name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
            size={26}
            color={task.completed ? COLORS.success : COLORS.fbBlue}
          />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text
            style={[styles.title, task.completed && styles.completedTitle]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          {task.description ? (
            <Text style={styles.description} numberOfLines={expanded ? 6 : 2}>
              {task.description}
            </Text>
          ) : null}

          <View style={styles.infoChips}>
            <View
              style={[
                styles.dueChip,
                dueInfo.isOverdue && styles.overdueChip,
                dueInfo.isDueToday && styles.todayChip,
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={13}
                color={
                  dueInfo.isOverdue
                    ? COLORS.danger
                    : dueInfo.isDueToday
                    ? COLORS.fbBlue
                    : COLORS.textSecondary
                }
              />
              <Text
                style={[
                  styles.dueChipText,
                  dueInfo.isOverdue && { color: COLORS.danger, fontWeight: '700' },
                  dueInfo.isDueToday && { color: COLORS.fbBlue, fontWeight: '700' },
                ]}
              >
                {dueInfo.label} · {formatTime12h(task.dueTime)}
              </Text>
            </View>

            <View style={styles.durationChip}>
              <Ionicons name="time-outline" size={13} color={COLORS.textSecondary} />
              <Text style={styles.durationText}>
                {formatDurationMinutes(task.estimatedMinutes)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Conditional Subtask Progress & Expandable Checklist */}
      {subtasks.length > 0 ? (
        <View style={styles.subtaskSection}>
          <TouchableOpacity
            style={styles.subtaskHeader}
            onPress={() => setExpanded((prev) => !prev)}
            activeOpacity={0.75}
          >
            <View style={styles.subtaskBarWrap}>
              <ProgressBar
                progress={subtaskProgress}
                color={subtaskProgress === 100 ? COLORS.success : COLORS.fbBlue}
                height={6}
                label={`Subtasks (${doneSubtasks}/${subtasks.length})`}
                rightText={`${subtaskProgress}%`}
              />
            </View>
            <Ionicons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={COLORS.textSecondary}
              style={styles.chevron}
            />
          </TouchableOpacity>

          {expanded ? (
            <View style={styles.subtaskList}>
              {subtasks.map((sub) => (
                <TouchableOpacity
                  key={sub.id}
                  style={styles.subtaskRow}
                  onPress={() => onToggleSubtask?.(task.id, sub.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={sub.done ? 'checkbox' : 'square-outline'}
                    size={18}
                    color={sub.done ? COLORS.success : COLORS.textMuted}
                  />
                  <Text
                    style={[
                      styles.subtaskTitle,
                      sub.done && styles.subtaskTitleDone,
                    ]}
                  >
                    {sub.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Facebook-style Action Footer Bar */}
      <View style={styles.actionFooter}>
        {!task.completed && onStartFocus ? (
          <TouchableOpacity
            style={styles.footerBtn}
            onPress={() => onStartFocus(task)}
            activeOpacity={0.75}
          >
            <Ionicons name="timer-outline" size={16} color={COLORS.fbBlue} />
            <Text style={[styles.footerBtnText, { color: COLORS.fbBlue }]}>Focus</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={styles.footerBtn}
          onPress={() => onEdit?.(task.id)}
          activeOpacity={0.75}
        >
          <Ionicons name="create-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.footerBtnText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerBtn}
          onPress={() => onToggleComplete?.(task.id)}
          activeOpacity={0.75}
        >
          <Ionicons
            name={task.completed ? 'refresh-outline' : 'checkmark-done-outline'}
            size={16}
            color={task.completed ? COLORS.textSecondary : COLORS.successDark}
          />
          <Text
            style={[
              styles.footerBtnText,
              { color: task.completed ? COLORS.textSecondary : COLORS.successDark },
            ]}
          >
            {task.completed ? 'Reopen' : 'Done'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerBtn}
          onPress={() => onDelete?.(task)}
          activeOpacity={0.75}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
          <Text style={[styles.footerBtnText, { color: COLORS.danger }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md + 2,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  completedCard: {
    opacity: 0.85,
    backgroundColor: '#FAFBFC',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
    flex: 1,
    paddingRight: SPACING.sm,
  },
  subjectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  subjectDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.pill,
  },
  subjectCode: {
    fontSize: 11,
    fontWeight: '700',
  },
  priorityBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  typeLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm + 2,
  },
  checkboxHit: {
    paddingTop: 1,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 21,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginTop: SPACING.xs,
  },
  infoChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  dueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  overdueChip: {
    backgroundColor: COLORS.dangerSoft,
  },
  todayChip: {
    backgroundColor: COLORS.fbBlueSoft,
  },
  dueChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  durationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  durationText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  subtaskSection: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  subtaskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  subtaskBarWrap: {
    flex: 1,
  },
  chevron: {
    marginTop: 14,
  },
  subtaskList: {
    marginTop: SPACING.sm,
    gap: SPACING.xs + 2,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: 4,
  },
  subtaskTitle: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  subtaskTitleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
  },
  footerBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
