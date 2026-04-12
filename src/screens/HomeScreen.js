import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius, shadows } from '../constants/theme';
import RenderCounter from '../components/RenderCounter';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const logoAnim = useRef(new Animated.Value(0)).current;
  const headlineAnim = useRef(new Animated.Value(0)).current;
  const subAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;
  const orb1Anim = useRef(new Animated.Value(0)).current;
  const orb2Anim = useRef(new Animated.Value(0)).current;
  const pillsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Orbs bloom in first
    Animated.timing(orb1Anim, { toValue: 1, duration: 1200, useNativeDriver: true }).start();
    Animated.sequence([
      Animated.delay(200),
      Animated.timing(orb2Anim, { toValue: 1, duration: 1000, useNativeDriver: true }),
    ]).start();

    const items = [logoAnim, headlineAnim, subAnim, pillsAnim, ctaAnim];
    items.forEach((anim, i) => {
      Animated.sequence([
        Animated.delay(300 + i * 150),
        Animated.spring(anim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
      ]).start();
    });
  }, []);

  const fade = (anim) => ({ opacity: anim });
  const rise = (anim, dist = 24) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [dist, 0] }) }],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Background orbs */}
      <Animated.View style={[styles.orb1, { opacity: orb1Anim }]} />
      <Animated.View style={[styles.orb2, { opacity: orb2Anim }]} />

      <SafeAreaView style={styles.safeArea}>
        {/* Top nav */}
        <Animated.View style={[styles.topBar, rise(logoAnim, 10)]}>
          <Text style={styles.wordmark}>VISAGE</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={styles.navBtn}>
            <Text style={styles.navBtnText}>My Results</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Hero content */}
        <View style={styles.hero}>
          {/* Badge */}
          <Animated.View style={[styles.badgeWrap, rise(headlineAnim, 20)]}>
            <View style={styles.badge}>
              <View style={styles.badgeDot} />
              <Text style={styles.badgeText}>AI-Powered Visualization</Text>
            </View>
          </Animated.View>

          {/* Headline */}
          <Animated.View style={rise(headlineAnim, 30)}>
            <Text style={styles.headline}>See your{'\n'}
              <Text style={styles.headlineGrad}>
                glow up
              </Text>
              {'\n'}before it happens.
            </Text>
          </Animated.View>

          {/* Gradient headline overlay trick — use two Text layers */}
          <Animated.Text style={[styles.sub, rise(subAnim, 20)]}>
            Upload a photo. Pick a procedure.{'\n'}Watch the AI do its thing.
          </Animated.Text>

          {/* Feature pills */}
          <Animated.View style={[styles.pills, rise(pillsAnim, 16)]}>
            {['6 Procedures', 'Instant AI', 'No account needed'].map((label, i) => (
              <View key={i} style={styles.pill}>
                <Text style={styles.pillText}>{label}</Text>
              </View>
            ))}
          </Animated.View>
        </View>

        {/* Bottom CTA */}
        <Animated.View style={[styles.bottom, rise(ctaAnim, 30)]}>
          <RenderCounter />

          <TouchableOpacity
            style={styles.ctaOuter}
            onPress={() => navigation.navigate('Procedure')}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={colors.gradientPurplePink}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>See Your Results</Text>
              <Text style={styles.ctaArrow}>↗</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.freeNote}>First 2 free · No sign-up required</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safeArea: {
    flex: 1,
  },

  // Orbs
  orb1: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(139,92,246,0.18)',
    top: -80,
    left: -80,
  },
  orb2: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(236,72,153,0.12)',
    top: height * 0.25,
    right: -60,
  },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  wordmark: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 5,
    color: colors.white,
  },
  navBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },

  // Hero
  hero: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  badgeWrap: {},
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: 'rgba(139,92,246,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.3)',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.lime,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.purpleLight,
    letterSpacing: 0.3,
  },
  headline: {
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -1.8,
    color: colors.white,
    lineHeight: 52,
  },
  headlineGrad: {
    // React Native doesn't support gradient text natively
    // Using purple as the standout color
    color: colors.purpleLight,
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -1.8,
  },
  sub: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 26,
  },
  pills: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
  },

  // Bottom
  bottom: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
  },
  ctaOuter: {
    width: '100%',
    borderRadius: radius.full,
    overflow: 'hidden',
    ...shadows.purpleGlow,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  ctaText: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.2,
  },
  ctaArrow: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
  },
  freeNote: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
