import { Platform, Alert } from 'react-native';
import { WorldTimer } from '../types';

export const ADVANCE_WARNING_MINUTES = 15;
export const ADVANCE_WARNING_MS = ADVANCE_WARNING_MINUTES * 60 * 1000; // 900,000 ms

// In-memory registry of in-flight notification timeouts
const scheduledTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Request notification permissions across Web and Native platforms.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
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
  return true;
}

/**
 * Dispatch an actual notification or alert.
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

  // Fallback for native / when notification permission is not available
  if (Platform.OS !== 'web') {
    Alert.alert(title, body);
  } else {
    // Non-blocking log for web environment if notifications are blocked
    console.log(`[Notification] ${title}: ${body}`);
  }
}

/**
 * Schedule both ready and optional 15-minute advance harvest notifications for a world timer.
 */
export async function scheduleHarvestAlerts(
  timer: {
    id: string;
    name: string;
    cropName: string;
    readyAt: number;
  },
  enableAdvanceWarning = true
): Promise<WorldTimer['alerts']> {
  const alerts: NonNullable<WorldTimer['alerts']> = {};
  const now = Date.now();
  const worldName = timer.name;
  const crop = timer.cropName;

  // Request permission if scheduling on web
  await requestNotificationPermission();

  // 1. 15-Minute Advance Warning
  if (enableAdvanceWarning) {
    const advanceAlertTime = timer.readyAt - ADVANCE_WARNING_MS;
    const advanceDelayMs = advanceAlertTime - now;

    if (advanceDelayMs > 0) {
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

  // 2. Ready to Harvest Alert
  const readyDelayMs = timer.readyAt - now;
  if (readyDelayMs > 0) {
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

  return alerts;
}

/**
 * Cancel scheduled notifications for a timer.
 */
export async function cancelHarvestAlerts(alerts?: WorldTimer['alerts']): Promise<void> {
  if (!alerts) return;

  if (alerts.advanceNotificationId) {
    const timeout = scheduledTimeouts.get(alerts.advanceNotificationId);
    if (timeout) {
      clearTimeout(timeout);
      scheduledTimeouts.delete(alerts.advanceNotificationId);
    }
  }

  if (alerts.readyNotificationId) {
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
    await requestNotificationPermission();
    const now = Date.now();
    const advanceAlertTime = timer.readyAt - ADVANCE_WARNING_MS;
    const advanceDelayMs = advanceAlertTime - now;

    let advanceNotificationId: string | undefined = undefined;
    if (advanceDelayMs > 0) {
      advanceNotificationId = `adv_${timer.id}_${Date.now()}`;
      const timeoutId = setTimeout(() => {
        dispatchNotification(
          '⏳ Harvest Early Warning (15m)',
          `${timer.name || timer.worldName} (${timer.cropName || timer.farmableName}) will be ready to harvest in 15 minutes!`
        );
        scheduledTimeouts.delete(advanceNotificationId!);
      }, advanceDelayMs);

      scheduledTimeouts.set(advanceNotificationId, timeoutId);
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
