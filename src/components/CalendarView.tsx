import React from 'react';
import { Calendar, DateData } from 'react-native-calendars';
import { useColors } from '../utils/colors';

interface CalendarViewProps {
  markedDates: Record<string, any>;
  onDayPress: (date: DateData) => void;
}

export default function CalendarView({ markedDates, onDayPress }: CalendarViewProps) {
  const c = useColors();
  return (
    <Calendar
      onDayPress={onDayPress}
      markedDates={markedDates}
      theme={{
        backgroundColor: c.background,
        calendarBackground: c.surface,
        textSectionTitleColor: c.onSurfaceVariant,
        selectedDayBackgroundColor: c.primary,
        selectedDayTextColor: c.onPrimary,
        todayTextColor: c.primary,
        dayTextColor: c.onSurface,
        textDisabledColor: c.onSurfaceVariant,
        dotColor: c.primary,
        selectedDotColor: c.onPrimary,
        arrowColor: c.primary,
        monthTextColor: c.onSurface,
        indicatorColor: c.primary,
        textDayFontSize: 14,
        textMonthFontSize: 16,
        textDayHeaderFontSize: 13,
      }}
    />
  );
}
