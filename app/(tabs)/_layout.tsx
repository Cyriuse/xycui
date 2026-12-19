import React from 'react';
import { Tabs, router } from 'expo-router';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import {
  Sprout,
  Hammer,
  Activity,
  CalendarDays,
  ShieldCheck,
  Terminal,
  Settings,
} from 'lucide-react-native';
import { COLORS, MONO_FONT } from '../../src/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: COLORS.tabBarBg,
          borderBottomWidth: 2,
          borderBottomColor: COLORS.tabBarBorder,
          elevation: 0,
          shadowOpacity: 0,
          height: Platform.OS === 'ios' ? 96 : 56,
        },
        headerTitle: () => (
          <View style={styles.headerLeftContainer}>
            <View style={styles.headerLogoBadge}>
              <Terminal size={14} color={COLORS.badgePrimaryText} />
            </View>
            <View>
              <Text style={styles.headerBrandText}>[xycui]</Text>
              <Text style={styles.headerSubText}>GROWTOPIA COMPANION SUITE</Text>
            </View>
          </View>
        ),
        headerRight: () => (
          <View style={styles.headerRightContainer}>
            <Pressable
              onPress={() => router.push('/settings' as any)}
              style={({ pressed }) => [
                styles.headerGearBtn,
                pressed && { opacity: 0.7 },
              ]}
              accessibilityLabel="Settings"
              accessibilityRole="button"
            >
              <Settings size={15} color={COLORS.goldActive} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/modal')}
              style={({ pressed }) => [
                styles.headerDisclaimerBtn,
                pressed && { opacity: 0.7 },
              ]}
              accessibilityLabel="Ban-Safe Info"
              accessibilityRole="button"
            >
              <ShieldCheck size={13} color={COLORS.badgePrimaryText} />
              <Text style={styles.headerDisclaimerText}>BAN-SAFE</Text>
            </Pressable>
          </View>
        ),
        tabBarStyle: {
          backgroundColor: COLORS.tabBarBg,
          borderTopWidth: 2,
          borderTopColor: COLORS.tabBarBorder,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarActiveTintColor: COLORS.tabBarActive,
        tabBarInactiveTintColor: COLORS.tabBarInactive,
        tabBarLabelStyle: {
          fontFamily: MONO_FONT,
          fontSize: 9,
          fontWeight: '800',
          letterSpacing: 0.8,
          textTransform: 'uppercase',
          marginTop: 3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Farms',
          tabBarIcon: ({ color, focused }) => (
            <Sprout size={20} color={focused ? COLORS.tabBarActive : COLORS.tabBarInactive} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="craft"
        options={{
          title: 'Craft',
          tabBarIcon: ({ color, focused }) => (
            <Hammer size={20} color={focused ? COLORS.tabBarActive : COLORS.tabBarInactive} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="sim"
        options={{
          title: 'Sim',
          tabBarIcon: ({ color, focused }) => (
            <Activity size={20} color={focused ? COLORS.tabBarActive : COLORS.tabBarInactive} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: 'Events',
          tabBarIcon: ({ color, focused }) => (
            <CalendarDays size={20} color={focused ? COLORS.tabBarActive : COLORS.tabBarInactive} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerLeftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLogoBadge: {
    backgroundColor: COLORS.badgePrimaryBg,
    padding: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
  },
  headerBrandText: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 1.2,
  },
  headerSubText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 14,
  },
  headerGearBtn: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    padding: 5,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerDisclaimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  headerDisclaimerText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.badgePrimaryText,
    letterSpacing: 0.6,
  },
});
