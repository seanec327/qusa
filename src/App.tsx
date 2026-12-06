import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Header } from './components/Header';
import { AgentCardBar } from './components/AgentCardBar';
import { PipelineControl } from './components/PipelineControl';
import { ArchitectureView } from './components/ArchitectureView';
import { ImplementationView } from './components/ImplementationView';
import { ReviewView } from './components/ReviewView';
import { OptimizerView } from './components/OptimizerView';
import { InteractiveSandbox } from './components/InteractiveSandbox';
import { ResearchKnowledgeView } from './components/ResearchKnowledgeView';
import { AgentDialogueLog } from './components/AgentDialogueLog';
import { WorkspaceHubModal } from './components/WorkspaceHubModal';
import { DriveExportModal } from './components/DriveExportModal';
import { VoiceCommandHud } from './components/VoiceCommandControl';
import { PRESET_PROJECTS } from './data/presets';
import {
  AgentRole,
  AgentMode,
  AgentModesMap,
  CollaborationPipelineResult,
  NotebookLMNotebook,
  ResearchSkillModule,
} from './types';
import { Compass, Code2, ShieldCheck, Zap, Activity, Check, BookOpen } from 'lucide-react';
import { initAuth, getAccessToken, getCurrentUser } from './services/googleAuth';
import { useVoiceCommands, VoiceAction } from './hooks/useVoiceCommands';

type WorkspaceView = 'agents' | 'research' | 'sandbox';

