import mongoose, { Schema, Document } from 'mongoose';

export interface IEarning extends Document {
  riderId: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  amount: number;
  status: 'pending' | 'settled';
  createdAt: Date;
}

const earningSchema = new Schema<IEarning>(
  {
    riderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'settled'],
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
earningSchema.index({ riderId: 1, status: 1 });
earningSchema.index({ riderId: 1, createdAt: -1 });

export default mongoose.model<IEarning>('Earning', earningSchema);
