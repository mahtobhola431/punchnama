import { Schema, model, Document, Types } from 'mongoose';
import { SuggestionStatus } from '../types';

export interface IComment {
  _id: Types.ObjectId;
  author: Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface ISuggestion extends Document {
  _id: Types.ObjectId;
  project: Types.ObjectId;
  author: Types.ObjectId;
  content: string;
  status: SuggestionStatus;
  comments: IComment[];
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  isFlagged: boolean;
}

const commentSchema = new Schema<IComment>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const suggestionSchema = new Schema<ISuggestion>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 5000 },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    comments: [commentSchema],
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    isFlagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

suggestionSchema.index({ project: 1, status: 1 });
suggestionSchema.index({ author: 1 });

export const Suggestion = model<ISuggestion>('Suggestion', suggestionSchema);
