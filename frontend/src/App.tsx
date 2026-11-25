import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ProjectWizard } from './pages/ProjectWizard';
import { ProjectWorkspace } from './pages/ProjectWorkspace';
import { MentorDashboard } from './pages/MentorDashboard';
import { AdminConsole } from './pages/AdminConsole';

export const App: React.FC = () => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>(() => user ? 'dashboard' : 'landing');
  const [activeProjectId, setActiveProjectId] = useState<string>('proj_demo_01');

  const handleNavigate = (page: string, projectId?: string) => {
    if (projectId) setActiveProjectId(projectId);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col font-sans selection:bg-[#0071E3]/20 selection:text-[#0071E3]">
      <Navbar onNavigate={handleNavigate} currentPage={currentPage} />

      <div className="flex-1 flex">
        {/* Only show sidebar if authenticated and not on landing / login */}
        {user && currentPage !== 'landing' && currentPage !== 'login' && (
          <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
        )}

        <main className="flex-1 min-w-0">
          {currentPage === 'landing' && <Landing onNavigate={handleNavigate} />}
          {currentPage === 'login' && <Login onNavigate={handleNavigate} />}
          {currentPage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
          {currentPage === 'wizard' && <ProjectWizard onNavigate={handleNavigate} />}
          {currentPage === 'project' && <ProjectWorkspace projectId={activeProjectId} onNavigate={handleNavigate} />}
          {currentPage === 'mentor-reviews' && <MentorDashboard onNavigate={handleNavigate} />}
          {currentPage === 'admin' && <AdminConsole />}
        </main>
      </div>
    </div>
  );
};
