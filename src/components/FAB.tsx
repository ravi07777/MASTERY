import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../utils/colors';
import { useStyles } from '../theme/useStyles';

interface FABProps {
  onPress: () => void;
  icon?: string;
}

export default function FAB({ onPress, icon = 'add' }: FABProps) {
  const c = useColors();
  const styles = useStyles(() => ({
    fab: {
      position: 'absolute' as const,
      right: 20,
      bottom: 20,
      width: 60,
      height: 60,
      borderRadius: 28,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      elevation: 8,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
    },
  }));
  return (
    <TouchableOpacity style={[styles.fab, { backgroundColor: c.primary }]} onPress={onPress} activeOpacity={0.8}>
      <Ionicons name={icon as any} size={28} color={'#FFFFFF'} />
    </TouchableOpacity>
  );
}
