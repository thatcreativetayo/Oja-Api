import twilio from 'twilio';

export async function sendSMS(to: string, message: string): Promise<void> {
  // If no Twilio credentials, just log to console
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
    console.log(`[SMS] To: ${to} | ${message}`);
    return;
  }

  try {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to,
    });
    
    console.log(`[SMS] Sent to ${to} via Twilio`);
  } catch (error) {
    console.error('[SMS] Failed to send via Twilio:', error);
    // Don't throw - SMS failures shouldn't break the main flow
  }
}
