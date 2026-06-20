import axios from 'axios';

export async function sendSMS(to: string, message: string): Promise<void> {
  if (!process.env.TERMII_API_KEY) {
    console.log(`[SMS] To: ${to} | ${message}`);
    return;
  }

  try {
    await axios.post('https://api.ng.termii.com/api/sms/send', {
      to,
      from: process.env.TERMII_SENDER_ID,
      sms: message,
      type: 'plain',
      channel: 'generic',
      api_key: process.env.TERMII_API_KEY,
    });
    
    console.log(`[SMS] Sent to ${to}`);
  } catch (error) {
    console.error('[SMS] Failed to send:', error);
    // Don't throw - SMS failures shouldn't break the main flow
  }
}
