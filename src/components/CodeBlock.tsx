import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  label?: string;
  copied: boolean;
  onCopy: () => void;
}

export function CodeBlock({ code, label = 'code', copied, onCopy }: CodeBlockProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700/60 bg-[#0a0e14]">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-3 py-1.5">
        <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <button
          type="button"
          onClick={onCopy}
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
            copied
              ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
              : 'border-white/15 bg-white/10 text-slate-200 hover:bg-white/20'
          }`}
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
