import React from 'react';
import { Link } from '@tanstack/react-router';
import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface DashboardOptionBoxProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  to: string;
  locked?: boolean;
  color?: string;
  badge?: string;
}

export default function DashboardOptionBox({
  title,
  subtitle,
  icon: Icon,
  to,
  locked = false,
  color = 'text-gold',
  badge,
}: DashboardOptionBoxProps) {
  const content = (
    <div
      className={cn(
        'navy-card rounded-xl p-4 flex flex-col items-center gap-2 text-center transition-all duration-200 cursor-pointer group relative overflow-hidden',
        locked
          ? 'opacity-50 cursor-not-allowed'
          : 'hover:border-gold/40 hover:shadow-gold hover:-translate-y-0.5 active:translate-y-0'
      )}
    >
      {/* Shimmer effect */}
      {!locked && (
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'linear-gradient(135deg, transparent 40%, oklch(0.78 0.16 75 / 0.05) 50%, transparent 60%)',
          }}
        />
      )}

      {/* Lock overlay */}
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/40 rounded-xl z-10">
          <span className="text-lg">🔒</span>
        </div>
      )}

      {/* Icon */}
      <div className={cn(
        'w-10 h-10 rounded-full flex items-center justify-center',
        locked ? 'bg-muted/30' : 'bg-gold/10 group-hover:bg-gold/20 transition-colors'
      )}>
        <Icon className={cn('w-5 h-5', locked ? 'text-muted-foreground' : color)} />
      </div>

      {/* Text */}
      <div>
        <p className={cn('text-sm font-semibold leading-tight', locked ? 'text-muted-foreground' : 'text-foreground')}>
          {title}
        </p>
        {subtitle && (
          <p className={cn('text-xs mt-0.5', locked ? 'text-muted-foreground/50' : 'text-gold font-bold')}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Badge */}
      {badge && !locked && (
        <span className="absolute top-2 right-2 text-xs px-1.5 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/30 font-medium">
          {badge}
        </span>
      )}
    </div>
  );

  if (locked) {
    return content;
  }

  return <Link to={to}>{content}</Link>;
}
