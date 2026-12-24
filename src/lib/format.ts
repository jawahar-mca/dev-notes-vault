import { looksLikeCodeOrCommand } from './parser';

export interface FormatResult {
  text: string;
  message: string;
}

function dedentLines(text: string): string {
  const lines = text.split('\n');
  let minIndent = Number.POSITIVE_INFINITY;

  for (const line of lines) {
    if (!line.trim()) continue;
    const leading = line.match(/^(\s*)/);
    if (leading && leading[1].length < minIndent) {
      minIndent = leading[1].length;
    }
  }

  if (minIndent > 0 && Number.isFinite(minIndent)) {
    return lines
      .map((line) => (line.trim() ? line.slice(minIndent) : ''))
      .join('\n');
  }

  return lines.join('\n');
}

function formatInnerCode(raw: string, langHint: string): FormatResult {
  let code = raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, '').replace(/\t/g, '  '))
    .join('\n')
    .trim();

  if (
    (code.startsWith('{') && code.endsWith('}')) ||
    (code.startsWith('[') && code.endsWith(']'))
  ) {
    try {
      const parsed = JSON.parse(code);
      return {
        text: JSON.stringify(parsed, null, 2),
        message: 'Pretty-printed JSON',
      };
    } catch {
      // Fall through to general cleanup when JSON is incomplete/invalid.
    }
  }

  code = dedentLines(code);

  const isShellLike = /bash|sh|shell|zsh|cli|command|git|gcp|docker/i.test(langHint);
  if (isShellLike) {
    const lines = code.split('\n');
    const output: string[] = [];
    let commandCount = 0;

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const prev = lines[i - 1] ?? '';
      const startsCommand =
        /^(git|curl|gcloud|docker|pnpm|npm|npx|mvn|\.\/mvnw|lsof|kill|cd|ls|grep|rg|python3|java)\b/.test(
          line.trim()
        );
      const prevContinues = /\\\s*$/.test(prev.trim());
      const prevIsComment = prev.trim().startsWith('#');

      if (startsCommand) commandCount += 1;
      if (
        i > 0 &&
        startsCommand &&
        !prevContinues &&
        !prevIsComment &&
        prev.trim() !== '' &&
        output[output.length - 1] !== ''
      ) {
        output.push('');
      }
      output.push(line);
    }

    return {
      text: output.join('\n').replace(/\n{3,}/g, '\n\n'),
      message:
        commandCount > 1
          ? `Separated ${commandCount} command lines`
          : 'Cleaned CLI formatting',
    };
  }

  return {
    text: code.replace(/\n{3,}/g, '\n\n'),
    message: 'Cleaned indentation & whitespace',
  };
}

export function autoFormatContent(
  raw: string,
  language: string,
  category: string
): FormatResult {
  const normalized = raw.replace(/\r\n?/g, '\n').trim();
  if (!normalized) {
    return { text: '', message: 'Nothing to format' };
  }

  const messages: string[] = [];
  if (/```[\s\S]*?```/.test(normalized)) {
    const formatted = normalized
      .replace(/```([a-zA-Z0-9_+#-]*)\n?([\s\S]*?)```/g, (_, fenceLang: string, body: string) => {
        const res = formatInnerCode(body, fenceLang || language);
        if (!messages.includes(res.message)) {
          messages.push(res.message);
        }
        return `\`\`\`${fenceLang.trim()}\n${res.text}\n\`\`\``;
      })
      .replace(/\n{3,}/g, '\n\n');

    return {
      text: formatted,
      message: messages.join(' • ') || 'Formatted fenced blocks',
    };
  }

  if (
    (normalized.startsWith('{') && normalized.endsWith('}')) ||
    (normalized.startsWith('[') && normalized.endsWith(']'))
  ) {
    try {
      const parsed = JSON.parse(normalized);
      return {
        text: `\`\`\`json\n${JSON.stringify(parsed, null, 2)}\n\`\`\``,
        message: 'Pretty-printed JSON & wrapped block',
      };
    } catch {
      // Fall through to generic cleanup.
    }
  }

  const shouldWrapAsCode =
    ['Command', 'Code Snippet', 'Config'].includes(category) ||
    looksLikeCodeOrCommand(normalized);

  if (shouldWrapAsCode) {
    const res = formatInnerCode(
      normalized,
      category === 'Command' ? 'bash' : language
    );
    const fenceLang =
      category === 'Command'
        ? 'bash'
        : language.toLowerCase().replace(/\s+/g, '-');

    return {
      text: `\`\`\`${fenceLang}\n${res.text}\n\`\`\``,
      message: res.message,
    };
  }

  return {
    text: normalized
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n'),
    message: 'Normalized line endings & spacing',
  };
}
