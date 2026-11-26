import dotenv from 'dotenv';
dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || (
  nodeEnv === 'production'
    ? ''
    : 'skill-swap-super-secure-jwt-secret-key-2026-production-ready'
);

if (!jwtSecret) {
  throw new Error('JWT_SECRET must be set in production.');
}

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv,
  jwtSecret,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
