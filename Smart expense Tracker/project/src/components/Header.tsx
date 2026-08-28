import { useEffect, useState } from 'react';
import { Wallet, Moon, Sun, Bell, BellOff } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getNotificationPermission,
  requestNotificationPermission,
  type NotificationPermission,
} from '../lib/notifications';
import type { ReactNode } from 'react';

interface HeaderProps {
  onNavigate?: (page: string) => void;
  rightSlot?: ReactNode;
}

export function Header({ rightSlot }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [notifPerm, setNotifPerm] = useState<NotificationPermission>('default');

  useEffect(() => {
    setNotifPerm(getNotificationPermission());
  }, []);

  const toggleNotifications = async () => {
    if (notifPerm === 'granted') {
      setNotifPerm('denied');
      return;
    }
    const result = await requestNotificationPermission();
    setNotifPerm(result);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm">
            <Wallet className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              FinTrack
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden sm:block">
              Smart Expense Tracker
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {rightSlot}
          <button
            onClick={toggleNotifications}
            className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={
              notifPerm === 'unsupported'
                ? 'Notifications not supported'
                : notifPerm === 'granted'
                ? 'Notifications enabled'
                : 'Enable notifications'
            }
            aria-label="Toggle notifications"
          >
            {notifPerm === 'granted' ? <Bell size={20} /> : <BellOff size={20} />}
          </button>
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
