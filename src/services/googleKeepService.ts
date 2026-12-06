import { getAccessToken } from './googleAuth';

export interface KeepNote {
  id: string;
  title: string;
  text: string;
  role?: 'architect' | 'engineer' | 'reviewer' | 'optimizer' | 'general';
  createTime: string;
  updateTime: string;
  source: 'google_keep_api' | 'studio_keep_note';
}

const LOCAL_NOTES_KEY = 'quadagent_keep_notes_cache_v1';

// Seed initial notes from the agents to make the note experience rich immediately
const DEFAULT_NOTES: KeepNote[] = [
  {
    id: 'note-arch-1',
    title: 'Architect Note: Token Bucket Monotonic Invariant',
    text: 'Ensure all time deltas use monotonic clock (performance.now()) rather than Date.now() to prevent NTP backwards-step skew under heavy ingress.',
    role: 'architect',
    createTime: new Date(Date.now() - 3600000).toISOString(),
    updateTime: new Date(Date.now() - 3600000).toISOString(),
    source: 'studio_keep_note',
  },
  {
    id: 'note-rev-2',
    title: 'Reviewer Finding: CWE-400 Unbounded Memory Warning',
    text: 'Key eviction in Map store must be strictly bounded via LRU doubly linked list. Any untrusted ingress with dynamic IDs could exhaust container heap.',
    role: 'reviewer',
    createTime: new Date(Date.now() - 1800000).toISOString(),
    updateTime: new Date(Date.now() - 1800000).toISOString(),
    source: 'studio_keep_note',
  },
  {
    id: 'note-opt-3',
    title: 'Optimizer Directive: Micro-Integer Scaled Arithmetic',
    text: 'Store tokens as micro-units (x 1,000,000) so that fractional decrements remain pure integers, avoiding IEEE 754 precision drift over long runtimes.',
    role: 'optimizer',
    createTime: new Date(Date.now() - 900000).toISOString(),
    updateTime: new Date(Date.now() - 900000).toISOString(),
    source: 'studio_keep_note',
  },
];

function getStoredNotes(): KeepNote[] {
  try {
    const raw = localStorage.getItem(LOCAL_NOTES_KEY);
    if (!raw) return DEFAULT_NOTES;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_NOTES;
  }
}

function saveStoredNotes(notes: KeepNote[]) {
  try {
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes));
  } catch (err) {
    console.error('Failed to save notes:', err);
  }
}

/**
 * List notes: attempts live Google Keep API (Enterprise / Domain-Wide Delegation)
 * with graceful fallback to Studio Workspace Keep notes
 */
export async function listKeepNotes(): Promise<{
  notes: KeepNote[];
  isEnterpriseLiveApi: boolean;
  enterpriseNotice?: string;
}> {
  const token = await getAccessToken();

  if (token) {
    try {
      const res = await fetch('https://keep.googleapis.com/v1/notes', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        const apiNotes: KeepNote[] = (data.notes || []).map((n: any) => ({
          id: n.name || n.id || String(Math.random()),
          title: n.title || 'Untitled Keep Note',
          text: n.body?.text?.text || (typeof n.body === 'string' ? n.body : ''),
          role: 'general',
          createTime: n.createTime || new Date().toISOString(),
          updateTime: n.updateTime || new Date().toISOString(),
          source: 'google_keep_api',
        }));

        const local = getStoredNotes();
        return {
          notes: [...apiNotes, ...local],
          isEnterpriseLiveApi: true,
        };
      }
    } catch {
      // Keep API is restricted to enterprise domain-wide delegation for consumer accounts
    }
  }

  return {
    notes: getStoredNotes(),
    isEnterpriseLiveApi: false,
    enterpriseNotice:
      'Google Keep API is reserved by Google for Enterprise Workspace domains with admin delegation. You can create and manage notes here, push agent deliverables to Keep, or open Google Keep directly.',
  };
}

/**
 * Create a new Keep note
 */
export async function createKeepNote(params: {
  title: string;
  text: string;
  role?: 'architect' | 'engineer' | 'reviewer' | 'optimizer' | 'general';
}): Promise<KeepNote> {
  const token = await getAccessToken();

  if (token) {
    try {
      const res = await fetch('https://keep.googleapis.com/v1/notes', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: params.title,
          body: {
            text: {
              text: params.text,
            },
          },
        }),
      });

      if (res.ok) {
        const created = await res.json();
        const newNote: KeepNote = {
          id: created.name || created.id || `keep-${Date.now()}`,
          title: created.title || params.title,
          text: params.text,
          role: params.role || 'general',
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
          source: 'google_keep_api',
        };
        const current = getStoredNotes();
        saveStoredNotes([newNote, ...current]);
        return newNote;
      }
    } catch {
      // Fallback to studio storage
    }
  }

  const newNote: KeepNote = {
    id: `note-${Date.now()}`,
    title: params.title,
    text: params.text,
    role: params.role || 'general',
    createTime: new Date().toISOString(),
    updateTime: new Date().toISOString(),
    source: 'studio_keep_note',
  };

  const current = getStoredNotes();
  saveStoredNotes([newNote, ...current]);
  return newNote;
}

/**
 * Delete a note (with user confirmation required in UI)
 */
export async function deleteKeepNote(noteId: string): Promise<void> {
  const token = await getAccessToken();

  if (token && noteId.startsWith('notes/')) {
    try {
      await fetch(`https://keep.googleapis.com/v1/${noteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Ignore API delete error
    }
  }

  const current = getStoredNotes();
  const filtered = current.filter((n) => n.id !== noteId);
  saveStoredNotes(filtered);
}
