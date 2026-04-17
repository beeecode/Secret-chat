import { useState, useEffect, useRef } from 'react';
import type { Message, DestructType } from '../hooks/useMessages';

interface MessageItemProps {
  msg: Message;
  currentUser: string;
  onDelete: (id: string) => void;
  formatTime: (iso?: string) => string;
}

export default function MessageItem({ msg, currentUser, onDelete, formatTime }: MessageItemProps) {
  // Hide all messages by default for maximum privacy (hover to reveal)
  const [isRevealed, setIsRevealed] = useState(false);
  const [progress, setProgress] = useState(100);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const destructType: DestructType = msg.destruct_type || 'none';
  const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Handle Timed Destruction (30s, 5m)
  useEffect(() => {
    if (destructType !== '30s' && destructType !== '5m') return;

    const durationMs = destructType === '30s' ? 30000 : 300000;
    const createdAt = new Date(msg.created_at).getTime();
    
    const updateProgress = () => {
      const now = Date.now();
      const elapsed = now - createdAt;
      const remaining = Math.max(0, durationMs - elapsed);
      const percentage = (remaining / durationMs) * 100;
      
      setProgress(percentage);

      if (remaining <= 0) {
        setIsDeleting(true);
        onDelete(msg.id);
      }
    };

    updateProgress();
    progressIntervalRef.current = setInterval(updateProgress, 100);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [destructType, msg.created_at, msg.id, onDelete]);

  // Handle "After Read" Logic
  const handleMouseLeave = () => {
    setIsRevealed(false);
    
    if (destructType === 'after_read' && !isDeleting) {
      // Start 3s silent countdown
      setIsDeleting(true);
      deleteTimerRef.current = setTimeout(() => {
        onDelete(msg.id);
      }, 3000);
    }
  };

  const handleMouseEnter = () => {
    setIsRevealed(true);
    // If we were about to delete but hovered again? 
    // Usually "after read" is one-shot unhover.
  };

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
    };
  }, []);

  return (
    <div
      className={`animate-fade-in group py-1.5 flex flex-col hover:bg-surface/30 -mx-2 px-2 rounded transition-all duration-300 ${isDeleting ? 'opacity-0 scale-95' : 'opacity-100'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-start gap-0">
        <span className="text-[11px] text-dim w-12 flex-shrink-0 pt-px tabular-nums">
          {formatTime(msg.created_at)}
        </span>
        <span className="text-[11px] text-ghost flex-shrink-0 pr-1">
          {'<'}
        </span>
        <span className="text-xs text-smoke font-medium flex-shrink-0 tracking-wide">
          {msg.sender === currentUser ? `${msg.sender} (you)` : msg.sender}
        </span>
        <span className="text-[11px] text-ghost flex-shrink-0 pl-1 pr-3">
          {'>'}
        </span>
        <div className="flex flex-col relative flex-1 min-w-0">
          <span className={`text-xs text-light leading-relaxed transition-all duration-300 ${isRevealed ? '' : 'blur-[4px] select-none text-transparent'}`}>
            {msg.text}
          </span>
          
          {/* Progress Bar for Timed Messages */}
          {(destructType === '30s' || destructType === '5m') && (
            <div className="absolute -bottom-1 left-0 w-full h-[1px] bg-white/5 overflow-hidden">
              <div 
                className="h-full bg-white/40 transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          
          {/* Type Indicator */}
          {destructType !== 'none' && (
            <span className="absolute -right-4 top-0 opacity-0 group-hover:opacity-40 transition-opacity">
              <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
