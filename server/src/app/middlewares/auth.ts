import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { config } from '../config';
import { AppError } from '../errors/AppError';
import { UserRole } from '../modules/auth/auth.interface';
import { User } from '../modules/auth/auth.model';

export interface AuthJwtPayload extends JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        name: string;
        role: UserRole;
      };
    }
  }
}

export const auth = (...requiredRoles: UserRole[]) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AppError(401, 'Authentication required. Please sign in.');
      }

      const token = authHeader.split(' ')[1];
      if (!token) {
        throw new AppError(401, 'Authentication token missing.');
      }

      let decoded: AuthJwtPayload;
      try {
        decoded = jwt.verify(token, config.jwtAccessSecret) as AuthJwtPayload;
      } catch {
        throw new AppError(401, 'Session expired or invalid token. Please sign in again.');
      }

      const user = await User.findById(decoded.userId).select('name email role');
      if (!user) {
        throw new AppError(401, 'Account no longer exists.');
      }

      if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
        throw new AppError(403, 'You do not have permission to perform this action.');
      }

      req.user = {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
