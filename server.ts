import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "10mb" }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({ status: "ok", aiConfigured: hasKey, timestamp: new Date().toISOString() });
});

// Mode-specific system prompt directives appended to agent instructions
type AgentMode = "strict" | "creative";

const MODE_DIRECTIVES: Record<AgentMode, Record<string, string>> = {
  strict: {
    architect:
      "OPERATING MODE — STRICT: Prioritize battle-tested, conservative system topologies, formal SLA invariants, deterministic failure isolation, and strict contract compliance. Reject speculative or unproven patterns.",
    engineer:
      "OPERATING MODE — STRICT: Enforce strict TypeScript soundness (zero `any` types), exhaustive boundary validation, deterministic control flow, and canonical idiomatic patterns with zero shortcuts.",
    reviewer:
      "OPERATING MODE — STRICT: Apply zero-tolerance audit criteria. Treat every security vector (CWE/OWASP), unhandled edge case, concurrency hazard, or contract mismatch as a blocking finding requiring remediation.",
    optimizer:
      "OPERATING MODE — STRICT: Apply only provable, semantics-preserving optimizations—focusing on verified Big-O reductions, bounded memory footprints, and zero-allocation hot paths with measurable latency bounds.",
  },
  creative: {
    architect:
      "OPERATING MODE — CREATIVE: Explore innovative architectural paradigms, unconventional decoupling strategies, composable event-driven topologies, and forward-looking trade-offs while clearly justifying design risks.",
    engineer:
      "OPERATING MODE — CREATIVE: Craft expressive, ergonomic developer APIs, elegant functional or reactive abstractions, and inventive implementation patterns that elevate extensibility and readability.",
    reviewer:
      "OPERATING MODE — CREATIVE: Look beyond standard checklists to uncover subtle systemic failure modes, lateral adversarial scenarios, emergent bottlenecks, and imaginative structural improvements.",
    optimizer:
      "OPERATING MODE — CREATIVE: Propose ambitious performance breakthroughs—such as lock-free data structures, predictive caching heuristics, adaptive batching pipelines, or unconventional memory layouts—backed by clear reasoning.",
  },
};

