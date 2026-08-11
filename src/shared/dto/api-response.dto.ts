/**
 * ================================================================
 * 📌 DTO للاستجابة الموحدة للـ API
 * ================================================================
 */

import { HttpStatus } from '../../core/constants';

/**
 * واجهة الاستجابة الأساسية
 */
export interface ApiResponse<T = any> {
  status: number;
  success: boolean;
  message?: string;
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
  requestId?: string;
  timestamp: string;
}

/**
 * واجهة الخطأ
 */
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

/**
 * واجهة الـ Meta (للـ Pagination)
 */
export interface ApiMeta {
  total?: number;
  limit?: number;
  offset?: number;
  hasMore?: boolean;
  [key: string]: any;
}

/**
 * إنشاء استجابة نجاح
 */
export function successResponse<T>(
  data: T,
  message?: string,
  meta?: ApiMeta
): ApiResponse<T> {
  return {
    status: HttpStatus.OK,
    success: true,
    message,
    data,
    meta,
    timestamp: new Date().toISOString(),
  };
}

/**
 * إنشاء استجابة نجاح مع Created (201)
 */
export function createdResponse<T>(
  data: T,
  message?: string,
  meta?: ApiMeta
): ApiResponse<T> {
  return {
    status: HttpStatus.CREATED,
    success: true,
    message: message || 'Resource created successfully',
    data,
    meta,
    timestamp: new Date().toISOString(),
  };
}

/**
 * إنشاء استجابة خطأ
 */
export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: any,
  requestId?: string
): ApiResponse<null> {
  return {
    status,
    success: false,
    error: {
      code,
      message,
      details,
    },
    requestId,
    timestamp: new Date().toISOString(),
  };
}

/**
 * إنشاء استجابة Pagination
 */
export function paginatedResponse<T>(
  items: T[],
  total: number,
  limit: number,
  offset: number,
  message?: string
): ApiResponse<T[]> {
  return {
    status: HttpStatus.OK,
    success: true,
    message: message || 'Data retrieved successfully',
    data: items,
    meta: {
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * إنشاء استجابة No Content (204)
 */
export function noContentResponse(message?: string): ApiResponse<null> {
  return {
    status: HttpStatus.NO_CONTENT,
    success: true,
    message: message || 'No content',
    timestamp: new Date().toISOString(),
  };
}