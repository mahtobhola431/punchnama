import { Request } from 'express';
import { Document, Types } from 'mongoose';

export type UserRole = 'ADMIN' | 'INFLUENCER' | 'WRITER';
export type ProjectStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED' | 'ARCHIVED';
export type ConfidentialityLevel = 'PRIVATE' | 'INVITE_ONLY';
export type SuggestionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type LicenseType = 'EXCLUSIVE' | 'NON_EXCLUSIVE';
export type PaymentStatus = 'CREATED' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface JwtPayload {
  userId: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: UserRole;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
