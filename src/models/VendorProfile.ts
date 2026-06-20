import mongoose, { Schema, Document } from 'mongoose';

export interface IVendorProfile extends Document {
  userId: mongoose.Types.ObjectId;
  shopName: string;
  category: string;
  landmark: string;
  photoUrl?: string;
  isOperational: boolean;
  lastPing?: Date;
  averageRating?: number;
  totalRatings: number;
}

const vendorProfileSchema = new Schema<IVendorProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    shopName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    landmark: {
      type: String,
      required: true,
    },
    photoUrl: {
      type: String,
    },
    isOperational: {
      type: Boolean,
      default: false,
    },
    lastPing: {
      type: Date,
    },
    averageRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IVendorProfile>('VendorProfile', vendorProfileSchema);
