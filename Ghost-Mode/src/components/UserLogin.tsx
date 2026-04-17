import { useState } from 'react';

interface UserLoginProps {
  onLogin: (username: string, pass: string) => Promise<boolean>;
}

export default function UserLogin({ onLogin }: UserLoginProps) {
  const [username, setUsername] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !pass.trim()) return;
    
    setLoading(true);
    setError(false);
    
    const success = await onLogin(username.trim(), pass.trim());
    if (!success) {
      setError(true);
      setPass('');
    }
    
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-void p-6 relative h-full">      
      <div className="w-full max-w-md border border-border bg-abyss p-8 relative z-20">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-white text-sm font-semibold tracking-wider uppercase">
            ▸ System Initialization
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
               <div className="space-y-4">
              <div className="space-y-2">
                 <label className="block text-[10px] text-muted uppercase tracking-widest">
                   Unique ID
                 </label>
                 <input
                   type="text"
                   maxLength={20}
                   value={username}
                   onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase())}
                   placeholder="e.g. ghost_0x1a"
                   className="w-full bg-surface border border-border p-2 text-xs text-white placeholder:text-muted/30 focus:border-white focus:outline-none transition-colors"
                   autoComplete="off"
                   spellCheck="false"
                 />
              </div>
              <div className="space-y-2">
                 <label className="block text-[10px] text-muted uppercase tracking-widest">
                   6-Digit Access Code
                 </label>
                 <input
                   type="password"
                   maxLength={6}
                   value={pass}
                   onChange={e => setPass(e.target.value.replace(/[^0-9]/g, ''))}
                   placeholder="••••••"
                   className="w-full bg-surface border border-border p-2 text-xs text-white focus:border-white focus:outline-none transition-colors tracking-[0.2em]"
                   autoComplete="off"
                 />
              </div>
           </div>

           {error && (
              <p className="text-red-500 text-[10px] uppercase tracking-widest animate-blink bg-red-950/10 border border-red-900/30 p-2 text-center">
                 Access denied. Invalid ID or Code.
              </p>
           )}

           <button
             type="submit"
             disabled={loading || !username || pass.length !== 6}
             className="w-full bg-white text-black text-[10px] uppercase tracking-widest py-3 font-bold hover:bg-light disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
           >
             {loading ? 'Authenticating...' : '[ Connect ]'}
           </button>
        </form>
      </div>
    </div>
  );
}
