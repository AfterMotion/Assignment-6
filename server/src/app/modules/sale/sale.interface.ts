import { Types } from 'mongoose';

export type SalesPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface ISaleItem {
  gadgetId: Types.ObjectId;
  name: string;
  brand: string;
  modelNumber: string;
  category: string;
  image: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface ISale {
  _id?: Types.ObjectId;
  buyerName: string;
  contactNumber: string;
  sellingDate: Date;
  items: ISaleItem[];
  totalAmount: number;
  totalUnits: number;
  soldBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
