import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { TrendingUp, RefreshCw, ArrowDownCircle, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useActor } from '../hooks/useActor';
import type { FundActivity } from '../backend';

const ADMIN_EMAIL = 'teamofindia97@gmail.com';

const FUND_COMMISSIONS = [
  { key: 'gaming', label: 'Gaming Fund', rate: 0.15, rateLabel: '15%' },
  { key: 'stock', label: 'Stock Fund', rate: 0.30, rateLabel: '30%' },
  { key: 'political', label: 'Political Fund', rate: 0.30, rateLabel: '30%' },
  { key: 'mix', label: 'Mix Fund', rate: 0.25, rateLabel: '25%' },
];

interface CommissionRow {
  label: string;
  rateLabel: string;
  creditTotal: number;
  commission: number;
}

export default function MyCommissionPage() {
  const navigate = useNavigate();
  const { email } = useAuth();
  const { actor } = useActor();
  const isAdmin = email === ADMIN_EMAIL;

  const [commissions, setCommissions] = useState<CommissionRow[]>([]);
  const [totalCommission, setTotalCommission] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(true);

  const fetchAndCalculate = useCallback(async () => {
    if (!actor) return;
    try {
      let activities: FundActivity[] = [];

      if (isAdmin) {
        activities = await actor.getAllFundActivities();
      } else {
        activities = await actor.getUserFundActivities();
      }

      const rows: CommissionRow[] = FUND_COMMISSIONS.map(({ key, label, rate, rateLabel }) => {
        const creditTotal = activities
          .filter(a => a.fundType.toLowerCase() === key && a.isCredit)
          .reduce((sum, a) => sum + Number(a.amount), 0);
        const commission = creditTotal * rate;
        return { label, rateLabel, creditTotal, commission };
      });

      const total = rows.reduce((sum, r) => sum + r.commission, 0);
      setCommissions(rows);
      setTotalCommission(total);
      setLastUpdated(new Date());
      setIsLoading(false);
    } catch {
      setIsLoading(false);
    }
  }, [actor, isAdmin]);

  useEffect(() => {
    fetchAndCalculate();
    const interval = setInterval(fetchAndCalculate, 2500);
    return () => clearInterval(interval);
  }, [fetchAndCalculate]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">My Commission</h1>
              <p className="text-xs text-muted-foreground">
                {isAdmin ? 'All Users — Live Commission' : 'Your Live Commission'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
            <span>Live</span>
          </div>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          <span className="text-xs text-emerald-400 font-medium">
            Auto-updating every 2.5s — Last: {lastUpdated.toLocaleTimeString()}
          </span>
        </div>

        {/* Commission Breakdown Card */}
        <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
              Fund Commission Breakdown
            </h2>
          </div>

          {isLoading ? (
            <div className="p-10 text-center text-muted-foreground">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
              <p className="text-sm">Loading commission data...</p>
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {commissions.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between px-4 py-4 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-foreground font-medium text-sm">{row.label}</span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">
                        {row.rateLabel}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Credits: {formatCurrency(row.creditTotal)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-primary font-bold text-base">
                      {formatCurrency(row.commission)}
                    </p>
                    <p className="text-xs text-muted-foreground">Commission</p>
                  </div>
                </div>
              ))}

              {/* Total Row */}
              <div className="flex items-center justify-between px-4 py-4 bg-primary/5">
                <div>
                  <span className="text-foreground font-bold text-base">Total Commission</span>
                  <p className="text-xs text-muted-foreground mt-0.5">All funds combined</p>
                </div>
                <div className="text-right">
                  <p className="text-primary font-extrabold text-xl">
                    {formatCurrency(totalCommission)}
                  </p>
                  <p className="text-xs text-emerald-400 font-medium">Earned</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Withdraw Button */}
        <button
          onClick={() => navigate({ to: '/withdrawal' })}
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-xl transition-all shadow-lg text-base"
        >
          <ArrowDownCircle className="w-5 h-5" />
          Withdraw Now
        </button>

        <p className="text-center text-xs text-muted-foreground">
          Commission is calculated on credit transactions only
        </p>
      </div>
    </div>
  );
}
