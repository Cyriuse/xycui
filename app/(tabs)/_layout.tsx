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
} from 'lucide-react-native';
import { COLORS, MONO_FONT } from '../../src/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: COLORS.bg,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
          elevation: 0,
          shadowOpacity: 0,
          height: Platform.OS === 'ios' ? 96 : 56,
        },
        headerTitle: () => (
          <View style={styles.headerLeftContainer}>
            <View style={styles.headerLogoBadge}>
              <Terminal size={14} color={COLORS.invertedText} />
            </View>
            <View>
              <Text style={styles.headerBrandText}>[xycui]</Text>
              <Text style={styles.headerSubText}>GROWTOPIA COMPANION SUITE</Text>
            </View>
          </View>
        ),
        headerRight: () => (
          <Pressable
            onPress={() => router.push('/modal')}
            style={({ pressed }) => [
              styles.headerDisclaimerBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <ShieldCheck size={13} color={COLORS.text} />
            <Text style={styles.headerDisclaimerText}>BAN-SAFE</Text>
          </Pressable>
        ),
        tabBarStyle: {
          backgroundColor: COLORS.bg,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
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
        tabBarActiveTintColor: COLORS.text,
        tabBarInactiveTintColor: COLORS.textDim,
        tabBarLabelStyle: {
          fontFamily: MONO_FONT,
          fontSize: 9,
          fontWeight: '700',
          letterSpacing: 0.6,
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
            <Sprout size={20} color={focused ? COLORS.text : COLORS.textDim} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="craft"
        options={{
          title: 'Craft',
          tabBarIcon: ({ color, focused }) => (
            <Hammer size={20} color={focused ? COLORS.text : COLORS.textDim} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="sim"
        options={{
          title: 'Sim',
          tabBarIcon: ({ color, focused }) => (
            <Activity size={20} color={focused ? COLORS.text : COLORS.textDim} strokeWidth={focused ? 2.4 : 1.8} />
          ),
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: 'Events',
          tabBarIcon: ({ color, focused }) => (
            <CalendarDays size={20} color={focused ? COLORS.text : COLORS.textDim} strokeWidth={focused ? 2.4 : 1.8} />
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
    backgroundColor: COLORS.invertedBg,
    padding: 4,
    borderRadius: 4,
  },
  headerBrandText: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 1.2,
  },
  headerSubText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '600',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
  headerDisclaimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginRight: 14,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  headerDisclaimerText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
});
