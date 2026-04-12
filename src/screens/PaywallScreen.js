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
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius, shadows } from '../constants/theme';
import { SUBSCRIPTION_TIERS, getOfferings, purchasePackage, restorePurchases } from '../services/revenuecat';
import { useAuth } from '../hooks/useAuth';

const { width } = Dimensions.get('window');

export default function PaywallScreen({ navigation, route }) {
  const { onSubscribed } = route.params || {};
  const { user } = useAuth();

  const [selected, setSelected] = useState('pro');
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [offerings, setOfferings] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const heroAnim = useRef(new Animated.Value(0)).current;
  const cardsAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;
  const orbAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getOfferings().then(setOfferings);

    Animated.timing(orbAnim, { toValue: 1, duration: 1000, useNativeDriver: true }).start();

    const anims = [heroAnim, cardsAnim, ctaAnim];
    anims.forEach((a, i) => {
      Animated.sequence([
        Animated.delay(200 + i * 150),
        Animated.spring(a, { toValue: 1, tension: 55, friction: 10, useNativeDriver: true }),
      ]).start();
    });
  }, []);

  const doPurchase = async () => {
    setIsPurchasing(true);
    try {
      let pkg = offerings?.availablePackages?.find(p =>
        selected === 'pro' ? p.product.identifier.includes('pro') : p.product.identifier.includes('basic')
      );

      if (!pkg) {
        Alert.alert('Setup Required', 'Configure RevenueCat + Apple IAP to enable purchases.');
        setIsPurchasing(false);
        return;
      }

      const info = await purchasePackage(pkg);
      if (info) { onSubscribed?.(); navigation.goBack(); }
    } catch (e) {
      Alert.alert('Purchase Failed', e.message || 'Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handlePurchase = async () => {
    if (!user) {
      navigation.navigate('Auth', { onAuthenticated: doPurchase });
      return;
    }
    await doPurchase();
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      await restorePurchases();
      Alert.alert('Restored!', 'Your purchases have been restored.', [{
        text: 'Continue', onPress: () => { onSubscribed?.(); navigation.goBack(); }
      }]);
    } catch {
      Alert.alert('No purchases found', 'Nothing to restore.');
    } finally {
      setIsRestoring(false);
    }
  };

  const rise = (anim, y = 22) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  const selectedData = SUBSCRIPTION_TIERS.find(t => t.id === selected);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Orbs */}
      <Animated.View style={[styles.orb1, { opacity: orbAnim }]} />
      <Animated.View style={[styles.orb2, { opacity: Animated.multiply(orbAnim, 0.7) }]} />

      <SafeAreaView style={styles.safeArea}>
        {/* Close */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Hero */}
          <Animated.View style={[styles.hero, rise(heroAnim, 28)]}>
            <View style={styles.lockBadge}>
              <Text style={styles.lockBadgeText}>🔒  FREE RENDERS USED</Text>
            </View>
            <Text style={styles.heroTitle}>Unlock{'\n'}
              <Text style={styles.heroGrad}>everything.</Text>
            </Text>
            <Text style={styles.heroSub}>
              Unlimited AI visualizations.{'\n'}All 6 procedures. No limits.
            </Text>
          </Animated.View>

          {/* Tier cards */}
          <Animated.View style={[styles.tiers, rise(cardsAnim, 24)]}>
            {SUBSCRIPTION_TIERS.map(tier => {
              const isSelected = selected === tier.id;
              return (
                <TouchableOpacity
                  key={tier.id}
                  style={[styles.tierCard, isSelected && styles.tierCardSelected]}
                  onPress={() => setSelected(tier.id)}
                  activeOpacity={0.85}
                >
                  {tier.highlighted && (
                    <View style={styles.bestBadge}>
                      <LinearGradient
                        colors={[colors.lime, '#8FD400']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={styles.bestBadgeGrad}
                      >
                        <Text style={styles.bestBadgeText}>BEST VALUE</Text>
                      </LinearGradient>
                    </View>
                  )}

                  <View style={styles.tierTop}>
                    <View>
                      <Text style={styles.tierName}>{tier.name}</Text>
                      <Text style={[styles.tierRendersLabel, isSelected && { color: colors.purpleLight }]}>
                        {tier.renders}
                      </Text>
                    </View>
                    <View style={styles.tierPricing}>
                      <Text style={styles.tierPrice}>{tier.price}</Text>
                      <Text style={styles.tierPeriod}>{tier.period}</Text>
                    </View>
                  </View>

                  <View style={styles.tierDivider} />

                  <View style={styles.featureList}>
                    {tier.features.map((f, i) => (
                      <View key={i} style={styles.featureRow}>
                        <LinearGradient
                          colors={isSelected ? colors.gradientPurplePink : ['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.15)']}
                          style={styles.checkCircle}
                        >
                          <Text style={styles.checkIcon}>✓</Text>
                        </LinearGradient>
                        <Text style={styles.featureText}>{f}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Radio */}
                  <View style={[styles.radio, isSelected && styles.radioSelected]}>
                    {isSelected && (
                      <LinearGradient colors={colors.gradientPurplePink} style={styles.radioDot} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </Animated.View>
        </ScrollView>

        {/* CTA */}
        <Animated.View style={[styles.cta, rise(ctaAnim, 28)]}>
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={handlePurchase}
            disabled={isPurchasing}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={colors.gradientPurplePink}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.ctaBtnGrad}
            >
              {isPurchasing
                ? <ActivityIndicator color={colors.white} size="small" />
                : <Text style={styles.ctaBtnText}>Subscribe to {selectedData?.name} · {selectedData?.price}/mo</Text>
              }
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.ctaFooter}>
            <TouchableOpacity onPress={handleRestore} disabled={isRestoring}>
              <Text style={styles.restoreText}>{isRestoring ? 'Restoring...' : 'Restore Purchases'}</Text>
            </TouchableOpacity>
            <Text style={styles.legalText}>Cancel anytime. Billed monthly.</Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  orb1: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(139,92,246,0.15)',
    top: -80,
    left: -60,
  },
  orb2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(236,72,153,0.1)',
    top: 120,
    right: -40,
  },
  safeArea: { flex: 1 },
  topBar: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, alignItems: 'flex-end' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  closeIcon: { fontSize: 14, color: colors.textMuted },

  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },

  // Hero
  hero: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.md },
  lockBadge: {
    paddingHorizontal: spacing.md, paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(186,255,57,0.1)',
    borderWidth: 1, borderColor: 'rgba(186,255,57,0.25)',
  },
  lockBadgeText: { fontSize: 11, fontWeight: '700', color: colors.lime, letterSpacing: 1 },
  heroTitle: {
    fontSize: 44,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -1.5,
    textAlign: 'center',
    lineHeight: 50,
  },
  heroGrad: { color: colors.purpleLight },
  heroSub: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 24,
  },

  // Tiers
  tiers: { gap: spacing.md, marginBottom: spacing.md },
  tierCard: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  tierCardSelected: {
    borderColor: 'rgba(139,92,246,0.5)',
    backgroundColor: 'rgba(139,92,246,0.06)',
  },
  bestBadge: {
    position: 'absolute', top: 0, right: spacing.lg,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
  },
  bestBadgeGrad: { paddingHorizontal: spacing.md, paddingVertical: 5 },
  bestBadgeText: { fontSize: 9, fontWeight: '800', color: '#000', letterSpacing: 1.5 },
  tierTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  tierName: { fontSize: 20, fontWeight: '800', color: colors.white, letterSpacing: -0.5 },
  tierRendersLabel: { fontSize: 12, fontWeight: '600', color: colors.textMuted, marginTop: 2 },
  tierPricing: { alignItems: 'flex-end' },
  tierPrice: { fontSize: 30, fontWeight: '800', color: colors.white, letterSpacing: -1 },
  tierPeriod: { fontSize: 12, color: colors.textFaint },
  tierDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginBottom: spacing.md },
  featureList: { gap: spacing.sm, marginBottom: spacing.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkCircle: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  checkIcon: { fontSize: 11, fontWeight: '800', color: colors.white },
  featureText: { fontSize: 14, color: 'rgba(255,255,255,0.6)', flex: 1 },
  radio: {
    position: 'absolute', bottom: spacing.lg, right: spacing.lg,
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.purple },
  radioDot: { width: 12, height: 12, borderRadius: 6 },

  // CTA
  cta: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  ctaBtn: { borderRadius: radius.full, overflow: 'hidden', ...shadows.purpleGlow },
  ctaBtnGrad: { paddingVertical: spacing.lg, alignItems: 'center' },
  ctaBtnText: { fontSize: 15, fontWeight: '800', color: colors.white, letterSpacing: -0.2 },
  ctaFooter: { alignItems: 'center', gap: spacing.sm },
  restoreText: { fontSize: 13, color: colors.textMuted, textDecorationLine: 'underline' },
  legalText: { fontSize: 11, color: colors.textFaint, textAlign: 'center' },
});
