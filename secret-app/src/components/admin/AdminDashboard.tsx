import { useState, useEffect } from 'react';
import { useAdmin } from '../../hooks/useAdmin';
import { supabase } from '../../lib/supabase';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const { generatePass, getActivePasses, revokePass, fetchSecurityAlerts } = useAdmin();
  const [activePasses, setActivePasses] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [targetUsername, setTargetUsername] = useState('');
  const [newPass, setNewPass] = useState<string | null>(null);
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
     loadData();
     
     if (import.meta.env.VITE_SUPABASE_URL) {
       const presenceChannel = supabase.channel('global_presence', {
         config: { presence: { key: 'admin_dashboard' } }
       });

       presenceChannel
         .on('presence', { event: 'sync' }, () => {
           const state = presenceChannel.presenceState();
           let users: string[] = [];
           Object.keys(state).forEach(key => {
             const userList = state[key] as any[];
             userList.forEach(u => users.push(u.username));
           });
           setOnlineUsers([...new Set(users.filter(Boolean))]);
           setOnlineCount(users.length);
         })
         .subscribe(async (status) => {
           if (status === 'SUBSCRIBED') {
             await presenceChannel.track({ username: 'Admin_Monitor' });
           }
         });

        // Listen for new alerts
        const alertsSubscription = supabase
          .channel('public:security_alerts')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'security_alerts' }, (payload) => {
            setAlerts(prev => [payload.new, ...prev]);
          })
          .subscribe();
          
         return () => {
           supabase.removeChannel(presenceChannel);
           supabase.removeChannel(alertsSubscription);
         };
     } else {
        setOnlineCount(3);
        setOnlineUsers(['ghost_0x1a', 'cipher_node', 'null_byte (mock)']);
     }
  }, []);

  const loadData = async () => {
    const [passes, securityAlerts] = await Promise.all([
      getActivePasses(),
      fetchSecurityAlerts()
    ]);
    setActivePasses(passes);
    setAlerts(securityAlerts);
  };

  const handleGenerate = async () => {
    if (!targetUsername.trim()) return;
    setGenerating(true);
    try {
      const res = await generatePass(targetUsername.trim());
      setNewPass(res.pass);
      setTargetUsername('');
      await loadData();
    } catch (e) {
      console.error(e);
    }
    setGenerating(false);
  };

  const handleRevoke = async (id: string) => {
    try {
      await revokePass(id);
      await loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const getHoursLeft = (dateString: string) => {
     const diff = new Date(dateString).getTime() - new Date().getTime();
     return Math.max(0, Math.floor(diff / (1000 * 60 * 60)));
  };

  return (
    <div className="flex-1 flex flex-col bg-void text-white p-8 overflow-y-auto w-full h-full">
       <header className="flex items-center justify-between border-b border-border pb-6 mb-8">
         <div>
            <h1 className="text-xl font-bold tracking-wider mb-1">X7 COMMAND CENTER</h1>
            <p className="text-xs text-dim tracking-[0.2em] uppercase">Security Level: Maximum</p>
         </div>
         <button 
           onClick={onLogout}
           className="text-[10px] text-muted hover:text-white uppercase tracking-widest border border-border px-3 py-1.5 transition-colors"
         >
           [ Terminate ]
         </button>
       </header>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Pass Management */}
         <section className="lg:col-span-2 space-y-8">
            <div className="border border-border p-6 bg-abyss relative">
               <h2 className="text-xs text-muted uppercase tracking-widest mb-6">
                 ▶ Access Tokens
               </h2>

               <div className="space-y-4">
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="TARGET USERNAME"
                      value={targetUsername}
                      onChange={(e) => setTargetUsername(e.target.value.toLowerCase())}
                      className="flex-1 bg-surface border border-border px-4 py-2 text-xs text-white placeholder:text-muted focus:outline-none focus:border-white transition-colors"
                    />
                    <button
                      onClick={handleGenerate}
                      disabled={generating || !targetUsername.trim()}
                      className="px-6 py-2 bg-white text-black font-bold text-[10px] uppercase tracking-widest hover:bg-light disabled:opacity-50 transition-colors"
                    >
                      {generating ? '...' : 'Create Account'}
                    </button>
                  </div>

                  {newPass && (
                    <div className="p-4 border border-white bg-white/5 animate-fade-in relative overflow-hidden flex items-center justify-between">
                       <div className="flex flex-col">
                          <span className="text-[10px] text-muted uppercase block leading-none mb-1">Generated 6-Digit Code</span>
                         <span className="text-lg font-mono tracking-[0.2em] font-bold text-white leading-none selection:bg-white selection:text-black">{newPass}</span>
                       </div>
                       <button 
                         onClick={() => {
                           navigator.clipboard.writeText(newPass);
                           const btn = document.getElementById('copy-indicator');
                           if (btn) btn.innerText = '[ COPIED ]';
                           setTimeout(() => { if (btn) btn.innerText = '[ COPY ]'; }, 2000);
                         }}
                         className="text-[10px] text-white bg-white/10 px-3 py-1.5 border border-white/20 hover:bg-white/20 transition-all font-bold tracking-widest uppercase cursor-pointer"
                       >
                         <span id="copy-indicator">[ COPY ]</span>
                       </button>
                    </div>
                  )}
               </div>

               <div className="mt-8">
                  <h3 className="text-[10px] text-dim uppercase tracking-widest mb-4 border-b border-border pb-2">Active Passes</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
                     {activePasses.length === 0 ? (
                       <p className="text-[10px] text-muted italic">No active passes.</p>
                     ) : (
                       activePasses.map(p => (
                         <div key={p.id} className="flex items-center justify-between p-3 border-l-2 border-border-light bg-surface/30 group">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-mono text-smoke font-bold uppercase">{p.username}</span>
                              <span className="text-[10px] text-dim">ACCOUNT ID: {p.username}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[10px] text-green-500 uppercase">
                                STATUS: ACTIVE
                              </span>
                              <button 
                                onClick={() => handleRevoke(p.id)}
                                className="text-[10px] text-red-500 hover:text-red-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                [ Revoke ]
                              </button>
                            </div>
                         </div>
                       ))
                     )}
                  </div>
               </div>
            </div>

            {/* Security Alerts */}
            <div className="border border-red-900/30 p-6 bg-red-950/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 opacity-10">
                 <svg className="w-20 h-20 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 2L1 21h22L12 2zm0 3.45l8.28 14.1H3.72L12 5.45zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z" />
                 </svg>
               </div>
               <h2 className="text-xs text-red-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                 ▶ Security Alerts
               </h2>

               <div className="space-y-3">
                  {alerts.length === 0 ? (
                    <p className="text-[10px] text-muted italic">No anomalies detected.</p>
                  ) : (
                    alerts.map((a, i) => (
                      <div key={i} className="bg-red-950/20 border border-red-900/30 p-3 flex justify-between items-start animate-fade-in">
                        <div>
                          <p className="text-xs text-red-400 font-bold uppercase tracking-wide">⚠ {a.type}</p>
                          <p className="text-[10px] text-smoke mt-1">{a.username}: {a.details}</p>
                        </div>
                        <span className="text-[9px] text-dim uppercase">
                          {new Date(a.detected_at).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  )}
               </div>
            </div>
         </section>

         {/* Presence */}
         <section className="space-y-6">
            <div className="border border-border p-6 bg-abyss sticky top-0">
               <h2 className="text-xs text-muted uppercase tracking-widest mb-6 flex items-center justify-between">
                 <span>▶ Network Presence</span>
                 <span className="flex items-center gap-2">
                   <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-glow" />
                   <span className="text-white font-bold">{onlineCount}</span>
                 </span>
               </h2>

               <div className="space-y-2">
                  {onlineUsers.length === 0 ? (
                    <p className="text-[10px] text-muted italic">Monitoring silence.</p>
                  ) : (
                    onlineUsers.map((u, i) => (
                      <div key={i} className="flex items-center gap-3 py-1.5">
                         <span className="text-[10px] text-dim">{(i+1).toString().padStart(2, '0')}</span>
                         <span className="w-1 h-1 rounded-full bg-white opacity-50" />
                         <span className="text-xs text-smoke font-mono tracking-wide">{u}</span>
                      </div>
                    ))
                  )}
               </div>
            </div>
         </section>
       </div>
    </div>
  );
}
