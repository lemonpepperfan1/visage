import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, radius, typography } from '../constants/theme';
import { runProcedure, downloadResultImage } from '../services/replicate';
import { incrementRenderCount } from '../utils/renderCount';

const { width, height } = Dimensions.get('window');

const MESSAGES = [
  'Reading your features...',
  'Consulting the AI...',
  'Applying transformation...',
  'Rendering details...',
  'Almost there...',
];

export default function ProcessingScreen({ navigation, route }) {
  const { imageUri, procedure } = route.params;

  const [message, setMessage] = useState(MESSAGES[0]);

  const bgOpacity = useRef(new Animated.Value(0)).current;
  const msgOpacity = useRef(new Animated.Value(1)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const logoAnim = useRef(new Animated.Value(0)).current;
  const retryCount = useRef(0);
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Blurred background fade
    Animated.timing(bgOpacity, { toValue: 0.3, duration: 900, useNativeDriver: true }).start();

    // Logo pop
    Animated.spring(logoAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }).start();

    // Spin
    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 2200, useNativeDriver: true })
    ).start();

    // Pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();

    // Progress
    Animated.timing(progressAnim, {
      toValue: width - spacing.xl * 2,
      duration: 54000,
      useNativeDriver: false,
    }).start();

    startProcessing();
  }, []);

  const fadeMsg = (next) => {
    Animated.timing(msgOpacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setMessage(next);
      Animated.timing(msgOpacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    });
  };

  const startProcessing = async () => {
    let idx = 1;
    const ticker = setInterval(() => { fadeMsg(MESSAGES[idx % MESSAGES.length]); idx++; }, 5000);

    try {
      const resultUrl = await runProcedure(imageUri, procedure, (msg) => fadeMsg(msg));
      clearInterval(ticker);
      await incrementRenderCount();

      let localUri;
      try { localUri = await downloadResultImage(resultUrl, `visage_${procedure.id}_${Date.now()}`); }
      catch { localUri = resultUrl; }

      if (!hasNavigated.current) {
        hasNavigated.current = true;
        setTimeout(() => {
          navigation.replace('Result', {
            originalImageUri: imageUri,
            resultImageUri: localUri,
            procedure,
          });
        }, 500);
      }
    } catch (error) {
      clearInterval(ticker);

      if (error.message === 'TIMEOUT') {
        Alert.alert('Timeout', 'The AI took too long. Try again?', [
          { text: 'Retry', onPress: startProcessing },
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
        return;
      }
      if (error.message === 'POOR_RESULT' && retryCount.current < 1) {
        retryCount.current++;
        fadeMsg('Retrying for a better result...');
        startProcessing();
        return;
      }
      if (error.message === 'MISSING_TOKEN' || error.message === 'INVALID_TOKEN') {
        Alert.alert('Setup Required', 'Add your Replicate API token to .env to use AI features.', [
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
        return;
      }
      Alert.alert("Couldn't process", 'Try a clearer photo with better lighting.', [
        { text: 'Try Another Photo', onPress: () => navigation.goBack() },
        { text: 'Cancel', onPress: () => navigation.navigate('Home') },
      ]);
    }
  };

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Blurred bg photo */}
      <Animated.Image
        source={{ uri: imageUri }}
        style={[styles.bgPhoto, { opacity: bgOpacity }]}
        blurRadius={28}
        resizeMode="cover"
      />

      {/* Dark overlay */}
      <LinearGradient
        colors={['rgba(0,0,0,0.5)', '#000000', '#000000']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {/* Spinner */}
          <Animated.View style={[styles.logoWrap, { transform: [{ scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }], opacity: logoAnim }]}>
            {/* Outer pulse ring */}
            <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]} />

            {/* Spinning gradient arc */}
            <Animated.View style={[styles.spinRing, { transform: [{ rotate: spin }] }]}>
              <LinearGradient
                colors={[colors.purple, colors.pink, 'transparent']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.spinGradient}
              />
            </Animated.View>

            {/* Inner ring */}
            <View style={styles.innerRing} />

            {/* Logo center */}
            <LinearGradient
              colors={colors.gradientPurplePink}
              style={styles.logoCenterGrad}
            >
              <Text style={styles.logoV}>V</Text>
            </LinearGradient>
          </Animated.View>

          {/* Labels */}
          <View style={styles.labels}>
            <Text style={styles.processingLabel}>PROCESSING</Text>
            <Text style={styles.procedureTitle}>{procedure.name}</Text>
            <Animated.Text style={[styles.statusMsg, { opacity: msgOpacity }]}>
              {message}
            </Animated.Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, { width: progressAnim }]}>
                <LinearGradient
                  colors={colors.gradientPurplePink}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </Animated.View>
            </View>
            <Text style={styles.progressNote}>Usually takes 20–40 seconds</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  bgPhoto: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },

  // Spinner
  logoWrap: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxxl,
  },
  pulseRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(139,92,246,0.08)',
  },
  spinRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: 'hidden',
  },
  spinGradient: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  innerRing: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: colors.bg,
  },
  logoCenterGrad: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoV: { fontSize: 34, fontWeight: '800', color: colors.white, letterSpacing: -1 },

  // Labels
  labels: { alignItems: 'center', marginBottom: spacing.xxl, gap: spacing.sm },
  processingLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    color: colors.purple,
  },
  procedureTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -1,
  },
  statusMsg: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
  },

  // Progress
  progressWrap: { width: '100%', alignItems: 'center', gap: spacing.md },
  progressTrack: {
    width: '100%',
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  progressNote: { fontSize: 12, color: colors.textFaint },
});
