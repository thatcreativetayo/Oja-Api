import Expo, { ExpoPushMessage } from 'expo-server-sdk';

const expo = new Expo();

export async function sendPush(
  pushToken: string | undefined,
  title: string,
  body: string,
  data?: object
): Promise<void> {
  if (!pushToken || !Expo.isExpoPushToken(pushToken)) {
    console.log(`[Push] Invalid or missing token: ${pushToken}`);
    return;
  }

  const message: ExpoPushMessage = {
    to: pushToken,
    sound: 'default',
    title,
    body,
    data,
  };

  try {
    await expo.sendPushNotificationsAsync([message]);
    console.log(`[Push] Sent: ${title}`);
  } catch (err) {
    console.error('[Push] Failed:', err);
  }
}
