import { Schema, model, Document, Types } from 'mongoose';

export type NotificationType =
  | 'PROJECT_INVITE'
  | 'SUGGESTION_ADDED'
  | 'SUGGESTION_APPROVED'
  | 'SUGGESTION_REJECTED'
  | 'SCRIPT_PURCHASED'
  | 'NDA_REQUIRED'
  | 'COMMENT_ADDED';

export interface INotification extends Document {
  recipient: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  refId?: Types.ObjectId;
  refModel?: string;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['PROJECT_INVITE', 'SUGGESTION_ADDED', 'SUGGESTION_APPROVED', 'SUGGESTION_REJECTED', 'SCRIPT_PURCHASED', 'NDA_REQUIRED', 'COMMENT_ADDED'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    refId: { type: Schema.Types.ObjectId },
    refModel: { type: String },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1 });

export const Notification = model<INotification>('Notification', notificationSchema);
