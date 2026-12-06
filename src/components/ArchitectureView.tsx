import React, { useState } from 'react';
import { Compass, Server, Database, Shield, ArrowRight, Layers, Cpu, Copy, Check } from 'lucide-react';
import { ArchitectureArtifact } from '../types';
import { MarkdownArtifactPanel } from './MarkdownArtifactPanel';

interface ArchitectureViewProps {
  architecture: ArchitectureArtifact;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ architecture }) => {
  const [copied, setCopied] = useState(false);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    architecture.components[0]?.id || null
  );

  const handleCopy = () => {
    const text = JSON.stringify(architecture, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedComponent = architecture.components.find((c) => c.id === selectedComponentId) || architecture.components[0];

  return (
    <div className="space-y-6">
      <MarkdownArtifactPanel
        title="Live Architect Synthesis Output (Gemini 4 Hydrogen)"
        content={architecture.markdownContent}
      />
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-xs font-mono font-semibold text-blue-400 uppercase tracking-wider">
                Architect Deliverable • Phase 01
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight">
              {architecture.title}
            </h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-3xl">
              {architecture.summary}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              id="copy-architecture-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Specs' : 'Copy Specs'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="font-semibold text-slate-300">Design Pattern:</span>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 font-mono border border-blue-500/20">
              {architecture.pattern}
            </span>
          </div>
          <div className="text-slate-500">•</div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="font-semibold text-slate-300">Topology Nodes:</span>
            <span className="font-mono text-slate-300">{architecture.components.length} subsystems</span>
          </div>
        </div>
      </div>

      {/* Visual Topology Diagram & Component Inspector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-200">Interactive System Topology</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Click node to inspect boundaries</span>
        </div>

        {/* Visual Node Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {architecture.components.map((comp) => {
            const isSelected = selectedComponent?.id === comp.id;
            return (
              <button
                key={comp.id}
                onClick={() => setSelectedComponentId(comp.id)}
                id={`topology-node-${comp.id}`}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-blue-950/40 border-blue-500/60 shadow-md shadow-blue-500/10 ring-1 ring-blue-500/30'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950/80'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                    comp.type === 'gateway'
                      ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                      : comp.type === 'cache'
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                      : comp.type === 'storage'
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                      : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                  }`}>
                    {comp.type}
                  </span>
                  {isSelected && <span className="w-2 h-2 rounded-full bg-blue-400" />}
                </div>
                <h4 className="text-xs font-bold text-slate-100 line-clamp-1">{comp.name}</h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {comp.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Component Detail Inspector */}
        {selectedComponent && (
          <div className="bg-slate-950/80 border border-blue-500/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-400" />
                <h4 className="text-xs font-bold text-slate-100">
                  Subsystem Boundary: <span className="text-blue-300">{selectedComponent.name}</span>
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Node ID: {selectedComponent.id}</span>
            </div>
            <p className="text-xs text-slate-300 mb-3">{selectedComponent.description}</p>
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Declared Responsibilities:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {selectedComponent.responsibilities.map((resp, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                    <span className="text-blue-400 font-mono mt-0.5">•</span>
                    <span>{resp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Data Flow & Sequence */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <Server className="w-4 h-4 text-blue-400" />
          <span>Execution Sequence & Data Lifecycle</span>
        </h3>

        <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {architecture.dataFlowSteps.map((step) => (
            <div key={step.step} className="relative group">
              <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-slate-900 border-2 border-blue-500 text-blue-400 text-[10px] font-mono font-bold flex items-center justify-center">
                {step.step}
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 hover:border-slate-700 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h4 className="text-xs font-bold text-slate-200">{step.title}</h4>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                    <span className="text-blue-300">{step.source}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500" />
                    <span className="text-indigo-300">{step.target}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                      {step.protocol}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API Contracts & Trade-offs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* API Contracts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span>Interface & API Contracts</span>
          </h3>
          <div className="space-y-3">
            {architecture.apiContracts.map((api, idx) => (
              <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-200 font-mono">{api.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                    {api.method}
                  </span>
                </div>
                <code className="text-[11px] font-mono text-indigo-300 bg-slate-900 px-2 py-1 rounded block mb-2 border border-slate-800 overflow-x-auto">
                  {api.endpoint}
                </code>
                <p className="text-xs text-slate-400">{api.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trade-offs & Security */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-400" />
            <span>Architectural Trade-offs & Constraints</span>
          </h3>
          <div className="space-y-3">
            {architecture.tradeoffs.map((item, idx) => (
              <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-slate-200 mb-1.5">{item.choice}</h4>
                <div className="space-y-1 text-xs">
                  <div className="text-emerald-400/90 flex items-start gap-1.5">
                    <span className="font-bold">+</span>
                    <span>{item.pros}</span>
                  </div>
                  <div className="text-rose-400/90 flex items-start gap-1.5">
                    <span className="font-bold">-</span>
                    <span>{item.cons}</span>
                  </div>
                </div>
              </div>
            ))}

            <div className="mt-4 pt-3 border-t border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Security Constraints:
              </span>
              <ul className="space-y-1 text-xs text-slate-400">
                {architecture.securityAndConstraints.map((sc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>{sc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
