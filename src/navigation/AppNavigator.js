/**
 * Root Navigation configuration combining React Navigation Native Stack
 * and Bottom Tab Navigation for StudyFlow's 5 core screens.
 */

import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

import DashboardScreen from '../screens/DashboardScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import TaskFormScreen from '../screens/TaskFormScreen';
import PomodoroScreen from '../screens/PomodoroScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function EmptyPlaceholder() {
  return null;
}

function MainTabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.fbBlue,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarItemStyle: styles.tabItem,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 70 + insets.bottom,
            paddingBottom: Math.max(8, insets.bottom),
          },
        ],
        tabBarLabel: ({ focused, color, children }) => {
          if (route.name === 'AddAction') return null;
          return (
            <Text
              style={[
                styles.tabLabel,
                { color, fontWeight: focused ? '700' : '600' },
              ]}
            >
              {children}
            </Text>
          );
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Schedule') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Focus') {
            iconName = focused ? 'timer' : 'timer-outline';
          } else if (route.name === 'Analytics') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          }

          return <Ionicons name={iconName} size={size || 22} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen
        name="Schedule"
        component={ScheduleScreen}
        options={{ title: 'Schedule' }}
      />
      <Tab.Screen
        name="AddAction"
        component={EmptyPlaceholder}
        options={{
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: 'Create Assignment',
          tabBarButton: (props) => (
            <TouchableOpacity
              onPress={props.onPress}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Create Assignment"
              style={styles.centerTabSlot}
            >
              <View style={styles.centerAddBtn}>
                <Ionicons name="add" size={26} color={COLORS.textOnBlue} />
              </View>
            </TouchableOpacity>
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            event.preventDefault();
            navigation.navigate('TaskForm');
          },
        })}
      />
      <Tab.Screen
        name="Focus"
        component={PomodoroScreen}
        options={{ title: 'Focus' }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ title: 'Analytics' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.surface },
          headerTintColor: COLORS.fbBlue,
          headerTitleStyle: styles.stackTitle,
          headerShadowVisible: true,
          contentStyle: { backgroundColor: COLORS.canvas },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TaskForm"
          component={TaskFormScreen}
          options={{
            title: 'Create Assignment',
            presentation: Platform.OS === 'ios' ? 'modal' : 'card',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 6,
  },
  tabItem: {
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 16,
    paddingBottom: 2,
    textAlign: 'center',
  },
  centerTabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerAddBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.fbBlue,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.floating,
  },
  stackTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
});
