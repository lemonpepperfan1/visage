import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../constants/theme';
import { getRemainingFreeRenders, FREE_RENDER_LIMIT } from '../utils/renderCount';

export default function RenderCounter({ style }) {
  const [remaining, setRemaining] = useState(FREE_RENDER_LIMIT);

  useEffect(() => {
    getRemainingFreeRenders().then(setRemaining);
  }, []);

  if (remaining <= 0) {
    return (
      <View style={[styles.container, styles.emptyContainer, style]}>
        <View style={styles.emptyDot} />
        <Text style={styles.emptyText}>Free renders used · Subscribe to unlock</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.dots}>
        {Array.from({ length: FREE_RENDER_LIMIT }).map((_, i) => (
          i < remaining ? (
            <LinearGradient
              key={i}
              colors={[colors.purple, colors.pink]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.dotActive}
            />
          ) : (
            <View key={i} style={styles.dotUsed} />
          )
        ))}
      </View>
      <Text style={styles.label}>
        {remaining} free render{remaining !== 1 ? 's' : ''} left
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignSelf: 'center',
  },
  emptyContainer: {
    borderColor: 'rgba(139,92,246,0.25)',
    backgroundColor: 'rgba(139,92,246,0.08)',
  },
  dots: { flexDirection: 'row', gap: 5 },
  dotActive: {
    width: 8, height: 8, borderRadius: 4,
  },
  dotUsed: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  emptyDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: 'rgba(139,92,246,0.6)',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
  },
  emptyText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.purpleLight,
  },
});
