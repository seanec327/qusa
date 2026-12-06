import {
  NotebookLMNotebook,
  ResearchSkillModule,
  ResearchClientTarget,
} from '../types';

export const RESEARCH_SKILLS_REPO_URL = 'https://github.com/WenyuChiou/ai-research-skills';
export const ALL_SOURCES_DRIVE_URL =
  'https://drive.google.com/file/d/1L4RmpVDJdfqFE1PAEV87p9JFsB5vUoFq/view?usp=sharing';

export const BUILD_YOUR_OWN_NOTEBOOK_STEPS = [
  {
    step: 1,
    title: 'Create an empty NotebookLM workspace',
    detail: 'Open NotebookLM and click New notebook to initialize a clean, private copy.',
  },
  {
    step: 2,
    title: 'Import official source links in batch',
    detail:
      'Click Add sources, select Websites, paste the lecture or interview URLs from the 154-link master pack, and click Insert.',
  },
  {
    step: 3,
    title: 'Wait for indexing & source grounding',
    detail:
      'Allow NotebookLM to transcribe and index every lecture from the official channels (e.g., all 8 MIT OpenCourseWare Poker lectures).',
  },
  {
    step: 4,
    title: 'Run structured prompts or delegate via SKILL.md',
    detail:
      'Query the notebook directly with numbered constraints or attach it to a multi-agent workflow to verify code, rules, and research claims.',
  },
];

