import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, CheckCircle, Copy, Check, Wallet, Building2, Smartphone, Hash, ArrowUpCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { generateTransactionId, saveWithdrawalLocalRecord } from '../lib/auth';

type WithdrawalMethod = 'USDT' | 'Bank' | 'UPI';

interface SuccessData {
  amount: number;
  method: WithdrawalMethod;
  details: string;
  transactionId: string;
  date: string;
  time: string;
}

export default function WithdrawalPage() {
  const navigate = useNavigate();
  const { email } = useAuth();

  const [step, setStep] = useState<'form' | 'success'>('form');
  const [method, setMethod] = useState<WithdrawalMethod>('USDT');
  const [amount, setAmount] = useState('');
  const [usdtAddress, setUsdtAddress] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [upiId, setUpiId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState<SuccessData | null>(null);
  const [copied, setCopied] = useState(false);

  const getDetails = (): string => {
    if (method === 'USDT') return usdtAddress;
    if (method === 'Bank') return `${accountHolder} | ${bankAccount} | ${ifscCode}`;
    return upiId;
  };

  const validate = (): boolean => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter a valid amount');
      return false;
    }
    if (method === 'USDT' && !usdtAddress.trim()) {
      setError('Please enter your USDT wallet address');
      return false;
    }
    if (method === 'Bank' && (!bankAccount.trim() || !ifscCode.trim() || !accountHolder.trim())) {
      setError('Please fill all bank details');
      return false;
    }
    if (method === 'UPI' && !upiId.trim()) {
      setError('Please enter your UPI ID');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const txnId = generateTransactionId();
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
      const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const details = getDetails();

      saveWithdrawalLocalRecord({
        id: txnId,
        userEmail: email ?? 'unknown',
        transactionId: txnId,
        amount: Number(amount),
        method,
        details,
        date: dateStr,
        time: timeStr,
        timestamp: now.getTime(),
        status: 'Transfer Successfully',
      });

      setSuccessData({
        amount: Number(amount),
        method,
        details,
        transactionId: txnId,
        date: dateStr,
        time: timeStr,
      });
      setStep('success');
    } catch {
      setError('Withdrawal request failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (successData?.transactionId) {
      navigator.clipboard.writeText(successData.transactionId).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (step === 'success' && successData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="navy-card rounded-2xl p-6 text-center gold-border">
          {/* Success Icon */}
          <div className="w-20 h-20 rounded-full bg-success/15 flex items-center justify-center mx-auto mb-4 border-2 border-success/30">
            <CheckCircle className="w-10 h-10 text-success" />
          </div>

          <h2 className="text-2xl font-brand font-bold text-success mb-1">Transfer Successfully</h2>
          <p className="text-muted-foreground text-sm mb-6">Your withdrawal has been processed</p>

          {/* Details Card */}
          <div className="bg-secondary/40 rounded-xl p-4 space-y-3 text-left mb-5">
            <div className="flex justify-between items-center border-b border-border/30 pb-3">
              <span className="text-muted-foreground text-sm">Amount</span>
              <span className="text-gold font-brand font-bold text-lg">
                ₹{successData.amount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-border/30 pb-3">
              <span className="text-muted-foreground text-sm">Method</span>
              <span className="text-foreground font-medium text-sm">{successData.method}</span>
            </div>
            <div className="flex justify-between items-start border-b border-border/30 pb-3">
              <span className="text-muted-foreground text-sm">Details</span>
              <span className="text-foreground text-sm font-mono truncate max-w-[180px]">{successData.details}</span>
            </div>
            <div className="flex justify-between items-center border-b border-border/30 pb-3">
              <span className="text-muted-foreground text-sm">Date</span>
              <span className="text-foreground text-sm">{successData.date}</span>
            </div>
            <div className="flex justify-between items-center border-b border-border/30 pb-3">
              <span className="text-muted-foreground text-sm">Time</span>
              <span className="text-foreground text-sm">{successData.time}</span>
            </div>
            <div className="flex justify-between items-center border-b border-border/30 pb-3">
              <span className="text-muted-foreground text-sm">Status</span>
              <span className="text-success font-semibold text-sm flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                Transfer Successfully
              </span>
            </div>
            {/* Transaction ID */}
            <div className="flex justify-between items-start pt-1">
              <span className="text-muted-foreground text-sm flex items-center gap-1">
                <Hash className="w-3 h-3" />
                Transaction ID
              </span>
              <div className="flex items-center gap-2 max-w-[200px]">
                <span className="text-gold font-mono text-xs break-all">{successData.transactionId}</span>
                <button
                  onClick={handleCopy}
                  className="text-muted-foreground hover:text-gold transition-colors flex-shrink-0"
                  title="Copy Transaction ID"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate({ to: '/withdrawal-history' })}
            className="w-full gold-gradient text-navy font-bold h-11 rounded-xl flex items-center justify-center"
          >
            View Withdrawal History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate({ to: '/dashboard' })}
          className="w-9 h-9 rounded-full bg-secondary/50 hover:bg-secondary flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-brand font-bold gold-text">Withdrawal</h1>
      </div>

      <div className="navy-card rounded-xl overflow-hidden gold-border">
        {/* Method Selector */}
        <div className="p-4 border-b border-border/30">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider font-medium">Select Method</p>
          <div className="grid grid-cols-3 gap-2">
            {(['USDT', 'Bank', 'UPI'] as WithdrawalMethod[]).map(m => (
              <button
                key={m}
                onClick={() => { setMethod(m); setError(''); }}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all text-sm font-medium ${
                  method === m
                    ? 'border-gold/60 bg-gold/10 text-gold'
                    : 'border-border/50 text-muted-foreground hover:border-gold/30'
                }`}
              >
                {m === 'USDT' && <Wallet className="w-4 h-4" />}
                {m === 'Bank' && <Building2 className="w-4 h-4" />}
                {m === 'UPI' && <Smartphone className="w-4 h-4" />}
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Form Fields */}
        <div className="p-4 space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
              Amount (₹)
            </label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Enter withdrawal amount"
              className="w-full bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-gold/60 transition-colors"
            />
          </div>

          {/* USDT Fields */}
          {method === 'USDT' && (
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
                USDT Wallet Address (TRC20)
              </label>
              <input
                type="text"
                value={usdtAddress}
                onChange={e => setUsdtAddress(e.target.value)}
                placeholder="Enter TRC20 wallet address"
                className="w-full bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-gold/60 transition-colors font-mono text-sm"
              />
            </div>
          )}

          {/* Bank Fields */}
          {method === 'Bank' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={e => setAccountHolder(e.target.value)}
                  placeholder="Full name as per bank"
                  className="w-full bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-gold/60 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
                  Account Number
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={e => setBankAccount(e.target.value)}
                  placeholder="Enter account number"
                  className="w-full bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-gold/60 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
                  IFSC Code
                </label>
                <input
                  type="text"
                  value={ifscCode}
                  onChange={e => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SBIN0001234"
                  className="w-full bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-gold/60 transition-colors font-mono"
                />
              </div>
            </div>
          )}

          {/* UPI Fields */}
          {method === 'UPI' && (
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
                UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                placeholder="e.g. name@upi"
                className="w-full bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:border-gold/60 transition-colors"
              />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full gold-gradient text-navy font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-navy/30 border-t-navy rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <ArrowUpCircle className="w-4 h-4" />
                Submit Withdrawal Request
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
