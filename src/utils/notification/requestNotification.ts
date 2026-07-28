export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    console.log("Browser ini tidak mendukung notifikasi desktop");
    return;
  }

  if (Notification.permission !== "granted") {
    await Notification.requestPermission();
  }
};