import mongoose, { Schema, Document } from 'mongoose';

export interface IRating extends Document {
  orderId: mongoose.Types.ObjectId;
  buyerId: mongoose.Types.ObjectId;
  vendorId: mongoose.Types.ObjectId;
  riderId?: mongoose.Types.ObjectId;
  vendorRating: number;
  riderRating?: number;
  comment?: string;
  createdAt: Date;
}

const ratingSchema = new Schema<IRating>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true, // One rating per order
    },
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: 'VendorProfile',
      required: true,
      index: true,
    },
    riderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    vendorRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    riderRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IRating>('Rating', ratingSchema);
