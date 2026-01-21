import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatCurrencyWithCents(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatDateShort(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(d);
}

export function getPropertyTypeLabel(type: string): string {
  const types: Record<string, string> = {
    "single-family": "Single Family",
    "multi-family": "Multi-Family",
    "commercial": "Commercial",
    "condo": "Condo",
    "townhouse": "Townhouse",
    "land": "Land",
    "mixed-use": "Mixed Use",
  };
  return types[type] || type;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    expired: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    terminated: "bg-red-500/10 text-red-600 dark:text-red-400",
    sold: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
    pending: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  };
  return colors[status] || "bg-slate-500/10 text-slate-600";
}

export function getTransactionCategoryLabel(category: string): string {
  const categories: Record<string, string> = {
    rent: "Rent",
    maintenance: "Maintenance",
    utilities: "Utilities",
    taxes: "Property Taxes",
    insurance: "Insurance",
    mortgage: "Mortgage",
    hoa: "HOA Fees",
    management: "Property Management",
    repairs: "Repairs",
    legal: "Legal Fees",
    other: "Other",
  };
  return categories[category] || category;
}

export function calculateROI(
  annualIncome: number,
  annualExpenses: number,
  propertyValue: number
): number {
  const netOperatingIncome = annualIncome - annualExpenses;
  return (netOperatingIncome / propertyValue) * 100;
}

export function calculateCashFlow(
  monthlyIncome: number,
  monthlyExpenses: number
): number {
  return monthlyIncome - monthlyExpenses;
}
