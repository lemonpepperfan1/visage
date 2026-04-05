import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../constants/theme';
import { getRemainingFreeRenders, FREE_RENDER_LIMIT } from '../utils/renderCount';

export default function RenderCounter({ style }) {
  const [remaining, setRemaining] = useState(FREE_RENDER_LIMIT);

  useEffect(() => {
    loadCount();
  }, []);

  const loadCount = async () => {
    const remaining = await getRemainingFreeRenders();
    setRemaining(remaining);
  };

  if (remaining <= 0) {
    return (
      <View style={[styles.container, styles.emptyContainer, style]}>
        <View style={styles.dotEmpty} />
        <Text style={styles.emptyText}>Free renders used · Subscribe to continue</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.dotsRow}>
        {Array.from({ length: FREE_RENDER_LIMIT }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < remaining ? styles.dotActive : styles.dotUsed,
            ]}
          >
            {i < remaining && (
              <LinearGradient
                colors={[colors.roseGoldLight, colors.roseGold]}
                style={styles.dotGradient}
              />
            )}
          </View>
        ))}
      </View>
      <Text style={styles.label}>
        {remaining} free render{remaining !== 1 ? 's' : ''} remaining
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  emptyContainer: {
    borderColor: 'rgba(183, 110, 121, 0.2)',
    backgroundColor: 'rgba(183, 110, 121, 0.05)',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  dotActive: {
    backgroundColor: colors.roseGold,
  },
  dotUsed: {
    backgroundColor: colors.border,
  },
  dotGradient: {
    width: '100%',
    height: '100%',
  },
  dotEmpty: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(183, 110, 121, 0.5)',
  },
  label: {
    fontSize: 12,
    color: colors.creamMuted,
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 12,
    color: colors.roseGold,
    fontWeight: '500',
  },
});
