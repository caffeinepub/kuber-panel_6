import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WelcomeModalProps {
  userName: string;
  onClose: () => void;
}

export default function WelcomeModal({ userName, onClose }: WelcomeModalProps) {
  const [countdown, setCountdown] = useState(10);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    if (countdown <= 0) {
      onClose();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm bg-card border border-border/50 rounded-2xl shadow-2xl overflow-hidden">
        {/* Gold header bar */}
        <div className="bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Circular logo in header */}
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/60 shadow-md flex-shrink-0">
              {logoError ? (
                <div className="w-full h-full flex items-center justify-center bg-amber-700 text-white text-sm font-bold">
                  K
                </div>
              ) : (
                <img
                  src="/assets/generated/kuber-panel-logo.dim_512x512.png"
                  alt="Kuber Panel"
                  className="w-full h-full object-cover"
                  onError={() => setLogoError(true)}
                />
              )}
            </div>
            <span className="font-bold text-white text-lg">Kuber Panel</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body */}
        <div className="px-6 py-6 space-y-5 text-center">
          {/* Circular logo in body */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-primary/30 shadow-lg">
              {logoError ? (
                <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground text-2xl font-bold">
                  K
                </div>
              ) : (
                <img
                  src="/assets/generated/kuber-panel-logo.dim_512x512.png"
                  alt="Kuber Panel"
                  className="w-full h-full object-cover"
                  onError={() => setLogoError(true)}
                />
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">Welcome, {userName}! 🎉</h2>
            <p className="text-sm text-muted-foreground">
              You're now logged in to Kuber Panel. Explore your investment dashboard and track your commissions in real time.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button onClick={onClose} className="w-full">
              Get Started
            </Button>
            <p className="text-xs text-muted-foreground">
              Auto-closing in {countdown} second{countdown !== 1 ? 's' : ''}…
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
