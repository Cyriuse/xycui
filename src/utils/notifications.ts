import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';
import { WorldTimer } from '../types';

export const ADVANCE_WARNING_MINUTES = 15;
export const ADVANCE_WARNING_MS = ADVANCE_WARNING_MINUTES * 60 * 1000; // 900,000 ms

// Configure foreground notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// In-memory registry of in-flight notification timeouts (for web and fallback)
const scheduledTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Request notification permissions and configure Android notification channels.
 */
export async function registerForPushNotificationsAsync(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  // Set up Android notification channels
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('farm-timers', {
      name: 'Farm Harvest Timers',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FFC83B',
      sound: 'gt_harvest.wav',
    });

    await Notifications.setNotificationChannelAsync('event-alerts', {
      name: 'Comet & Role Day Alerts',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#00E5FF',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

/**
 * Check current notification permission status.
 */
export async function getNotificationPermissionStatusAsync(): Promise<{
  granted: boolean;
  status: string;
}> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return {
        granted: Notification.permission === 'granted',
        status: Notification.permission,
      };
    }
    return {
      granted: false,
      status: 'unsupported',
    };
  }

  try {
    const perm = await Notifications.getPermissionsAsync();
    return {
      granted: perm.granted,
      status: perm.status,
    };
  } catch {
    return {
      granted: false,
      status: 'undetermined',
    };
  }
}

/**
 * Dispatch an immediate test notification after 2 seconds.
 */
export async function sendTestNotification() {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      setTimeout(() => {
        new Notification('🌱 [xycui] Harvest Ready!', {
          body: 'Your Laser Grid trees in WORLD_NAME are fully grown and ready to farm.',
        });
      }, 2000);
      return;
    }
    Alert.alert('🌱 [xycui] Harvest Ready!', 'Your Laser Grid trees in WORLD_NAME are fully grown and ready to farm.');
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌱 [xycui] Harvest Ready!',
      body: 'Your Laser Grid trees in WORLD_NAME are fully grown and ready to farm.',
      data: { type: 'HARVEST_ALERT' },
      sound: 'gt_harvest.wav',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      channelId: 'farm-timers',
    },
  });
}

export interface CustomNotificationOptions {
  title: string;
  body: string;
  delaySeconds: number;
  channelId?: 'farm-timers' | 'event-alerts' | string;
  data?: Record<string, unknown>;
}

/**
 * Schedule a custom notification with user-defined title, body, delay, channel, and payload.
 * Supports native Expo notifications and Web fallbacks.
 */
