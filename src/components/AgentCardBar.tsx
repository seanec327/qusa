import React, { useState } from 'react';
import {
  Compass,
  Code2,
  ShieldCheck,
  Zap,
  CheckCircle2,
  SlidersHorizontal,
  Lock,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AGENTS_INFO } from '../data/agentData';
import { AgentRole, AgentMode, AgentModesMap } from '../types';

interface AgentCardBarProps {
  activeRole: AgentRole;
  onSelectRole: (role: AgentRole) => void;
  completedRoles: AgentRole[];
  agentModes: AgentModesMap;
  onChangeAgentMode: (role: AgentRole, mode: AgentMode) => void;
}

const MODE_PROMPT_SUMMARIES: Record<AgentMode, Record<AgentRole, string>> = {
  strict: {
    architect: 'Battle-tested topologies, formal SLA invariants & strict contract compliance (temp 0.2).',
    engineer: 'Zero-any strict TypeScript, exhaustive validation & canonical idioms (temp 0.2).',
    reviewer: 'Zero-tolerance CWE/OWASP audit & blocking edge-case enforcement (temp 0.2).',
    optimizer: 'Provable Big-O reductions & semantics-preserving zero-alloc paths (temp 0.2).',
  },
  creative: {
    architect: 'Innovative paradigms, unconventional decoupling & novel trade-offs (temp 0.85).',
    engineer: 'Expressive APIs, elegant functional/reactive abstractions & DX focus (temp 0.85).',
    reviewer: 'Systemic failure discovery, lateral threat vectors & bold refactors (temp 0.85).',
    optimizer: 'Lock-free structures, predictive caching & ambitious batch pipelines (temp 0.85).',
  },
};

