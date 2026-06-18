import { Schema, model, Document, Types } from 'mongoose';
import { PaymentStatus } from '../types';

export interface IPayment extends Document {
  buyer: Types.ObjectId;
  seller: Types.ObjectId;
  script: Types.ObjectId;
  amount: number;
  platformFee: number;
  sellerPayout: number;
  currency: string;
  status: PaymentStatus;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}

const paymentSchema = new Schema<IPayment>(
  {
    buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    script: { type: Schema.Types.ObjectId, ref: 'Script', required: true },
    amount: { type: Number, required: true },
    platformFee: { type: Number, required: true },
    sellerPayout: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['CREATED', 'PAID', 'FAILED', 'REFUNDED'], default: 'CREATED' },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
  },
  { timestamps: true }
);

paymentSchema.index({ buyer: 1 });
paymentSchema.index({ seller: 1 });
paymentSchema.index({ status: 1 });

export const Payment = model<IPayment>('Payment', paymentSchema);
