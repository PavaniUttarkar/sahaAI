export const NotificationService = {
    requestPermission: () => {
        if (!('Notification' in window)) return;
        Notification.requestPermission();
    },

    schedule: (title, timeMs) => {
        const delay = timeMs - Date.now();
        if (delay <= 0) return;

        setTimeout(() => {
            // Browser Notification
            if (Notification.permission === 'granted') {
                new Notification("CCSA Reminder", { body: title });
            } else {
                alert(`REMINDER: ${title}`);
            }

            // Audio Alarm
            const audio = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
            audio.play().catch(e => console.error("Audio play failed", e));

        }, delay);
    }
};
