# 🛠️ Guia: Desenvolvendo o SupportAI com Claude Code no VSCode

## Passo 1: Preparar o Ambiente

```bash
# Abra o terminal no VSCode e navegue até a pasta do projeto
cd support-ai-extension

# Instale as dependências
npm install

# Inicie o projeto (com o Claude Code, ele pode fazer isso por você)
npm run dev
```

## Passo 2: Abrir o Claude Code no VSCode

1. Abra o **Command Palette** (`Ctrl+Shift+P`)
2. Digite "Claude Code" e selecione para abrir o painel
3. O Claude vai ler automaticamente o `CLAUDE.md` e entender o projeto

## Passo 3: Prompts Sugeridos para o Claude Code

### Para começar:
```
Leia o CLAUDE.md e me dê um resumo do projeto. Depois, verifique se todas 
as dependências estão instaladas e se o build funciona.
```

### Para gerar os ícones PNG:
```
Preciso gerar os ícones PNG (16x16, 32x32, 48x48, 128x128) a partir do 
SVG em public/icons/icon.svg. Use o sharp ou canvas para isso.
```

### Para ajustar o Vite config:
```
O vite.config.ts precisa ser ajustado para funcionar corretamente como 
Chrome Extension MV3. O background service worker precisa ser um módulo 
separado, e o content script também. Revise e corrija.
```

### Para testar a extensão:
```
Faça o build do projeto e me diga os passos para carregar no Chrome.
Verifique se o manifest.json está correto e se todos os paths batem.
```

### Para adicionar novas features:
```
Quero adicionar [descreva a feature]. Analise a arquitetura atual e 
implemente seguindo os padrões do projeto (TypeScript strict, React 
hooks, Tailwind).
```

### Para debugging:
```
Estou recebendo [erro]. Analise o código, identifique a causa raiz 
e corrija. Rode os testes para confirmar que funciona.
```

## Passo 4: Fluxo de Desenvolvimento Recomendado

1. **Planeje** → Use `/plan` no Claude Code para criar um plano antes de cada feature
2. **Implemente** → Deixe o Claude Code implementar seguindo o plano
3. **Revise** → Revise os diffs inline no VSCode
4. **Teste** → Carregue a extensão no Chrome e teste manualmente
5. **Itere** → Peça ajustes ao Claude Code baseado nos testes

## Passo 5: Features para Pedir ao Claude Code

Depois que o MVP estiver funcionando, peça ao Claude Code para:

1. **Testes unitários** — "Escreva testes para o módulo storage.ts usando Vitest"
2. **Error handling** — "Adicione error boundaries nos componentes React"
3. **Performance** — "Otimize o streaming para não causar re-renders desnecessários"
4. **PWA offline** — "Adicione cache de respostas para funcionar offline"
5. **Analytics** — "Adicione tracking de uso anônimo para métricas do produto"

## Dicas Importantes

- O `CLAUDE.md` é o cérebro do projeto — mantenha ele atualizado
- Use `/plan` antes de features complexas
- Use checkpoints antes de refatorações grandes (`/checkpoint`)
- O Claude Code lê automaticamente os arquivos do projeto, não precisa colar código
- Se algo não funcionar, peça ao Claude para investigar os logs do Chrome DevTools
