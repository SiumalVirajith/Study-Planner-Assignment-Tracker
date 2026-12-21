/**
 * Central state provider for StudyFlow using React Context, useState, and useEffect.
 * Coordinates assignments, subtasks, reminders, subjects, Pomodoro focus logs,
 * and user-friendly feedback banners across all 5 core workflows.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  loadStudyData,
  resetStudyDataToDefaults,
  saveSessionsToStorage,
  saveSubjectsToStorage,
  saveTasksToStorage,
} from '../storage/studyStorage';
import { toDateKey } from '../utils/dateUtils';
import { SUBJECT_COLORS } from '../constants/theme';

const StudyContext = createContext(null);

export function StudyProvider({ children }) {
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error' | 'info', message: string }

  // Load persisted data from AsyncStorage when the app mounts
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const result = await loadStudyData();
      if (!mounted) return;
      setSubjects(result.data.subjects);
      setTasks(result.data.tasks);
      setSessions(result.data.sessions);
      if (!result.ok && result.error) {
        setFeedback({ type: 'error', message: result.error });
      }
      setIsLoading(false);
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  // Automatically clear temporary success/info banners after 4 seconds
  useEffect(() => {
    if (!feedback || feedback.type === 'error') return undefined;
    const timer = setTimeout(() => {
      setFeedback(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
  };

  const dismissFeedback = () => {
    setFeedback(null);
  };

  /**
   * Adds a new assignment/task or updates an existing one, then persists to AsyncStorage.
   */
  const saveTask = async (taskInput, editingId = null) => {
    let updatedTasks;
    if (editingId) {
      updatedTasks = tasks.map((item) =>
        item.id === editingId
          ? { ...item, ...taskInput, id: editingId }
          : item
      );
    } else {
      const newTask = {
        ...taskInput,
        id: `task-${Date.now()}`,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      updatedTasks = [newTask, ...tasks];
    }

    setTasks(updatedTasks);
    const result = await saveTasksToStorage(updatedTasks);
    if (!result.ok) {
      showFeedback('error', result.error);
      return false;
    }

    showFeedback(
      'success',
      editingId ? 'Assignment updated successfully.' : 'New assignment added to your study plan.'
    );
    return true;
  };

  /**
   * Toggles top-level assignment completion status.
   */
  const toggleTaskCompletion = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const updatedTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    const result = await saveTasksToStorage(updatedTasks);
    if (!result.ok) {
      showFeedback('error', result.error);
      return;
    }

    showFeedback(
      'success',
      !target.completed
        ? `Marked "${target.title}" as completed!`
        : `Reopened "${target.title}".`
    );
  };

  /**
   * Toggles an individual subtask checkbox inside an assignment card.
   */
  const toggleSubtask = async (taskId, subtaskId) => {
    const updatedTasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      const nextSubtasks = (task.subtasks || []).map((sub) =>
        sub.id === subtaskId ? { ...sub, done: !sub.done } : sub
      );
      return { ...task, subtasks: nextSubtasks };
    });

    setTasks(updatedTasks);
    const result = await saveTasksToStorage(updatedTasks);
    if (!result.ok) {
      showFeedback('error', result.error);
    }
  };

  /**
   * Toggles whether a reminder is active on a specific assignment.
   */
  const toggleTaskReminder = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const updatedTasks = tasks.map((task) =>
      task.id === taskId
        ? { ...task, reminderEnabled: !task.reminderEnabled }
        : task
    );
    setTasks(updatedTasks);
    const result = await saveTasksToStorage(updatedTasks);
    if (!result.ok) {
      showFeedback('error', result.error);
      return;
    }

    showFeedback(
      'info',
      !target.reminderEnabled
        ? `Reminder enabled for "${target.title}".`
        : `Reminder turned off for "${target.title}".`
    );
  };

  /**
   * Deletes an assignment by ID and persists the updated array.
   */
  const deleteTask = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId);
    const updatedTasks = tasks.filter((t) => t.id !== taskId);
    setTasks(updatedTasks);

    const result = await saveTasksToStorage(updatedTasks);
    if (!result.ok) {
      showFeedback('error', result.error);
      return;
    }

    showFeedback('info', target ? `Deleted "${target.title}".` : 'Assignment deleted.');
  };

  /**
   * Adds a new academic subject/course and assigns a distinct color badge.
   */
  const addSubject = async ({ code, name, targetHours = 10 }) => {
    const nextColor = SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length];
    const newSubject = {
      id: `sub-${Date.now()}`,
      code,
      name,
      color: nextColor,
      targetHours: Number(targetHours) || 10,
    };

    const updatedSubjects = [...subjects, newSubject];
    setSubjects(updatedSubjects);
    const result = await saveSubjectsToStorage(updatedSubjects);
    if (!result.ok) {
      showFeedback('error', result.error);
      return null;
    }

    showFeedback('success', `Subject ${code} added!`);
    return newSubject;
  };

  /**
   * Records a completed Pomodoro focus session so Analytics stays accurate in real time.
   */
  const logStudySession = async ({ subjectId, taskId = null, minutes, mode = 'Focus' }) => {
    const newSession = {
      id: `ses-${Date.now()}`,
      subjectId,
      taskId,
      minutes: Math.max(1, Math.round(Number(minutes) || 25)),
      mode,
      dateKey: toDateKey(new Date()),
      completedAt: new Date().toISOString(),
    };

    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    const result = await saveSessionsToStorage(updatedSessions);
    if (!result.ok) {
      showFeedback('error', result.error);
      return false;
    }

    const subj = subjects.find((s) => s.id === subjectId);
    showFeedback(
      'success',
      `Logged ${newSession.minutes}m focus session${subj ? ` for ${subj.code}` : ''}!`
    );
    return true;
  };

  /**
   * Restores the sample semester data for demo/viva testing.
   */
  const resetDemoData = async () => {
    const result = await resetStudyDataToDefaults();
    if (!result.ok) {
      showFeedback('error', result.error);
      return;
    }
    setSubjects(result.data.subjects);
    setTasks(result.data.tasks);
    setSessions(result.data.sessions);
    showFeedback('info', 'Restored sample academic coursework and focus sessions.');
  };

  return (
    <StudyContext.Provider
      value={{
        subjects,
        tasks,
        sessions,
        isLoading,
        feedback,
        showFeedback,
        dismissFeedback,
        saveTask,
        toggleTaskCompletion,
        toggleSubtask,
        toggleTaskReminder,
        deleteTask,
        addSubject,
        logStudySession,
        resetDemoData,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudyData() {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudyData must be used inside StudyProvider');
  }
  return ctx;
}
