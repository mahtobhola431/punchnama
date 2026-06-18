import { Schema, model, Document, Types } from 'mongoose';

export interface INDA extends Document {
  user: Types.ObjectId;
  project: Types.ObjectId;
  signedAt: Date;
  ipAddress: string;
  userAgent: string;
}

const ndaSchema = new Schema<INDA>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    signedAt: { type: Date, default: Date.now },
    ipAddress: { type: String, required: true },
    userAgent: { type: String, required: true },
  },
  { timestamps: true }
);

ndaSchema.index({ user: 1, project: 1 }, { unique: true });

export const NDA = model<INDA>('NDA', ndaSchema);
