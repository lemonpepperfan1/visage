import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius, shadows } from '../constants/theme';
import { PROCEDURES, CATEGORIES } from '../config/procedures';

const { width } = Dimensions.get('window');

const CATEGORY_DOT = {
  [CATEGORIES.FACE]: colors.purple,
  [CATEGORIES.BODY]: colors.pink,
};

const POPULARITY_COLOR = {
  'Most Popular': { bg: 'rgba(186,255,57,0.12)', text: colors.lime, border: 'rgba(186,255,57,0.25)' },
  'Trending': { bg: 'rgba(139,92,246,0.15)', text: colors.purpleLight, border: 'rgba(139,92,246,0.3)' },
  'Fan Favorite': { bg: 'rgba(236,72,153,0.12)', text: colors.pinkLight, border: 'rgba(236,72,153,0.25)' },
};

export default function ProcedureScreen({ navigation }) {
  const [selectedId, setSelectedId] = useState(null);
  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(headerAnim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }).start();
    Animated.sequence([
      Animated.delay(150),
      Animated.spring(listAnim, { toValue: 1, tension: 55, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSelect = (procedure) => {
    setSelectedId(procedure.id);
    setTimeout(() => navigation.navigate('Upload', { procedure }), 120);
  };

  const faceProcedures = PROCEDURES.filter(p => p.category === CATEGORIES.FACE);
  const bodyProcedures = PROCEDURES.filter(p => p.category === CATEGORIES.BODY);

  const renderRow = (procedure, index) => {
    const isSelected = selectedId === procedure.id;
    const dotColor = CATEGORY_DOT[procedure.category];
    const popStyle = POPULARITY_COLOR[procedure.popularityTag] || POPULARITY_COLOR['Trending'];

    return (
      <TouchableOpacity
        key={procedure.id}
        style={[styles.row, isSelected && styles.rowSelected]}
        onPress={() => handleSelect(procedure)}
        activeOpacity={0.75}
      >
        {/* Left: dot + icon */}
        <View style={styles.rowLeft}>
          <View style={[styles.rowIndex]}>
            <View style={[styles.categoryDot, { backgroundColor: dotColor }]} />
          </View>
          <View style={[styles.iconBox, { borderColor: dotColor + '33' }]}>
            <Text style={styles.iconText}>{procedure.icon}</Text>
          </View>
        </View>

        {/* Center: name + description */}
        <View style={styles.rowCenter}>
          <Text style={styles.rowName}>{procedure.name}</Text>
          <Text style={styles.rowDesc} numberOfLines={1}>{procedure.description}</Text>
        </View>

        {/* Right: popularity badge + chevron */}
        <View style={styles.rowRight}>
          <View style={[styles.popBadge, { backgroundColor: popStyle.bg, borderColor: popStyle.border }]}>
            <Text style={[styles.popText, { color: popStyle.text }]}>{procedure.popularityTag}</Text>
          </View>
          <Text style={[styles.chevron, isSelected && styles.chevronSelected]}>›</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const rise = (anim, y = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.header, rise(headerAnim, 12)]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Choose a procedure</Text>
            <Text style={styles.headerSub}>6 AI-powered transformations</Text>
          </View>
          <View style={{ width: 40 }} />
        </Animated.View>

        <Animated.ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          {...rise(listAnim, 24)}
        >
          {/* Face section */}
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionDot, { backgroundColor: colors.purple }]} />
            <Text style={styles.sectionTitle}>Face</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.trackList}>
            {faceProcedures.map((p, i) => renderRow(p, i))}
          </View>

          {/* Body section */}
          <View style={[styles.sectionHeader, { marginTop: spacing.xl }]}>
            <View style={[styles.sectionDot, { backgroundColor: colors.pink }]} />
            <Text style={styles.sectionTitle}>Body</Text>
            <View style={styles.sectionLine} />
          </View>

          <View style={styles.trackList}>
            {bodyProcedures.map((p, i) => renderRow(p, i))}
          </View>

          <View style={{ height: spacing.xxl }} />
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  safeArea: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 22, color: colors.white },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.white, letterSpacing: -0.3 },
  headerSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.5,
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },

  // Track list
  trackList: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },

  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  rowSelected: {
    backgroundColor: 'rgba(139,92,246,0.08)',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowIndex: {
    width: 12,
    alignItems: 'center',
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 22 },
  rowCenter: { flex: 1 },
  rowName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  rowDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  popBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  popText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  chevron: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.25)',
    fontWeight: '300',
    marginTop: -2,
  },
  chevronSelected: { color: colors.purpleLight },
});
