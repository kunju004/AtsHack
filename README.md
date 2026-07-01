# ATS Auto-Tailor

A React dashboard and Chrome extension for tailoring a base CV to a LinkedIn job description, comparing multiple LLM outputs, estimating ATS match quality, exporting a clean PDF, and syncing profile data into LinkedIn Easy Apply forms.

## Run Locally

```bash
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173/`.

## Multi-LLM Tailoring

Open `Model Settings` and choose either a single provider or `Multi-LLM Ensemble`.

Supported providers:

- Google Gemini
- OpenAI
- Anthropic Claude
- OpenRouter / Open LLMs

Ensemble mode runs every provider with a saved API key, scores each returned resume with the same local ATS engine, and keeps the highest-scoring result. The final score is an estimate based on keyword coverage, ATS-friendly formatting checks, resume completeness, and action-verb strength. It is intentionally not forced to `100%`.

API keys are stored only in your browser local storage and are sent directly from your browser to the provider APIs.

## Chrome Extension

1. Open `chrome://extensions/`.
2. Turn on `Developer mode`.
3. Click `Load unpacked`.
4. Select the `linkedin-extension` folder.
5. Open the extension popup and set the dashboard URL.

For local development, use:

```text
http://localhost:5173/
```

For Firebase hosting, use your live site URL, for example:

```text
https://ats-hack.web.app/
```

## Build

```bash
npm run build
```

The production files are written to `dist/`.

## Firebase Hosting

The project is configured for Firebase Hosting with `dist` as the public folder.

```bash
npm run build
npx firebase-tools deploy
```

If the Firebase CLI says you are unauthenticated, run `npx firebase-tools login` in your own terminal first.
