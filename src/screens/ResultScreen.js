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
import { colors, typography, spacing, radius, shadows, glassmorphism } from '../constants/theme';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { useAuth } from '../hooks/useAuth';
import { saveResult } from '../services/supabase';
import { getRemainingFreeRenders } from '../utils/renderCount';

const { width, height } = Dimensions.get('window');

export default function ResultScreen({ navigation, route }) {
  const { originalImageUri, resultImageUri, procedure } = route.params;
  const { user } = useAuth();

  const [isSaved, setIsSaved] = useState(false);
  const [remainingRenders, setRemainingRenders] = useState(null);

  const revealOpacity = useRef(new Animated.Value(0)).current;
  const revealScale = useRef(new Animated.Value(1.05)).current;
  const labelOpacity = useRef(new Animated.Value(0)).current;
  const actionsOpacity = useRef(new Animated.Value(0)).current;
  const actionsTranslateY = useRef(new Animated.Value(30)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadRemainingRenders();

    // Dramatic reveal sequence
    Animated.sequence([
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(revealOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(revealScale, {
          toValue: 1,
          tension: 60,
          friction: 9,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(500),
      Animated.timing(labelOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.delay(700),
      Animated.parallel([
        Animated.timing(actionsOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(actionsTranslateY, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(900),
      Animated.timing(tagOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const loadRemainingRenders = async () => {
    const remaining = await getRemainingFreeRenders();
    setRemainingRenders(remaining);
  };

  const handleSave = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to save photos to your camera roll.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      await MediaLibrary.saveToLibraryAsync(resultImageUri);

      // Save to Supabase if authenticated
      if (user) {
        await saveResult(user.id, procedure.id, originalImageUri, resultImageUri).catch(() => {});
      }

      setIsSaved(true);
      Alert.alert('Saved!', 'Your result has been saved to your camera roll.', [{ text: 'OK' }]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save the image. Please try again.', [{ text: 'OK' }]);
    }
  };

  const handleTryAnother = () => {
    if (remainingRenders === 0 && !user) {
      navigation.navigate('Paywall', {
        onSubscribed: () => {
          navigation.navigate('Procedure');
        },
      });
    } else {
      navigation.navigate('Procedure');
    }
  };

  const handleShareResult = async () => {
    try {
      await Share.share({
        message: `Check out my ${procedure.name} visualization with Visage AI!`,
        url: resultImageUri,
      });
    } catch (error) {
      // User dismissed
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0A0A0A', '#0F0F14', '#0A0A0A']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: labelOpacity }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.backIcon}>✕</Text>
          </TouchableOpacity>

          <Animated.View style={[styles.revealTag, { opacity: tagOpacity }]}>
            <LinearGradient
              colors={[colors.roseGoldDark, colors.roseGold]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.revealTagGradient}
            >
              <Text style={styles.revealTagText}>✦ YOUR RESULT</Text>
            </LinearGradient>
          </Animated.View>

          <TouchableOpacity style={styles.shareButton} onPress={handleShareResult}>
            <Text style={styles.shareIcon}>↑</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Procedure name */}
        <Animated.View style={[styles.procedureLabel, { opacity: labelOpacity }]}>
          <Text style={styles.procedureName}>{procedure.name}</Text>
          <Text style={styles.procedureDesc}>{procedure.description}</Text>
        </Animated.View>

        {/* Before/After Slider */}
        <Animated.View
          style={[
            styles.sliderContainer,
            {
              opacity: revealOpacity,
              transform: [{ scale: revealScale }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.sliderGlow,
              { opacity: glowOpacity },
            ]}
          />
          <BeforeAfterSlider
            beforeUri={originalImageUri}
            afterUri={resultImageUri}
          />
        </Animated.View>

        {/* Labels */}
        <Animated.View style={[styles.beforeAfterLabels, { opacity: labelOpacity }]}>
          <View style={styles.labelPill}>
            <Text style={styles.labelText}>BEFORE</Text>
          </View>
          <View style={[styles.labelPill, styles.afterPill]}>
            <Text style={[styles.labelText, styles.afterLabel]}>AFTER</Text>
          </View>
        </Animated.View>

        {/* Actions */}
        <Animated.View
          style={[
            styles.actions,
            {
              opacity: actionsOpacity,
              transform: [{ translateY: actionsTranslateY }],
            },
          ]}
        >
          {/* Remaining renders info */}
          {remainingRenders !== null && !user && (
            <View style={styles.renderInfo}>
              <Text style={styles.renderInfoText}>
                {remainingRenders === 0
                  ? 'Subscribe to continue transforming'
                  : `${remainingRenders} free render${remainingRenders !== 1 ? 's' : ''} remaining`}
              </Text>
            </View>
          )}

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.saveButton, isSaved && styles.savedButton]}
              onPress={handleSave}
              disabled={isSaved}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={
                  isSaved
                    ? [colors.surface2, colors.surface2]
                    : [colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.saveButtonGradient}
              >
                <Text style={styles.saveButtonText}>
                  {isSaved ? '✓ Saved' : 'Save to Roll'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tryAnotherButton}
              onPress={handleTryAnother}
              activeOpacity={0.85}
            >
              <Text style={styles.tryAnotherText}>Try Another</Text>
              <Text style={styles.tryAnotherArrow}>→</Text>
            </TouchableOpacity>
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
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 18,
    color: colors.muted,
  },
  revealTag: {
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  revealTagGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  revealTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 2,
  },
  shareButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareIcon: {
    fontSize: 16,
    color: colors.cream,
    fontWeight: '300',
  },
  procedureLabel: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  procedureName: {
    ...typography.h3,
    marginBottom: 2,
  },
  procedureDesc: {
    ...typography.caption,
    color: colors.muted,
  },
  sliderContainer: {
    flex: 1,
    marginHorizontal: spacing.lg,
    borderRadius: radius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  sliderGlow: {
    position: 'absolute',
    inset: -10,
    borderRadius: radius.xl + 10,
    shadowColor: colors.roseGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    zIndex: -1,
  },
  beforeAfterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  labelPill: {
    backgroundColor: colors.surface2,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  afterPill: {
    backgroundColor: 'rgba(183, 110, 121, 0.15)',
    borderColor: 'rgba(183, 110, 121, 0.35)',
  },
  labelText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.muted,
  },
  afterLabel: {
    color: colors.roseGold,
  },
  actions: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    paddingTop: spacing.sm,
  },
  renderInfo: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  renderInfoText: {
    ...typography.caption,
    color: colors.muted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  saveButton: {
    flex: 1,
    borderRadius: radius.full,
    overflow: 'hidden',
    ...shadows.glow,
  },
  savedButton: {
    opacity: 0.7,
  },
  saveButtonGradient: {
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  tryAnotherButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    ...glassmorphism,
  },
  tryAnotherText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.creamMuted,
  },
  tryAnotherArrow: {
    fontSize: 15,
    color: colors.creamMuted,
  },
});
