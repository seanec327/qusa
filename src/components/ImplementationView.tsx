import React, { useState } from 'react';
import { Code2, FileCode, Check, Copy, Download, Terminal, CheckCircle2 } from 'lucide-react';
import { ImplementationArtifact, CodeFile } from '../types';
import { MarkdownArtifactPanel } from './MarkdownArtifactPanel';

interface ImplementationViewProps {
  implementation: ImplementationArtifact;
}

export const ImplementationView: React.FC<ImplementationViewProps> = ({ implementation }) => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const currentFile: CodeFile | undefined = implementation.files[selectedFileIdx] || implementation.files[0];

  const handleCopyCode = () => {
    if (!currentFile) return;
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <MarkdownArtifactPanel
        title="Live Engineer Implementation Output (Gemini 4 Hydrogen)"
        content={implementation.markdownContent}
      />
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Code2 className="w-4 h-4" />
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-400 uppercase tracking-wider">
                Engineer Deliverable • Phase 02
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight">
              Production Implementation Codebase
            </h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-3xl">
              {implementation.summary}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-medium">
              {implementation.framework}
            </span>
          </div>
        </div>

        {/* Engineering Decisions and Test Plan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-800">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Key Engineering Decisions:
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {implementation.decisions.map((dec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-mono mt-0.5">•</span>
                  <span>{dec}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Verification & Test Strategy:
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {implementation.testPlan.map((tp, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span>{tp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Code File Explorer */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        {/* File Tabs Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {implementation.files.map((file, idx) => (
              <button
                key={file.filename}
                onClick={() => setSelectedFileIdx(idx)}
                id={`file-tab-${idx}`}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  selectedFileIdx === idx
                    ? 'bg-slate-950 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-slate-400" />
                <span>{file.filename}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              id="copy-code-btn"
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              title="Copy code"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleDownloadFile}
              id="download-file-btn"
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              title="Download file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        </div>

        {/* Current File Path & Description Bar */}
        {currentFile && (
          <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-2 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>path: <span className="text-slate-300">{currentFile.path}</span></span>
            <span className="text-[11px] text-slate-500 italic hidden md:inline">{currentFile.description}</span>
          </div>
        )}

        {/* Code Content with Line Numbers */}
        <div className="p-4 overflow-x-auto max-h-[560px] font-mono text-xs leading-relaxed text-slate-200">
          {currentFile ? (
            <pre className="flex">
              <span className="select-none text-slate-600 text-right pr-4 border-r border-slate-800/80 mr-4 font-mono">
                {currentFile.code
                  .split('\n')
                  .map((_, i) => i + 1)
                  .join('\n')}
              </span>
              <code className="text-emerald-300/90 whitespace-pre">
                {currentFile.code}
              </code>
            </pre>
          ) : (
            <div className="text-slate-500 py-12 text-center">No file selected.</div>
          )}
        </div>
      </div>
    </div>
  );
};
