import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  mongodb: {
    uri: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  termii: {
    apiKey: string;
    senderId: string;
  };
  paystack: {
    secretKey: string;
  };
  admin: {
    token: string;
  };
  cloudinary: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
  };
}

const requiredEnvVars = [
  'MONGODB_URI',
  'JWT_SECRET',
  'TERMII_API_KEY',
  'TERMII_SENDER_ID',
  'PAYSTACK_SECRET_KEY',
  'ADMIN_TOKEN',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET'
];

// Validate required environment variables
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export const config: Config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodb: {
    uri: process.env.MONGODB_URI!,
  },
  jwt: {
    secret: process.env.JWT_SECRET!,
    expiresIn: '7d',
  },
  termii: {
    apiKey: process.env.TERMII_API_KEY!,
    senderId: process.env.TERMII_SENDER_ID!,
  },
  paystack: {
    secretKey: process.env.PAYSTACK_SECRET_KEY!,
  },
  admin: {
    token: process.env.ADMIN_TOKEN!,
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    apiSecret: process.env.CLOUDINARY_API_SECRET!,
  },
};
