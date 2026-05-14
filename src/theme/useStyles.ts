import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useColors, AppColors } from '../utils/colors';

type StylesheetFactory<S extends Record<string, any>> = (c: AppColors) => StyleSheet.NamedStyles<S>;

export function useStyles<S extends Record<string, any>>(factory: StylesheetFactory<S>): StyleSheet.NamedStyles<S> {
  const c = useColors();
  return useMemo(() => StyleSheet.create(factory(c)), [c]);
}
