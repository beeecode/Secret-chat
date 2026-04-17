const users = [
  { id: 1, name: 'ghost_0x1a', status: 'online' },
  { id: 2, name: 'cipher_node', status: 'online' },
  { id: 3, name: 'null_byte', status: 'online' },
  { id: 4, name: 'dark_relay', status: 'away' },
  { id: 5, name: 'phantom_v', status: 'away' },
  { id: 6, name: 'void_runner', status: 'offline' },
  { id: 7, name: 'bit_shade', status: 'offline' },
  { id: 8, name: 'echo_zero', status: 'offline' },
];

function StatusDot({ status }: { status: string }) {
  const dotClass =
    status === 'online'
      ? 'bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)]'
      : status === 'away'
        ? 'bg-dim'
        : 'bg-muted';

  return (
    <span
      className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`}
    />
  );
}

export default function Sidebar({ 
  currentUser, 
  isInvisible, 
  setIsInvisible, 
  onLogout 
}: { 
  currentUser: string, 
  isInvisible: boolean, 
  setIsInvisible: (v: boolean) => void,
  onLogout?: () => void 
}) {
  return (
    <aside
      id="sidebar"
      className="w-60 flex-shrink-0 border-r border-border bg-abyss flex flex-col h-full z-10"
    >
      {/* ── Header ──────────────────────────────── */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-white text-sm font-semibold tracking-wider uppercase">
            ▸ GHOST MODE
          </span>
        </div>
        <p className="text-ghost text-[11px] tracking-wide">
          encrypted · peer-to-peer
        </p>
      </div>

      {/* ── User Status Section ─────────────────── */}
      <div className="px-4 py-3 border-b border-border flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isInvisible ? 'bg-muted' : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]'}`} />
          <span className="text-[11px] text-smoke tracking-widest uppercase truncate min-w-0 flex-1">
            {currentUser} {isInvisible && '(hidden)'}
          </span>
        </div>
        
        {/* Invisible Mode Toggle */}
        <button 
          onClick={() => setIsInvisible(!isInvisible)}
          className={`flex items-center justify-between px-2 py-1.5 border transition-all duration-300 group ${isInvisible ? 'border-white/20 bg-white/5' : 'border-border hover:border-border-light'}`}
        >
          <span className={`text-[9px] uppercase tracking-widest transition-colors ${isInvisible ? 'text-white' : 'text-dim group-hover:text-ghost'}`}>
            Invisible Mode
          </span>
          <div className={`w-6 h-3 border relative transition-colors ${isInvisible ? 'border-white' : 'border-border'}`}>
            <div className={`absolute top-0 bottom-0 w-2.5 transition-all duration-300 ${isInvisible ? 'right-0 bg-white' : 'left-0 bg-dim'}`} />
          </div>
        </button>
      </div>

      {/* ── Online Users ────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-4 pb-2">
          <span className="text-[10px] text-dim tracking-[0.2em] uppercase font-medium">
            ── session
          </span>
        </div>
        <ul className="space-y-0.5 px-2">
            <li className="group flex items-center gap-2.5 px-2 py-1.5 rounded cursor-default">
              <span className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)]" />
              <span className="text-xs tracking-wide text-light">Connected</span>
            </li>
        </ul>
      </div>

      {/* ── Footer ──────────────────────────────── */}
      <div className="px-4 py-3 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted tracking-widest">
            v0.1.0-alpha
          </span>
          {onLogout && (
            <button
              onClick={onLogout}
              className="text-[10px] text-dim tracking-wider uppercase cursor-pointer
                         transition-all duration-200
                         hover:text-white hover:underline underline-offset-4"
            >
              [disconnect]
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
