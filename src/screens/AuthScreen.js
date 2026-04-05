import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius, shadows, glassmorphism } from '../constants/theme';
import { signInWithEmail, signUpWithEmail } from '../services/supabase';

export default function AuthScreen({ navigation, route }) {
  const { onAuthenticated } = route.params || {};

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(30)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(contentTranslateY, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.', [{ text: 'OK' }]);
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password Too Short', 'Password must be at least 6 characters.', [{ text: 'OK' }]);
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email.trim().toLowerCase(), password);
        Alert.alert(
          'Account Created!',
          'Welcome to Visage. Check your email to confirm your account.',
          [
            {
              text: 'Continue',
              onPress: () => {
                onAuthenticated?.();
                navigation.goBack();
              },
            },
          ]
        );
      } else {
        await signInWithEmail(email.trim().toLowerCase(), password);
        onAuthenticated?.();
        navigation.goBack();
      }
    } catch (error) {
      const message =
        error.message?.includes('Invalid login credentials')
          ? 'Incorrect email or password. Please try again.'
          : error.message?.includes('Email not confirmed')
          ? 'Please confirm your email before signing in.'
          : error.message?.includes('User already registered')
          ? 'An account with this email already exists. Please sign in.'
          : error.message || 'Something went wrong. Please try again.';

      Alert.alert(mode === 'signup' ? 'Sign Up Failed' : 'Sign In Failed', message, [
        { text: 'OK' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0F0F18', '#0A0A0A']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <Animated.View style={[styles.header, { opacity: fadeIn }]}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Logo */}
            <Animated.View
              style={[
                styles.logoSection,
                {
                  opacity: fadeIn,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <LinearGradient
                colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
                style={styles.logoMark}
              >
                <Text style={styles.logoIcon}>V</Text>
              </LinearGradient>
              <Text style={styles.logoName}>VISAGE</Text>
            </Animated.View>

            {/* Content */}
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeIn,
                  transform: [{ translateY: contentTranslateY }],
                },
              ]}
            >
              <Text style={styles.title}>
                {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
              </Text>
              <Text style={styles.subtitle}>
                {mode === 'signup'
                  ? 'Save your results and access your full subscription'
                  : 'Sign in to access your saved results'}
              </Text>

              {/* Email input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>EMAIL</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === 'email' && styles.inputFocused,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="your@email.com"
                    placeholderTextColor={colors.muted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    returnKeyType="next"
                  />
                </View>
              </View>

              {/* Password input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PASSWORD</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === 'password' && styles.inputFocused,
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor={colors.muted}
                    secureTextEntry
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    returnKeyType="done"
                    onSubmitEditing={handleAuth}
                  />
                </View>
              </View>

              {/* Submit */}
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleAuth}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[colors.roseGoldLight, colors.roseGold, colors.roseGoldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitGradient}
                >
                  {isLoading ? (
                    <ActivityIndicator color={colors.white} size="small" />
                  ) : (
                    <Text style={styles.submitText}>
                      {mode === 'signup' ? 'Create Account' : 'Sign In'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Mode toggle */}
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              >
                <Text style={styles.toggleText}>
                  {mode === 'signin'
                    ? "Don't have an account? "
                    : 'Already have an account? '}
                  <Text style={styles.toggleHighlight}>
                    {mode === 'signin' ? 'Sign Up' : 'Sign In'}
                  </Text>
                </Text>
              </TouchableOpacity>

              {/* Benefits */}
              {mode === 'signup' && (
                <View style={styles.benefits}>
                  {[
                    'Save all your visualization results',
                    'Access from any device',
                    'Track your render history',
                  ].map((benefit, idx) => (
                    <View key={idx} style={styles.benefitRow}>
                      <View style={styles.benefitDot} />
                      <Text style={styles.benefitText}>{benefit}</Text>
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  closeIcon: {
    fontSize: 14,
    color: colors.muted,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoMark: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.glow,
  },
  logoIcon: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
  },
  logoName: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 6,
    color: colors.creamMuted,
  },
  content: {},
  title: {
    ...typography.h2,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  inputFocused: {
    borderColor: colors.roseGold,
    backgroundColor: 'rgba(183, 110, 121, 0.05)',
  },
  input: {
    color: colors.cream,
    fontSize: 16,
    paddingVertical: spacing.md,
  },
  submitButton: {
    borderRadius: radius.full,
    overflow: 'hidden',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    ...shadows.glow,
  },
  submitGradient: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.muted,
  },
  toggleButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
  toggleText: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  toggleHighlight: {
    color: colors.roseGold,
    fontWeight: '600',
  },
  benefits: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  benefitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.roseGold,
  },
  benefitText: {
    ...typography.bodySmall,
    color: colors.creamMuted,
  },
});
