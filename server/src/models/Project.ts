import { Schema, model, Document, Types } from 'mongoose';
import { ProjectStatus, ConfidentialityLevel } from '../types';

export interface IProject extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  audienceType: string;
  tone: string;
  deadline: Date;
  budget: number;
  confidentiality: ConfidentialityLevel;
  status: ProjectStatus;
  owner: Types.ObjectId;
  isFlagged: boolean;
}

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 2000 },
    category: { type: String, required: true },
    audienceType: { type: String, required: true },
    tone: { type: String, required: true },
    deadline: { type: Date, required: true },
    budget: { type: Number, required: true, min: 0 },
    confidentiality: { type: String, enum: ['PRIVATE', 'INVITE_ONLY'], default: 'PRIVATE' },
    status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'CLOSED', 'ARCHIVED'], default: 'OPEN' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isFlagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

projectSchema.index({ owner: 1, status: 1 });
projectSchema.index({ category: 1 });

export const Project = model<IProject>('Project', projectSchema);
