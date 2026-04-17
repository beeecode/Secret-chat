import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface UserSession {
  username: string;
  pass: string;
  expiresAt: string;
  sessionStartedAt: string;
  fingerprint: string;
}

const getDeviceFingerprint = () => {
  const data = {
    ua: navigator.userAgent,
    res: `${window.screen.width}x${window.screen.height}`,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    lang: navigator.language
  };
  // Base64 is sufficient for a silent fingerprint identity
  return btoa(JSON.stringify(data));
};

export function useSession() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('secret_chat_session');
    if (stored) {
      try {
        const parsed: UserSession = JSON.parse(stored);
        if (new Date(parsed.expiresAt) > new Date()) {
          setSession(parsed);
        } else {
          localStorage.removeItem('secret_chat_session');
        }
      } catch (e) {}
    }
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    if (!session) return;
    
    // Check if pass was revoked (standard check)
    const checkRevocation = async () => {
      if (!import.meta.env.VITE_SUPABASE_URL) return;
      const { data } = await supabase
        .from('admin_passes')
        .select('is_revoked')
        .eq('pass_hash', session.pass)
        .single();
      
      if (data?.is_revoked) {
        logout();
      }
    };

    const revocationInterval = setInterval(checkRevocation, 30000); // Check every 30s
    
    const timeUntilExpiry = new Date(session.expiresAt).getTime() - new Date().getTime();
    if (timeUntilExpiry <= 0) {
      // With persistent accounts (100yr expiry), this should effectively never trigger
      // but we keep the logic for safety.
      logout();
      return;
    }

    let timeout: ReturnType<typeof setTimeout> | undefined;
    if (timeUntilExpiry <= 2147483647) {
      timeout = setTimeout(() => {
        logout();
      }, timeUntilExpiry);
    }

    return () => {
      if (timeout) clearTimeout(timeout);
      clearInterval(revocationInterval);
    };
  }, [session]);

  const login = async (username: string, pass: string): Promise<boolean> => {
    const fingerprint = getDeviceFingerprint();

    if (!import.meta.env.VITE_SUPABASE_URL) {
      const mockSession: UserSession = {
        username,
        pass,
        expiresAt: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString(), // 100 years
        sessionStartedAt: new Date().toISOString(),
        fingerprint
      };
      setSession(mockSession);
      localStorage.setItem('secret_chat_session', JSON.stringify(mockSession));
      return true;
    }

    // Per-user pass check
    const { data, error } = await supabase
      .from('admin_passes')
      .select('expires_at, is_revoked, stored_fingerprint')
      .eq('pass_hash', pass)
      .eq('username', username) // Must match specific username
      .single();

    if (error || !data || data.is_revoked) {
      return false;
    }

    // New Device Alert logic
    if (data.stored_fingerprint && data.stored_fingerprint !== fingerprint) {
      await supabase.from('security_alerts').insert([{
        username,
        type: 'UNRECOGNIZED_DEVICE',
        details: 'Login from different fingerprint detected',
        detected_at: new Date().toISOString()
      }]);
    } else if (!data.stored_fingerprint) {
      // Register the first fingerprint used
      await supabase.from('admin_passes').update({ stored_fingerprint: fingerprint }).eq('pass_hash', pass);
    }

    const newSession: UserSession = {
      username,
      pass,
      expiresAt: data.expires_at,
      sessionStartedAt: new Date().toISOString(),
      fingerprint
    };
    
    setSession(newSession);
    localStorage.setItem('secret_chat_session', JSON.stringify(newSession));
    return true;
  };

  const logout = () => {
    setSession(null);
    localStorage.removeItem('secret_chat_session');
  };

  return { session, login, logout, isInitializing };
}
