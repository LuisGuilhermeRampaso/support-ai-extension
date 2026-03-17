# SupportAI - Chrome Extension para Analistas de Suporte

## Visão Geral
Extensão Chrome SaaS que ajuda analistas de suporte a gerar respostas profissionais usando IA (OpenAI API), com captura de contexto da página, atalho de teclado rápido, e histórico de respostas.

## Stack Tecnológica
- **Extension**: Chrome Manifest V3
- **Frontend Popup/Panel**: React 18 + TypeScript + Tailwind CSS
- **Background**: Service Worker (Manifest V3)
- **Content Script**: TypeScript (captura de contexto da página)
- **API de IA**: OpenAI GPT-4o (usuário já tem créditos)
- **Backend SaaS**: Supabase (auth, database, billing tracking)
- **Build**: Vite + CRXJS (plugin para Chrome extensions com HMR)
- **Pagamento**: Stripe (futuro, para plano pago)

## Arquitetura

```
src/
├── manifest.json              # Manifest V3
├── background/
│   └── service-worker.ts      # Gerencia atalhos, estado global
├── content/
│   └── content-script.ts      # Injeta na página, captura texto
├── popup/
│   ├── App.tsx                # Interface principal
│   ├── components/
│   │   ├── ChatInput.tsx      # Área de input (colar/capturar contexto)
│   │   ├── ResponseCard.tsx   # Card com resposta gerada
│   │   ├── HistoryList.tsx    # Histórico de respostas
│   │   ├── SettingsPanel.tsx  # Config (API key, tom, idioma)
│   │   └── UsageMeter.tsx     # Contador freemium
│   ├── hooks/
│   │   ├── useOpenAI.ts       # Chamadas à OpenAI
│   │   ├── useHistory.ts      # Histórico (chrome.storage)
│   │   └── useAuth.ts         # Auth Supabase
│   └── utils/
│       ├── prompts.ts         # System prompts por cenário
│       ├── context-parser.ts  # Parser de contexto
│       └── storage.ts         # Wrapper chrome.storage
├── styles/
│   └── globals.css
└── lib/
    ├── supabase.ts
    ├── openai.ts
    └── types.ts
```

## Funcionalidades MVP

### 1. Input Dual Mode
- **Manual**: Cola texto da conversa no campo
- **Captura**: Extrai texto visível da aba ativa via content script
- Parser que identifica estrutura de chat

### 2. Geração com IA (OpenAI GPT-4o)
- System prompt otimizado para suporte técnico
- Tons: Técnico, Amigável, Formal, Direto
- Streaming em tempo real

### 3. Atalhos de Teclado
- `Ctrl+Shift+S` abre popup
- `Ctrl+Enter` gera resposta
- Botão copiar com feedback visual

### 4. Histórico
- chrome.storage.local
- Busca, favoritos, export

### 5. Freemium
- 20 consultas grátis/mês
- Auth via Supabase (email/Google)
- Plano Pro: ilimitado

## Design
- Dark mode, accent azul elétrico (#3B82F6→cyan)
- JetBrains Mono + DM Sans
- Glassmorphism sutil, animações fade-in
- Popup: 400x600px

## Regras
1. TypeScript strict, sem `any`
2. API Key nunca hardcoded
3. Rate limiting client-side
4. i18n ready (pt-BR base)

## Fases
1. Extensão local funcional (sem backend)
2. Backend SaaS (Supabase auth + usage)
3. Monetização (Stripe)
4. Features avançadas (side panel, templates, KB)
