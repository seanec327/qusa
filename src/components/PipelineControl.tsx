import React, { useState } from 'react';
import { Play, Sparkles, RefreshCw, Layers, ChevronDown, HardDrive, BookOpen, X } from 'lucide-react';
import { PRESET_PROJECTS } from '../data/presets';
import { AgentRole, NotebookLMNotebook, ResearchSkillModule } from '../types';

interface PipelineControlProps {
  currentPrompt: string;
  onPromptChange: (prompt: string) => void;
  onSelectPreset: (presetId: string) => void;
  onRunFullPipeline: () => void;
  onRunSingleAgent: (role: AgentRole) => void;
  isGenerating: boolean;
  activeRole: AgentRole;
  generatingStep: AgentRole | null;
  onOpenDriveImport?: () => void;
  activeResearchSkill?: ResearchSkillModule | null;
  activeNotebook?: NotebookLMNotebook | null;
  onOpenResearchHub?: () => void;
  onClearResearchSkill?: () => void;
  onClearNotebook?: () => void;
}

export const PipelineControl: React.FC<PipelineControlProps> = ({
  currentPrompt,
  onPromptChange,
  onSelectPreset,
  onRunFullPipeline,
  onRunSingleAgent,
  isGenerating,
  activeRole,
  generatingStep,
  onOpenDriveImport,
  activeResearchSkill,
  activeNotebook,
  onOpenResearchHub,
  onClearResearchSkill,
  onClearNotebook,
}) => {
  const [showPresetsDropdown, setShowPresetsDropdown] = useState(false);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Active Challenge / Architecture Goal:
          </span>
          <div className="relative inline-block">
            <button
              onClick={() => setShowPresetsDropdown(!showPresetsDropdown)}
              id="presets-dropdown-trigger"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-xs font-medium text-slate-200 border border-slate-700 transition-colors whitespace-nowrap"
            >
              <span>Load Production Presets</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showPresetsDropdown && (
              <div className="absolute left-0 mt-1.5 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 py-1.5 backdrop-blur-xl">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  Select Architectural Spec
                </div>
                {PRESET_PROJECTS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      onSelectPreset(preset.id);
                      setShowPresetsDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800/80 hover:text-slate-100 flex flex-col gap-0.5 transition-colors"
                  >
                    <span className="font-semibold text-slate-200">{preset.title}</span>
                    <span className="text-[11px] text-slate-400 line-clamp-1">{preset.subtitle}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {onOpenResearchHub && (
            <button
              onClick={onOpenResearchHub}
              id="open-research-hub-quick-btn"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-colors whitespace-nowrap"
              title="Browse 10 NotebookLM Notebooks and SKILL.md Research Workflows"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>NotebookLM &amp; Skills</span>
            </button>
          )}

          {onOpenDriveImport && (
            <button
              onClick={onOpenDriveImport}
              id="import-from-drive-btn"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-950/40 hover:bg-blue-900/40 text-blue-300 border border-blue-500/30 text-xs font-medium transition-colors whitespace-nowrap"
              title="Import requirement document or PRD from Google Drive"
            >
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span>Import from Drive</span>
            </button>
          )}
        </div>

        {/* Pipeline Execution Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onRunSingleAgent(activeRole)}
            disabled={isGenerating}
            id="run-single-agent-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 disabled:opacity-50 text-slate-200 text-xs font-medium border border-slate-700 transition-colors whitespace-nowrap"
            title={`Run or regenerate only the ${activeRole} agent`}
          >
            {isGenerating && generatingStep === activeRole ? (
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span>Synthesize {activeRole}</span>
          </button>

          <button
            onClick={onRunFullPipeline}
            disabled={isGenerating}
            id="run-pipeline-btn"
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 via-emerald-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-[0.98] whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Agents Collaborating ({generatingStep || 'pipeline'})...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white text-white" />
                <span>Run 4-Agent Pipeline</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editable Prompt Area */}
      <div className="mt-3">
        <textarea
          value={currentPrompt}
          onChange={(e) => onPromptChange(e.target.value)}
          rows={2}
          id="pipeline-task-input"
          placeholder="Enter any software requirement or system architecture challenge for the 4 agents to solve..."
          className="w-full px-3 py-2 bg-slate-950/70 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/40 resize-none font-mono transition-all leading-relaxed"
        />

        {(activeResearchSkill || activeNotebook) && (
          <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            {activeNotebook && (
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">NotebookLM Grounding:</span>
                <span className="text-indigo-300 font-medium">{activeNotebook.title}</span>
                {onClearNotebook && (
                  <button
                    type="button"
                    onClick={onClearNotebook}
                    aria-label="Detach NotebookLM grounding"
                    className="text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            {activeResearchSkill && (
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">SKILL.md Workflow:</span>
                <span className="text-emerald-300 font-medium">{activeResearchSkill.title}</span>
                {onClearResearchSkill && (
                  <button
                    type="button"
                    onClick={onClearResearchSkill}
                    aria-label="Detach Research Skill"
                    className="text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-400">
          <span>Pipeline: Architect (Design) &rarr; Engineer (Develop) &rarr; Reviewer (Quality Control) &rarr; Optimizer (Performance)</span>
          <span className="font-mono text-slate-400">Gemini 4 Hydrogen · Server-Side</span>
        </div>
      </div>
    </div>
  );
};