// Single agent / Multi-agent collaboration endpoint
app.post("/api/collaborate", async (req, res) => {
  try {
    const { role, prompt, context, mode, researchSkill, notebookContext } = req.body;
    const resolvedMode: AgentMode = mode === "creative" ? "creative" : "strict";

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(400).json({
        error: "GEMINI_API_KEY is not configured.",
        message: "Please configure your Gemini API Key in the Settings > Secrets panel for live AI responses.",
      });
    }

    let systemInstruction = "";
    let promptText = "";

    if (role === "architect") {
      systemInstruction = `You are the ARCHITECT Agent in an elite 4-agent engineering team (Architect, Engineer, Reviewer, Optimizer).
Your sole role is to design the system. You decompose requirements, define components, interface contracts, data models, network/state flows, security controls, and trade-offs.
Provide an exquisite, rigorous, production-grade architectural blueprint.
Output your response in clean Markdown with clear sections:
## 1. Executive Architecture Summary
## 2. Core Architectural Principles & Patterns
## 3. High-Level System Topology (include an ASCII / text diagram)
## 4. Component Hierarchy & Module Boundaries
## 5. Data Flow & State Lifecycle
## 6. Interface & API Contracts (TypeScript definitions)
## 7. Non-Functional Requirements & Threat Model
## 8. Explicit Trade-offs & Engineering Justifications`;

      promptText = `Design a comprehensive system architecture for the following project request:\n\n${prompt}`;
    } else if (role === "engineer") {
      systemInstruction = `You are the ENGINEER Agent in an elite 4-agent engineering team (Architect, Engineer, Reviewer, Optimizer).
Your role is to build and develop the complete, robust, fully-typed implementation based strictly on the Architect's design specifications.
Write production-ready, modular TypeScript code with error boundaries, edge case handling, and no lazy placeholders or ellipses.
Structure your output in clean Markdown with sections:
## 1. Implementation Overview & Design Mapping
## 2. Core Type Definitions (types.ts)
## 3. Core Engine Implementation
## 4. State & Communication Layer
## 5. Integration Hooks / Client API
## 6. Verification Suite & Unit Tests`;

      promptText = `Implement the project according to the Architect's blueprint:\n\nTask: ${prompt}\n\nArchitect Blueprint:\n${context?.architectOutput || "Standard modular scalable design"}`;
    } else if (role === "reviewer") {
      systemInstruction = `You are the REVIEWER Agent in an elite 4-agent engineering team (Architect, Engineer, Reviewer, Optimizer).
Your role is Quality Control, Security Audit, and Defensive Verification.
Conduct a rigorous line-by-line inspection of the Engineer's implementation against the Architect's blueprint.
Evaluate:
1. Architectural fidelity & boundary violations
2. Security vulnerabilities (input sanitization, state corruption, race conditions)
3. Edge cases, memory leaks, unhandled exceptions
4. Ergonomics, WCAG compliance, type soundness

Structure your output in clean Markdown:
## 1. Review Summary & Quality Verdict (Approved / Changes Required)
## 2. Scorecard Matrix (Score out of 10 for: Architectural Integrity, Correctness, Security & Resilience, Maintainability)
## 3. Critical Findings (Severity: High / Medium / Low) with line/module references
## 4. Security & Edge Case Audit Checklist
## 5. Actionable Remediation Guidance for the Optimizer`;

      promptText = `Perform a comprehensive technical quality review of this implementation:\n\nTask: ${prompt}\n\nArchitect Design:\n${context?.architectOutput || "N/A"}\n\nEngineer Implementation:\n${context?.engineerOutput || "N/A"}`;
    } else if (role === "optimizer") {
      systemInstruction = `You are the OPTIMIZER Agent in an elite 4-agent engineering team (Architect, Engineer, Reviewer, Optimizer).
Your role is Performance Improvement, Algorithmic Enhancement, and Final Production Hardening.
Incorporate the Reviewer's findings, optimize memory footprint, algorithmic complexity (O(N)), latency, caching, and CPU efficiency.
Produce the final optimized version of the code with detailed diff explanations and performance benchmark projections.

Structure your output in clean Markdown:
## 1. Optimization Strategy & Remediation Log
## 2. Benchmark Comparison (Baseline vs Optimized: Time Complexity, Space Complexity, Throughput, Latency)
## 3. Detailed Diff & Key Modifications
## 4. Final Optimized Production Code (Complete, hardened, zero-defect)
## 5. Production Readiness Certification`;

      promptText = `Deliver the final optimized version incorporating the reviewer's feedback:\n\nTask: ${prompt}\n\nEngineer Code:\n${context?.engineerOutput || "N/A"}\n\nReviewer Feedback:\n${context?.reviewerOutput || "N/A"}`;
    } else {
      return res.status(400).json({ error: "Invalid role specified." });
    }

    // Append mode-specific system prompt instruction
    const modeDirective = MODE_DIRECTIVES[resolvedMode][role];
    if (modeDirective) {
      systemInstruction = `${systemInstruction}\n\n${modeDirective}`;
    }

    // Inject active ai-research-skills directive if attached
    if (researchSkill && typeof researchSkill.title === "string") {
      systemInstruction = `${systemInstruction}\n\nACTIVE RESEARCH WORKFLOW SKILL (${researchSkill.title}):\n${researchSkill.directive || ""}`;
    }

    // Inject grounded NotebookLM curriculum context if attached
    if (notebookContext && typeof notebookContext.title === "string") {
      promptText = `${promptText}\n\nGROUNDED NOTEBOOKLM REFERENCE:\n- Notebook: ${notebookContext.title} (${notebookContext.institution || "Curated Curriculum"})\n- Core Principles: ${notebookContext.keyTakeaway || ""}\n- Source Coverage: ${notebookContext.sourceSummary || ""}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: promptText,
      config: {
        systemInstruction,
      },
    });

    const outputText = response.text || "";
    res.json({
      role,
      mode: resolvedMode,
      content: outputText,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Gemini collaborate error:", error);
    res.status(500).json({
      error: error.message || "Failed to generate collaborative output.",
    });
  }
});

// Research Synthesis & Universal SKILL.md Generator endpoint
app.post("/api/research/synthesize", async (req, res) => {
  try {
    const { action, notebook, skill, clientTarget, userPrompt } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(400).json({
        error: "GEMINI_API_KEY is not configured.",
        message: "Configure GEMINI_API_KEY in Settings > Secrets to run live research synthesis.",
      });
    }

    if (action === "generate_skill") {
      const target = typeof clientTarget === "string" ? clientTarget : "Gemini";
      const systemInstruction = `You are a Principal Research Workflow Architect authoring universal SKILL.md modules compatible with the WenyuChiou/ai-research-skills specification across Claude Code, Codex, Gemini, Cursor, OpenClaw, and generic AI clients.
Output ONLY a clean, production-ready SKILL.md document in Markdown starting with YAML frontmatter (name, description, workflow, target_client, version) followed by:
## Objective & Scope
## Activation Triggers
## Step-by-Step Protocol
## Evidence & Verification Gates
## Cross-Agent Delegation Contract (adapted specifically for ${target})
## Output Schema & Artifact Checklist`;

      const contents = `Author a specialized universal SKILL.md file for:
- Workflow Category: ${skill?.category || "Research Workflow"}
- Skill Name: ${skill?.title || "Custom Research Skill"}
- Base Methodology: ${skill?.summary || "Systematic research and verification"}
- Target Client Runtime: ${target}
- Grounded NotebookLM Reference: ${notebook ? `${notebook.title} — ${notebook.teacher} (${notebook.institution}): ${notebook.keyTakeaway}` : "General technical & scientific research"}
- User Research Goal: ${userPrompt || "Establish a reproducible multi-agent research workflow with strict evidence provenance."}`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: { systemInstruction },
      });

      return res.json({
        action,
        content: response.text || "",
        timestamp: new Date().toISOString(),
      });
    }

    // Default: notebook_query synthesis
    const systemInstruction = `You are a rigorous research mentor and domain synthesizer combining curriculum knowledge from curated university lectures, technical interviews, and research frameworks.
Provide structured, crisp, high-signal Markdown answers without filler. Clearly connect theoretical concepts to concrete engineering or decision-making steps.
${skill?.title ? `Apply the "${skill.title}" research workflow discipline: ${skill.directive || skill.summary}` : ""}`;

    const contents = `Grounded Notebook Context:
- Title: ${notebook?.title || "Research Notebook"}
- Instructor / Source: ${notebook?.teacher || "Curated Experts"} (${notebook?.institution || "Public Curriculum"})
- Sources Covered: ${notebook?.sourceCount || 0} sources (${notebook?.sourceSummary || ""})
- Core Takeaway: ${notebook?.keyTakeaway || ""}

User Question / Research Task:
${userPrompt || notebook?.testedPrompt || "Summarize the five highest-leverage principles from this notebook and how to apply them in an engineering workflow."}`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents,
      config: { systemInstruction },
    });

    res.json({
      action: "notebook_query",
      content: response.text || "",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Gemini research synthesis error:", error);
    res.status(500).json({
      error: error.message || "Failed to run research synthesis.",
    });
  }
});

async function startServer() {
  const isProduction =
    process.env.NODE_ENV === "production" || Boolean(process.env.K_SERVICE);

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`4-Agent Collaboration Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
