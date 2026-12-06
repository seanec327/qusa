import React, { useState, useMemo } from 'react';
import Markdown from 'react-markdown';
import {
  BookOpen,
  ExternalLink,
  Search,
  Copy,
  Check,
  Download,
  Play,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Layers,
  Link2,
  FileCode2,
  ArrowUpRight,
  AlertCircle,
} from 'lucide-react';
import {
  NotebookCategory,
  NotebookLMNotebook,
  ResearchClientTarget,
  ResearchSkillModule,
} from '../types';
import {
  NOTEBOOKLM_LIBRARY,
  TOTAL_NOTEBOOK_SOURCES,
  RESEARCH_SKILLS_CATALOG,
  RESEARCH_CLIENT_TARGETS,
  BUILD_YOUR_OWN_NOTEBOOK_STEPS,
  ALL_SOURCES_DRIVE_URL,
  RESEARCH_SKILLS_REPO_URL,
  buildClientAdaptedSkillMarkdown,
} from '../data/researchCatalog';

interface ResearchKnowledgeViewProps {
  activeSkill: ResearchSkillModule | null;
  activeNotebook: NotebookLMNotebook | null;
  currentPipelinePrompt: string;
  hasApiKey: boolean;
  onAttachSkill: (skill: ResearchSkillModule | null) => void;
  onAttachNotebook: (notebook: NotebookLMNotebook | null) => void;
  onLoadNotebookIntoPipeline: (notebook: NotebookLMNotebook, skill: ResearchSkillModule | null) => void;
  onToast: (message: string) => void;
}

const NOTEBOOK_CATEGORIES: ('All' | NotebookCategory)[] = [
  'All',
  'AI & Agents',
  'Finance & Markets',
  'MIT CS & Math',
  'Communication & Mind',
];

