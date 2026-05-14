import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../stores/themeStore';

import QuickNotesScreen from '../screens/QuickNotes/QuickNotesScreen';
import SpacedRepetitionScreen from '../screens/SpacedRepetition/SpacedRepetitionScreen';
import AddTopicScreen from '../screens/SpacedRepetition/AddTopicScreen';
import TopicDetailScreen from '../screens/SpacedRepetition/TopicDetailScreen';
import StudyLogScreen from '../screens/StudyLog/StudyLogScreen';
import ReadSkillScreen from '../screens/ReadSkill/ReadSkillScreen';
import TimeLoggerScreen from '../screens/TimeLogger/TimeLoggerScreen';
import HabitTrackerScreen from '../screens/HabitTracker/HabitTrackerScreen';
import InsightsScreen from '../screens/Insights/InsightsScreen';
import SettingsScreen from '../components/SettingsScreen';
import MemoryTimelineScreen from '../components/MemoryTimelineScreen';
import AIQueryScreen from '../components/AIQueryScreen';
import MemoryArchiveScreen from '../components/MemoryArchiveScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function RevisionStack() {
  const c = () => useThemeStore.getState().colors;
  return (
    <Stack.Navigator screenOptions={{
      headerStyle: { backgroundColor: c().background },
      headerTintColor: c().onSurface,
      headerTitleStyle: { fontWeight: '700' },
      contentStyle: { backgroundColor: c().background },
    }}>
      <Stack.Screen name="RevisionList" component={SpacedRepetitionScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AddTopic" component={AddTopicScreen} options={{ title: 'Add Topic' }} />
      <Stack.Screen name="TopicDetail" component={TopicDetailScreen} options={{ title: 'Topic Details' }} />
    </Stack.Navigator>
  );
}

function InsightsStack() {
  const c = () => useThemeStore.getState().colors;
  return (
    <Stack.Navigator screenOptions={{
      headerStyle: { backgroundColor: c().background },
      headerTintColor: c().onSurface,
      headerTitleStyle: { fontWeight: '700' },
      contentStyle: { backgroundColor: c().background },
    }}>
      <Stack.Screen name="InsightsMain" component={InsightsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="MemoryTimeline" component={MemoryTimelineScreen} options={{ title: 'Memory Timeline' }} />
      <Stack.Screen name="AIQuery" component={AIQueryScreen} options={{ title: 'AI Memory Query' }} />
      <Stack.Screen name="MemoryArchive" component={MemoryArchiveScreen} options={{ title: 'Memory Archive' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const c = useThemeStore((s) => s.colors);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.outlineVariant,
          height: 65,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.onSurfaceVariant,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = 'ellipse';
          switch (route.name) {
            case 'QuickNotes': iconName = focused ? 'document-text' : 'document-text-outline'; break;
            case 'SpacedRepetition': iconName = focused ? 'sync' : 'sync-outline'; break;
            case 'StudyLog': iconName = focused ? 'book' : 'book-outline'; break;
            case 'ReadSkill': iconName = focused ? 'bulb' : 'bulb-outline'; break;
            case 'TimeLogger': iconName = focused ? 'time' : 'time-outline'; break;
            case 'HabitTracker': iconName = focused ? 'checkbox' : 'checkbox-outline'; break;
            case 'Insights': iconName = focused ? 'analytics' : 'analytics-outline'; break;
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="QuickNotes" component={QuickNotesScreen} options={{ tabBarLabel: 'Notes' }} />
      <Tab.Screen
        name="SpacedRepetition"
        component={RevisionStack}
        options={{ tabBarLabel: 'Revision' }}
      />
      <Tab.Screen name="StudyLog" component={StudyLogScreen} options={{ tabBarLabel: 'Study' }} />
      <Tab.Screen name="ReadSkill" component={ReadSkillScreen} options={{ tabBarLabel: 'Read' }} />
      <Tab.Screen name="TimeLogger" component={TimeLoggerScreen} options={{ tabBarLabel: 'Time' }} />
      <Tab.Screen name="HabitTracker" component={HabitTrackerScreen} options={{ tabBarLabel: 'Habits' }} />
      <Tab.Screen name="Insights" component={InsightsStack} options={{ tabBarLabel: 'Insights' }} />
    </Tab.Navigator>
  );
}
