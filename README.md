# 🤖 SupportAI - Chrome Extension

Assistente inteligente para analistas de suporte. Gere respostas profissionais para seus atendimentos usando IA, diretamente no navegador.

## ✨ Features

- **Geração de respostas com IA** — Cole a conversa do atendimento e receba uma resposta profissional pronta para enviar
- **4 tons de resposta** — Técnico, Amigável, Formal, Direto
- **Streaming em tempo real** — Veja a resposta sendo escrita token por token
- **Histórico completo** — Últimas 50 consultas salvas com busca e favoritos
- **Atalhos de teclado** — `Ctrl+Shift+S` abre, `Ctrl+Enter` gera, `Ctrl+Shift+C` copia
- **Captura de texto** — Selecione texto na página e capture com `Ctrl+Shift+X`
- **Menu de contexto** — Clique direito → "Gerar resposta com SupportAI"
- **Freemium** — 20 consultas grátis/mês, ilimitado com API Key própria

## 🚀 Setup para Desenvolvimento

### Pré-requisitos
- Node.js 18+
- npm ou pnpm
- Google Chrome

### Instalação

```bash
# Clone o repositório
git clone <repo-url>
cd support-ai-extension

# Instale as dependências
npm install

# Inicie o build com watch mode
npm run dev
```

### Carregar no Chrome

1. Abra `chrome://extensions/`
2. Ative o **Modo do Desenvolvedor** (canto superior direito)
3. Clique em **Carregar sem compactação**
4. Selecione a pasta `dist/`
5. A extensão aparecerá na barra de ferramentas

### Configuração

1. Clique no ícone da extensão
2. Vá em **Config** → **API Key**
3. Cole sua chave da OpenAI (`sk-...`)
4. Pronto! Comece a gerar respostas

## 🏗️ Arquitetura

```
src/
├── background/     → Service Worker (API calls, context menu, alarms)
├── content/        → Content Script (captura de texto na página)
├── popup/          → React App (UI principal da extensão)
│   ├── App.tsx     → Layout com navegação
│   └── pages/      → Home, History, Settings
├── utils/          → Módulos compartilhados
│   ├── openai.ts   → Cliente OpenAI com streaming
│   ├── storage.ts  → Wrapper Chrome Storage
│   ├── prompts.ts  → System prompts por tom
│   └── types.ts    → TypeScript types
└── styles/         → Tailwind + custom CSS
```

## ⌨️ Atalhos

| Atalho | Ação |
|--------|------|
| `Ctrl+Shift+S` | Abrir extensão |
| `Ctrl+Shift+X` | Capturar texto selecionado |
| `Ctrl+Enter` | Gerar resposta |
| `Ctrl+Shift+C` | Copiar resposta |

## 🎨 Design System

- **Tema**: Dark mode
- **Cores**: Surface `#0f0f14`, Accent `#6366f1`, Success `#22c55e`
- **Fonts**: Plus Jakarta Sans (UI), JetBrains Mono (código)
- **Border Radius**: 12px (cards), 8px (inputs)

## 📋 Roadmap

- [ ] Login e sincronização entre dispositivos
- [ ] Templates customizáveis
- [ ] Integração direta com Zendesk/Freshdesk
- [ ] Dashboard admin para empresas
- [ ] Análise de sentimento do cliente
- [ ] Base de conhecimento integrada
- [ ] Multi-idioma automático

## 📄 Licença

Projeto proprietário — todos os direitos reservados.
