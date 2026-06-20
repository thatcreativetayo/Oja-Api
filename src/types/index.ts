export type UserRole = 'buyer' | 'vendor' | 'rider';

export type OrderStatus =
  | 'PENDING_ACCEPTANCE'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'UNPAID' | 'PENDING_CONFIRMATION' | 'PAID';

export type KycStatus = 'pending' | 'verified' | 'rejected';

export interface JwtPayload {
  userId: string;
  role: UserRole;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
