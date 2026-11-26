import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FolderKanban, 
  FolderPlus, 
  GraduationCap, 
  Shield, 
  CheckCircle2,
  Users,
  Activity,
  FileText,
  FileCheck
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  activeSubTab?: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, activeSubTab, onNavigate }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <aside className="w-64 bg-white sm:bg-[#FBFBFD] border-r border-black/[0.06] min-h-[calc(100vh-3.5rem)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-6">
        
        {/* Role Identity Tag */}
        <div className="px-3 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.06]">
          <div className="text-[10px] uppercase font-semibold text-[#86868B] tracking-wider">
            Role
          </div>
          <div className="text-xs font-semibold text-[#1D1D1F] mt-0.5">
            {user.role === 'student' && 'Student Author'}
            {user.role === 'mentor' && 'Faculty Advisor'}
            {user.role === 'admin' && 'Academic Dean / Admin'}
          </div>
        </div>

        {/* STUDENT NAVIGATION */}
        {user.role === 'student' && (
          <div>
            <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider px-3 mb-2">
              Thesis Studio
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'dashboard'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FolderKanban className={`w-4 h-4 ${currentPage === 'dashboard' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>My Projects</span>
              </button>

              <button
                onClick={() => onNavigate('wizard')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'wizard'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FolderPlus className={`w-4 h-4 ${currentPage === 'wizard' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>New Project Proposal</span>
              </button>

              <button
                onClick={() => onNavigate('project')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'project'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FileText className={`w-4 h-4 ${currentPage === 'project' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Thesis Workspace</span>
              </button>
            </nav>
          </div>
        )}

        {/* FACULTY ADVISOR NAVIGATION */}
        {user.role === 'mentor' && (
          <div>
            <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider px-3 mb-2">
              Advisor Studio
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onNavigate('mentor-reviews:submissions')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'mentor-reviews' && (!activeSubTab || activeSubTab === 'submissions')
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${currentPage === 'mentor-reviews' && (!activeSubTab || activeSubTab === 'submissions') ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Review Studio</span>
              </button>

              <button
                onClick={() => onNavigate('mentor-reviews:cohort')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'mentor-reviews' && activeSubTab === 'cohort'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Users className={`w-4 h-4 ${currentPage === 'mentor-reviews' && activeSubTab === 'cohort' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Supervised Cohort</span>
              </button>

              <button
                onClick={() => onNavigate('project')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'project'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FileCheck className={`w-4 h-4 ${currentPage === 'project' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Student Submissions</span>
              </button>
            </nav>
          </div>
        )}

        {/* ADMINISTRATOR NAVIGATION */}
        {user.role === 'admin' && (
          <div>
            <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider px-3 mb-2">
              Administration
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onNavigate('admin:analytics')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'admin' && (!activeSubTab || activeSubTab === 'analytics')
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Shield className={`w-4 h-4 ${currentPage === 'admin' && (!activeSubTab || activeSubTab === 'analytics') ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Command Center</span>
              </button>

              <button
                onClick={() => onNavigate('admin:users')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'admin' && activeSubTab === 'users'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Users className={`w-4 h-4 ${currentPage === 'admin' && activeSubTab === 'users' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>User Directory</span>
              </button>

              <button
                onClick={() => onNavigate('admin:allocations')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'admin' && activeSubTab === 'allocations'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <GraduationCap className={`w-4 h-4 ${currentPage === 'admin' && activeSubTab === 'allocations' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Advisor Allocations</span>
              </button>

              <button
                onClick={() => onNavigate('admin:audit')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'admin' && activeSubTab === 'audit'
                    ? 'bg-[#1D1D1F] text-white font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Activity className={`w-4 h-4 ${currentPage === 'admin' && activeSubTab === 'audit' ? 'text-white' : 'text-[#6E6E73]'}`} />
                <span>Audit Logs</span>
              </button>
            </nav>
          </div>
        )}

      </div>

      {/* Clean Footer */}
      <div className="pt-3 border-t border-black/[0.06] text-[11px] text-[#AEAEB2] flex items-center justify-between px-1">
        <span>Project</span>
        <span className="text-[10px] text-[#86868B] capitalize">{user.role}</span>
      </div>
    </aside>
  );
};
