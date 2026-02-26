import React, { useState, useEffect } from 'react';
import {
  Building2, Gamepad2, TrendingUp, Vote, Shuffle,
  Award, Activity, ArrowUpCircle, Key, History,
  HelpCircle, MessageCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import WelcomeModal from '../components/WelcomeModal';
import DashboardOptionBox from '../components/DashboardOptionBox';
import { useGetHelpLinks } from '../hooks/useQueries';
import { SiTelegram } from 'react-icons/si';

export default function Dashboard() {
  const { isAdmin, isActivated, email } = useAuth();
  const [showWelcome, setShowWelcome] = useState(false);
  const { data: helpLinks } = useGetHelpLinks();

  useEffect(() => {
    if (!isAdmin) {
      const shown = sessionStorage.getItem('welcome_shown');
      if (!shown) {
        setShowWelcome(true);
        sessionStorage.setItem('welcome_shown', '1');
      }
    }
  }, [isAdmin]);

  const options = [
    { title: 'Bank Account', subtitle: 'Add Account', icon: Building2, to: '/bank-account', color: 'text-blue-400' },
    { title: 'Gaming Fund', subtitle: '15% Commission', icon: Gamepad2, to: '/fund-activity?type=gaming', color: 'text-cyan-400' },
    { title: 'Stock Fund', subtitle: '30% Commission', icon: TrendingUp, to: '/fund-activity?type=stock', color: 'text-green-400' },
    { title: 'Political Fund', subtitle: '30% Commission', icon: Vote, to: '/fund-activity?type=political', color: 'text-purple-400' },
    { title: 'Mix Fund', subtitle: '25% Commission', icon: Shuffle, to: '/fund-activity?type=mix', color: 'text-orange-400' },
    { title: 'My Commission', subtitle: 'Earnings', icon: Award, to: '/commission', color: 'text-gold' },
    { title: 'Live Fund Activity', subtitle: 'Real-time', icon: Activity, to: '/fund-activity', color: 'text-red-400', badge: 'LIVE' },
    { title: 'Withdrawal', subtitle: 'USDT/Bank/UPI', icon: ArrowUpCircle, to: '/withdrawal', color: 'text-emerald-400' },
    { title: 'Activation', subtitle: 'Unlock Panel', icon: Key, to: '/activation', color: 'text-yellow-400' },
    { title: 'Withdrawal History', subtitle: 'Records', icon: History, to: '/withdrawal-history', color: 'text-indigo-400' },
    // Help & Support is always unlocked for all users
    { title: 'Help & Support', subtitle: 'Get Help', icon: HelpCircle, to: '/help-support', color: 'text-pink-400', alwaysUnlocked: true },
  ];

  // Default help link
  const telegramLink = helpLinks && helpLinks.length > 0
    ? helpLinks[0].url
    : 'https://t.me/kuberpanelgroup';

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {showWelcome && (
        <WelcomeModal
          userName={email || 'User'}
          onClose={() => setShowWelcome(false)}
        />
      )}

      {/* Welcome header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-brand font-bold gold-text">
              {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5 truncate max-w-xs">{email}</p>
          </div>
          {!isActivated && !isAdmin && (
            <div className="px-3 py-1.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium">
              Not Activated
            </div>
          )}
          {(isActivated || isAdmin) && (
            <div className="px-3 py-1.5 rounded-lg bg-success/10 border border-success/30 text-success text-xs font-medium">
              {isAdmin ? 'Admin' : 'Active'}
            </div>
          )}
        </div>
      </div>

      {/* Panel Administrator Help & Support */}
      <a
        href={telegramLink}
        target="_blank"
        rel="noopener noreferrer"
        className="block mb-6 p-3 rounded-xl border border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <SiTelegram className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-blue-400">Panel Administrator Help & Support</p>
            <p className="text-xs text-muted-foreground">{telegramLink}</p>
          </div>
          <MessageCircle className="w-4 h-4 text-blue-400 ml-auto flex-shrink-0" />
        </div>
      </a>

      {/* Activation notice for non-activated users */}
      {!isActivated && !isAdmin && (
        <div className="mb-4 p-3 rounded-xl border border-yellow-500/30 bg-yellow-500/5 text-yellow-400 text-sm">
          ⚠️ Your account is not activated. Please go to <strong>Activation</strong> to unlock all features.
        </div>
      )}

      {/* Options grid */}
      <div className="grid grid-cols-3 gap-3">
        {options.map((opt, i) => {
          const isActivationBox = opt.to === '/activation';
          // Help & Support is always unlocked (alwaysUnlocked flag), Activation box is always accessible
          const isLocked = !isActivated && !isAdmin && !isActivationBox && !(opt as { alwaysUnlocked?: boolean }).alwaysUnlocked;
          return (
            <DashboardOptionBox
              key={i}
              title={opt.title}
              subtitle={opt.subtitle}
              icon={opt.icon}
              to={opt.to}
              locked={isLocked}
              color={opt.color}
              badge={opt.badge}
            />
          );
        })}
      </div>
    </div>
  );
}
