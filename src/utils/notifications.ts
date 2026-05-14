import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return false;
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('revision-reminders', {
      name: 'Revision Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  return true;
}

export async function scheduleRevisionNotification(
  topicTitle: string,
  date: Date
): Promise<string | undefined> {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Revision Due!',
      body: `Time to revise: ${topicTitle}`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    },
  });
  return id;
}

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
