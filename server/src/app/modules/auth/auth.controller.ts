import { Request, Response } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { AuthService } from './auth.service';

export const AuthController = {
  register: catchAsync(async (req: Request, res: Response) => {
    const result = await AuthService.registerUser(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Account registered successfully.',
      data: result,
    });
  }),

  login: catchAsync(async (req: Request, res: Response) => {
    const result = await AuthService.loginUser(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Signed in successfully.',
      data: result,
    });
  }),

  getMe: catchAsync(async (req: Request, res: Response) => {
    const result = await AuthService.getCurrentUser(req.user!.userId);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'User profile retrieved.',
      data: result,
    });
  }),
};
