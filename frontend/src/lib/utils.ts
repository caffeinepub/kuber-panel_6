import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(timestamp: bigint): { date: string; time: string } {
  const ms = Number(timestamp / BigInt(1_000_000));
  const d = new Date(ms);
  return {
    date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

export function formatAmount(amount: bigint): string {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

export function getMethodLabel(method: { __kind__: string }): string {
  switch (method.__kind__) {
    case 'usdt': return 'USDT';
    case 'bank': return 'Bank';
    case 'upi': return 'UPI';
    default: return 'Unknown';
  }
}

export function getMethodDetails(method: { __kind__: string; usdt?: string; bank?: string; upi?: string }): string {
  if (method.__kind__ === 'usdt' && method.usdt) return method.usdt;
  if (method.__kind__ === 'bank' && method.bank) return method.bank;
  if (method.__kind__ === 'upi' && method.upi) return method.upi;
  return '';
}

export const FUND_TYPES = [
  { key: 'gaming', label: 'Gaming Fund', percent: 15, color: 'text-blue-400' },
  { key: 'stock', label: 'Stock Fund', percent: 30, color: 'text-green-400' },
  { key: 'political', label: 'Political Fund', percent: 30, color: 'text-purple-400' },
  { key: 'mix', label: 'Mix Fund', percent: 25, color: 'text-orange-400' },
];

export function getFundCommission(activities: Array<{ fundType: string; amount: bigint; isCredit: boolean }>) {
  const commissions: Record<string, number> = {};
  for (const ft of FUND_TYPES) {
    const credits = activities
      .filter(a => a.fundType === ft.key && a.isCredit)
      .reduce((sum, a) => sum + Number(a.amount), 0);
    commissions[ft.key] = Math.floor(credits * ft.percent / 100);
  }
  return commissions;
}
