/**
 * Workflow 4: Pomodoro Focus Timer Screen.
 * Supports Focus / Short Break / Long Break phases, customizable interval presets,
 * subject & task linking, and automatic AsyncStorage session logging to Analytics.
 */

import React, { useEffect, useMemo, useState } from 'react';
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
import { formatDurationMinutes, toDateKey } from '../utils/dateUtils';
import AppHeader from '../components/AppHeader';
import FeedbackBanner from '../components/FeedbackBanner';
import ProgressBar from '../components/ProgressBar';
import RemindersModal from '../components/RemindersModal';

const PRESET_PROFILES = [
  { id: 'classic', label: '25 / 5', focus: 25, short: 5, long: 15 },
  { id: 'deep', label: '50 / 10', focus: 50, short: 10, long: 20 },
  { id: 'sprint', label: '15 / 3', focus: 15, short: 3, long: 10 },
];

export default function PomodoroScreen({ navigation, route }) {
  const {
    subjects,
    tasks,
    sessions,
    feedback,
    showFeedback,
    dismissFeedback,
    logStudySession,
    toggleTaskReminder,
  } = useStudyData();

  const [profileId, setProfileId] = useState('classic');
  const [phase, setPhase] = useState('Focus'); // 'Focus' | 'Short Break' | 'Long Break'
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || '');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [remindersModalVisible, setRemindersModalVisible] = useState(false);

  const activeProfile =
    PRESET_PROFILES.find((p) => p.id === profileId) || PRESET_PROFILES[0];

  const getPhaseMinutes = (phaseName, profile = activeProfile) => {
    if (phaseName === 'Short Break') return profile.short;
    if (phaseName === 'Long Break') return profile.long;
    return profile.focus;
  };

  const totalPhaseSeconds = getPhaseMinutes(phase) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalPhaseSeconds);

  // Sync subject/task when navigated from a TaskCard "Focus" button
  useEffect(() => {
    const paramSub = route?.params?.preselectedSubjectId;
    const paramTask = route?.params?.preselectedTaskId;
    if (paramSub) {
      setSelectedSubjectId(paramSub);
    } else if (!selectedSubjectId && subjects.length > 0) {
      setSelectedSubjectId(subjects[0].id);
    }
    if (paramTask) {
      setSelectedTaskId(paramTask);
    }
  }, [route?.params?.preselectedSubjectId, route?.params?.preselectedTaskId, subjects]);

  // Countdown interval effect
  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Handle timer reaching zero
  useEffect(() => {
    if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      handleTimerCompleted();
    }
  }, [secondsLeft, isRunning]);

  const handleTimerCompleted = async () => {
    if (phase === 'Focus') {
      const targetSubject = selectedSubjectId || subjects[0]?.id;
      const loggedMinutes = getPhaseMinutes('Focus');
      if (targetSubject) {
        await logStudySession({
          subjectId: targetSubject,
          taskId: selectedTaskId,
          minutes: loggedMinutes,
          mode: 'Focus',
        });
      }
      const nextCycles = completedCycles + 1;
      setCompletedCycles(nextCycles);
      const nextPhase = nextCycles % 4 === 0 ? 'Long Break' : 'Short Break';
      setPhase(nextPhase);
      setSecondsLeft(getPhaseMinutes(nextPhase) * 60);
    } else {
      showFeedback('info', `${phase} finished! Ready for your next Focus block.`);
      setPhase('Focus');
      setSecondsLeft(getPhaseMinutes('Focus') * 60);
    }
  };

  const handleSelectPhase = (nextPhase) => {
    setIsRunning(false);
    setPhase(nextPhase);
    setSecondsLeft(getPhaseMinutes(nextPhase) * 60);
  };

  const handleSelectProfile = (profile) => {
    setIsRunning(false);
    setProfileId(profile.id);
    setSecondsLeft(getPhaseMinutes(phase, profile) * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(getPhaseMinutes(phase) * 60);
  };

  const handleLogCurrentSession = async () => {
    if (phase !== 'Focus') {
      showFeedback('info', 'Switch to Focus mode to log study time.');
      return;
    }
    const targetSubject = selectedSubjectId || subjects[0]?.id;
    if (!targetSubject) {
      showFeedback('error', 'Please add or select a subject before logging.');
      return;
    }

    const elapsedMinutes = Math.round((totalPhaseSeconds - secondsLeft) / 60);
    const minutesToSave =
      elapsedMinutes >= 1 ? elapsedMinutes : getPhaseMinutes('Focus');

    setIsRunning(false);
    await logStudySession({
      subjectId: targetSubject,
      taskId: selectedTaskId,
      minutes: minutesToSave,
      mode: 'Focus',
    });
    setCompletedCycles((prev) => prev + 1);
    setSecondsLeft(getPhaseMinutes('Focus') * 60);
  };

  const pendingTasksForSubject = useMemo(() => {
    return tasks.filter((t) => !t.completed && t.subjectId === selectedSubjectId);
  }, [tasks, selectedSubjectId]);

  const todayKey = toDateKey(new Date());
  const todaySessions = useMemo(
    () => sessions.filter((s) => s.dateKey === todayKey && s.mode === 'Focus'),
    [sessions, todayKey]
  );
  const todayTotalMinutes = todaySessions.reduce((sum, s) => sum + (s.minutes || 0), 0);
  const activeRemindersCount = tasks.filter((t) => !t.completed && t.reminderEnabled).length;

  const minsText = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsText = String(secondsLeft % 60).padStart(2, '0');
  const elapsedProgress =
    totalPhaseSeconds > 0
      ? Math.round(((totalPhaseSeconds - secondsLeft) / totalPhaseSeconds) * 100)
      : 0;

  const isFocus = phase === 'Focus';
  const accentColor = isFocus ? COLORS.fbBlue : COLORS.success;
  const softBg = isFocus ? COLORS.fbBlueSoft : COLORS.successSoft;
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        title="Pomodoro Focus"
        subtitle="Stay focused and log study hours by subject"
        reminderCount={activeRemindersCount}
        onPressReminders={() => setRemindersModalVisible(true)}
        onPressAdd={() => navigation.navigate('TaskForm')}
      />

      <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Phase Mode Segmented Control */}
        <View style={styles.phaseBar}>
          {['Focus', 'Short Break', 'Long Break'].map((item) => {
            const active = phase === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.phaseTab, active && styles.phaseTabActive]}
                onPress={() => handleSelectPhase(item)}
              >
                <Text
                  style={[
                    styles.phaseTabText,
                    active && {
                      color: item === 'Focus' ? COLORS.fbBlue : COLORS.successDark,
                      fontWeight: '700',
                    },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Main Facebook-Styled Timer Card */}
        <View style={styles.timerCard}>
          <View style={styles.timerTopRow}>
            <View style={[styles.phasePill, { backgroundColor: softBg }]}>
              <Ionicons
                name={isFocus ? 'flame' : 'cafe'}
                size={15}
                color={accentColor}
              />
              <Text style={[styles.phasePillText, { color: accentColor }]}>
                {isFocus
                  ? activeSubject
                    ? `Focusing · ${activeSubject.code}`
                    : 'Focus Session'
                  : `${phase} · Recharge`}
              </Text>
            </View>

            {/* 4-Pomodoro Cycle Dots */}
            <View style={styles.cycleDotsRow}>
              {[0, 1, 2, 3].map((idx) => (
                <View
                  key={idx}
                  style={[
                    styles.cycleDot,
                    idx < completedCycles % 4 || (completedCycles > 0 && completedCycles % 4 === 0)
                      ? { backgroundColor: COLORS.fbBlue }
                      : null,
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Timer Ring & Big Digits */}
          <View style={[styles.dialRing, { borderColor: accentColor }]}>
            <View style={[styles.dialInner, { backgroundColor: softBg }]}>
              <Text style={[styles.timerDigits, { color: accentColor }]}>
                {minsText}:{secsText}
              </Text>
              <Text style={styles.timerStateLabel}>
                {isRunning
                  ? isFocus
                    ? 'Deep concentration active'
                    : 'Take a mindful break'
                  : secondsLeft < totalPhaseSeconds
                  ? 'Paused'
                  : 'Ready to begin'}
              </Text>
            </View>
          </View>

          <ProgressBar
            progress={elapsedProgress}
            color={accentColor}
            height={8}
            label={`${getPhaseMinutes(phase)}m session progress`}
            rightText={`${elapsedProgress}%`}
          />

          {/* Primary Controls */}
          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={styles.secondaryControlBtn}
              onPress={handleReset}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={20} color={COLORS.textPrimary} />
              <Text style={styles.secondaryControlText}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryControlBtn, { backgroundColor: accentColor }]}
              onPress={() => setIsRunning((prev) => !prev)}
              activeOpacity={0.85}
            >
              <Ionicons
                name={isRunning ? 'pause' : 'play'}
                size={22}
                color={COLORS.textOnBlue}
              />
              <Text style={styles.primaryControlText}>
                {isRunning ? 'Pause' : 'Start'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryControlBtn}
              onPress={handleLogCurrentSession}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-done" size={20} color={COLORS.fbBlue} />
              <Text style={[styles.secondaryControlText, { color: COLORS.fbBlue }]}>
                Log
              </Text>
            </TouchableOpacity>
          </View>

          {/* Interval Profile Presets */}
          <View style={styles.presetsRow}>
            <Text style={styles.presetLabel}>Interval Preset:</Text>
            <View style={styles.presetButtons}>
              {PRESET_PROFILES.map((profile) => {
                const selected = profile.id === profileId;
                return (
                  <TouchableOpacity
                    key={profile.id}
                    style={[
                      styles.presetPill,
                      selected && styles.presetPillActive,
                    ]}
                    onPress={() => handleSelectProfile(profile)}
                  >
                    <Text
                      style={[
                        styles.presetPillText,
                        selected && styles.presetPillTextActive,
                      ]}
                    >
                      {profile.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Subject & Task Selector Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Link Study Subject</Text>
          <Text style={styles.cardSubtitle}>
            Completed sessions automatically count toward your Subject Analytics.
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {subjects.map((subj) => {
              const selected = selectedSubjectId === subj.id;
              return (
                <TouchableOpacity
                  key={subj.id}
                  style={[styles.subjectChip, selected && styles.subjectChipActive]}
                  onPress={() => {
                    setSelectedSubjectId(subj.id);
                    setSelectedTaskId(null);
                  }}
                >
                  <View style={[styles.dot, { backgroundColor: subj.color }]} />
                  <Text
                    style={[
                      styles.subjectChipText,
                      selected && styles.subjectChipTextActive,
                    ]}
                  >
                    {subj.code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {pendingTasksForSubject.length > 0 ? (
            <View style={styles.linkedTaskSection}>
              <Text style={styles.linkedLabel}>Optional Assignment Focus:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScroll}
              >
                {pendingTasksForSubject.map((task) => {
                  const selected = selectedTaskId === task.id;
                  return (
                    <TouchableOpacity
                      key={task.id}
                      style={[styles.taskChip, selected && styles.taskChipActive]}
                      onPress={() =>
                        setSelectedTaskId(selected ? null : task.id)
                      }
                    >
                      <Text
                        style={[
                          styles.taskChipText,
                          selected && styles.taskChipTextActive,
                        ]}
                        numberOfLines={1}
                      >
                        {task.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}
        </View>

        {/* Today's Focus Sessions Log */}
        <View style={styles.card}>
          <View style={styles.logHeader}>
            <View>
              <Text style={styles.cardTitle}>Today's Focus Log</Text>
              <Text style={styles.cardSubtitle}>
                {todaySessions.length} session{todaySessions.length === 1 ? '' : 's'} logged today
              </Text>
            </View>
            <View style={styles.totalFocusBadge}>
              <Text style={styles.totalFocusText}>
                {formatDurationMinutes(todayTotalMinutes)}
              </Text>
            </View>
          </View>

          {todaySessions.length === 0 ? (
            <Text style={styles.emptyLogText}>
              Start a focus timer or tap Log to record your first session today.
            </Text>
          ) : (
            todaySessions.slice(0, 5).map((ses) => {
              const subj = subjects.find((s) => s.id === ses.subjectId);
              const linked = tasks.find((t) => t.id === ses.taskId);
              return (
                <View key={ses.id} style={styles.logRow}>
                  <View
                    style={[
                      styles.logDot,
                      { backgroundColor: subj?.color || COLORS.fbBlue },
                    ]}
                  />
                  <View style={styles.logInfo}>
                    <Text style={styles.logSubject}>
                      {subj ? `${subj.code} · ${subj.name}` : 'General Study'}
                    </Text>
                    {linked ? (
                      <Text style={styles.logTask} numberOfLines={1}>
                        {linked.title}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.logMinutesBadge}>
                    <Text style={styles.logMinutesText}>+{ses.minutes}m</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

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
  phaseBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  phaseTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm + 1,
    borderRadius: RADIUS.sm,
  },
  phaseTabActive: {
    backgroundColor: COLORS.fbBlueSoft,
  },
  phaseTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  timerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  timerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  phasePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cycleDotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  cycleDot: {
    width: 9,
    height: 9,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.divider,
  },
  dialRing: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 8,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    padding: 8,
  },
  dialInner: {
    width: '100%',
    height: '100%',
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  timerDigits: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 1,
  },
  timerStateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  secondaryControlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryControlText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  primaryControlBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    ...SHADOWS.floating,
  },
  primaryControlText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textOnBlue,
  },
  presetsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetButtons: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  presetPill: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetPillActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  presetPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetPillTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  chipsScroll: {
    gap: SPACING.sm,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subjectChipActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
  },
  subjectChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  subjectChipTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  linkedTaskSection: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  linkedLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  taskChip: {
    maxWidth: 210,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskChipActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  taskChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  taskChipTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  totalFocusBadge: {
    backgroundColor: COLORS.fbBlueSoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  totalFocusText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.fbBlue,
  },
  emptyLogText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    paddingVertical: SPACING.sm + 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logDot: {
    width: 9,
    height: 9,
    borderRadius: RADIUS.pill,
  },
  logInfo: {
    flex: 1,
  },
  logSubject: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  logTask: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  logMinutesBadge: {
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  logMinutesText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.successDark,
  },
});
