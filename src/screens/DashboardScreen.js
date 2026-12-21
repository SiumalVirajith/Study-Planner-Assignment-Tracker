/**
 * Workflow 1: Progress-Focused Dashboard Screen.
 * Shows overall coursework completion, today's focus goal, KPI summary cards,
 * quick actions, subject filters, and priority assignment feed.
 */

import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { formatDurationMinutes, toDateKey } from '../utils/dateUtils';
import AppHeader from '../components/AppHeader';
import FeedbackBanner from '../components/FeedbackBanner';
import ProgressBar from '../components/ProgressBar';
import StatCard from '../components/StatCard';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import SubjectModal from '../components/SubjectModal';
import RemindersModal from '../components/RemindersModal';

const DAILY_FOCUS_GOAL_MINUTES = 120;

export default function DashboardScreen({ navigation }) {
  const {
    subjects,
    tasks,
    sessions,
    isLoading,
    feedback,
    dismissFeedback,
    toggleTaskCompletion,
    toggleSubtask,
    toggleTaskReminder,
    deleteTask,
    addSubject,
  } = useStudyData();

  const [selectedSubjectId, setSelectedSubjectId] = useState('ALL');
  const [feedFilter, setFeedFilter] = useState('ACTIVE'); // 'ACTIVE' | 'COMPLETED'
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [subjectModalVisible, setSubjectModalVisible] = useState(false);
  const [remindersModalVisible, setRemindersModalVisible] = useState(false);

  const todayKey = toDateKey(new Date());

  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const overdueTasks = tasks.filter((t) => !t.completed && t.dueDate < todayKey).length;
    const dueTodayCount = tasks.filter((t) => !t.completed && t.dueDate === todayKey).length;
    const activeReminders = tasks.filter((t) => !t.completed && t.reminderEnabled).length;

    const allSubtasks = tasks.flatMap((t) => t.subtasks || []);
    const doneSubtasks = allSubtasks.filter((s) => s.done).length;

    const todayFocusMinutes = sessions
      .filter((s) => s.dateKey === todayKey && s.mode === 'Focus')
      .reduce((sum, s) => sum + (s.minutes || 0), 0);

    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const subtaskRate =
      allSubtasks.length > 0 ? Math.round((doneSubtasks / allSubtasks.length) * 100) : completionRate;
    const dailyGoalRate = Math.min(
      100,
      Math.round((todayFocusMinutes / DAILY_FOCUS_GOAL_MINUTES) * 100)
    );

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      dueTodayCount,
      activeReminders,
      allSubtasksCount: allSubtasks.length,
      doneSubtasksCount: doneSubtasks,
      todayFocusMinutes,
      completionRate,
      subtaskRate,
      dailyGoalRate,
    };
  }, [tasks, sessions, todayKey]);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (selectedSubjectId !== 'ALL' && task.subjectId !== selectedSubjectId) {
          return false;
        }
        return feedFilter === 'COMPLETED' ? task.completed : !task.completed;
      })
      .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`));
  }, [tasks, selectedSubjectId, feedFilter]);

  const getSubject = (id) => subjects.find((s) => s.id === id);

  const handleOpenTaskForm = (taskId = null) => {
    navigation.navigate('TaskForm', taskId ? { taskId } : {});
  };

  const handleStartFocus = (task) => {
    navigation.navigate('Focus', {
      preselectedSubjectId: task.subjectId,
      preselectedTaskId: task.id,
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color={COLORS.fbBlue} />
          <Text style={styles.loaderText}>Loading StudyFlow...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        title="StudyFlow"
        subtitle="University of Vavuniya · Group 1"
        isBrandHeader
        reminderCount={stats.activeReminders}
        onPressReminders={() => setRemindersModalVisible(true)}
        onPressAdd={() => handleOpenTaskForm(null)}
      />

      <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Facebook-Blue Highlighted Progress Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroEyebrow}>OVERALL STUDY PROGRESS</Text>
              <Text style={styles.heroTitle}>
                {stats.dueTodayCount > 0
                  ? `${stats.dueTodayCount} deadline${stats.dueTodayCount > 1 ? 's' : ''} due today`
                  : 'Stay ahead on coursework'}
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>{stats.completionRate}%</Text>
            </View>
          </View>

          <View style={styles.heroProgressBlock}>
            <ProgressBar
              progress={stats.completionRate}
              color={COLORS.surface}
              trackColor="rgba(255, 255, 255, 0.28)"
              height={9}
            />
            <View style={styles.heroMetaRow}>
              <Text style={styles.heroMetaText}>
                {stats.completedTasks} of {stats.totalTasks} assignments completed
              </Text>
              <Text style={styles.heroMetaText}>
                Subtasks: {stats.doneSubtasksCount}/{stats.allSubtasksCount}
              </Text>
            </View>
          </View>

          <View style={styles.heroGoalFooter}>
            <View style={styles.heroGoalItem}>
              <Ionicons name="flame" size={16} color="#FFE082" />
              <Text style={styles.heroGoalText}>
                Focus Today: {formatDurationMinutes(stats.todayFocusMinutes)} / 2h goal (
                {stats.dailyGoalRate}%)
              </Text>
            </View>
          </View>
        </View>

        {/* 3-Column KPI Stat Strip */}
        <View style={styles.statsRow}>
          <StatCard
            icon="clipboard-outline"
            iconColor={stats.overdueTasks > 0 ? COLORS.danger : COLORS.fbBlue}
            iconBg={stats.overdueTasks > 0 ? COLORS.dangerSoft : COLORS.fbBlueSoft}
            value={String(stats.pendingTasks)}
            label="Pending"
            helper={stats.overdueTasks > 0 ? `${stats.overdueTasks} overdue` : 'On track'}
          />
          <StatCard
            icon="timer-outline"
            iconColor={COLORS.fbBlue}
            iconBg={COLORS.fbBlueSoft}
            value={formatDurationMinutes(stats.todayFocusMinutes)}
            label="Focus Today"
            helper={`${stats.dailyGoalRate}% of goal`}
          />
          <StatCard
            icon="checkmark-done-circle"
            iconColor={COLORS.successDark}
            iconBg={COLORS.successSoft}
            value={String(stats.completedTasks)}
            label="Completed"
            helper={`${stats.subtaskRate}% subtasks`}
          />
        </View>

        {/* Facebook Composer-style Quick Action Card */}
        <View style={styles.composerCard}>
          <TouchableOpacity
            style={styles.composerPromptRow}
            onPress={() => handleOpenTaskForm(null)}
            activeOpacity={0.8}
          >
            <View style={styles.composerAvatar}>
              <Ionicons name="school" size={18} color={COLORS.textOnBlue} />
            </View>
            <View style={styles.composerPill}>
              <Text style={styles.composerPlaceholder}>
                Add a new assignment, subtask, or deadline...
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.composerActions}>
            <TouchableOpacity
              style={styles.composerActionBtn}
              onPress={() => handleOpenTaskForm(null)}
              activeOpacity={0.75}
            >
              <Ionicons name="add-circle" size={18} color={COLORS.fbBlue} />
              <Text style={styles.composerActionText}>New Task</Text>
            </TouchableOpacity>

            <View style={styles.composerDivider} />

            <TouchableOpacity
              style={styles.composerActionBtn}
              onPress={() => navigation.navigate('Focus')}
              activeOpacity={0.75}
            >
              <Ionicons name="timer" size={18} color={COLORS.success} />
              <Text style={styles.composerActionText}>Pomodoro</Text>
            </TouchableOpacity>

            <View style={styles.composerDivider} />

            <TouchableOpacity
              style={styles.composerActionBtn}
              onPress={() => navigation.navigate('Schedule')}
              activeOpacity={0.75}
            >
              <Ionicons name="calendar" size={18} color={COLORS.warning} />
              <Text style={styles.composerActionText}>Timeline</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Subject Filter Chips */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Courses</Text>
          <TouchableOpacity
            onPress={() => setSubjectModalVisible(true)}
            style={styles.inlineLinkBtn}
          >
            <Ionicons name="add" size={16} color={COLORS.fbBlue} />
            <Text style={styles.inlineLinkText}>Add Course</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterChip,
              selectedSubjectId === 'ALL' && styles.filterChipActive,
            ]}
            onPress={() => setSelectedSubjectId('ALL')}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedSubjectId === 'ALL' && styles.filterChipTextActive,
              ]}
            >
              All Subjects ({tasks.length})
            </Text>
          </TouchableOpacity>

          {subjects.map((subj) => {
            const active = selectedSubjectId === subj.id;
            return (
              <TouchableOpacity
                key={subj.id}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setSelectedSubjectId(subj.id)}
              >
                <View style={[styles.chipDot, { backgroundColor: subj.color }]} />
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {subj.code}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Assignments Feed Header & Status Toggle */}
        <View style={styles.feedHeader}>
          <Text style={styles.sectionTitle}>
            {feedFilter === 'ACTIVE' ? 'Upcoming Assignments' : 'Completed Work'}
          </Text>

          <View style={styles.segmentWrap}>
            <TouchableOpacity
              style={[
                styles.segmentBtn,
                feedFilter === 'ACTIVE' && styles.segmentBtnActive,
              ]}
              onPress={() => setFeedFilter('ACTIVE')}
            >
              <Text
                style={[
                  styles.segmentText,
                  feedFilter === 'ACTIVE' && styles.segmentTextActive,
                ]}
              >
                Active
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.segmentBtn,
                feedFilter === 'COMPLETED' && styles.segmentBtnActive,
              ]}
              onPress={() => setFeedFilter('COMPLETED')}
            >
              <Text
                style={[
                  styles.segmentText,
                  feedFilter === 'COMPLETED' && styles.segmentTextActive,
                ]}
              >
                Done
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Conditional Rendering: Assignment Cards vs Empty State */}
        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={feedFilter === 'ACTIVE' ? 'checkmark-done-circle-outline' : 'folder-open-outline'}
            title={
              feedFilter === 'ACTIVE'
                ? 'No pending assignments here'
                : 'No completed assignments yet'
            }
            subtitle={
              feedFilter === 'ACTIVE'
                ? 'Everything in this subject filter is complete, or tap below to add a new task.'
                : 'Check off an assignment to see your finished coursework here.'
            }
            actionLabel={feedFilter === 'ACTIVE' ? 'Create Assignment' : undefined}
            onAction={feedFilter === 'ACTIVE' ? () => handleOpenTaskForm(null) : undefined}
          />
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              subject={getSubject(task.subjectId)}
              onToggleComplete={toggleTaskCompletion}
              onToggleSubtask={toggleSubtask}
              onToggleReminder={toggleTaskReminder}
              onEdit={(id) => handleOpenTaskForm(id)}
              onDelete={(item) => setTaskToDelete(item)}
              onStartFocus={handleStartFocus}
            />
          ))
        )}
      </ScrollView>

      {/* Reusable Cross-Platform Modals */}
      <ConfirmModal
        visible={Boolean(taskToDelete)}
        title="Delete Assignment?"
        message={
          taskToDelete
            ? `Are you sure you want to remove "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => {
          if (taskToDelete) {
            deleteTask(taskToDelete.id);
          }
          setTaskToDelete(null);
        }}
      />

      <SubjectModal
        visible={subjectModalVisible}
        existingSubjects={subjects}
        onSave={addSubject}
        onClose={() => setSubjectModalVisible(false)}
      />

      <RemindersModal
        visible={remindersModalVisible}
        tasks={tasks}
        subjects={subjects}
        onToggleReminder={toggleTaskReminder}
        onEditTask={(id) => handleOpenTaskForm(id)}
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
  loaderBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  loaderText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl + 12,
  },
  heroCard: {
    backgroundColor: COLORS.fbBlue,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.floating,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D4E6FF',
    letterSpacing: 0.7,
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textOnBlue,
    marginTop: 2,
  },
  heroBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.pill,
  },
  heroBadgeText: {
    color: COLORS.textOnBlue,
    fontSize: 16,
    fontWeight: '800',
  },
  heroProgressBlock: {
    marginTop: SPACING.md,
  },
  heroMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xs + 2,
  },
  heroMetaText: {
    fontSize: 12,
    color: '#E7F3FF',
    fontWeight: '600',
  },
  heroGoalFooter: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm + 2,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  heroGoalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroGoalText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textOnBlue,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  composerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  composerPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  composerAvatar: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerPill: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.sm + 2,
  },
  composerPlaceholder: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  composerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: SPACING.sm + 2,
  },
  composerActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  composerActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  composerDivider: {
    width: 1,
    height: 18,
    backgroundColor: COLORS.divider,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  inlineLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlueSoft,
  },
  inlineLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fbBlue,
  },
  chipsScroll: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  filterChipActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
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
});
