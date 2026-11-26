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
  
  // Set role-appropriate initial page
  const getInitialPage = () => {
    if (!user) return 'landing';
    if (user.role === 'mentor') return 'mentor-reviews';
    if (user.role === 'admin') return 'admin';
    return 'dashboard';
  };

  const [currentPage, setCurrentPage] = useState<string>(getInitialPage);
  const [activeProjectId, setActiveProjectId] = useState<string>('proj_demo_01');
  const [adminTab, setAdminTab] = useState<'analytics' | 'users' | 'allocations' | 'audit'>('analytics');
  const [mentorTab, setMentorTab] = useState<'submissions' | 'cohort' | 'rubrics'>('submissions');

  // React to user auth state change
  React.useEffect(() => {
    if (user) {
      if (currentPage === 'landing' || currentPage === 'login') {
        if (user.role === 'mentor') setCurrentPage('mentor-reviews');
        else if (user.role === 'admin') setCurrentPage('admin');
        else setCurrentPage('dashboard');
      }
    } else {
      if (currentPage !== 'landing' && currentPage !== 'login') {
        setCurrentPage('landing');
      }
    }
  }, [user]);

  const handleNavigate = (page: string, projectId?: string) => {
    if (projectId) setActiveProjectId(projectId);
    if (page.startsWith('admin:')) {
      const tab = page.split(':')[1] as 'analytics' | 'users' | 'allocations' | 'audit';
      setAdminTab(tab);
      setCurrentPage('admin');
    } else if (page.startsWith('mentor-reviews:')) {
      const tab = page.split(':')[1] as 'submissions' | 'cohort' | 'rubrics';
      setMentorTab(tab);
      setCurrentPage('mentor-reviews');
    } else {
      if (page === 'admin') setAdminTab('analytics');
      if (page === 'mentor-reviews') setMentorTab('submissions');
      setCurrentPage(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSubTab =
    currentPage === 'admin'
      ? adminTab
      : currentPage === 'mentor-reviews'
        ? mentorTab
        : undefined;

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col font-sans selection:bg-[#0071E3]/20 selection:text-[#0071E3]">
      <Navbar onNavigate={handleNavigate} currentPage={currentPage} />

      <div className="flex-1 flex">
        {/* Only show sidebar if authenticated and not on landing / login */}
        {user && currentPage !== 'landing' && currentPage !== 'login' && (
          <Sidebar currentPage={currentPage} activeSubTab={activeSubTab} onNavigate={handleNavigate} />
        )}

        <main className="flex-1 min-w-0">
          {currentPage === 'landing' && <Landing onNavigate={handleNavigate} />}
          {currentPage === 'login' && <Login onNavigate={handleNavigate} />}
          {currentPage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
          {currentPage === 'wizard' && <ProjectWizard onNavigate={handleNavigate} />}
          {currentPage === 'project' && <ProjectWorkspace projectId={activeProjectId} onNavigate={handleNavigate} />}
          {currentPage === 'mentor-reviews' && (
            <MentorDashboard onNavigate={handleNavigate} activeTab={mentorTab} onTabChange={setMentorTab} />
          )}
          {currentPage === 'admin' && (
            <AdminConsole activeTab={adminTab} onTabChange={setAdminTab} />
          )}
        </main>
      </div>
    </div>
  );
};
