import React from 'react';
import { User } from 'firebase/auth';
import { GoogleSignInButton } from './GoogleSignInButton';
import { VoiceCommandControl } from './VoiceCommandControl';
import { VoiceCommandState } from '../hooks/useVoiceCommands';
import {
  Compass,
  Code2,
  ShieldCheck,
  Zap,
  Sparkles,
  Download,
  HardDrive,
  FileText,
} from 'lucide-react';

interface HeaderProps {
  onExport: () => void;
  activeRole: string;
  isGenerating: boolean;
  hasApiKey: boolean;
  user: User | null;
  hasToken: boolean;
  onAuthChange: () => void;
  onOpenWorkspaceHub: () => void;
  onOpenSaveToDrive: () => void;
  voice: VoiceCommandState;
}

export const Header: React.FC<HeaderProps> = ({
  onExport,
  activeRole,
  isGenerating,
  hasApiKey,
  user,
  hasToken,
  onAuthChange,
  onOpenWorkspaceHub,
  onOpenSaveToDrive,
  voice,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Title */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-emerald-500 to-violet-600 p-[1.5px] shadow-lg shadow-indigo-500/10">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-100 tracking-tight">QuadAgent Studio</h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                Multi-Agent System
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Architect • Engineer • Reviewer • Optimizer
            </p>
          </div>
        </div>

        {/* 4 Agent Mini Status Pills */}
        <div className="hidden md:flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-lg border border-slate-800">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
            activeRole === 'architect' 
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' 
              : 'text-slate-400 hover:text-slate-300'
          }`}>
            <Compass className="w-3.5 h-3.5 text-blue-400" />
            <span>Architect</span>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
            activeRole === 'engineer' 
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
              : 'text-slate-400 hover:text-slate-300'
          }`}>
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Engineer</span>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
            activeRole === 'reviewer' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
              : 'text-slate-400 hover:text-slate-300'
          }`}>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Reviewer</span>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
            activeRole === 'optimizer' 
              ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40' 
              : 'text-slate-400 hover:text-slate-300'
          }`}>
            <Zap className="w-3.5 h-3.5 text-violet-400" />
            <span>Optimizer</span>
          </div>
        </div>

        {/* Action buttons & Workspace integration */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono text-[11px] whitespace-nowrap">
              {hasApiKey ? 'Gemini 4 Hydrogen' : 'Hybrid Pipeline Engine'}
            </span>
          </div>

          {/* Hands-Free Voice Command Toggle (Web Speech API) */}
          <VoiceCommandControl voice={voice} />

          {/* Drive & Keep Workspace Hub Button */}
          <button
            onClick={onOpenWorkspaceHub}
            id="open-workspace-hub-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700/80 transition-colors shadow-sm"
            title="Open Google Drive & Google Keep Studio"
          >
            <div className="flex items-center -space-x-1">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <FileText className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <span className="hidden sm:inline">Drive & Keep</span>
          </button>

          {/* Save to Drive Quick Button */}
          <button
            onClick={onOpenSaveToDrive}
            id="quick-save-drive-btn"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-medium border border-blue-500/30 transition-colors shadow-sm"
            title="Save specifications to Google Drive"
          >
            <HardDrive className="w-3.5 h-3.5 text-blue-400" />
            <span>Save to Drive</span>
          </button>

          {/* Export Bundle Button */}
          <button
            onClick={onExport}
            id="export-bundle-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors shadow-sm"
            title="Export complete 4-agent bundle as Markdown"
          >
            <Download className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden md:inline">Export</span>
          </button>

          {/* Official Google Sign-In Component */}
          <GoogleSignInButton
            user={user}
            hasToken={hasToken}
            onAuthChange={onAuthChange}
            onOpenWorkspaceHub={onOpenWorkspaceHub}
          />
        </div>
      </div>
    </header>
  );
};
