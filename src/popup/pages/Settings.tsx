import { useState, useEffect } from 'react';
import type { UserProfile, Tone } from '../../utils/types';
import { TONE_LABELS } from '../../utils/types';
import { getProfile, updateProfile, setApiKey, clearApiKey } from '../../utils/storage';
import { Key, Eye, EyeOff, Save, Check, Trash2, Shield, Zap, Crown, ExternalLink } from 'lucide-react';

interface SettingsProps {
  onProfileChange: () => void;
}

export default function Settings({ onProfileChange }: SettingsProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState<'api' | 'preferences' | 'about'>('api');

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const p = await getProfile();
    setProfile(p);
    if (p.apiKey) {
      setApiKeyInput(p.apiKey);
    }
  }

  async function handleSaveKey() {
    if (apiKeyInput.trim()) {
      await setApiKey(apiKeyInput.trim());
      await loadProfile();
      onProfileChange();
      flashSaved();
    }
  }

  async function handleRemoveKey() {
    await clearApiKey();
    setApiKeyInput('');
    await loadProfile();
    onProfileChange();
  }

  async function handleToneChange(tone: Tone) {
    if (!profile) return;
    const updated = await updateProfile({
      preferences: { ...profile.preferences, defaultTone: tone },
    });
    setProfile(updated);
    flashSaved();
  }

  function flashSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function maskKey(key: string): string {
    if (key.length < 12) return '••••••••';
    return key.slice(0, 7) + '•'.repeat(20) + key.slice(-4);
  }

  if (!profile) return null;

  const sections: { id: typeof activeSection; label: string }[] = [
    { id: 'api', label: 'API Key' },
    { id: 'preferences', label: 'Preferências' },
    { id: 'about', label: 'Sobre' },
  ];

  return (
    <div className="flex flex-col gap-3 px-4 py-3 animate-fade-in">
      {/* Section tabs */}
      <div className="flex gap-1 bg-surface-50 p-1 rounded-input">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeSection === s.id
                ? 'bg-surface-200 text-text'
                : 'text-text-dim hover:text-text-muted'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Saved indicator */}
      {saved && (
        <div className="flex items-center gap-1.5 text-xs text-success animate-fade-in">
          <Check size={12} />
          Salvo!
        </div>
      )}

      {/* API Key Section */}
      {activeSection === 'api' && (
        <div className="flex flex-col gap-3 animate-fade-in">
          {/* Current plan */}
          <div
            className={`flex items-center justify-between p-3 rounded-card border ${
              profile.plan === 'pro'
                ? 'bg-accent/10 border-accent/30'
                : 'bg-surface-50 border-surface-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {profile.plan === 'pro' ? (
                <Crown size={18} className="text-accent" />
              ) : (
                <Shield size={18} className="text-text-dim" />
              )}
              <div>
                <p className="text-sm font-semibold text-text">
                  Plano {profile.plan === 'pro' ? 'Pro' : 'Free'}
                </p>
                <p className="text-[10px] text-text-muted">
                  {profile.plan === 'pro'
                    ? 'Consultas ilimitadas com GPT-4o'
                    : `${profile.monthlyUsage}/${profile.monthlyLimit} consultas usadas`}
                </p>
              </div>
            </div>
            {profile.plan === 'free' && (
              <Zap size={14} className="text-warning" />
            )}
          </div>

          {/* API Key input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-text-muted flex items-center gap-1.5">
              <Key size={12} />
              Chave API da OpenAI
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="sk-..."
                className="w-full bg-surface-50 border border-surface-200 rounded-input px-3 py-2 pr-20 text-xs font-mono text-text placeholder:text-text-dim focus:border-accent/50 focus:ring-1 focus:ring-accent/20 focus:outline-none"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="p-1 rounded text-text-dim hover:text-text-muted transition-colors"
                >
                  {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
                {apiKeyInput && (
                  <button
                    onClick={handleSaveKey}
                    className="p-1 rounded text-accent hover:text-accent-hover transition-colors"
                    title="Salvar"
                  >
                    <Save size={13} />
                  </button>
                )}
              </div>
            </div>
            {profile.apiKey && (
              <button
                onClick={handleRemoveKey}
                className="flex items-center gap-1 text-[11px] text-danger/70 hover:text-danger transition-colors self-start"
              >
                <Trash2 size={11} />
                Remover chave
              </button>
            )}
          </div>

          <p className="text-[10px] text-text-dim leading-relaxed">
            Sua chave é armazenada localmente no navegador e nunca é enviada para nossos servidores.
            As chamadas vão direto para a API da OpenAI.
          </p>

          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener"
            className="flex items-center gap-1.5 text-xs text-accent hover:text-accent-hover transition-colors"
          >
            <ExternalLink size={12} />
            Obter chave no site da OpenAI
          </a>
        </div>
      )}

      {/* Preferences Section */}
      {activeSection === 'preferences' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          {/* Default tone */}
          <div>
            <label className="text-xs font-medium text-text-muted mb-2 block">
              Tom padrão das respostas
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TONE_LABELS) as Tone[]).map((tone) => (
                <button
                  key={tone}
                  onClick={() => handleToneChange(tone)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-card text-left transition-all ${
                    profile.preferences.defaultTone === tone
                      ? 'bg-accent/15 border border-accent/30 text-text'
                      : 'bg-surface-50 border border-surface-200 text-text-muted hover:border-surface-300'
                  }`}
                >
                  <span className="text-base">{TONE_LABELS[tone].emoji}</span>
                  <div>
                    <p className="text-xs font-medium">{TONE_LABELS[tone].label}</p>
                    <p className="text-[10px] text-text-dim leading-snug mt-0.5">
                      {TONE_LABELS[tone].description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Shortcuts reference */}
          <div>
            <label className="text-xs font-medium text-text-muted mb-2 block">
              Atalhos de teclado
            </label>
            <div className="bg-surface-50 rounded-card p-3 flex flex-col gap-2">
              {[
                { keys: 'Ctrl+Shift+S', action: 'Abrir extensão' },
                { keys: 'Ctrl+Shift+X', action: 'Capturar seleção' },
                { keys: 'Ctrl+Enter', action: 'Gerar resposta' },
                { keys: 'Ctrl+Shift+C', action: 'Copiar resposta' },
              ].map(({ keys, action }) => (
                <div key={keys} className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">{action}</span>
                  <kbd className="px-1.5 py-0.5 bg-surface-200 rounded text-[10px] font-mono text-text-dim">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* About Section */}
      {activeSection === 'about' && (
        <div className="flex flex-col gap-3 animate-fade-in">
          <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-card">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <span className="text-white text-lg font-bold">S</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-text">SupportAI</p>
              <p className="text-[10px] text-text-dim">Versão 1.0.0</p>
            </div>
          </div>

          <p className="text-xs text-text-muted leading-relaxed">
            Assistente inteligente para analistas de suporte. Gere respostas profissionais
            para seus atendimentos usando IA, diretamente no navegador.
          </p>

          <div className="bg-surface-50 rounded-card p-3">
            <p className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">
              Plano Free
            </p>
            <ul className="flex flex-col gap-1.5 text-xs text-text-muted">
              <li className="flex items-center gap-2">
                <Check size={11} className="text-success shrink-0" />
                20 consultas por mês
              </li>
              <li className="flex items-center gap-2">
                <Check size={11} className="text-success shrink-0" />
                Modelo GPT-4o-mini
              </li>
              <li className="flex items-center gap-2">
                <Check size={11} className="text-success shrink-0" />
                4 tons de resposta
              </li>
              <li className="flex items-center gap-2">
                <Check size={11} className="text-success shrink-0" />
                Histórico local
              </li>
            </ul>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-card p-3">
            <p className="text-[10px] font-medium text-accent uppercase tracking-wider mb-2">
              Plano Pro
            </p>
            <ul className="flex flex-col gap-1.5 text-xs text-text-muted">
              <li className="flex items-center gap-2">
                <Zap size={11} className="text-accent shrink-0" />
                Consultas ilimitadas
              </li>
              <li className="flex items-center gap-2">
                <Zap size={11} className="text-accent shrink-0" />
                Modelo GPT-4o (mais inteligente)
              </li>
              <li className="flex items-center gap-2">
                <Zap size={11} className="text-accent shrink-0" />
                Basta adicionar sua API Key
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
