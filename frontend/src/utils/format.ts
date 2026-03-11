import clsx, { type ClassValue } from 'clsx';
import { format, parseISO } from 'date-fns';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDate(date: string): string {
  try {
    return format(parseISO(date), 'dd MMM yyyy');
  } catch {
    return date;
  }
}

export function formatMonth(month: string): string {
  try {
    return format(parseISO(month + '-01'), 'MMMM yyyy');
  } catch {
    return month;
  }
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getMonthString(date?: Date): string {
  const d = date || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function cn(...classes: ClassValue[]): string {
  return clsx(...classes);
}
