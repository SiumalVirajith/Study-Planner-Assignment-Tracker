/**
 * Form validation utilities for StudyFlow assignments and subjects.
 * Returns structured field errors and user-friendly messages.
 */

import { parseDateKey } from './dateUtils';

/**
 * Validates the Create/Edit Task form fields.
 * Returns { isValid: boolean, errors: Record<string, string> }.
 */
export function validateTaskForm({
  title,
  subjectId,
  dueDate,
  dueTime,
  estimatedMinutes,
  reminderEnabled,
  reminderLeadMinutes,
}) {
  const errors = {};
  const trimmedTitle = (title || '').trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter an assignment or study task title.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  } else if (trimmedTitle.length > 80) {
    errors.title = 'Title cannot exceed 80 characters.';
  }

  if (!subjectId) {
    errors.subjectId = 'Please select a course or subject.';
  }

  const parsedDate = parseDateKey(dueDate);
  if (!dueDate || !dueDate.trim()) {
    errors.dueDate = 'Please enter a due date (YYYY-MM-DD).';
  } else if (!parsedDate) {
    errors.dueDate = 'Invalid date. Use YYYY-MM-DD (e.g., 2026-12-24).';
  }

  if (!dueTime || !dueTime.trim()) {
    errors.dueTime = 'Please specify a scheduled or due time (HH:MM).';
  } else {
    const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(dueTime.trim());
    if (!timeMatch) {
      errors.dueTime = 'Use 24-hour HH:MM format (e.g., 14:30 or 23:59).';
    }
  }

  const durationNum = Number(estimatedMinutes);
  if (Number.isNaN(durationNum) || durationNum < 10 || durationNum > 600) {
    errors.estimatedMinutes = 'Estimated duration must be between 10 and 600 minutes.';
  }

  if (reminderEnabled && (!reminderLeadMinutes || Number(reminderLeadMinutes) <= 0)) {
    errors.reminderLeadMinutes = 'Select when you want to be reminded.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates adding a new subject/course to avoid blanks or duplicate codes/names.
 */
export function validateSubjectInput(code, name, existingSubjects = []) {
  const cleanCode = (code || '').trim().toUpperCase();
  const cleanName = (name || '').trim();

  if (!cleanCode || cleanCode.length < 2) {
    return { isValid: false, error: 'Course code must be at least 2 characters (e.g., TICT4242).' };
  }
  if (cleanCode.length > 14) {
    return { isValid: false, error: 'Course code must be 14 characters or fewer.' };
  }
  if (!cleanName || cleanName.length < 3) {
    return { isValid: false, error: 'Subject name must be at least 3 characters.' };
  }

  const duplicate = existingSubjects.some(
    (item) =>
      item.code.toUpperCase() === cleanCode ||
      item.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { isValid: false, error: 'A subject with that code or name already exists.' };
  }

  return { isValid: true, error: null, cleanCode, cleanName };
}
