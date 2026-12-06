export type AgentRole = 'architect' | 'engineer' | 'reviewer' | 'optimizer';
export type AgentMode = 'strict' | 'creative';
export type AgentModesMap = Record<AgentRole, AgentMode>;

export interface AgentInfo {
  role: AgentRole;
  name: string;
  title: string;
  tagline: string;
  badge: string;
  color: {
    primary: string;
    bg: string;
    border: string;
    text: string;
    glow: string;
    ring: string;
  };
  deliverableName: string;
  focusAreas: string[];
}

export interface ArchitectureArtifact {
  title: string;
  summary: string;
  pattern: string;
  components: {
    id: string;
    name: string;
    type: 'gateway' | 'service' | 'cache' | 'storage' | 'worker' | 'client';
    description: string;
    responsibilities: string[];
  }[];
  dataFlowSteps: {
    step: number;
    title: string;
    source: string;
    target: string;
    protocol: string;
    description: string;
  }[];
  apiContracts: {
    name: string;
    method: string;
    endpoint: string;
    payloadType: string;
    responseType: string;
    description: string;
  }[];
  securityAndConstraints: string[];
  tradeoffs: {
    choice: string;
    pros: string;
    cons: string;
  }[];
  markdownContent?: string;
}

export interface CodeFile {
  filename: string;
  path: string;
  language: string;
  code: string;
  description: string;
}

export interface ImplementationArtifact {
  summary: string;
  framework: string;
  files: CodeFile[];
  decisions: string[];
  testPlan: string[];
  markdownContent?: string;
}

export interface ReviewFinding {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category: 'Security' | 'Concurrency' | 'Performance' | 'Typing' | 'Architecture';
  title: string;
  location: string;
  description: string;
  recommendation: string;
}

export interface ReviewArtifact {
  overallScore: number;
  verdict: 'Approved' | 'Requires Optimization' | 'Strongly Approved';
  rubricScores: {
    architecture: number;
    correctness: number;
    security: number;
    maintainability: number;
  };
  executiveFeedback: string;
  findings: ReviewFinding[];
  checklist: {
    item: string;
    passed: boolean;
  }[];
  markdownContent?: string;
}

export interface BenchmarkMetric {
  name: string;
  baseline: string;
  optimized: string;
  improvement: string;
  unit: string;
}

export interface OptimizerArtifact {
  summary: string;
  performanceScore: number;
  benchmarks: BenchmarkMetric[];
  techniques: {
    name: string;
    impact: string;
    description: string;
  }[];
  diffs: {
    file: string;
    originalSnippet: string;
    optimizedSnippet: string;
    explanation: string;
  }[];
  finalCodeFiles: CodeFile[];
  markdownContent?: string;
}

export interface CollaborationPipelineResult {
  id: string;
  taskTitle: string;
  taskPrompt: string;
  createdAt: string;
  architecture: ArchitectureArtifact;
  implementation: ImplementationArtifact;
  review: ReviewArtifact;
  optimizer: OptimizerArtifact;
  agentDialogue: {
    from: AgentRole;
    to: AgentRole;
    timestamp: string;
    message: string;
  }[];
}

export interface PresetProject {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  prompt: string;
  data: CollaborationPipelineResult;
}

export type NotebookCategory =
  | 'AI & Agents'
  | 'Finance & Markets'
  | 'MIT CS & Math'
  | 'Communication & Mind';

export interface NotebookLMNotebook {
  id: string;
  rank: number;
  title: string;
  teacher: string;
  institution: string;
  category: NotebookCategory;
  sourceCount: number;
  durationOrVolume: string;
  sourceSummary: string;
  notebookUrl: string;
  description: string;
  testedPrompt: string;
  keyTakeaway: string;
  pipelineChallenge: string;
  recommendedSkillId: string;
}

export type ResearchWorkflowCategory =
  | 'Literature Review'
  | 'Research Design'
  | 'Project Memory'
  | 'Manuscript Writing'
  | 'Cross-Agent Delegation';

export type ResearchClientTarget =
  | 'Gemini'
  | 'Claude Code'
  | 'Codex'
  | 'Cursor'
  | 'OpenClaw'
  | 'Generic';

export interface ResearchSkillModule {
  id: string;
  slug: string;
  title: string;
  category: ResearchWorkflowCategory;
  summary: string;
  directive: string;
  deliverables: string[];
  verificationGates: string[];
  compatibleClients: ResearchClientTarget[];
  skillMarkdownTemplate: string;
}

