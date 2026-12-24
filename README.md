# DevNotes Vault

Personal cheat-sheet and quick notes web app built with React, TypeScript, Vite, Tailwind CSS, and Fuse.js.

## Features

- Instant fuzzy search across titles, languages, categories, tags, descriptions, and code (`/` or `Cmd+K` / `Ctrl+K`)
- Add, edit, pin, and delete notes with custom languages (with color picker) and custom categories
- One-click Copy on every card and on individual code/command blocks
- Auto-Format button to clean indentation, normalize line endings, pretty-print JSON, and separate CLI command lines
- Dark/light theme toggle persisted in `localStorage`
- Export/Import `notes.json`, Reset starter data, and optional serverless GitHub sync via a Fine-Grained PAT

## Project Structure

- `public/data/notes.json` — Starter seed dataset loaded on first visit
- `src/types/` — Shared TypeScript interfaces
- `src/constants/` — Default languages, vibrant badge palette, categories, and storage keys
- `src/hooks/` — `useVault`, `useTheme`, `useClipboard`, `useKeyboardShortcuts`
- `src/lib/` — `storage`, `parser`, `format`, `search` (Fuse.js)
- `src/services/` — `githubSync` (optional GitHub Contents API sync)
- `src/components/` — `Header`, `FilterBar`, `NoteCard`, `CodeBlock`, `NoteModal`, `SyncModal`, `EmptyState`
- `.github/workflows/deploy.yml` — Automated GitHub Pages build & deploy workflow

## Local Setup

```bash
pnpm install
pnpm dev
```

Build for production:

```bash
pnpm build
pnpm preview
```

## Deploy to GitHub Pages

1. Create a new GitHub repository and push this project to the `main` branch:

```bash
git init && git branch -M main
git add -A && git commit -m "feat: initial DevNotes Vault"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

2. Open **Settings -> Pages -> Build and deployment -> Source** and select **GitHub Actions**.
3. The included workflow builds `dist/` with `pnpm` and deploys automatically on every push to `main`.

## Updating Notes

- **Manual flow:** Edit notes in the app, click **Data & Sync -> Download notes.json**, replace `public/data/notes.json`, then commit and push.
- **Optional direct sync:** Create a Fine-Grained Personal Access Token scoped to this repository with **Contents: Read and write** only, then paste it into the **GitHub Sync** tab. Never commit tokens to Git.
