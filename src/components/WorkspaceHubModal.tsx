import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  FileText,
  X,
  Search,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Compass,
  Code2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { listDriveFiles, readFileFromDrive, deleteFileFromDrive, DriveFileItem } from '../services/googleDriveService';
import { listKeepNotes, createKeepNote, deleteKeepNote, KeepNote } from '../services/googleKeepService';
import { googleSignIn } from '../services/googleAuth';
import { DestructiveConfirmModal } from './DestructiveConfirmModal';
import { CollaborationPipelineResult, AgentRole } from '../types';

interface WorkspaceHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasToken: boolean;
  onAuthChange: () => Promise<void> | void;
  pipelineData: CollaborationPipelineResult;
  activeRole: AgentRole;
  onImportPromptFromDrive: (content: string, filename: string) => void;
  onOpenSaveToDrive: () => void;
  onToast: (msg: string) => void;
}

export const WorkspaceHubModal: React.FC<WorkspaceHubModalProps> = ({
  isOpen,
  onClose,
  hasToken,
  onAuthChange,
  pipelineData,
  activeRole,
  onImportPromptFromDrive,
  onOpenSaveToDrive,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<'drive' | 'keep'>('drive');
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Drive state
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveSearch, setDriveSearch] = useState('');
  const [driveError, setDriveError] = useState<string | null>(null);

  // Keep state
  const [keepNotes, setKeepNotes] = useState<KeepNote[]>([]);
  const [keepLoading, setKeepLoading] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteRole, setNewNoteRole] = useState<'architect' | 'engineer' | 'reviewer' | 'optimizer' | 'general'>('general');
  const [keepNotice, setKeepNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Destructive delete confirmation state
  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    type: 'drive' | 'keep';
    id: string;
    name: string;
  }>({
    isOpen: false,
    type: 'drive',
    id: '',
    name: '',
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (hasToken) {
        loadDriveFiles();
      }
      loadNotes();
    }
  }, [isOpen, hasToken]);

  const handleHubSignIn = async () => {
    setIsSigningIn(true);
    setDriveError(null);
    try {
      await googleSignIn();
      await onAuthChange();
      onToast('Connected to Google Drive!');
    } catch (err: any) {
      const code = err?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setDriveError('Google sign-in was cancelled.');
      } else {
        setDriveError(err?.message || 'Failed to sign in with Google.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const loadDriveFiles = async () => {
    setDriveLoading(true);
    setDriveError(null);
    try {
      const files = await listDriveFiles({ query: driveSearch, pageSize: 20 });
      setDriveFiles(files);
    } catch (err: any) {
      setDriveError(err.message || 'Could not load files from Google Drive');
    } finally {
      setDriveLoading(false);
    }
  };

  const loadNotes = async () => {
    setKeepLoading(true);
    try {
      const res = await listKeepNotes();
      setKeepNotes(res.notes);
      if (res.enterpriseNotice) {
        setKeepNotice(res.enterpriseNotice);
      }
    } catch (err: any) {
      console.error('Failed to load notes:', err);
    } finally {
      setKeepLoading(false);
    }
  };

  const handleImportFile = async (file: DriveFileItem) => {
    try {
      onToast(`Importing "${file.name}" from Google Drive...`);
      const content = await readFileFromDrive(file.id, file.mimeType);
      onImportPromptFromDrive(content, file.name);
      onClose();
      onToast(`Imported "${file.name}" as task prompt!`);
    } catch (err: any) {
      console.error('Import error:', err);
      onToast(err.message || 'Failed to read file from Drive');
    }
  };

  const triggerDeleteDriveFile = (file: DriveFileItem) => {
    setConfirmDelete({
      isOpen: true,
      type: 'drive',
      id: file.id,
      name: file.name,
    });
  };

  const triggerDeleteKeepNote = (note: KeepNote) => {
    setConfirmDelete({
      isOpen: true,
      type: 'keep',
      id: note.id,
      name: note.title,
    });
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      if (confirmDelete.type === 'drive') {
        await deleteFileFromDrive(confirmDelete.id);
        setDriveFiles((prev) => prev.filter((f) => f.id !== confirmDelete.id));
        onToast(`Deleted "${confirmDelete.name}" from Google Drive`);
      } else {
        await deleteKeepNote(confirmDelete.id);
        setKeepNotes((prev) => prev.filter((n) => n.id !== confirmDelete.id));
        onToast(`Deleted note "${confirmDelete.name}"`);
      }
      setConfirmDelete((prev) => ({ ...prev, isOpen: false }));
    } catch (err: any) {
      console.error('Delete error:', err);
      onToast(err.message || 'Failed to delete');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() && !newNoteText.trim()) return;

    try {
      const created = await createKeepNote({
        title: newNoteTitle.trim() || 'Untitled Note',
        text: newNoteText.trim(),
        role: newNoteRole,
      });
      setKeepNotes((prev) => [created, ...prev]);
      setNewNoteTitle('');
      setNewNoteText('');
      onToast('Saved note to Keep Scratchpad!');
    } catch (err: any) {
      console.error('Note create error:', err);
      onToast('Failed to create note');
    }
  };

  const handleExtractAgentNote = async () => {
    let title = '';
    let text = '';
    const role = activeRole;

    if (role === 'architect') {
      title = `Architect Decision: ${pipelineData.architecture.title}`;
      text = `Pattern: ${pipelineData.architecture.pattern}\n\nKey Principles:\n${pipelineData.architecture.tradeoffs.map(t => `• ${t.choice}: ${t.pros}`).join('\n')}`;
    } else if (role === 'engineer') {
      title = `Engineer Deliverable: ${pipelineData.implementation.framework}`;
      text = `Files engineered:\n${pipelineData.implementation.files.map(f => `• ${f.filename} (${f.path})`).join('\n')}\n\nDecisions:\n${pipelineData.implementation.decisions.join('\n')}`;
    } else if (role === 'reviewer') {
      title = `Reviewer Findings (Score ${pipelineData.review.overallScore}/100)`;
      text = `Verdict: ${pipelineData.review.verdict}\n\nDirectives:\n${pipelineData.review.findings.map(f => `[${f.severity.toUpperCase()}] ${f.title} -> ${f.recommendation}`).join('\n')}`;
    } else {
      title = `Optimizer Enhancements (Score ${pipelineData.optimizer.performanceScore}/100)`;
      text = `Gains:\n${pipelineData.optimizer.benchmarks.map(b => `• ${b.name}: ${b.baseline} -> ${b.optimized} (${b.improvement})`).join('\n')}`;
    }

    try {
      const created = await createKeepNote({ title, text, role });
      setKeepNotes((prev) => [created, ...prev]);
      setActiveTab('keep');
      onToast(`Captured ${role} specifications into Keep Note!`);
    } catch (err) {
      console.error(err);
    }
  };

  const copyNoteText = (note: KeepNote) => {
    navigator.clipboard.writeText(`${note.title}\n\n${note.text}`);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
    onToast('Copied note text to clipboard');
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
        <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-4xl w-full h-[85vh] max-h-[780px] flex flex-col shadow-2xl relative text-slate-100 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-800/80 border border-slate-700">
                <button
                  onClick={() => setActiveTab('drive')}
                  id="tab-drive"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'drive'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Google Drive</span>
                </button>
                <button
                  onClick={() => setActiveTab('keep')}
                  id="tab-keep"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'keep'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Google Keep</span>
                </button>
              </div>

              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                Workspace Hub
              </span>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === 'drive' ? (
                <a
                  href="https://drive.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:flex items-center gap-1 text-xs text-slate-400 hover:text-blue-400 font-medium px-2 py-1 rounded bg-slate-800/60 border border-slate-700/60 transition-colors"
                >
                  <span>Open Drive Web</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <a
                  href="https://keep.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:flex items-center gap-1 text-xs text-slate-400 hover:text-amber-400 font-medium px-2 py-1 rounded bg-slate-800/60 border border-slate-700/60 transition-colors"
                >
                  <span>Open Keep Web</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === 'drive' ? (
              <div className="space-y-4">
                {/* Actions & Search Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search Google Drive files..."
                      value={driveSearch}
                      onChange={(e) => setDriveSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && hasToken && loadDriveFiles()}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={loadDriveFiles}
                      disabled={driveLoading || !hasToken}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${driveLoading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>

                    <button
                      onClick={onOpenSaveToDrive}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Save Spec to Drive</span>
                    </button>
                  </div>
                </div>

                {!hasToken && (
                  <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-blue-200">
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span>Sign in with Google to view and sync your Google Drive files.</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleHubSignIn}
                      disabled={isSigningIn}
                      id="workspace-hub-signin-btn"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-100 disabled:opacity-50 transition-colors flex-shrink-0"
                    >
                      <svg viewBox="0 0 48 48" className="w-3.5 h-3.5">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                      <span>{isSigningIn ? 'Connecting...' : 'Sign in with Google'}</span>
                    </button>
                  </div>
                )}

                {driveError && (
                  <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>{driveError}</span>
                  </div>
                )}

                {/* File List */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <span>Google Drive Documents & Specs ({driveFiles.length})</span>
                    <span className="text-[11px] font-mono lowercase">Click "Import" to load as prompt</span>
                  </div>

                  {driveLoading ? (
                    <div className="p-12 text-center text-xs text-slate-400 space-y-2">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto text-blue-400" />
                      <p>Loading files from Google Drive...</p>
                    </div>
                  ) : driveFiles.length === 0 ? (
                    <div className="p-12 text-center text-xs text-slate-500 space-y-3">
                      <HardDrive className="w-8 h-8 mx-auto text-slate-600 opacity-50" />
                      <p>No files found in Google Drive matching the query.</p>
                      <button
                        onClick={onOpenSaveToDrive}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-medium"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Export your first deliverable to Drive</span>
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800/60 max-h-[420px] overflow-y-auto">
                      {driveFiles.map((file) => (
                        <div
                          key={file.id}
                          className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-900/60 transition-colors text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-blue-400 flex-shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-slate-200 truncate flex items-center gap-2">
                                <span className="truncate">{file.name}</span>
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-slate-500 hover:text-blue-400 transition-colors"
                                    title="Open in Drive"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                                {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : 'Updated recently'}
                                {file.size ? ` • ${(parseInt(file.size, 10) / 1024).toFixed(1)} KB` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => handleImportFile(file)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-colors"
                              title="Load content from this file as current task prompt"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Import Prompt</span>
                            </button>

                            <button
                              onClick={() => triggerDeleteDriveFile(file)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Delete file from Google Drive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Google Keep Tab */
              <div className="space-y-6">
                {/* Notice banner about Google Keep enterprise-only API vs consumer export */}
                {keepNotice && (
                  <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200/90 leading-relaxed flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-amber-300 mr-1">Google Keep Integration:</span>
                      <span>{keepNotice}</span>
                    </div>
                  </div>
                )}

                {/* Quick Action: Extract from Active Agent */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block mb-0.5">
                      Capture Current Agent Output into Keep
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Instantly create a note summarizing {activeRole}'s core invariants, decisions, or directives.
                    </p>
                  </div>
                  <button
                    onClick={handleExtractAgentNote}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-600/20 transition-all self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span className="capitalize">Capture {activeRole} Note</span>
                  </button>
                </div>

                {/* Create Note Form */}
                <form onSubmit={handleCreateNote} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Create Engineering Note
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400 text-[11px]">Tag:</span>
                      <select
                        value={newNoteRole}
                        onChange={(e) => setNewNoteRole(e.target.value as any)}
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
                      >
                        <option value="general">General</option>
                        <option value="architect">Architect</option>
                        <option value="engineer">Engineer</option>
                        <option value="reviewer">Reviewer</option>
                        <option value="optimizer">Optimizer</option>
                      </select>
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Note title (e.g., Cache bounds requirement)..."
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                  />

                  <textarea
                    placeholder="Write your note, task checklist, or architectural invariants..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500 resize-none"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newNoteTitle.trim() && !newNoteText.trim()}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-semibold transition-all shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Save Note</span>
                    </button>
                  </div>
                </form>

                {/* Notes Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {keepNotes.map((note) => (
                    <div
                      key={note.id}
                      className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-all shadow-sm group"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="text-xs font-bold text-slate-200 leading-snug">
                            {note.title}
                          </h4>
                          {note.role && note.role !== 'general' && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded capitalize bg-slate-800 text-slate-300 flex-shrink-0">
                              {note.role}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed line-clamp-4">
                          {note.text}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-mono">{new Date(note.createTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyNoteText(note)}
                            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                            title="Copy note content"
                          >
                            {copiedId === note.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <a
                            href="https://keep.google.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                            title="Open Google Keep"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          <button
                            onClick={() => triggerDeleteKeepNote(note)}
                            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mandatory User Confirmation Modal for Destructive Operations */}
      <DestructiveConfirmModal
        isOpen={confirmDelete.isOpen}
        title={`Delete ${confirmDelete.type === 'drive' ? 'Google Drive File' : 'Keep Note'}?`}
        description={`Are you sure you want to delete "${confirmDelete.name}"? This destructive action will permanently remove it from your ${confirmDelete.type === 'drive' ? 'Google Drive' : 'Keep notes'}.`}
        confirmLabel="Confirm Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete((prev) => ({ ...prev, isOpen: false }))}
        isProcessing={isDeleting}
      />
    </>
  );
};
