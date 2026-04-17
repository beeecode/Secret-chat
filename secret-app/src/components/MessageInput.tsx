import { useState } from 'react';
import type { DestructType } from '../hooks/useMessages';

interface MessageInputProps {
  onSendMessage: (text: string, destructType: DestructType) => void;
  onTyping: () => void;
}

export default function MessageInput({ onSendMessage, onTyping }: MessageInputProps) {
  const [text, setText] = useState('');
  const [destructType, setDestructType] = useState<DestructType>('none');

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (text.trim()) {
      onSendMessage(text.trim(), destructType);
      setText('');
      setDestructType('none'); // Reset after send
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  const timerOptions: { type: DestructType; icon: string; title: string }[] = [
    { type: 'none', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6', title: 'Permanent' },
    { type: 'after_read', icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z', title: 'Destroy after read' },
    { type: '30s', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', title: '30 Seconds' },
    { type: '5m', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', title: '5 Minutes' },
  ];

  return (
    <footer id="message-input-bar" className="border-t border-border bg-abyss">
      <div className="flex items-center px-4 py-3 gap-3">
        <span className="text-dim text-sm flex-shrink-0 select-none">▸</span>
        <div className="flex-1 relative">
          <input
            id="message-input"
            type="password"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              onTyping();
            }}
            onKeyDown={handleKeyDown}
            placeholder="type a message..."
            autoComplete="off"
            className="w-full bg-surface border border-border rounded px-3 py-2 text-xs text-white placeholder:text-muted tracking-wide outline-none transition-all duration-300 focus:border-border-light focus:shadow-[0_0_12px_rgba(255,255,255,0.04)] hover:border-border-light cursor-text"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted animate-blink text-sm pointer-events-none">
            ▍
          </span>
        </div>
        
        {/* Timer Selection */}
        <div className="flex items-center gap-1.5 px-1">
          {timerOptions.map((opt) => (
            <button
              key={opt.type}
              onClick={() => setDestructType(opt.type)}
              title={opt.title}
              className={`p-1.5 rounded transition-all duration-200 cursor-pointer ${
                destructType === opt.type 
                ? 'text-white bg-white/10 shadow-[0_0_8px_rgba(255,255,255,0.1)]' 
                : 'text-dim hover:text-ghost hover:bg-white/5'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={opt.icon} />
              </svg>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button id="send-btn" onClick={handleSubmit} className="text-[10px] text-dim tracking-widest uppercase px-3 py-1.5 border border-border rounded cursor-pointer transition-all duration-200 hover:text-white hover:border-white/20 hover:shadow-[0_0_12px_rgba(255,255,255,0.06)] active:scale-[0.97]">
            [send]
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between px-4 py-1.5 border-t border-border/50 bg-void">
        <div className="flex items-center gap-3">
          <span className="text-[9px] text-muted tracking-[0.15em]">E2E ENCRYPTED</span>
          <span className="text-[9px] text-muted">│</span>
          <span className="text-[9px] text-muted tracking-[0.15em]">DESTRUCT: {destructType.toUpperCase()}</span>
          <span className="text-[9px] text-muted">│</span>
          <span className="text-[9px] text-muted tracking-[0.15em]">PEERS: 3</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)] animate-pulse-glow" />
          <span className="text-[9px] text-dim tracking-[0.15em]">CONNECTED</span>
        </div>
      </div>
    </footer>
  );
}
