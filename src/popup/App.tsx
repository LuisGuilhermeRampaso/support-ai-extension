import { useState, useEffect } from 'react';
import { Sparkles, Settings, History } from 'lucide-react';
import type { AppView } from '../utils/types';
import { getUsageInfo } from '../utils/storage';
import Home from './pages/Home';
import SettingsPage from './pages/Settings';
import HistoryPage from './pages/History';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [usagePercent, setUsagePercent] = useState(0);

  async function loadUsage() {
    const info = await getUsageInfo();
    setUsagePercent(info.percentage);
  }

  useEffect(() => {
    loadUsage();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-4 py-3 border-b border-surface-200 bg-surface shrink-0">
        <div className="flex items-center gap-1.5">
          <Sparkles size={16} className="text-accent" />
          <span className="text-sm font-bold text-text">SupportAI</span>
        </div>
        <div className="flex items-center gap-2">
          {usagePercent > 0 && (
            <div
              className="w-16 h-1 bg-surface-100 rounded-full overflow-hidden"
              title={`${Math.round(usagePercent)}% do limite mensal usado`}
            >
              <div
                className="h-full bg-accent rounded-full transition-all"
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
          )}
          <button
            onClick={() => setView(view === 'history' ? 'home' : 'history')}
            className={`p-1.5 rounded-lg transition-colors ${
              view === 'history'
                ? 'text-accent bg-accent/10'
                : 'text-text-dim hover:text-text hover:bg-surface-50'
            }`}
            title="Histórico"
          >
            <History size={16} />
          </button>
          <button
            onClick={() => setView(view === 'settings' ? 'home' : 'settings')}
            className={`p-1.5 rounded-lg transition-colors ${
              view === 'settings'
                ? 'text-accent bg-accent/10'
                : 'text-text-dim hover:text-text hover:bg-surface-50'
            }`}
            title="Configurações"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">
        {view === 'home' && <Home onUsageChange={loadUsage} />}
        {view === 'settings' && <SettingsPage onProfileChange={loadUsage} />}
        {view === 'history' && <HistoryPage />}
      </main>
    </div>
  );
}
