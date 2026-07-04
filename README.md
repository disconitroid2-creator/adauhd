# ADI AI

A ChatGPT-style AI chat app with a custom "first light" UI — dark ink background,
warm dawn-gold accents, streaming replies, animated thinking indicator, chat history
in the sidebar, and markdown/code rendering. Powered by the real Anthropic (Claude) API.

## 1. Install requirements

You need **Node.js** (version 18 or newer). Check if you have it:

```
node -v
```

If that fails, download it from https://nodejs.org (choose the LTS version) and install it.

## 2. Get an API key (this is the "brain" of ADI)

1. Go to https://console.anthropic.com and sign up / log in.
2. Open **Settings → API Keys**.
3. Click **Create Key**, copy it (starts with `sk-ant-...`).
4. Add a small amount of credit under **Billing** — API usage is pay-as-you-go and
   quite cheap for personal chatting (a few cents per long conversation).

Keep this key secret — anyone with it can spend your credit. That's why it lives on
the server (`.env` file) instead of in the browser.

## 3. Configure the project

In this folder:

1. Rename `.env.example` to `.env`.
2. Open `.env` and paste your real key in place of `sk-ant-your-key-here`.

## 4. Install & run

```
npm install
npm start
```

Then open **http://localhost:3000** in your browser. That's it — ADI is live.

## What's inside

- `server.js` — small Express server. Holds your API key safely and streams
  Claude's replies to the browser as they're generated (so text appears live,
  like ChatGPT).
- `public/index.html`, `style.css`, `app.js` — the frontend: sidebar with chat
  history (saved in your browser), streaming message bubbles, markdown/code
  rendering, animated "thinking" dots, and a glowing progress line while ADI replies.

## Customizing

- **Model / behavior**: edit `ANTHROPIC_MODEL` in `.env`, or the personality
  instructions in the `system` field inside `server.js`.
- **Colors / fonts**: all defined as CSS variables at the top of `public/style.css`
  (`--ink`, `--gold`, `--teal`, etc.) — change them and the whole UI re-themes.
- **Name/branding**: search for "ADI" in `public/index.html` if you want to rename it.

## Notes

- Chat history is stored per-browser (localStorage), not on a server — clearing
  your browser data will clear it.
- This is a local/personal-use setup. If you ever deploy it publicly, put it
  behind login/auth so strangers can't spend your API credit.
