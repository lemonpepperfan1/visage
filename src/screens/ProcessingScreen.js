import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing } from '../constants/theme';
import { runProcedure, downloadResultImage } from '../services/replicate';
import { incrementRenderCount } from '../utils/renderCount';

const { width, height } = Dimensions.get('window');

const LOADING_MESSAGES = [
  'Analyzing your features...',
  'Applying AI transformation...',
  'Refining details...',
  'Perfecting the result...',
  'Almost ready...',
];

export default function ProcessingScreen({ navigation, route }) {
  const { imageUri, procedure } = route.params;

  const [statusMessage, setStatusMessage] = useState(LOADING_MESSAGES[0]);
  const [messageIndex, setMessageIndex] = useState(0);
  const [hasError, setHasError] = useState(false);

  const progressWidth = useRef(new Animated.Value(0)).current;
  const pulseOpacity = useRef(new Animated.Value(0.4)).current;
  const imageOpacity = useRef(new Animated.Value(0)).current;
  const messageOpacity = useRef(new Animated.Value(1)).current;
  const particleY = useRef(new Animated.Value(0)).current;
  const particleOpacity = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const outerRingScale = useRef(new Animated.Value(1)).current;
  const innerRingScale = useRef(new Animated.Value(1)).current;
  const retryCount = useRef(0);
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Fade in image
    Animated.timing(imageOpacity, {
      toValue: 0.35,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseOpacity, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0.4,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotating logo ring
    Animated.loop(
      Animated.timing(logoRotate, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();

    // Ring scale pulsing
    Animated.loop(
      Animated.sequence([
        Animated.timing(outerRingScale, {
          toValue: 1.08,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(outerRingScale, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(innerRingScale, {
          toValue: 1.12,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(innerRingScale, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Particle float
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(particleY, {
            toValue: -40,
            duration: 2500,
            useNativeDriver: true,
          }),
          Animated.timing(particleY, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(particleOpacity, {
            toValue: 0.8,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(particleOpacity, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Start processing
    startProcessing();
  }, []);

  const cycleMessage = (index) => {
    Animated.sequence([
      Animated.timing(messageOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStatusMessage(LOADING_MESSAGES[index % LOADING_MESSAGES.length]);
      setMessageIndex(index);
      Animated.timing(messageOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  const startProcessing = async () => {
    let msgIdx = 1;
    const msgInterval = setInterval(() => {
      cycleMessage(msgIdx);
      msgIdx++;
    }, 5000);

    // Animate progress bar
    Animated.timing(progressWidth, {
      toValue: width - spacing.xl * 2,
      duration: 55000,
      useNativeDriver: false,
    }).start();

    try {
      const resultUrl = await runProcedure(imageUri, procedure, (msg) => {
        Animated.sequence([
          Animated.timing(messageOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setStatusMessage(msg);
          Animated.timing(messageOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }).start();
        });
      });

      clearInterval(msgInterval);

      // Increment render count
      await incrementRenderCount();

      // Download the result
      const filename = `visage_${procedure.id}_${Date.now()}`;
      let localResultUri;
      try {
        localResultUri = await downloadResultImage(resultUrl, filename);
      } catch {
        localResultUri = resultUrl; // Fall back to remote URL
      }

      // Complete progress bar
      Animated.timing(progressWidth, {
        toValue: width - spacing.xl * 2,
        duration: 300,
        useNativeDriver: false,
      }).start();

      if (!hasNavigated.current) {
        hasNavigated.current = true;
        setTimeout(() => {
          navigation.replace('Result', {
            originalImageUri: imageUri,
            resultImageUri: localResultUri,
            procedure,
          });
        }, 600);
      }
    } catch (error) {
      clearInterval(msgInterval);

      if (error.message === 'TIMEOUT') {
        Alert.alert(
          'Taking too long',
          'The AI is taking longer than expected. Please try again.',
          [
            { text: 'Try Again', onPress: () => startProcessing() },
            { text: 'Go Back', onPress: () => navigation.goBack() },
          ]
        );
        return;
      }

      if (error.message === 'POOR_RESULT' && retryCount.current < 1) {
        retryCount.current++;
        setStatusMessage('Retrying for better results...');
        startProcessing();
        return;
      }

      if (error.message === 'MISSING_TOKEN' || error.message === 'INVALID_TOKEN') {
        Alert.alert(
          'Configuration Required',
          'Please add your Replicate API token to the .env file to use the AI features.',
          [{ text: 'Go Back', onPress: () => navigation.goBack() }]
        );
        return;
      }

      Alert.alert(
        'Not quite right',
        "The AI couldn't process your photo this time. Please try again with a clearer photo.",
        [
          { text: 'Try Another Photo', onPress: () => navigation.goBack() },
          { text: 'Cancel', onPress: () => navigation.navigate('Home') },
        ]
      );
    }
  };

  const spin = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Blurred background image */}
      <Animated.Image
        source={{ uri: imageUri }}
        style={[styles.bgImage, { opacity: imageOpacity }]}
        blurRadius={25}
        resizeMode="cover"
      />

      <LinearGradient
        colors={['rgba(10,10,10,0.7)', '#0A0A0A', '#0A0A0A']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {/* Animated logo rings */}
          <View style={styles.loaderContainer}>
            <Animated.View
              style={[
                styles.outerRing,
                { transform: [{ scale: outerRingScale }] },
              ]}
            />
            <Animated.View
              style={[
                styles.innerRing,
                { transform: [{ scale: innerRingScale }] },
              ]}
            />

            {/* Spinning gradient ring */}
            <Animated.View style={[styles.spinRing, { transform: [{ rotate: spin }] }]}>
              <LinearGradient
                colors={[colors.roseGold, 'transparent', colors.roseGoldDark]}
                style={styles.spinRingGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
            </Animated.View>

            {/* Center logo */}
            <LinearGradient
              colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
              style={styles.logoCenter}
            >
              <Text style={styles.logoText}>V</Text>
            </LinearGradient>

            {/* Floating particles */}
            <Animated.View
              style={[
                styles.particle,
                styles.particle1,
                {
                  opacity: particleOpacity,
                  transform: [{ translateY: particleY }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.particle,
                styles.particle2,
                {
                  opacity: Animated.multiply(particleOpacity, 0.7),
                  transform: [{ translateY: Animated.multiply(particleY, 0.7) }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.particle,
                styles.particle3,
                {
                  opacity: Animated.multiply(particleOpacity, 0.5),
                  transform: [{ translateY: Animated.multiply(particleY, 0.5) }],
                },
              ]}
            />
          </View>

          {/* Status */}
          <View style={styles.statusContainer}>
            <Text style={styles.processingLabel}>TRANSFORMING</Text>
            <Text style={styles.procedureName}>{procedure.name}</Text>

            <Animated.Text
              style={[styles.statusMessage, { opacity: messageOpacity }]}
            >
              {statusMessage}
            </Animated.Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
                <LinearGradient
                  colors={[colors.roseGoldDark, colors.roseGold, colors.roseGoldLight]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFillObject}
                />
              </Animated.View>
            </View>
            <Text style={styles.progressNote}>AI processing usually takes 20–40 seconds</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  loaderContainer: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl + spacing.lg,
  },
  outerRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.15)',
  },
  innerRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.25)',
  },
  spinRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: 'hidden',
  },
  spinRingGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  logoCenter: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -1,
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.roseGold,
  },
  particle1: {
    top: 10,
    right: 20,
  },
  particle2: {
    top: 20,
    left: 15,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  particle3: {
    top: 5,
    left: 40,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.roseGoldLight,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  processingLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    color: colors.roseGold,
    marginBottom: spacing.sm,
  },
  procedureName: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  statusMessage: {
    ...typography.body,
    color: colors.muted,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressNote: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
  },
});
