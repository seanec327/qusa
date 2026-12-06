import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle2, XCircle, Info, ShieldAlert, FileText, ArrowRight } from 'lucide-react';
import { ReviewArtifact, ReviewFinding } from '../types';
import { MarkdownArtifactPanel } from './MarkdownArtifactPanel';

interface ReviewViewProps {
  review: ReviewArtifact;
}

export const ReviewView: React.FC<ReviewViewProps> = ({ review }) => {
  const getSeverityBadge = (severity: ReviewFinding['severity']) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="w-3 h-3" />
            Critical Severity
          </span>
        );
      case 'warning':
        return (
          <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-3 h-3" />
            Warning
          </span>
        );
      case 'info':
      default:
        return (
          <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
            <Info className="w-3 h-3" />
            Advisory
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <MarkdownArtifactPanel
        title="Live Reviewer Audit Output (Gemini 4 Hydrogen)"
        content={review.markdownContent}
      />
      {/* Review Header Banner & Scorecard */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-xs font-mono font-semibold text-amber-400 uppercase tracking-wider">
                Reviewer Deliverable • Phase 03
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                Quality & Security Audit Report
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${
                review.verdict === 'Approved' || review.verdict === 'Strongly Approved'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                {review.verdict}
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {review.executiveFeedback}
            </p>
          </div>

          {/* Overall Score Dial */}
          <div className="flex items-center gap-6 bg-slate-950/80 border border-slate-800 rounded-2xl p-5 self-start lg:self-auto shadow-inner">
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center">
                <span className="text-4xl font-extrabold text-amber-400 font-mono tracking-tight">
                  {review.overallScore}
                </span>
                <span className="text-xs text-slate-500 font-mono ml-1">/100</span>
              </div>
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Quality Index
              </span>
            </div>

            <div className="h-12 w-px bg-slate-800" />

            {/* Rubric Breakdown Grid */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Architecture</span>
                <span className="font-mono font-bold text-slate-200">{review.rubricScores.architecture} / 10</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Correctness</span>
                <span className="font-mono font-bold text-slate-200">{review.rubricScores.correctness} / 10</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Security</span>
                <span className="font-mono font-bold text-slate-200">{review.rubricScores.security} / 10</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Maintainability</span>
                <span className="font-mono font-bold text-slate-200">{review.rubricScores.maintainability} / 10</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Identified Findings List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-200">
              Audit Findings & Security Vectors ({review.findings.length})
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Forwarded to Optimizer for final remediation
          </span>
        </div>

        <div className="space-y-3">
          {review.findings.map((finding) => (
            <div
              key={finding.id}
              className={`rounded-xl border p-4 transition-all ${
                finding.severity === 'critical'
                  ? 'bg-rose-950/20 border-rose-500/30'
                  : finding.severity === 'warning'
                  ? 'bg-amber-950/20 border-amber-500/30'
                  : 'bg-slate-950/50 border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400">{finding.id}</span>
                  <span className="text-xs font-bold text-slate-100">{finding.title}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                    {finding.category}
                  </span>
                </div>
                {getSeverityBadge(finding.severity)}
              </div>

              <div className="text-[11px] font-mono text-slate-400 mb-2">
                Location: <span className="text-indigo-300">{finding.location}</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                {finding.description}
              </p>

              {/* Remediation directive */}
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-2.5 flex items-start gap-2 text-xs">
                <ArrowRight className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-amber-300 mr-1">Remediation Directive:</span>
                  <span className="text-slate-300">{finding.recommendation}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security & Resilience Verification Checklist */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-amber-400" />
          <span>Security & Defensive Verification Checklist</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {review.checklist.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${
                item.passed
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-slate-300'
                  : 'bg-rose-950/10 border-rose-500/20 text-slate-300'
              }`}
            >
              {item.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <span className="font-medium text-slate-200">{item.item}</span>
                <span className={`block text-[11px] font-mono mt-0.5 ${
                  item.passed ? 'text-emerald-400' : 'text-rose-400 font-semibold'
                }`}>
                  {item.passed ? 'Verified Passing' : 'Action Required by Optimizer'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
