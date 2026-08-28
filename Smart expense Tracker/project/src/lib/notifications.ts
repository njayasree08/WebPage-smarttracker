export type NotificationPermission = 'default' | 'granted' | 'denied' | 'unsupported';

export function getNotificationPermission(): NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission as NotificationPermission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  const result = await Notification.requestPermission();
  return result as NotificationPermission;
}

export function showNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: '/vite.svg',
      tag: 'fintrack-budget-alert',
    });
  } catch {
    // Some browsers throw if notifications are interrupted; ignore.
  }
}
