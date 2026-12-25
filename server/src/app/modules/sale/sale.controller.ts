import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { SalesPeriod } from './sale.interface';
import { SaleService } from './sale.service';

const validPeriods: SalesPeriod[] = ['daily', 'weekly', 'monthly', 'yearly'];

export const SaleController = {
  create: catchAsync(async (req: Request, res: Response) => {
    const result = await SaleService.createSale(
      req.body,
      req.user!.userId,
      req.user!.role
    );
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Sale completed and inventory updated.',
      data: result,
    });
  }),

  getHistory: catchAsync(async (req: Request, res: Response) => {
    const rawPeriod = String(req.query.period || 'monthly').toLowerCase() as SalesPeriod;
    const period: SalesPeriod = validPeriods.includes(rawPeriod) ? rawPeriod : 'monthly';

    const result = await SaleService.getSalesHistory(
      period,
      req.user!.userId,
      req.user!.role
    );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Sales history retrieved successfully.',
      data: result,
    });
  }),
};
