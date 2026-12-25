import { z } from 'zod';

const categoryEnum = z.enum([
  'Smartphone',
  'Laptop',
  'Camera',
  'Audio',
  'Wearable',
  'Tablet',
  'Gaming',
  'Smart Home',
  'Accessory',
]);

const osEnum = z.enum(['iOS', 'Android', 'Windows', 'macOS', 'Linux', 'Firmware', 'None']);
const powerSourceEnum = z.enum(['Battery', 'Plug-in', 'USB-Powered', 'Hybrid']);

const featuresSchema = z
  .object({
    cameraResolution: z.string().trim().optional().default(''),
    storageCapacity: z.string().trim().optional().default(''),
    screenSize: z.string().trim().optional().default(''),
    weightGrams: z.coerce.number().min(0, 'Weight cannot be negative').optional(),
    dimensions: z.string().trim().optional().default(''),
    compatibility: z.string().trim().optional().default(''),
    batteryLifeHours: z.coerce.number().min(0, 'Battery life cannot be negative').optional(),
  })
  .optional()
  .default({});

export const createGadgetValidationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(140),
    price: z.coerce.number().positive('Price must be greater than 0'),
    quantity: z.coerce.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1'),
    image: z.string().trim().min(1, 'Product image URL is required'),
    brand: z.string().trim().min(1, 'Brand is required').max(80),
    modelNumber: z.string().trim().min(1, 'Model number is required').max(60),
    category: categoryEnum,
    releaseDate: z.string().min(1, 'Release date is required'),
    operatingSystem: osEnum.optional().default('None'),
    connectivity: z.array(z.string().trim()).optional().default([]),
    powerSource: powerSourceEnum.optional().default('Battery'),
    features: featuresSchema,
    tags: z.array(z.string().trim()).optional().default([]),
    description: z.string().trim().max(1000).optional().default(''),
  }),
});

export const updateGadgetValidationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(140).optional(),
    price: z.coerce.number().positive().optional(),
    quantity: z.coerce.number().int().min(1).optional(),
    image: z.string().trim().min(1).optional(),
    brand: z.string().trim().min(1).max(80).optional(),
    modelNumber: z.string().trim().min(1).max(60).optional(),
    category: categoryEnum.optional(),
    releaseDate: z.string().min(1).optional(),
    operatingSystem: osEnum.optional(),
    connectivity: z.array(z.string().trim()).optional(),
    powerSource: powerSourceEnum.optional(),
    features: featuresSchema.optional(),
    tags: z.array(z.string().trim()).optional(),
    description: z.string().trim().max(1000).optional(),
  }),
});

export const bulkDeleteGadgetsValidationSchema = z.object({
  body: z.object({
    ids: z.array(z.string().min(1)).min(1, 'Select at least one gadget to delete'),
  }),
});
