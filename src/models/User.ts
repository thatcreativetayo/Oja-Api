import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '../types';

export interface IUser extends Document {
  phoneNumber: string;
  name?: string;
  role: UserRole;
  isActive: boolean;
  pushToken?: string;
  riderAverageRating?: number;
  riderTotalRatings?: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
    },
    role: {
      type: String,
      required: true,
      enum: ['buyer', 'vendor', 'rider'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    pushToken: {
      type: String,
    },
    riderAverageRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    riderTotalRatings: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IUser>('User', userSchema);
