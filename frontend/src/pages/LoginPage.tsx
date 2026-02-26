import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { Eye, EyeOff, LogIn, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginUser } from '../lib/auth';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = loginUser(email.trim(), password);
      if (result.success) {
        login(email.trim(), result.isAdmin);
        navigate({ to: '/dashboard' });
      } else {
        setError(result.error || 'Login failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, oklch(0.10 0.03 250) 0%, oklch(0.14 0.025 250) 60%, oklch(0.12 0.03 260) 100%)',
      }}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 25% 25%, oklch(0.78 0.16 75) 0%, transparent 50%), radial-gradient(circle at 75% 75%, oklch(0.78 0.16 75) 0%, transparent 50%)',
      }} />

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            {logoError ? (
              <div className="w-24 h-24 rounded-full gold-gradient flex items-center justify-center shadow-gold">
                <span className="text-4xl font-brand font-bold text-navy">K</span>
              </div>
            ) : (
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gold/40 shadow-gold">
                <img
                  src="/assets/generated/kuber-panel-logo.dim_512x512.png"
                  alt="Kuber Panel"
                  className="w-full h-full object-cover"
                  onError={() => setLogoError(true)}
                />
              </div>
            )}
          </div>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Panel Administrator Help */}
        <div className="mb-4 p-3 rounded-lg border border-gold/20 bg-gold/5 flex items-center gap-3">
          <Coins className="w-4 h-4 text-gold flex-shrink-0" />
          <div className="text-xs text-muted-foreground">
            <span className="text-gold font-medium">Panel Administrator Help & Support: </span>
            <a href="https://t.me/kuberpanelgroup" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
              t.me/kuberpanelgroup
            </a>
          </div>
        </div>

        {/* Login Card */}
        <div className="navy-card rounded-xl p-6 shadow-card gold-glow">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground/80 text-sm font-medium">Gmail Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-secondary/50 border-border/60 focus:border-gold/60 text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground/80 text-sm font-medium">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-secondary/50 border-border/60 focus:border-gold/60 text-foreground placeholder:text-muted-foreground pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full gold-gradient text-navy font-bold text-base h-11 hover:opacity-90 transition-opacity"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-navy/30 border-t-navy rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </span>
              )}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-muted-foreground text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-gold hover:text-gold-bright font-medium transition-colors">
                Register
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-muted-foreground/50 text-xs mt-6">
          Kuber Panel © {new Date().getFullYear()} — Secure Financial Management
        </p>
      </div>
    </div>
  );
}
