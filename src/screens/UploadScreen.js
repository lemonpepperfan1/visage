import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors, typography, spacing, radius, shadows, glassmorphism } from '../constants/theme';
import { CATEGORIES, UPLOAD_GUIDANCE } from '../config/procedures';
import { hasReachedFreeLimit } from '../utils/renderCount';

const { width, height } = Dimensions.get('window');

const FACE_GUIDE_WIDTH = width * 0.55;
const FACE_GUIDE_HEIGHT = FACE_GUIDE_WIDTH * 1.3;
const BODY_GUIDE_WIDTH = width * 0.45;
const BODY_GUIDE_HEIGHT = BODY_GUIDE_WIDTH * 2.4;

export default function UploadScreen({ navigation, route }) {
  const { procedure } = route.params;
  const guidance = UPLOAD_GUIDANCE[procedure.category];
  const isFace = procedure.category === CATEGORIES.FACE;

  const [selectedImage, setSelectedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const guideScale = useRef(new Animated.Value(0.9)).current;
  const guidePulse = useRef(new Animated.Value(1)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(guideScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.delay(400),
      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for guide
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(guidePulse, {
          toValue: 1.03,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(guidePulse, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library to upload a photo.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: isFace ? [3, 4] : [9, 16],
      quality: 0.9,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0]);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow camera access to take a photo.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: isFace ? [3, 4] : [9, 16],
      quality: 0.9,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0]);
    }
  };

  const handleContinue = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);

    // Check if free limit reached
    const limitReached = await hasReachedFreeLimit();
    if (limitReached) {
      setIsProcessing(false);
      navigation.navigate('Paywall', {
        onSubscribed: () => {
          navigation.navigate('Processing', {
            imageUri: selectedImage.uri,
            procedure,
          });
        },
      });
      return;
    }

    setIsProcessing(false);
    navigation.navigate('Processing', {
      imageUri: selectedImage.uri,
      procedure,
    });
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
        <Animated.View style={[styles.header, { opacity: fadeIn }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={[styles.procedureBadge, isFace ? styles.faceBadge : styles.bodyBadge]}>
              <Text style={styles.procedureBadgeText}>{procedure.category.toUpperCase()}</Text>
            </View>
            <Text style={styles.headerTitle}>{procedure.name}</Text>
          </View>
          <View style={styles.backButton} />
        </Animated.View>

        {/* Instruction */}
        <Animated.View style={[styles.instruction, { opacity: fadeIn }]}>
          <Text style={styles.instructionTitle}>{guidance.title}</Text>
          <Text style={styles.instructionSubtitle}>{guidance.subtitle}</Text>
        </Animated.View>

        {/* Preview / Guide area */}
        <View style={styles.guideArea}>
          <Animated.View
            style={[
              styles.guideWrapper,
              {
                transform: [
                  { scale: guideScale },
                  { scale: selectedImage ? 1 : guidePulse },
                ],
              },
            ]}
          >
            {selectedImage ? (
              <View style={[
                styles.imagePreview,
                { width: isFace ? FACE_GUIDE_WIDTH * 1.5 : BODY_GUIDE_WIDTH * 1.8 },
              ]}>
                <Image
                  source={{ uri: selectedImage.uri }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(10,10,10,0.6)']}
                  style={styles.imageOverlay}
                />
                <TouchableOpacity
                  style={styles.changePhotoButton}
                  onPress={handlePickImage}
                >
                  <Text style={styles.changePhotoText}>Change Photo</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.guideOutline}>
                {/* Outer glow ring */}
                <View
                  style={[
                    styles.guideRing,
                    isFace ? styles.faceGuide : styles.bodyGuide,
                  ]}
                >
                  {isFace ? (
                    <View style={styles.faceGuideInner} />
                  ) : (
                    <View style={styles.bodyGuideInner} />
                  )}
                  <Text style={styles.guidePlaceholder}>
                    {isFace ? '👤' : '🧍'}
                  </Text>
                  <Text style={styles.guideHint}>
                    {isFace ? 'Position face here' : 'Position body here'}
                  </Text>
                </View>
              </View>
            )}
          </Animated.View>
        </View>

        {/* Tips */}
        {!selectedImage && (
          <Animated.View style={[styles.tipsContainer, { opacity: fadeIn }]}>
            {guidance.tips.slice(0, 2).map((tip, idx) => (
              <View key={idx} style={styles.tipRow}>
                <View style={styles.tipDot} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Actions */}
        <Animated.View style={[styles.actions, { opacity: buttonOpacity }]}>
          {!selectedImage ? (
            <>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handlePickImage}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButtonGradient}
                >
                  <Text style={styles.primaryButtonText}>Choose from Library</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleTakePhoto}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryButtonText}>Take a Photo</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.primaryButton, isProcessing && styles.disabledButton]}
              onPress={handleContinue}
              disabled={isProcessing}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButtonGradient}
              >
                <Text style={styles.primaryButtonText}>
                  {isProcessing ? 'Preparing...' : 'Visualize This →'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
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
  procedureBadge: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: 4,
  },
  faceBadge: {
    backgroundColor: 'rgba(183, 110, 121, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.4)',
  },
  bodyBadge: {
    backgroundColor: 'rgba(91, 74, 138, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(91, 74, 138, 0.4)',
  },
  procedureBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.creamMuted,
  },
  headerTitle: {
    ...typography.h3,
  },
  instruction: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  instructionTitle: {
    ...typography.h4,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  instructionSubtitle: {
    ...typography.bodySmall,
    color: colors.muted,
    textAlign: 'center',
  },
  guideArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideOutline: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideRing: {
    borderWidth: 2,
    borderColor: 'rgba(183, 110, 121, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(183, 110, 121, 0.05)',
  },
  faceGuide: {
    width: FACE_GUIDE_WIDTH,
    height: FACE_GUIDE_HEIGHT,
    borderRadius: FACE_GUIDE_WIDTH / 2,
  },
  bodyGuide: {
    width: BODY_GUIDE_WIDTH,
    height: BODY_GUIDE_HEIGHT,
    borderRadius: BODY_GUIDE_WIDTH / 3,
  },
  faceGuideInner: {
    position: 'absolute',
    width: FACE_GUIDE_WIDTH - 16,
    height: FACE_GUIDE_HEIGHT - 16,
    borderRadius: (FACE_GUIDE_WIDTH - 16) / 2,
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.2)',
    borderStyle: 'dashed',
  },
  bodyGuideInner: {
    position: 'absolute',
    width: BODY_GUIDE_WIDTH - 16,
    height: BODY_GUIDE_HEIGHT - 16,
    borderRadius: (BODY_GUIDE_WIDTH - 16) / 3,
    borderWidth: 1,
    borderColor: 'rgba(91, 74, 138, 0.2)',
    borderStyle: 'dashed',
  },
  guidePlaceholder: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  guideHint: {
    ...typography.caption,
    color: 'rgba(183, 110, 121, 0.7)',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  imagePreview: {
    height: height * 0.42,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.soft,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  changePhotoText: {
    ...typography.caption,
    color: colors.creamMuted,
  },
  tipsContainer: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tipDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.roseGold,
  },
  tipText: {
    ...typography.caption,
    color: colors.muted,
  },
  actions: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  primaryButton: {
    borderRadius: radius.full,
    overflow: 'hidden',
    ...shadows.glow,
  },
  primaryButtonGradient: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  secondaryButton: {
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    ...glassmorphism,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.creamMuted,
  },
  disabledButton: {
    opacity: 0.5,
  },
});
