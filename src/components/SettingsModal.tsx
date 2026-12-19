import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  AlertTriangle,
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Radio,
  RotateCcw,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Vibrate,
  Volume2,
  X,
  Zap,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { INITIAL_VEND_ITEMS, INITIAL_WORLD_TIMERS } from '../constants/gtData';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../constants/theme';
import { AppSettings } from '../types';
import {
  ADVANCE_WARNING_MINUTES,
  cancelAllScheduledAlertsAsync,
  getActiveScheduledNotificationsCountAsync,
  getNotificationPermissionStatusAsync,
  registerForPushNotificationsAsync,
  scheduleCustomNotification,
  sendTestNotification,
} from '../utils/notifications';

export const ASYNC_SETTINGS_KEY = '@xycui_app_settings';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  harvestReadyAlert: true,
  advanceWarningAlert: true,
  eventAlerts: true,
  soundEnabled: true,
  vibrationEnabled: true,
};

export interface SettingsModalProps {
  visible?: boolean;
  onClose?: () => void;
  isScreen?: boolean;
}

export default function SettingsModal({
  visible = true,
  onClose,
  isScreen = false,
}: SettingsModalProps) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [permissionStatus, setPermissionStatus] = useState<string>('checking');
  const [isGranted, setIsGranted] = useState<boolean>(false);
  const [isRequesting, setIsRequesting] = useState<boolean>(false);
  const [testNotificationSent, setTestNotificationSent] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Custom Notification Tester State
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customBody, setCustomBody] = useState<string>('');
  const [customChannel, setCustomChannel] = useState<'farm-timers' | 'event-alerts'>('farm-timers');
  const [delayPreset, setDelayPreset] = useState<'5s' | '30s' | '5m' | '1h' | 'custom'>('5s');
  const [customSecondsInput, setCustomSecondsInput] = useState<string>('10');
  const [scheduledAlertsCount, setScheduledAlertsCount] = useState<number>(0);
  const [isSchedulingCustom, setIsSchedulingCustom] = useState<boolean>(false);

  const checkPermission = async () => {
    const perm = await getNotificationPermissionStatusAsync();
    setPermissionStatus(perm.status);
    setIsGranted(perm.granted);
  };

  const refreshScheduledAlertsCount = async () => {
    try {
      const count = await getActiveScheduledNotificationsCountAsync();
      setScheduledAlertsCount(count);
    } catch {
      // ignore
    }
  };

  // Load persisted settings, permissions, and active scheduled alerts on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        const storedSettings = await AsyncStorage.getItem(ASYNC_SETTINGS_KEY);
        if (storedSettings) {
          setSettings(JSON.parse(storedSettings));
        }
      } catch {
        // use defaults
      }

      await checkPermission();
      await refreshScheduledAlertsCount();
    }

    loadInitialData();
  }, []);

  const getSelectedDelaySeconds = (): number => {
    switch (delayPreset) {
      case '5s':
        return 5;
      case '30s':
        return 30;
      case '5m':
        return 300;
      case '1h':
        return 3600;
      case 'custom': {
        const parsed = parseInt(customSecondsInput, 10);
        return isNaN(parsed) || parsed < 1 ? 10 : parsed;
      }
      default:
        return 5;
    }
  };

  const handleRequestPermissions = async () => {
    setIsRequesting(true);
    setFeedbackMessage(null);
    try {
      const granted = await registerForPushNotificationsAsync();
      setIsGranted(granted);
      setPermissionStatus(granted ? 'granted' : 'denied');
      if (granted) {
        setFeedbackMessage('System notifications enabled & Android channels initialized!');
      } else {
        setFeedbackMessage(
          Platform.OS === 'web'
            ? 'Web push requires browser notification permission.'
            : 'Notification permissions were not granted by the system.'
        );
      }
    } catch (err: unknown) {
      setFeedbackMessage('Error configuring notification channels: ' + String(err));
    } finally {
      setIsRequesting(false);
    }
  };

  const handleSendTestNotification = async () => {
    try {
      setTestNotificationSent(true);
      setFeedbackMessage('🌱 Test notification dispatched! Triggering in 2 seconds...');
      await sendTestNotification();
      await refreshScheduledAlertsCount();
      setTimeout(() => {
        setTestNotificationSent(false);
        refreshScheduledAlertsCount();
      }, 4000);
    } catch (err: unknown) {
      setFeedbackMessage('Failed to schedule test alert: ' + String(err));
    }
  };

  const handleScheduleCustomAlert = async () => {
    setIsSchedulingCustom(true);
    setFeedbackMessage(null);
    try {
      // 1. Verify notification permission (prompt user if not granted)
      let currentGranted = isGranted;
      if (!currentGranted) {
        const granted = await registerForPushNotificationsAsync();
        setIsGranted(granted);
        setPermissionStatus(granted ? 'granted' : 'denied');
        currentGranted = granted;
        if (!granted && Platform.OS !== 'web') {
          setFeedbackMessage('System notification permission is required to schedule alerts.');
          setIsSchedulingCustom(false);
          return;
        }
      }

      const delaySeconds = getSelectedDelaySeconds();
      const finalTitle = customTitle.trim() || '🌱 [WORLD_NAME] Harvest Ready!';
      const finalBody =
        customBody.trim() || 'Trees are fully grown. Prepare Harvester of Sorrow.';

      // 2. Schedule custom alert
      await scheduleCustomNotification({
        title: finalTitle,
        body: finalBody,
        delaySeconds,
        channelId: customChannel,
        data: {
          type: 'CUSTOM_TEST_ALERT',
          channel: customChannel,
          scheduledAt: Date.now(),
        },
      });

      // 3. Display in-app confirmation toast
      setFeedbackMessage(`[✓ Alert Queued for ${delaySeconds} seconds from now]`);

      // 4. Refresh active counter
      await refreshScheduledAlertsCount();
    } catch (err: unknown) {
      setFeedbackMessage('Failed to schedule custom alert: ' + String(err));
    } finally {
      setIsSchedulingCustom(false);
    }
  };

  const handleCancelAllScheduled = async () => {
    try {
      if (Platform.OS !== 'web') {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
      await cancelAllScheduledAlertsAsync();
      setScheduledAlertsCount(0);
      setFeedbackMessage('[✓ All scheduled alerts cancelled]');
    } catch (err: unknown) {
      setFeedbackMessage('Failed to cancel scheduled alerts: ' + String(err));
    }
  };

  const updateSetting = async <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    try {
      await AsyncStorage.setItem(ASYNC_SETTINGS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleResetDemoData = async () => {
    try {
      await AsyncStorage.setItem('@xycui_world_timers', JSON.stringify(INITIAL_WORLD_TIMERS));
      await AsyncStorage.setItem('@xycui_vend_stock', JSON.stringify(INITIAL_VEND_ITEMS));
      setFeedbackMessage('✓ World timers & Vend stock successfully reset to defaults.');
    } catch {
      setFeedbackMessage('Failed to reset demo data.');
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (isScreen) {
      router.back();
    }
  };

  const modalBody = (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Settings size={18} color={COLORS.goldActive} />
          <Text style={styles.headerTitle}>[xycui] // SYSTEM SETTINGS</Text>
        </View>
        <Pressable
          onPress={handleClose}
          style={({ pressed }) => [
            styles.closeButton,
            pressed && { opacity: 0.7 },
          ]}
          accessibilityLabel="Close Settings"
          accessibilityRole="button"
        >
          <X size={18} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Feedback Message Banner */}
        {feedbackMessage && (
          <View style={styles.feedbackBanner}>
            <Radio size={14} color={COLORS.cyan} />
            <Text style={styles.feedbackText}>{feedbackMessage}</Text>
          </View>
        )}

        {/* Section 1: System Notification Permissions & Channels */}
        <View style={SHARED_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <BellRing size={16} color={COLORS.goldActive} />
            <Text style={SHARED_STYLES.sectionLabel}>[ SYSTEM NOTIFICATIONS & PERMISSIONS ]</Text>
          </View>

          {/* Current Status Badge */}
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Runtime Permission Status:</Text>
            <View
              style={[
                styles.badge,
                isGranted ? styles.badgeGranted : styles.badgePending,
              ]}
            >
              {isGranted ? (
                <CheckCircle2 size={12} color={COLORS.greenSurplus} />
              ) : (
                <AlertTriangle size={12} color={COLORS.textGold} />
              )}
              <Text
                style={[
                  styles.badgeText,
                  isGranted ? styles.badgeTextGranted : styles.badgeTextPending,
                ]}
              >
                {permissionStatus.toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Platform Info */}
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Active Engine Platform:</Text>
            <Text style={styles.infoVal}>
              {Platform.OS.toUpperCase()} {Platform.OS === 'android' ? '(API 34+ Channels)' : ''}
            </Text>
          </View>

          {/* Permission Request CTA Button */}
          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              isGranted && styles.actionButtonSuccess,
              pressed && { opacity: 0.8 },
            ]}
            onPress={handleRequestPermissions}
            disabled={isRequesting}
          >
            {isRequesting ? (
              <ActivityIndicator size="small" color={COLORS.goldActive} />
            ) : (
              <ShieldCheck size={16} color={isGranted ? COLORS.greenSurplus : COLORS.goldActive} />
            )}
            <Text
              style={[
                styles.actionButtonText,
                isGranted && { color: COLORS.greenSurplus },
              ]}
            >
              {isGranted ? 'PERMISSIONS CONFIGURED & ACTIVE' : 'REQUEST SYSTEM PERMISSIONS'}
            </Text>
          </Pressable>

          {/* Test Notification Button */}
          <Pressable
            style={({ pressed }) => [
              styles.testButton,
              testNotificationSent && styles.testButtonActive,
              pressed && { opacity: 0.8 },
            ]}
            onPress={handleSendTestNotification}
          >
            <Bell size={15} color={COLORS.cyan} />
            <Text style={styles.testButtonText}>
              {testNotificationSent ? 'DISPATCHED! CHECK SYSTEM TRAY' : 'SEND TEST HARVEST ALERT (2s)'}
            </Text>
          </Pressable>
        </View>

        {/* Section 2: Android Channels Registry */}
        <View style={SHARED_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <Smartphone size={16} color={COLORS.cyan} />
            <Text style={SHARED_STYLES.sectionLabel}>[ NOTIFICATION CHANNELS CONFIGURATION ]</Text>
          </View>

          <View style={styles.channelItem}>
            <View style={styles.channelHeader}>
              <View style={[styles.channelDot, { backgroundColor: COLORS.gold }]} />
              <Text style={styles.channelTitle}>farm-timers</Text>
              <View style={styles.channelBadge}>
                <Text style={styles.channelBadgeText}>HIGH IMPORTANCE</Text>
              </View>
            </View>
            <Text style={styles.channelDesc}>
              Farm Harvest Timers • Vibration pattern [0, 250, 250, 250] • Gold LED (#FFC83B) • Audio (gt_harvest.wav)
            </Text>
          </View>

          <View style={[styles.channelItem, { borderBottomWidth: 0 }]}>
            <View style={styles.channelHeader}>
              <View style={[styles.channelDot, { backgroundColor: COLORS.cyan }]} />
              <Text style={styles.channelTitle}>event-alerts</Text>
              <View style={styles.channelBadge}>
                <Text style={styles.channelBadgeText}>DEFAULT IMPORTANCE</Text>
              </View>
            </View>
            <Text style={styles.channelDesc}>
              Comet & Role Day Alerts • Cyan LED (#00E5FF)
            </Text>
          </View>
        </View>

        {/* Section 2.5: Custom Notification Tester */}
        <View style={SHARED_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <Zap size={16} color={COLORS.cyan} />
            <Text style={SHARED_STYLES.sectionLabel}>[ CUSTOM NOTIFICATION TESTER ]</Text>
          </View>

          {/* Alert Title Input */}
          <Text style={styles.inputFieldLabel}>ALERT TITLE</Text>
          <TextInput
            style={styles.inputSlot}
            placeholder="🌱 [WORLD_NAME] Harvest Ready!"
            placeholderTextColor={COLORS.textDim}
            value={customTitle}
            onChangeText={setCustomTitle}
          />

          {/* Alert Message Body Input */}
          <Text style={styles.inputFieldLabel}>ALERT MESSAGE BODY</Text>
          <TextInput
            style={[styles.inputSlot, styles.inputSlotMultiline]}
            placeholder="Trees are fully grown. Prepare Harvester of Sorrow."
            placeholderTextColor={COLORS.textDim}
            value={customBody}
            onChangeText={setCustomBody}
            multiline
            numberOfLines={2}
          />

          {/* Channel Selector (Segmented Pill) */}
          <Text style={styles.inputFieldLabel}>CHANNEL SELECTOR</Text>
          <View style={styles.channelPillsRow}>
            <Pressable
              style={({ pressed }) => [
                styles.channelPill,
                customChannel === 'farm-timers' && styles.channelPillActiveFarm,
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => setCustomChannel('farm-timers')}
            >
              <View style={styles.rowInline}>
                <View style={[styles.channelDot, { backgroundColor: COLORS.gold }]} />
                <Text
                  style={[
                    styles.channelPillText,
                    customChannel === 'farm-timers' && styles.channelPillTextActiveFarm,
                  ]}
                >
                  [ farm-timers ]
                </Text>
              </View>
              <Text style={styles.channelPillSub}>High Priority, Gold LED</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.channelPill,
                customChannel === 'event-alerts' && styles.channelPillActiveEvent,
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => setCustomChannel('event-alerts')}
            >
              <View style={styles.rowInline}>
                <View style={[styles.channelDot, { backgroundColor: COLORS.cyan }]} />
                <Text
                  style={[
                    styles.channelPillText,
                    customChannel === 'event-alerts' && styles.channelPillTextActiveEvent,
                  ]}
                >
                  [ event-alerts ]
                </Text>
              </View>
              <Text style={styles.channelPillSub}>Default Priority, Cyan LED</Text>
            </Pressable>
          </View>

          {/* Timing Delay Quick-Pills */}
          <Text style={styles.inputFieldLabel}>TIMING DELAY QUICK-PILLS</Text>
          <View style={styles.delayPillsRow}>
            {(
              [
                { label: '[ 5 SEC ]', value: '5s' },
                { label: '[ 30 SEC ]', value: '30s' },
                { label: '[ 5 MIN ]', value: '5m' },
                { label: '[ 1 HOUR ]', value: '1h' },
                { label: '[ CUSTOM SEC ]', value: 'custom' },
              ] as const
            ).map((item) => {
              const active = delayPreset === item.value;
              return (
                <Pressable
                  key={item.value}
                  style={({ pressed }) => [
                    styles.delayPill,
                    active && styles.delayPillActive,
                    pressed && { opacity: 0.8 },
                  ]}
                  onPress={() => setDelayPreset(item.value)}
                >
                  <Text
                    style={[
                      styles.delayPillText,
                      active && styles.delayPillTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Optional Custom Seconds Input if CUSTOM SEC is active */}
          {delayPreset === 'custom' && (
            <View style={styles.customDelayContainer}>
              <Text style={styles.customDelayLabel}>ENTER SECONDS:</Text>
              <TextInput
                style={[styles.inputSlot, styles.customDelayInput]}
                placeholder="e.g. 15"
                placeholderTextColor={COLORS.textDim}
                keyboardType="numeric"
                value={customSecondsInput}
                onChangeText={setCustomSecondsInput}
              />
            </View>
          )}

          {/* Trigger Action Button */}
          <Pressable
            style={({ pressed }) => [
              styles.scheduleCustomButton,
              pressed && { opacity: 0.8 },
            ]}
            onPress={handleScheduleCustomAlert}
            disabled={isSchedulingCustom}
          >
            {isSchedulingCustom ? (
              <ActivityIndicator size="small" color="#00E5FF" />
            ) : (
              <Zap size={16} color="#00E5FF" />
            )}
            <Text style={styles.scheduleCustomButtonText}>⚡ SCHEDULE CUSTOM ALERT</Text>
          </Pressable>

          {/* Active Scheduled Alerts Counter */}
          <View style={styles.activeScheduledRow}>
            <Text style={styles.activeScheduledText}>
              Active Scheduled Alerts: <Text style={styles.activeScheduledCount}>{scheduledAlertsCount}</Text>
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.cancelAllButton,
                pressed && { opacity: 0.7 },
              ]}
              onPress={handleCancelAllScheduled}
            >
              <Trash2 size={12} color={COLORS.danger} />
              <Text style={styles.cancelAllButtonText}>[ CANCEL ALL ]</Text>
            </Pressable>
          </View>
        </View>

        {/* Section 3: Harvest Reminders & Timer Preferences */}
        <View style={SHARED_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <Clock size={16} color={COLORS.goldActive} />
            <Text style={SHARED_STYLES.sectionLabel}>[ HARVEST REMINDERS & PREFERENCES ]</Text>
          </View>

          {/* Master Notifications Toggle */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextContainer}>
              <Text style={styles.toggleLabel}>Enable All Notifications</Text>
              <Text style={styles.toggleSubtext}>Master switch for foreground and scheduled alerts</Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(val) => updateSetting('notificationsEnabled', val)}
              trackColor={{ false: COLORS.slotBorder, true: COLORS.badgePrimaryBg }}
              thumbColor={settings.notificationsEnabled ? COLORS.goldActive : COLORS.textDim}
            />
          </View>

          {/* Harvest Ready Alerts */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextContainer}>
              <Text style={styles.toggleLabel}>Harvest Ready Alerts</Text>
              <Text style={styles.toggleSubtext}>Notify immediately when trees reach 100% maturity</Text>
            </View>
            <Switch
              value={settings.harvestReadyAlert}
              onValueChange={(val) => updateSetting('harvestReadyAlert', val)}
              disabled={!settings.notificationsEnabled}
              trackColor={{ false: COLORS.slotBorder, true: COLORS.badgePrimaryBg }}
              thumbColor={settings.harvestReadyAlert ? COLORS.goldActive : COLORS.textDim}
            />
          </View>

          {/* 15-Minute Advance Warning */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextContainer}>
              <Text style={styles.toggleLabel}>{ADVANCE_WARNING_MINUTES}m Early Harvest Warning</Text>
              <Text style={styles.toggleSubtext}>Notify before trees finish to prep fuel & empty bags</Text>
            </View>
            <Switch
              value={settings.advanceWarningAlert}
              onValueChange={(val) => updateSetting('advanceWarningAlert', val)}
              disabled={!settings.notificationsEnabled}
              trackColor={{ false: COLORS.slotBorder, true: COLORS.badgePrimaryBg }}
              thumbColor={settings.advanceWarningAlert ? COLORS.goldActive : COLORS.textDim}
            />
          </View>

          {/* Sound & Vibration */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextContainer}>
              <View style={styles.rowInline}>
                <Volume2 size={14} color={COLORS.textGold} />
                <Text style={styles.toggleLabel}>Alert Sound</Text>
              </View>
              <Text style={styles.toggleSubtext}>Play standard chime on notification receipt</Text>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={(val) => updateSetting('soundEnabled', val)}
              disabled={!settings.notificationsEnabled}
              trackColor={{ false: COLORS.slotBorder, true: COLORS.badgePrimaryBg }}
              thumbColor={settings.soundEnabled ? COLORS.goldActive : COLORS.textDim}
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleTextContainer}>
              <View style={styles.rowInline}>
                <Vibrate size={14} color={COLORS.cyan} />
                <Text style={styles.toggleLabel}>Haptic Vibration</Text>
              </View>
              <Text style={styles.toggleSubtext}>Trigger multi-pulse vibration pattern on device</Text>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={(val) => updateSetting('vibrationEnabled', val)}
              disabled={!settings.notificationsEnabled}
              trackColor={{ false: COLORS.slotBorder, true: COLORS.badgePrimaryBg }}
              thumbColor={settings.vibrationEnabled ? COLORS.goldActive : COLORS.textDim}
            />
          </View>
        </View>

        {/* Section 4: Event & Role Day Alerts */}
        <View style={SHARED_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <Sparkles size={16} color={COLORS.cyan} />
            <Text style={SHARED_STYLES.sectionLabel}>[ EVENT TRACKER ALERTS ]</Text>
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleTextContainer}>
              <Text style={styles.toggleLabel}>Comet & Role Rotation Alerts</Text>
              <Text style={styles.toggleSubtext}>Notify on 6-day cycle role shifts and Comet drop hours</Text>
            </View>
            <Switch
              value={settings.eventAlerts}
              onValueChange={(val) => updateSetting('eventAlerts', val)}
              disabled={!settings.notificationsEnabled}
              trackColor={{ false: COLORS.slotBorder, true: COLORS.badgePrimaryBg }}
              thumbColor={settings.eventAlerts ? COLORS.cyan : COLORS.textDim}
            />
          </View>
        </View>

        {/* Section 5: Data & Reset Tools */}
        <View style={SHARED_STYLES.card}>
          <Text style={SHARED_STYLES.sectionLabel}>[ DATA & STORAGE MANAGEMENT ]</Text>

          <Pressable
            style={({ pressed }) => [
              styles.resetButton,
              pressed && { opacity: 0.8 },
            ]}
            onPress={handleResetDemoData}
          >
            <RotateCcw size={15} color={COLORS.goldActive} />
            <Text style={styles.resetButtonText}>RESET DEMO WORLD TIMERS & VEND STOCK</Text>
          </Pressable>
        </View>

        {/* Section 6: Architecture / Ban-Safe Notice */}
        <View style={styles.banSafeNotice}>
          <ShieldCheck size={16} color={COLORS.badgePrimaryText} />
          <Text style={styles.banSafeNoticeText}>
            100% Ban-Safe: Zero game client injection, zero credentials required. All notifications are
            scheduled locally via Expo Notifications without external tracking.
          </Text>
        </View>
      </ScrollView>
    </View>
  );

  // If used as a standalone modal dialog
  if (!isScreen) {
    return (
      <Modal
        visible={visible}
        transparent={false}
        animationType="slide"
        onRequestClose={handleClose}
      >
        {modalBody}
      </Modal>
    );
  }

  // If used as a routed screen
  return modalBody;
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
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.cyan,
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  feedbackText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.cyan,
    fontWeight: '600',
    flex: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slotBorder,
  },
  statusLabel: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
  },
  badgeGranted: {
    backgroundColor: COLORS.badgeSurplusBg,
    borderColor: COLORS.badgeSurplusBorder,
  },
  badgePending: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderColor: COLORS.badgePrimaryBorder,
  },
  badgeText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  badgeTextGranted: {
    color: COLORS.greenSurplus,
  },
  badgeTextPending: {
    color: COLORS.textGold,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    color: COLORS.text,
  },
  actionButton: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  actionButtonSuccess: {
    borderColor: COLORS.greenSurplus,
  },
  actionButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.8,
  },
  testButton: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.cyan,
    borderRadius: 6,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  testButtonActive: {
    backgroundColor: '#0E283E',
  },
  testButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.cyan,
    letterSpacing: 0.6,
  },
  channelItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slotBorder,
  },
  channelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  channelDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  channelTitle: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  channelBadge: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 'auto',
  },
  channelBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  channelDesc: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textDim,
    lineHeight: 14,
  },
  inputFieldLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  inputSlot: {
    backgroundColor: '#061625',
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.text,
    marginBottom: 12,
  },
  inputSlotMultiline: {
    minHeight: 52,
    textAlignVertical: 'top',
  },
  channelPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  channelPill: {
    flex: 1,
    backgroundColor: '#061625',
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  channelPillActiveFarm: {
    borderColor: COLORS.gold,
    borderTopColor: COLORS.gold,
    borderLeftColor: COLORS.gold,
    borderBottomColor: COLORS.gold,
    borderRightColor: COLORS.gold,
    backgroundColor: '#10273F',
  },
  channelPillActiveEvent: {
    borderColor: COLORS.cyan,
    borderTopColor: COLORS.cyan,
    borderLeftColor: COLORS.cyan,
    borderBottomColor: COLORS.cyan,
    borderRightColor: COLORS.cyan,
    backgroundColor: '#10273F',
  },
  channelPillText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  channelPillTextActiveFarm: {
    color: COLORS.gold,
  },
  channelPillTextActiveEvent: {
    color: COLORS.cyan,
  },
  channelPillSub: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
  },
  delayPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  delayPill: {
    backgroundColor: '#061625',
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  delayPillActive: {
    borderColor: COLORS.cyan,
    borderTopColor: COLORS.cyan,
    borderLeftColor: COLORS.cyan,
    borderBottomColor: COLORS.cyan,
    borderRightColor: COLORS.cyan,
    backgroundColor: '#10273F',
  },
  delayPillText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.6,
  },
  delayPillTextActive: {
    color: COLORS.cyan,
  },
  customDelayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  customDelayLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  customDelayInput: {
    flex: 1,
    marginBottom: 0,
    paddingVertical: 6,
  },
  scheduleCustomButton: {
    backgroundColor: '#10273F',
    borderWidth: 1.5,
    borderColor: '#00E5FF',
    borderRadius: 6,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    marginBottom: 12,
  },
  scheduleCustomButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '900',
    color: '#00E5FF',
    letterSpacing: 0.8,
  },
  activeScheduledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#061625',
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  activeScheduledText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  activeScheduledCount: {
    color: COLORS.gold,
    fontWeight: '900',
  },
  cancelAllButton: {
    backgroundColor: '#261215',
    borderWidth: 1,
    borderColor: COLORS.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cancelAllButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.danger,
    letterSpacing: 0.6,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slotBorder,
  },
  toggleTextContainer: {
    flex: 1,
    paddingRight: 12,
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toggleLabel: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  toggleSubtext: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textDim,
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
    borderRadius: 6,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  resetButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.8,
  },
  banSafeNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    borderRadius: 6,
    padding: 12,
    marginTop: 6,
    marginBottom: 16,
  },
  banSafeNoticeText: {
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.badgePrimaryText,
    lineHeight: 14,
  },
});
