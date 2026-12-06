import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { Copy, Check, ChevronDown, ChevronUp, FileText } from 'lucide-react';

interface MarkdownArtifactPanelProps {
  title: string;
  content?: string;
}

export const MarkdownArtifactPanel: React.FC<MarkdownArtifactPanelProps> = ({
  title,
  content,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  if (!content) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-indigo-500/40 rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2 text-left text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition-colors"
        >
          <FileText className="w-4 h-4 text-indigo-400" />
          <span>{title}</span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors whitespace-nowrap"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
        </button>
      </div>

      {expanded && (
        <div className="p-5 bg-slate-950/70 prose prose-invert prose-sm max-w-none text-slate-200 overflow-x-auto max-h-[600px] overflow-y-auto">
          <Markdown>{content}</Markdown>
        </div>
      )}
    </div>
  );
};
