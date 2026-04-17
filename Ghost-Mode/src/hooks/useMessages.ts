import { useState, useEffect, useCallback } from 'react';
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

  // Subscribe to real-time updates
  useEffect(() => {
     if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return;

    const channel = supabase
      .channel('public:messages')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen for ALL events
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          console.debug('[Realtime] Incoming payload:', payload);

          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as Message;
            
            setMessages((prev) => {
              // 1. Filter out ANY optimistic message that matches this sender/text
              // We do this to ensure no duplicates happen if the sync is slightly off
              const baseFiltered = prev.filter(m => {
                 const isOptimisticMatch = m.client_id?.startsWith('temp-') && 
                                           m.sender.toLowerCase() === newMessage.sender.toLowerCase() &&
                                           m.text.trim() === newMessage.text.trim();
                 return !isOptimisticMatch && m.id !== newMessage.id;
              });

              // 2. Add the real message
              console.debug(`[Realtime] Syncing message from ${newMessage.sender}`);
              return [...baseFiltered, { ...newMessage, client_id: newMessage.id }];
            });
            
            if (newMessage.sender !== currentUser) {
              playNotification();
            }
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            console.debug(`[Realtime] Deleting message ${deletedId}`);
            setMessages((prev) => prev.filter(m => m.id !== deletedId));
          } else if (payload.eventType === 'UPDATE') {
             const updatedMsg = payload.new as Message;
             setMessages((prev) => prev.map(m => m.id === updatedMsg.id ? { ...updatedMsg, client_id: updatedMsg.id } : m));
          }
        }
      )
      .subscribe((status, err) => {
         console.debug('[Realtime] Subscription status:', status);
         if (err) console.error('[Realtime] Subscription error:', err);
         
         if (status === 'CHANNEL_ERROR') {
           console.error('[Realtime] Fatal error: Could not connect to Supabase Realtime. Check if Realtime is enabled for the "messages" table.');
         }
         if (status === 'TIMED_OUT') {
           console.warn('[Realtime] Connection timed out. Retrying...');
         }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, playNotification]);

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
