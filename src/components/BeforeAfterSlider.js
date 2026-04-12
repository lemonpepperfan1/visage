import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Image,
  StyleSheet,
  PanResponder,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function BeforeAfterSlider({ beforeUri, afterUri, style }) {
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH - 32);
  const sliderPos = useRef(new Animated.Value(0.5)).current;
  const sliderX = useRef((SCREEN_WIDTH - 32) * 0.5);
  const handleScale = useRef(new Animated.Value(1)).current;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Animated.spring(handleScale, { toValue: 1.25, tension: 80, friction: 5, useNativeDriver: true }).start();
      },
      onPanResponderMove: (_, g) => {
        const nx = Math.max(0, Math.min(sliderX.current + g.dx, containerWidth));
        sliderPos.setValue(nx / containerWidth);
      },
      onPanResponderRelease: (_, g) => {
        sliderX.current = Math.max(0, Math.min(sliderX.current + g.dx, containerWidth));
        Animated.spring(handleScale, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }).start();
      },
    })
  ).current;

  const onLayout = useCallback(({ nativeEvent: { layout: { width, height } } }) => {
    setContainerWidth(width);
    sliderX.current = width * 0.5;
    sliderPos.setValue(0.5);
  }, []);

  const revealWidth = sliderPos.interpolate({
    inputRange: [0, 1],
    outputRange: [0, containerWidth],
    extrapolate: 'clamp',
  });

  const lineLeft = sliderPos.interpolate({
    inputRange: [0, 1],
    outputRange: [0, containerWidth],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, style]} onLayout={onLayout}>
      {/* After (full width behind) */}
      <Image source={{ uri: afterUri }} style={styles.image} resizeMode="cover" />

      {/* Before (clipped overlay) */}
      <Animated.View style={[styles.beforeClip, { width: revealWidth }]}>
        <Image source={{ uri: beforeUri }} style={[styles.image, { width: containerWidth }]} resizeMode="cover" />
      </Animated.View>

      {/* Divider line */}
      <Animated.View style={[styles.line, { left: lineLeft }]}>
        <LinearGradient
          colors={[colors.purple, colors.pink]}
          style={styles.lineGradient}
        />
      </Animated.View>

      {/* Handle */}
      <Animated.View
        style={[
          styles.handle,
          {
            left: Animated.subtract(lineLeft, 28),
            transform: [{ scale: handleScale }],
          },
        ]}
        {...pan.panHandlers}
      >
        {/* Outer glow ring */}
        <View style={styles.handleGlow} />

        {/* Gradient circle */}
        <LinearGradient
          colors={[colors.purple, colors.pink]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.handleGrad}
        >
          {/* Arrow icons */}
          <View style={styles.arrows}>
            <View style={styles.arrowL} />
            <View style={styles.arrowGap} />
            <View style={styles.arrowR} />
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  image: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    width: '100%', height: '100%',
  },
  beforeClip: {
    position: 'absolute',
    top: 0, left: 0, bottom: 0,
    overflow: 'hidden',
  },
  line: {
    position: 'absolute',
    top: 0, bottom: 0,
    width: 2,
    marginLeft: -1,
  },
  lineGradient: {
    flex: 1,
    width: 2,
  },
  handle: {
    position: 'absolute',
    top: '50%',
    marginTop: -28,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleGlow: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(139,92,246,0.25)',
  },
  handleGrad: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 14,
    elevation: 10,
  },
  arrows: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrowL: {
    width: 0, height: 0,
    borderStyle: 'solid',
    borderTopWidth: 6, borderBottomWidth: 6, borderRightWidth: 8,
    borderTopColor: 'transparent', borderBottomColor: 'transparent',
    borderRightColor: 'rgba(255,255,255,0.9)',
  },
  arrowGap: { width: 4 },
  arrowR: {
    width: 0, height: 0,
    borderStyle: 'solid',
    borderTopWidth: 6, borderBottomWidth: 6, borderLeftWidth: 8,
    borderTopColor: 'transparent', borderBottomColor: 'transparent',
    borderLeftColor: 'rgba(255,255,255,0.9)',
  },
});
