import type { ReactNode } from 'react';

export type StringOrNull = string | null;
export type NumberOrNull = number | null;
export type BooleanOrNull = boolean | null;
export type Nullable<T> = null | T;
export type TObj = Record<string, unknown>;

export type TOption = {
  value: string | number | boolean | NumberOrNull;
  label: string | number | ReactNode;
  renderLabel?: ReactNode;
  code?: string;
  unit?: string;
};

export type TTime = {
  hour: number;
  minute: number;
};

export interface ApiError {
  message?: string;
  errors?: Record<string, string[]> | unknown[];
}

export type StatusBadgeVariant =
  'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'cyan' | 'muted';

export type StatusVariant = StatusBadgeVariant;

export type MasterData = Record<string, unknown>;

export type Primitive =
  string | number | boolean | symbol | bigint | null | undefined;

export type PickPrimitives<T> = {
  [K in keyof T as [T[K]] extends [Primitive] ? K : never]: T[K];
};
