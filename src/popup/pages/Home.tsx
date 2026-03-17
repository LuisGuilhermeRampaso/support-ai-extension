import { useState, useEffect, useRef, useCallback } from 'react';
import type { Tone, HistoryEntry } from '../../utils/types';
import { TONE_LABELS } from '../../utils/types';
import { generateResponse } from '../../utils/openai';
import { canUse, incrementUsage, addToHistory } from '../../utils/storage';
import { Send, Copy, Check, Sparkles, ClipboardPaste, RotateCcw, Zap } from 'lucide-react';

interface HomeProps {
  onUsageChange: () => void;
}

export default function Home({ onUsageChange }: HomeProps) {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTone, setSelectedTone] = useState<Tone>('friendly');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const responseRef = useRef<HTMLDivElement>(null);

  // Check for pending selection from context menu / shortcut
  useEffect(() => {
    chrome.storage.session.get('pendingSelection', (result) => {
      if (result.pendingSelection) {
        setInput(result.pendingSelection);
        chrome.storage.session.remove('pendingSelection');
        chrome.action.setBadgeText({ text: '' });
      }
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ctrl+Enter → Generate
      if (e.ctrlKey && e.key === 'Enter' && input.trim() && !isGenerating) {
        e.preventDefault();
        handleGenerate();
      }
      // Ctrl+Shift+C → Copy response
      if (e.ctrlKey && e.shiftKey && e.key === 'C' && response) {
        e.preventDefault();
        handleCopy();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [input, response, isGenerating]);

  // Auto-scroll response as it streams
  useEffect(() => {
    if (responseRef.current) {
      responseRef.current.scrollTop = responseRef.current.scrollHeight;
    }
  }, [response]);

  const handleGenerate = useCallback(async () => {
    if (!input.trim() || isGenerating) return;

    setError(null);
    setResponse('');

    // Check usage limits
    const allowed = await canUse();
    if (!allowed) {
      setError('Limite mensal atingido. Adicione sua API Key nas configurações para uso ilimitado.');
      return;
    }

    setIsGenerating(true);

    await generateResponse(input, selectedTone, undefined, {
      onChunk: (text) => {
        setResponse((prev) => prev + text);
      },
      onDone: async (fullText, tokens) => {
        setIsGenerating(false);
        await incrementUsage();
        onUsageChange();

        // Save to history
        const entry: HistoryEntry = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          input: input.trim(),
          output: fullText,
          tone: selectedTone,
          model: 'gpt-4o-mini',
          url: '',
          pageTitle: '',
          tokens,
          favorite: false,
        };

        // Try to get current tab info
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tab) {
            entry.url = tab.url || '';
            entry.pageTitle = tab.title || '';
          }
        } catch {
          // Ignore tab query errors
        }

        await addToHistory(entry);
      },
      onError: (errorMsg) => {
        setIsGenerating(false);
        setError(errorMsg);
      },
    });
  }, [input, selectedTone, isGenerating, onUsageChange]);

  const handleCopy = useCallback(async () => {
    if (!response) return;
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [response]);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInput(text);
      textareaRef.current?.focus();
    } catch {
      // Clipboard permission denied
    }
  }, []);

  const handleCapture = useCallback(() => {
    chrome.runtime.sendMessage({ type: 'CAPTURE_SELECTION' }, (res) => {
      if (res?.text) {
        setInput((prev) => (prev ? prev + '\n\n' + res.text : res.text));
      }
    });
  }, []);

  const handleClear = useCallback(() => {
    setInput('');
    setResponse('');
    setError(null);
    textareaRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-col gap-3 px-4 py-3 animate-fade-in">
      {/* Tone Selector */}
      <div className="flex gap-1.5">
        {(Object.keys(TONE_LABELS) as Tone[]).map((tone) => (
          <button
            key={tone}
            onClick={() => setSelectedTone(tone)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedTone === tone
                ? 'bg-accent/20 text-accent border border-accent/30'
                : 'bg-surface-50 text-text-muted border border-transparent hover:bg-surface-100'
            }`}
          >
            <span>{TONE_LABELS[tone].emoji}</span>
            <span>{TONE_LABELS[tone].label}</span>
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Cole aqui a conversa do atendimento..."
          className="w-full h-32 bg-surface-50 border border-surface-200 rounded-card p-3 pr-10 text-sm text-text placeholder:text-text-dim resize-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
        />
        {/* Input actions */}
        <div className="absolute bottom-2 right-2 flex gap-1">
          <button
            onClick={handlePaste}
            title="Colar da área de transferência"
            className="p-1.5 rounded-md text-text-dim hover:text-text-muted hover:bg-surface-100 transition-colors"
          >
            <ClipboardPaste size={14} />
          </button>
          <button
            onClick={handleCapture}
            title="Capturar texto selecionado na página"
            className="p-1.5 rounded-md text-text-dim hover:text-text-muted hover:bg-surface-100 transition-colors"
          >
            <Zap size={14} />
          </button>
          {(input || response) && (
            <button
              onClick={handleClear}
              title="Limpar tudo"
              className="p-1.5 rounded-md text-text-dim hover:text-danger hover:bg-surface-100 transition-colors"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={!input.trim() || isGenerating}
        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-card text-sm font-semibold transition-all ${
          isGenerating
            ? 'bg-accent/30 text-accent cursor-wait'
            : input.trim()
              ? 'bg-accent hover:bg-accent-hover text-white shadow-lg shadow-accent/20 hover:shadow-accent/30'
              : 'bg-surface-100 text-text-dim cursor-not-allowed'
        }`}
      >
        {isGenerating ? (
          <>
            <Sparkles size={16} className="animate-typing" />
            Gerando resposta...
          </>
        ) : (
          <>
            <Send size={16} />
            Gerar Resposta
            <span className="text-[10px] opacity-60 ml-1">Ctrl+Enter</span>
          </>
        )}
      </button>

      {/* Error */}
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-card px-3 py-2 text-xs text-danger animate-fade-in">
          {error}
        </div>
      )}

      {/* Response Area */}
      {response && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
              Resposta Gerada
            </span>
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all ${
                copied
                  ? 'bg-success/20 text-success'
                  : 'bg-surface-50 text-text-muted hover:bg-surface-100 hover:text-text'
              }`}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
          <div
            ref={responseRef}
            className="bg-surface-50 border border-surface-200 rounded-card p-3 text-sm text-text leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap"
          >
            {response}
            {isGenerating && (
              <span className="inline-block w-1.5 h-4 bg-accent ml-0.5 animate-typing rounded-sm" />
            )}
          </div>
        </div>
      )}

      {/* Shortcut hint */}
      {!response && !error && (
        <div className="text-center text-[10px] text-text-dim mt-1">
          <kbd className="px-1 py-0.5 bg-surface-100 rounded text-[9px]">Ctrl+Shift+X</kbd>{' '}
          captura texto selecionado na página
        </div>
      )}
    </div>
  );
}