export const ResearchKnowledgeView: React.FC<ResearchKnowledgeViewProps> = ({
  activeSkill,
  activeNotebook,
  currentPipelinePrompt,
  hasApiKey,
  onAttachSkill,
  onAttachNotebook,
  onLoadNotebookIntoPipeline,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'notebooks' | 'skills'>('notebooks');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | NotebookCategory>('All');
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>(
    activeNotebook?.id || NOTEBOOKLM_LIBRARY[1].id
  );
  const [showBuildGuide, setShowBuildGuide] = useState(false);

  // Notebook query state
  const [customQuery, setCustomQuery] = useState<string>(
    (activeNotebook || NOTEBOOKLM_LIBRARY[1]).testedPrompt
  );
  const [isSynthesizingQuery, setIsSynthesizingQuery] = useState(false);
  const [queryResult, setQueryResult] = useState<string | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Research Skills state
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    activeSkill?.id || RESEARCH_SKILLS_CATALOG[0].id
  );
  const [clientTarget, setClientTarget] = useState<ResearchClientTarget>('Gemini');
  const [groundSkillWithNotebookId, setGroundSkillWithNotebookId] = useState<string>(
    activeNotebook?.id || ''
  );
  const [generatedSkillMd, setGeneratedSkillMd] = useState<string | null>(null);
  const [isGeneratingSkill, setIsGeneratingSkill] = useState(false);
  const [skillError, setSkillError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredNotebooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NOTEBOOKLM_LIBRARY.filter((nb) => {
      const matchesCategory = selectedCategory === 'All' || nb.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        nb.title.toLowerCase().includes(q) ||
        nb.teacher.toLowerCase().includes(q) ||
        nb.institution.toLowerCase().includes(q) ||
        nb.description.toLowerCase().includes(q) ||
        nb.keyTakeaway.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const selectedNotebook =
    NOTEBOOKLM_LIBRARY.find((nb) => nb.id === selectedNotebookId) || NOTEBOOKLM_LIBRARY[0];

  const selectedSkill =
    RESEARCH_SKILLS_CATALOG.find((s) => s.id === selectedSkillId) || RESEARCH_SKILLS_CATALOG[0];

  const groundingNotebookForSkill =
    NOTEBOOKLM_LIBRARY.find((nb) => nb.id === groundSkillWithNotebookId) || null;

  const displayedSkillMarkdown =
    generatedSkillMd ||
    buildClientAdaptedSkillMarkdown(selectedSkill, clientTarget, groundingNotebookForSkill);

  const handleSelectNotebook = (nb: NotebookLMNotebook) => {
    setSelectedNotebookId(nb.id);
    setCustomQuery(nb.testedPrompt);
    setQueryResult(null);
    setQueryError(null);
  };

  const handleSelectSkill = (skill: ResearchSkillModule) => {
    setSelectedSkillId(skill.id);
    setGeneratedSkillMd(null);
    setSkillError(null);
  };

  const handleCopyText = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    onToast(`Copied ${label} to clipboard.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadSkill = () => {
    const blob = new Blob([displayedSkillMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedSkill.slug}-SKILL.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Downloaded ${selectedSkill.slug}-SKILL.md`);
  };

  const handleRunNotebookSynthesis = async () => {
    setIsSynthesizingQuery(true);
    setQueryError(null);
    try {
      const response = await fetch('/api/research/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'notebook_query',
          notebook: selectedNotebook,
          skill: activeSkill,
          userPrompt: customQuery,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setQueryError(data.message || data.error || 'Synthesis request failed.');
        return;
      }
      setQueryResult(data.content);
      onToast(`Synthesized research brief for "${selectedNotebook.title}".`);
    } catch {
      setQueryError('Network error while contacting /api/research/synthesize.');
    } finally {
      setIsSynthesizingQuery(false);
    }
  };

  const handleGenerateCustomSkill = async () => {
    setIsGeneratingSkill(true);
    setSkillError(null);
    try {
      const response = await fetch('/api/research/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_skill',
          skill: selectedSkill,
          notebook: groundingNotebookForSkill,
          clientTarget,
          userPrompt: currentPipelinePrompt,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSkillError(data.message || data.error || 'Failed to generate SKILL.md.');
        return;
      }
      setGeneratedSkillMd(data.content);
      onToast(`Generated custom ${clientTarget} SKILL.md via Gemini.`);
    } catch {
      setSkillError('Network error while generating custom SKILL.md.');
    } finally {
      setIsGeneratingSkill(false);
    }
  };

  const activeClientMeta = RESEARCH_CLIENT_TARGETS.find((c) => c.id === clientTarget);

  return (
    <section className="space-y-6" aria-label="Research and NotebookLM Knowledge Hub">
      {/* Top Toolbar: View Switcher & Context Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Research Knowledge Hub</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{NOTEBOOKLM_LIBRARY.length} NotebookLM Corpora</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{TOTAL_NOTEBOOK_SOURCES} Verified Sources</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{RESEARCH_SKILLS_CATALOG.length} SKILL.md Workflows</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight">
              NotebookLM Corpora &amp; Universal Research Skills
            </h2>
            <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
              Explore 10 curated NotebookLM knowledge notebooks (MIT OpenCourseWare, Andrej Karpathy, Warren Buffett, and Anthropic) alongside portable{' '}
              <code className="font-mono text-xs text-slate-300">SKILL.md</code> research workflows, then bind them directly into the 4-agent pipeline.
            </p>
          </div>

          {/* Segmented Sub-Tab Control */}
          <div
            role="tablist"
            aria-label="Research Hub Sections"
            className="inline-flex items-center p-1 bg-slate-950 rounded-lg border border-slate-800 shrink-0 self-start lg:self-center"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'notebooks'}
              id="subtab-notebooklm-library"
              onClick={() => setSubTab('notebooks')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'notebooks'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>10 NotebookLM Notebooks</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'skills'}
              id="subtab-research-skills"
              onClick={() => setSubTab('skills')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'skills'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>SKILL.md Catalog</span>
            </button>
          </div>
        </div>

        {/* Active Pipeline Grounding Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-400">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Pipeline Notebook Grounding:</span>
              <span className="font-medium text-slate-200">
                {activeNotebook ? `${activeNotebook.title} (${activeNotebook.sourceCount} sources)` : 'None attached'}
              </span>
              {activeNotebook && (
                <button
                  type="button"
                  onClick={() => {
                    onAttachNotebook(null);
                    onToast('Detached NotebookLM context from pipeline.');
                  }}
                  className="text-slate-400 hover:text-rose-400 underline underline-offset-2 transition-colors whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Active Research Skill:</span>
              <span className="font-medium text-slate-200">
                {activeSkill ? activeSkill.title : 'None attached'}
              </span>
              {activeSkill && (
                <button
                  type="button"
                  onClick={() => {
                    onAttachSkill(null);
                    onToast('Detached Research Skill from pipeline.');
                  }}
                  className="text-slate-400 hover:text-rose-400 underline underline-offset-2 transition-colors whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={ALL_SOURCES_DRIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-indigo-300 transition-colors whitespace-nowrap"
            >
              <span>All 154 Source Links</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={RESEARCH_SKILLS_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-indigo-300 transition-colors whitespace-nowrap"
            >
              <span>ai-research-skills Repo</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* SUBTAB 1: 10 NOTEBOOKLM NOTEBOOKS LIBRARY */}
      {subTab === 'notebooks' && (
        <div className="space-y-4">
          {/* Search, Category Filter & 4-Step Replication Toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MIT, Karpathy, Buffett, Anthropic, Kelly Criterion..."
                aria-label="Search NotebookLM notebooks"
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg overflow-x-auto">
                {NOTEBOOK_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === category
                        ? 'bg-slate-800 text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowBuildGuide((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Build Your Own Copy</span>
                {showBuildGuide ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* Collapsible 4-Step Guide */}
          {showBuildGuide && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    How to Build Your Own Private NotebookLM Copy (4 Steps)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Shared notebooks open in chat mode with sources closed out of respect for creators. Import the official channel links to build your own copy.
                  </p>
                </div>
                <a
                  href={ALL_SOURCES_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open 154-Link Master File</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {BUILD_YOUR_OWN_NOTEBOOK_STEPS.map((item) => (
                  <div key={item.step} className="space-y-1.5">
                    <div className="text-xs font-mono font-semibold text-indigo-400 tabular-nums">
                      0{item.step}.
                    </div>
                    <h4 className="text-xs font-semibold text-slate-100">{item.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main 2-Column Split: Notebook Directory + Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: 10 Notebooks List */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-200">Curated Notebooks</span>
                <span className="font-mono tabular-nums">
                  {filteredNotebooks.length} of {NOTEBOOKLM_LIBRARY.length}
                </span>
              </div>

              {filteredNotebooks.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm text-slate-300 font-medium">No matching notebooks found</p>
                  <p className="text-xs text-slate-400">
                    Try clearing your search query or switching back to All categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-800/80 max-h-[760px] overflow-y-auto">
                  {filteredNotebooks.map((nb) => {
                    const isSelected = nb.id === selectedNotebook.id;
                    const isAttached = activeNotebook?.id === nb.id;
                    return (
                      <button
                        key={nb.id}
                        type="button"
                        id={`notebook-row-${nb.id}`}
                        onClick={() => handleSelectNotebook(nb)}
                        className={`w-full text-left px-4 py-3.5 transition-colors block ${
                          isSelected ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-slate-500 tabular-nums">
                                {String(nb.rank).padStart(2, '0')}
                              </span>
                              <h3
                                className={`text-sm font-semibold truncate ${
                                  isSelected ? 'text-white' : 'text-slate-200'
                                }`}
                              >
                                {nb.title}
                              </h3>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 pl-6">
                              <span>{nb.teacher}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{nb.sourceCount} sources</span>
                              <span aria-hidden="true">·</span>
                              <span>{nb.category}</span>
                            </div>
                          </div>
                          {isAttached && (
                            <span className="text-[11px] font-medium text-emerald-400 shrink-0">
                              Bound
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Selected Notebook Inspector & Synthesis Studio */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              {/* Notebook Header */}
              <div className="space-y-3 pb-5 border-b border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono tabular-nums text-indigo-400">
                      Notebook {String(selectedNotebook.rank).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedNotebook.institution}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {selectedNotebook.sourceCount} sources ({selectedNotebook.durationOrVolume})
                    </span>
                  </div>
                  <a
                    href={selectedNotebook.notebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium transition-colors whitespace-nowrap"
                  >
                    <span>Open in NotebookLM</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <h3 className="text-xl font-bold text-slate-100 tracking-tight">
                  {selectedNotebook.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedNotebook.description}
                </p>

                <div className="pt-1 text-xs text-slate-400 space-y-1">
                  <div>
                    <span className="text-slate-500">Instructor / Speakers: </span>
                    <span className="text-slate-200">{selectedNotebook.teacher}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Source Coverage: </span>
                    <span className="text-slate-300">{selectedNotebook.sourceSummary}</span>
                  </div>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    id="load-notebook-pipeline-btn"
                    onClick={() => {
                      const recommended =
                        RESEARCH_SKILLS_CATALOG.find(
                          (s) => s.id === selectedNotebook.recommendedSkillId
                        ) || null;
                      onLoadNotebookIntoPipeline(selectedNotebook, recommended);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Load into 4-Agent Pipeline</span>
                  </button>

                  <button
                    type="button"
                    id="attach-notebook-context-btn"
                    onClick={() => {
                      const isCurrentlyAttached = activeNotebook?.id === selectedNotebook.id;
                      onAttachNotebook(isCurrentlyAttached ? null : selectedNotebook);
                      onToast(
                        isCurrentlyAttached
                          ? `Detached "${selectedNotebook.title}" from pipeline context.`
                          : `Bound "${selectedNotebook.title}" as grounding context for all 4 agents.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>
                      {activeNotebook?.id === selectedNotebook.id
                        ? 'Detach Grounding'
                        : 'Bind as Pipeline Grounding'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        selectedNotebook.notebookUrl,
                        `url-${selectedNotebook.id}`,
                        'NotebookLM link'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedId === `url-${selectedNotebook.id}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy Link</span>
                  </button>
                </div>
              </div>

              {/* Verified Key Takeaway */}
              <div className="space-y-2 pb-5 border-b border-slate-800">
                <div className="text-xs font-semibold text-slate-300">
                  Core Curriculum Takeaway
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {selectedNotebook.keyTakeaway}
                </p>
              </div>

              {/* Interactive Prompt & Gemini Synthesis Runner */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="notebook-query-input"
                    className="text-xs font-semibold text-slate-200"
                  >
                    Tested Research Prompt (Editable)
                  </label>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setCustomQuery(selectedNotebook.testedPrompt)}
                      className="text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      Reset prompt
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(customQuery, `prompt-${selectedNotebook.id}`, 'prompt')
                      }
                      className="text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      {copiedId === `prompt-${selectedNotebook.id}` ? 'Copied' : 'Copy prompt'}
                    </button>
                  </div>
                </div>

                <textarea
                  id="notebook-query-input"
                  rows={3}
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed resize-y"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {hasApiKey
                      ? 'Runs server-side synthesis via Gemini 4 Hydrogen grounded in this notebook.'
                      : 'Configure GEMINI_API_KEY in Settings > Secrets for live synthesis, or open the notebook directly in NotebookLM.'}
                  </span>
                  <button
                    type="button"
                    id="run-notebook-synthesis-btn"
                    disabled={isSynthesizingQuery || !customQuery.trim()}
                    onClick={handleRunNotebookSynthesis}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-white disabled:opacity-50 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    {isSynthesizingQuery ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Synthesizing...</span>
                      </>
                    ) : (
                      <span>Run Synthesis</span>
                    )}
                  </button>
                </div>

                {queryError && (
                  <div className="p-3.5 rounded-lg bg-rose-950/30 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    <span>{queryError}</span>
                  </div>
                )}

                {queryResult && (
                  <div className="pt-4 mt-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400">
                        Synthesized Research Brief
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(queryResult, 'query-result', 'synthesized brief')
                        }
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        {copiedId === 'query-result' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy brief</span>
                      </button>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none text-slate-200 bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-x-auto">
                      <Markdown>{queryResult}</Markdown>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: AI RESEARCH SKILLS (SKILL.md CATALOG) */}
      {subTab === 'skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: 5 Research Workflow Skills */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Universal SKILL.md Workflows
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {RESEARCH_SKILLS_CATALOG.length} modules
              </span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {RESEARCH_SKILLS_CATALOG.map((skill, idx) => {
                const isSelected = skill.id === selectedSkill.id;
                const isAttached = activeSkill?.id === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    id={`skill-item-${skill.id}`}
                    onClick={() => handleSelectSkill(skill)}
                    className={`w-full text-left px-4 py-4 transition-colors block ${
                      isSelected ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono tabular-nums">0{idx + 1}</span>
                          <span aria-hidden="true">·</span>
                          <span>{skill.category}</span>
                        </div>
                        <h3
                          className={`text-sm font-semibold ${
                            isSelected ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {skill.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {skill.summary}
                        </p>
                      </div>
                      {isAttached && (
                        <span className="text-[11px] font-medium text-emerald-400 shrink-0">
                          Active
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Universal SKILL.md Composer & Adapter */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
            {/* Skill Overview */}
            <div className="space-y-3 pb-5 border-b border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span>{selectedSkill.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-300">{selectedSkill.slug}/SKILL.md</span>
                </div>
                <a
                  href={RESEARCH_SKILLS_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors whitespace-nowrap"
                >
                  <span>WenyuChiou/ai-research-skills</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <h3 className="text-xl font-bold text-slate-100 tracking-tight">
                {selectedSkill.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{selectedSkill.summary}</p>

              {/* Deliverables & Verification Gates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-200">Expected Deliverables</h4>
                  <ul className="space-y-1.5 text-xs text-slate-400">
                    {selectedSkill.deliverables.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-slate-500 font-mono tabular-nums">{i + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-200">
                    Evidence &amp; Verification Gates
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-400">
                    {selectedSkill.verificationGates.map((gate, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-mono">—</span>
                        <span>{gate}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Attach Action */}
              <div className="flex flex-wrap items-center gap-2.5 pt-3">
                <button
                  type="button"
                  id="attach-skill-pipeline-btn"
                  onClick={() => {
                    const isAlreadyActive = activeSkill?.id === selectedSkill.id;
                    onAttachSkill(isAlreadyActive ? null : selectedSkill);
                    onToast(
                      isAlreadyActive
                        ? `Removed "${selectedSkill.title}" from the 4-agent pipeline.`
                        : `Attached "${selectedSkill.title}" directive to all 4 pipeline agents.`
                    );
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {activeSkill?.id === selectedSkill.id
                      ? 'Detach from 4-Agent Pipeline'
                      : 'Attach Skill to 4-Agent Pipeline'}
                  </span>
                </button>

                <button
                  type="button"
                  id="generate-custom-skill-btn"
                  disabled={isGeneratingSkill}
                  onClick={handleGenerateCustomSkill}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 text-xs font-medium border border-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  {isGeneratingSkill ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Authoring SKILL.md...</span>
                    </>
                  ) : (
                    <span>Tailor SKILL.md to Current Task</span>
                  )}
                </button>
              </div>
            </div>

            {/* Cross-Agent Client Selector & Optional Notebook Grounding */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">
                    Target AI Client Adapter
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Install path:{' '}
                    <code className="font-mono text-indigo-300">
                      {(activeClientMeta?.configPath || '').replace('<skill>', selectedSkill.slug)}
                    </code>
                  </p>
                </div>

                {/* Notebook Grounding Select */}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="skill-notebook-grounding"
                    className="text-xs text-slate-400 whitespace-nowrap"
                  >
                    Bind Notebook:
                  </label>
                  <select
                    id="skill-notebook-grounding"
                    value={groundSkillWithNotebookId}
                    onChange={(e) => {
                      setGroundSkillWithNotebookId(e.target.value);
                      setGeneratedSkillMd(null);
                    }}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 max-w-[220px]"
                  >
                    <option value="">None (Standalone Skill)</option>
                    {NOTEBOOKLM_LIBRARY.map((nb) => (
                      <option key={nb.id} value={nb.id}>
                        {String(nb.rank).padStart(2, '0')}. {nb.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Client Target Segmented Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {RESEARCH_CLIENT_TARGETS.map((client) => (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => {
                      setClientTarget(client.id);
                      setGeneratedSkillMd(null);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                      clientTarget === client.id
                        ? 'bg-slate-800 text-white border-indigo-500/60'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {client.label}
                  </button>
                ))}
              </div>

              {skillError && (
                <div className="p-3.5 rounded-lg bg-rose-950/30 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{skillError}</span>
                </div>
              )}

              {/* Portable SKILL.md Code Viewer */}
              <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                    <span>{selectedSkill.slug}/SKILL.md</span>
                    {generatedSkillMd && (
                      <>
                        <span className="text-slate-600">·</span>
                        <span className="text-emerald-400">Tailored by Gemini</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {generatedSkillMd && (
                      <button
                        type="button"
                        onClick={() => setGeneratedSkillMd(null)}
                        className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        Reset Template
                      </button>
                    )}
                    <button
                      type="button"
                      id="copy-skill-md-btn"
                      onClick={() =>
                        handleCopyText(
                          displayedSkillMarkdown,
                          'skill-md',
                          `${selectedSkill.slug} SKILL.md`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                    >
                      {copiedId === 'skill-md' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === 'skill-md' ? 'Copied' : 'Copy SKILL.md'}</span>
                    </button>
                    <button
                      type="button"
                      id="download-skill-md-btn"
                      onClick={handleDownloadSkill}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                <pre className="p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto max-h-[460px] whitespace-pre-wrap">
                  {displayedSkillMarkdown}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
