import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { IGadgetQueryFilters } from './gadget.interface';
import { GadgetService } from './gadget.service';

export const GadgetController = {
  create: catchAsync(async (req: Request, res: Response) => {
    const result = await GadgetService.createGadget(req.body, req.user!.userId);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Gadget added to inventory.',
      data: result,
    });
  }),

  getAll: catchAsync(async (req: Request, res: Response) => {
    const filters = req.query as unknown as IGadgetQueryFilters;
    const result = await GadgetService.getAllGadgets(
      filters,
      req.user!.userId,
      req.user!.role
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Gadgets retrieved successfully.',
      meta: { total: result.length },
      data: result,
    });
  }),

  getById: catchAsync(async (req: Request, res: Response) => {
    const result = await GadgetService.getGadgetById(
      String(req.params.id),
      req.user!.userId,
      req.user!.role
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Gadget retrieved successfully.',
      data: result,
    });
  }),

  update: catchAsync(async (req: Request, res: Response) => {
    const result = await GadgetService.updateGadget(
      String(req.params.id),
      req.body,
      req.user!.userId,
      req.user!.role
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Gadget updated successfully.',
      data: result,
    });
  }),

  remove: catchAsync(async (req: Request, res: Response) => {
    const result = await GadgetService.deleteGadget(
      String(req.params.id),
      req.user!.userId,
      req.user!.role
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Gadget removed from inventory.',
      data: result,
    });
  }),

  bulkRemove: catchAsync(async (req: Request, res: Response) => {
    const result = await GadgetService.bulkDeleteGadgets(req.body.ids);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: `${result.deletedCount} gadget(s) deleted from inventory.`,
      data: result,
    });
  }),
};
