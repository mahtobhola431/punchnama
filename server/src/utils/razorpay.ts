import Razorpay from 'razorpay';
import crypto from 'crypto';

let _razorpay: Razorpay | null = null;

function getRazorpay(): Razorpay {
  if (!_razorpay) {
    _razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return _razorpay;
}

export const razorpay = { orders: { create: (...args: Parameters<Razorpay['orders']['create']>) => getRazorpay().orders.create(...args) } };

export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex');
  return expected === signature;
}

export function calculateFees(amount: number): { platformFee: number; sellerPayout: number } {
  const feePercent = Number(process.env.PLATFORM_FEE_PERCENT) || 15;
  const platformFee = Math.round((amount * feePercent) / 100);
  return { platformFee, sellerPayout: amount - platformFee };
}
