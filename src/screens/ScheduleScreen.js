/**
 * Workflow 2: Calendar & Timeline Scheduling Screen.
 * Provides an interactive monthly calendar with deadline indicators, a daily
 * chronological timeline view, and a searchable All Assignments list.
 */

import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStudyData } from '../context/StudyContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import {
  WEEKDAYS_SHORT,
  buildMonthGrid,
  formatFullDateHeader,
  formatTime12h,
  getMonthTitle,
  parseDateKey,
  toDateKey,
} from '../utils/dateUtils';
import AppHeader from '../components/AppHeader';
import FeedbackBanner from '../components/FeedbackBanner';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import RemindersModal from '../components/RemindersModal';

export default function ScheduleScreen({ navigation }) {
  const {
    subjects,
    tasks,
    feedback,
    dismissFeedback,
    toggleTaskCompletion,
    toggleSubtask,
    toggleTaskReminder,
    deleteTask,
  } = useStudyData();

  const today = new Date();
  const todayKey = toDateKey(today);

  const [viewMode, setViewMode] = useState('CALENDAR'); // 'CALENDAR' | 'ALL'
  const [cursorYear, setCursorYear] = useState(today.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);

  // All Assignments view filters
  const [searchQuery, setSearchQuery] = useState('');
  const [listFilter, setListFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'REMINDERS' | 'COMPLETED'
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [remindersModalVisible, setRemindersModalVisible] = useState(false);

  const activeRemindersCount = useMemo(
    () => tasks.filter((t) => !t.completed && t.reminderEnabled).length,
    [tasks]
  );

  const calendarCells = useMemo(
    () => buildMonthGrid(cursorYear, cursorMonth),
    [cursorYear, cursorMonth]
  );

  // Map dateKey -> { pending: number, completed: number } for calendar dots
  const dateTaskMap = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      if (!map[task.dueDate]) {
        map[task.dueDate] = { pending: 0, completed: 0 };
      }
      if (task.completed) {
        map[task.dueDate].completed += 1;
      } else {
        map[task.dueDate].pending += 1;
      }
    });
    return map;
  }, [tasks]);

  const timelineTasks = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate === selectedDate)
      .sort((a, b) => (a.dueTime || '').localeCompare(b.dueTime || ''));
  }, [tasks, selectedDate]);

  const searchedAllTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((task) => {
        if (listFilter === 'PENDING' && task.completed) return false;
        if (listFilter === 'COMPLETED' && !task.completed) return false;
        if (listFilter === 'REMINDERS' && (!task.reminderEnabled || task.completed)) {
          return false;
        }
        if (!q) return true;
        const subj = subjects.find((s) => s.id === task.subjectId);
        return (
          task.title.toLowerCase().includes(q) ||
          (task.description || '').toLowerCase().includes(q) ||
          (subj?.code || '').toLowerCase().includes(q) ||
          (subj?.name || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`));
  }, [tasks, subjects, searchQuery, listFilter]);

  const getSubject = (id) => subjects.find((s) => s.id === id);

  const changeMonth = (delta) => {
    const nextDate = new Date(cursorYear, cursorMonth + delta, 1);
    setCursorYear(nextDate.getFullYear());
    setCursorMonth(nextDate.getMonth());
  };

  const jumpToToday = () => {
    const now = new Date();
    setCursorYear(now.getFullYear());
    setCursorMonth(now.getMonth());
    setSelectedDate(toDateKey(now));
  };

  const openNewTask = (dateParam = selectedDate) => {
    navigation.navigate('TaskForm', { initialDate: dateParam });
  };

  const openEditTask = (taskId) => {
    navigation.navigate('TaskForm', { taskId });
  };

  const handleStartFocus = (task) => {
    navigation.navigate('Focus', {
      preselectedSubjectId: task.subjectId,
      preselectedTaskId: task.id,
    });
  };

  const selectedParsed = parseDateKey(selectedDate);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        title="Schedule & Timeline"
        subtitle="Organize due dates and daily study blocks"
        reminderCount={activeRemindersCount}
        onPressReminders={() => setRemindersModalVisible(true)}
        onPressAdd={() => openNewTask(selectedDate)}
      />

      <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

      {/* Top Segmented Mode Switch */}
      <View style={styles.topSwitcherWrap}>
        <View style={styles.topSwitcher}>
          <TouchableOpacity
            style={[
              styles.switchBtn,
              viewMode === 'CALENDAR' && styles.switchBtnActive,
            ]}
            onPress={() => setViewMode('CALENDAR')}
          >
            <Ionicons
              name="calendar-outline"
              size={16}
              color={viewMode === 'CALENDAR' ? COLORS.fbBlue : COLORS.textSecondary}
            />
            <Text
              style={[
                styles.switchText,
                viewMode === 'CALENDAR' && styles.switchTextActive,
              ]}
            >
              Calendar & Timeline
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.switchBtn,
              viewMode === 'ALL' && styles.switchBtnActive,
            ]}
            onPress={() => setViewMode('ALL')}
          >
            <Ionicons
              name="list-outline"
              size={16}
              color={viewMode === 'ALL' ? COLORS.fbBlue : COLORS.textSecondary}
            />
            <Text
              style={[
                styles.switchText,
                viewMode === 'ALL' && styles.switchTextActive,
              ]}
            >
              All Tasks ({tasks.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {viewMode === 'CALENDAR' ? (
          <>
            {/* Interactive Month Calendar Card */}
            <View style={styles.calendarCard}>
              <View style={styles.calendarHeader}>
                <TouchableOpacity
                  style={styles.navIconBtn}
                  onPress={() => changeMonth(-1)}
                  accessibilityLabel="Previous month"
                >
                  <Ionicons name="chevron-back" size={18} color={COLORS.textPrimary} />
                </TouchableOpacity>

                <View style={styles.monthTitleWrap}>
                  <Text style={styles.monthTitle}>
                    {getMonthTitle(cursorYear, cursorMonth)}
                  </Text>
                  <TouchableOpacity onPress={jumpToToday} style={styles.todayPill}>
                    <Text style={styles.todayPillText}>Today</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.navIconBtn}
                  onPress={() => changeMonth(1)}
                  accessibilityLabel="Next month"
                >
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textPrimary} />
                </TouchableOpacity>
              </View>

              {/* Weekday Labels */}
              <View style={styles.weekHeaderRow}>
                {WEEKDAYS_SHORT.map((day) => (
                  <Text key={day} style={styles.weekdayLabel}>
                    {day}
                  </Text>
                ))}
              </View>

              {/* Day Cells Grid */}
              <View style={styles.grid}>
                {calendarCells.map((cell) => {
                  if (cell.empty) {
                    return <View key={cell.key} style={styles.dayCell} />;
                  }

                  const isSelected = cell.dateKey === selectedDate;
                  const isToday = cell.dateKey === todayKey;
                  const counts = dateTaskMap[cell.dateKey];

                  return (
                    <TouchableOpacity
                      key={cell.key}
                      style={[
                        styles.dayCell,
                        isToday && !isSelected && styles.todayCell,
                        isSelected && styles.selectedCell,
                      ]}
                      onPress={() => setSelectedDate(cell.dateKey)}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isToday && !isSelected && styles.todayText,
                          isSelected && styles.selectedDayText,
                        ]}
                      >
                        {cell.dayNumber}
                      </Text>

                      <View style={styles.dotRow}>
                        {counts?.pending > 0 ? (
                          <View
                            style={[
                              styles.dayDot,
                              {
                                backgroundColor: isSelected
                                  ? COLORS.surface
                                  : COLORS.fbBlue,
                              },
                            ]}
                          />
                        ) : null}
                        {counts?.completed > 0 ? (
                          <View
                            style={[
                              styles.dayDot,
                              {
                                backgroundColor: isSelected
                                  ? '#B7E1C1'
                                  : COLORS.success,
                              },
                            ]}
                          />
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Daily Timeline Header */}
            <View style={styles.timelineHeader}>
              <View>
                <Text style={styles.timelineTitle}>
                  {formatFullDateHeader(selectedDate)}
                </Text>
                <Text style={styles.timelineSubtitle}>
                  {timelineTasks.length === 0
                    ? 'No scheduled assignments or study blocks'
                    : `${timelineTasks.length} scheduled item${
                        timelineTasks.length > 1 ? 's' : ''
                      }`}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.scheduleDayBtn}
                onPress={() => openNewTask(selectedDate)}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={16} color={COLORS.textOnBlue} />
                <Text style={styles.scheduleDayBtnText}>Plan Day</Text>
              </TouchableOpacity>
            </View>

            {/* Chronological Timeline List */}
            {timelineTasks.length === 0 ? (
              <EmptyState
                icon="calendar-clear-outline"
                title="Free study slot"
                subtitle={`Nothing scheduled for ${
                  selectedParsed ? formatFullDateHeader(selectedDate) : selectedDate
                }.`}
                actionLabel="Schedule Assignment"
                onAction={() => openNewTask(selectedDate)}
              />
            ) : (
              timelineTasks.map((task, index) => {
                const isLast = index === timelineTasks.length - 1;
                return (
                  <View key={task.id} style={styles.timelineRow}>
                    <View style={styles.timelineRail}>
                      <Text style={styles.timeSlotText}>
                        {formatTime12h(task.dueTime)}
                      </Text>
                      <View
                        style={[
                          styles.timelineNode,
                          task.completed && styles.timelineNodeDone,
                        ]}
                      />
                      {!isLast ? <View style={styles.timelineConnector} /> : null}
                    </View>

                    <View style={styles.timelineCardWrap}>
                      <TaskCard
                        task={task}
                        subject={getSubject(task.subjectId)}
                        onToggleComplete={toggleTaskCompletion}
                        onToggleSubtask={toggleSubtask}
                        onToggleReminder={toggleTaskReminder}
                        onEdit={openEditTask}
                        onDelete={(item) => setTaskToDelete(item)}
                        onStartFocus={handleStartFocus}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </>
        ) : (
          <>
            {/* Search & Filter All Tasks View */}
            <View style={styles.searchCard}>
              <View style={styles.searchBar}>
                <Ionicons name="search" size={18} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by title, course code, or notes..."
                  placeholderTextColor={COLORS.textMuted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipsRow}
              >
                {[
                  { key: 'ALL', label: 'All' },
                  { key: 'PENDING', label: 'Pending' },
                  { key: 'REMINDERS', label: 'Reminders On' },
                  { key: 'COMPLETED', label: 'Completed' },
                ].map((tab) => {
                  const active = listFilter === tab.key;
                  return (
                    <TouchableOpacity
                      key={tab.key}
                      style={[
                        styles.filterChip,
                        active && styles.filterChipActive,
                      ]}
                      onPress={() => setListFilter(tab.key)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          active && styles.filterChipTextActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {searchedAllTasks.length === 0 ? (
              <EmptyState
                icon="search-outline"
                title="No matching assignments"
                subtitle="Try clearing your search keyword or create a new assignment."
                actionLabel="Reset Filters"
                onAction={() => {
                  setSearchQuery('');
                  setListFilter('ALL');
                }}
              />
            ) : (
              searchedAllTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  subject={getSubject(task.subjectId)}
                  onToggleComplete={toggleTaskCompletion}
                  onToggleSubtask={toggleSubtask}
                  onToggleReminder={toggleTaskReminder}
                  onEdit={openEditTask}
                  onDelete={(item) => setTaskToDelete(item)}
                  onStartFocus={handleStartFocus}
                />
              ))
            )}
          </>
        )}
      </ScrollView>

      <ConfirmModal
        visible={Boolean(taskToDelete)}
        title="Delete Assignment?"
        message={
          taskToDelete
            ? `Delete "${taskToDelete.title}" from your schedule?`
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

      <RemindersModal
        visible={remindersModalVisible}
        tasks={tasks}
        subjects={subjects}
        onToggleReminder={toggleTaskReminder}
        onEditTask={openEditTask}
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
  topSwitcherWrap: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.inputBg,
    borderRadius: RADIUS.sm + 2,
    padding: 3,
  },
  switchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  switchBtnActive: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  switchText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  switchTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl + 12,
  },
  calendarCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  navIconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  todayPill: {
    backgroundColor: COLORS.fbBlueSoft,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  todayPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.fbBlue,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1.05,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.sm,
    marginVertical: 1,
  },
  todayCell: {
    backgroundColor: COLORS.fbBlueSoft,
    borderWidth: 1,
    borderColor: COLORS.fbBlueBorder,
  },
  selectedCell: {
    backgroundColor: COLORS.fbBlue,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  todayText: {
    color: COLORS.fbBlue,
    fontWeight: '800',
  },
  selectedDayText: {
    color: COLORS.textOnBlue,
    fontWeight: '800',
  },
  dotRow: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
    marginTop: 2,
    alignItems: 'center',
  },
  dayDot: {
    width: 5,
    height: 5,
    borderRadius: RADIUS.pill,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  timelineSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scheduleDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.fbBlue,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  scheduleDayBtnText: {
    color: COLORS.textOnBlue,
    fontSize: 13,
    fontWeight: '700',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  timelineRail: {
    width: 68,
    alignItems: 'center',
    paddingTop: SPACING.md,
  },
  timeSlotText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.fbBlue,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  timelineNode: {
    width: 12,
    height: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlue,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  timelineNodeDone: {
    backgroundColor: COLORS.success,
  },
  timelineConnector: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.fbBlueBorder,
    marginTop: 4,
  },
  timelineCardWrap: {
    flex: 1,
  },
  searchCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.inputBg,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    paddingVertical: 2,
  },
  filterChipsRow: {
    gap: SPACING.sm,
    paddingTop: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterChipActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
});
