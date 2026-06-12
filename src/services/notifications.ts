// Store scheduled notifications in memory (for fallback)
const scheduledNotifications = new Map<number, ReturnType<typeof setTimeout>>();

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('Notifications not supported');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function scheduleNotification(todoId: number, title: string, delayMs: number) {
  // Clear existing notification for this todo
  cancelNotification(todoId);

  const timeoutId = setTimeout(() => {
    showNotification(todoId, title);
  }, delayMs);

  scheduledNotifications.set(todoId, timeoutId);

  // Store in localStorage for fallback
  const reminders = JSON.parse(localStorage.getItem('natodo-reminders') || '{}');
  reminders[todoId] = {
    title,
    scheduledAt: Date.now(),
    delayMs,
  };
  localStorage.setItem('natodo-reminders', JSON.stringify(reminders));
}

export function cancelNotification(todoId: number) {
  const timeoutId = scheduledNotifications.get(todoId);
  if (timeoutId) {
    clearTimeout(timeoutId);
    scheduledNotifications.delete(todoId);
  }

  // Remove from localStorage
  const reminders = JSON.parse(localStorage.getItem('natodo-reminders') || '{}');
  delete reminders[todoId];
  localStorage.setItem('natodo-reminders', JSON.stringify(reminders));
}

function showNotification(todoId: number, title: string) {
  if (Notification.permission === 'granted') {
    const notification = new Notification('Reminder', {
      body: title,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: `todo-${todoId}`,
      requireInteraction: true,
    });

    // Vibrate if supported
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }

    notification.onclick = () => {
      window.focus();
      notification.close();
      // Could navigate to specific todo
    };
  }

  // Clean up localStorage
  cancelNotification(todoId);
}

// Fallback check on app open
export async function checkMissedNotifications() {
  const reminders = JSON.parse(localStorage.getItem('natodo-reminders') || '{}');
  const now = Date.now();

  for (const [todoId, reminder] of Object.entries(reminders)) {
    const r = reminder as { title: string; scheduledAt: number; delayMs: number };
    const scheduledTime = r.scheduledAt + r.delayMs;

    if (now > scheduledTime) {
      // Missed notification - show it now
      showNotification(parseInt(todoId), r.title);
    } else {
      // Reschedule remaining notifications
      const remaining = scheduledTime - now;
      scheduleNotification(parseInt(todoId), r.title, remaining);
    }
  }
}