export const NOTEBOOKLM_LIBRARY: NotebookLMNotebook[] = [
  {
    id: 'mit-how-to-speak',
    rank: 1,
    title: 'The 23-Million-View Lecture',
    teacher: 'Patrick Winston',
    institution: 'MIT OpenCourseWare',
    category: 'Communication & Mind',
    sourceCount: 4,
    durationOrVolume: '4 MIT talks',
    sourceSummary: 'How to Speak plus three MIT talks on presentations and technical communication.',
    notebookUrl: 'https://notebook.google.com/notebook/476f61f3-061f-4fec-af0c-7b6c221b6145',
    description:
      'Patrick Winston delivered How to Speak at MIT for over 40 years (23M+ views on YouTube). Paired with three companion MIT talks on presenting complex technical work clearly.',
    testedPrompt:
      "I record technical videos about AI engineering and my first 30 seconds are weak. Using Patrick Winston's rules from How to Speak, how should I open my next presentation? Answer as a numbered list 1 to 5, one line each.",
    keyTakeaway:
      'Do not open with a joke—start with an empowerment promise, build a clear fence around your idea, cycle key concepts, and finish with a salute.',
    pipelineChallenge:
      'Design and implement a Technical Presentation & Manuscript Opening Evaluator that scores the first 60 seconds of a technical talk against Patrick Winston’s heuristics (empowerment promise, framing fence, cycling cadence, and verbal punctuation).',
    recommendedSkillId: 'manuscript-writing',
  },
  {
    id: 'karpathy-8-hour-brain',
    rank: 2,
    title: 'The 8-Hour Karpathy Brain',
    teacher: 'Andrej Karpathy',
    institution: 'Lex Fridman, Dwarkesh, No Priors & Sequoia',
    category: 'AI & Agents',
    sourceCount: 5,
    durationOrVolume: '8h 24m interviews',
    sourceSummary:
      'Five long-form interviews covering agent loops, LLM software 3.0, verification, and learning roadmaps.',
    notebookUrl: 'https://notebook.google.com/notebook/230d1c1b-bf49-459f-aad6-0f77ff04de5c',
    description:
      'Lectures show what an expert knows; long-form interviews reveal how they think. Five deep interviews totaling 8 hours and 24 minutes of Karpathy’s mental models on modern AI engineering.',
    testedPrompt:
      'I build with AI coding agents every day but I am not a machine learning engineer. Based on what Karpathy says in these interviews, what should I learn in the next 12 months? Answer as a numbered list 1 to 5, one line each.',
    keyTakeaway:
      'Run agents in parallel, write documentation and codebases legible for agents, build fast deterministic verification loops, and keep tight human-in-the-loop review.',
    pipelineChallenge:
      'Design and implement a Parallel Multi-Agent Verification Loop Orchestrator inspired by Andrej Karpathy’s Software 3.0 workflow: dispatches parallel agent branches, runs deterministic verification gates, and merges only verified patches.',
    recommendedSkillId: 'cross-agent-delegation',
  },
  {
    id: 'buffett-classroom',
    rank: 3,
    title: "The Billionaire's Classroom",
    teacher: 'Warren Buffett',
    institution: 'Georgia, Georgetown, Columbia & Nebraska',
    category: 'Finance & Markets',
    sourceCount: 5,
    durationOrVolume: '5 university talks',
    sourceSummary:
      'Official university Q&A sessions Buffett gave directly to students on business fundamentals and discipline.',
    notebookUrl: 'https://notebook.google.com/notebook/b7d18f3c-69f7-4a9f-82b8-7a1a578e9b1c',
    description:
      'Focused exclusively on Buffett’s student talks published by the universities themselves—practical first-principles guidance for builders starting out rather than corporate shareholder commentary.',
    testedPrompt:
      'I run an independent technical business and I am not a finance specialist. What does Buffett tell students to do first, before they allocate capital or buy a single stock? Answer as a numbered list 1 to 5, one line each, in his own words where possible.',
    keyTakeaway:
      'Master accounting ("the language of business"), define your circle of competence, treat capital allocation like a 20-slot punch card, and insist on a margin of safety.',
    pipelineChallenge:
      'Design and implement a Circle-of-Competence & Capital Allocation Decision Journal that models a 20-slot punch card constraint, accounting statement ratios, and margin-of-safety thesis tracking.',
    recommendedSkillId: 'project-memory',
  },
  {
    id: 'mit-wall-street-math',
    rank: 4,
    title: 'The Wall Street Math Degree',
    teacher: 'MIT Faculty & Morgan Stanley Practitioners',
    institution: 'MIT OpenCourseWare',
    category: 'Finance & Markets',
    sourceCount: 24,
    durationOrVolume: '32 hrs · 24 lectures',
    sourceSummary:
      'MIT 18.S096 Topics in Mathematics with Applications in Finance, co-taught with Morgan Stanley quants.',
    notebookUrl: 'https://notebook.google.com/notebook/fe3fdabb-dad8-4047-a09b-c2c722a5085c',
    description:
      'The most mathematically rigorous notebook in the collection (8M+ views on lecture one). Combines MIT mathematical theory with real quantitative risk models taught by Morgan Stanley practitioners.',
    testedPrompt:
      'I built an automated trading strategy with AI agents but I never formally studied quantitative finance. Which 5 lectures should I study first to understand risk, and why? Answer as a numbered list 1 to 5, one line each.',
    keyTakeaway:
      'Pinpoint the 5 highest-leverage lectures on volatility modeling, portfolio theory, stochastic processes, and tail-risk management—saving 25+ hours of unfocused viewing.',
    pipelineChallenge:
      'Design and implement a Quantitative Portfolio Risk & Tail-Drawdown Engine computing rolling covariance, Value-at-Risk (VaR), Conditional VaR, and regime-aware position caps in TypeScript.',
    recommendedSkillId: 'research-design',
  },
  {
    id: 'mit-blockchain-money',
    rank: 5,
    title: 'The Blockchain Money Class',
    teacher: 'Gary Gensler',
    institution: 'MIT Sloan OpenCourseWare',
    category: 'Finance & Markets',
    sourceCount: 23,
    durationOrVolume: '23 full lectures',
    sourceSummary:
      'MIT 15.S12 Blockchain and Money covering cryptographic ledgers, consensus, double-spend prevention, and financial rails.',
    notebookUrl: 'https://notebook.google.com/notebook/8e4cef15-0dcb-4811-9357-246285073d91',
    description:
      'Gary Gensler’s complete 23-lecture MIT Sloan course (7.1M+ views on the opener) dissecting how distributed ledgers, cryptographic hashing, consensus, and settlement rails work from first principles.',
    testedPrompt:
      'My software interacts with crypto wallets but I want a first-principles grasp of the monetary mechanics underneath. In a numbered list 1 to 5, one line each: what problem did Bitcoin actually solve, the way this course teaches it?',
    keyTakeaway:
      'Solved the digital double-spending problem without a trusted central intermediary by combining append-only hash chains, public-key signatures, and incentive-aligned proof-of-work consensus.',
    pipelineChallenge:
      'Design and implement a Deterministic Ledger & Double-Spend Verification Simulator with Merkle transaction inclusion proofs, UTXO state validation, and fork-resolution invariants.',
    recommendedSkillId: 'literature-review',
  },
  {
    id: 'mit-human-brain',
    rank: 6,
    title: 'The Human Brain Manual',
    teacher: 'Nancy Kanwisher',
    institution: 'MIT OpenCourseWare',
    category: 'Communication & Mind',
    sourceCount: 17,
    durationOrVolume: '20 hrs · 17 lectures',
    sourceSummary:
      'MIT 9.13 The Human Brain exploring functional specialization, attention systems, memory consolidation, and cognition.',
    notebookUrl: 'https://notebook.google.com/notebook/5f2d8db2-a7d5-42fc-bdc0-7ae8d142f609',
    description:
      'The second most-watched course on MIT’s channel (13M+ views). Professor Nancy Kanwisher explains functional brain architecture, attention limits, visual perception, and cognitive load.',
    testedPrompt:
      'I work at a laptop 10 hours a day and my focus drops sharply after lunch. What does this neuroscience course say about attention and fatigue, and how should I structure my deep work day? Answer as a numbered list 1 to 5, one line each.',
    keyTakeaway:
      'Front-load cognitively demanding synthesis in the morning peak window, protect undivided selective attention, and take true screen-free recovery breaks after midday.',
    pipelineChallenge:
      'Design and implement a Cognitive Attention & Deep-Work Session Scheduler modeled on selective attention constraints, context-switch penalties, and screen-free consolidation intervals.',
    recommendedSkillId: 'research-design',
  },
  {
    id: 'mit-original-ai',
    rank: 7,
    title: 'The Original MIT AI Course',
    teacher: 'Patrick Winston',
    institution: 'MIT OpenCourseWare',
    category: 'AI & Agents',
    sourceCount: 27,
    durationOrVolume: '20 lectures + 7 recitations',
    sourceSummary:
      'MIT 6.034 Artificial Intelligence covering heuristic search, constraint propagation, rule systems, SVMs, and neural nets.',
    notebookUrl: 'https://notebook.google.com/notebook/51ff9ece-8684-4ff5-8792-ef443fed9561',
    description:
      'The foundational AI curriculum taught by Patrick Winston—27 full sources spanning symbolic reasoning, adversarial search, learning theory, and neural networks that underpin modern agent systems.',
    testedPrompt:
      'I use modern AI models daily but want to understand the core algorithmic foundations. Give me a 5-step roadmap through these 27 lectures from rules to neural nets. Answer as a numbered list 1 to 5, one line each, with the lecture name.',
    keyTakeaway:
      'Distill 27 lectures into a crisp 5-lecture progression: representation & goal trees, heuristic search, constraint propagation, support vector machines, and neural net backpropagation.',
    pipelineChallenge:
      'Design and implement a Hybrid Symbolic-Neural Constraint Solver combining A* heuristic search, backtracking constraint propagation, and LLM-guided heuristic scoring with deterministic verification.',
    recommendedSkillId: 'literature-review',
  },
  {
    id: 'mit-python-coding',
    rank: 8,
    title: 'The Free MIT Coding Degree',
    teacher: 'Ana Bell',
    institution: 'MIT OpenCourseWare',
    category: 'MIT CS & Math',
    sourceCount: 25,
    durationOrVolume: '25 full lectures',
    sourceSummary:
      'MIT 6.0001 Introduction to Computer Science and Programming in Python: abstractions, testing, exceptions, OOP, and complexity.',
    notebookUrl: 'https://notebook.google.com/notebook/5b4da30e-5d22-4d9f-9daf-79c1ada48f4b',
    description:
      'Essential literacy for anyone building with AI coding agents—Ana Bell’s 25-lecture MIT Python foundation teaches how to read, audit, debug, and verify generated code with confidence.',
    testedPrompt:
      'I build applications with AI coding agents and want to rigorously review the code they generate. Which 5 lectures teach me enough core programming concepts to audit generated code? Answer as a numbered list 1 to 5, one line each.',
    keyTakeaway:
      'Master five foundational pillars to audit AI-written code: functions & scoping, lists & mutability, exception handling & assertions, dictionaries, and object-oriented classes.',
    pipelineChallenge:
      'Design and implement an Automated Code Review Literacy & Invariant Checker that flags mutability hazards, missing boundary assertions, silent exception swallowing, and O(N²) loops in agent-generated modules.',
    recommendedSkillId: 'project-memory',
  },
  {
    id: 'anthropic-ai-fluency',
    rank: 9,
    title: "Anthropic's Free AI Course",
    teacher: 'Anthropic Education Team',
    institution: 'Anthropic AI Fluency',
    category: 'AI & Agents',
    sourceCount: 16,
    durationOrVolume: '16 lessons & talks',
    sourceSummary:
      'Anthropic AI Fluency curriculum plus official prompting workshops structured around the 4D Framework.',
    notebookUrl: 'https://notebook.google.com/notebook/f8201a2b-1781-4755-b7c1-8de233bc2d38',
    description:
      'Anthropic’s official AI Fluency lessons (1M+ views on lesson one) combined with their engineering talks on structured prompting, verification, and responsible delegation.',
    testedPrompt:
      'What is the 4D framework taught in this course, and how should I apply each step on my next multi-agent engineering task? Answer as a numbered list 1 to 4, one line each.',
    keyTakeaway:
      'The 4D Framework for effective human-AI collaboration: Delegation (what to hand off), Description (clear specification), Discernment (critical evaluation), and Diligence (accountable verification).',
    pipelineChallenge:
      'Design and implement a 4D AI Fluency Governance Middleware (Delegation, Description, Discernment, Diligence) that validates agent task specs before execution and enforces human discernment gates before merge.',
    recommendedSkillId: 'cross-agent-delegation',
  },
  {
    id: 'mit-poker-brain',
    rank: 10,
    title: 'The MIT Poker Brain',
    teacher: 'Kevin Desmond & MIT Sloan',
    institution: 'MIT OpenCourseWare',
    category: 'MIT CS & Math',
    sourceCount: 8,
    durationOrVolume: '8 full lectures',
    sourceSummary:
      'MIT 15.S50 Poker Theory and Analytics: expected value, pot odds, Kelly Criterion, and decision-making under uncertainty.',
    notebookUrl: 'https://notebook.google.com/notebook/99357d3e-9de8-49d1-8449-683e6f12c12b',
    description:
      'MIT’s quantitative decision-theory course using poker as a laboratory for allocating capital under incomplete information, noisy probabilities, and adversarial counterparties.',
    testedPrompt:
      'I run a prediction-market forecasting bot that places small positions. What does this course teach about expected value, pot odds, and bet sizing that I can apply directly to its rules? Answer as a numbered list 1 to 5, one line each.',
    keyTakeaway:
      'Only enter positions with strictly positive expected value (+EV), size capital via fractional Kelly Criterion proportional to verified edge, and separate decision quality from short-term outcome variance.',
    pipelineChallenge:
      'Design and implement a Fractional Kelly Criterion & Expected-Value Position Sizing Engine for prediction markets with Bayesian probability calibration, bankroll drawdown circuit breakers, and Monte Carlo variance testing.',
    recommendedSkillId: 'research-design',
  },
];

