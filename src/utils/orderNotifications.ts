import { sendSMS } from './sms';
import { sendPush } from './push';
import User from '../models/User';
import VendorProfile from '../models/VendorProfile';
import Earning from '../models/Earning';
import mongoose from 'mongoose';

/**
 * Send SMS and Push when order is created (PENDING_ACCEPTANCE)
 */
export async function notifyOrderCreated(vendorUserId: string) {
  const vendor = await User.findById(vendorUserId);
  
  if (vendor?.phoneNumber) {
    await sendSMS(
      vendor.phoneNumber,
      'New order on Oja! A buyer has placed an order at your shop. Open the app to accept.'
    );
    
    await sendPush(
      vendor.pushToken,
      'New Order 🛍',
      'A buyer just placed an order at your shop!'
    );
  }
}

/**
 * Send SMS and Push when order is accepted (READY_FOR_PICKUP)
 */
export async function notifyOrderAccepted(buyerId: string, shopName: string) {
  const buyer = await User.findById(buyerId);
  
  if (buyer?.phoneNumber) {
    await sendSMS(
      buyer.phoneNumber,
      `Good news! ${shopName} has accepted your order and it's being packed. A rider will pick it up soon.`
    );
    
    await sendPush(
      buyer.pushToken,
      'Order Accepted ✅',
      `${shopName} is packing your order.`
    );
  }
}

/**
 * Send SMS and Push when rider assigns themselves (OUT_FOR_DELIVERY)
 */
export async function notifyOrderOutForDelivery(buyerId: string) {
  const buyer = await User.findById(buyerId);
  
  if (buyer?.phoneNumber) {
    await sendSMS(
      buyer.phoneNumber,
      'Your order is on the way! Your rider is heading to your location. Get ready to pay on delivery.'
    );
    
    await sendPush(
      buyer.pushToken,
      'Rider On The Way 🏍',
      'Your order is coming. Get ready to pay on delivery.'
    );
  }
}

/**
 * Send SMS and Push when order is delivered (DELIVERED)
 * Also creates earning record for rider
 */
export async function notifyOrderDelivered(
  buyerId: string,
  riderId: string,
  orderId: string,
  totalAmount: number,
  io?: any // Socket.io instance
) {
  const [buyer, rider] = await Promise.all([
    User.findById(buyerId),
    User.findById(riderId),
  ]);
  
  // Notify buyer
  if (buyer?.phoneNumber) {
    await sendSMS(
      buyer.phoneNumber,
      `Your order has arrived! Please pay ₦${totalAmount} to complete your delivery. Thank you for using Oja.`
    );
    
    await sendPush(
      buyer.pushToken,
      'Order Arrived 📦',
      `Pay ₦${totalAmount} to complete your delivery.`
    );
  }
  
  // Create earning record for rider
  const DELIVERY_FEE = 500;
  
  try {
    await Earning.create({
      riderId: new mongoose.Types.ObjectId(riderId),
      orderId: new mongoose.Types.ObjectId(orderId),
      amount: DELIVERY_FEE,
      status: 'pending',
    });
    
    // Notify rider via SMS
    if (rider?.phoneNumber) {
      await sendSMS(
        rider.phoneNumber,
        `Delivery complete! ₦${DELIVERY_FEE} has been added to your Oja earnings.`
      );
      
      await sendPush(
        rider.pushToken,
        'Delivery Complete 🎉',
        `₦${DELIVERY_FEE} has been added to your earnings.`
      );
    }
    
    // Emit earnings update via Socket.io if available
    if (io) {
      const earnings = await Earning.aggregate([
        { $match: { riderId: new mongoose.Types.ObjectId(riderId) } },
        { 
          $group: { 
            _id: '$status', 
            total: { $sum: '$amount' } 
          } 
        },
      ]);
      
      const pendingTotal = earnings.find(e => e._id === 'pending')?.total || 0;
      const settledTotal = earnings.find(e => e._id === 'settled')?.total || 0;
      
      io.to(riderId).emit('earnings:update', {
        totalEarnings: settledTotal,
        pendingEarnings: pendingTotal,
        newEarning: DELIVERY_FEE,
      });
    }
  } catch (error) {
    console.error('[Earnings] Failed to create earning record:', error);
  }
}

/**
 * Send SMS and Push when order is cancelled
 */
export async function notifyOrderCancelled(
  cancelledBy: 'buyer' | 'vendor',
  buyerId: string,
  vendorUserId: string,
  shopName: string,
  reason: string,
  riderId?: string
) {
  if (cancelledBy === 'buyer') {
    // Notify vendor
    const vendor = await User.findById(vendorUserId);
    if (vendor?.phoneNumber) {
      await sendSMS(
        vendor.phoneNumber,
        `A buyer cancelled their order. Reason: ${reason}`
      );
      
      await sendPush(
        vendor.pushToken,
        'Order Cancelled ❌',
        `Reason: ${reason}`
      );
    }
  } else {
    // Notify buyer
    const buyer = await User.findById(buyerId);
    if (buyer?.phoneNumber) {
      await sendSMS(
        buyer.phoneNumber,
        `Sorry, ${shopName} had to cancel your order. Reason: ${reason}. Please try another shop.`
      );
      
      await sendPush(
        buyer.pushToken,
        'Order Cancelled ❌',
        `${shopName}: ${reason}`
      );
    }
  }
  
  // Notify rider if assigned
  if (riderId) {
    const rider = await User.findById(riderId);
    if (rider?.phoneNumber) {
      await sendSMS(
        rider.phoneNumber,
        `An order you were assigned has been cancelled. Reason: ${reason}`
      );
      
      await sendPush(
        rider.pushToken,
        'Order Cancelled ❌',
        `Reason: ${reason}`
      );
    }
  }
}

/**
 * Send Push when KYC is approved
 */
export async function notifyKycApproved(riderId: string) {
  const rider = await User.findById(riderId);
  
  if (rider) {
    await sendPush(
      rider.pushToken,
      'KYC Verified ✅',
      'You can now accept deliveries on Oja. Welcome!'
    );
    
    if (rider.phoneNumber) {
      await sendSMS(
        rider.phoneNumber,
        'Your KYC has been verified! You can now accept delivery orders on Oja. Welcome to the team!'
      );
    }
  }
}
