import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown, Activity, Zap } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAuth } from '../contexts/AuthContext';
import { useAddFundActivity, useGetUserFundActivities } from '../hooks/useQueries';
import { FUND_TYPES, formatAmount } from '../lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LocalEntry {
  id: string;
  fundType: string;
  amount: bigint;
  isCredit: boolean;
  timestamp: Date;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRealTime(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
}

function generateRealisticAmount(): bigint {
  const ranges = [
    { min: 500, max: 2000, weight: 30 },
    { min: 2000, max: 5000, weight: 30 },
    { min: 5000, max: 15000, weight: 25 },
    { min: 15000, max: 30000, weight: 10 },
    { min: 30000, max: 50000, weight: 5 },
  ];
  const totalWeight = ranges.reduce((s, r) => s + r.weight, 0);
  let rand = Math.random() * totalWeight;
  let chosen = ranges[0];
  for (const r of ranges) {
    rand -= r.weight;
    if (rand <= 0) { chosen = r; break; }
  }
  const raw = Math.floor(Math.random() * (chosen.max - chosen.min) + chosen.min);
  return BigInt(Math.round(raw / 100) * 100);
}

// ─── Activity Row ─────────────────────────────────────────────────────────────

function LocalActivityRow({ entry }: { entry: LocalEntry }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-border/30 last:border-0 animate-ticker">
      <div className="flex items-center gap-2">
        {entry.isCredit ? (
          <TrendingUp className="w-4 h-4 text-success flex-shrink-0" />
        ) : (
          <TrendingDown className="w-4 h-4 text-destructive flex-shrink-0" />
        )}
        <div>
          <p className={`text-sm font-semibold ${entry.isCredit ? 'text-success' : 'text-destructive'}`}>
            {entry.isCredit ? '+' : '-'}{formatAmount(entry.amount)}
          </p>
          <p className="text-xs text-muted-foreground font-mono">{formatRealTime(entry.timestamp)}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className={`text-xs px-2 py-0.5 rounded-full font-bold tracking-wide ${
          entry.isCredit
            ? 'bg-success/10 text-success border border-success/20'
            : 'bg-destructive/10 text-destructive border border-destructive/20'
        }`}>
          {entry.isCredit ? 'CREDIT' : 'DEBIT'}
        </span>
        <span className="text-xs text-muted-foreground/60 capitalize">{entry.fundType}</span>
      </div>
    </div>
  );
}

// ─── Admin Fund Tab ───────────────────────────────────────────────────────────

function AdminFundTab({ fundType }: { fundType: string }) {
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const addActivity = useAddFundActivity();
  const scrollRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef(0);

  const generateEntry = useCallback(() => {
    const amount = generateRealisticAmount();
    const isCredit = Math.random() > 0.35;
    const now = new Date();
    const id = `${fundType}-${Date.now()}-${++counterRef.current}`;

    // Add to local state immediately with real timestamp
    const newEntry: LocalEntry = { id, fundType, amount, isCredit, timestamp: now };
    setEntries(prev => [...prev, newEntry]);

    // Also persist to backend (fire and forget)
    addActivity.mutate({ fundType, amount, isCredit });
  }, [fundType, addActivity]);

  // Start auto-generation immediately on mount, never stop until unmount
  useEffect(() => {
    // Fire immediately
    generateEntry();

    // Then every 2.5 seconds
    const interval = setInterval(generateEntry, 2500);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fundType]);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div>
      {/* Live indicator bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-success font-bold uppercase tracking-wide">Live</span>
          <Zap className="w-3 h-3 text-gold" />
          <span className="text-xs text-muted-foreground">
            {entries.length > 0 ? `${entries.length} transactions` : 'Starting...'}
          </span>
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          {entries.length > 0 ? formatRealTime(entries[entries.length - 1].timestamp) : ''}
        </span>
      </div>

      {/* Transaction list */}
      <div
        ref={scrollRef}
        className="navy-card rounded-xl p-4 h-96 overflow-y-auto scrollbar-thin"
      >
        {entries.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
              Initializing live feed...
            </span>
          </div>
        ) : (
          entries.map((entry) => <LocalActivityRow key={entry.id} entry={entry} />)
        )}
      </div>

      {/* Summary bar */}
      {entries.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="bg-success/5 border border-success/20 rounded-lg p-2 text-center">
            <p className="text-xs text-muted-foreground">Total Credits</p>
            <p className="text-sm font-bold text-success">
              {formatAmount(entries.filter(e => e.isCredit).reduce((s, e) => s + e.amount, BigInt(0)))}
            </p>
          </div>
          <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-2 text-center">
            <p className="text-xs text-muted-foreground">Total Debits</p>
            <p className="text-sm font-bold text-destructive">
              {formatAmount(entries.filter(e => !e.isCredit).reduce((s, e) => s + e.amount, BigInt(0)))}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── User Fund Feed ───────────────────────────────────────────────────────────

function UserFundFeed() {
  const { data: userActivities, isLoading } = useGetUserFundActivities();
  const scrollRef = useRef<HTMLDivElement>(null);

  const sorted = [...(userActivities || [])].sort((a, b) => Number(a.timestamp - b.timestamp));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [userActivities]);

  return (
    <div
      ref={scrollRef}
      className="navy-card rounded-xl p-4 h-96 overflow-y-auto scrollbar-thin"
    >
      {isLoading ? (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
            Loading...
          </span>
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
          No fund activity yet.
        </div>
      ) : (
        sorted.map((activity, i) => {
          const ms = Number(activity.timestamp / BigInt(1_000_000));
          const d = new Date(ms);
          const entry: LocalEntry = {
            id: String(i),
            fundType: activity.fundType,
            amount: activity.amount,
            isCredit: activity.isCredit,
            timestamp: d,
          };
          return <LocalActivityRow key={i} entry={entry} />;
        })
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LiveFundActivityPage() {
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('gaming');

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-gold">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-brand font-bold gold-text">Live Fund Activity</h1>
        <div className="ml-auto flex items-center gap-1.5 bg-success/10 border border-success/30 rounded-full px-3 py-1">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-success font-bold tracking-wide">LIVE</span>
        </div>
      </div>

      {isAdmin ? (
        <>
          {/* Admin info banner */}
          <div className="mb-4 p-3 rounded-xl bg-gold/5 border border-gold/20 flex items-center gap-2">
            <Zap className="w-4 h-4 text-gold flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              <span className="text-gold font-bold">Admin View</span> — Transactions auto-generate every 2.5 seconds with real-time timestamps. Always ON.
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full mb-4 bg-secondary/50 p-1 rounded-xl">
              {FUND_TYPES.map((ft) => (
                <TabsTrigger
                  key={ft.key}
                  value={ft.key}
                  className="flex-1 text-xs data-[state=active]:bg-gold data-[state=active]:text-navy data-[state=active]:font-bold rounded-lg"
                >
                  {ft.label.split(' ')[0]}
                </TabsTrigger>
              ))}
            </TabsList>
            {FUND_TYPES.map((ft) => (
              <TabsContent key={ft.key} value={ft.key}>
                <AdminFundTab fundType={ft.key} />
              </TabsContent>
            ))}
          </Tabs>
        </>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-gold" />
            <span className="text-xs text-gold font-medium">Your Fund Activity</span>
          </div>
          <UserFundFeed />
        </div>
      )}
    </div>
  );
}
