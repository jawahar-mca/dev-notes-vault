import type { ContentBlock, NoteItem } from '../types';

export function looksLikeCodeOrCommand(text: string): boolean {
  const trimmed = text.trim();
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return true;
  }

  const patterns = [
    /^(git|curl|gcloud|docker|pnpm|npm|npx|mvn|\.\/mvnw|lsof|kill|SELECT|INSERT|UPDATE|DELETE|CREATE|WITH|export|import|const|let|public|private|func|def|class)\b/m,
    /[{};]\s*$/m,
    /=>/,
    /^\s*\$\s+/m,
    /--[a-z-]+/,
  ];

  return patterns.some((regex) => regex.test(trimmed));
}

export function parseContentBlocks(
  content: string,
  defaultLang = 'snippet'
): ContentBlock[] {
  const normalized = content.replace(/\r\n?/g, '\n');
  const fenceRegex = /```([a-zA-Z0-9_+#-]*)\n?([\s\S]*?)```/g;
  const blocks: ContentBlock[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(normalized)) !== null) {
    const before = normalized.slice(lastIndex, match.index).trim();
    if (before) {
      blocks.push({ type: 'prose', text: before });
    }
    const lang = match[1]?.trim() || defaultLang;
    blocks.push({ type: 'code', lang, text: match[2].replace(/\n$/, '') });
    lastIndex = fenceRegex.lastIndex;
  }

  const after = normalized.slice(lastIndex).trim();
  if (after) {
    if (blocks.length === 0 && looksLikeCodeOrCommand(after)) {
      blocks.push({ type: 'code', lang: defaultLang, text: after });
    } else {
      blocks.push({ type: 'prose', text: after });
    }
  }

  return blocks;
}

export function getCopyableNoteText(note: NoteItem): string {
  const blocks = parseContentBlocks(note.content, note.language);
  const codeBlocks = blocks.filter((b) => b.type === 'code');

  if (codeBlocks.length > 0 && blocks.every((b) => b.type === 'code')) {
    return codeBlocks.map((b) => b.text).join('\n\n');
  }

  return note.content;
}
