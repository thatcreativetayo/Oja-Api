import mongoose, { Schema, Document } from 'mongoose';

export interface IOTP extends Document {
  phoneNumber: string;
  otp: string;
  expiresAt: Date;
  verified: boolean;
  createdAt: Date;
}

const otpSchema = new Schema<IOTP>(
  {
    phoneNumber: {
      type: String,
      required: true,
      index: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index - documents auto-delete when expiresAt is reached
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for cleanup
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 }); // 10 minutes

export default mongoose.model<IOTP>('OTP', otpSchema);
