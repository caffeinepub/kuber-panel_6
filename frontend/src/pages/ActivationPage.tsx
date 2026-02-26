import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Key, CheckCircle, Copy, UserCheck, RefreshCw, Users, Shield, Clock } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import {
  validateAndUseActivationCode,
  generateActivationCode,
  adminActivateUser,
  isEmailActivated,
  getAllRegisteredUsers,
  getLatestCodeForEmail,
  getCodesForEmail,
} from '../lib/auth';

interface UserRowState {
  generatedCode: string | null;
  copied: boolean;
  activating: boolean;
}

interface RegisteredUser {
  email: string;
  name: string;
  isActivated: boolean;
}

export default function ActivationPage() {
  const { isAdmin, email, refreshActivation, isActivated } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Admin state
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [userRowStates, setUserRowStates] = useState<Record<string, UserRowState>>({});

  const refreshUserList = useCallback(() => {
    const users = getAllRegisteredUsers();
    setRegisteredUsers(users);

    // Initialize row states for new users (preserve existing state)
    setUserRowStates(prev => {
      const updated = { ...prev };
      for (const user of users) {
        if (!updated[user.email]) {
          const latest = getLatestCodeForEmail(user.email);
          updated[user.email] = {
            generatedCode: latest ? latest.code : null,
            copied: false,
            activating: false,
          };
        } else {
          // Refresh the generated code display if user was activated (codes invalidated)
          if (user.isActivated && updated[user.email].generatedCode) {
            const latest = getLatestCodeForEmail(user.email);
            updated[user.email] = {
              ...updated[user.email],
              generatedCode: latest ? latest.code : null,
              activating: false,
            };
          }
        }
      }
      return updated;
    });
  }, []);

  // Auto-refresh every 2 seconds for admin
  useEffect(() => {
    if (!isAdmin) return;
    refreshUserList();
    const interval = setInterval(refreshUserList, 2000);
    return () => clearInterval(interval);
  }, [isAdmin, refreshUserList]);

  // Listen for storage events (cross-tab updates)
  useEffect(() => {
    if (!isAdmin) return;
    const handleStorage = () => refreshUserList();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [isAdmin, refreshUserList]);

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) return;

    const result = validateAndUseActivationCode(code.trim(), email);
    if (result.valid) {
      adminActivateUser(email); // This also invalidates codes
      refreshActivation();
      setSuccess(true);
    } else {
      setError(result.error || 'Invalid code.');
    }
  };

  const handleGenerateCode = (userEmail: string) => {
    const newCode = generateActivationCode(userEmail);
    setUserRowStates(prev => ({
      ...prev,
      [userEmail]: { ...prev[userEmail], generatedCode: newCode, copied: false },
    }));
  };

  const handleCopyCode = (userEmail: string, codeText: string) => {
    navigator.clipboard.writeText(codeText).catch(() => {
      const el = document.createElement('textarea');
      el.value = codeText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    });
    setUserRowStates(prev => ({
      ...prev,
      [userEmail]: { ...prev[userEmail], copied: true },
    }));
    setTimeout(() => {
      setUserRowStates(prev => ({
        ...prev,
        [userEmail]: { ...prev[userEmail], copied: false },
      }));
    }, 2000);
  };

  const handleDirectActivate = (userEmail: string) => {
    setUserRowStates(prev => ({
      ...prev,
      [userEmail]: { ...prev[userEmail], activating: true },
    }));

    // Small delay for visual feedback
    setTimeout(() => {
      adminActivateUser(userEmail);
      refreshUserList();
    }, 300);
  };

  // Already activated user view
  if (!isAdmin && isActivated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-gold">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-brand font-bold gold-text">Activation</h1>
        </div>
        <div className="navy-card rounded-xl p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-success" />
          </div>
          <h2 className="text-xl font-brand font-bold text-success mb-2">Account Activated!</h2>
          <p className="text-muted-foreground text-sm">Your account is fully activated. All features are unlocked.</p>
        </div>
      </div>
    );
  }

  const activatedCount = registeredUsers.filter(u => u.isActivated).length;
  const pendingCount = registeredUsers.filter(u => !u.isActivated).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-gold">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-brand font-bold gold-text">
          {isAdmin ? 'Activation Dashboard' : 'Activation'}
        </h1>
      </div>

      {/* User activation form (non-admin) */}
      {!isAdmin && (
        <div className="navy-card rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
              <Key className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Enter Activation Code</h2>
              <p className="text-xs text-muted-foreground">Get your code from the Admin</p>
            </div>
          </div>

          {success ? (
            <div className="text-center py-4">
              <CheckCircle className="w-12 h-12 text-success mx-auto mb-3" />
              <p className="text-success font-semibold">Account Activated Successfully!</p>
              <p className="text-muted-foreground text-sm mt-1">All features are now unlocked.</p>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm text-foreground/80">Activation Code</Label>
                <Input
                  type="text"
                  placeholder="e.g. KP-ABC12-XY3Z"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  className="bg-secondary/50 border-border/60 focus:border-gold/60 font-mono"
                />
              </div>
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full gold-gradient text-navy font-bold gap-2">
                <Key className="w-4 h-4" />
                Activate Account
              </Button>
            </form>
          )}
        </div>
      )}

      {/* Admin: user activation management */}
      {isAdmin && (
        <div className="space-y-4">
          {/* Stats bar */}
          <div className="grid grid-cols-3 gap-3 mb-2">
            <div className="navy-card rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-foreground">{registeredUsers.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Total Users</p>
            </div>
            <div className="navy-card rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-success">{activatedCount}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Activated</p>
            </div>
            <div className="navy-card rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Pending</p>
            </div>
          </div>

          {/* Section header */}
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-gold" />
            <h2 className="font-semibold text-foreground/80 text-sm uppercase tracking-wider">
              Registered Users
            </h2>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-success">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              Live Updates
            </span>
          </div>

          {registeredUsers.length === 0 ? (
            <div className="navy-card rounded-xl p-10 text-center">
              <Users className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm font-medium">No users registered yet</p>
              <p className="text-muted-foreground/60 text-xs mt-1">New registrations will appear here automatically</p>
            </div>
          ) : (
            <div className="space-y-3">
              {registeredUsers.map((user) => {
                const rowState = userRowStates[user.email] || { generatedCode: null, copied: false, activating: false };
                const unusedCodeCount = getCodesForEmail(user.email).filter(c => !c.used).length;

                return (
                  <div
                    key={user.email}
                    className={`navy-card rounded-xl p-4 border transition-all duration-300 ${
                      user.isActivated
                        ? 'border-success/20 bg-success/5'
                        : 'border-border/30'
                    }`}
                  >
                    {/* User info */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-foreground text-sm truncate">{user.email}</p>
                          <Badge
                            className={
                              user.isActivated
                                ? 'bg-success/20 text-success border-success/40 text-xs shrink-0 px-2'
                                : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 text-xs shrink-0 px-2'
                            }
                          >
                            {user.isActivated ? (
                              <span className="flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Activated
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Pending
                              </span>
                            )}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{user.name}</p>
                      </div>
                    </div>

                    {/* Generated code display */}
                    {rowState.generatedCode && !user.isActivated && (
                      <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg bg-gold/5 border border-gold/20">
                        <Key className="w-3.5 h-3.5 text-gold/60 flex-shrink-0" />
                        <code className="text-xs font-mono text-gold flex-1 truncate tracking-wider">
                          {rowState.generatedCode}
                        </code>
                        <button
                          onClick={() => handleCopyCode(user.email, rowState.generatedCode!)}
                          className="text-muted-foreground hover:text-gold transition-colors flex-shrink-0 p-1 rounded"
                          title="Copy code"
                        >
                          {rowState.copied ? (
                            <CheckCircle className="w-4 h-4 text-success" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    )}

                    {/* Action buttons */}
                    {!user.isActivated && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleGenerateCode(user.email)}
                          className="flex-1 border-gold/30 text-gold hover:bg-gold/10 text-xs gap-1.5"
                        >
                          <RefreshCw className="w-3 h-3" />
                          {rowState.generatedCode ? 'New Code' : 'Generate Code'}
                          {unusedCodeCount > 0 && (
                            <span className="ml-0.5 text-muted-foreground text-xs">({unusedCodeCount})</span>
                          )}
                        </Button>

                        <Button
                          size="sm"
                          onClick={() => handleDirectActivate(user.email)}
                          disabled={rowState.activating}
                          className="flex-1 gold-gradient text-navy font-bold text-xs gap-1.5"
                        >
                          {rowState.activating ? (
                            <>
                              <span className="w-3 h-3 border-2 border-navy/30 border-t-navy rounded-full animate-spin" />
                              Activating...
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3 h-3" />
                              Activate
                            </>
                          )}
                        </Button>
                      </div>
                    )}

                    {/* Activated state */}
                    {user.isActivated && (
                      <div className="flex items-center justify-center gap-2 py-1 text-sm text-success font-medium">
                        <CheckCircle className="w-4 h-4" />
                        User is Activated
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
