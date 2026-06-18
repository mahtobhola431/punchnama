import { Schema, model, Document, Types } from 'mongoose';

export interface IProjectMember extends Document {
  project: Types.ObjectId;
  user: Types.ObjectId;
  role: 'OWNER' | 'WRITER';
  invitedAt: Date;
  joinedAt?: Date;
  status: 'PENDING' | 'ACTIVE' | 'REMOVED';
}

const projectMemberSchema = new Schema<IProjectMember>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['OWNER', 'WRITER'], required: true },
    invitedAt: { type: Date, default: Date.now },
    joinedAt: { type: Date },
    status: { type: String, enum: ['PENDING', 'ACTIVE', 'REMOVED'], default: 'PENDING' },
  },
  { timestamps: true }
);

projectMemberSchema.index({ project: 1, user: 1 }, { unique: true });

export const ProjectMember = model<IProjectMember>('ProjectMember', projectMemberSchema);
