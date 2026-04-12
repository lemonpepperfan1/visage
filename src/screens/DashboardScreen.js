import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radius, shadows } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { getUserResults } from '../services/supabase';
import { getRenderCount, getRemainingFreeRenders } from '../utils/renderCount';
import { getActiveEntitlement, ENTITLEMENTS } from '../services/revenuecat';
import { getProcedureById } from '../config/procedures';

const { width } = Dimensions.get('window');
const CARD_W = (width - spacing.lg * 2 - spacing.md) / 2;

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [renderCount, setRenderCount] = useState(0);
  const [remainingFree, setRemainingFree] = useState(0);
  const [entitlement, setEntitlement] = useState(null);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anims = [headerAnim, statsAnim, contentAnim];
    anims.forEach((a, i) => {
      Animated.sequence([
        Animated.delay(i * 120),
        Animated.spring(a, { toValue: 1, tension: 55, friction: 10, useNativeDriver: true }),
      ]).start();
    });
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [user]));

  const loadData = async (refresh = false) => {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const [count, remaining, ent] = await Promise.all([
        getRenderCount(),
        getRemainingFreeRenders(),
        getActiveEntitlement(),
      ]);
      setRenderCount(count);
      setRemainingFree(remaining);
      setEntitlement(ent);
      if (user) setResults(await getUserResults(user.id));
    } catch {}
    finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const rise = (anim, y = 18) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  const renderCard = ({ item }) => {
    const procedure = getProcedureById(item.procedure_id);
    return (
      <View style={styles.card}>
        <Image source={{ uri: item.result_image_url }} style={styles.cardImage} resizeMode="cover" />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.cardOverlay} />
        <View style={styles.cardLabel}>
          <Text style={styles.cardLabelText}>{procedure?.name || item.procedure_id}</Text>
        </View>
      </View>
    );
  };

  const Header = () => (
    <>
      {/* Stats row */}
      <Animated.View style={[styles.statsRow, rise(statsAnim)]}>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{renderCount}</Text>
          <Text style={styles.statLbl}>Total Renders</Text>
        </View>
        <View style={[styles.statCard, styles.statCardMid]}>
          {entitlement ? (
            <>
              <LinearGradient colors={colors.gradientPurplePink} style={styles.planBadge}>
                <Text style={styles.planBadgeText}>{entitlement === ENTITLEMENTS.PRO ? 'PRO' : 'BASIC'}</Text>
              </LinearGradient>
              <Text style={styles.statLbl}>Plan</Text>
            </>
          ) : (
            <>
              <Text style={styles.statVal}>{remainingFree}</Text>
              <Text style={styles.statLbl}>Free Left</Text>
            </>
          )}
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{results.length}</Text>
          <Text style={styles.statLbl}>Saved</Text>
        </View>
      </Animated.View>

      {/* Sub card or upgrade nudge */}
      <Animated.View style={rise(contentAnim)}>
        {entitlement ? (
          <View style={styles.subCard}>
            <LinearGradient
              colors={['rgba(139,92,246,0.15)', 'rgba(139,92,246,0.05)']}
              style={styles.subCardGrad}
            >
              <View style={styles.subCardRow}>
                <View>
                  <Text style={styles.subCardTitle}>{entitlement === ENTITLEMENTS.PRO ? 'Pro Plan' : 'Basic Plan'}</Text>
                  <Text style={styles.subCardSub}>Active subscription</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Paywall', {})} style={styles.manageBtn}>
                  <Text style={styles.manageBtnText}>Manage</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        ) : (
          <TouchableOpacity onPress={() => navigation.navigate('Paywall', {})} style={styles.upgradeCard} activeOpacity={0.85}>
            <View style={styles.upgradeLeft}>
              <Text style={styles.upgradeTitle}>Unlock more</Text>
              <Text style={styles.upgradeSub}>Unlimited renders from $7.99/mo</Text>
            </View>
            <LinearGradient colors={colors.gradientPurplePink} style={styles.upgradePill}>
              <Text style={styles.upgradePillText}>Upgrade →</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Gallery header */}
      <Animated.View style={[styles.galleryHeader, rise(contentAnim)]}>
        <Text style={styles.galleryTitle}>My Results</Text>
        {results.length > 0 && <Text style={styles.galleryCount}>{results.length}</Text>}
      </Animated.View>
    </>
  );

  const Empty = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>✨</Text>
      <Text style={styles.emptyTitle}>Nothing saved yet</Text>
      <Text style={styles.emptySub}>{user ? 'Your saved visualizations appear here' : 'Sign in to save and view results'}</Text>
      {!user && (
        <TouchableOpacity onPress={() => navigation.navigate('Auth', {})} style={styles.emptySignIn}>
          <Text style={styles.emptySignInText}>Sign In</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.header, rise(headerAnim, 10)]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Dashboard</Text>
            {user && <Text style={styles.headerEmail} numberOfLines={1}>{user.email}</Text>}
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Procedure')} style={styles.newBtn}>
            <LinearGradient colors={colors.gradientPurplePink} style={styles.newBtnGrad}>
              <Text style={styles.newBtnText}>+ New</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator color={colors.purple} size="large" />
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item, i) => item.id || String(i)}
            renderItem={renderCard}
            numColumns={2}
            columnWrapperStyle={styles.colWrap}
            ListHeaderComponent={Header}
            ListEmptyComponent={Empty}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={isRefreshing} onRefresh={() => loadData(true)} tintColor={colors.purple} />
            }
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 22, color: colors.white },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.white, letterSpacing: -0.3 },
  headerEmail: { fontSize: 11, color: colors.textFaint, marginTop: 2, maxWidth: 180 },
  newBtn: { borderRadius: radius.full, overflow: 'hidden' },
  newBtnGrad: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  newBtnText: { fontSize: 13, fontWeight: '800', color: colors.white },

  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },

  // Stats
  statsRow: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.md },
  statCard: {
    flex: 1, alignItems: 'center',
    backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder,
    borderRadius: radius.xl, padding: spacing.md,
  },
  statCardMid: {
    borderColor: 'rgba(139,92,246,0.3)',
    backgroundColor: 'rgba(139,92,246,0.06)',
  },
  statVal: { fontSize: 28, fontWeight: '800', color: colors.white, letterSpacing: -0.5 },
  statLbl: { fontSize: 11, color: colors.textFaint, marginTop: 2 },
  planBadge: {
    paddingHorizontal: spacing.md, paddingVertical: 4,
    borderRadius: radius.full, marginBottom: 4,
  },
  planBadgeText: { fontSize: 11, fontWeight: '800', color: colors.white, letterSpacing: 1.5 },

  // Sub card
  subCard: {
    borderRadius: radius.xl, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)',
    marginBottom: spacing.lg,
  },
  subCardGrad: { padding: spacing.lg },
  subCardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subCardTitle: { fontSize: 16, fontWeight: '700', color: colors.white },
  subCardSub: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  manageBtn: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.4)',
  },
  manageBtnText: { fontSize: 13, fontWeight: '600', color: colors.purpleLight },

  // Upgrade card
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  upgradeLeft: {},
  upgradeTitle: { fontSize: 16, fontWeight: '700', color: colors.white },
  upgradeSub: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  upgradePill: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full },
  upgradePillText: { fontSize: 13, fontWeight: '700', color: colors.white },

  // Gallery
  galleryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  galleryTitle: { fontSize: 20, fontWeight: '800', color: colors.white, letterSpacing: -0.5 },
  galleryCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textFaint,
    backgroundColor: colors.glass,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1, borderColor: colors.glassBorder,
  },
  colWrap: { gap: spacing.md, marginBottom: spacing.md },

  // Cards
  card: {
    width: CARD_W, height: CARD_W * 1.35,
    borderRadius: radius.xl, overflow: 'hidden',
    ...shadows.soft,
  },
  cardImage: { width: '100%', height: '100%' },
  cardOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 70 },
  cardLabel: {
    position: 'absolute', bottom: spacing.sm, left: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing.sm, paddingVertical: 3,
    borderRadius: radius.sm,
  },
  cardLabelText: { fontSize: 10, fontWeight: '700', color: colors.white },

  // Empty
  empty: { alignItems: 'center', paddingVertical: spacing.xxxl, paddingHorizontal: spacing.xl },
  emptyIcon: { fontSize: 48, marginBottom: spacing.lg },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: colors.white, marginBottom: spacing.sm, letterSpacing: -0.5 },
  emptySub: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.xl },
  emptySignIn: {
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1, borderColor: 'rgba(139,92,246,0.4)',
  },
  emptySignInText: { fontSize: 15, fontWeight: '700', color: colors.purpleLight },
});
