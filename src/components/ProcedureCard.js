import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { colors, spacing, radius, shadows } from '../constants/theme';
import { CATEGORIES } from '../config/procedures';

const POPULARITY_COLORS = {
  'Most Popular': { bg: 'rgba(183, 110, 121, 0.15)', border: 'rgba(183, 110, 121, 0.35)', text: colors.roseGold },
  'Trending': { bg: 'rgba(91, 74, 138, 0.15)', border: 'rgba(91, 74, 138, 0.35)', text: '#9B8AC0' },
  'Fan Favorite': { bg: 'rgba(78, 205, 196, 0.1)', border: 'rgba(78, 205, 196, 0.25)', text: '#4ECDC4' },
};

export default function ProcedureCard({ procedure, index, isSelected, onPress, isBody }) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const selectScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(index * 80),
      Animated.parallel([
        Animated.timing(fadeIn, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.spring(selectScale, {
      toValue: isSelected ? 0.97 : 1,
      tension: 100,
      friction: 5,
      useNativeDriver: true,
    }).start();
  }, [isSelected]);

  const popularityStyle = POPULARITY_COLORS[procedure.popularityTag] || POPULARITY_COLORS['Most Popular'];
  const isFace = procedure.category === CATEGORIES.FACE;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeIn,
          transform: [
            { translateY },
            { scale: selectScale },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={[
          styles.card,
          isSelected && styles.cardSelected,
        ]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        {/* Glassmorphism background */}
        <View style={styles.cardInner}>
          {/* Left: Icon + content */}
          <View style={styles.left}>
            <View style={[styles.iconContainer, isFace ? styles.iconFace : styles.iconBody]}>
              <Text style={styles.icon}>{procedure.icon}</Text>
            </View>

            <View style={styles.textContent}>
              <View style={styles.nameRow}>
                <Text style={styles.procedureName}>{procedure.name}</Text>
                <View
                  style={[
                    styles.categoryBadge,
                    isFace ? styles.faceBadge : styles.bodyBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isFace ? styles.faceCategoryText : styles.bodyCategoryText,
                    ]}
                  >
                    {procedure.category}
                  </Text>
                </View>
              </View>
              <Text style={styles.description} numberOfLines={2}>
                {procedure.description}
              </Text>
            </View>
          </View>

          {/* Right: Popularity + arrow */}
          <View style={styles.right}>
            <View
              style={[
                styles.popularityBadge,
                {
                  backgroundColor: popularityStyle.bg,
                  borderColor: popularityStyle.border,
                },
              ]}
            >
              <Text style={[styles.popularityText, { color: popularityStyle.text }]}>
                {procedure.popularityTag}
              </Text>
            </View>

            <View style={[styles.arrow, isSelected && styles.arrowSelected]}>
              <Text style={[styles.arrowText, isSelected && styles.arrowTextSelected]}>
                →
              </Text>
            </View>
          </View>
        </View>

        {/* Selected glow overlay */}
        {isSelected && (
          <View style={styles.selectedOverlay} />
        )}

        {/* Bottom gradient accent */}
        {isSelected && (
          <LinearGradient
            colors={[
              isFace ? 'rgba(183,110,121,0.08)' : 'rgba(91,74,138,0.08)',
              'transparent',
            ]}
            style={styles.selectedGradient}
            start={{ x: 0, y: 1 }}
            end={{ x: 0, y: 0 }}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    overflow: 'hidden',
    position: 'relative',
    ...shadows.soft,
  },
  cardSelected: {
    borderColor: 'rgba(183, 110, 121, 0.4)',
    backgroundColor: 'rgba(183, 110, 121, 0.04)',
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconFace: {
    backgroundColor: 'rgba(183, 110, 121, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.2)',
  },
  iconBody: {
    backgroundColor: 'rgba(91, 74, 138, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(91, 74, 138, 0.2)',
  },
  icon: {
    fontSize: 24,
  },
  textContent: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  procedureName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.cream,
    letterSpacing: -0.2,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  faceBadge: {
    backgroundColor: 'rgba(183, 110, 121, 0.15)',
  },
  bodyBadge: {
    backgroundColor: 'rgba(91, 74, 138, 0.15)',
  },
  categoryText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  faceCategoryText: {
    color: colors.roseGold,
  },
  bodyCategoryText: {
    color: '#9B8AC0',
  },
  description: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.sm,
    flexShrink: 0,
  },
  popularityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  popularityText: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowSelected: {
    backgroundColor: 'rgba(183, 110, 121, 0.2)',
    borderColor: 'rgba(183, 110, 121, 0.4)',
  },
  arrowText: {
    fontSize: 14,
    color: colors.muted,
  },
  arrowTextSelected: {
    color: colors.roseGold,
  },
  selectedOverlay: {
    position: 'absolute',
    inset: 0,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.3)',
    pointerEvents: 'none',
  },
  selectedGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
});
