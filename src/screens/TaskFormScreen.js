/**
 * Workflow 3: Task Creation & Editing Screen (Stack Navigation Screen).
 * Supports full form handling, inline validation, dynamic subtask builder,
 * course creation modal, and conditional reminder configuration.
 */

import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStudyData } from '../context/StudyContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { addDaysKey, toDateKey } from '../utils/dateUtils';
import { validateTaskForm } from '../utils/validation';
import SubjectModal from '../components/SubjectModal';

const TASK_TYPES = ['Assignment', 'Study Session', 'Exam Prep', 'Lab Practical'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const DURATION_PRESETS = [30, 60, 90, 120];
const TIME_PRESETS = ['09:00', '14:00', '18:00', '23:59'];
const REMINDER_LEADS = [
  { label: '15m before', minutes: 15 },
  { label: '30m before', minutes: 30 },
  { label: '1h before', minutes: 60 },
  { label: '1 day before', minutes: 1440 },
];

export default function TaskFormScreen({ navigation, route }) {
  const { subjects, tasks, saveTask, addSubject } = useStudyData();

  const editingTaskId = route?.params?.taskId || null;
  const initialDateParam = route?.params?.initialDate || null;
  const existingTask = editingTaskId
    ? tasks.find((t) => t.id === editingTaskId)
    : null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [taskType, setTaskType] = useState('Assignment');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState(initialDateParam || toDateKey(new Date()));
  const [dueTime, setDueTime] = useState('18:00');
  const [estimatedMinutes, setEstimatedMinutes] = useState('60');

  // Subtasks state
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [subtaskError, setSubtaskError] = useState('');

  // Reminders state
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderLeadMinutes, setReminderLeadMinutes] = useState(60);

  // Form validation & UI state
  const [errors, setErrors] = useState({});
  const [submitErrorBanner, setSubmitErrorBanner] = useState('');
  const [subjectModalVisible, setSubjectModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Update Stack Header title and hydrate fields if editing an existing task
  useEffect(() => {
    navigation.setOptions({
      title: existingTask ? 'Edit Assignment' : 'Create Assignment',
    });

    if (existingTask) {
      setTitle(existingTask.title || '');
      setDescription(existingTask.description || '');
      setSubjectId(existingTask.subjectId || subjects[0]?.id || '');
      setTaskType(existingTask.taskType || 'Assignment');
      setPriority(existingTask.priority || 'Medium');
      setDueDate(existingTask.dueDate || toDateKey(new Date()));
      setDueTime(existingTask.dueTime || '18:00');
      setEstimatedMinutes(String(existingTask.estimatedMinutes || 60));
      setSubtasks(existingTask.subtasks || []);
      setReminderEnabled(Boolean(existingTask.reminderEnabled));
      setReminderLeadMinutes(existingTask.reminderLeadMinutes || 60);
    } else if (initialDateParam) {
      setDueDate(initialDateParam);
    }
  }, [editingTaskId]);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitErrorBanner) {
      setSubmitErrorBanner('');
    }
  };

  const handleAddSubtask = () => {
    const clean = newSubtaskText.trim();
    if (!clean) {
      setSubtaskError('Enter a subtask title before adding.');
      return;
    }
    if (clean.length > 70) {
      setSubtaskError('Subtask title must be 70 characters or fewer.');
      return;
    }

    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}-${prev.length}`, title: clean, done: false },
    ]);
    setNewSubtaskText('');
    setSubtaskError('');
  };

  const handleToggleSubtaskDraft = (id) => {
    setSubtasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleRemoveSubtask = (id) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async () => {
    const result = validateTaskForm({
      title,
      subjectId,
      dueDate,
      dueTime,
      estimatedMinutes,
      reminderEnabled,
      reminderLeadMinutes,
    });

    if (!result.isValid) {
      setErrors(result.errors);
      setSubmitErrorBanner('Please fix the highlighted fields below before saving.');
      return;
    }

    setIsSaving(true);
    const ok = await saveTask(
      {
        title: title.trim(),
        description: description.trim(),
        subjectId,
        taskType,
        priority,
        dueDate: dueDate.trim(),
        dueTime: dueTime.trim(),
        estimatedMinutes: Number(estimatedMinutes),
        subtasks,
        reminderEnabled,
        reminderLeadMinutes,
      },
      editingTaskId
    );
    setIsSaving(false);

    if (ok) {
      navigation.goBack();
    } else {
      setSubmitErrorBanner('Unable to save locally. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Validation Error Banner */}
        {submitErrorBanner ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.errorBannerText}>{submitErrorBanner}</Text>
          </View>
        ) : null}

        {/* Section 1: Assignment Basics */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assignment Details</Text>

          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={[styles.input, errors.title && styles.inputError]}
            placeholder="e.g., Implement React Navigation Stack"
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={(val) => {
              setTitle(val);
              clearFieldError('title');
            }}
            maxLength={80}
          />
          {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}

          <View style={styles.labelRow}>
            <Text style={styles.label}>Course / Subject *</Text>
            <TouchableOpacity
              onPress={() => setSubjectModalVisible(true)}
              style={styles.smallLinkBtn}
            >
              <Ionicons name="add" size={14} color={COLORS.fbBlue} />
              <Text style={styles.smallLinkText}>New Subject</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.chipGrid}>
            {subjects.map((subj) => {
              const selected = subjectId === subj.id;
              return (
                <TouchableOpacity
                  key={subj.id}
                  style={[styles.selectChip, selected && styles.selectChipActive]}
                  onPress={() => {
                    setSubjectId(subj.id);
                    clearFieldError('subjectId');
                  }}
                >
                  <View style={[styles.dot, { backgroundColor: subj.color }]} />
                  <Text
                    style={[
                      styles.selectChipText,
                      selected && styles.selectChipTextActive,
                    ]}
                  >
                    {subj.code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {errors.subjectId ? (
            <Text style={styles.errorText}>{errors.subjectId}</Text>
          ) : null}

          <Text style={styles.label}>Workflow Type</Text>
          <View style={styles.chipGrid}>
            {TASK_TYPES.map((type) => {
              const selected = taskType === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.selectChip, selected && styles.selectChipActive]}
                  onPress={() => setTaskType(type)}
                >
                  <Text
                    style={[
                      styles.selectChipText,
                      selected && styles.selectChipTextActive,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Priority</Text>
          <View style={styles.priorityRow}>
            {PRIORITIES.map((level) => {
              const selected = priority === level;
              return (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.priorityBtn,
                    selected && styles.priorityBtnActive,
                    selected && level === 'High' && { borderColor: COLORS.danger, backgroundColor: COLORS.dangerSoft },
                    selected && level === 'Low' && { borderColor: COLORS.success, backgroundColor: COLORS.successSoft },
                  ]}
                  onPress={() => setPriority(level)}
                >
                  <Text
                    style={[
                      styles.priorityBtnText,
                      selected && level === 'High' && { color: COLORS.danger },
                      selected && level === 'Medium' && { color: COLORS.fbBlue },
                      selected && level === 'Low' && { color: COLORS.successDark },
                    ]}
                  >
                    {level}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Description / Study Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add submission guidelines, lecture references, or milestones..."
            placeholderTextColor={COLORS.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            maxLength={300}
          />
        </View>

        {/* Section 2: Deadline & Estimated Study Duration */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Schedule & Deadline</Text>

          <Text style={styles.label}>Due Date (YYYY-MM-DD) *</Text>
          <View style={styles.chipGrid}>
            {[
              { label: 'Today', key: addDaysKey(0) },
              { label: 'Tomorrow', key: addDaysKey(1) },
              { label: '+3 Days', key: addDaysKey(3) },
              { label: '+1 Week', key: addDaysKey(7) },
            ].map((preset) => (
              <TouchableOpacity
                key={preset.label}
                style={[
                  styles.presetChip,
                  dueDate === preset.key && styles.presetChipActive,
                ]}
                onPress={() => {
                  setDueDate(preset.key);
                  clearFieldError('dueDate');
                }}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    dueDate === preset.key && styles.presetChipTextActive,
                  ]}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={[styles.input, errors.dueDate && styles.inputError]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textMuted}
            value={dueDate}
            onChangeText={(val) => {
              setDueDate(val);
              clearFieldError('dueDate');
            }}
            maxLength={10}
          />
          {errors.dueDate ? (
            <Text style={styles.errorText}>{errors.dueDate}</Text>
          ) : null}

          <Text style={styles.label}>Due Time (24h HH:MM) *</Text>
          <View style={styles.chipGrid}>
            {TIME_PRESETS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.presetChip, dueTime === t && styles.presetChipActive]}
                onPress={() => {
                  setDueTime(t);
                  clearFieldError('dueTime');
                }}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    dueTime === t && styles.presetChipTextActive,
                  ]}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={[styles.input, errors.dueTime && styles.inputError]}
            placeholder="18:00"
            placeholderTextColor={COLORS.textMuted}
            value={dueTime}
            onChangeText={(val) => {
              setDueTime(val);
              clearFieldError('dueTime');
            }}
            maxLength={5}
          />
          {errors.dueTime ? (
            <Text style={styles.errorText}>{errors.dueTime}</Text>
          ) : null}

          <Text style={styles.label}>Estimated Study Duration (Minutes) *</Text>
          <View style={styles.chipGrid}>
            {DURATION_PRESETS.map((mins) => (
              <TouchableOpacity
                key={mins}
                style={[
                  styles.presetChip,
                  Number(estimatedMinutes) === mins && styles.presetChipActive,
                ]}
                onPress={() => {
                  setEstimatedMinutes(String(mins));
                  clearFieldError('estimatedMinutes');
                }}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    Number(estimatedMinutes) === mins && styles.presetChipTextActive,
                  ]}
                >
                  {mins}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={[styles.input, errors.estimatedMinutes && styles.inputError]}
            placeholder="60"
            placeholderTextColor={COLORS.textMuted}
            value={estimatedMinutes}
            onChangeText={(val) => {
              setEstimatedMinutes(val);
              clearFieldError('estimatedMinutes');
            }}
            keyboardType="numeric"
            maxLength={3}
          />
          {errors.estimatedMinutes ? (
            <Text style={styles.errorText}>{errors.estimatedMinutes}</Text>
          ) : null}
        </View>

        {/* Section 3: Subtasks Builder */}
        <View style={styles.card}>
          <View style={styles.labelRow}>
            <Text style={styles.cardTitle}>Subtasks ({subtasks.length})</Text>
            <Text style={styles.helperCaption}>Break coursework into steps</Text>
          </View>

          <View style={styles.subtaskInputRow}>
            <TextInput
              style={[styles.input, styles.subtaskInput]}
              placeholder="e.g., Draft UML class diagram"
              placeholderTextColor={COLORS.textMuted}
              value={newSubtaskText}
              onChangeText={(val) => {
                setNewSubtaskText(val);
                if (subtaskError) setSubtaskError('');
              }}
              onSubmitEditing={handleAddSubtask}
              maxLength={70}
            />
            <TouchableOpacity
              style={styles.addSubtaskBtn}
              onPress={handleAddSubtask}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={20} color={COLORS.textOnBlue} />
              <Text style={styles.addSubtaskBtnText}>Add</Text>
            </TouchableOpacity>
          </View>

          {subtaskError ? (
            <Text style={styles.errorText}>{subtaskError}</Text>
          ) : null}

          {subtasks.length === 0 ? (
            <Text style={styles.emptySubtaskNote}>
              No subtasks added yet. Optional, but helpful for tracking progress!
            </Text>
          ) : (
            <View style={styles.subtaskList}>
              {subtasks.map((sub) => (
                <View key={sub.id} style={styles.subtaskItem}>
                  <TouchableOpacity
                    style={styles.subtaskCheck}
                    onPress={() => handleToggleSubtaskDraft(sub.id)}
                  >
                    <Ionicons
                      name={sub.done ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={sub.done ? COLORS.success : COLORS.fbBlue}
                    />
                    <Text
                      style={[
                        styles.subtaskText,
                        sub.done && styles.subtaskTextDone,
                      ]}
                    >
                      {sub.title}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemoveSubtask(sub.id)}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Section 4: Conditional Reminder Settings */}
        <View style={styles.card}>
          <View style={styles.reminderToggleRow}>
            <View style={styles.reminderLabelWrap}>
              <View style={styles.bellCircle}>
                <Ionicons name="notifications" size={18} color={COLORS.fbBlue} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>Deadline Reminder</Text>
                <Text style={styles.helperCaption}>
                  Highlight this task in your study alerts bell
                </Text>
              </View>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: COLORS.divider, true: COLORS.fbBlueBorder }}
              thumbColor={reminderEnabled ? COLORS.fbBlue : '#F4F3F4'}
            />
          </View>

          {reminderEnabled ? (
            <View style={styles.leadTimeWrap}>
              <Text style={styles.label}>Remind me</Text>
              <View style={styles.chipGrid}>
                {REMINDER_LEADS.map((option) => {
                  const selected = reminderLeadMinutes === option.minutes;
                  return (
                    <TouchableOpacity
                      key={option.minutes}
                      style={[
                        styles.selectChip,
                        selected && styles.selectChipActive,
                      ]}
                      onPress={() => setReminderLeadMinutes(option.minutes)}
                    >
                      <Text
                        style={[
                          styles.selectChipText,
                          selected && styles.selectChipTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>

        {/* Footer Form Submit Buttons */}
        <View style={styles.footerActions}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle" size={18} color={COLORS.textOnBlue} />
            <Text style={styles.saveBtnText}>
              {existingTask ? 'Save Changes' : 'Create Assignment'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <SubjectModal
        visible={subjectModalVisible}
        existingSubjects={subjects}
        onSave={async (payload) => {
          const created = await addSubject(payload);
          if (created) {
            setSubjectId(created.id);
            clearFieldError('subjectId');
          }
          return created;
        }}
        onClose={() => setSubjectModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl + 16,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.dangerSoft,
    borderColor: '#F7B7BA',
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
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
    marginBottom: SPACING.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs + 2,
  },
  helperCaption: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: '#FFF8F8',
  },
  textArea: {
    minHeight: 78,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
    marginTop: 4,
  },
  smallLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlueSoft,
  },
  smallLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fbBlue,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  selectChip: {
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
  selectChipActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
  },
  selectChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  selectChipTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  priorityBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm + 1,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  priorityBtnActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  priorityBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  presetChip: {
    paddingHorizontal: SPACING.sm + 3,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipActive: {
    backgroundColor: COLORS.fbBlueSoft,
    borderColor: COLORS.fbBlue,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetChipTextActive: {
    color: COLORS.fbBlue,
    fontWeight: '700',
  },
  subtaskInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  subtaskInput: {
    flex: 1,
  },
  addSubtaskBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.fbBlue,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
  },
  addSubtaskBtnText: {
    color: COLORS.textOnBlue,
    fontSize: 14,
    fontWeight: '700',
  },
  emptySubtaskNote: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: SPACING.md,
    fontStyle: 'italic',
  },
  subtaskList: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.canvas,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 1,
    borderRadius: RADIUS.sm,
  },
  subtaskCheck: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingRight: SPACING.sm,
  },
  subtaskText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  subtaskTextDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  reminderToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderLabelWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingRight: SPACING.sm,
  },
  bellCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadTimeWrap: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.iconCircleBg,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.fbBlue,
    ...SHADOWS.floating,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textOnBlue,
  },
});
