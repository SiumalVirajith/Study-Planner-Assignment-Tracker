/**
 * AsyncStorage persistence service for StudyFlow.
 * Wraps local read/write operations in try/catch blocks and returns structured results
 * so screens can show user-friendly error messages if storage fails.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createInitialSubjects,
  createInitialTasks,
  createInitialStudySessions,
} from '../data/seedData';

const STORAGE_KEYS = {
  TASKS: '@studyflow_tasks_v1',
  SUBJECTS: '@studyflow_subjects_v1',
  SESSIONS: '@studyflow_sessions_v1',
};

/**
 * Loads subjects, tasks, and study sessions from AsyncStorage.
 * Seeds initial academic data if storage is empty on first launch.
 */
export async function loadStudyData() {
  try {
    const [rawSubjects, rawTasks, rawSessions] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.SUBJECTS),
      AsyncStorage.getItem(STORAGE_KEYS.TASKS),
      AsyncStorage.getItem(STORAGE_KEYS.SESSIONS),
    ]);

    const subjects = rawSubjects ? JSON.parse(rawSubjects) : createInitialSubjects();
    const tasks = rawTasks ? JSON.parse(rawTasks) : createInitialTasks();
    const sessions = rawSessions ? JSON.parse(rawSessions) : createInitialStudySessions();

    // Persist seeded defaults on first launch so future writes stay consistent
    if (!rawSubjects || !rawTasks || !rawSessions) {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects)),
        AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks)),
        AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions)),
      ]);
    }

    return {
      ok: true,
      data: {
        subjects: Array.isArray(subjects) ? subjects : createInitialSubjects(),
        tasks: Array.isArray(tasks) ? tasks : createInitialTasks(),
        sessions: Array.isArray(sessions) ? sessions : createInitialStudySessions(),
      },
    };
  } catch (error) {
    return {
      ok: false,
      error: 'Unable to load your saved study data. Using temporary session data instead.',
      data: {
        subjects: createInitialSubjects(),
        tasks: createInitialTasks(),
        sessions: createInitialStudySessions(),
      },
    };
  }
}

export async function saveTasksToStorage(tasks) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'Failed to save assignment changes locally.' };
  }
}

export async function saveSubjectsToStorage(subjects) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'Failed to save subject changes locally.' };
  }
}

export async function saveSessionsToStorage(sessions) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'Failed to save Pomodoro study session locally.' };
  }
}

export async function resetStudyDataToDefaults() {
  try {
    const subjects = createInitialSubjects();
    const tasks = createInitialTasks();
    const sessions = createInitialStudySessions();

    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects)),
      AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks)),
      AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions)),
    ]);

    return {
      ok: true,
      data: { subjects, tasks, sessions },
    };
  } catch (error) {
    return {
      ok: false,
      error: 'Could not reset local data. Please try again.',
    };
  }
}
