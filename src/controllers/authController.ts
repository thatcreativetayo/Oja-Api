import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import OTP from '../models/OTP';
import { sendSMS } from '../utils/sms';
import { config } from '../config';

// Generate OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Generate JWT token
function generateToken(userId: string, role: string): string {
  return jwt.sign(
    { userId, role },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

// Send OTP
export async function sendOtp(req: Request, res: Response) {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required',
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any existing OTPs for this phone number
    await OTP.deleteMany({ phoneNumber });

    // Save new OTP
    await OTP.create({
      phoneNumber,
      otp,
      expiresAt,
    });

    // Send SMS (in production)
    if (process.env.NODE_ENV === 'production') {
      await sendSMS(phoneNumber, `Your Oja verification code is: ${otp}`);
    } else {
      // In development, log OTP to console
      console.log(`📱 OTP for ${phoneNumber}: ${otp}`);
    }

    res.json({
      success: true,
      message: 'OTP sent successfully',
      data: process.env.NODE_ENV !== 'production' ? { otp } : {}, // Send OTP in dev for testing
    });
  } catch (error: any) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: error.message,
    });
  }
}

// Verify OTP and login/register
export async function verifyOtp(req: Request, res: Response) {
  try {
    const { phoneNumber, otp, role } = req.body;

    if (!phoneNumber || !otp || !role) {
      return res.status(400).json({
        success: false,
        message: 'Phone number, OTP, and role are required',
      });
    }

    // Validate role
    if (!['buyer', 'vendor', 'rider'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be buyer, vendor, or rider',
      });
    }

    // Find OTP
    const otpRecord = await OTP.findOne({
      phoneNumber,
      otp,
      verified: false,
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP',
      });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Find or create user
    let user = await User.findOne({ phoneNumber });

    if (!user) {
      // Create new user
      user = await User.create({
        phoneNumber,
        role,
        isActive: true,
      });
    }

    // Generate JWT token
    const token = generateToken(user._id.toString(), user.role);

    // Get KYC status for riders (if applicable)
    let kycStatus = null;
    if (user.role === 'rider') {
      // TODO: Check KYC status from KYC model
      kycStatus = 'pending';
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          userId: user._id,
          name: user.name,
          role: user.role,
          phone: user.phoneNumber,
        },
        kycStatus,
      },
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP',
      error: error.message,
    });
  }
}

// Get current user (for session validation)
export async function getMe(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;

    const user = await User.findById(userId).select('-__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        userId: user._id,
        name: user.name,
        role: user.role,
        phone: user.phoneNumber,
      },
    });
  } catch (error: any) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user',
      error: error.message,
    });
  }
}
