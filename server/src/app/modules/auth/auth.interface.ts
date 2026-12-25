import { Types } from 'mongoose';

export type UserRole = 'user' | 'manager';

export interface IUser {
  _id?: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAuthUserResponse {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}
