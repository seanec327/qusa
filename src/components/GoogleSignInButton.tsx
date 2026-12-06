import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { LogOut, CheckCircle2, ChevronDown, HardDrive, FileText, ExternalLink } from 'lucide-react';
import { googleSignIn, logout } from '../services/googleAuth';

interface GoogleSignInButtonProps {
  user: User | null;
  hasToken: boolean;
  onAuthChange?: () => void;
  onOpenWorkspaceHub?: () => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  user,
  hasToken,
  onAuthChange,
  onOpenWorkspaceHub,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignIn = async () => {
    try {
      setIsSigningIn(true);
      setErrorMsg(null);
      await googleSignIn();
      onAuthChange?.();
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      setErrorMsg(err.message || 'Google sign-in failed');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setMenuOpen(false);
      onAuthChange?.();
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  };

  if (user) {
    return (
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-700/80 text-xs text-slate-200 transition-all shadow-sm"
          id="google-user-profile-btn"
        >
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'User'}
              className="w-5 h-5 rounded-full object-cover border border-slate-700"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-[10px] flex items-center justify-center border border-indigo-500/40">
              {(user.displayName || user.email || 'U')[0].toUpperCase()}
            </div>
          )}
          <span className="max-w-[100px] sm:max-w-[130px] truncate font-medium">
            {user.displayName || user.email?.split('@')[0]}
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              hasToken ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
            title={hasToken ? 'Google Drive & Keep Authorized' : 'Re-auth needed'}
          />
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl z-50 text-xs text-slate-200 space-y-3">
              <div className="border-b border-slate-800 pb-2">
                <p className="font-semibold text-slate-100 truncate">{user.displayName}</p>
                <p className="text-[11px] text-slate-400 font-mono truncate">{user.email}</p>
              </div>

              {/* Status badges */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <HardDrive className="w-3.5 h-3.5 text-blue-400" />
                    Google Drive
                  </span>
                  {hasToken ? (
                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3 h-3" />
                      Connected
                    </span>
                  ) : (
                    <span className="text-amber-400 font-medium">
                      Reconnect needed
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    Google Keep
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3 h-3" />
                    Ready
                  </span>
                </div>
              </div>

              {!hasToken && (
                <button
                  onClick={handleSignIn}
                  disabled={isSigningIn}
                  className="w-full flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs transition-colors"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>{isSigningIn ? 'Connecting...' : 'Reconnect Google Drive'}</span>
                </button>
              )}

              {onOpenWorkspaceHub && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenWorkspaceHub();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-medium text-xs transition-colors"
                >
                  <span>Open Drive & Keep Studio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors text-xs font-medium border border-rose-500/20"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Official Sign in with Google styling according to workspace guidelines */}
      <button
        onClick={handleSignIn}
        disabled={isSigningIn}
        id="google-signin-btn"
        className="gsi-material-button group relative inline-flex items-center justify-center overflow-hidden rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-800 shadow-sm transition-all duration-150 hover:bg-slate-100 hover:shadow disabled:opacity-50"
      >
        <div className="gsi-material-button-state absolute inset-0 bg-transparent" />
        <div className="gsi-material-button-content-wrapper flex items-center gap-2">
          <div className="gsi-material-button-icon w-4 h-4 flex items-center justify-center">
            <svg
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              className="w-4 h-4"
              style={{ display: 'block' }}
            >
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
              <path fill="none" d="M0 0h48v48H0z" />
            </svg>
          </div>
          <span className="gsi-material-button-contents font-semibold text-slate-800">
            {isSigningIn ? 'Connecting...' : 'Sign in with Google'}
          </span>
        </div>
      </button>

      {errorMsg && (
        <div className="absolute top-full right-0 mt-2 p-2 bg-rose-950 border border-rose-500/40 text-rose-300 text-[11px] rounded-lg shadow-xl w-60 z-50">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
