import { z } from 'zod';

export const createSaleValidationSchema = z.object({
  body: z.object({
    buyerName: z
      .string({ required_error: 'Buyer name is required' })
      .trim()
      .min(2, 'Buyer name must be at least 2 characters')
      .max(100),
    contactNumber: z
      .string({ required_error: 'Contact number is required' })
      .trim()
      .min(6, 'Contact number must be at least 6 characters')
      .max(30),
    sellingDate: z.string({ required_error: 'Selling date is required' }).min(1),
    items: z
      .array(
        z.object({
          gadgetId: z.string().min(1, 'Gadget ID is required'),
          quantity: z.coerce
            .number()
            .int('Quantity must be a whole number')
            .min(1, 'Quantity must be at least 1'),
        })
      )
      .min(1, 'Cart cannot be empty'),
  }),
});
