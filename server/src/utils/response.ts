import { Response } from 'express';
import { ApiResponse } from '../types';

export function sendSuccess<T>(res: Response, data: T, message?: string, statusCode = 200): Response {
  const body: ApiResponse<T> = { success: true, data, message };
  return res.status(statusCode).json(body);
}

export function sendError(res: Response, message: string, statusCode = 400): Response {
  const body: ApiResponse = { success: false, message };
  return res.status(statusCode).json(body);
}

export function sendPaginated<T>(
  res: Response,
  data: T,
  total: number,
  page: number,
  limit: number
): Response {
  const body: ApiResponse<T> = {
    success: true,
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
  return res.status(200).json(body);
}
