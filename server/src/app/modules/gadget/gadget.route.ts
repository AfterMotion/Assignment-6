import { Router } from 'express';
import { auth } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import { GadgetController } from './gadget.controller';
import {
  bulkDeleteGadgetsValidationSchema,
  createGadgetValidationSchema,
  updateGadgetValidationSchema,
} from './gadget.validation';

const router = Router();

router.get('/', auth('user', 'manager'), GadgetController.getAll);
router.post(
  '/',
  auth('user', 'manager'),
  validateRequest(createGadgetValidationSchema),
  GadgetController.create
);
router.post(
  '/bulk-delete',
  auth('manager'),
  validateRequest(bulkDeleteGadgetsValidationSchema),
  GadgetController.bulkRemove
);
router.get('/:id', auth('user', 'manager'), GadgetController.getById);
router.patch(
  '/:id',
  auth('user', 'manager'),
  validateRequest(updateGadgetValidationSchema),
  GadgetController.update
);
router.delete('/:id', auth('user', 'manager'), GadgetController.remove);

export const GadgetRoutes = router;
