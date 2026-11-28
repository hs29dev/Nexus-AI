import type { Request, Response } from 'express';
import { compare, hash } from 'bcrypt';
import User from '../models/User.js';
import { COOKIE_NAME } from '../utils/constants.js';
import { createToken } from '../utils/token-manager.js';

const cookieOptions = () => ({
  path: '/',
  httpOnly: true,
  signed: true,
  sameSite: process.env.NODE_ENV === 'production' ? ('none' as const) : ('lax' as const),
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const setAuthCookie = (res: Response, userId: string, email: string) => {
  const token = createToken(userId, email);
  res.cookie(COOKIE_NAME, token, cookieOptions());
};

export const userSignup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already registered' });
    }

    const hashedPassword = await hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    const token = createToken(user._id.toString(), user.email);
    await user.save();

    res.cookie(COOKIE_NAME, token, cookieOptions());
    return res.status(201).json({ message: 'OK', name: user.name, email: user.email });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to create account' });
  }
};

export const userLogin = async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  try {
    const user = await User.findOne({ email });
    if (!user || !(await compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    setAuthCookie(res, user._id.toString(), user.email);
    return res.status(200).json({ message: 'OK', name: user.name, email: user.email });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to log in' });
  }
};

export const verifyUser = async (_req: Request, res: Response) => {
  const jwtData = res.locals.jwtData as { id: string };

  try {
    const user = await User.findById(jwtData.id).select('name email');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    return res.status(200).json({ message: 'OK', name: user.name, email: user.email });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to verify user' });
  }
};

export const userLogout = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });

  return res.status(200).json({ message: 'OK' });
};
