import { useState } from 'react';
import { Link, useNavigate, useLocation, Outlet } from '@tanstack/react-router';
import { LogOut, Home, Coins } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';

export default function Layout() {
  const { email, isAdmin, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [logoError, setLogoError] = useState(false);

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  const isDashboard = location.pathname === '/dashboard';

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'oklch(0.12 0.02 250)' }}>
      {/* Header */}
      {isLoggedIn && (
        <header className="sticky top-0 z-50 border-b border-border/50" style={{ background: 'oklch(0.14 0.025 250)' }}>
          <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              {logoError ? (
                <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-brand font-bold text-navy">K</span>
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-gold/40 flex-shrink-0">
                  <img
                    src="/assets/generated/kuber-panel-logo.dim_512x512.png"
                    alt="Kuber Panel"
                    className="w-full h-full object-cover"
                    onError={() => setLogoError(true)}
                  />
                </div>
              )}
              <span className="font-brand font-bold text-lg gold-text">KUBER PANEL</span>
              {isAdmin && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/30 font-medium">
                  ADMIN
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2">
              {!isDashboard && (
                <Link to="/dashboard">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-gold">
                    <Home className="w-4 h-4" />
                  </Button>
                </Link>
              )}
              <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
                <Coins className="w-3 h-3 text-gold" />
                <span className="max-w-32 truncate">{email}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:text-destructive text-xs gap-1"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </header>
      )}

      {/* Main content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      {isLoggedIn && (
        <footer className="border-t border-border/30 py-4 text-center" style={{ background: 'oklch(0.13 0.02 250)' }}>
          <p className="text-muted-foreground/50 text-xs">
            © {new Date().getFullYear()} Kuber Panel — Built with{' '}
            <span className="text-gold">♥</span>{' '}
            using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'kuber-panel')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold/70 hover:text-gold transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      )}
    </div>
  );
}
