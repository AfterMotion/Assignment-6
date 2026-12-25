import { Schema, model } from 'mongoose';
import { IGadget } from './gadget.interface';

const gadgetFeaturesSchema = new Schema(
  {
    cameraResolution: { type: String, trim: true, default: '' },
    storageCapacity: { type: String, trim: true, default: '' },
    screenSize: { type: String, trim: true, default: '' },
    weightGrams: { type: Number, min: 0 },
    dimensions: { type: String, trim: true, default: '' },
    compatibility: { type: String, trim: true, default: '' },
    batteryLifeHours: { type: Number, min: 0 },
  },
  { _id: false }
);

const gadgetSchema = new Schema<IGadget>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [140, 'Product name cannot exceed 140 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0.01, 'Price must be greater than 0'],
    },
    quantity: {
      type: Number,
      required: [true, 'Product quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    modelNumber: {
      type: String,
      required: [true, 'Model number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Smartphone',
        'Laptop',
        'Camera',
        'Audio',
        'Wearable',
        'Tablet',
        'Gaming',
        'Smart Home',
        'Accessory',
      ],
    },
    releaseDate: {
      type: Date,
      required: [true, 'Release date is required'],
    },
    operatingSystem: {
      type: String,
      enum: ['iOS', 'Android', 'Windows', 'macOS', 'Linux', 'Firmware', 'None'],
      default: 'None',
    },
    connectivity: {
      type: [String],
      default: [],
    },
    powerSource: {
      type: String,
      enum: ['Battery', 'Plug-in', 'USB-Powered', 'Hybrid'],
      default: 'Battery',
    },
    features: {
      type: gadgetFeaturesSchema,
      default: () => ({}),
    },
    tags: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

gadgetSchema.index({ name: 'text', brand: 'text', modelNumber: 'text', tags: 'text' });
gadgetSchema.index({ category: 1, price: 1, createdBy: 1 });

export const Gadget = model<IGadget>('Gadget', gadgetSchema);
