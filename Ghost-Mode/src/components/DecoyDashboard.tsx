import { useState, useRef } from 'react';

const DECOY_DATA = [
  { id: 'PRJ-402', name: 'Logistics Optimization Layer', lead: 'Sarah Jenkins', status: 'In Progress', lastSync: '2m ago' },
  { id: 'PRJ-409', name: 'Internal Audit Framework', lead: 'Marcus Chen', status: 'Completed', lastSync: '1h ago' },
  { id: 'PRJ-412', name: 'Legacy Migration - Phase 3', lead: 'Elena Rodriguez', status: 'Review', lastSync: '15m ago' },
  { id: 'PRJ-415', name: 'API Gateway Rate Limiting', lead: 'David Smith', status: 'Delayed', lastSync: '4m ago' },
  { id: 'PRJ-420', name: 'Cloud Infrastructure Audit', lead: 'James Wilson', status: 'In Progress', lastSync: '32m ago' },
  { id: 'PRJ-422', name: 'Identity Provider Sync', lead: 'Lisa Wong', status: 'Scheduled', lastSync: '2h ago' },
];

interface DecoyDashboardProps {
  onSecretTrigger?: () => void;
}

export default function DecoyDashboard({ onSecretTrigger }: DecoyDashboardProps) {
  const [tapCount, setTapCount] = useState(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoTap = () => {
    setTapCount(prev => {
      const nextCount = prev + 1;
      if (nextCount >= 5 && onSecretTrigger) {
        onSecretTrigger();
        return 0; // reset
      }
      return nextCount;
    });

    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      setTapCount(0); // reset if they don't tap fast enough
    }, 1000);
  };

  return (
    <div className="flex h-screen w-screen bg-gray-100 text-gray-800 font-sans overflow-hidden select-none">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-gray-300 flex flex-col border-r border-gray-800">
        <div 
          className="p-6 border-b border-gray-800 flex items-center gap-3 select-none"
          onClick={handleLogoTap}
          onTouchStart={handleLogoTap} // Add explicit touch for better iOS responsiveness
        >
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-lg">O</div>
          <span className="font-semibold text-white tracking-tight">OpsDesk v2.1</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {['Dashboard', 'Analytics', 'Reports', 'Team Tasks', 'Project Board', 'Settings'].map((item, i) => (
            <div 
              key={item} 
              className={`px-3 py-2 text-sm rounded cursor-default ${i === 0 ? 'bg-gray-800 text-white font-medium' : 'hover:bg-gray-800/50'}`}
            >
              {item}
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800 text-[10px] uppercase tracking-widest text-gray-500">
          Internal Use Only
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white shadow-inner">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Project Overview</h1>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded uppercase border border-gray-200">
              Region: EMEA
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-8 h-8 rounded-full bg-gray-200 border border-gray-300"></div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-8 space-y-6 overflow-y-auto">
          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-6">
            {[
              { label: 'Active Projects', value: '14' },
              { label: 'Resources Assigned', value: '42' },
              { label: 'System Health', value: '99.9%' },
              { label: 'Incidents (Open)', value: '0' },
            ].map(stat => (
              <div key={stat.label} className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-gray-900 tracking-tighter">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Data Table */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-[10px] uppercase tracking-widest text-gray-500 font-bold border-b border-gray-200">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Project Name</th>
                  <th className="px-6 py-4">Lead</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 italic font-medium">
                {DECOY_DATA.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-xs font-mono text-gray-400">{row.id}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-700">{row.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.lead}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        row.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
                        row.status === 'Delayed' ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">{row.lastSync}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
