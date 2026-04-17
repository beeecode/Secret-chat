import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

export function useTypingIndicator(currentUser: string) {
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const clearTypingIntervals = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return;

    const channel = supabase.channel('typing_indicators', {
      config: {
        broadcast: { ack: false },
      },
    });

    channel
      .on('broadcast', { event: 'typing' }, (payload) => {
        const username = payload.payload?.username;
        if (!username || username === currentUser) return;

        setTypingUsers((prev) => {
          if (!prev.includes(username)) {
            return [...prev, username];
          }
          return prev;
        });

        if (clearTypingIntervals.current[username]) {
          clearTimeout(clearTypingIntervals.current[username]);
        }
        
        clearTypingIntervals.current[username] = setTimeout(() => {
          setTypingUsers((prev) => prev.filter((user) => user !== username));
          delete clearTypingIntervals.current[username];
        }, 3000);
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      Object.values(clearTypingIntervals.current).forEach(clearTimeout);
    };
  }, [currentUser]);

  const broadcastTyping = useCallback(() => {
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'typing',
        payload: { username: currentUser },
      }).catch((err: any) => console.error("Error broadcasting typing:", err));
    }
  }, [currentUser]);

  return { typingUsers, broadcastTyping };
}
