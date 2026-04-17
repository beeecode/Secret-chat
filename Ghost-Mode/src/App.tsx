import { useEffect, useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ChatScreen from './components/ChatScreen';
import UserLogin from './components/UserLogin';
import AdminRouting from './components/admin/AdminRouting';
import DecoyDashboard from './components/DecoyDashboard';
import WatermarkOverlay from './components/WatermarkOverlay';
import { useSession } from './hooks/useSession';
import { useNotificationSound } from './hooks/useNotificationSound';
import type { UserSession } from './hooks/useSession';

interface ProtectedChatProps {
  session: UserSession | null;
  login: (username: string, pass: string) => Promise<boolean>;
  logout: () => void;
  isInitializing: boolean;
}

function ProtectedChat({ session, login, logout, isInitializing }: ProtectedChatProps) {
  if (isInitializing) {
    return <div className="h-screen w-screen bg-void" />;
  }

  if (!session) {
    return <UserLogin onLogin={login} />;
  }

  return <ChatScreen session={session} onLogout={logout} />;
}

export default function App() {
  const [isDecoyVisible, setIsDecoyVisible] = useState(true);
  const { session, login, logout, isInitializing } = useSession();
  const { unlockAudio } = useNotificationSound();
  
  // Audio Unlocker: Browsers block sound until a user interaction occurs
  useEffect(() => {
    const handleFirstClick = () => {
      unlockAudio();
      window.removeEventListener('click', handleFirstClick);
    };
    window.addEventListener('click', handleFirstClick);
    return () => window.removeEventListener('click', handleFirstClick);
  }, [unlockAudio]);

  const handlePanic = useCallback(() => {
    // 1. Wipe session from memory and logout
    logout();
    
    // 2. Switch to fake dashboard immediately
    setIsDecoyVisible(true);
    
    // 3. Clear the browser tab title back to the fake name
    document.title = 'OpsDesk v2.1';
    
    // 4. Remove any stored data from localStorage or sessionStorage
    localStorage.clear();
    sessionStorage.clear();
    
    // Note: The logout() above already clears 'secret_chat_session', 
    // but clear() is more aggressive as requested.
  }, [logout]);

  // Anti-Forensics: Console Neutralization
  useEffect(() => {
    // ONLY neutralize console in production. This allows debugging during development.
    if (import.meta.env.PROD) {
      const noop = () => {};
      console.log = noop;
      console.warn = noop;
      console.error = noop;
      console.info = noop;
      console.debug = noop;
    }
  }, []);

  // Anti-Forensics: DevTools Detection
  useEffect(() => {
    const threshold = 160;
    const checkDevTools = () => {
      // ONLY trigger panic in production. This allows development with DevTools open.
      if (import.meta.env.DEV) return;

      const widthDiff = window.outerWidth - window.innerWidth > threshold;
      const heightDiff = window.outerHeight - window.innerHeight > threshold;
      
      if (widthDiff || heightDiff) {
        handlePanic();
      }
    };

    const interval = setInterval(checkDevTools, 1000);
    window.addEventListener('resize', checkDevTools);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', checkDevTools);
    };
  }, [handlePanic]);

  // Anti-Forensics: Global Protections
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key?.toLowerCase();
      if (!key) return;

      // Block Select All (Ctrl + A)
      if (e.ctrlKey && key === 'a') {
        e.preventDefault();
        e.stopPropagation();
      }

      // Secret Reveal Shortcut: Ctrl + Shift + Q
      else if (e.ctrlKey && e.shiftKey && key === 'q') {
        e.preventDefault();
        e.stopPropagation();
        setIsDecoyVisible(prev => !prev);
      }

      // Panic Button Shortcut: Ctrl + Shift + X
      else if (e.ctrlKey && e.shiftKey && key === 'x') {
        e.preventDefault();
        e.stopPropagation();
        handlePanic();
      }

      // Decoy Trigger: Escape (Emergency hide)
      else if (e.key === 'Escape' && !isDecoyVisible) {
        e.preventDefault();
        e.stopPropagation();
        setIsDecoyVisible(true);
      }
    };

    // Use capture phase (true) to intercept events before child components
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [isDecoyVisible, handlePanic]);

  // Handle tab title synchronization
  useEffect(() => {
    if (isDecoyVisible) {
      document.title = 'OpsDesk v2.1';
    } else {
      document.title = 'GHOST MODE';
    }
  }, [isDecoyVisible]);

  return (
    <div id="app-root" className="h-screen w-screen overflow-hidden relative">
      {/* Anti-Forensics: Fingerprinting Overlay (Invisible unless screen-grabbed and enhanced) */}
      {!isDecoyVisible && session && (
        <WatermarkOverlay sessionId={session.pass.substring(0, 10)} />
      )}

      {/* Invisible Panic Trigger Zone (Bottom Right Corner) - Absolute Top Layer */}
      <div 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handlePanic();
        }}
        className="fixed bottom-0 right-0 w-[10px] h-[10px] z-[10000] cursor-default opacity-0 pointer-events-auto"
        title="[System Status]"
      />

      {isDecoyVisible ? (
        <DecoyDashboard onSecretTrigger={() => setIsDecoyVisible(false)} />
      ) : (
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <ProtectedChat 
                session={session} 
                login={login} 
                logout={logout} 
                isInitializing={isInitializing} 
              />
            } />
            <Route path="/admin-x7/*" element={<AdminRouting />} />
          </Routes>
        </BrowserRouter>
      )}
    </div>
  );
}
