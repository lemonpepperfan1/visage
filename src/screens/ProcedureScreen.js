import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../constants/theme';
import ProcedureCard from '../components/ProcedureCard';
import { getFaceProcedures, getBodyProcedures } from '../config/procedures';

export default function ProcedureScreen({ navigation }) {
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-15)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const [selectedId, setSelectedId] = useState(null);

  const faceProcedures = getFaceProcedures();
  const bodyProcedures = getBodyProcedures();

  useEffect(() => {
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
      Animated.delay(200),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSelectProcedure = (procedure) => {
    setSelectedId(procedure.id);
    setTimeout(() => {
      navigation.navigate('Upload', { procedure });
    }, 150);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0A0A0A', '#0F0F14']}
        style={StyleSheet.absoluteFillObject}
      />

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
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Procedures</Text>
            <Text style={styles.headerSubtitle}>Select your transformation</Text>
          </View>
          <View style={styles.backButton} />
        </Animated.View>

        {/* Procedure list */}
        <Animated.View style={[styles.scrollWrapper, { opacity: contentOpacity }]}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Face section */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionBadge}>
                <LinearGradient
                  colors={[colors.roseGoldDark, colors.roseGold]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.sectionBadgeGradient}
                >
                  <Text style={styles.sectionBadgeText}>FACE</Text>
                </LinearGradient>
              </View>
              <Text style={styles.sectionTitle}>Face Procedures</Text>
              <Text style={styles.sectionSubtitle}>
                Enhance your facial features with precision
              </Text>
            </View>

            <View style={styles.cardsGrid}>
              {faceProcedures.map((procedure, index) => (
                <ProcedureCard
                  key={procedure.id}
                  procedure={procedure}
                  index={index}
                  isSelected={selectedId === procedure.id}
                  onPress={() => handleSelectProcedure(procedure)}
                />
              ))}
            </View>

            {/* Divider */}
            <View style={styles.sectionDivider}>
              <View style={styles.dividerLine} />
              <View style={styles.dividerDot} />
              <View style={styles.dividerLine} />
            </View>

            {/* Body section */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionBadge}>
                <LinearGradient
                  colors={['#5B4A8A', '#7B6AAA']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.sectionBadgeGradient}
                >
                  <Text style={styles.sectionBadgeText}>BODY</Text>
                </LinearGradient>
              </View>
              <Text style={styles.sectionTitle}>Body Procedures</Text>
              <Text style={styles.sectionSubtitle}>
                Sculpt and enhance your silhouette
              </Text>
            </View>

            <View style={styles.cardsGrid}>
              {bodyProcedures.map((procedure, index) => (
                <ProcedureCard
                  key={procedure.id}
                  procedure={procedure}
                  index={index + faceProcedures.length}
                  isSelected={selectedId === procedure.id}
                  onPress={() => handleSelectProcedure(procedure)}
                  isBody
                />
              ))}
            </View>

            <View style={{ height: spacing.xxl }} />
          </ScrollView>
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
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.cream,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
  },
  scrollWrapper: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  sectionHeader: {
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  sectionBadge: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  sectionBadgeGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  sectionBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 2,
  },
  sectionTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  cardsGrid: {
    gap: spacing.md,
  },
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xxl,
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.roseGold,
  },
});
