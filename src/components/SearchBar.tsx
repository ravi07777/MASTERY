import React from 'react';
import { View, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../utils/colors';
import { useStyles } from '../theme/useStyles';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
}: SearchBarProps) {
  const c = useColors();
  const styles = useStyles(() => ({
    container: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      borderRadius: 12,
      paddingHorizontal: 12,
      height: 48,
      marginHorizontal: 16,
      marginVertical: 8,
    },
    icon: { marginRight: 8 },
    input: {
      flex: 1,
      fontSize: 16,
    },
  }));
  return (
    <View style={[styles.container, { backgroundColor: c.surfaceVariant }]}>
      <Ionicons name="search" size={20} color={c.onSurfaceVariant} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: c.onSurface }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.onSurfaceVariant}
      />
    </View>
  );
}
