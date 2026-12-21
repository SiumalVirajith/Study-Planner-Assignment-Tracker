/**
 * StudyFlow — Mobile Study Planner & Assignment Tracker
 * TICT4242(P) Mobile Application Development (Practical) - ICA 03
 * University of Vavuniya, Sri Lanka · Group 1
 */

import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './src/components/ErrorBoundary';
import { StudyProvider } from './src/context/StudyContext';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/constants/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StudyProvider>
          <View style={styles.rootOuter}>
            <View style={styles.appFrame}>
              <StatusBar style="dark" backgroundColor={COLORS.surface} />
              <AppNavigator />
            </View>
          </View>
        </StudyProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  rootOuter: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E4E6EB' : COLORS.canvas,
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : '100%',
    backgroundColor: COLORS.canvas,
    borderLeftWidth: Platform.OS === 'web' ? 1 : 0,
    borderRightWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: COLORS.divider,
  },
});
