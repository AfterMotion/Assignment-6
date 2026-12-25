import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../../config';
import { AppError } from '../../errors/AppError';
import { IAuthUserResponse, UserRole } from './auth.interface';
import { User } from './auth.model';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface LoginPayload {
  email: string;
  password: string;
}

function createAccessToken(user: { _id: string; email: string; role: UserRole }): string {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      role: user.role,
    },
    config.jwtAccessSecret,
    {
      expiresIn: config.jwtAccessExpiresIn as SignOptions['expiresIn'],
    }
  );
}

function sanitizeUser(user: {
  _id: { toString(): string };
  name: string;
  email: string;
  role: UserRole;
}): IAuthUserResponse {
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export const AuthService = {
  async registerUser(payload: RegisterPayload) {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    const createdUser = await User.create({
      name: payload.name,
      email: normalizedEmail,
      password: payload.password,
      role: payload.role || 'user',
    });

    const user = sanitizeUser(createdUser);
    const accessToken = createAccessToken(user);

    return {
      user,
      accessToken,
    };
  },

  async loginUser(payload: LoginPayload) {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const userDoc = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!userDoc) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const isPasswordMatch = await bcrypt.compare(payload.password, userDoc.password);
    if (!isPasswordMatch) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const user = sanitizeUser(userDoc);
    const accessToken = createAccessToken(user);

    return {
      user,
      accessToken,
    };
  },

  async getCurrentUser(userId: string) {
    const userDoc = await User.findById(userId);
    if (!userDoc) {
      throw new AppError(404, 'User not found.');
    }
    return sanitizeUser(userDoc);
  },
};
