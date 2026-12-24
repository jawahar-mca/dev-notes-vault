import type { GitHubSyncConfig, VaultPayload } from '../types';

function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

function toBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64Utf8(input: string): string {
  const binary = atob(input.replace(/\n/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export async function pullNotesFromGitHub(
  config: GitHubSyncConfig,
  token?: string
): Promise<VaultPayload> {
  const filePath = encodePath(config.path);
  const url = `https://api.github.com/repos/${encodeURIComponent(
    config.owner
  )}/${encodeURIComponent(config.repo)}/contents/${filePath}?ref=${encodeURIComponent(
    config.branch
  )}`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token?.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }

  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`GitHub API returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as { content: string };
  return JSON.parse(fromBase64Utf8(data.content)) as VaultPayload;
}

export async function pushNotesToGitHub(
  config: GitHubSyncConfig,
  token: string,
  payload: VaultPayload
): Promise<void> {
  if (!token.trim()) {
    throw new Error('A Fine-Grained Personal Access Token is required to push.');
  }

  const filePath = encodePath(config.path);
  const url = `https://api.github.com/repos/${encodeURIComponent(
    config.owner
  )}/${encodeURIComponent(config.repo)}/contents/${filePath}`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
  };

  let sha: string | undefined;
  const checkRes = await fetch(
    `${url}?ref=${encodeURIComponent(config.branch)}`,
    { headers }
  );
  if (checkRes.ok) {
    const meta = (await checkRes.json()) as { sha?: string };
    sha = meta.sha;
  }

  const body: Record<string, string> = {
    message: `chore: update notes vault (${payload.notes.length} notes)`,
    content: toBase64Utf8(JSON.stringify(payload, null, 2)),
    branch: config.branch,
  };
  if (sha) {
    body.sha = sha;
  }

  const putRes = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });

  if (!putRes.ok) {
    throw new Error(`GitHub API returned HTTP ${putRes.status}`);
  }
}
