# SupportAI

A Chrome extension that drafts replies for customer support analysts. You paste a conversation, choose a tone, and the AI writes a draft. Nothing is sent to the customer: the analyst reviews the draft and copies it. The interface is in Portuguese.

<img src="docs/images/popup.png" width="420" alt="SupportAI popup with a customer conversation and a drafted reply">

*Screenshot with sample data.*

## Features

- Four tones: technical, friendly, formal and direct
- The reply appears on the screen while it is being written
- Selected text on a page can be captured with a shortcut or the right-click menu
- History of the last 50 replies, with search and favorites

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+S` | Open the extension |
| `Ctrl+Shift+X` | Capture the selected text |
| `Ctrl+Enter` | Generate the reply |
| `Ctrl+Shift+C` | Copy the reply |

## Run it locally

Requires Node.js 20 or newer and an OpenAI API key.

```bash
git clone https://github.com/LuisGuilhermeRampaso/support-ai-extension.git
cd support-ai-extension
npm install
npm run build
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `dist/` folder.
3. Open the extension, go to the settings and paste your OpenAI key.

| Command | What it does |
|---|---|
| `npm run dev` | Builds and reloads while you edit |
| `npm run type-check` | Checks the types |
| `npm test` | Runs the tests |

## Technical decisions

- **A person stays in control.** The extension only writes a draft. It never sends a message.
- **There is no server.** The popup calls the OpenAI API directly with the user's own key. The key is stored in `chrome.storage.local`, on the user's computer and without encryption.
- **Streaming needs a buffer.** The network can cut a message at any byte, even in the middle of an accented letter. [`sse.ts`](src/utils/sse.ts) keeps the incomplete part until the rest arrives. Before this fix, a reply could lose words without any error.

## Tests

The tests cover the streaming parser, including events and characters split between network chunks. GitHub Actions runs the type check, the build and the tests on every pull request.

## Known limits

- The conversation you paste is sent to OpenAI. Remove personal data first.
- The settings show a free plan, but every request needs your own API key.
- The history does not record the real model or the number of tokens yet.

## Project structure

```
src/
├── background/   Service worker: context menu and shortcuts
├── content/      Reads the selected text on the page
├── popup/        React interface: home, history and settings
└── utils/        OpenAI client, streaming parser, prompts and storage
tests/            Streaming tests
```

Built with React 18, TypeScript, Vite, Tailwind CSS and Chrome Manifest V3.

## License

All rights reserved.

## Author

Luis Guilherme Rampaso: [GitHub](https://github.com/LuisGuilhermeRampaso) · [LinkedIn](https://www.linkedin.com/in/luis-rampaso)