export default function App() {
  const [activePreset, setActivePreset] = useState(PRESET_PROJECTS[0]);
  const [currentPrompt, setCurrentPrompt] = useState(PRESET_PROJECTS[0].prompt);
  const [pipelineData, setPipelineData] = useState<CollaborationPipelineResult>(
    PRESET_PROJECTS[0].data
  );
  const [activeRole, setActiveRole] = useState<AgentRole>('architect');
  const [activeView, setActiveView] = useState<WorkspaceView>('research');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingStep, setGeneratingStep] = useState<AgentRole | null>(null);
  const [completedRoles, setCompletedRoles] = useState<AgentRole[]>([
    'architect',
    'engineer',
    'reviewer',
    'optimizer',
  ]);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [agentModes, setAgentModes] = useState<AgentModesMap>({
    architect: 'strict',
    engineer: 'strict',
    reviewer: 'strict',
    optimizer: 'strict',
  });

  // Research & NotebookLM Grounding state
  const [activeResearchSkill, setActiveResearchSkill] = useState<ResearchSkillModule | null>(null);
  const [activeNotebook, setActiveNotebook] = useState<NotebookLMNotebook | null>(null);

  // Google Workspace auth & modals state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [hasGoogleToken, setHasGoogleToken] = useState(false);
  const [showWorkspaceHub, setShowWorkspaceHub] = useState(false);
  const [showSaveToDrive, setShowSaveToDrive] = useState(false);

  // Listen to Google Auth state and verify server health
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.aiConfigured) {
          setHasApiKey(true);
        }
      })
      .catch(() => {});

    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setHasGoogleToken(Boolean(token));
      },
      () => {
        setGoogleUser(null);
        setHasGoogleToken(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleAuthChange = async () => {
    const token = await getAccessToken();
    setGoogleUser(getCurrentUser());
    setHasGoogleToken(Boolean(token));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSelectPreset = (presetId: string) => {
    const found = PRESET_PROJECTS.find((p) => p.id === presetId);
    if (found) {
      setActivePreset(found);
      setCurrentPrompt(found.prompt);
      setPipelineData(found.data);
      setCompletedRoles(['architect', 'engineer', 'reviewer', 'optimizer']);
      setActiveView('agents');
      showToast(`Loaded "${found.title}"`);
    }
  };

  const handleLoadNotebookIntoPipeline = (
    notebook: NotebookLMNotebook,
    recommendedSkill: ResearchSkillModule | null
  ) => {
    setActiveNotebook(notebook);
    if (recommendedSkill) {
      setActiveResearchSkill(recommendedSkill);
    }
    setCurrentPrompt(notebook.pipelineChallenge);
    setActiveRole('architect');
    setActiveView('agents');
    showToast(`Loaded "${notebook.title}" challenge into the 4-agent pipeline.`);
  };

  const handleChangeAgentMode = (role: AgentRole, mode: AgentMode) => {
    setAgentModes((prev) => ({ ...prev, [role]: mode }));
  };

  // Run a single agent
  const handleRunSingleAgent = async (role: AgentRole) => {
    setIsGenerating(true);
    setGeneratingStep(role);
    setActiveView('agents');
    const selectedMode = agentModes[role];

    try {
      if (hasApiKey) {
        const response = await fetch('/api/collaborate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role,
            mode: selectedMode,
            prompt: currentPrompt,
            researchSkill: activeResearchSkill
              ? { title: activeResearchSkill.title, directive: activeResearchSkill.directive }
              : undefined,
            notebookContext: activeNotebook
              ? {
                  title: activeNotebook.title,
                  institution: activeNotebook.institution,
                  keyTakeaway: activeNotebook.keyTakeaway,
                  sourceSummary: activeNotebook.sourceSummary,
                }
              : undefined,
            context: {
              architectOutput: JSON.stringify(pipelineData.architecture),
              engineerOutput: JSON.stringify(pipelineData.implementation),
              reviewerOutput: JSON.stringify(pipelineData.review),
            },
          }),
        });

        const data = await response.json();
        if (response.ok) {
          setPipelineData((prev) => {
            const next = { ...prev };
            const snippet = data.content ? `${data.content.slice(0, 300)}...` : undefined;
            if (role === 'architect' && snippet) {
              next.architecture = { ...prev.architecture, summary: snippet, markdownContent: data.content };
            } else if (role === 'engineer' && snippet) {
              next.implementation = { ...prev.implementation, summary: snippet, markdownContent: data.content };
            } else if (role === 'reviewer' && snippet) {
              next.review = { ...prev.review, executiveFeedback: snippet, markdownContent: data.content };
            } else if (role === 'optimizer' && snippet) {
              next.optimizer = { ...prev.optimizer, summary: snippet, markdownContent: data.content };
            }
            return next;
          });
          showToast(`Gemini synthesized ${role} (${selectedMode} mode).`);
        } else {
          showToast(data.message || data.error || `Failed to synthesize ${role}.`);
          return;
        }
      } else {
        await new Promise((r) => setTimeout(r, 900));
        showToast(`Synthesized ${role} specifications (${selectedMode} mode).`);
      }

      if (!completedRoles.includes(role)) {
        setCompletedRoles((prev) => [...prev, role]);
      }
      setActiveRole(role);
    } catch {
      showToast(`Error contacting /api/collaborate for ${role}.`);
    } finally {
      setIsGenerating(false);
      setGeneratingStep(null);
    }
  };

  // Run the full 4-agent collaboration pipeline sequentially
  const handleRunFullPipeline = async () => {
    setIsGenerating(true);
    setActiveView('agents');
    setCompletedRoles([]);
    const roles: AgentRole[] = ['architect', 'engineer', 'reviewer', 'optimizer'];
    const newCompleted: AgentRole[] = [];
    let hadApiError = false;

    for (const role of roles) {
      setGeneratingStep(role);
      setActiveRole(role);

      if (hasApiKey) {
        try {
          const response = await fetch('/api/collaborate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              role,
              mode: agentModes[role],
              prompt: currentPrompt,
              researchSkill: activeResearchSkill
                ? { title: activeResearchSkill.title, directive: activeResearchSkill.directive }
                : undefined,
              notebookContext: activeNotebook
                ? {
                    title: activeNotebook.title,
                    institution: activeNotebook.institution,
                    keyTakeaway: activeNotebook.keyTakeaway,
                    sourceSummary: activeNotebook.sourceSummary,
                  }
                : undefined,
              context: {
                architectOutput: JSON.stringify(pipelineData.architecture),
                engineerOutput: JSON.stringify(pipelineData.implementation),
                reviewerOutput: JSON.stringify(pipelineData.review),
              },
            }),
          });
          if (response.ok) {
            const data = await response.json();
            const snippet = data.content ? `${data.content.slice(0, 300)}...` : undefined;
            if (snippet) {
              setPipelineData((prev) => {
                const next = { ...prev };
                if (role === 'architect') {
                  next.architecture = { ...prev.architecture, summary: snippet, markdownContent: data.content };
                } else if (role === 'engineer') {
                  next.implementation = { ...prev.implementation, summary: snippet, markdownContent: data.content };
                } else if (role === 'reviewer') {
                  next.review = { ...prev.review, executiveFeedback: snippet, markdownContent: data.content };
                } else if (role === 'optimizer') {
                  next.optimizer = { ...prev.optimizer, summary: snippet, markdownContent: data.content };
                }
                return next;
              });
            }
          } else {
            hadApiError = true;
          }
        } catch {
          hadApiError = true;
        }
      } else {
        await new Promise((r) => setTimeout(r, 700));
      }

      newCompleted.push(role);
      setCompletedRoles([...newCompleted]);
    }

    const groundingNote = [
      activeNotebook ? `Notebook: ${activeNotebook.title}` : null,
      activeResearchSkill ? `Skill: ${activeResearchSkill.title}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    setPipelineData((prev) => ({
      ...prev,
      taskPrompt: currentPrompt,
      agentDialogue: [
        {
          from: 'architect',
          to: 'engineer',
          timestamp: new Date().toLocaleTimeString(),
          message: `[${agentModes.architect.toUpperCase()} MODE] Deconstructed specifications for "${currentPrompt.slice(0, 45)}..."${groundingNote ? ` (${groundingNote})` : ''}. Interface boundaries and threat invariants established.`,
        },
        {
          from: 'engineer',
          to: 'reviewer',
          timestamp: new Date().toLocaleTimeString(),
          message: `[${agentModes.engineer.toUpperCase()} MODE] Engineered modular TypeScript codebase matching the architecture. Added defensive bounds and test coverage.`,
        },
        {
          from: 'reviewer',
          to: 'optimizer',
          timestamp: new Date().toLocaleTimeString(),
          message: `[${agentModes.reviewer.toUpperCase()} MODE] Quality audit complete. Identified hot-path allocation bottlenecks and bounded cache requirements.`,
        },
        {
          from: 'optimizer',
          to: 'architect',
          timestamp: new Date().toLocaleTimeString(),
          message: `[${agentModes.optimizer.toUpperCase()} MODE] Delivered final optimized build with zero-allocation mechanics. Certified for production readiness.`,
        },
      ],
    }));

    setIsGenerating(false);
    setGeneratingStep(null);
    showToast(
      hadApiError
        ? 'Pipeline finished with an API warning—check GEMINI_API_KEY in Settings > Secrets.'
        : '4-Agent Collaborative Pipeline execution completed.'
    );
  };

  // Export full markdown bundle
  const handleExportBundle = () => {
    const researchMeta = [
      activeNotebook ? `**NotebookLM Grounding:** ${activeNotebook.title} (${activeNotebook.notebookUrl})` : null,
      activeResearchSkill ? `**Active SKILL.md Workflow:** ${activeResearchSkill.title} (${activeResearchSkill.category})` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const md = `# QuadAgent Collaborative Engineering Report
**Project Goal:** ${pipelineData.taskPrompt}
**Generated:** ${pipelineData.createdAt}
${researchMeta ? `${researchMeta}\n` : ''}
---

## Phase 01: System Architecture (Architect: Aria Vance)
### ${pipelineData.architecture.title}
*Pattern:* ${pipelineData.architecture.pattern}

${pipelineData.architecture.markdownContent || pipelineData.architecture.summary}

### Subsystems & Boundaries:
${pipelineData.architecture.components.map((c) => `- **${c.name}** (${c.type}): ${c.description}`).join('\n')}

### Architectural Trade-offs:
${pipelineData.architecture.tradeoffs.map((t) => `- **${t.choice}**:\n  - Pro: ${t.pros}\n  - Con: ${t.cons}`).join('\n')}

---

## Phase 02: Implementation Codebase (Engineer: Kaelen Chen)
### Framework: ${pipelineData.implementation.framework}
${pipelineData.implementation.markdownContent || pipelineData.implementation.summary}

### Key Files:
${pipelineData.implementation.files.map((f) => `#### \`${f.filename}\` (${f.path})\n\`\`\`${f.language}\n${f.code}\n\`\`\``).join('\n\n')}

---

## Phase 03: Quality & Security Audit (Reviewer: Dr. Evelyn Ross)
**Quality Score:** ${pipelineData.review.overallScore}/100
**Verdict:** ${pipelineData.review.verdict}

### Executive Feedback:
${pipelineData.review.markdownContent || pipelineData.review.executiveFeedback}

### Audit Findings:
${pipelineData.review.findings.map((f) => `- [${f.severity.toUpperCase()}] **${f.title}** (${f.location})\n  - ${f.description}\n  - Recommendation: ${f.recommendation}`).join('\n')}

---

## Phase 04: Final Optimized Version (Optimizer: Marcus Thorne)
**Performance Score:** ${pipelineData.optimizer.performanceScore}/100

${pipelineData.optimizer.markdownContent || pipelineData.optimizer.summary}

### Benchmark Comparison:
| Metric | Baseline | Optimized | Delta |
|---|---|---|---|
${pipelineData.optimizer.benchmarks.map((b) => `| ${b.name} | ${b.baseline} | ${b.optimized} | ${b.improvement} |`).join('\n')}

### Hardened Production Code:
${pipelineData.optimizer.finalCodeFiles.map((f) => `#### \`${f.filename}\`\n\`\`\`${f.language}\n${f.code}\n\`\`\``).join('\n\n')}
`;

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quad-agent-deliverable-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported complete 4-agent deliverable markdown bundle.');
  };

  const handleImportPromptFromDrive = (content: string, filename: string) => {
    setCurrentPrompt(content);
    showToast(`Loaded "${filename}" from Google Drive as prompt.`);
  };

  const handleVoiceCommand = (action: VoiceAction, label: string) => {
    switch (action.type) {
      case 'run_pipeline':
        if (isGenerating) {
          showToast('Voice: Pipeline is already running.');
          return;
        }
        showToast(`Voice: ${label}`);
        void handleRunFullPipeline();
        break;
      case 'run_single_agent': {
        if (isGenerating) {
          showToast('Voice: An agent synthesis is already in progress.');
          return;
        }
        const targetRole = action.role ?? activeRole;
        setActiveView('agents');
        showToast(`Voice: ${label}`);
        void handleRunSingleAgent(targetRole);
        break;
      }
      case 'switch_role':
        setActiveRole(action.role);
        setActiveView('agents');
        showToast(`Voice: ${label}`);
        break;
      case 'toggle_sandbox':
        setActiveView(action.open ? 'sandbox' : 'agents');
        showToast(`Voice: ${label}`);
        break;
      case 'set_mode':
        if (action.target === 'all') {
          setAgentModes({
            architect: action.mode,
            engineer: action.mode,
            reviewer: action.mode,
            optimizer: action.mode,
          });
        } else {
          const targetRole = action.target === 'active' ? activeRole : action.target;
          handleChangeAgentMode(targetRole, action.mode);
        }
        showToast(`Voice: ${label}`);
        break;
      case 'export_bundle':
        handleExportBundle();
        break;
      case 'open_drive_export':
        setShowSaveToDrive(true);
        showToast(`Voice: ${label}`);
        break;
      case 'open_workspace_hub':
        setShowWorkspaceHub(true);
        showToast(`Voice: ${label}`);
        break;
      case 'stop_listening':
        showToast('Voice: Stopped listening.');
        break;
    }
  };

  const voice = useVoiceCommands(handleVoiceCommand);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      <Header
        onExport={handleExportBundle}
        activeRole={activeRole}
        isGenerating={isGenerating}
        hasApiKey={hasApiKey}
        user={googleUser}
        hasToken={hasGoogleToken}
        onAuthChange={handleAuthChange}
        onOpenWorkspaceHub={() => setShowWorkspaceHub(true)}
        onOpenSaveToDrive={() => setShowSaveToDrive(true)}
        voice={voice}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Pipeline Controls & Task Input */}
        <PipelineControl
          currentPrompt={currentPrompt}
          onPromptChange={setCurrentPrompt}
          onSelectPreset={handleSelectPreset}
          onRunFullPipeline={handleRunFullPipeline}
          onRunSingleAgent={handleRunSingleAgent}
          isGenerating={isGenerating}
          activeRole={activeRole}
          generatingStep={generatingStep}
          onOpenDriveImport={() => setShowWorkspaceHub(true)}
          activeResearchSkill={activeResearchSkill}
          activeNotebook={activeNotebook}
          onOpenResearchHub={() => setActiveView('research')}
          onClearResearchSkill={() => {
            setActiveResearchSkill(null);
            showToast('Detached Research Skill from pipeline.');
          }}
          onClearNotebook={() => {
            setActiveNotebook(null);
            showToast('Detached NotebookLM grounding from pipeline.');
          }}
        />

        {/* 4 Collaborating Agents Selector Bar */}
        <AgentCardBar
          activeRole={activeRole}
          onSelectRole={(role) => {
            setActiveRole(role);
            setActiveView('agents');
          }}
          completedRoles={completedRoles}
          agentModes={agentModes}
          onChangeAgentMode={handleChangeAgentMode}
        />

        {/* Navigation Tabs (Research Hub, Architecture, Implementation, Review, Optimized, Sandbox) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 overflow-x-auto py-1">
            <button
              type="button"
              onClick={() => setActiveView('research')}
              id="tab-research-knowledge-hub"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                activeView === 'research'
                  ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/35 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Research &amp; NotebookLM</span>
            </button>

            {(
              [
                {
                  role: 'architect' as AgentRole,
                  id: 'tab-result-architecture',
                  label: '1. Architecture',
                  icon: <Compass className="w-4 h-4 text-blue-400" />,
                  activeClass: 'bg-blue-500/15 text-blue-300 border border-blue-500/30 shadow-sm',
                },
                {
                  role: 'engineer' as AgentRole,
                  id: 'tab-result-implementation',
                  label: '2. Implementation',
                  icon: <Code2 className="w-4 h-4 text-emerald-400" />,
                  activeClass: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm',
                },
                {
                  role: 'reviewer' as AgentRole,
                  id: 'tab-result-review',
                  label: '3. Review Feedback',
                  icon: <ShieldCheck className="w-4 h-4 text-amber-400" />,
                  activeClass: 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm',
                },
                {
                  role: 'optimizer' as AgentRole,
                  id: 'tab-result-optimizer',
                  label: '4. Final Optimized Version',
                  icon: <Zap className="w-4 h-4 text-violet-400" />,
                  activeClass: 'bg-violet-500/15 text-violet-300 border border-violet-500/30 shadow-sm',
                },
              ] as const
            ).map((tab) => {
              const isStepRunning = generatingStep === tab.role;
              const isStepCompleted = !isStepRunning && completedRoles.includes(tab.role);
              const statusLabel = isStepRunning
                ? 'Active'
                : isStepCompleted
                ? 'Completed'
                : 'Pending';

              return (
                <button
                  key={tab.role}
                  type="button"
                  onClick={() => {
                    setActiveRole(tab.role);
                    setActiveView('agents');
                  }}
                  id={tab.id}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    activeView === 'agents' && activeRole === tab.role
                      ? tab.activeClass
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    className="relative flex items-center justify-center w-2 h-2 ml-0.5"
                    title={`Phase status: ${statusLabel}`}
                    aria-label={`Phase status: ${statusLabel}`}
                  >
                    {isStepRunning ? (
                      <>
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500 animate-pulse" />
                      </>
                    ) : isStepCompleted ? (
                      <span className="inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                    ) : (
                      <span className="inline-flex rounded-full h-2 w-2 bg-slate-600" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sandbox Toggle */}
          <button
            type="button"
            onClick={() => setActiveView(activeView === 'sandbox' ? 'agents' : 'sandbox')}
            id="tab-interactive-sandbox"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeView === 'sandbox'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Interactive Sandbox</span>
          </button>
        </div>

        {/* Deliverable Views Switcher */}
        {activeView === 'research' ? (
          <ResearchKnowledgeView
            activeSkill={activeResearchSkill}
            activeNotebook={activeNotebook}
            currentPipelinePrompt={currentPrompt}
            hasApiKey={hasApiKey}
            onAttachSkill={setActiveResearchSkill}
            onAttachNotebook={setActiveNotebook}
            onLoadNotebookIntoPipeline={handleLoadNotebookIntoPipeline}
            onToast={showToast}
          />
        ) : activeView === 'sandbox' ? (
          <InteractiveSandbox />
        ) : activeRole === 'architect' ? (
          <ArchitectureView architecture={pipelineData.architecture} />
        ) : activeRole === 'engineer' ? (
          <ImplementationView implementation={pipelineData.implementation} />
        ) : activeRole === 'reviewer' ? (
          <ReviewView review={pipelineData.review} />
        ) : (
          <OptimizerView optimizer={pipelineData.optimizer} />
        )}

        {/* Inter-Agent Coordination & Handoff Communication Log */}
        <AgentDialogueLog dialogue={pipelineData.agentDialogue} />
      </main>

      {/* Google Workspace Hub Modal (Drive & Keep) */}
      <WorkspaceHubModal
        isOpen={showWorkspaceHub}
        onClose={() => setShowWorkspaceHub(false)}
        hasToken={hasGoogleToken}
        onAuthChange={handleAuthChange}
        pipelineData={pipelineData}
        activeRole={activeRole}
        onImportPromptFromDrive={handleImportPromptFromDrive}
        onOpenSaveToDrive={() => {
          setShowWorkspaceHub(false);
          setShowSaveToDrive(true);
        }}
        onToast={showToast}
      />

      {/* Google Drive Direct Export Modal */}
      <DriveExportModal
        isOpen={showSaveToDrive}
        onClose={() => setShowSaveToDrive(false)}
        hasToken={hasGoogleToken}
        onAuthChange={handleAuthChange}
        pipelineData={pipelineData}
        onToast={showToast}
      />

      {/* Live Voice Recognition HUD */}
      <VoiceCommandHud voice={voice} />

      {/* Floating Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-indigo-500/40 text-slate-200 text-xs font-medium px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

