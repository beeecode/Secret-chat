import { useState, useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useAdmin() {
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);

  const fetchLockStatus = useCallback(async () => {
    if (!import.meta.env.VITE_SUPABASE_URL) return;
    const { data } = await supabase.from('admin_config').select('locked_until, failed_attempts').eq('id', 1).single();
    if (data?.locked_until) {
      const lockDate = new Date(data.locked_until);
      if (lockDate > new Date()) {
        setLockedUntil(lockDate);
      } else {
        setLockedUntil(null);
      }
    }
  }, []);

  useEffect(() => {
    fetchLockStatus();
  }, [fetchLockStatus]);

  const verifyAnswers = async (q1: string, q2: string, q3: string) => {
    if (!import.meta.env.VITE_SUPABASE_URL) return true; // Bypass for offline local UI testing

    await fetchLockStatus();
    if (lockedUntil && lockedUntil > new Date()) return false;

    const { data } = await supabase.from('admin_config').select('*').eq('id', 1).single();
    if (!data) return false;

    const normalize = (v: string) => v.toLowerCase().trim();
    const isQ1Correct = normalize(q1) === data.q1_hash;
    const isQ2Correct = normalize(q2) === data.q2_hash;
    const isQ3Correct = normalize(q3) === data.q3_hash;

    if (isQ1Correct && isQ2Correct && isQ3Correct) {
      await supabase.from('admin_config').update({ failed_attempts: 0, locked_until: null }).eq('id', 1);
      return true;
    } else {
      const newFails = (data.failed_attempts || 0) + 1;
      const updates: any = { failed_attempts: newFails };
      
      if (newFails >= 3) {
        const lockoutTime = new Date();
        lockoutTime.setMinutes(lockoutTime.getMinutes() + 15);
        updates.locked_until = lockoutTime.toISOString();
        setLockedUntil(lockoutTime);
      }
      
      await supabase.from('admin_config').update(updates).eq('id', 1);
      return false;
    }
  };

  const generatePass = async (username: string) => {
    const newPass = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit numeric
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 100); // Permanent (100 years)

    if (import.meta.env.VITE_SUPABASE_URL) {
      const { error } = await supabase.from('admin_passes').insert([
        { 
          pass_hash: newPass, 
          username: username, // Link to specific user
          expires_at: expiresAt.toISOString(),
          is_revoked: false
        }
      ]);
      if (error) throw error;
    }
    return { pass: newPass, expiresAt };
  };

  const revokePass = async (id: string) => {
    if (!import.meta.env.VITE_SUPABASE_URL) return;
    const { error } = await supabase
      .from('admin_passes')
      .update({ is_revoked: true })
      .eq('id', id);
    if (error) throw error;
  };

  const getActivePasses = async () => {
    if (!import.meta.env.VITE_SUPABASE_URL) return [];
    
    const { data } = await supabase
      .from('admin_passes')
      .select('*')
      .eq('is_revoked', false) // Only show non-revoked
      .gt('expires_at', new Date().toISOString())
      .order('expires_at', { ascending: false });
    return data || [];
  };

  const fetchSecurityAlerts = async () => {
    if (!import.meta.env.VITE_SUPABASE_URL) return [];
    
    const { data } = await supabase
      .from('security_alerts')
      .select('*')
      .order('detected_at', { ascending: false });
    return data || [];
  };

  return { lockedUntil, verifyAnswers, generatePass, getActivePasses, revokePass, fetchSecurityAlerts };
}
