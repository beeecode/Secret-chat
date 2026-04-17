import { useEffect, useRef } from 'react';
import type { Message } from '../hooks/useMessages';
import MessageItem from './MessageItem';

interface ChatAreaProps {
  messages: Message[];
  typingUsers: string[];
  loading: boolean;
  currentUser: string;
  onDeleteMessage: (id: string) => void;
}

export default function ChatArea({ messages, typingUsers, loading, currentUser, onDeleteMessage }: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const formatTime = (isoString?: string) => {
     if (!isoString) return '';
     const date = new Date(isoString);
     return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <main
      id="chat-area"
      className="flex-1 flex flex-col h-full bg-void overflow-hidden"
    >
      {/* ── Chat Header ──────────────────────────── */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-abyss/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="text-white text-sm font-medium tracking-wider">
            #general
          </span>
          <span className="text-[10px] text-muted">│</span>
          <span className="text-[11px] text-dim tracking-wide">
            {loading ? 'connecting...' : 'connected'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            id="encrypt-status-btn"
            className="text-[10px] text-dim tracking-widest uppercase cursor-pointer
                       transition-all duration-200
                       hover:text-white hover:underline underline-offset-4"
          >
            [e2e: active]
          </button>
          <button
            id="channel-info-btn"
            className="text-[10px] text-dim tracking-widest uppercase cursor-pointer
                       transition-all duration-200
                       hover:text-white hover:underline underline-offset-4"
          >
            [info]
          </button>
        </div>
      </header>

      {/* ── Messages ─────────────────────────────── */}
      <div
        id="messages-container"
        className="flex-1 overflow-y-auto px-5 py-4 space-y-1"
      >
        <div className="flex items-center gap-3 py-3 select-none">
          <div className="flex-1 h-px bg-border" />
          <span className="text-[10px] text-muted tracking-[0.25em] uppercase">
            session start · today
          </span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {messages.map((msg) => (
          <MessageItem 
            key={msg.client_id || msg.id}
            msg={msg}
            currentUser={currentUser}
            onDelete={onDeleteMessage}
            formatTime={formatTime}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Typing Indicator Area ────────────────── */}
      <div className="px-5 py-1.5 border-t border-border/50 min-h-[36px]">
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted tracking-wider">
              {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing
            </span>
            <span className="text-[10px] text-muted animate-blink">
               (***)
            </span>
          </div>
        )}
      </div>
    </main>
  );
}
