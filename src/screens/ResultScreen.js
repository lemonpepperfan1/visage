import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  Share,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library';
import { colors, spacing, radius, shadows } from '../constants/theme';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { useAuth } from '../hooks/useAuth';
import { saveResult } from '../services/supabase';
import { getRemainingFreeRenders } from '../utils/renderCount';

const { width, height } = Dimensions.get('window');

export default function ResultScreen({ navigation, route }) {
  const { originalImageUri, resultImageUri, procedure } = route.params;
  const { user } = useAuth();

  const [isSaved, setIsSaved] = useState(false);
  const [remaining, setRemaining] = useState(null);

  const revealAnim = useRef(new Animated.Value(0)).current;
  const labelsAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const tagAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getRemainingFreeRenders().then(setRemaining);

    Animated.sequence([
      Animated.delay(100),
      Animated.spring(revealAnim, { toValue: 1, tension: 55, friction: 9, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(400),
      Animated.timing(glowAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(500),
      Animated.timing(labelsAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(700),
      Animated.spring(actionsAnim, { toValue: 1, tension: 55, friction: 9, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(900),
      Animated.timing(tagAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSave = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo access to save results.');
      return;
    }
    try {
      await MediaLibrary.saveToLibraryAsync(resultImageUri);
      if (user) saveResult(user.id, procedure.id, originalImageUri, resultImageUri).catch(() => {});
      setIsSaved(true);
    } catch {
      Alert.alert('Error', 'Could not save. Please try again.');
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `My ${procedure.name} visualization from Visage AI`, url: resultImageUri });
    } catch {}
  };

  const handleTryAnother = () => {
    if (remaining === 0 && !user) {
      navigation.navigate('Paywall', { onSubscribed: () => navigation.navigate('Procedure') });
    } else {
      navigation.navigate('Procedure');
    }
  };

  const rise = (anim, y = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.header, rise(labelsAnim, 10)]}>
          <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.closeBtn}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>

          <Animated.View style={[styles.resultTag, { opacity: tagAnim }]}>
            <LinearGradient
              colors={colors.gradientPurplePink}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.resultTagGrad}
            >
              <Text style={styles.resultTagText}>✦  RESULT  ✦</Text>
            </LinearGradient>
          </Animated.View>

          <TouchableOpacity onPress={handleShare} style={styles.shareBtn}>
            <Text style={styles.shareIcon}>↑</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Procedure name */}
        <Animated.View style={[styles.procedureRow, rise(labelsAnim, 14)]}>
          <Text style={styles.procedureEmoji}>{procedure.icon}</Text>
          <Text style={styles.procedureName}>{procedure.name}</Text>
        </Animated.View>

        {/* BEFORE / AFTER labels */}
        <Animated.View style={[styles.sliderLabels, { opacity: labelsAnim }]}>
          <View style={styles.labelBefore}>
            <Text style={styles.labelText}>BEFORE</Text>
          </View>
          <View style={styles.labelAfter}>
            <LinearGradient
              colors={colors.gradientPurplePink}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.labelAfterGrad}
            >
              <Text style={styles.labelTextAfter}>AFTER</Text>
            </LinearGradient>
          </View>
        </Animated.View>

        {/* Slider */}
        <Animated.View
          style={[
            styles.sliderWrap,
            {
              opacity: revealAnim,
              transform: [{ scale: revealAnim.interpolate({ inputRange: [0, 1], outputRange: [1.03, 1] }) }],
            },
          ]}
        >
          {/* Glow behind slider */}
          <Animated.View style={[styles.sliderGlow, { opacity: glowAnim }]} />
          <BeforeAfterSlider beforeUri={originalImageUri} afterUri={resultImageUri} />
        </Animated.View>

        {/* Drag hint */}
        <Animated.Text style={[styles.dragHint, { opacity: labelsAnim }]}>
          ← drag to compare →
        </Animated.Text>

        {/* Actions */}
        <Animated.View
          style={[
            styles.actions,
            rise(actionsAnim, 28),
          ]}
        >
          {remaining === 0 && !user && (
            <Text style={styles.limitNote}>Subscribe to continue transforming</Text>
          )}

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.saveBtn, isSaved && styles.saveBtnDone]}
              onPress={handleSave}
              disabled={isSaved}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={isSaved ? ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.08)'] : colors.gradientPurplePink}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.saveBtnGrad}
              >
                <Text style={styles.saveBtnText}>{isSaved ? '✓ Saved' : 'Save'}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tryBtn}
              onPress={handleTryAnother}
              activeOpacity={0.85}
            >
              <Text style={styles.tryBtnText}>Try Another</Text>
              <Text style={styles.tryArrow}>→</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  safeArea: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  closeIcon: { fontSize: 14, color: colors.textMuted },
  resultTag: { borderRadius: radius.full, overflow: 'hidden' },
  resultTagGrad: { paddingHorizontal: spacing.lg, paddingVertical: 6 },
  resultTagText: { fontSize: 10, fontWeight: '800', color: colors.white, letterSpacing: 2.5 },
  shareBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.glassBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  shareIcon: { fontSize: 16, color: colors.white },

  // Procedure row
  procedureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  procedureEmoji: { fontSize: 18 },
  procedureName: { fontSize: 18, fontWeight: '700', color: colors.white, letterSpacing: -0.3 },

  // Labels
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.sm,
  },
  labelBefore: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  labelText: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 2.5,
  },
  labelAfter: { borderRadius: radius.full, overflow: 'hidden' },
  labelAfterGrad: { paddingHorizontal: spacing.md, paddingVertical: 5 },
  labelTextAfter: { fontSize: 10, fontWeight: '800', color: colors.white, letterSpacing: 2.5 },

  // Slider
  sliderWrap: {
    flex: 1,
    marginHorizontal: spacing.lg,
    borderRadius: radius.xxl,
    overflow: 'hidden',
    position: 'relative',
  },
  sliderGlow: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: radius.xxl + 20,
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    zIndex: -1,
  },

  // Drag hint
  dragHint: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.textFaint,
    fontWeight: '500',
    letterSpacing: 0.5,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },

  // Actions
  actions: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  limitNote: { fontSize: 12, color: 'rgba(255,255,255,0.35)', textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: spacing.md },
  saveBtn: {
    flex: 1,
    borderRadius: radius.full,
    overflow: 'hidden',
    ...shadows.purpleGlow,
  },
  saveBtnDone: { opacity: 0.55 },
  saveBtnGrad: { paddingVertical: spacing.md + 2, alignItems: 'center' },
  saveBtnText: { fontSize: 15, fontWeight: '800', color: colors.white },
  tryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  tryBtnText: { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.65)' },
  tryArrow: { fontSize: 15, color: 'rgba(255,255,255,0.4)' },
});