export async function scheduleCustomNotification(
  options: CustomNotificationOptions
): Promise<string> {
  const { title, body, delaySeconds, channelId = 'farm-timers', data } = options;
  const safeDelay = Math.max(1, Math.round(delaySeconds));
  const soundName = channelId === 'farm-timers' ? 'gt_harvest.wav' : 'default';

  if (Platform.OS === 'web') {
    const webId = `web_custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      const timeoutId = setTimeout(() => {
        try {
          new Notification(title, {
            body,
            data,
            tag: webId,
          });
        } catch {
          dispatchNotification(title, body);
        }
        scheduledTimeouts.delete(webId);
      }, safeDelay * 1000);

      scheduledTimeouts.set(webId, timeoutId);
      return webId;
    }

    const timeoutId = setTimeout(() => {
      dispatchNotification(title, body);
      scheduledTimeouts.delete(webId);
    }, safeDelay * 1000);

    scheduledTimeouts.set(webId, timeoutId);
    return webId;
  }

  // Ensure Android notification channels exist
  if (Platform.OS === 'android') {
    await registerForPushNotificationsAsync();
  }

  return await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: data || {},
      sound: soundName,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: safeDelay,
      channelId,
    },
  });
}

/**
 * Get count of active scheduled alerts across Native and Web.
 */
export async function getActiveScheduledNotificationsCountAsync(): Promise<number> {
  let count = 0;
  if (Platform.OS !== 'web') {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      count += scheduled.length;
    } catch {
      // ignore
    }
  }
  count += scheduledTimeouts.size;
  return count;
}

/**
 * Cancel all scheduled alerts across Native and Web.
 */
export async function cancelAllScheduledAlertsAsync(): Promise<void> {
  if (Platform.OS !== 'web') {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch {
      // ignore
    }
  }

  for (const timeoutId of scheduledTimeouts.values()) {
    clearTimeout(timeoutId);
  }
  scheduledTimeouts.clear();
}


/**
 * Fallback Web / In-app notification dispatcher.
 */
function dispatchNotification(title: string, body: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          tag: title,
        });
        return;
      } catch {
        // Fallback below
      }
    }
  }

  if (Platform.OS !== 'web') {
    Alert.alert(title, body);
  } else {
    console.log(`[Notification] ${title}: ${body}`);
  }
}

/**
 * Request notification permissions across Web and Native platforms.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'granted') {
          return true;
        }
        if (Notification.permission !== 'denied') {
          const result = await Notification.requestPermission();
          return result === 'granted';
        }
        return false;
      } catch {
        return false;
      }
    }
    return false;
  }

  return registerForPushNotificationsAsync();
}

/**
 * Schedule both ready and optional 15-minute advance harvest notifications for a world timer.
 */
export async function scheduleHarvestAlerts(
  timer: {
    id: string;
    name?: string;
    worldName?: string;
    cropName?: string;
    farmableName?: string;
    readyAt: number;
  },
  enableAdvanceWarning = true
): Promise<WorldTimer['alerts']> {
  const alerts: NonNullable<WorldTimer['alerts']> = {};
  const now = Date.now();
  const worldName = timer.name || timer.worldName || 'WORLD';
  const crop = timer.cropName || timer.farmableName || 'Crop';

  // 1. 15-Minute Advance Warning
  if (enableAdvanceWarning) {
    const advanceAlertTime = timer.readyAt - ADVANCE_WARNING_MS;
    const advanceDelayMs = advanceAlertTime - now;

    if (advanceDelayMs > 0) {
      const advanceSeconds = Math.max(1, Math.floor(advanceDelayMs / 1000));

      if (Platform.OS !== 'web') {
        try {
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: '⏳ Harvest Early Warning (15m)',
              body: `${worldName} (${crop}) will be ready to harvest in 15 minutes!`,
              data: { type: 'HARVEST_EARLY_WARNING', worldName, crop, timerId: timer.id },
              sound: 'gt_harvest.wav',
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: advanceSeconds,
              channelId: 'farm-timers',
            },
          });
          alerts.advanceNotificationId = id;
        } catch {
          // Fallback to in-memory timer
        }
      }

      if (!alerts.advanceNotificationId) {
        const advanceId = `adv_${timer.id}_${Date.now()}`;
        alerts.advanceNotificationId = advanceId;

        const timeoutId = setTimeout(() => {
          dispatchNotification(
            '⏳ Harvest Early Warning (15m)',
            `${worldName} (${crop}) will be ready to harvest in 15 minutes!`
          );
          scheduledTimeouts.delete(advanceId);
        }, advanceDelayMs);

        scheduledTimeouts.set(advanceId, timeoutId);
      }
    }
  }

  // 2. Ready to Harvest Alert
  const readyDelayMs = timer.readyAt - now;
  if (readyDelayMs > 0) {
    const readySeconds = Math.max(1, Math.floor(readyDelayMs / 1000));

    if (Platform.OS !== 'web') {
      try {
        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: '🌱 [xycui] Harvest Ready!',
            body: `${worldName} (${crop}) is fully grown and ready for harvest!`,
            data: { type: 'HARVEST_ALERT', worldName, crop, timerId: timer.id },
            sound: 'gt_harvest.wav',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: readySeconds,
            channelId: 'farm-timers',
          },
        });
        alerts.readyNotificationId = id;
      } catch {
        // Fallback to in-memory timer
      }
    }

    if (!alerts.readyNotificationId) {
      const readyId = `rdy_${timer.id}_${Date.now()}`;
      alerts.readyNotificationId = readyId;

      const timeoutId = setTimeout(() => {
        dispatchNotification(
          '🌱 Crop Ready to Harvest!',
          `${worldName} (${crop}) is fully grown and ready for harvest!`
        );
        scheduledTimeouts.delete(readyId);
      }, readyDelayMs);

      scheduledTimeouts.set(readyId, timeoutId);
    }
  }

  return alerts;
}

/**
 * Cancel scheduled notifications for a timer.
 */
export async function cancelHarvestAlerts(alerts?: WorldTimer['alerts']): Promise<void> {
  if (!alerts) return;

  if (alerts.advanceNotificationId) {
    if (Platform.OS !== 'web') {
      try {
        await Notifications.cancelScheduledNotificationAsync(alerts.advanceNotificationId);
      } catch {
        // ignore
      }
    }
    const timeout = scheduledTimeouts.get(alerts.advanceNotificationId);
    if (timeout) {
      clearTimeout(timeout);
      scheduledTimeouts.delete(alerts.advanceNotificationId);
    }
  }

  if (alerts.readyNotificationId) {
    if (Platform.OS !== 'web') {
      try {
        await Notifications.cancelScheduledNotificationAsync(alerts.readyNotificationId);
      } catch {
        // ignore
      }
    }
    const timeout = scheduledTimeouts.get(alerts.readyNotificationId);
    if (timeout) {
      clearTimeout(timeout);
      scheduledTimeouts.delete(alerts.readyNotificationId);
    }
  }
}

/**
 * Cancel or reschedule alerts for an existing timer when toggling 15-minute advance alert.
 */
export async function toggleTimerAdvanceAlert(
  timer: WorldTimer,
  currentlyEnabled: boolean
): Promise<WorldTimer> {
  // Cancel previous advance notification if any
  if (timer.alerts?.advanceNotificationId) {
    if (Platform.OS !== 'web') {
      try {
        await Notifications.cancelScheduledNotificationAsync(timer.alerts.advanceNotificationId);
      } catch {
        // ignore
      }
    }
    const timeout = scheduledTimeouts.get(timer.alerts.advanceNotificationId);
    if (timeout) {
      clearTimeout(timeout);
      scheduledTimeouts.delete(timer.alerts.advanceNotificationId);
    }
  }

  if (currentlyEnabled) {
    // Disable advance alert: clear advanceNotificationId
    return {
      ...timer,
      alerts: {
        ...timer.alerts,
        advanceNotificationId: undefined,
      },
    };
  } else {
    // Enable advance alert: schedule new one
    await registerForPushNotificationsAsync();
    const now = Date.now();
    const advanceAlertTime = timer.readyAt - ADVANCE_WARNING_MS;
    const advanceDelayMs = advanceAlertTime - now;

    let advanceNotificationId: string | undefined = undefined;
    const worldName = timer.name || timer.worldName || 'WORLD';
    const crop = timer.cropName || timer.farmableName || 'Crop';

    if (advanceDelayMs > 0) {
      const advanceSeconds = Math.max(1, Math.floor(advanceDelayMs / 1000));

      if (Platform.OS !== 'web') {
        try {
          advanceNotificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: '⏳ Harvest Early Warning (15m)',
              body: `${worldName} (${crop}) will be ready to harvest in 15 minutes!`,
              data: { type: 'HARVEST_EARLY_WARNING', worldName, crop, timerId: timer.id },
              sound: 'gt_harvest.wav',
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: advanceSeconds,
              channelId: 'farm-timers',
            },
          });
        } catch {
          // ignore
        }
      }

      if (!advanceNotificationId) {
        advanceNotificationId = `adv_${timer.id}_${Date.now()}`;
        const timeoutId = setTimeout(() => {
          dispatchNotification(
            '⏳ Harvest Early Warning (15m)',
            `${worldName} (${crop}) will be ready to harvest in 15 minutes!`
          );
          scheduledTimeouts.delete(advanceNotificationId!);
        }, advanceDelayMs);

        scheduledTimeouts.set(advanceNotificationId, timeoutId);
      }
    }

    return {
      ...timer,
      alerts: {
        ...timer.alerts,
        advanceNotificationId,
      },
    };
  }
}
