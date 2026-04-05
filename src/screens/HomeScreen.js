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
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoTranslateY = useRef(new Animated.Value(-20)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(20)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaTranslateY = useRef(new Animated.Value(30)).current;
  const glowScale = useRef(new Animated.Value(0.8)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const counterOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered entrance animation
    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(glowScale, {
          toValue: 1,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.spring(logoTranslateY, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(700),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(taglineTranslateY, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(900),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.delay(1100),
      Animated.parallel([
        Animated.timing(ctaOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(ctaTranslateY, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(1400),
      Animated.timing(counterOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleCTA = () => {
    navigation.navigate('Procedure');
  };

  const handleDashboard = () => {
    navigation.navigate('Dashboard');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />

      {/* Background gradient */}
      <LinearGradient
        colors={['#0A0A0A', '#0F0F14', '#0A0A0A']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Radial glow effect */}
      <Animated.View
        style={[
          styles.glowContainer,
          {
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      >
        <View style={styles.glowOuter} />
        <View style={styles.glowInner} />
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        {/* Top bar - Dashboard link */}
        <Animated.View style={[styles.topBar, { opacity: counterOpacity }]}>
          <TouchableOpacity onPress={handleDashboard} style={styles.dashboardButton}>
            <Text style={styles.dashboardText}>My Results</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Main content */}
        <View style={styles.content}>
          {/* Logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: logoOpacity,
                transform: [{ translateY: logoTranslateY }],
              },
            ]}
          >
            <View style={styles.logoMark}>
              <LinearGradient
                colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
                style={styles.logoGradient}
              >
                <Text style={styles.logoIcon}>V</Text>
              </LinearGradient>
            </View>
            <Text style={styles.logoText}>VISAGE</Text>
          </Animated.View>

          {/* Tagline */}
          <Animated.View
            style={[
              styles.taglineContainer,
              {
                opacity: taglineOpacity,
                transform: [{ translateY: taglineTranslateY }],
              },
            ]}
          >
            <Text style={styles.tagline}>See Your Best Self</Text>
            <Text style={styles.taglineSub}>Before You Commit</Text>
          </Animated.View>

          {/* Subtitle */}
          <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
            AI-powered cosmetic surgery visualization.{'\n'}
            Explore your transformation in seconds.
          </Animated.Text>

          {/* Feature pills */}
          <Animated.View style={[styles.pillsRow, { opacity: subtitleOpacity }]}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>6 Procedures</Text>
            </View>
            <View style={styles.pillDivider} />
            <View style={styles.pill}>
              <Text style={styles.pillText}>AI Powered</Text>
            </View>
            <View style={styles.pillDivider} />
            <View style={styles.pill}>
              <Text style={styles.pillText}>Instant Results</Text>
            </View>
          </Animated.View>
        </View>

        {/* Bottom section */}
        <Animated.View
          style={[
            styles.bottomSection,
            {
              opacity: ctaOpacity,
              transform: [{ translateY: ctaTranslateY }],
            },
          ]}
        >
          {/* Render counter */}
          <Animated.View style={{ opacity: counterOpacity, marginBottom: spacing.lg }}>
            <RenderCounter />
          </Animated.View>

          {/* CTA Button */}
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={handleCTA}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>See Your Results</Text>
              <Text style={styles.ctaArrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.freeNote}>First 2 visualizations free · No account required</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
  glowContainer: {
    position: 'absolute',
    top: height * 0.15,
    left: width / 2 - 150,
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(183, 110, 121, 0.06)',
  },
  glowInner: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(183, 110, 121, 0.1)',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  dashboardButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  dashboardText: {
    ...typography.bodySmall,
    color: colors.muted,
    letterSpacing: 0.3,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 20,
    marginBottom: spacing.md,
    ...shadows.glow,
  },
  logoGradient: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -1,
  },
  logoText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 8,
    color: colors.creamMuted,
  },
  taglineContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  tagline: {
    fontSize: 44,
    fontWeight: '700',
    color: colors.cream,
    letterSpacing: -1.5,
    textAlign: 'center',
    lineHeight: 50,
  },
  taglineSub: {
    fontSize: 44,
    fontWeight: '700',
    color: colors.roseGold,
    letterSpacing: -1.5,
    textAlign: 'center',
    lineHeight: 50,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    color: colors.muted,
    marginBottom: spacing.xl,
    lineHeight: 26,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.creamMuted,
    letterSpacing: 0.3,
  },
  pillDivider: {
    width: 1,
    height: 12,
    backgroundColor: colors.border,
  },
  bottomSection: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  ctaButton: {
    width: '100%',
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.glow,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg + 2,
    paddingHorizontal: spacing.xxl,
    gap: spacing.sm,
  },
  ctaText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  ctaArrow: {
    fontSize: 18,
    color: colors.white,
    fontWeight: '300',
  },
  freeNote: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
