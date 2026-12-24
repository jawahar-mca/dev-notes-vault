import { useEffect, useState, type ChangeEvent } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { STORAGE_KEYS } from '../constants/defaults';
import { readStorage, removeStorage, writeStorage } from '../lib/storage';
import { pullNotesFromGitHub, pushNotesToGitHub } from '../services/githubSync';
import type { GitHubSyncConfig, NoteItem, VaultPayload } from '../types';

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
  buildPayload: () => VaultPayload;
  onImport: (
    raw: Partial<VaultPayload> | NoteItem[],
    mode: 'merge' | 'replace'
  ) => number;
  onReset: () => Promise<void>;
  onCopyJson: (text: string) => void;
}

export function SyncModal({
  open,
  onClose,
  buildPayload,
  onImport,
  onReset,
  onCopyJson,
}: SyncModalProps) {
  const [tab, setTab] = useState<'export' | 'github'>('export');
  const [jsonText, setJsonText] = useState('');
  const [status, setStatus] = useState<{
    kind: 'ok' | 'err' | 'warn';
    text: string;
  } | null>(null);

  const [ghConfig, setGhConfig] = useState<GitHubSyncConfig>({
    owner: '',
    repo: '',
    branch: 'main',
    path: 'public/data/notes.json',
  });
  const [token, setToken] = useState('');
  const [rememberToken, setRememberToken] = useState(false);

  useEffect(() => {
    if (!open) return;
    setJsonText(JSON.stringify(buildPayload(), null, 2));
    setStatus(null);
    const savedConfig = readStorage<Partial<GitHubSyncConfig>>(
      STORAGE_KEYS.ghConfig,
      {}
    );
    setGhConfig({
      owner: savedConfig.owner ?? '',
      repo: savedConfig.repo ?? '',
      branch: savedConfig.branch || 'main',
      path: savedConfig.path || 'public/data/notes.json',
    });
    const savedToken = readStorage<string>(STORAGE_KEYS.ghToken, '');
    setToken(savedToken);
    setRememberToken(Boolean(savedToken));
  }, [open, buildPayload]);

  if (!open) return null;

  const handleDownload = () => {
    const payloadStr = JSON.stringify(buildPayload(), null, 2);
    const blob = new Blob([payloadStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'notes.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus({
      kind: 'ok',
      text: 'Downloaded notes.json — replace public/data/notes.json and commit.',
    });
  };

  const handleFileImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const count = onImport(parsed, 'merge');
        setJsonText(JSON.stringify(buildPayload(), null, 2));
        setStatus({ kind: 'ok', text: `Merged ${count} notes from file.` });
      } catch (err) {
        setStatus({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Invalid JSON file.',
        });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleTextImport = (mode: 'merge' | 'replace') => {
    try {
      const parsed = JSON.parse(jsonText);
      const count = onImport(parsed, mode);
      setJsonText(JSON.stringify(buildPayload(), null, 2));
      setStatus({
        kind: 'ok',
        text:
          mode === 'replace'
            ? `Replaced vault with ${count} notes.`
            : `Merged ${count} notes.`,
      });
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Invalid JSON text.',
      });
    }
  };

  const handleSaveGhSettings = () => {
    writeStorage(STORAGE_KEYS.ghConfig, ghConfig);
    if (rememberToken && token.trim()) {
      writeStorage(STORAGE_KEYS.ghToken, token.trim());
    } else {
      removeStorage(STORAGE_KEYS.ghToken);
    }
    setStatus({ kind: 'ok', text: 'GitHub sync settings saved locally.' });
  };

  const handlePull = async () => {
    if (!ghConfig.owner.trim() || !ghConfig.repo.trim()) {
      setStatus({
        kind: 'warn',
        text: 'Enter your GitHub Owner and Repository Name first.',
      });
      return;
    }
    try {
      const payload = await pullNotesFromGitHub(ghConfig, token);
      const count = onImport(payload, 'merge');
      setStatus({
        kind: 'ok',
        text: `Pulled & merged ${count} notes from ${ghConfig.path}.`,
      });
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Pull failed.',
      });
    }
  };

  const handlePush = async () => {
    if (!ghConfig.owner.trim() || !ghConfig.repo.trim() || !token.trim()) {
      setStatus({
        kind: 'warn',
        text: 'Owner, Repository Name, and Fine-Grained PAT are required to push.',
      });
      return;
    }
    try {
      await pushNotesToGitHub(ghConfig, token, buildPayload());
      setStatus({
        kind: 'ok',
        text: `Committed ${ghConfig.path} to ${ghConfig.owner}/${ghConfig.repo} (${ghConfig.branch}).`,
      });
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Push failed.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl dark:border-[#3d4859] dark:bg-[#1f2631]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-[#2c3543]">
          <h2 className="text-base font-bold">Data Backup &amp; GitHub Sync</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#2a3342]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-5 dark:border-[#2c3543] dark:bg-[#161b22]">
          <button
            type="button"
            onClick={() => {
              setTab('export');
              setStatus(null);
            }}
            className={`border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
              tab === 'export'
                ? 'border-orange-500 text-orange-500'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Export / Import JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('github');
              setStatus(null);
            }}
            className={`border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
              tab === 'github'
                ? 'border-orange-500 text-orange-500'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            GitHub Sync (Optional)
          </button>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto px-5 py-4">
          {tab === 'export' ? (
            <>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download notes.json
                </button>
                <button
                  type="button"
                  onClick={() => onCopyJson(JSON.stringify(buildPayload(), null, 2))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#2c3543] dark:bg-[#0d1117]"
                >
                  Copy Export JSON
                </button>
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#2c3543] dark:bg-[#0d1117]">
                  Import JSON File
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              </div>

              <textarea
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                rows={9}
                className="w-full rounded-xl border border-slate-300 bg-[#0a0e14] p-3 font-mono text-[11.5px] text-slate-200 outline-none dark:border-[#2c3543]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleTextImport('merge')}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-[#2c3543] dark:hover:bg-[#2a3342]"
                  >
                    Merge Pasted JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTextImport('replace')}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500 hover:text-white"
                  >
                    Replace All
                  </button>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await onReset();
                    setStatus({ kind: 'ok', text: 'Restored starter notes.' });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-[#2a3342]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Reset Starter Data
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:border-[#2c3543] dark:bg-[#0d1117] dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Serverless GitHub Pages Sync (Fine-Grained PAT)
                </p>
                <ol className="ml-4 mt-1.5 list-decimal space-y-0.5">
                  <li>
                    Go to GitHub → Settings → Developer settings → Fine-grained tokens.
                  </li>
                  <li>Scope access to only this repository.</li>
                  <li>Grant <strong>Contents: Read and write</strong> only.</li>
                  <li>Paste it below — tokens are never pre-filled or committed.</li>
                </ol>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Owner / Org
                  </span>
                  <input
                    type="text"
                    value={ghConfig.owner}
                    onChange={(e) =>
                      setGhConfig((prev) => ({ ...prev, owner: e.target.value }))
                    }
                    placeholder="your-username"
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-[#2c3543] dark:bg-[#0d1117]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Repository Name
                  </span>
                  <input
                    type="text"
                    value={ghConfig.repo}
                    onChange={(e) =>
                      setGhConfig((prev) => ({ ...prev, repo: e.target.value }))
                    }
                    placeholder="dev-notes-vault"
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-[#2c3543] dark:bg-[#0d1117]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Branch
                  </span>
                  <input
                    type="text"
                    value={ghConfig.branch}
                    onChange={(e) =>
                      setGhConfig((prev) => ({ ...prev, branch: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-[#2c3543] dark:bg-[#0d1117]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    JSON File Path
                  </span>
                  <input
                    type="text"
                    value={ghConfig.path}
                    onChange={(e) =>
                      setGhConfig((prev) => ({ ...prev, path: e.target.value }))
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-[#2c3543] dark:bg-[#0d1117]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Fine-Grained PAT (never pre-populated)
                </span>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="github_pat_..."
                  autoComplete="off"
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-[#2c3543] dark:bg-[#0d1117]"
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={rememberToken}
                  onChange={(e) => setRememberToken(e.target.checked)}
                />
                <span>Remember token in this browser&apos;s localStorage (optional)</span>
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveGhSettings}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#2c3543] dark:hover:bg-[#2a3342]"
                >
                  Save Settings
                </button>
                <button
                  type="button"
                  onClick={handlePull}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#2c3543] dark:hover:bg-[#2a3342]"
                >
                  Pull from GitHub
                </button>
                <button
                  type="button"
                  onClick={handlePush}
                  className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600"
                >
                  Push notes.json
                </button>
              </div>
            </>
          )}

          {status && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                status.kind === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : status.kind === 'warn'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-500'
              }`}
            >
              {status.text}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-[#2c3543] dark:bg-[#161b22]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-semibold dark:border-[#2c3543] dark:bg-[#1f2631]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
