import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { registerUser } from '../lib/auth';

export default function RegistrationPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      // registerUser signature: (email, password, name)
      const result = registerUser(email.trim(), password, name.trim() || email.split('@')[0]);
      if (result.success) {
        navigate({ to: '/login' });
      } else {
        setError(result.error || 'Registration failed.');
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
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 25% 25%, oklch(0.78 0.16 75) 0%, transparent 50%), radial-gradient(circle at 75% 75%, oklch(0.78 0.16 75) 0%, transparent 50%)',
      }} />

      <div className="w-full max-w-md relative z-10">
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
          <p className="text-muted-foreground text-sm mt-1">Create your account</p>
        </div>

        <div className="navy-card rounded-xl p-6 shadow-card gold-glow">
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground/80 text-sm font-medium">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-secondary/50 border-border/60 focus:border-gold/60 text-foreground placeholder:text-muted-foreground"
              />
            </div>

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
                  placeholder="Min. 6 characters"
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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-foreground/80 text-sm font-medium">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-secondary/50 border-border/60 focus:border-gold/60 text-foreground placeholder:text-muted-foreground"
              />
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
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </span>
              )}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-muted-foreground text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-gold hover:text-gold-bright font-medium transition-colors">
                Sign In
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