export const TOTAL_NOTEBOOK_SOURCES = NOTEBOOKLM_LIBRARY.reduce(
  (sum, item) => sum + item.sourceCount,
  0
);

export const RESEARCH_CLIENT_TARGETS: {
  id: ResearchClientTarget;
  label: string;
  configPath: string;
  handoffStyle: string;
}[] = [
  {
    id: 'Gemini',
    label: 'Gemini',
    configPath: '.gemini/skills/<skill>/SKILL.md',
    handoffStyle: 'System instruction blocks & server-side structured handoff JSON',
  },
  {
    id: 'Claude Code',
    label: 'Claude Code',
    configPath: '.claude/skills/<skill>/SKILL.md',
    handoffStyle: 'Slash-command invocation with sub-agent verification checklists',
  },
  {
    id: 'Codex',
    label: 'Codex',
    configPath: '.codex/skills/<skill>/SKILL.md',
    handoffStyle: 'Sandboxed task packets with deterministic test assertions',
  },
  {
    id: 'Cursor',
    label: 'Cursor',
    configPath: '.cursor/rules/<skill>.mdc',
    handoffStyle: 'Workspace-scoped rules with glob-matched file context',
  },
  {
    id: 'OpenClaw',
    label: 'OpenClaw',
    configPath: 'skills/<skill>/SKILL.md',
    handoffStyle: 'Autonomous multi-step loop hooks with state checkpoint files',
  },
  {
    id: 'Generic',
    label: 'Generic AI',
    configPath: 'docs/skills/<skill>/SKILL.md',
    handoffStyle: 'Portable Markdown contract compatible with any LLM client',
  },
];

