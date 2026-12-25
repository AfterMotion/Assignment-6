import { Types } from 'mongoose';

export type GadgetCategory =
  | 'Smartphone'
  | 'Laptop'
  | 'Camera'
  | 'Audio'
  | 'Wearable'
  | 'Tablet'
  | 'Gaming'
  | 'Smart Home'
  | 'Accessory';

export type OperatingSystemType =
  | 'iOS'
  | 'Android'
  | 'Windows'
  | 'macOS'
  | 'Linux'
  | 'Firmware'
  | 'None';

export type PowerSourceType = 'Battery' | 'Plug-in' | 'USB-Powered' | 'Hybrid';

export interface IGadgetFeatures {
  cameraResolution?: string;
  storageCapacity?: string;
  screenSize?: string;
  weightGrams?: number;
  dimensions?: string;
  compatibility?: string;
  batteryLifeHours?: number;
}

export interface IGadget {
  _id?: Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
  image: string;
  brand: string;
  modelNumber: string;
  category: GadgetCategory;
  releaseDate: Date;
  operatingSystem: OperatingSystemType;
  connectivity: string[];
  powerSource: PowerSourceType;
  features: IGadgetFeatures;
  tags: string[];
  description?: string;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IGadgetQueryFilters {
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  releaseDateFrom?: string;
  releaseDateTo?: string;
  releaseYear?: string;
  brand?: string;
  modelNumber?: string;
  category?: string;
  operatingSystem?: string;
  connectivity?: string;
  powerSource?: string;
  cameraResolution?: string;
  storageCapacity?: string;
  screenSize?: string;
  maxWeightGrams?: string;
  compatibility?: string;
  tag?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
