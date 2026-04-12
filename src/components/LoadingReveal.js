import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from '../constants/theme';

export default function LoadingReveal({ message = 'Processing...', style }) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.9)).current;
  const textFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 2000, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.9, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    Animated.timing(textFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const rotation = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulse }] }]} />

      <Animated.View style={[styles.spinRing, { transform: [{ rotate: rotation }] }]}>
        <LinearGradient
          colors={[colors.purple, colors.pink, 'transparent']}
          style={styles.spinGrad}
        />
      </Animated.View>

      <View style={styles.inner}>
        <LinearGradient colors={[colors.purple, colors.pink]} style={styles.logo}>
          <Text style={styles.logoV}>V</Text>
        </LinearGradient>
      </View>

      <Animated.Text style={[styles.msg, { opacity: textFade }]}>{message}</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  pulseRing: {
    position: 'absolute',
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(139,92,246,0.1)',
  },
  spinRing: {
    position: 'absolute',
    width: 100, height: 100, borderRadius: 50,
    overflow: 'hidden',
  },
  spinGrad: { width: 100, height: 100, borderRadius: 50 },
  inner: {
    position: 'absolute',
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: colors.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  logo: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  logoV: { fontSize: 26, fontWeight: '800', color: colors.white },
  msg: {
    marginTop: 80,
    fontSize: 14,
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
});
