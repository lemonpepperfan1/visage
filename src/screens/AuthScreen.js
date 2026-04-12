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
import { colors, spacing, radius, shadows } from '../constants/theme';
import { signInWithEmail, signUpWithEmail } from '../services/supabase';

export default function AuthScreen({ navigation, route }) {
  const { onAuthenticated } = route.params || {};
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focused, setFocused] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 55, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleAuth = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Fill in all fields', 'Email and password are required.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password too short', 'Must be at least 6 characters.');
      return;
    }
    setIsLoading(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email.trim().toLowerCase(), password);
        Alert.alert('Account created!', 'Check your email to confirm your account.', [{
          text: 'Continue',
          onPress: () => { onAuthenticated?.(); navigation.goBack(); },
        }]);
      } else {
        await signInWithEmail(email.trim().toLowerCase(), password);
        onAuthenticated?.();
        navigation.goBack();
      }
    } catch (error) {
      const msg = error.message?.includes('Invalid login') ? 'Wrong email or password.'
        : error.message?.includes('already registered') ? 'Account exists. Try signing in.'
        : error.message || 'Something went wrong.';
      Alert.alert(mode === 'signup' ? 'Sign Up Failed' : 'Sign In Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const rise = ({ opacity: fadeAnim, transform: [{ translateY: slideAnim }] });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.orb} />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.topBar}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Logo */}
            <Animated.View style={[styles.logoSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <LinearGradient colors={colors.gradientPurplePink} style={styles.logoMark}>
                <Text style={styles.logoV}>V</Text>
              </LinearGradient>
              <Text style={styles.wordmark}>VISAGE</Text>
            </Animated.View>

            {/* Form */}
            <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.formTitle}>
                {mode === 'signup' ? 'Create account' : 'Welcome back'}
              </Text>
              <Text style={styles.formSub}>
                {mode === 'signup'
                  ? 'Save results and access your subscription'
                  : 'Sign in to access your saved results'}
              </Text>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>EMAIL</Text>
                <View style={[styles.fieldWrap, focused === 'email' && styles.fieldFocused]}>
                  <TextInput
                    style={styles.fieldInput}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    returnKeyType="next"
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>PASSWORD</Text>
                <View style={[styles.fieldWrap, focused === 'password' && styles.fieldFocused]}>
                  <TextInput
                    style={styles.fieldInput}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    secureTextEntry
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    returnKeyType="done"
                    onSubmitEditing={handleAuth}
                  />
                </View>
              </View>

              {/* Submit */}
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleAuth}
                disabled={isLoading}
                activeOpacity={0.88}
              >
                <LinearGradient
                  colors={colors.gradientPurplePink}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={styles.submitGrad}
                >
                  {isLoading
                    ? <ActivityIndicator color={colors.white} size="small" />
                    : <Text style={styles.submitText}>{mode === 'signup' ? 'Create Account' : 'Sign In'}</Text>
                  }
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Toggle */}
              <TouchableOpacity onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')} style={styles.toggleBtn}>
                <Text style={styles.toggleText}>
                  {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
                  <Text style={styles.toggleHighlight}>
                    {mode === 'signin' ? 'Sign Up' : 'Sign In'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  orb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(139,92,246,0.12)',
    top: -60,
    left: -60,
  },
  safeArea: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl },
  topBar: { paddingTop: spacing.sm, paddingBottom: spacing.md, alignItems: 'flex-end' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  closeIcon: { fontSize: 14, color: colors.textMuted },

  // Logo
  logoSection: { alignItems: 'center', marginBottom: spacing.xxl, gap: spacing.md },
  logoMark: {
    width: 60, height: 60, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.purpleGlow,
  },
  logoV: { fontSize: 28, fontWeight: '800', color: colors.white },
  wordmark: { fontSize: 12, fontWeight: '800', letterSpacing: 6, color: 'rgba(255,255,255,0.5)' },

  // Form
  form: { gap: spacing.lg },
  formTitle: { fontSize: 30, fontWeight: '800', color: colors.white, letterSpacing: -0.8 },
  formSub: { fontSize: 14, color: colors.textMuted, marginTop: -spacing.sm },

  // Fields
  fieldGroup: { gap: spacing.sm },
  fieldLabel: {
    fontSize: 11, fontWeight: '700', letterSpacing: 2,
    color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase',
  },
  fieldWrap: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: radius.lg,
    backgroundColor: colors.glass,
    paddingHorizontal: spacing.md,
  },
  fieldFocused: {
    borderColor: 'rgba(139,92,246,0.6)',
    backgroundColor: 'rgba(139,92,246,0.06)',
  },
  fieldInput: { color: colors.white, fontSize: 16, paddingVertical: spacing.md },

  // Submit
  submitBtn: { borderRadius: radius.full, overflow: 'hidden', ...shadows.purpleGlow },
  submitGrad: { paddingVertical: spacing.lg, alignItems: 'center' },
  submitText: { fontSize: 16, fontWeight: '800', color: colors.white },

  // Divider
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  dividerText: { fontSize: 12, color: colors.textFaint },

  // Toggle
  toggleBtn: { alignItems: 'center', paddingVertical: spacing.sm },
  toggleText: { fontSize: 14, color: colors.textMuted },
  toggleHighlight: { color: colors.purpleLight, fontWeight: '700' },
});
