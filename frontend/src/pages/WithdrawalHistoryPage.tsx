import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Clock, CheckCircle, Hash, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  getAllWithdrawalLocalRecords,
  getWithdrawalLocalRecordsByUser,
  type WithdrawalLocalRecord,
} from '../lib/auth';

const ADMIN_EMAIL = 'teamofindia97@gmail.com';

export default function WithdrawalHistoryPage() {
  const navigate = useNavigate();
  const { email, isAdmin: ctxIsAdmin } = useAuth();
  const isAdmin = ctxIsAdmin || email === ADMIN_EMAIL;

  const [records, setRecords] = useState<WithdrawalLocalRecord[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const loadRecords = () => {
    let data: WithdrawalLocalRecord[];
    if (isAdmin) {
      data = getAllWithdrawalLocalRecords();
    } else {
      data = email ? getWithdrawalLocalRecordsByUser(email) : [];
    }
    // Sort most-recent-first
    data.sort((a, b) => b.timestamp - a.timestamp);
    setRecords(data);
    setLastUpdated(new Date());
  };

  useEffect(() => {
    loadRecords();
    const interval = setInterval(loadRecords, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, isAdmin]);

  const getMethodBadgeClass = (method: string) => {
    if (method === 'USDT') return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    if (method === 'Bank') return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate({ to: '/dashboard' })}
            className="w-9 h-9 rounded-full bg-secondary/50 hover:bg-secondary flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-brand font-bold gold-text">Withdrawal History</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isAdmin ? 'All users withdrawal records' : 'Your withdrawal records'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw className="w-3 h-3" />
          <span>{lastUpdated.toLocaleTimeString()}</span>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="navy-card rounded-xl p-12 text-center gold-border">
          <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Withdrawal Records</h3>
          <p className="text-muted-foreground/60 text-sm mb-6">
            {isAdmin
              ? 'No withdrawals have been submitted yet.'
              : 'You have not made any withdrawal requests yet.'}
          </p>
          <button
            onClick={() => navigate({ to: '/withdrawal' })}
            className="gold-gradient text-navy font-bold px-6 py-3 rounded-xl"
          >
            Make a Withdrawal
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            {records.length} record{records.length !== 1 ? 's' : ''}
          </p>

          {/* Desktop Table */}
          <div className="hidden md:block navy-card rounded-xl overflow-hidden gold-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gold/20 bg-gold/5">
                    <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Date</th>
                    <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Time</th>
                    <th className="text-right px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Amount</th>
                    <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Method</th>
                    <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Details</th>
                    <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Transaction ID</th>
                    <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">Status</th>
                    {isAdmin && (
                      <th className="text-left px-4 py-3 text-gold font-semibold text-xs uppercase tracking-wider whitespace-nowrap">User</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {records.map((record, idx) => (
                    <tr
                      key={record.transactionId || idx}
                      className={`border-b border-border/20 transition-colors hover:bg-gold/5 ${
                        idx % 2 === 0 ? 'bg-transparent' : 'bg-secondary/20'
                      }`}
                    >
                      <td className="px-4 py-3 text-foreground/80 whitespace-nowrap">{record.date}</td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{record.time}</td>
                      <td className="px-4 py-3 font-brand font-bold text-gold text-right whitespace-nowrap">
                        ₹{record.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium whitespace-nowrap ${getMethodBadgeClass(record.method)}`}>
                          {record.method}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs max-w-[160px] truncate" title={record.details}>
                        {record.details}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gold/80 whitespace-nowrap">
                        {record.transactionId || <span className="text-muted-foreground/40 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                          <CheckCircle className="w-3 h-3 flex-shrink-0" />
                          {record.status || 'Transfer Successfully'}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-muted-foreground text-xs max-w-[120px] truncate" title={record.userEmail}>
                          {record.userEmail || '—'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {records.map((record, idx) => (
              <div
                key={record.transactionId || idx}
                className="navy-card rounded-xl p-4 space-y-3 gold-border"
              >
                {/* Top row */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gold font-brand font-bold text-lg">
                      ₹{record.amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-muted-foreground">{record.date} · {record.time}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border font-medium ${getMethodBadgeClass(record.method)}`}>
                    {record.method}
                  </span>
                </div>

                {/* Details */}
                {record.details && (
                  <div className="text-xs text-muted-foreground font-mono bg-secondary/30 rounded-lg px-3 py-2 break-all">
                    {record.details}
                  </div>
                )}

                {/* Transaction ID */}
                <div className="flex items-center gap-2">
                  <Hash className="w-3 h-3 text-muted-foreground/50 flex-shrink-0" />
                  <span className="font-mono text-xs text-gold/80 break-all">
                    {record.transactionId || '—'}
                  </span>
                </div>

                {/* Status */}
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-success" />
                  <span className="text-xs text-success font-medium">
                    {record.status || 'Transfer Successfully'}
                  </span>
                </div>

                {/* Admin: show user email */}
                {isAdmin && record.userEmail && (
                  <div className="text-xs text-muted-foreground/50 border-t border-border/30 pt-2">
                    User: {record.userEmail}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
