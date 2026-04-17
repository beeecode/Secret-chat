import { useState, useEffect } from 'react';

interface AdminLoginProps {
  onSuccess: () => void;
  lockedUntil: Date | null;
  verifyAnswers: (q1: string, q2: string, q3: string) => Promise<boolean>;
}

export default function AdminLogin({ onSuccess, lockedUntil, verifyAnswers }: AdminLoginProps) {
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');
  const [q3, setQ3] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!lockedUntil) return;
    const interval = setInterval(() => {
      const now = new Date();
      if (now >= lockedUntil) {
        setTimeLeft('');
        clearInterval(interval);
      } else {
        const diff = Math.floor((lockedUntil.getTime() - now.getTime()) / 1000);
        const mins = Math.floor(diff / 60);
        const secs = diff % 60;
        setTimeLeft(`${mins}m ${secs}s`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedUntil]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockedUntil && new Date() < lockedUntil) return;
    setLoading(true);
    setError(false);
    
    // Simulate slight delay for security feel
    await new Promise(res => setTimeout(res, 600));
    const isCorrect = await verifyAnswers(q1, q2, q3);
    
    if (isCorrect) {
      onSuccess();
    } else {
      setError(true);
      setQ1(''); setQ2(''); setQ3('');
    }
    setLoading(false);
  };

  const isLocked = lockedUntil && new Date() < lockedUntil;

  return (
    <div className="flex-1 flex items-center justify-center bg-void p-6 relative">
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(transparent_50%,rgba(255,255,255,1)_50%)] bg-[length:100%_4px] z-10" />
      
      <div className="w-full max-w-md border border-border bg-abyss p-8 relative z-20">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-white text-sm font-semibold tracking-wider uppercase">
            ▸ Admin Authorization
          </span>
        </div>

        {isLocked ? (
          <div className="space-y-4 border border-red-900/30 bg-red-950/10 p-4">
            <p className="text-red-500 text-xs tracking-widest uppercase animate-pulse">
               ERROR: SYSTEM LOCKED
            </p>
            <p className="text-dim text-[11px] tracking-wide">
              MAXIMUM ATTEMPTS REACHED.
            </p>
            <div className="pt-2 border-t border-red-900/30 flex items-center gap-2">
               <span className="text-red-500 text-[10px] uppercase tracking-wider">Timeout:</span>
               <span className="text-white tabular-nums text-sm">{timeLeft}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="space-y-4">
                <div className="space-y-2">
                   <label className="block text-[10px] text-muted uppercase tracking-widest">
                     Q1: Root Directory Name
                   </label>
                   <input
                     type="text"
                     value={q1}
                     onChange={e => setQ1(e.target.value)}
                     className="w-full bg-surface border border-border p-2 text-xs text-white focus:border-white focus:outline-none transition-colors"
                     autoComplete="off"
                     spellCheck="false"
                   />
                </div>
                <div className="space-y-2">
                   <label className="block text-[10px] text-muted uppercase tracking-widest">
                     Q2: Foundation Year
                   </label>
                   <input
                     type="password"
                     value={q2}
                     onChange={e => setQ2(e.target.value)}
                     className="w-full bg-surface border border-border p-2 text-xs text-white focus:border-white focus:outline-none transition-colors"
                   />
                </div>
                <div className="space-y-2">
                   <label className="block text-[10px] text-muted uppercase tracking-widest">
                     Q3: Override Protocol
                   </label>
                   <input
                     type="password"
                     value={q3}
                     onChange={e => setQ3(e.target.value)}
                     className="w-full bg-surface border border-border p-2 text-xs text-white focus:border-white focus:outline-none transition-colors"
                   />
                </div>
             </div>

             {error && (
                <p className="text-red-500 text-[10px] uppercase tracking-widest animate-blink">
                   Authentication failed. Event logged.
                </p>
             )}

             <button
               type="submit"
               disabled={loading || !q1 || !q2 || !q3}
               className="w-full bg-white text-black text-[10px] uppercase tracking-widest py-3 font-bold hover:bg-light disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               {loading ? 'Verifying...' : '[ Initialize Session ]'}
             </button>
          </form>
        )}
      </div>
    </div>
  );
}