export const RESEARCH_SKILLS_CATALOG: ResearchSkillModule[] = [
  {
    id: 'literature-review',
    slug: 'literature-review',
    title: 'Systematic Literature Review',
    category: 'Literature Review',
    summary:
      'Synthesizes multi-source corpora (NotebookLM notebooks, papers, lecture transcripts) into claim-to-evidence matrices with explicit contradiction tracking and research gap identification.',
    directive:
      'Follow Systematic Literature Review rigor: separate primary empirical evidence from commentary, cite exact source indices, surface methodological contradictions, and conclude with falsifiable open questions.',
    deliverables: [
      'Inclusion/exclusion criteria table & source coverage ledger',
      'Claim-to-evidence synthesis matrix with source attribution',
      'Contradiction & limitation log (never hide conflicting findings)',
      'Prioritized research gap list with testable next questions',
    ],
    verificationGates: [
      'Every factual claim maps to a named primary source or lecture index',
      'Counter-evidence and scope boundaries are explicitly documented',
      'Zero fabricated citations, DOIs, or unverified page numbers',
    ],
    compatibleClients: ['Gemini', 'Claude Code', 'Codex', 'Cursor', 'OpenClaw', 'Generic'],
    skillMarkdownTemplate: `---
name: "systematic-literature-review"
description: "Synthesize multi-source research corpora into structured claim-to-evidence matrices, contradiction logs, and testable research gaps."
workflow: "literature-review"
catalog: "WenyuChiou/ai-research-skills"
---

# Systematic Literature Review Skill

## 1. Objective & Scope
Transform raw lecture notes, papers, or NotebookLM source sets into a reproducible evidence synthesis without hallucinated citations.

## 2. Step-by-Step Protocol
1. **Define Scope & Inclusion Criteria**: Record target domain, time window, and source quality bar before summarizing.
2. **Extract Atomic Claims**: Break each source into verifiable claims, assumptions, and boundary conditions.
3. **Cross-Source Triangulation**: Group overlapping findings into consensus themes and isolate contradictions.
4. **Gap Mapping**: Identify unanswered empirical or engineering questions that warrant new investigation.

## 3. Evidence & Verification Gates
- Every synthesized bullet MUST cite its source identifier (e.g., \`[Source 04]\` or lecture title).
- Flag any claim supported by only a single source as \`Single-Source Evidence\`.
- Never invent DOIs, author quotes, or benchmark figures absent from context.

## 4. Deliverable Schema
- \`evidence_matrix.md\` — Structured table of Claim | Evidence | Source | Confidence
- \`gaps_and_hypotheses.md\` — Ranked open problems for Research Design handoff`,
  },
  {
    id: 'research-design',
    slug: 'research-design',
    title: 'Experimental Research Design',
    category: 'Research Design',
    summary:
      'Converts open research questions into falsifiable hypotheses, controlled evaluation protocols, baseline comparisons, and statistical stopping rules before writing production code.',
    directive:
      'Follow Experimental Research Design rigor: state null and alternative hypotheses, define baselines and ablations, specify measurable metrics with explicit units, and surface confounding variables.',
    deliverables: [
      'Falsifiable hypothesis ledger (H0 vs. H1) with success thresholds',
      'Baseline, control, and ablation matrix',
      'Quantitative evaluation rubric with units and sample-size rationale',
      'Threats-to-validity audit (internal, external, construct)',
    ],
    verificationGates: [
      'Success criteria are pre-registered before running experiments',
      'Every proposed intervention is compared against a non-trivial baseline',
      'Metric units, confidence intervals, and failure modes are explicit',
    ],
    compatibleClients: ['Gemini', 'Claude Code', 'Codex', 'Cursor', 'OpenClaw', 'Generic'],
    skillMarkdownTemplate: `---
name: "experimental-research-design"
description: "Convert open questions into falsifiable hypotheses, baseline ablations, and pre-registered evaluation rubrics."
workflow: "research-design"
catalog: "WenyuChiou/ai-research-skills"
---

# Experimental Research Design Skill

## 1. Objective & Scope
Ensure every technical study, trading model, or software architecture benchmark tests a clear hypothesis against rigorous controls.

## 2. Step-by-Step Protocol
1. **Formulate Hypotheses**: Write explicit H0 (null) and H1 (directional) statements with falsification criteria.
2. **Specify Variables & Controls**: List independent interventions, dependent metrics (with units), and held-constant confounders.
3. **Design Ablations**: Isolate each mechanism so performance gains are attributable rather than anecdotal.
4. **Pre-Register Evaluation**: Lock dataset splits, stress scenarios, and stopping rules prior to execution.

## 3. Evidence & Verification Gates
- No vanity metrics without baseline comparisons and explicit units.
- Document variance/drawdown bounds alongside average outcomes.
- Audit data leakage, survivorship bias, and overfitting risks.

## 4. Deliverable Schema
- \`protocol.md\` — Hypotheses, baselines, metrics, and threat-to-validity checklist`,
  },
  {
    id: 'project-memory',
    slug: 'project-memory',
    title: 'Persistent Project Memory',
    category: 'Project Memory',
    summary:
      'Maintains structured Architecture Decision Records (ADRs), living invariant logs, and compact session handoff snapshots so multi-agent pipelines never lose context across turns or tools.',
    directive:
      'Follow Persistent Project Memory discipline: preserve verified invariants, record every non-obvious architectural decision with rejected alternatives, and emit a compact state handoff block for downstream agents.',
    deliverables: [
      'Chronological Architecture Decision Record (ADR) log',
      'Verified Invariants & Constraints ledger',
      'Open Blockers & Assumptions tracker',
      'Compact Context Handoff Packet (< 500 tokens)',
    ],
    verificationGates: [
      'Rejected alternatives and rationale are captured alongside chosen designs',
      'Superseded decisions are marked explicitly rather than silently overwritten',
      'Handoff snapshot lists exact file paths, contracts, and pending verifications',
    ],
    compatibleClients: ['Gemini', 'Claude Code', 'Codex', 'Cursor', 'OpenClaw', 'Generic'],
    skillMarkdownTemplate: `---
name: "persistent-project-memory"
description: "Maintain structured ADRs, verified invariants, and compact handoff packets across multi-session and multi-agent workflows."
workflow: "project-memory"
catalog: "WenyuChiou/ai-research-skills"
---

# Persistent Project Memory Skill

## 1. Objective & Scope
Eliminate context drift across long-horizon research and engineering sessions by externalizing decisions, invariants, and verification state into canonical memory files.

## 2. Step-by-Step Protocol
1. **Snapshot Current State**: Summarize active goal, verified artifacts, and failing checks.
2. **Record Decisions (ADR)**: Log Context, Decision, Alternatives Considered, and Consequences.
3. **Track Invariants**: List hard technical, mathematical, or domain constraints that downstream edits must not violate.
4. **Compact Handoff**: Produce a concise handoff note enabling a fresh agent session to resume in < 30 seconds.

## 3. Evidence & Verification Gates
- Distinguish \`Verified\` facts (tested/observed) from \`Assumed\` hypotheses.
- Never silently drop prior constraints when refactoring.

## 4. Deliverable Schema
- \`PROJECT_MEMORY.md\` — Active state, ADR table, invariants, and next verified action`,
  },
  {
    id: 'manuscript-writing',
    slug: 'manuscript-writing',
    title: 'Manuscript & Technical Writing',
    category: 'Manuscript Writing',
    summary:
      'Structures research papers, RFCs, and technical briefs with claim-to-proof adjacency, clear empowerment openings (Patrick Winston rules), and zero filler prose.',
    directive:
      'Follow Manuscript Writing discipline: open with a concrete empowerment promise, place quantitative evidence adjacent to every claim, eliminate vague buzzwords, and structure prose for rapid expert scannability.',
    deliverables: [
      'Structured outline (Abstract / Problem / Method / Results / Limitations)',
      'Claim-to-proof alignment table',
      'Tightened technical prose with explicit scope qualifiers',
      'Reviewer rebuttal & limitation disclosure section',
    ],
    verificationGates: [
      'Every major claim is substantiated within the same or adjacent section',
      'Abstract states problem, method, quantitative result, and main limitation',
      'Zero ungrounded superlatives or ambiguous causal leaps',
    ],
    compatibleClients: ['Gemini', 'Claude Code', 'Codex', 'Cursor', 'OpenClaw', 'Generic'],
    skillMarkdownTemplate: `---
name: "manuscript-technical-writing"
description: "Draft and refine research manuscripts, RFCs, and technical briefs with claim-to-proof alignment and zero filler."
workflow: "manuscript-writing"
catalog: "WenyuChiou/ai-research-skills"
---

# Manuscript & Technical Writing Skill

## 1. Objective & Scope
Produce publication-ready manuscripts, engineering RFCs, and research briefs where every paragraph advances a verifiable argument.

## 2. Step-by-Step Protocol
1. **Lead With the Promise**: State clearly what the reader will understand or gain in the opening lines.
2. **Draw the Fence**: Explicitly distinguish your contribution from prior work and neighboring approaches.
3. **Align Claims to Proof**: Pair each assertion with its exact figure, benchmark table, or citation.
4. **State Limitations Candidly**: Document failure modes, boundary assumptions, and reproducibility notes.

## 3. Evidence & Verification Gates
- Every quantitative claim includes units, baseline, and evaluation context.
- Prose passes a strict clarity edit removing redundant hedging and hype.

## 4. Deliverable Schema
- \`manuscript_draft.md\` — Structured document + Claim-to-Evidence audit table`,
  },
  {
    id: 'cross-agent-delegation',
    slug: 'cross-agent-delegation',
    title: 'Cross-Agent Delegation (4D Protocol)',
    category: 'Cross-Agent Delegation',
    summary:
      'Packages portable SKILL.md handoff contracts combining WenyuChiou universal delegation schemas with Anthropic’s 4D Framework (Delegation, Description, Discernment, Diligence) across Claude Code, Codex, Gemini, Cursor, and OpenClaw.',
    directive:
      'Follow Cross-Agent Delegation (4D Protocol): define unambiguous task boundaries (Delegation), exact I/O schemas (Description), adversarial review checklists (Discernment), and reproducible acceptance tests (Diligence).',
    deliverables: [
      'Portable SKILL.md packet with strict I/O schema',
      'Role-partitioned subtask DAG (parallelizable vs. sequential)',
      'Discernment rubric for independent reviewer verification',
      'Diligence checklist for final production sign-off',
    ],
    verificationGates: [
      'Subtask packets are self-contained with explicit file/context boundaries',
      'No agent self-approves without an independent verification step',
      'Output format is portable across Gemini, Claude Code, Codex, Cursor, and OpenClaw',
    ],
    compatibleClients: ['Gemini', 'Claude Code', 'Codex', 'Cursor', 'OpenClaw', 'Generic'],
    skillMarkdownTemplate: `---
name: "cross-agent-delegation-4d"
description: "Orchestrate multi-agent handoffs across Claude Code, Codex, Gemini, Cursor, and OpenClaw using portable SKILL.md packets and the 4D Framework."
workflow: "cross-agent-delegation"
catalog: "WenyuChiou/ai-research-skills"
---

# Cross-Agent Delegation Skill (4D Protocol)

## 1. Objective & Scope
Enable reliable delegation across heterogeneous AI coding and research clients without losing specification fidelity or verification rigor.

## 2. The 4D Execution Protocol
1. **Delegation**: Partition the goal into isolated, bounded subtasks (e.g., Architect → Engineer → Reviewer → Optimizer).
2. **Description**: Provide exact input context, non-negotiable invariants, file boundaries, and expected output schemas.
3. **Discernment**: Require an independent audit pass to challenge assumptions, security boundaries, and edge cases.
4. **Diligence**: Execute deterministic verification (type checks, benchmarks, unit assertions) before final acceptance.

## 3. Cross-Client Portability Rules
- Use standard Markdown + YAML frontmatter so any agent runtime parses instructions identically.
- Avoid client-proprietary syntax in core protocol sections; isolate tool-specific hooks in an adapter block.

## 4. Deliverable Schema
- \`delegation_packet.md\` — Role assignments, input contracts, and acceptance tests`,
  },
];

