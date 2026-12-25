import { Schema, model } from 'mongoose';
import { ISale } from './sale.interface';

const saleItemSchema = new Schema(
  {
    gadgetId: { type: Schema.Types.ObjectId, ref: 'Gadget', required: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    modelNumber: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const saleSchema = new Schema<ISale>(
  {
    buyerName: {
      type: String,
      required: [true, 'Buyer name is required'],
      trim: true,
      maxlength: [100, 'Buyer name cannot exceed 100 characters'],
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      maxlength: [30, 'Contact number cannot exceed 30 characters'],
    },
    sellingDate: {
      type: Date,
      required: [true, 'Selling date is required'],
    },
    items: {
      type: [saleItemSchema],
      required: true,
      validate: {
        validator: (items: unknown[]) => Array.isArray(items) && items.length > 0,
        message: 'At least one gadget is required for a sale',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    totalUnits: {
      type: Number,
      required: true,
      min: 1,
    },
    soldBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

saleSchema.index({ sellingDate: -1, soldBy: 1 });

export const Sale = model<ISale>('Sale', saleSchema);
