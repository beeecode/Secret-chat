import { useState } from 'react';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import { useAdmin } from '../../hooks/useAdmin';

export default function AdminRouting() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { lockedUntil, verifyAnswers } = useAdmin();

  if (!isAuthenticated) {
    return (
      <div className="h-screen w-screen overflow-hidden flex bg-void text-white font-mono">
        <AdminLogin 
          onSuccess={() => setIsAuthenticated(true)} 
          lockedUntil={lockedUntil} 
          verifyAnswers={verifyAnswers}
        />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-void text-white font-mono">
       <AdminDashboard onLogout={() => setIsAuthenticated(false)} />
    </div>
  );
}
