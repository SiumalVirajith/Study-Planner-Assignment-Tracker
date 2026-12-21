/**
 * Workflow 5: Subject-Level Study Analytics Screen.
 * Aggregates study hours from Pomodoro sessions, 7-day activity trends,
 * assignment completion rates per course, and smart study insights.
 */

import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStudyData } from '../context/StudyContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import {
  addDaysKey,
  formatDurationMinutes,
  getLast7DaysKeys,
} from '../utils/dateUtils';
import AppHeader from '../components/AppHeader';
import FeedbackBanner from '../components/FeedbackBanner';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import ConfirmModal from '../components/ConfirmModal';
import RemindersModal from '../components/RemindersModal';

export default function AnalyticsScreen({ navigation }) {
  const {
    subjects,
    tasks,
    sessions,
    feedback,
    dismissFeedback,
    toggleTaskReminder,
    resetDemoData,
  } = useStudyData();

  const [metricTab, setMetricTab] = useState('HOURS'); // 'HOURS' | 'TASKS'
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [remindersModalVisible, setRemindersModalVisible] = useState(false);

  const summary = useMemo(() => {
    const totalMinutes = sessions
      .filter((s) => s.mode === 'Focus')
      .reduce((sum, s) => sum + (s.minutes || 0), 0);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const completionPct =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Calculate consecutive study day streak ending today or yesterday
    const activeDaySet = new Set(
      sessions.filter((s) => s.mode === 'Focus').map((s) => s.dateKey)
    );
    let streak = 0;
    let offset = activeDaySet.has(addDaysKey(0)) ? 0 : -1;
    while (activeDaySet.has(addDaysKey(offset))) {
      streak += 1;
      offset -= 1;
    }

    const activeReminders = tasks.filter((t) => !t.completed && t.reminderEnabled).length;

    return {
      totalMinutes,
      totalTasks,
      completedTasks,
      completionPct,
      streak,
      activeReminders,
    };
  }, [sessions, tasks]);

  const weeklyBars = useMemo(() => {
    const days = getLast7DaysKeys();
    const mapped = days.map((d) => {
      const mins = sessions
        .filter((s) => s.dateKey === d.dateKey && s.mode === 'Focus')
        .reduce((sum, s) => sum + (s.minutes || 0), 0);
      return { ...d, minutes: mins };
    });
    const maxMins = Math.max(60, ...mapped.map((item) => item.minutes));
    return { items: mapped, maxMins };
  }, [sessions]);

  const subjectAnalytics = useMemo(() => {
    return subjects.map((subj) => {
      const subTasks = tasks.filter((t) => t.subjectId === subj.id);
      const completedCount = subTasks.filter((t) => t.completed).length;
      const pendingCount = subTasks.length - completedCount;
      const highPriorityPending = subTasks.filter(
        (t) => !t.completed && t.priority === 'High'
      ).length;

      const subSessions = sessions.filter(
        (s) => s.subjectId === subj.id && s.mode === 'Focus'
      );
      const studiedMinutes = subSessions.reduce(
        (sum, s) => sum + (s.minutes || 0),
        0
      );
      const targetMinutes = (subj.targetHours || 10) * 60;
      const hoursProgress = Math.min(
        100,
        Math.round((studiedMinutes / targetMinutes) * 100)
      );
      const taskProgress =
        subTasks.length > 0
          ? Math.round((completedCount / subTasks.length) * 100)
          : 0;

      return {
        ...subj,
        totalTasks: subTasks.length,
        completedCount,
        pendingCount,
        highPriorityPending,
        sessionCount: subSessions.length,
        studiedMinutes,
        hoursProgress,
        taskProgress,
      };
    });
  }, [subjects, tasks, sessions]);

  // Identify the subject needing the most attention right now
  const recommendedSubject = useMemo(() => {
    if (subjectAnalytics.length === 0) return null;
    const withPending = subjectAnalytics.filter((s) => s.pendingCount > 0);
    const pool = withPending.length > 0 ? withPending : subjectAnalytics;
    return [...pool].sort(
      (a, b) =>
        b.highPriorityPending - a.highPriorityPending ||
        a.studiedMinutes - b.studiedMinutes
    )[0];
  }, [subjectAnalytics]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        title="Study Analytics"
        subtitle="Subject-level focus hours & completion insights"
        reminderCount={summary.activeReminders}
        onPressReminders={() => setRemindersModalVisible(true)}
        onPressAdd={() => navigation.navigate('TaskForm')}
      />

      <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top KPI Row */}
        <View style={styles.kpiRow}>
          <StatCard
            icon="time"
            iconColor={COLORS.fbBlue}
            iconBg={COLORS.fbBlueSoft}
            value={formatDurationMinutes(summary.totalMinutes)}
            label="Total Focus"
            helper={`${sessions.length} sessions`}
          />
          <StatCard
            icon="checkmark-circle"
            iconColor={COLORS.successDark}
            iconBg={COLORS.successSoft}
            value={`${summary.completionPct}%`}
            label="Completion"
            helper={`${summary.completedTasks}/${summary.totalTasks} tasks`}
          />
          <StatCard
            icon="flame"
            iconColor="#D97706"
            iconBg={COLORS.warningSoft}
            value={`${summary.streak}d`}
            label="Study Streak"
            helper="Active days"
          />
        </View>

        {/* Weekly Study Activity Bar Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>7-Day Focus Trend</Text>
              <Text style={styles.cardSubtitle}>Daily Pomodoro minutes logged</Text>
            </View>
            <View style={styles.pillTag}>
              <Text style={styles.pillTagText}>Last 7 Days</Text>
            </View>
          </View>

          <View style={styles.chartContainer}>
            {weeklyBars.items.map((bar) => {
              const barHeight = Math.max(
                8,
                Math.round((bar.minutes / weeklyBars.maxMins) * 110)
              );
              return (
                <View key={bar.dateKey} style={styles.barColumn}>
                  <Text style={styles.barValue}>
                    {bar.minutes > 0 ? `${bar.minutes}m` : '0'}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: barHeight,
                          backgroundColor: bar.isToday
                            ? COLORS.fbBlue
                            : bar.minutes > 0
                            ? '#7AB3F7'
                            : COLORS.border,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.barDayLabel,
                      bar.isToday && styles.barDayLabelToday,
                    ]}
                  >
                    {bar.isToday ? 'Today' : bar.shortDay}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Subject-Level Analytics Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>Subject Breakdown</Text>
              <Text style={styles.cardSubtitle}>
                Compare study investment across courses
              </Text>
            </View>

            <View style={styles.segmentWrap}>
              <TouchableOpacity
                style={[
                  styles.segmentBtn,
                  metricTab === 'HOURS' && styles.segmentBtnActive,
                ]}
                onPress={() => setMetricTab('HOURS')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    metricTab === 'HOURS' && styles.segmentTextActive,
                  ]}
                >
                  Hours
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentBtn,
                  metricTab === 'TASKS' && styles.segmentBtnActive,
                ]}
                onPress={() => setMetricTab('TASKS')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    metricTab === 'TASKS' && styles.segmentTextActive,
                  ]}
                >
                  Tasks
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {subjectAnalytics.map((subj) => {
            const pct =
              metricTab === 'HOURS' ? subj.hoursProgress : subj.taskProgress;
            const rightLabel =
              metricTab === 'HOURS'
                ? `${formatDurationMinutes(subj.studiedMinutes)} / ${subj.targetHours}h`
                : `${subj.completedCount}/${subj.totalTasks} done (${pct}%)`;

            return (
              <View key={subj.id} style={styles.subjectRow}>
                <View style={styles.subjectTopRow}>
                  <View style={styles.subjectNameGroup}>
                    <View
                      style={[styles.subjectDot, { backgroundColor: subj.color }]}
                    />
                    <View style={styles.subjectTextWrap}>
                      <Text style={styles.subjectCode}>
                        {subj.code} · {subj.name}
                      </Text>
                      <Text style={styles.subjectMeta}>
                        {subj.pendingCount} pending · {subj.sessionCount} focus session
                        {subj.sessionCount === 1 ? '' : 's'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.quickFocusBtn}
                    onPress={() =>
                      navigation.navigate('Focus', {
                        preselectedSubjectId: subj.id,
                      })
                    }
                  >
                    <Ionicons name="play" size={12} color={COLORS.fbBlue} />
                    <Text style={styles.quickFocusText}>Focus</Text>
                  </TouchableOpacity>
                </View>

                <ProgressBar
                  progress={pct}
                  color={subj.color}
                  height={8}
                  label={metricTab === 'HOURS' ? 'Study Target' : 'Assignment Progress'}
                  rightText={rightLabel}
                />
              </View>
            );
          })}
        </View>

        {/* Conditional Smart Study Insight Card */}
        {recommendedSubject ? (
          <View style={styles.insightCard}>
            <View style={styles.insightIconCircle}>
              <Ionicons name="bulb" size={20} color={COLORS.fbBlue} />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Recommended Focus Next</Text>
              <Text style={styles.insightText}>
                {recommendedSubject.pendingCount > 0
                  ? `${recommendedSubject.code} (${recommendedSubject.name}) has ${recommendedSubject.pendingCount} pending task${
                      recommendedSubject.pendingCount > 1 ? 's' : ''
                    } and ${formatDurationMinutes(recommendedSubject.studiedMinutes)} logged so far.`
                  : `Great balance! All tasks are complete. Keep building momentum in ${recommendedSubject.code}.`}
              </Text>
              <TouchableOpacity
                style={styles.insightBtn}
                onPress={() =>
                  navigation.navigate('Focus', {
                    preselectedSubjectId: recommendedSubject.id,
                  })
                }
              >
                <Text style={styles.insightBtnText}>
                  Start 25m Session for {recommendedSubject.code}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Local AsyncStorage Management Card */}
        <View style={styles.storageCard}>
          <View style={styles.storageInfo}>
            <Text style={styles.storageTitle}>Local Storage Summary</Text>
            <Text style={styles.storageSubtitle}>
              {subjects.length} courses · {tasks.length} tasks · {sessions.length} sessions saved via AsyncStorage
            </Text>
          </View>
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => setResetModalVisible(true)}
          >
            <Ionicons name="refresh" size={15} color={COLORS.danger} />
            <Text style={styles.resetBtnText}>Reset Demo</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={resetModalVisible}
        title="Reset Sample Data?"
        message="This restores the default University coursework tasks, subjects, and Pomodoro sessions in AsyncStorage."
        confirmLabel="Restore Defaults"
        destructive
        onCancel={() => setResetModalVisible(false)}
        onConfirm={() => {
          setResetModalVisible(false);
          resetDemoData();
        }}
      />

      <RemindersModal
        visible={remindersModalVisible}
        tasks={tasks}
        subjects={subjects}
        onToggleReminder={toggleTaskReminder}
        onEditTask={(id) => navigation.navigate('TaskForm', { taskId: id })}
        onClose={() => setRemindersModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl + 12,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  pillTag: {
    backgroundColor: COLORS.fbBlueSoft,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  pillTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.fbBlue,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    height: 165,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  barValue: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  barTrack: {
    width: 24,
    height: 114,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: RADIUS.sm,
  },
  barDayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  barDayLabelToday: {
    color: COLORS.fbBlue,
    fontWeight: '800',
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.iconCircleBg,
    borderRadius: RADIUS.pill,
    padding: 3,
  },
  segmentBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  subjectRow: {
    paddingTop: SPACING.md,
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  subjectTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  subjectNameGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingRight: SPACING.sm,
  },
  subjectDot: {
    width: 10,
    height: 10,
    borderRadius: RADIUS.pill,
  },
  subjectTextWrap: {
    flex: 1,
  },
  subjectCode: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subjectMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  quickFocusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.fbBlueSoft,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  quickFocusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fbBlue,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.fbBlueSoft,
    borderWidth: 1,
    borderColor: COLORS.fbBlueBorder,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  insightIconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  insightText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 4,
  },
  insightBtn: {
    alignSelf: 'flex-start',
    marginTop: SPACING.md,
    backgroundColor: COLORS.fbBlue,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  insightBtnText: {
    color: COLORS.textOnBlue,
    fontSize: 12,
    fontWeight: '700',
  },
  storageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  storageInfo: {
    flex: 1,
  },
  storageTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  storageSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.dangerSoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
