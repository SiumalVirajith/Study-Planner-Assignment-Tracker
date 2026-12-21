/**
 * Initial sample academic dataset for StudyFlow.
 * Dates are generated dynamically relative to today so demos and viva presentations
 * always showcase Today, Tomorrow, Upcoming, Overdue, and 7-day Focus Analytics.
 */

import { addDaysKey } from '../utils/dateUtils';
import { SUBJECT_COLORS } from '../constants/theme';

export function createInitialSubjects() {
  return [
    {
      id: 'sub-tict4242',
      code: 'TICT4242',
      name: 'Mobile App Development',
      color: SUBJECT_COLORS[0], // Facebook Blue
      targetHours: 12,
    },
    {
      id: 'sub-tict4133',
      code: 'TICT4133',
      name: 'Cloud & Distributed Systems',
      color: SUBJECT_COLORS[1], // Facebook Green
      targetHours: 10,
    },
    {
      id: 'sub-tict4213',
      code: 'TICT4213',
      name: 'Software Project Management',
      color: SUBJECT_COLORS[3], // Violet
      targetHours: 8,
    },
    {
      id: 'sub-tict4222',
      code: 'TICT4222',
      name: 'Research Methodology',
      color: SUBJECT_COLORS[2], // Coral Red
      targetHours: 8,
    },
  ];
}

export function createInitialTasks() {
  return [
    {
      id: 'task-1',
      title: 'Finalize StudyFlow React Native Prototype',
      description:
        'Verify Stack & Tab navigation, AsyncStorage persistence, and StyleSheet UI across all 5 screens before submission.',
      subjectId: 'sub-tict4242',
      taskType: 'Assignment',
      priority: 'High',
      dueDate: addDaysKey(0), // Today
      dueTime: '18:00',
      estimatedMinutes: 90,
      completed: false,
      reminderEnabled: true,
      reminderLeadMinutes: 60,
      subtasks: [
        { id: 'st-101', title: 'Review AsyncStorage error handling', done: true },
        { id: 'st-102', title: 'Test Pomodoro timer logging', done: true },
        { id: 'st-103', title: 'Capture screenshots for VLE', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-2',
      title: 'Prepare ICA-03 Project PDF & Viva Notes',
      description:
        'Document architecture diagram, component list, and code walkthrough points for all group members.',
      subjectId: 'sub-tict4242',
      taskType: 'Assignment',
      priority: 'High',
      dueDate: addDaysKey(0), // Today
      dueTime: '21:30',
      estimatedMinutes: 60,
      completed: false,
      reminderEnabled: true,
      reminderLeadMinutes: 30,
      subtasks: [
        { id: 'st-201', title: 'Export source files to Notepad++', done: false },
        { id: 'st-202', title: 'Write 2-page PDF description', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      title: 'Cloud Microservices Architecture Lab',
      description:
        'Design container scaling strategy and submit Docker compose configuration report.',
      subjectId: 'sub-tict4133',
      taskType: 'Lab Practical',
      priority: 'Medium',
      dueDate: addDaysKey(1), // Tomorrow
      dueTime: '14:00',
      estimatedMinutes: 75,
      completed: false,
      reminderEnabled: true,
      reminderLeadMinutes: 1440,
      subtasks: [
        { id: 'st-301', title: 'Draw service topology diagram', done: true },
        { id: 'st-302', title: 'Benchmark container memory usage', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-4',
      title: 'Risk Matrix & Sprint Retrospective Sheet',
      description:
        'Complete Agile risk mitigation matrix for Group 1 sprint review.',
      subjectId: 'sub-tict4213',
      taskType: 'Study Session',
      priority: 'Low',
      dueDate: addDaysKey(2),
      dueTime: '10:30',
      estimatedMinutes: 45,
      completed: false,
      reminderEnabled: false,
      reminderLeadMinutes: 60,
      subtasks: [
        { id: 'st-401', title: 'List top 5 schedule risks', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-5',
      title: 'Literature Review Matrix (10 IEEE Papers)',
      description:
        'Summarize problem statements, datasets, and limitations for Chapter 2 draft.',
      subjectId: 'sub-tict4222',
      taskType: 'Assignment',
      priority: 'High',
      dueDate: addDaysKey(4),
      dueTime: '23:59',
      estimatedMinutes: 120,
      completed: false,
      reminderEnabled: true,
      reminderLeadMinutes: 1440,
      subtasks: [
        { id: 'st-501', title: 'Annotate 5 mobile productivity papers', done: true },
        { id: 'st-502', title: 'Write comparative table', done: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-6',
      title: 'React Navigation Stack & Tab Lab Exercises',
      description:
        'Completed practical worksheet on nested Stack and BottomTab navigators.',
      subjectId: 'sub-tict4242',
      taskType: 'Lab Practical',
      priority: 'Medium',
      dueDate: addDaysKey(-1),
      dueTime: '17:00',
      estimatedMinutes: 50,
      completed: true,
      reminderEnabled: false,
      reminderLeadMinutes: 60,
      subtasks: [
        { id: 'st-601', title: 'Implement NativeStackNavigator', done: true },
        { id: 'st-602', title: 'Customize tab icons & badges', done: true },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-7',
      title: 'Distributed Consensus Quiz Revision',
      description:
        'Reviewed Raft leader election and heartbeat timeouts from lecture slides.',
      subjectId: 'sub-tict4133',
      taskType: 'Exam Prep',
      priority: 'Medium',
      dueDate: addDaysKey(-2),
      dueTime: '19:00',
      estimatedMinutes: 40,
      completed: true,
      reminderEnabled: false,
      reminderLeadMinutes: 60,
      subtasks: [],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createInitialStudySessions() {
  return [
    {
      id: 'ses-1',
      subjectId: 'sub-tict4242',
      taskId: 'task-1',
      minutes: 50,
      mode: 'Focus',
      dateKey: addDaysKey(0),
      completedAt: new Date().toISOString(),
    },
    {
      id: 'ses-2',
      subjectId: 'sub-tict4133',
      taskId: 'task-3',
      minutes: 25,
      mode: 'Focus',
      dateKey: addDaysKey(0),
      completedAt: new Date().toISOString(),
    },
    {
      id: 'ses-3',
      subjectId: 'sub-tict4242',
      taskId: 'task-6',
      minutes: 75,
      mode: 'Focus',
      dateKey: addDaysKey(-1),
      completedAt: new Date().toISOString(),
    },
    {
      id: 'ses-4',
      subjectId: 'sub-tict4222',
      taskId: 'task-5',
      minutes: 50,
      mode: 'Focus',
      dateKey: addDaysKey(-2),
      completedAt: new Date().toISOString(),
    },
    {
      id: 'ses-5',
      subjectId: 'sub-tict4133',
      taskId: 'task-7',
      minutes: 50,
      mode: 'Focus',
      dateKey: addDaysKey(-3),
      completedAt: new Date().toISOString(),
    },
    {
      id: 'ses-6',
      subjectId: 'sub-tict4213',
      taskId: 'task-4',
      minutes: 25,
      mode: 'Focus',
      dateKey: addDaysKey(-4),
      completedAt: new Date().toISOString(),
    },
    {
      id: 'ses-7',
      subjectId: 'sub-tict4242',
      taskId: 'task-1',
      minutes: 50,
      mode: 'Focus',
      dateKey: addDaysKey(-5),
      completedAt: new Date().toISOString(),
    },
  ];
}
