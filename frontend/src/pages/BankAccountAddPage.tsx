import React, { useState } from 'react';
import { ArrowLeft, Plus, CheckCircle, XCircle } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import {
  useGetMyBankAccounts,
  useGetAllBankAccounts,
  useAddBankAccount,
  useToggleBankAccountStatus,
} from '../hooks/useQueries';
import type { BankAccount } from '../backend';
import type { Principal } from '@icp-sdk/core/principal';

export default function BankAccountAddPage() {
  const { isAdmin } = useAuth();
  const { data: myAccounts, isLoading: loadingMine } = useGetMyBankAccounts();
  const { data: allAccounts, isLoading: loadingAll } = useGetAllBankAccounts();
  const addAccount = useAddBankAccount();
  const toggleStatus = useToggleBankAccountStatus();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    bankName: '', holderName: '', accountNumber: '', ifscCode: '',
    mobileNumber: '', internetBankingId: '', internetBankingPassword: '', upiId: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addAccount.mutateAsync(form);
    setForm({ bankName: '', holderName: '', accountNumber: '', ifscCode: '', mobileNumber: '', internetBankingId: '', internetBankingPassword: '', upiId: '' });
    setShowForm(false);
  };

  const handleToggle = async (user: Principal, index: number) => {
    await toggleStatus.mutateAsync({ user, accountIndex: BigInt(index) });
  };

  const renderAccount = (account: BankAccount, index: number, user?: Principal) => (
    <div key={index} className="navy-card rounded-xl p-4 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-foreground">{account.bankName}</p>
          <p className="text-sm text-muted-foreground">{account.holderName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={account.isActive ? 'default' : 'secondary'}
            className={account.isActive
              ? 'bg-success/20 text-success border border-success/30'
              : 'bg-destructive/10 text-destructive border border-destructive/30'
            }
          >
            {account.isActive ? (
              <><CheckCircle className="w-3 h-3 mr-1" />Active</>
            ) : (
              <><XCircle className="w-3 h-3 mr-1" />Deactivated</>
            )}
          </Badge>
          {isAdmin && user && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleToggle(user, index)}
              disabled={toggleStatus.isPending}
              className="text-xs border-gold/30 text-gold hover:bg-gold/10 h-7"
            >
              {account.isActive ? 'Deactivate' : 'Activate'}
            </Button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <div><span className="text-foreground/60">Account:</span> {account.accountNumber}</div>
        <div><span className="text-foreground/60">IFSC:</span> {account.ifscCode}</div>
        <div><span className="text-foreground/60">Mobile:</span> {account.mobileNumber}</div>
        <div><span className="text-foreground/60">UPI:</span> {account.upiId}</div>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-gold">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-brand font-bold gold-text">Bank Account</h1>
      </div>

      {/* Add button for users */}
      {!isAdmin && (
        <Button
          onClick={() => setShowForm(!showForm)}
          className="w-full mb-4 gold-gradient text-navy font-bold gap-2"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Cancel' : 'Add Bank Account'}
        </Button>
      )}

      {/* Add form */}
      {showForm && !isAdmin && (
        <form onSubmit={handleSubmit} className="navy-card rounded-xl p-5 mb-6 space-y-4">
          <h2 className="font-brand font-semibold text-lg text-foreground">Add New Account</h2>
          {[
            { key: 'bankName', label: 'Bank Name', placeholder: 'e.g. State Bank of India' },
            { key: 'holderName', label: 'Account Holder Name', placeholder: 'Full name as per bank' },
            { key: 'accountNumber', label: 'Account Number', placeholder: 'Enter account number' },
            { key: 'ifscCode', label: 'IFSC Code', placeholder: 'e.g. SBIN0001234' },
            { key: 'mobileNumber', label: 'Mobile Number', placeholder: 'Registered mobile number' },
            { key: 'internetBankingId', label: 'Internet Banking ID', placeholder: 'Net banking username' },
            { key: 'internetBankingPassword', label: 'Internet Banking Password', placeholder: 'Net banking password' },
            { key: 'upiId', label: 'UPI ID', placeholder: 'yourname@upi' },
          ].map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1">
              <Label className="text-sm text-foreground/80">{label}</Label>
              <Input
                type={key === 'internetBankingPassword' ? 'password' : 'text'}
                placeholder={placeholder}
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                required
                className="bg-secondary/50 border-border/60 focus:border-gold/60"
              />
            </div>
          ))}
          <Button
            type="submit"
            disabled={addAccount.isPending}
            className="w-full gold-gradient text-navy font-bold"
          >
            {addAccount.isPending ? 'Saving...' : 'Save Account'}
          </Button>
        </form>
      )}

      {/* User's accounts */}
      {!isAdmin && (
        <div className="space-y-3">
          <h2 className="font-semibold text-foreground/80 text-sm uppercase tracking-wider">My Accounts</h2>
          {loadingMine ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : myAccounts && myAccounts.length > 0 ? (
            myAccounts.map((acc, i) => renderAccount(acc, i))
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No bank accounts added yet.</div>
          )}
        </div>
      )}

      {/* Admin: all accounts */}
      {isAdmin && (
        <div className="space-y-4">
          <h2 className="font-semibold text-foreground/80 text-sm uppercase tracking-wider">All User Accounts</h2>
          {loadingAll ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : allAccounts && allAccounts.length > 0 ? (
            allAccounts.map(([principal, accounts]) => (
              <div key={principal.toString()} className="space-y-2">
                <p className="text-xs text-muted-foreground font-mono truncate px-1">
                  User: {principal.toString().slice(0, 20)}...
                </p>
                {accounts.map((acc, i) => renderAccount(acc, i, principal))}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No bank accounts found.</div>
          )}
        </div>
      )}
    </div>
  );
}
