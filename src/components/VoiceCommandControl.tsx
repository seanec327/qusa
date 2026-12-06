import React, { useState } from 'react';
import { Mic, MicOff, ChevronDown, Volume2, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { VoiceCommandState } from '../hooks/useVoiceCommands';

interface VoiceCommandControlProps {
  voice: VoiceCommandState;
}

const EXAMPLE_COMMANDS = [
  { phrase: 'Run Pipeline', description: 'Execute all 4 agents sequentially' },
  { phrase: 'Switch to Architect', description: 'Open Phase 01 Architecture view' },
  { phrase: 'Switch to Engineer', description: 'Open Phase 02 Implementation view' },
  { phrase: 'Switch to Reviewer', description: 'Open Phase 03 Quality Audit view' },
  { phrase: 'Switch to Optimizer', description: 'Open Phase 04 Optimized Code view' },
  { phrase: 'Synthesize Architect', description: 'Regenerate a specific agent phase' },
  { phrase: 'Creative Mode', description: 'Switch active agent to creative mode' },
  { phrase: 'All Strict Mode', description: 'Set all 4 agents to strict mode' },
  { phrase: 'Open Sandbox', description: 'Launch live token bucket sandbox' },
  { phrase: 'Export Bundle', description: 'Download complete Markdown bundle' },
];

export const VoiceCommandControl: React.FC<VoiceCommandControlProps> = ({ voice }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative flex items-center">
      {/* Split Button: Main Mic Toggle + Command Guide Trigger */}
      <div className="inline-flex items-center rounded-lg overflow-hidden border border-slate-700/80 shadow-sm">
        <button
          type="button"
          id="voice-command-toggle-btn"
          onClick={voice.toggleListening}
          disabled={!voice.isSupported}
          title={
            !voice.isSupported
              ? 'Web Speech API is not supported in this browser'
              : voice.isListening
              ? 'Stop hands-free voice commands'
              : 'Start hands-free voice commands (Web Speech API)'
          }
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
            voice.isListening
              ? 'bg-rose-600/25 text-rose-200 hover:bg-rose-600/35'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-200'
          }`}
        >
          <span className="relative flex items-center justify-center">
            {voice.isListening && (
              <span className="animate-ping absolute inline-flex h-3.5 w-3.5 rounded-full bg-rose-400 opacity-75" />
            )}
            {voice.isListening ? (
              <Mic className="w-3.5 h-3.5 text-rose-400 relative" />
            ) : (
              <MicOff className="w-3.5 h-3.5 text-slate-400" />
            )}
          </span>
          <span className="hidden sm:inline">
            {voice.isListening ? 'Listening' : 'Voice'}
          </span>
        </button>

        <button
          type="button"
          id="voice-command-guide-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Open voice command reference"
          aria-expanded={menuOpen}
          className={`px-1.5 py-1.5 border-l border-slate-700/80 transition-colors ${
            voice.isListening
              ? 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Voice Command Reference & Status Popover */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-700/90 rounded-xl p-4 shadow-2xl z-50 text-xs text-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <div>
                  <h4 className="font-semibold text-slate-100 leading-tight">
                    Hands-Free Voice Commands
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">
                    Browser Web Speech API
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                aria-label="Close voice commands menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {!voice.isSupported && (
              <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-500/30 text-amber-200 flex items-start gap-2 text-[11px]">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>
                  Your browser does not expose the Web Speech API. Use Chrome, Edge, or click a command below to trigger it directly.
                </span>
              </div>
            )}

            {voice.error && (
              <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-500/30 text-rose-300 flex items-start gap-2 text-[11px]">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{voice.error}</span>
              </div>
            )}

            {voice.lastMatchedCommand && (
              <div className="p-2.5 rounded-lg bg-emerald-950/25 border border-emerald-500/30 text-[11px] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span className="text-emerald-200 font-medium truncate">
                    {voice.lastMatchedCommand.label}
                  </span>
                </div>
                <span className="text-slate-400 font-mono text-[10px] flex-shrink-0">
                  {voice.lastMatchedCommand.timestamp}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                <span>Supported Phrases</span>
                <span className="font-mono lowercase text-slate-500">click to test</span>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
                {EXAMPLE_COMMANDS.map((cmd) => (
                  <button
                    key={cmd.phrase}
                    type="button"
                    onClick={() => {
                      voice.simulateCommand(cmd.phrase);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800/90 hover:border-indigo-500/40 transition-colors flex items-center justify-between gap-2"
                  >
                    <span className="font-mono text-[11px] text-indigo-300 font-medium">
                      &ldquo;{cmd.phrase}&rdquo;
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                      {cmd.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {voice.isSupported && (
              <button
                type="button"
                onClick={voice.toggleListening}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  voice.isListening
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {voice.isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>Stop Listening</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>Start Voice Listening</span>
                  </>
                )}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export const VoiceCommandHud: React.FC<{ voice: VoiceCommandState }> = ({ voice }) => {
  if (!voice.isListening && !voice.error) return null;

  return (
    <div
      id="voice-command-hud"
      className="fixed bottom-6 left-6 z-40 max-w-sm bg-slate-900/95 backdrop-blur-md border border-slate-700/90 rounded-xl px-3.5 py-2.5 shadow-2xl text-xs flex items-center gap-3"
    >
      {voice.error ? (
        <>
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span className="text-rose-200 leading-snug">{voice.error}</span>
        </>
      ) : (
        <>
          <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-rose-500/15 border border-rose-500/30 flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-rose-400 opacity-50" />
            <Mic className="w-3.5 h-3.5 text-rose-400 relative" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-rose-300">
                Voice Active
              </span>
              {voice.lastMatchedCommand && (
                <span className="text-[10px] text-emerald-400 font-mono truncate">
                  • {voice.lastMatchedCommand.label}
                </span>
              )}
            </div>
            <p className="text-slate-200 font-mono text-[11px] truncate mt-0.5">
              {voice.interimTranscript
                ? `“${voice.interimTranscript}”`
                : voice.lastTranscript
                ? `Heard: “${voice.lastTranscript}”`
                : 'Say “Run Pipeline” or “Switch to Architect”…'}
            </p>
          </div>
          <button
            type="button"
            onClick={voice.stopListening}
            className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors flex-shrink-0"
            title="Stop listening"
            aria-label="Stop listening"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </>
      )}
    </div>
  );
};
