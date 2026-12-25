import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { SaleController } from './sale.controller';
import { createSaleValidationSchema } from './sale.validation';

const router = Router();

router.get('/', auth('user', 'manager'), SaleController.getHistory);
router.post(
  '/',
  auth('user', 'manager'),
  validateRequest(createSaleValidationSchema),
  SaleController.create
);

export const SaleRoutes = router;
