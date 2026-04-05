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
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(SCREEN_WIDTH - 32);
  const [containerHeight, setContainerHeight] = useState(400);
  const sliderPosition = useRef(new Animated.Value(0.5)).current;
  const sliderX = useRef(0.5 * (SCREEN_WIDTH - 32));
  const handleScale = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Animated.spring(handleScale, {
          toValue: 1.2,
          tension: 80,
          friction: 5,
          useNativeDriver: true,
        }).start();
      },
      onPanResponderMove: (_, gestureState) => {
        const newX = Math.max(
          0,
          Math.min(sliderX.current + gestureState.dx, containerWidth)
        );
        sliderPosition.setValue(newX / containerWidth);
      },
      onPanResponderRelease: (_, gestureState) => {
        sliderX.current = Math.max(
          0,
          Math.min(sliderX.current + gestureState.dx, containerWidth)
        );
        Animated.spring(handleScale, {
          toValue: 1,
          tension: 80,
          friction: 5,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const handleLayout = useCallback((event) => {
    const { width, height } = event.nativeEvent.layout;
    setContainerWidth(width);
    setContainerHeight(height);
    sliderX.current = width * 0.5;
    sliderPosition.setValue(0.5);
  }, []);

  const revealWidth = sliderPosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, containerWidth],
    extrapolate: 'clamp',
  });

  const handleLeft = sliderPosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, containerWidth],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={[styles.container, style]}
      ref={containerRef}
      onLayout={handleLayout}
    >
      {/* After image (behind) */}
      <Image
        source={{ uri: afterUri }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Before image (masked) */}
      <Animated.View style={[styles.beforeContainer, { width: revealWidth }]}>
        <Image
          source={{ uri: beforeUri }}
          style={[styles.image, { width: containerWidth }]}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Divider line */}
      <Animated.View
        style={[
          styles.dividerLine,
          {
            left: handleLeft,
          },
        ]}
      >
        <LinearGradient
          colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
          style={styles.dividerGradient}
        />
      </Animated.View>

      {/* Drag handle */}
      <Animated.View
        style={[
          styles.handle,
          {
            left: Animated.subtract(handleLeft, 26),
            transform: [{ scale: handleScale }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <LinearGradient
          colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
          style={styles.handleGradient}
        >
          {/* Arrows */}
          <View style={styles.handleArrows}>
            <View style={styles.arrowLeft} />
            <View style={styles.arrowSpacer} />
            <View style={styles.arrowRight} />
          </View>
        </LinearGradient>

        {/* Glow */}
        <View style={styles.handleGlow} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#0A0A0A',
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  beforeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    marginLeft: -1,
  },
  dividerGradient: {
    flex: 1,
    width: 2,
  },
  handle: {
    position: 'absolute',
    top: '50%',
    marginTop: -26,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleGradient: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.roseGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  handleGlow: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(183, 110, 121, 0.2)',
    zIndex: -1,
  },
  handleArrows: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrowLeft: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderRightWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: 'rgba(255,255,255,0.9)',
  },
  arrowSpacer: {
    width: 4,
  },
  arrowRight: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: 'rgba(255,255,255,0.9)',
  },
});