export const AgentCardBar: React.FC<AgentCardBarProps> = ({
  activeRole,
  onSelectRole,
  completedRoles,
  agentModes,
  onChangeAgentMode,
}) => {
  const [isConfigOpen, setIsConfigOpen] = useState(true);

  const agents = [
    {
      role: 'architect' as AgentRole,
      icon: Compass,
      step: '01',
      output: 'Architecture',
      info: AGENTS_INFO.architect,
    },
    {
      role: 'engineer' as AgentRole,
      icon: Code2,
      step: '02',
      output: 'Implementation',
      info: AGENTS_INFO.engineer,
    },
    {
      role: 'reviewer' as AgentRole,
      icon: ShieldCheck,
      step: '03',
      output: 'Review Feedback',
      info: AGENTS_INFO.reviewer,
    },
    {
      role: 'optimizer' as AgentRole,
      icon: Zap,
      step: '04',
      output: 'Optimized Version',
      info: AGENTS_INFO.optimizer,
    },
  ];

  const handleSetAllModes = (mode: AgentMode) => {
    agents.forEach(({ role }) => {
      if (agentModes[role] !== mode) {
        onChangeAgentMode(role, mode);
      }
    });
  };

  const strictCount = agents.filter(({ role }) => agentModes[role] === 'strict').length;
  const creativeCount = agents.length - strictCount;

  return (
    <div className="my-4 space-y-3">
      {/* 4 Agent Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {agents.map(({ role, icon: Icon, step, output, info }) => {
          const isActive = activeRole === role;
          const isCompleted = completedRoles.includes(role);
          const mode = agentModes[role];

          return (
            <button
              key={role}
              id={`agent-card-${role}`}
              onClick={() => onSelectRole(role)}
              className={`relative text-left p-4 rounded-xl border transition-all duration-200 group overflow-hidden ${
                isActive
                  ? 'bg-slate-900 border-indigo-500/60 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
              }`}
            >
              {/* Top row with role & step badge */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      role === 'architect'
                        ? 'bg-blue-500/15 text-blue-400'
                        : role === 'engineer'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : role === 'reviewer'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-violet-500/15 text-violet-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono font-medium text-slate-400 block uppercase tracking-wider">
                      Agent {step}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-100 capitalize leading-none">
                      {role}
                    </h3>
                  </div>
                </div>

                {isCompleted ? (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    Ready
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500 font-mono">
                    {role === 'architect' ? 'Design' : role === 'engineer' ? 'Build' : role === 'reviewer' ? 'Audit' : 'Tune'}
                  </span>
                )}
              </div>

              {/* Persona tagline & deliverable */}
              <p className="text-xs text-slate-400 line-clamp-2 mt-1 min-h-[32px]">
                {info.tagline}
              </p>

              {/* Result preview & active mode indicator */}
              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-slate-400 font-medium">Result:</span>
                  <span
                    className={`font-semibold truncate transition-colors ${
                      isActive ? 'text-indigo-300' : 'text-slate-300 group-hover:text-slate-100'
                    }`}
                  >
                    {output}
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wide border flex-shrink-0 ${
                    mode === 'strict'
                      ? 'bg-sky-500/10 text-sky-300 border-sky-500/25'
                      : 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/25'
                  }`}
                >
                  {mode === 'strict' ? (
                    <Lock className="w-2.5 h-2.5" />
                  ) : (
                    <Sparkles className="w-2.5 h-2.5" />
                  )}
                  {mode}
                </span>
              </div>

              {/* Subtle active indicator stripe */}
              {isActive && (
                <div
                  className={`absolute bottom-0 left-0 right-0 h-[2.5px] ${
                    role === 'architect'
                      ? 'bg-blue-500'
                      : role === 'engineer'
                      ? 'bg-emerald-500'
                      : role === 'reviewer'
                      ? 'bg-amber-500'
                      : 'bg-violet-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Agent Mode Configuration Panel */}
      <div
        id="agent-mode-config-panel"
        className="bg-slate-900/75 border border-slate-800 rounded-xl overflow-hidden shadow-md"
      >
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-slate-900/90">
          <button
            type="button"
            id="toggle-agent-config-btn"
            onClick={() => setIsConfigOpen((prev) => !prev)}
            className="flex items-center gap-2 text-left group"
          >
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">
                  Agent Prompt Mode Configuration
                </span>
                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                  {strictCount} Strict • {creativeCount} Creative
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden md:block">
                Toggle strict or creative system prompt directives appended to each agent&apos;s backend API call.
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
              <button
                type="button"
                id="preset-all-strict-btn"
                onClick={() => handleSetAllModes('strict')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  strictCount === 4
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Strict
              </button>
              <button
                type="button"
                id="preset-all-creative-btn"
                onClick={() => handleSetAllModes('creative')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  creativeCount === 4
                    ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Creative
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsConfigOpen((prev) => !prev)}
              aria-label={isConfigOpen ? 'Collapse agent configuration panel' : 'Expand agent configuration panel'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              {isConfigOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {isConfigOpen && (
          <div className="p-3.5 border-t border-slate-800/90 bg-slate-950/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {agents.map(({ role, icon: Icon }) => {
              const currentMode = agentModes[role];
              const isStrict = currentMode === 'strict';

              return (
                <div
                  key={`config-${role}`}
                  id={`agent-config-item-${role}`}
                  className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          role === 'architect'
                            ? 'text-blue-400'
                            : role === 'engineer'
                            ? 'text-emerald-400'
                            : role === 'reviewer'
                            ? 'text-amber-400'
                            : 'text-violet-400'
                        }`}
                      />
                      <span className="text-xs font-semibold text-slate-200 capitalize">
                        {role}
                      </span>
                    </div>

                    {/* Segmented Strict / Creative Switch */}
                    <div
                      role="group"
                      aria-label={`${role} mode selector`}
                      className="inline-flex items-center rounded-md bg-slate-950 p-0.5 border border-slate-800"
                    >
                      <button
                        type="button"
                        id={`mode-${role}-strict`}
                        onClick={() => onChangeAgentMode(role, 'strict')}
                        aria-pressed={isStrict}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                          isStrict
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                            : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                      >
                        <Lock className="w-2.5 h-2.5" />
                        <span>Strict</span>
                      </button>
                      <button
                        type="button"
                        id={`mode-${role}-creative`}
                        onClick={() => onChangeAgentMode(role, 'creative')}
                        aria-pressed={!isStrict}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                          !isStrict
                            ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40 shadow-sm'
                            : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Creative</span>
                      </button>
                    </div>
                  </div>

                  {/* Active System Prompt Directive Preview */}
                  <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                    {MODE_PROMPT_SUMMARIES[currentMode][role]}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

