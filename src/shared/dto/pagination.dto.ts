/**
 * ================================================================
 * 📌 DTO للـ Pagination
 * ================================================================
 */

import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO لـ Pagination (Query Parameters)
 */
export class PaginationDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(1000)
  limit?: number = 20;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(0)
  offset?: number = 0;

  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @IsString()
  search?: string;
}

/**
 * واجهة الـ Pagination (للاستخدام الداخلي)
 */
export interface PaginationOptions {
  limit: number;
  offset: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  search?: string;
}

/**
 * واجهة نتيجة الـ Pagination
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * تحويل PaginationDto إلى Mongoose Query Options
 */
export function toMongooseOptions(
  dto: PaginationDto
): {
  skip: number;
  limit: number;
  sort: Record<string, 1 | -1>;
} {
  return {
    skip: dto.offset || 0,
    limit: dto.limit || 20,
    sort: { [dto.sortBy || 'createdAt']: dto.sortOrder === 'desc' ? -1 : 1 },
  };
}