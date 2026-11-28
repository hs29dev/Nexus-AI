import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { COOKIE_NAME } from './constants.js';

type AuthPayload = JwtPayload & { id: string; email: string };

const isAuthPayload = (payload: string | JwtPayload): payload is AuthPayload => {
  return (
    typeof payload !== 'string' &&
    typeof payload.id === 'string' &&
    typeof payload.email === 'string'
  );
};

export const createToken = (id: string, email: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }

  return jwt.sign({ id, email }, secret, { expiresIn: '7d' });
};

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  const token: unknown = req.signedCookies?.[COOKIE_NAME];

  if (typeof token !== 'string' || token.trim() === '') {
    return res.status(401).json({ message: 'Token not received' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication is not configured' });
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    return res.status(401).json({ message: 'Token expired or invalid' });
  }

  if (!isAuthPayload(payload)) {
    return res.status(401).json({ message: 'Token is invalid' });
  }

  res.locals.jwtData = payload;
  return next();
};
