import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import MessageInput from './MessageInput';
import ReauthModal from './ReauthModal';
import { useMessages } from '../hooks/useMessages';
import { useTypingIndicator } from '../hooks/useTypingIndicator';
import type { UserSession } from '../hooks/useSession';

interface ChatScreenProps {
  session: UserSession;
  onLogout: () => void;
}

export default function ChatScreen({ session, onLogout }: ChatScreenProps) {
  const { username, sessionStartedAt, pass: expectedPass } = session;
  const [isLocked, setIsLocked] = useState(false);
  const [isInvisible, setIsInvisible] = useState(false);
  
  useEffect(() => {
    const handleVisibilityChange = () => {
      // Lock if the document becomes hidden (tab switch, minimize, focus loss)
      if (document.visibilityState === 'hidden') {
        setIsLocked(true);
      }
    };

    const handleBlur = () => {
      // Also lock on window blur for maximum security
      setIsLocked(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    if (import.meta.env.VITE_SUPABASE_URL) {
      import('../lib/supabase').then(({ supabase }) => {
        const presenceChannel = supabase.channel('global_presence', {
          config: { presence: { key: username } }
        });
        
        presenceChannel.subscribe(async (status) => {
          if (status === 'SUBSCRIBED' && !isInvisible) {
            await presenceChannel.track({ username: username });
          }
        });

        return () => {
          supabase.removeChannel(presenceChannel);
        };
      });
    }
  }, [username, isInvisible]);

  const { messages, sendMessage, deleteMessage, loading } = useMessages(username, sessionStartedAt);
  const { typingUsers, broadcastTyping } = useTypingIndicator(username);

  return (
    <div id="app-shell" className="flex h-screen w-screen overflow-hidden bg-void relative">
      {/* Re-auth Overlay */}
      {isLocked && (
        <ReauthModal 
          expectedPass={expectedPass} 
          onUnlock={() => setIsLocked(false)} 
        />
      )}

      {/* Main Chat Interface */}
      <div className={`flex-1 flex overflow-hidden transition-all duration-300 ${isLocked ? 'blur-2xl opacity-50' : 'blur-0 opacity-100'}`}>
        <Sidebar 
          currentUser={username} 
          isInvisible={isInvisible}
          setIsInvisible={setIsInvisible}
          onLogout={onLogout}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <ChatArea 
             messages={messages} 
             typingUsers={typingUsers} 
             loading={loading}
             currentUser={username}
             onDeleteMessage={deleteMessage}
          />
          <MessageInput 
             onSendMessage={(text, destructType) => sendMessage(text, username, destructType)}
             onTyping={broadcastTyping}
          />
        </div>
      </div>
    </div>
  );
}
