import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Compass, 
  FolderPlus, 
  GraduationCap, 
  Shield, 
  CheckCircle2
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <aside className="w-60 bg-white sm:bg-[#FBFBFD] border-r border-black/[0.06] min-h-[calc(100vh-3.5rem)] p-4 flex flex-col justify-between">
      <div className="space-y-6">
        
        {/* Navigation Menu */}
        <div>
          <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider px-3 mb-2">
            Workspace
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
              <Compass className={`w-4 h-4 ${currentPage === 'dashboard' ? 'text-white' : 'text-[#0071E3]'}`} />
              <span>Dashboard</span>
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
              <span>New Project</span>
            </button>

            {user.role === 'mentor' && (
              <button
                onClick={() => onNavigate('mentor-reviews')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'mentor-reviews'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <GraduationCap className={`w-4 h-4 ${currentPage === 'mentor-reviews' ? 'text-white' : 'text-[#5856D6]'}`} />
                <span>Advisor Reviews</span>
              </button>
            )}

            {user.role === 'admin' && (
              <button
                onClick={() => onNavigate('admin')}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  currentPage === 'admin'
                    ? 'bg-[#0071E3] text-white shadow-sm font-semibold'
                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                }`}
              >
                <Shield className={`w-4 h-4 ${currentPage === 'admin' ? 'text-white' : 'text-[#AF52DE]'}`} />
                <span>Administration</span>
              </button>
            )}
          </nav>
        </div>

      </div>

      {/* Clean Footer */}
      <div className="pt-3 border-t border-black/[0.06] text-[11px] text-[#AEAEB2] flex items-center justify-between px-1">
        <span>Project</span>
      </div>
    </aside>
  );
};
