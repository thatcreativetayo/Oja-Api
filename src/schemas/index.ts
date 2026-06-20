import { z } from 'zod';

export const SendOtpSchema = z.object({
  phoneNumber: z.string().min(10).max(15),
});

export const VerifyOtpSchema = z.object({
  phoneNumber: z.string().min(10).max(15),
  otp: z.string().length(6),
  role: z.enum(['buyer', 'vendor', 'rider']),
});

export const VendorRegisterSchema = z.object({
  shopName: z.string().min(2).max(100),
  category: z.string().min(2),
  landmark: z.string().min(5).max(300),
  photoUrl: z.string().url().optional(),
});

export const ProductSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.number().positive(),
  photoUrl: z.string().url().optional(),
  description: z.string().max(300).optional(),
  category: z.string().optional(),
});

export const OrderSchema = z.object({
  vendorId: z.string().length(24),
  items: z.array(
    z.object({
      productId: z.string().length(24),
      productName: z.string(),
      quantity: z.number().int().positive(),
      price: z.number().positive(),
    })
  ).min(1),
  totalAmount: z.number().positive(),
  deliveryLocation: z.object({
    landmark: z.string().min(5).max(300),
    description: z.string().min(5).max(500),
    coordinates: z.object({
      latitude: z.number().optional(),
      longitude: z.number().optional(),
    }).optional(),
  }),
});

export const KycSchema = z.object({
  idType: z.enum(['NIN', 'BVN', 'Drivers_License', 'Voters_Card']),
  idNumber: z.string().min(5).max(20),
  documentUrl: z.string().url(),
  guarantor: z.object({
    fullName: z.string().min(2),
    phoneNumber: z.string().min(10).max(15),
    relationship: z.string().min(2),
    homeAddress: z.string().min(5),
  }),
});

export const RatingSchema = z.object({
  orderId: z.string().length(24),
  vendorRating: z.number().int().min(1).max(5),
  riderRating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(300).optional(),
});

export const CancelOrderSchema = z.object({
  reason: z.string().min(3).max(200),
});

export const PushTokenSchema = z.object({
  pushToken: z.string().min(1),
});
