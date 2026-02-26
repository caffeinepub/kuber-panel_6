import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate({ to: '/login' });
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10 pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Circular Logo */}
        <div className="relative">
          <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-primary/40 shadow-2xl shadow-primary/20">
            <img
              src="/assets/generated/kuber-panel-logo.dim_512x512.png"
              alt="Kuber Panel"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = 'none';
                const parent = target.parentElement;
                if (parent) {
                  parent.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-primary text-primary-foreground text-5xl font-bold">K</div>';
                }
              }}
            />
          </div>
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 scale-110 animate-pulse" />
        </div>

        {/* Brand name */}
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold text-foreground tracking-wide">Kuber Panel</h1>
          <p className="text-muted-foreground text-sm">Your Investment Dashboard</p>
        </div>

        {/* Loading dots */}
        <div className="flex gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-primary animate-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
