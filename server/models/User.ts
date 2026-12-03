import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  identifier: string;
  passwordHash: string;
  qualification: 'ANM' | 'GNM' | 'BSC' | 'PB_BSC' | 'MSC';
  institution: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    identifier: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    qualification: {
      type: String,
      enum: ['ANM', 'GNM', 'BSC', 'PB_BSC', 'MSC'],
      default: 'BSC',
    },
    institution: {
      type: String,
      default: 'Nursing Studio — Clinical Education Center',
      trim: true,
    },
  },
  { timestamps: true }
);

export const UserModel =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
