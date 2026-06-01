import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, typography } from '../../theme/themes';

export default function AppFooter() {
  return (
    <View style={styles.footer}>
      <Ionicons name="planet-outline" size={14} color={colors.textMuted} />
      <Text style={styles.footerText}> Global Solution 2026 · FIAP 2TDSPG</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: space.lg,
    paddingTop: space.sm,
  },
  footerText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
});