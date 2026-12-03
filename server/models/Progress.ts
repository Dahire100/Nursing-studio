import mongoose, { Document, Schema } from 'mongoose';

export interface IProgressRecord extends Document {
  identifier: string;
  progress: Record<string, unknown>;
  updatedAt: Date;
}

const ProgressSchema = new Schema<IProgressRecord>(
  {
    identifier: { type: String, required: true, unique: true, lowercase: true, trim: true },
    progress: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const ProgressModel =
  mongoose.models.Progress || mongoose.model<IProgressRecord>('Progress', ProgressSchema);
