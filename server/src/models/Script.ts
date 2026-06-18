import { Schema, model, Document, Types } from 'mongoose';
import { LicenseType } from '../types';

export interface IScript extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  tags: string[];
  price: number;
  licenseType: LicenseType;
  seller: Types.ObjectId;
  contentKey: string;
  previewText: string;
  isPublished: boolean;
  isFlagged: boolean;
  buyers: Types.ObjectId[];
}

const scriptSchema = new Schema<IScript>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 2000 },
    category: { type: String, required: true },
    tags: [{ type: String, trim: true }],
    price: { type: Number, required: true, min: 0 },
    licenseType: { type: String, enum: ['EXCLUSIVE', 'NON_EXCLUSIVE'], required: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contentKey: { type: String, required: true, select: false },
    previewText: { type: String, required: true, maxlength: 500 },
    isPublished: { type: Boolean, default: true },
    isFlagged: { type: Boolean, default: false },
    buyers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

scriptSchema.index({ category: 1, price: 1, licenseType: 1 });
scriptSchema.index({ seller: 1 });
scriptSchema.index({ tags: 1 });

export const Script = model<IScript>('Script', scriptSchema);