export function buildClientAdaptedSkillMarkdown(
  skill: ResearchSkillModule,
  client: ResearchClientTarget,
  notebook?: NotebookLMNotebook | null
): string {
  const clientMeta = RESEARCH_CLIENT_TARGETS.find((c) => c.id === client);
  const notebookSection = notebook
    ? `\n## 5. Grounded NotebookLM Reference\n- **Notebook**: ${notebook.title} (${notebook.institution})\n- **Instructor**: ${notebook.teacher}\n- **Sources**: ${notebook.sourceCount} sources (${notebook.durationOrVolume})\n- **URL**: ${notebook.notebookUrl}\n- **Core Principles**: ${notebook.keyTakeaway}\n`
    : '';

  const adapterSection = `\n## ${notebook ? '6' : '5'}. Target Client Adapter (${client})\n- **Recommended Install Path**: \`${(clientMeta?.configPath || 'skills/<skill>/SKILL.md').replace('<skill>', skill.slug)}\`\n- **Delegation Transport**: ${clientMeta?.handoffStyle || 'Portable Markdown instructions'}\n- **Catalog Source**: ${RESEARCH_SKILLS_REPO_URL}\n`;

  return `${skill.skillMarkdownTemplate.trim()}\n${notebookSection}${adapterSection}`;
}
