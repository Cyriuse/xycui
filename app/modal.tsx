import React from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ShieldAlert, X, RotateCcw, Terminal, CheckCircle2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../src/constants/theme';
import { INITIAL_WORLD_TIMERS, INITIAL_VEND_ITEMS } from '../src/constants/gtData';

export default function InfoModalScreen() {
  const handleResetDemoData = async () => {
    try {
      await AsyncStorage.setItem('@xycui_world_timers', JSON.stringify(INITIAL_WORLD_TIMERS));
      await AsyncStorage.setItem('@xycui_vend_stock', JSON.stringify(INITIAL_VEND_ITEMS));
      router.back();
    } catch {
      // ignore
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Terminal size={18} color={COLORS.goldActive} />
          <Text style={styles.headerTitle}>[xycui] // SYSTEM INFO</Text>
        </View>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <X size={18} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Ban-Safe Badge Banner */}
        <View style={styles.complianceCard}>
          <View style={styles.complianceHeader}>
            <ShieldAlert size={20} color={COLORS.badgePrimaryText} />
            <Text style={styles.complianceBadgeText}>100% BAN-SAFE UTILITY</Text>
          </View>
          <Text style={styles.complianceDescription}>
            xycui is a strictly standalone offline math, simulation, and timing companion. It has zero
            in-game client injection, zero packet hooking, and requires zero GrowID credentials. All
            simulation calculations, seed ratios, and timers execute locally in-memory.
          </Text>
        </View>

        {/* System Architecture */}
        <View style={SHARED_STYLES.card}>
          <Text style={SHARED_STYLES.sectionLabel}>[ ARCHITECTURE ]</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Framework:</Text>
            <Text style={styles.infoVal}>React Native 0.86 / Expo 57</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Routing:</Text>
            <Text style={styles.infoVal}>Expo Router File-Based</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Storage:</Text>
            <Text style={styles.infoVal}>AsyncStorage (Mobile & Web)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Design System:</Text>
            <Text style={styles.infoVal}>Growtopia Dialog Slate & Gold</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Platform Target:</Text>
            <Text style={styles.infoVal}>iOS, Android, Web (375x812)</Text>
          </View>
        </View>

        {/* Feature Highlights */}
        <View style={SHARED_STYLES.card}>
          <Text style={SHARED_STYLES.sectionLabel}>[ COMPANION SUITE MODULES ]</Text>
          
          <View style={styles.moduleItem}>
            <CheckCircle2 size={14} color={COLORS.goldActive} />
            <View style={styles.moduleTextContainer}>
              <Text style={styles.moduleTitle}>1. Farm Engine & Multi-World Timers</Text>
              <Text style={styles.moduleDesc}>Accurate seed returns, Harvester fuel math, ATOW, and live ticking timers.</Text>
            </View>
          </View>

          <View style={styles.moduleItem}>
            <CheckCircle2 size={14} color={COLORS.goldActive} />
            <View style={styles.moduleTextContainer}>
              <Text style={styles.moduleTitle}>2. Reverse Mass Craft & 3-Slot Book</Text>
              <Text style={styles.moduleDesc}>Step-by-step tree breakdown with seed loss buffer, Chem, Crystal, and Sewing recipes.</Text>
            </View>
          </View>

          <View style={styles.moduleItem}>
            <CheckCircle2 size={14} color={COLORS.goldActive} />
            <View style={styles.moduleTextContainer}>
              <Text style={styles.moduleTitle}>3. Interactive Simulator Suite</Text>
              <Text style={styles.moduleDesc}>Startopia academy solver and surgery malady mini-game simulator.</Text>
            </View>
          </View>

          <View style={styles.moduleItem}>
            <CheckCircle2 size={14} color={COLORS.goldActive} />
            <View style={styles.moduleTextContainer}>
              <Text style={styles.moduleTitle}>4. 12-Month Events & Role Tracker</Text>
              <Text style={styles.moduleDesc}>Early prep playbook, Comet countdown, and active 6-day Role cycle monitor.</Text>
            </View>
          </View>
        </View>

        {/* Reset State Button */}
        <Pressable
          style={({ pressed }) => [
            styles.resetButton,
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleResetDemoData}
        >
          <RotateCcw size={16} color={COLORS.goldActive} />
          <Text style={styles.resetButtonText}>RESET DEMO WORLD TIMERS & STOCK</Text>
        </Pressable>

        <Text style={styles.footerDisclaimer}>
          Growtopia is a registered trademark of Ubisoft Entertainment. xycui is an independent, non-commercial fan utility tool.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 1.1,
  },
  closeButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  complianceCard: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1.5,
    borderColor: COLORS.badgePrimaryBorder,
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
  },
  complianceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  complianceBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.badgePrimaryText,
    letterSpacing: 1.2,
  },
  complianceDescription: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.badgePrimaryText,
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slotBorder,
  },
  infoKey: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  infoVal: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.gold,
  },
  moduleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slotBorder,
  },
  moduleTextContainer: {
    flex: 1,
  },
  moduleTitle: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.gold,
    marginBottom: 2,
  },
  moduleDesc: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
    lineHeight: 14,
  },
  resetButton: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  resetButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.8,
  },
  footerDisclaimer: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    textAlign: 'center',
    lineHeight: 13,
  },
});
