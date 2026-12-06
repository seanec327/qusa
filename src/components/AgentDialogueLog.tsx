import React, { useState } from 'react';
import { MessageSquare, Compass, Code2, ShieldCheck, Zap, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { CollaborationPipelineResult, AgentRole } from '../types';

interface AgentDialogueLogProps {
  dialogue: CollaborationPipelineResult['agentDialogue'];
}

export const AgentDialogueLog: React.FC<AgentDialogueLogProps> = ({ dialogue }) => {
  const [isOpen, setIsOpen] = useState(true);

  const getAgentIcon = (role: AgentRole) => {
    switch (role) {
      case 'architect':
        return <Compass className="w-3.5 h-3.5 text-blue-400" />;
      case 'engineer':
        return <Code2 className="w-3.5 h-3.5 text-emerald-400" />;
      case 'reviewer':
        return <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />;
      case 'optimizer':
        return <Zap className="w-3.5 h-3.5 text-violet-400" />;
    }
  };

  const getAgentBadgeStyle = (role: AgentRole) => {
    switch (role) {
      case 'architect':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'engineer':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'reviewer':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'optimizer':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3.5 flex items-center justify-between bg-slate-900 hover:bg-slate-850 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            Inter-Agent Handoff Transmissions & Coordination Log ({dialogue.length})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
            4-Agent Peer Handoff Protocol
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/60">
          {dialogue.map((entry, idx) => (
            <div
              key={idx}
              className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border capitalize ${getAgentBadgeStyle(entry.from)}`}>
                    {getAgentIcon(entry.from)}
                    {entry.from}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                  <span className={`flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border capitalize ${getAgentBadgeStyle(entry.to)}`}>
                    {getAgentIcon(entry.to)}
                    {entry.to}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {entry.timestamp}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pl-1">
                {entry.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
