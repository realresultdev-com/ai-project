import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Compass, 
  LogOut, 
  Bell,
  Layers
} from 'lucide-react';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
  const { user, logout, unreadCount } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full apple-glass transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => {
            if (!user) {
              onNavigate('landing');
            } else if (user.role === 'mentor') {
              onNavigate('mentor-reviews');
            } else if (user.role === 'admin') {
              onNavigate('admin');
            } else {
              onNavigate('dashboard');
            }
          }}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1D1D1F] text-white flex items-center justify-center shadow-apple-sm transition-transform group-hover:scale-105">
            <Layers className="w-4 h-4 text-[#0071E3]" />
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-base text-[#1D1D1F] tracking-tight">
              Project
            </span>
          </div>
        </div>

        {/* User / Actions */}
        {user ? (
          <div className="flex items-center space-x-3">
            
            {/* Notification Bell */}
            <button 
              onClick={() => onNavigate('dashboard')}
              className="relative p-2 text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04] rounded-full transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#FF3B30] rounded-full ring-2 ring-white" />
              )}
            </button>

            {/* User Profile Pill */}
            <div className="flex items-center space-x-2.5 pl-2 border-l border-black/[0.08]">
              <div className="w-7 h-7 rounded-full bg-[#E5E5EA] text-[#1D1D1F] flex items-center justify-center font-semibold text-xs shadow-apple-sm">
                {user.name.charAt(0)}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-[#1D1D1F] leading-tight">{user.name}</div>
                <div className="text-[11px] text-[#86868B] capitalize">
                  {user.role === 'student' ? 'Student Author' : user.role === 'mentor' ? 'Advisor' : 'Chair'}
                </div>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={() => { logout(); onNavigate('landing'); }}
              className="p-1.5 text-[#86868B] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-lg transition-colors ml-1"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onNavigate('login')}
              className="px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04] rounded-lg transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-lg shadow-sm transition-colors"
            >
              Get Started
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
