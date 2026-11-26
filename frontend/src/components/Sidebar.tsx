import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FolderKanban, 
  FolderPlus, 
  GraduationCap, 
  Shield, 
  CheckCircle2,
  Users,
  BookOpen,
  Activity,
  Layers,
  FileCheck
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <aside className="w-64 bg-white sm:bg-[#FBFBFD] border-r border-black/[0.06] min-h-[calc(100vh-3.5rem)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-6">
        
        {/* Role Identity Tag */}
        <div className="px-3 py-2.5 rounded-xl bg-black/[0.03] border border-black/[0.04]">
          <div className="text-[10px] uppercase font-semibold text-[#86868B] tracking-wider">
            Active Workspace
          </div>
          <div className="text-xs font-bold text-[#1D1D1F] flex items-center space-x-1.5 mt-0.5">
            {user.role === 'student' && <span className="text-[#0071E3]">● Student Author</span>}
            {user.role === 'mentor' && <span className="text-[#34C759]">● Faculty Advisor</span>}
            {user.role === 'admin' && <span className="text-[#AF52DE]">● Academic Dean / Admin</span>}
          </div>
        </div>

        {/* ========================================================
            STUDENT NAVIGATION
           ======================================================== */}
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
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FolderKanban className={`w-4 h-4 ${currentPage === 'dashboard' ? 'text-white' : 'text-[#0071E3]'}`} />
                <span>My Projects</span>
              </button>

              <button
                onClick={() => onNavigate('wizard')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'wizard'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FolderPlus className={`w-4 h-4 ${currentPage === 'wizard' ? 'text-white' : 'text-[#34C759]'}`} />
                <span>New Project Proposal</span>
              </button>

              <button
                onClick={() => onNavigate('project')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'project'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Layers className={`w-4 h-4 ${currentPage === 'project' ? 'text-white' : 'text-[#5856D6]'}`} />
                <span>Thesis Workspace</span>
              </button>
            </nav>
          </div>
        )}

        {/* ========================================================
            FACULTY ADVISOR NAVIGATION
           ======================================================== */}
        {user.role === 'mentor' && (
          <div>
            <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider px-3 mb-2">
              Advisor Studio
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onNavigate('mentor-reviews')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'mentor-reviews'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${currentPage === 'mentor-reviews' ? 'text-white' : 'text-[#34C759]'}`} />
                <span>Review Studio</span>
              </button>

              <button
                onClick={() => onNavigate('mentor-reviews')}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04] transition-all"
              >
                <Users className="w-4 h-4 text-[#0071E3]" />
                <span>Supervised Cohort</span>
              </button>

              <button
                onClick={() => onNavigate('project')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'project'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <FileCheck className={`w-4 h-4 ${currentPage === 'project' ? 'text-white' : 'text-[#5856D6]'}`} />
                <span>Student Submissions</span>
              </button>
            </nav>
          </div>
        )}

        {/* ========================================================
            ADMINISTRATOR NAVIGATION
           ======================================================== */}
        {user.role === 'admin' && (
          <div>
            <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider px-3 mb-2">
              Institutional Admin
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onNavigate('admin')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'admin'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Shield className={`w-4 h-4 ${currentPage === 'admin' ? 'text-white' : 'text-[#AF52DE]'}`} />
                <span>Command Center</span>
              </button>

              <button
                onClick={() => onNavigate('admin')}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04] transition-all"
              >
                <Users className="w-4 h-4 text-[#0071E3]" />
                <span>User Directory</span>
              </button>

              <button
                onClick={() => onNavigate('admin')}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04] transition-all"
              >
                <GraduationCap className="w-4 h-4 text-[#34C759]" />
                <span>Advisor Allocations</span>
              </button>

              <button
                onClick={() => onNavigate('admin')}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04] transition-all"
              >
                <Activity className="w-4 h-4 text-[#FF9500]" />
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
