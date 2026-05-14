import React from 'react';
import { View, Text } from 'react-native';
import { useColors } from '../utils/colors';
import { useStyles } from '../theme/useStyles';

interface TagBadgeProps {
  label: string;
  customColor?: string;
}

export default function TagBadge({ label, customColor }: TagBadgeProps) {
  const c = useColors();
  const styles = useStyles(() => ({
    badge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-start' as const,
    },
    text: {
      fontSize: 12,
      fontWeight: '600' as const,
    },
  }));
  const TAG_COLORS: Record<string, string> = {
    idea: c.tertiary,
    task: c.primary,
    reminder: c.warning,
    Study: c.success,
    Break: c.tertiary,
    Wasted: c.error,
    Exercise: c.warning,
    Social: c.secondary,
    Other: c.onSurfaceVariant,
  };
  const bg = customColor || TAG_COLORS[label] || c.primary;
  return (
    <View style={[styles.badge, { backgroundColor: bg + '30' }]}>
      <Text style={[styles.text, { color: bg }]}>{label}</Text>
    </View>
  );
}
