import mongoose, { Schema, Document } from 'mongoose';
import { OrderStatus, PaymentStatus } from '../types';

interface IDeliveryLocation {
  landmark: string;
  description: string;
  coordinates?: { latitude: number; longitude: number };
}

interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  quantity: number;
  price: number;
}

export interface IOrder extends Document {
  buyerId: mongoose.Types.ObjectId;
  vendorId: mongoose.Types.ObjectId;
  riderId?: mongoose.Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  deliveryLocation: IDeliveryLocation;
  verificationToken?: string;
  isQrScannedByVendor: boolean;
  paymentStatus: PaymentStatus;
  paystackReference?: string;
  bankAccount?: {
    bank: string;
    accountNumber: string;
    accountName: string;
  };
  paidAt?: Date;
  amountPaidKobo?: number;
  cancellationReason?: string;
  cancelledBy?: string;
}

const orderSchema = new Schema<IOrder>(
  {
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: 'VendorProfile',
      required: true,
    },
    riderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        productName: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING_ACCEPTANCE', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
      default: 'PENDING_ACCEPTANCE',
    },
    deliveryLocation: {
      landmark: {
        type: String,
        required: true,
      },
      description: {
        type: String,
        required: true,
      },
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },
    verificationToken: {
      type: String,
    },
    isQrScannedByVendor: {
      type: Boolean,
      default: false,
    },
    paymentStatus: {
      type: String,
      enum: ['UNPAID', 'PENDING_CONFIRMATION', 'PAID'],
      default: 'UNPAID',
    },
    paystackReference: {
      type: String,
    },
    bankAccount: {
      bank: String,
      accountNumber: String,
      accountName: String,
    },
    paidAt: {
      type: Date,
    },
    amountPaidKobo: {
      type: Number,
    },
    cancellationReason: {
      type: String,
    },
    cancelledBy: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IOrder>('Order', orderSchema);
