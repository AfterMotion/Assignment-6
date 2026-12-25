export type UserRole = 'user' | 'manager';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  meta?: Record<string, unknown>;
  data: T;
}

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

export interface GadgetFeatures {
  cameraResolution?: string;
  storageCapacity?: string;
  screenSize?: string;
  weightGrams?: number;
  dimensions?: string;
  compatibility?: string;
  batteryLifeHours?: number;
}

export interface Gadget {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  brand: string;
  modelNumber: string;
  category: GadgetCategory;
  releaseDate: string;
  operatingSystem: OperatingSystemType;
  connectivity: string[];
  powerSource: PowerSourceType;
  features: GadgetFeatures;
  tags: string[];
  description?: string;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface GadgetPayload {
  name: string;
  price: number;
  quantity: number;
  image: string;
  brand: string;
  modelNumber: string;
  category: GadgetCategory;
  releaseDate: string;
  operatingSystem: OperatingSystemType;
  connectivity: string[];
  powerSource: PowerSourceType;
  features: GadgetFeatures;
  tags: string[];
  description?: string;
}

export interface GadgetFilters {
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
  connectivity?: string[];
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

export interface CartItem {
  gadgetId: string;
  name: string;
  brand: string;
  modelNumber: string;
  category: GadgetCategory;
  image: string;
  price: number;
  availableStock: number;
  quantity: number;
}

export type SalesPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface SaleItemRecord {
  gadgetId: string;
  name: string;
  brand: string;
  modelNumber: string;
  category: string;
  image: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface SaleRecord {
  _id: string;
  buyerName: string;
  contactNumber: string;
  sellingDate: string;
  items: SaleItemRecord[];
  totalAmount: number;
  totalUnits: number;
  soldBy: User | string;
  createdAt: string;
}

export interface SalesChartPoint {
  label: string;
  revenue: number;
  units: number;
  orders: number;
}

export interface SalesHistoryData {
  period: SalesPeriod;
  summary: {
    totalRevenue: number;
    totalUnits: number;
    totalOrders: number;
    averageOrderValue: number;
  };
  chartData: SalesChartPoint[];
  sales: SaleRecord[];
  allSalesCount: number;
}

export interface CreateSalePayload {
  buyerName: string;
  contactNumber: string;
  sellingDate: string;
  items: Array<{
    gadgetId: string;
    quantity: number;
  }>;
}

export interface CreateSaleResult {
  sale: SaleRecord;
  removedFromInventory: string[];
  stockUpdates: Array<{
    gadgetId: string;
    name: string;
    remainingQuantity: number;
    removed: boolean;
  }>;
}
