# StudyFlow — Mobile Study Planner & Assignment Tracker

**Course:** TICT4242(P) - Mobile Application Development (Practical) — In-course Assessment Examination 03  
**Institution:** University of Vavuniya, Sri Lanka (Faculty of Technological Studies, Dept. of ICT)  
**Group:** Group 1 (2020/ICTS/01 – 2020/ICTS/11)

## Project Overview

**StudyFlow** is a React Native (Expo) mobile productivity application built with a Facebook-inspired light theme (`#1877F2` Facebook Blue, `#F0F2F5` feed canvas, `#FFFFFF` cards, `#42B72A` completion green, `#FA383E` alert red). It covers five core workflows across five screens:

1. **Progress-Focused Dashboard (`src/screens/DashboardScreen.js`)** — Overall assignment and subtask completion bars, daily focus progress, KPI cards, course filter chips, reminders summary modal, and assignment feed.
2. **Calendar & Timeline Scheduling (`src/screens/ScheduleScreen.js`)** — Interactive monthly calendar with task status dots, chronological daily timeline rail, and searchable All Tasks filter view.
3. **Task Creation with Subtasks & Reminders (`src/screens/TaskFormScreen.js`)** — Stack-navigated create/edit form with validation, dynamic subtasks checklist builder, deadline date/time presets, and reminder toggles.
4. **Pomodoro Focus Timer (`src/screens/PomodoroScreen.js`)** — Focus, Short Break, and Long Break timer with 4-cycle indicator, preset intervals (`25/5`, `50/10`, `15/3`), and automatic session logging linked to subjects.
5. **Subject-Level Study Analytics (`src/screens/AnalyticsScreen.js`)** — Total focus hours, completion rate, active study streak, 7-day bar chart, per-subject study vs. target progress, and local storage reset controls.

## React Native Concepts Demonstrated

- **State Management (`useState` & `useEffect`)**: Used in `src/context/StudyContext.js` for data hydration/banners and across screens (including the live `setInterval` Pomodoro countdown and form hydration).
- **Component Reusability & Modular Structure**: Reusable UI components under `src/components/` (`AppHeader`, `TaskCard`, `ProgressBar`, `StatCard`, `EmptyState`, `FeedbackBanner`, `ConfirmModal`, `SubjectModal`, `RemindersModal`, `ErrorBoundary`).
- **Navigation (`@react-navigation/native`)**: Combines `createNativeStackNavigator` (`MainTabs`, `TaskForm`) and `createBottomTabNavigator` (`Dashboard`, `Schedule`, center `+` action, `Focus`, `Analytics`) in `src/navigation/AppNavigator.js`.
- **Form Handling & Validation**: Full field-level and summary validation in `src/utils/validation.js`, `src/screens/TaskFormScreen.js`, and `src/components/SubjectModal.js`.
- **Conditional Rendering**: Loading states, empty states, expandable subtasks, conditional reminder lead-time controls, segmented views, and alert banners.
- **Styling (`StyleSheet`)**: All components and screens use `StyleSheet.create` backed by `src/constants/theme.js`.
- **Local Data Handling (`AsyncStorage`)**: Persistent storage of courses, assignments, subtasks, and study sessions in `src/storage/studyStorage.js` with seeded defaults in `src/data/seedData.js`.
- **Error Handling & User-Friendly Messages**: `try/catch` storage wrappers, `ErrorBoundary`, validation messages, cross-platform confirmation modals, and dismissible feedback banners.

## Folder Structure

```text
├── App.js
├── app.json
├── index.js
├── package.json
└── src/
    ├── components/
    ├── constants/
    ├── context/
    ├── data/
    ├── navigation/
    ├── screens/
    ├── storage/
    └── utils/
```

## How to Run

1. Install dependencies (if needed):
   ```bash
   npm install
   ```
2. Start Metro Bundler:
   ```bash
   npx expo start
   ```
   - Press `a` to open in **Android Emulator** (`npx expo start --android`)
   - Scan the QR code with **Expo Go** on a physical Android device
   - Press `w` to open on **localhost** via Metro Web (`npx expo start --web`)
