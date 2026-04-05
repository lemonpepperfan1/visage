import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius, shadows, glassmorphism } from '../constants/theme';
import { SUBSCRIPTION_TIERS, getOfferings, purchasePackage, restorePurchases } from '../services/revenuecat';
import { useAuth } from '../hooks/useAuth';

export default function PaywallScreen({ navigation, route }) {
  const { onSubscribed } = route.params || {};
  const { user } = useAuth();

  const [selectedTier, setSelectedTier] = useState('pro');
  const [offerings, setOfferings] = useState(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-20)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaTranslateY = useRef(new Animated.Value(30)).current;
  const glowPulse = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    loadOfferings();

    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(headerTranslateY, {
        toValue: 0,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.delay(300),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.delay(500),
      Animated.parallel([
        Animated.timing(ctaOpacity, {
          toValue: 1,
          duration: 500,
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

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0.8,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const loadOfferings = async () => {
    const result = await getOfferings();
    setOfferings(result);
  };

  const handlePurchase = async () => {
    if (isPurchasing) return;

    // If not signed in, go to auth first
    if (!user) {
      navigation.navigate('Auth', {
        onAuthenticated: async () => {
          await doPurchase();
        },
      });
      return;
    }

    await doPurchase();
  };

  const doPurchase = async () => {
    setIsPurchasing(true);
    try {
      let pkg = null;

      if (offerings) {
        pkg = offerings.availablePackages?.find((p) =>
          selectedTier === 'pro'
            ? p.product.identifier.includes('pro')
            : p.product.identifier.includes('basic')
        );
      }

      if (!pkg) {
        // Simulate for development
        Alert.alert(
          'Setup Required',
          'Configure RevenueCat and Apple IAP to enable purchases.',
          [{ text: 'OK' }]
        );
        setIsPurchasing(false);
        return;
      }

      const customerInfo = await purchasePackage(pkg);
      if (customerInfo) {
        onSubscribed?.();
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Purchase Failed', error.message || 'Please try again.', [{ text: 'OK' }]);
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      await restorePurchases();
      Alert.alert('Restored', 'Your purchases have been restored.', [
        {
          text: 'Continue',
          onPress: () => {
            onSubscribed?.();
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Restore Failed', 'No purchases found to restore.', [{ text: 'OK' }]);
    } finally {
      setIsRestoring(false);
    }
  };

  const selectedTierData = SUBSCRIPTION_TIERS.find((t) => t.id === selectedTier);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0F0F18', '#0A0A0A', '#0F0F14']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Top glow */}
      <Animated.View style={[styles.topGlow, { opacity: glowPulse }]} />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerOpacity,
              transform: [{ translateY: headerTranslateY }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </Animated.View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Hero */}
          <Animated.View style={[styles.hero, { opacity: headerOpacity }]}>
            <View style={styles.limitBadge}>
              <Text style={styles.limitBadgeText}>FREE RENDERS USED</Text>
            </View>
            <Text style={styles.heroTitle}>Unlock Full{'\n'}Access</Text>
            <Text style={styles.heroSubtitle}>
              Continue your transformation journey with unlimited AI visualizations
            </Text>
          </Animated.View>

          {/* Tier cards */}
          <Animated.View style={[styles.tiers, { opacity: contentOpacity }]}>
            {SUBSCRIPTION_TIERS.map((tier) => (
              <TouchableOpacity
                key={tier.id}
                style={[
                  styles.tierCard,
                  selectedTier === tier.id && styles.tierCardSelected,
                  tier.highlighted && styles.tierCardPro,
                ]}
                onPress={() => setSelectedTier(tier.id)}
                activeOpacity={0.85}
              >
                {tier.highlighted && (
                  <View style={styles.bestValueBadge}>
                    <LinearGradient
                      colors={[colors.roseGold, colors.roseGoldDark]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.bestValueGradient}
                    >
                      <Text style={styles.bestValueText}>BEST VALUE</Text>
                    </LinearGradient>
                  </View>
                )}

                <View style={styles.tierHeader}>
                  <View>
                    <Text style={styles.tierName}>{tier.name}</Text>
                    <Text style={styles.tierRendersLabel}>{tier.renders}</Text>
                  </View>
                  <View style={styles.tierPriceContainer}>
                    <Text style={styles.tierPrice}>{tier.price}</Text>
                    <Text style={styles.tierPeriod}>{tier.period}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.featuresList}>
                  {tier.features.map((feature, idx) => (
                    <View key={idx} style={styles.featureRow}>
                      <View style={styles.checkContainer}>
                        <LinearGradient
                          colors={
                            selectedTier === tier.id
                              ? [colors.roseGoldLight, colors.roseGold]
                              : [colors.surface3, colors.surface3]
                          }
                          style={styles.checkGradient}
                        >
                          <Text style={styles.checkIcon}>✓</Text>
                        </LinearGradient>
                      </View>
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>

                {/* Selection indicator */}
                <View
                  style={[
                    styles.radioOuter,
                    selectedTier === tier.id && styles.radioOuterSelected,
                  ]}
                >
                  {selectedTier === tier.id && (
                    <LinearGradient
                      colors={[colors.roseGoldLight, colors.roseGold]}
                      style={styles.radioInner}
                    />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </ScrollView>

        {/* CTA */}
        <Animated.View
          style={[
            styles.ctaContainer,
            {
              opacity: ctaOpacity,
              transform: [{ translateY: ctaTranslateY }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={handlePurchase}
            disabled={isPurchasing}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaGradient}
            >
              {isPurchasing ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={styles.ctaText}>
                  Subscribe to {selectedTierData?.name} · {selectedTierData?.price}/mo
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footer}>
            <TouchableOpacity onPress={handleRestore} disabled={isRestoring}>
              <Text style={styles.restoreText}>
                {isRestoring ? 'Restoring...' : 'Restore Purchases'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.legalText}>
              Billed monthly. Cancel anytime. By subscribing you agree to our Terms of Service.
            </Text>
          </View>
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
  topGlow: {
    position: 'absolute',
    top: -50,
    left: '50%',
    marginLeft: -150,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(183, 110, 121, 0.12)',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  closeIcon: {
    fontSize: 14,
    color: colors.muted,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  limitBadge: {
    backgroundColor: 'rgba(183, 110, 121, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.3)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginBottom: spacing.lg,
  },
  limitBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.roseGold,
    letterSpacing: 2,
  },
  heroTitle: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.cream,
    textAlign: 'center',
    letterSpacing: -1.2,
    marginBottom: spacing.md,
    lineHeight: 46,
  },
  heroSubtitle: {
    ...typography.body,
    textAlign: 'center',
    color: colors.muted,
    paddingHorizontal: spacing.md,
  },
  tiers: {
    gap: spacing.md,
  },
  tierCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  tierCardSelected: {
    borderColor: colors.roseGold,
    backgroundColor: 'rgba(183, 110, 121, 0.05)',
  },
  tierCardPro: {
    borderColor: colors.border,
  },
  bestValueBadge: {
    position: 'absolute',
    top: 0,
    right: spacing.lg,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
  },
  bestValueGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  bestValueText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 1.5,
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  tierName: {
    ...typography.h4,
    marginBottom: 2,
  },
  tierRendersLabel: {
    ...typography.caption,
    color: colors.roseGold,
    fontWeight: '600',
  },
  tierPriceContainer: {
    alignItems: 'flex-end',
  },
  tierPrice: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.cream,
    letterSpacing: -0.5,
  },
  tierPeriod: {
    ...typography.caption,
    color: colors.muted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  featuresList: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  checkGradient: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
  },
  featureText: {
    ...typography.bodySmall,
    color: colors.creamMuted,
    flex: 1,
  },
  radioOuter: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.roseGold,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  ctaContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  ctaButton: {
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.glow,
  },
  ctaGradient: {
    paddingVertical: spacing.lg + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  restoreText: {
    ...typography.bodySmall,
    color: colors.muted,
    textDecorationLine: 'underline',
  },
  legalText: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 16,
  },
});
