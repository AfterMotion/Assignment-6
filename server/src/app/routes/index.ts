import { Router } from 'express';
import { AuthRoutes } from '../modules/auth/auth.route';
import { GadgetRoutes } from '../modules/gadget/gadget.route';
import { SaleRoutes } from '../modules/sale/sale.route';

const router = Router();

router.use('/auth', AuthRoutes);
router.use('/gadgets', GadgetRoutes);
router.use('/sales', SaleRoutes);

export default router;
