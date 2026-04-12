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
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing, radius, shadows } from '../constants/theme';
import { CATEGORIES, UPLOAD_GUIDANCE } from '../config/procedures';
import { hasReachedFreeLimit } from '../utils/renderCount';

const { width, height } = Dimensions.get('window');

export default function UploadScreen({ navigation, route }) {
  const { procedure } = route.params;
  const guidance = UPLOAD_GUIDANCE[procedure.category];
  const isFace = procedure.category === CATEGORIES.FACE;

  const [selectedImage, setSelectedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const ovalScale = useRef(new Animated.Value(0.88)).current;
  const ovalPulse = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.4)).current;
  const btnAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(ovalScale, { toValue: 1, tension: 55, friction: 9, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(300),
      Animated.spring(btnAnim, { toValue: 1, tension: 55, friction: 10, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ovalPulse, { toValue: 1.04, duration: 1800, useNativeDriver: true }),
        Animated.timing(ovalPulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
      ])
    );
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 0.9, duration: 1800, useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 0.4, duration: 1800, useNativeDriver: true }),
      ])
    );
    loop.start();
    glowLoop.start();
    return () => { loop.stop(); glowLoop.stop(); };
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo library access to continue.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: isFace ? [3, 4] : [9, 16],
      quality: 0.9,
    });
    if (!result.canceled) setSelectedImage(result.assets[0]);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow camera access to continue.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: isFace ? [3, 4] : [9, 16],
      quality: 0.9,
    });
    if (!result.canceled) setSelectedImage(result.assets[0]);
  };

  const handleContinue = async () => {
    if (!selectedImage) return;
    setIsProcessing(true);
    const limitReached = await hasReachedFreeLimit();
    if (limitReached) {
      setIsProcessing(false);
      navigation.navigate('Paywall', {
        onSubscribed: () => navigation.navigate('Processing', { imageUri: selectedImage.uri, procedure }),
      });
      return;
    }
    setIsProcessing(false);
    navigation.navigate('Processing', { imageUri: selectedImage.uri, procedure });
  };

  const OVAL_W = isFace ? width * 0.54 : width * 0.44;
  const OVAL_H = isFace ? OVAL_W * 1.35 : OVAL_W * 2.5;

  const rise = (anim, y = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Subtle orb behind oval */}
      <View style={[styles.bgOrb, { top: height * 0.1, left: width / 2 - 120 }]} />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.header, rise(fadeAnim, 10)]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={[styles.catTag, { borderColor: isFace ? colors.purple + '55' : colors.pink + '55', backgroundColor: isFace ? 'rgba(139,92,246,0.1)' : 'rgba(236,72,153,0.1)' }]}>
              <View style={[styles.catDot, { backgroundColor: isFace ? colors.purple : colors.pink }]} />
              <Text style={[styles.catText, { color: isFace ? colors.purpleLight : colors.pinkLight }]}>
                {procedure.category} · {procedure.name}
              </Text>
            </View>
          </View>
          <View style={{ width: 40 }} />
        </Animated.View>

        {/* Instruction */}
        <Animated.View style={[styles.instruction, rise(fadeAnim, 16)]}>
          <Text style={styles.instructTitle}>{guidance.title}</Text>
          <Text style={styles.instructSub}>{guidance.subtitle}</Text>
        </Animated.View>

        {/* Guide / Preview area */}
        <View style={styles.guideArea}>
          <Animated.View style={{ transform: [{ scale: ovalScale }, { scale: selectedImage ? 1 : ovalPulse }] }}>
            {selectedImage ? (
              /* Photo preview */
              <View style={[styles.previewContainer, { width: OVAL_W * 1.45, height: OVAL_H * 0.82, borderRadius: isFace ? OVAL_W * 0.72 : radius.xl }]}>
                <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} resizeMode="cover" />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.previewOverlay} />
                <TouchableOpacity style={styles.changeBtn} onPress={pickImage}>
                  <Text style={styles.changeBtnText}>Change photo</Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* Glowing oval guide */
              <View style={styles.ovalWrapper}>
                {/* Glow ring */}
                <Animated.View style={[
                  styles.ovalGlow,
                  {
                    width: OVAL_W + 40,
                    height: OVAL_H + 40,
                    borderRadius: isFace ? (OVAL_W + 40) / 2 : radius.xxl + 10,
                    opacity: glowOpacity,
                  },
                ]} />

                {/* Main oval */}
                <View style={[
                  styles.oval,
                  {
                    width: OVAL_W,
                    height: OVAL_H,
                    borderRadius: isFace ? OVAL_W / 2 : radius.xxl,
                  },
                ]}>
                  <Text style={styles.ovalEmoji}>{isFace ? '👤' : '🧍'}</Text>
                  <Text style={styles.ovalHint}>{isFace ? 'Face' : 'Full body'}</Text>
                </View>

                {/* Corner brackets */}
                <View style={[styles.bracket, styles.bracketTL, { borderColor: colors.purple }]} />
                <View style={[styles.bracket, styles.bracketTR, { borderColor: colors.purple }]} />
                <View style={[styles.bracket, styles.bracketBL, { borderColor: colors.purple }]} />
                <View style={[styles.bracket, styles.bracketBR, { borderColor: colors.purple }]} />
              </View>
            )}
          </Animated.View>
        </View>

        {/* Tips */}
        {!selectedImage && (
          <Animated.View style={[styles.tips, rise(fadeAnim, 10)]}>
            {guidance.tips.slice(0, 2).map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <View style={styles.tipDot} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Actions */}
        <Animated.View style={[styles.actions, rise(btnAnim, 28)]}>
          {!selectedImage ? (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={pickImage} activeOpacity={0.88}>
                <LinearGradient
                  colors={colors.gradientPurplePink}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={styles.primaryBtnGrad}
                >
                  <Text style={styles.primaryBtnText}>Choose from Library</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryBtn} onPress={takePhoto} activeOpacity={0.8}>
                <Text style={styles.secondaryBtnText}>Take a Photo</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.primaryBtn, isProcessing && { opacity: 0.5 }]}
              onPress={handleContinue}
              disabled={isProcessing}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={colors.gradientPurplePink}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.primaryBtnGrad}
              >
                <Text style={styles.primaryBtnText}>{isProcessing ? 'Preparing...' : 'Visualize This →'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  safeArea: { flex: 1 },
  bgOrb: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(139,92,246,0.12)',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 22, color: colors.white },
  headerCenter: { flex: 1, alignItems: 'center' },
  catTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  catDot: { width: 6, height: 6, borderRadius: 3 },
  catText: { fontSize: 12, fontWeight: '600', letterSpacing: 0.2 },

  instruction: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  instructTitle: { fontSize: 20, fontWeight: '800', color: colors.white, letterSpacing: -0.5, textAlign: 'center', marginBottom: 6 },
  instructSub: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },

  guideArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Oval guide
  ovalWrapper: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  ovalGlow: {
    position: 'absolute',
    backgroundColor: 'rgba(139,92,246,0.15)',
    // shadow
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
  },
  oval: {
    borderWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.6)',
    backgroundColor: 'rgba(139,92,246,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  ovalEmoji: { fontSize: 40 },
  ovalHint: { fontSize: 12, fontWeight: '600', color: 'rgba(139,92,246,0.7)', letterSpacing: 1 },

  // Corner brackets
  bracket: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderWidth: 2,
  },
  bracketTL: { top: 10, left: 10, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  bracketTR: { top: 10, right: 10, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  bracketBL: { bottom: 10, left: 10, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  bracketBR: { bottom: 10, right: 10, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },

  // Preview
  previewContainer: {
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: { width: '100%', height: '100%' },
  previewOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
  },
  changeBtn: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  changeBtnText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },

  // Tips
  tips: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tipDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.purple },
  tipText: { fontSize: 12, color: colors.textFaint },

  // Actions
  actions: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  primaryBtn: {
    borderRadius: radius.full,
    overflow: 'hidden',
    ...shadows.purpleGlow,
  },
  primaryBtnGrad: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  primaryBtnText: { fontSize: 16, fontWeight: '800', color: colors.white, letterSpacing: -0.2 },
  secondaryBtn: {
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.55)' },
});
