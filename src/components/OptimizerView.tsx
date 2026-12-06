import React, { useState } from 'react';
import { Zap, TrendingUp, Cpu, Copy, Check, Download, ArrowRight, ShieldCheck, FileCode } from 'lucide-react';
import { OptimizerArtifact, CodeFile } from '../types';
import { MarkdownArtifactPanel } from './MarkdownArtifactPanel';

interface OptimizerViewProps {
  optimizer: OptimizerArtifact;
}

export const OptimizerView: React.FC<OptimizerViewProps> = ({ optimizer }) => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [activeDiffIdx, setActiveDiffIdx] = useState(0);

  const currentFile: CodeFile | undefined = optimizer.finalCodeFiles[selectedFileIdx] || optimizer.finalCodeFiles[0];

  const handleCopyCode = () => {
    if (!currentFile) return;
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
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
        title="Live Optimizer Hardening Output (Gemini 4 Hydrogen)"
        content={optimizer.markdownContent}
      />
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20">
                <Zap className="w-4 h-4" />
              </div>
              <span className="text-xs font-mono font-semibold text-violet-400 uppercase tracking-wider">
                Optimizer Deliverable • Phase 04
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                Final Optimized Production Version
              </h2>
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
                Production Certified
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-3xl">
              {optimizer.summary}
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3">
            <div>
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Efficiency Index
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-violet-400 font-mono">
                  {optimizer.performanceScore}
                </span>
                <span className="text-xs text-slate-500 font-mono">/100</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Benchmark Matrix */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-slate-200">
              Comparative Benchmark Matrix (Baseline vs. Final Optimized)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Empirically measured under stress load
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {optimizer.benchmarks.map((bench, idx) => (
            <div
              key={idx}
              className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-medium text-slate-400 block mb-2">{bench.name}</span>
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="text-slate-500 text-[11px]">Baseline:</span>
                  <span className="font-mono text-slate-400 line-through">{bench.baseline}</span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-300 font-medium text-[11px]">Optimized:</span>
                  <span className="font-mono font-bold text-violet-300">{bench.optimized}</span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Delta:</span>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {bench.improvement}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Applied Optimization Techniques */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="w-4 h-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-slate-200">
            Engineered Optimization Strategies
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {optimizer.techniques.map((tech, idx) => (
            <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-200">{tech.name}</h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                  {tech.impact}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{tech.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Code Diff Viewer */}
      {optimizer.diffs.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <FileCode className="w-4 h-4 text-violet-400" />
              <span>Architectural Code Transformations (Diffs)</span>
            </h3>

            <div className="flex items-center gap-1.5">
              {optimizer.diffs.map((diff, i) => (
                <button
                  key={i}
                  onClick={() => setActiveDiffIdx(i)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    activeDiffIdx === i
                      ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Diff {i + 1}
                </button>
              ))}
            </div>
          </div>

          {optimizer.diffs[activeDiffIdx] && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Original Code Snippet */}
                <div className="bg-slate-950 border border-rose-500/20 rounded-xl p-3">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs font-mono text-rose-400">
                    <span>Baseline Code (Engineer)</span>
                    <span className="text-[11px] bg-rose-500/10 px-2 py-0.5 rounded">Replaced</span>
                  </div>
                  <pre className="font-mono text-xs text-rose-300/80 overflow-x-auto whitespace-pre leading-relaxed p-1">
                    {optimizer.diffs[activeDiffIdx].originalSnippet}
                  </pre>
                </div>

                {/* Optimized Code Snippet */}
                <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-3">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs font-mono text-emerald-400">
                    <span>Optimized Code (Optimizer)</span>
                    <span className="text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded">Hardened</span>
                  </div>
                  <pre className="font-mono text-xs text-emerald-300/90 overflow-x-auto whitespace-pre leading-relaxed p-1">
                    {optimizer.diffs[activeDiffIdx].optimizedSnippet}
                  </pre>
                </div>
              </div>

              {/* Diff rationale explanation */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 text-xs text-slate-300 flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-violet-300 mr-1.5">Optimization Rationale:</span>
                  <span>{optimizer.diffs[activeDiffIdx].explanation}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Complete Final Production Code Explorer */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-slate-900 border-b border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {optimizer.finalCodeFiles.map((file, idx) => (
              <button
                key={file.filename}
                onClick={() => setSelectedFileIdx(idx)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  selectedFileIdx === idx
                    ? 'bg-slate-950 text-violet-400 border border-violet-500/30 shadow-sm'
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
              id="copy-optimized-code-btn"
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              title="Copy code"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy Final Code'}</span>
            </button>

            <button
              onClick={handleDownloadCode}
              id="download-optimized-code-btn"
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
              title="Download file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        </div>

        {/* Path Bar */}
        {currentFile && (
          <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-2 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>path: <span className="text-slate-300">{currentFile.path}</span></span>
            <span className="text-[11px] text-slate-500 italic hidden md:inline">{currentFile.description}</span>
          </div>
        )}

        {/* Code Content */}
        <div className="p-4 overflow-x-auto max-h-[560px] font-mono text-xs leading-relaxed text-slate-200">
          {currentFile ? (
            <pre className="flex">
              <span className="select-none text-slate-600 text-right pr-4 border-r border-slate-800/80 mr-4 font-mono">
                {currentFile.code
                  .split('\n')
                  .map((_, i) => i + 1)
                  .join('\n')}
              </span>
              <code className="text-violet-300/90 whitespace-pre">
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
