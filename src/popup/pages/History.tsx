import { useState, useEffect } from 'react';
import type { HistoryEntry } from '../../utils/types';
import { TONE_LABELS } from '../../utils/types';
import { getHistory, removeFromHistory, toggleFavorite, clearHistory, searchHistory } from '../../utils/storage';
import { Search, Copy, Check, Trash2, Star, StarOff, Clock, ExternalLink, AlertTriangle } from 'lucide-react';

export default function History() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      searchHistory(searchQuery).then(setEntries);
    } else {
      loadHistory();
    }
  }, [searchQuery]);

  async function loadHistory() {
    const history = await getHistory();
    setEntries(history);
  }

  async function handleCopy(entry: HistoryEntry) {
    await navigator.clipboard.writeText(entry.output);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleDelete(id: string) {
    await removeFromHistory(id);
    loadHistory();
  }

  async function handleToggleFav(id: string) {
    await toggleFavorite(id);
    loadHistory();
  }

  async function handleClearAll() {
    await clearHistory();
    setShowClearConfirm(false);
    setEntries([]);
  }

  function formatDate(iso: string): string {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffMin < 1) return 'Agora';
    if (diffMin < 60) return `${diffMin}min atrás`;
    if (diffHrs < 24) return `${diffHrs}h atrás`;
    if (diffDays < 7) return `${diffDays}d atrás`;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }

  function truncate(text: string, max: number): string {
    if (text.length <= max) return text;
    return text.slice(0, max).trim() + '...';
  }

  const favorites = entries.filter((e) => e.favorite);
  const regular = entries.filter((e) => !e.favorite);

  return (
    <div className="flex flex-col gap-3 px-4 py-3 animate-fade-in">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar no histórico..."
          className="w-full bg-surface-50 border border-surface-200 rounded-input pl-9 pr-3 py-2 text-sm text-text placeholder:text-text-dim focus:border-accent/50 focus:ring-1 focus:ring-accent/20 focus:outline-none"
        />
      </div>

      {/* Clear all */}
      {entries.length > 0 && (
        <div className="flex justify-end">
          {showClearConfirm ? (
            <div className="flex items-center gap-2 text-xs animate-fade-in">
              <AlertTriangle size={12} className="text-warning" />
              <span className="text-text-muted">Limpar tudo?</span>
              <button onClick={handleClearAll} className="text-danger hover:underline font-medium">
                Sim
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="text-text-muted hover:underline"
              >
                Não
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="text-[10px] text-text-dim hover:text-danger transition-colors"
            >
              Limpar histórico
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {entries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Clock size={32} className="text-surface-200 mb-3" />
          <p className="text-sm text-text-muted">
            {searchQuery ? 'Nenhum resultado encontrado' : 'Nenhuma consulta ainda'}
          </p>
          <p className="text-xs text-text-dim mt-1">
            {searchQuery
              ? 'Tente termos diferentes'
              : 'Suas respostas geradas aparecerão aqui'}
          </p>
        </div>
      )}

      {/* Favorites section */}
      {favorites.length > 0 && (
        <div>
          <h3 className="text-[10px] font-semibold text-accent uppercase tracking-wider mb-2 flex items-center gap-1">
            <Star size={10} /> Favoritos
          </h3>
          <div className="flex flex-col gap-2">
            {favorites.map((entry) => (
              <HistoryCard
                key={entry.id}
                entry={entry}
                isExpanded={expandedId === entry.id}
                isCopied={copiedId === entry.id}
                onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                onCopy={() => handleCopy(entry)}
                onDelete={() => handleDelete(entry.id)}
                onToggleFav={() => handleToggleFav(entry.id)}
                formatDate={formatDate}
                truncate={truncate}
              />
            ))}
          </div>
        </div>
      )}

      {/* Regular entries */}
      {regular.length > 0 && (
        <div className="flex flex-col gap-2">
          {favorites.length > 0 && (
            <h3 className="text-[10px] font-semibold text-text-dim uppercase tracking-wider mt-1">
              Recentes
            </h3>
          )}
          {regular.map((entry) => (
            <HistoryCard
              key={entry.id}
              entry={entry}
              isExpanded={expandedId === entry.id}
              isCopied={copiedId === entry.id}
              onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
              onCopy={() => handleCopy(entry)}
              onDelete={() => handleDelete(entry.id)}
              onToggleFav={() => handleToggleFav(entry.id)}
              formatDate={formatDate}
              truncate={truncate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================
// History Card Component
// ============================================

interface HistoryCardProps {
  entry: HistoryEntry;
  isExpanded: boolean;
  isCopied: boolean;
  onToggle: () => void;
  onCopy: () => void;
  onDelete: () => void;
  onToggleFav: () => void;
  formatDate: (iso: string) => string;
  truncate: (text: string, max: number) => string;
}

function HistoryCard({
  entry,
  isExpanded,
  isCopied,
  onToggle,
  onCopy,
  onDelete,
  onToggleFav,
  formatDate,
  truncate,
}: HistoryCardProps) {
  return (
    <div
      className={`bg-surface-50 border rounded-card overflow-hidden transition-all ${
        isExpanded ? 'border-accent/30' : 'border-surface-200 hover:border-surface-300'
      }`}
    >
      {/* Collapsed header */}
      <button
        onClick={onToggle}
        className="w-full text-left px-3 py-2.5 flex items-start gap-2"
      >
        <span className="text-sm shrink-0 mt-0.5">
          {TONE_LABELS[entry.tone].emoji}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-text leading-snug">
            {truncate(entry.input, 80)}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-text-dim">{formatDate(entry.timestamp)}</span>
            {entry.pageTitle && (
              <span className="text-[10px] text-text-dim truncate max-w-[120px]">
                · {entry.pageTitle}
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-3 pb-3 animate-fade-in">
          <div className="border-t border-surface-200 pt-2 mb-2" />

          {/* Generated response */}
          <div className="bg-surface-100 rounded-input p-2.5 text-xs text-text leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
            {entry.output}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy();
                }}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
                  isCopied
                    ? 'bg-success/20 text-success'
                    : 'bg-surface-100 text-text-muted hover:bg-surface-200'
                }`}
              >
                {isCopied ? <Check size={11} /> : <Copy size={11} />}
                {isCopied ? 'Copiado!' : 'Copiar'}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFav();
                }}
                className="p-1 rounded-md text-text-dim hover:text-warning hover:bg-surface-100 transition-colors"
                title={entry.favorite ? 'Remover favorito' : 'Favoritar'}
              >
                {entry.favorite ? (
                  <Star size={13} className="text-warning fill-warning" />
                ) : (
                  <StarOff size={13} />
                )}
              </button>
              {entry.url && (
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 rounded-md text-text-dim hover:text-accent hover:bg-surface-100 transition-colors"
                  title="Abrir página original"
                >
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 rounded-md text-text-dim hover:text-danger hover:bg-surface-100 transition-colors"
              title="Remover"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
