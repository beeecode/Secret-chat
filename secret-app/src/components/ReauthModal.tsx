import { useState, useEffect } from 'react';

interface ReauthModalProps {
  expectedPass: string;
  onUnlock: () => void;
}

export default function ReauthModal({ expectedPass, onUnlock }: ReauthModalProps) {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);

  // Auto-focus the input on mount
  useEffect(() => {
    const input = document.getElementById('reauth-pass-input');
    if (input) input.focus();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setPass(val);
    setError(false);

    // Instant validation if it reaches 10 digits
    if (val.length === 10) {
      if (val === expectedPass) {
        onUnlock();
      } else {
        setError(true);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass === expectedPass) {
      onUnlock();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-void/40 backdrop-blur-xl animate-fade-in">
      <div className="w-full max-w-sm border border-border bg-abyss p-8 shadow-2xl animate-pulse-glow">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-white text-[10px] font-semibold tracking-widest uppercase">
            ▸ Security Locked
          </span>
        </div>

        <p className="text-white/60 text-[11px] mb-8 leading-relaxed tracking-tight">
          System integrity check required. Enter your pass to continue.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[9px] text-muted uppercase tracking-[0.3em]">
              Access Code
            </label>
            <input
              id="reauth-pass-input"
              type="password"
              maxLength={10}
              value={pass}
              onChange={handleInputChange}
              placeholder="••••••••••"
              className="w-full bg-surface border border-border p-3 text-sm text-white focus:border-white focus:outline-none transition-all tracking-[0.5em] text-center"
              autoComplete="off"
            />
          </div>

          {error && (
            <div className="text-red-500 text-[9px] uppercase tracking-widest animate-blink bg-red-950/10 border border-red-900/30 p-2 text-center">
              Invalid code. Access denied.
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
             <span className="text-[9px] text-muted/50 uppercase tracking-tighter">
                Tab switch detected
             </span>
             <button
               type="submit"
               className="text-[10px] text-white/40 hover:text-white uppercase tracking-widest transition-colors font-medium"
             >
               Verify _
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}
