import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import 'dotenv/config';

// Validate and type environment variables
const JWT_SECRET = process.env.JWT_SECRET as Secret;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be defined in .env');
}

interface TokenPayload {
  userId: number;
  username: string;
}

export const generateToken = (payload: TokenPayload): string => {
  // Convert string duration to number if it's just digits
  const expiresIn = /^\d+$/.test(JWT_EXPIRES_IN) 
    ? parseInt(JWT_EXPIRES_IN, 10)
    : JWT_EXPIRES_IN;

  const options: SignOptions = {
    expiresIn: expiresIn as string | number // Type assertion
  };

  return jwt.sign(
    payload as object, // Payload as object
    JWT_SECRET, // Secret key
    options // Options
  );
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
};