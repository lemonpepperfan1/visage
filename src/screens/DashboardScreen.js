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
import { colors, typography, spacing, radius, shadows, glassmorphism } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { getUserResults } from '../services/supabase';
import { getRenderCount, getRemainingFreeRenders } from '../utils/renderCount';
import { getActiveEntitlement, ENTITLEMENTS } from '../services/revenuecat';
import { getProcedureById } from '../config/procedures';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - spacing.lg * 2 - spacing.md) / 2;

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();

  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [renderCount, setRenderCount] = useState(0);
  const [remainingFree, setRemainingFree] = useState(0);
  const [activeEntitlement, setActiveEntitlement] = useState(null);

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const statsOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(statsOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [user])
  );

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const [count, remaining, entitlement] = await Promise.all([
        getRenderCount(),
        getRemainingFreeRenders(),
        getActiveEntitlement(),
      ]);

      setRenderCount(count);
      setRemainingFree(remaining);
      setActiveEntitlement(entitlement);

      if (user) {
        const userResults = await getUserResults(user.id);
        setResults(userResults);
      }
    } catch (error) {
      console.warn('Dashboard load error:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleManageSubscription = () => {
    navigation.navigate('Paywall', {});
  };

  const handleNewRender = () => {
    navigation.navigate('Procedure');
  };

  const renderResultCard = ({ item, index }) => {
    const procedure = getProcedureById(item.procedure_id);
    return (
      <Animated.View
        style={[
          styles.resultCard,
          {
            opacity: contentOpacity,
          },
        ]}
      >
        <View style={styles.resultImageContainer}>
          <Image
            source={{ uri: item.result_image_url }}
            style={styles.resultImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(10,10,10,0.8)']}
            style={styles.resultOverlay}
          />
          <View style={styles.resultProcedureBadge}>
            <Text style={styles.resultProcedureText}>
              {procedure?.name || item.procedure_id}
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>✨</Text>
      <Text style={styles.emptyTitle}>No results yet</Text>
      <Text style={styles.emptySubtitle}>
        {user
          ? 'Your saved visualizations will appear here'
          : 'Sign in to save and view your results'}
      </Text>
      {!user && (
        <TouchableOpacity
          style={styles.emptySignInButton}
          onPress={() => navigation.navigate('Auth', {})}
        >
          <Text style={styles.emptySignInText}>Sign In</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderHeader = () => (
    <>
      {/* Stats row */}
      <Animated.View style={[styles.statsRow, { opacity: statsOpacity }]}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{renderCount}</Text>
          <Text style={styles.statLabel}>Total Renders</Text>
        </View>

        <View style={[styles.statCard, styles.statCardMiddle]}>
          {activeEntitlement ? (
            <>
              <LinearGradient
                colors={[colors.roseGoldDark, colors.roseGold]}
                style={styles.entitlementBadge}
              >
                <Text style={styles.entitlementText}>
                  {activeEntitlement === ENTITLEMENTS.PRO ? 'PRO' : 'BASIC'}
                </Text>
              </LinearGradient>
              <Text style={styles.statLabel}>Plan</Text>
            </>
          ) : (
            <>
              <Text style={styles.statValue}>{remainingFree}</Text>
              <Text style={styles.statLabel}>Free Left</Text>
            </>
          )}
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{results.length}</Text>
          <Text style={styles.statLabel}>Saved</Text>
        </View>
      </Animated.View>

      {/* Subscription card */}
      {activeEntitlement ? (
        <Animated.View style={[styles.subCard, { opacity: contentOpacity }]}>
          <LinearGradient
            colors={['rgba(183,110,121,0.15)', 'rgba(183,110,121,0.05)']}
            style={styles.subCardGradient}
          >
            <View style={styles.subCardRow}>
              <View>
                <Text style={styles.subCardTitle}>
                  {activeEntitlement === ENTITLEMENTS.PRO ? 'Pro Plan' : 'Basic Plan'} Active
                </Text>
                <Text style={styles.subCardSubtitle}>
                  {activeEntitlement === ENTITLEMENTS.PRO
                    ? 'Unlimited renders · Priority processing'
                    : '10 renders/month · All procedures'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.manageButton}
                onPress={handleManageSubscription}
              >
                <Text style={styles.manageButtonText}>Manage</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>
      ) : (
        <Animated.View style={[styles.upgradeCard, { opacity: contentOpacity }]}>
          <View style={styles.upgradeCardContent}>
            <View>
              <Text style={styles.upgradeTitle}>Unlock More</Text>
              <Text style={styles.upgradeSubtitle}>Get unlimited renders from $7.99/mo</Text>
            </View>
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={handleManageSubscription}
            >
              <LinearGradient
                colors={[colors.roseGoldLight, colors.roseGold]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.upgradeButtonGradient}
              >
                <Text style={styles.upgradeButtonText}>Upgrade</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* Gallery title */}
      <Animated.View style={[styles.galleryHeader, { opacity: contentOpacity }]}>
        <Text style={styles.galleryTitle}>My Results</Text>
        {results.length > 0 && (
          <Text style={styles.galleryCount}>{results.length} saved</Text>
        )}
      </Animated.View>
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0A0A0A', '#0F0F14']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Dashboard</Text>
            {user && (
              <Text style={styles.headerEmail} numberOfLines={1}>
                {user.email}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.newButton}
            onPress={handleNewRender}
          >
            <LinearGradient
              colors={[colors.roseGoldDark, colors.roseGold]}
              style={styles.newButtonGradient}
            >
              <Text style={styles.newButtonText}>+ New</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.roseGold} size="large" />
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id || String(Math.random())}
            renderItem={renderResultCard}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            ListHeaderComponent={renderHeader}
            ListEmptyComponent={renderEmptyState}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => loadData(true)}
                tintColor={colors.roseGold}
              />
            }
          />
        )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 22,
    color: colors.cream,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.h3,
  },
  headerEmail: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
    maxWidth: 180,
  },
  newButton: {
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  newButtonGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  newButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardMiddle: {
    borderColor: 'rgba(183, 110, 121, 0.3)',
    backgroundColor: 'rgba(183, 110, 121, 0.05)',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.cream,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  statLabel: {
    ...typography.caption,
    color: colors.muted,
  },
  entitlementBadge: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: 4,
  },
  entitlementText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 1.5,
  },
  subCard: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.3)',
    marginBottom: spacing.lg,
  },
  subCardGradient: {
    padding: spacing.lg,
  },
  subCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subCardTitle: {
    ...typography.h4,
    marginBottom: 2,
  },
  subCardSubtitle: {
    ...typography.caption,
    color: colors.muted,
  },
  manageButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.4)',
  },
  manageButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.roseGold,
  },
  upgradeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  upgradeCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  upgradeTitle: {
    ...typography.h4,
    marginBottom: 2,
  },
  upgradeSubtitle: {
    ...typography.caption,
    color: colors.muted,
  },
  upgradeButton: {
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  upgradeButtonGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  upgradeButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  galleryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  galleryTitle: {
    ...typography.h3,
  },
  galleryCount: {
    ...typography.caption,
    color: colors.muted,
  },
  columnWrapper: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  resultCard: {
    width: CARD_WIDTH,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.soft,
  },
  resultImageContainer: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    position: 'relative',
  },
  resultImage: {
    width: '100%',
    height: '100%',
  },
  resultOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
  },
  resultProcedureBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  resultProcedureText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.cream,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 2,
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  emptySignInButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.roseGold,
  },
  emptySignInText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.roseGold,
  },
});
