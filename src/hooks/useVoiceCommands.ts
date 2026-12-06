import { useState, useEffect, useRef, useCallback } from 'react';
import { AgentMode, AgentRole } from '../types';

export type VoiceAction =
  | { type: 'run_pipeline' }
  | { type: 'run_single_agent'; role?: AgentRole }
  | { type: 'switch_role'; role: AgentRole }
  | { type: 'toggle_sandbox'; open: boolean }
  | { type: 'set_mode'; mode: AgentMode; target: AgentRole | 'active' | 'all' }
  | { type: 'export_bundle' }
  | { type: 'open_drive_export' }
  | { type: 'open_workspace_hub' }
  | { type: 'stop_listening' };

export interface MatchedVoiceCommand {
  label: string;
  transcript: string;
  timestamp: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export interface VoiceCommandState {
  isSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  lastTranscript: string;
  lastMatchedCommand: MatchedVoiceCommand | null;
  error: string | null;
  toggleListening: () => void;
  startListening: () => void;
  stopListening: () => void;
  simulateCommand: (phrase: string) => void;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function extractRole(text: string): AgentRole | null {
  if (/\b(architect|architecture)\b/.test(text)) return 'architect';
  if (/\b(engineer|implementation|codebase)\b/.test(text)) return 'engineer';
  if (/\b(reviewer|review|audit|feedback)\b/.test(text)) return 'reviewer';
  if (/\b(optimizer|optimize|optimized|optimization)\b/.test(text)) return 'optimizer';
  return null;
}

export function parseVoiceCommand(rawTranscript: string): { action: VoiceAction; label: string } | null {
  const normalized = rawTranscript
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return null;

  // Stop voice recognition
  if (/\b(stop listening|mute voice|disable voice|turn off voice|voice off)\b/.test(normalized)) {
    return { action: { type: 'stop_listening' }, label: 'Stopped Voice Control' };
  }

  // Run full 4-agent pipeline
  if (
    /\b(run|start|execute|launch|trigger)\s+(the\s+)?(full\s+|4[- ]agent\s+|four[- ]agent\s+)?(pipeline|all agents)\b/.test(
      normalized
    )
  ) {
    return { action: { type: 'run_pipeline' }, label: 'Run 4-Agent Pipeline' };
  }

  // Set strict / creative mode
  const modeMatch = normalized.match(/\b(strict|creative)\s*mode\b/);
  if (modeMatch) {
    const mode = modeMatch[1] as AgentMode;
    const isAll = /\b(all|every|everyone)\b/.test(normalized);
    const namedRole = extractRole(normalized);
    const target: AgentRole | 'active' | 'all' = isAll ? 'all' : namedRole ?? 'active';
    const targetLabel =
      target === 'all' ? 'All Agents' : target === 'active' ? 'Active Agent' : target.charAt(0).toUpperCase() + target.slice(1);
    return {
      action: { type: 'set_mode', mode, target },
      label: `${targetLabel} → ${mode === 'strict' ? 'Strict' : 'Creative'} Mode`,
    };
  }

  // Interactive Sandbox
  if (/\b(open|show|switch to|go to|launch|enter)\s+(the\s+)?(interactive\s+)?sandbox\b/.test(normalized)) {
    return { action: { type: 'toggle_sandbox', open: true }, label: 'Open Interactive Sandbox' };
  }
  if (/\b(close|exit|hide|leave)\s+(the\s+)?(interactive\s+)?sandbox\b/.test(normalized)) {
    return { action: { type: 'toggle_sandbox', open: false }, label: 'Close Interactive Sandbox' };
  }

  // Synthesize / run a single agent
  if (/\b(synthesize|regenerate|run)\s+(the\s+)?(current\s+)?(agent|architect|engineer|reviewer|optimizer)\b/.test(normalized)) {
    const role = extractRole(normalized);
    return {
      action: { type: 'run_single_agent', role: role ?? undefined },
      label: role ? `Synthesize ${role.charAt(0).toUpperCase() + role.slice(1)}` : 'Synthesize Active Agent',
    };
  }

  // Switch between agent views
  const switchVerb = /\b(switch|go|jump|navigate|open|show|view|select|focus)\b/.test(normalized);
  const role = extractRole(normalized);
  if (role && (switchVerb || normalized === role || normalized === `to ${role}`)) {
    const roleName = role.charAt(0).toUpperCase() + role.slice(1);
    return {
      action: { type: 'switch_role', role },
      label: `Switch to ${roleName}`,
    };
  }

  // Export & Workspace shortcuts
  if (/\b(export|download)\s+(the\s+)?(bundle|report|markdown|spec)\b/.test(normalized)) {
    return { action: { type: 'export_bundle' }, label: 'Export Markdown Bundle' };
  }
  if (/\b(save|upload|export)\s+(to\s+)?(google\s+)?drive\b/.test(normalized)) {
    return { action: { type: 'open_drive_export' }, label: 'Save to Google Drive' };
  }
  if (/\b(open|show)\s+(google\s+)?(drive|keep|workspace)\b/.test(normalized)) {
    return { action: { type: 'open_workspace_hub' }, label: 'Open Drive & Keep Hub' };
  }

  return null;
}

export function useVoiceCommands(onCommand: (action: VoiceAction, label: string, transcript: string) => void): VoiceCommandState {
  const isSupported = getSpeechRecognitionCtor() !== null;
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastMatchedCommand, setLastMatchedCommand] = useState<MatchedVoiceCommand | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldKeepListeningRef = useRef(false);
  const onCommandRef = useRef(onCommand);
  const lastDispatchedRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });

  useEffect(() => {
    onCommandRef.current = onCommand;
  }, [onCommand]);

  const stopListening = useCallback(() => {
    shouldKeepListeningRef.current = false;
    setIsListening(false);
    setInterimTranscript('');
    const rec = recognitionRef.current;
    if (rec) {
      recognitionRef.current = null;
      try {
        rec.onend = null;
        rec.onerror = null;
        rec.onresult = null;
        rec.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    }
  }, []);

  const dispatchTranscript = useCallback(
    (transcript: string) => {
      const parsed = parseVoiceCommand(transcript);
      if (!parsed) return false;

      const dedupeKey = `${parsed.label}:${transcript.toLowerCase().trim()}`;
      const now = Date.now();
      if (lastDispatchedRef.current.key === dedupeKey && now - lastDispatchedRef.current.at < 1500) {
        return false;
      }
      lastDispatchedRef.current = { key: dedupeKey, at: now };

      setLastMatchedCommand({
        label: parsed.label,
        transcript: transcript.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      });

      if (parsed.action.type === 'stop_listening') {
        stopListening();
      }

      onCommandRef.current(parsed.action, parsed.label, transcript.trim());
      return true;
    },
    [stopListening]
  );

  const startListening = useCallback(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionCtor();
    if (!SpeechRecognitionCtor) {
      setError('Web Speech API is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    setError(null);
    shouldKeepListeningRef.current = true;

    const createAndStart = () => {
      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
          setError(null);
        };

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0]?.transcript?.trim() || '';
            if (!transcript) continue;

            if (result.isFinal) {
              setLastTranscript(transcript);
              setInterimTranscript('');
              dispatchTranscript(transcript);
            } else {
              interim += (interim ? ' ' : '') + transcript;
            }
          }
          if (interim) {
            setInterimTranscript(interim);
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          if (event.error === 'no-speech' || event.error === 'aborted') {
            return;
          }
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setError('Microphone permission denied. Allow microphone access to use voice commands.');
            shouldKeepListeningRef.current = false;
            setIsListening(false);
            return;
          }
          if (event.error === 'audio-capture') {
            setError('No microphone detected on this device.');
            shouldKeepListeningRef.current = false;
            setIsListening(false);
            return;
          }
          setError(`Voice recognition error: ${event.error}`);
        };

        recognition.onend = () => {
          if (shouldKeepListeningRef.current) {
            // Seamlessly restart continuous session after browser silence timeout
            setTimeout(() => {
              if (shouldKeepListeningRef.current) {
                createAndStart();
              }
            }, 250);
          } else {
            setIsListening(false);
            setInterimTranscript('');
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err: any) {
        setError(err?.message || 'Unable to start Web Speech API recognition.');
        shouldKeepListeningRef.current = false;
        setIsListening(false);
      }
    };

    // Clean up any existing instance before starting
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }

    createAndStart();
  }, [dispatchTranscript]);

  const toggleListening = useCallback(() => {
    if (isListening || shouldKeepListeningRef.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const simulateCommand = useCallback(
    (phrase: string) => {
      setLastTranscript(phrase);
      dispatchTranscript(phrase);
    },
    [dispatchTranscript]
  );

  useEffect(() => {
    return () => {
      shouldKeepListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    interimTranscript,
    lastTranscript,
    lastMatchedCommand,
    error,
    toggleListening,
    startListening,
    stopListening,
    simulateCommand,
  };
}
