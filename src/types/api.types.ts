import type { PickPrimitives } from './common.types';

export interface PaginationMeta {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  links?: {
    previous?: string;
    next?: string;
  };
}

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: {
    pagination?: PaginationMeta;
    [key: string]: unknown;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  searchFields?: string;
  searchJoin?: 'and' | 'or';
  searchDate?: string;
  searchNull?: string;
  searchHas?: string;
  searchInclude?: string;
  orderBy?: string;
  sortedBy?: 'asc' | 'desc';
  include?: string;
  filter?: string;
  skipCache?: boolean;
  isRandom?: number;
  date?: string
}

export type QueryParams<T extends object = Record<string, never>> =
  PaginationParams & Partial<PickPrimitives<T>>;
