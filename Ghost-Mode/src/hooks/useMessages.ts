import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useNotificationSound } from './useNotificationSound';

export type DestructType = 'none' | 'after_read' | '30s' | '5m';

export interface Message {
  id: string;
  sender: string;
  text: string;
  created_at: string;
  destruct_type?: DestructType;
  client_id?: string; // Stable ID for React keys
}

export function useMessages(currentUser: string, sessionStartedAt: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const { playNotification } = useNotificationSound();

  // Load initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
           console.warn("Supabase not configured, bypassing initial load");
           setLoading(false);
           return;
        }

        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .gte('created_at', sessionStartedAt)
          .order('created_at', { ascending: true })
          .limit(100);

        if (error) throw error;
        // Assign client_ids to initial fetch
        const initialized = (data || []).map((m: any) => ({ ...m, client_id: m.id }));
        setMessages(initialized);
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [sessionStartedAt]);

  // Stable refs for values used inside the realtime callback
  // This prevents the channel from tearing down when these change
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;
  const playNotificationRef = useRef(playNotification);
  playNotificationRef.current = playNotification;

  // Subscribe to real-time updates — runs ONCE on mount
  useEffect(() => {
     if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return;

    const channel = supabase
      .channel('realtime-messages')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen for ALL events
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as Message;
            
            setMessages((prev) => {
              // Filter out optimistic messages that match
              const baseFiltered = prev.filter(m => {
                 const isOptimisticMatch = m.client_id?.startsWith('temp-') && 
                                           m.sender.toLowerCase() === newMessage.sender.toLowerCase() &&
                                           m.text.trim() === newMessage.text.trim();
                 return !isOptimisticMatch && m.id !== newMessage.id;
              });

              return [...baseFiltered, { ...newMessage, client_id: newMessage.id }];
            });
            
            if (newMessage.sender !== currentUserRef.current) {
              playNotificationRef.current();
            }
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            setMessages((prev) => prev.filter(m => m.id !== deletedId));
          } else if (payload.eventType === 'UPDATE') {
             const updatedMsg = payload.new as Message;
             setMessages((prev) => prev.map(m => m.id === updatedMsg.id ? { ...updatedMsg, client_id: updatedMsg.id } : m));
          }
        }
      )
      .subscribe((status, err) => {
         if (err) console.error('[Realtime] Subscription error:', err);
         
         if (status === 'CHANNEL_ERROR') {
           // Auto-retry on channel error
           setTimeout(() => {
             supabase.removeChannel(channel);
           }, 3000);
         }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // Empty deps — subscribe ONCE, use refs for dynamic values

  const sendMessage = useCallback(async (text: string, sender: string, destructType: DestructType = 'none') => {
    const optimisticId = `temp-${Date.now()}`;
    const optimisticMessage: Message = {
      id: optimisticId,
      client_id: optimisticId,
      sender,
      text,
      created_at: new Date().toISOString(),
      destruct_type: destructType
    };

    // Show instantly for the sender
    setMessages(prev => [...prev, optimisticMessage]);

    try {
        if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
           console.warn("Supabase not configured, optimistic only");
           return;
        }

      const { error } = await supabase
        .from('messages')
        .insert([{ text, sender, destruct_type: destructType }]);

      if (error) {
        // Remove optimistic message if insert failed
        setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
        throw error;
      };
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove optimistic message if caught error
      setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
    }
  }, []);

  const deleteMessage = useCallback(async (id: string) => {
    try {
      if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
        setMessages(prev => prev.filter(m => m.id !== id));
        return;
      }

      await supabase.from('messages').delete().eq('id', id);
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  }, []);

  return { messages, sendMessage, deleteMessage, loading };
}
