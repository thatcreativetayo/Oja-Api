import axios from 'axios';
import crypto from 'crypto';

const SECRET = process.env.PAYSTACK_SECRET_KEY!;
const BASE = 'https://api.paystack.co';

const paystackClient = axios.create({
  baseURL: BASE,
  headers: { Authorization: `Bearer ${SECRET}` },
});

// Initialize a bank transfer transaction for an order
// Returns { reference, bankAccount }
export async function initializeTransaction(params: {
  orderId: string;
  amountNaira: number;
  buyerEmail: string;
}): Promise<{
  reference: string;
  bankAccount: {
    bank: string;
    accountNumber: string;
    accountName: string;
  };
}> {
  const amountKobo = params.amountNaira * 100;

  const response = await paystackClient.post('/transaction/initialize', {
    email: params.buyerEmail,
    amount: amountKobo,
    reference: params.orderId,
    channels: ['bank_transfer'],
    metadata: {
      orderId: params.orderId,
      cancel_action: 'https://oja.app/payment/cancelled',
    },
  });

  const data = response.data.data;

  // Fetch the generated bank transfer details
  // Paystack returns bank transfer instructions
  return {
    reference: data.reference,
    bankAccount: {
      bank: data.bank ?? 'Wema Bank',
      accountNumber: data.account_number ?? '0000000000',
      accountName: 'Oja Platform',
    },
  };
}

// Verify a transaction by reference (use on return from payment)
export async function verifyTransaction(reference: string): Promise<{
  status: string;
  amountKobo: number;
  reference: string;
}> {
  const response = await paystackClient.get(`/transaction/verify/${reference}`);
  const data = response.data.data;

  return {
    status: data.status, // 'success' | 'failed' | 'pending'
    amountKobo: data.amount,
    reference: data.reference,
  };
}

// Verify Paystack webhook signature
export function verifyWebhookSignature(
  rawBody: Buffer,
  signature: string
): boolean {
  const hash = crypto
    .createHmac('sha512', SECRET)
    .update(rawBody)
    .digest('hex');
  return hash === signature;
}
