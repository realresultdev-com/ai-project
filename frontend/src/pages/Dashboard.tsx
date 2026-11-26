import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { Project, ProjectStats } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { 
  FolderPlus, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string, projectId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallStats, setOverallStats] = useState<ProjectStats>({
    total_tasks: 0,
    done_tasks: 0,
    in_progress_tasks: 0,
    blocked_tasks: 0,
    todo_tasks: 0,
    overdue_tasks: 0,
    total_milestones: 0,
    total_artefacts: 0,
    progress_percent: 0
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getProjects();
      setProjects(res.projects || []);

      if (res.projects && res.projects.length > 0) {
        const statsRes = await api.getProjectStats(res.projects[0].id);
        if (statsRes.stats) {
          setOverallStats(statsRes.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Apple Studio Header Card */}
      <div className="apple-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {user?.role === 'student' ? `Welcome back, ${user?.name.split(' ')[0]}` :
             user?.role === 'mentor' ? `Faculty Office • ${user?.name}` :
             `Administration • ${user?.name}`}
          </h1>
          <p className="text-xs sm:text-sm text-[#86868B] max-w-2xl leading-relaxed">
            {user?.role === 'mentor' 
              ? 'Review pending student milestone submissions, inspect SRS drafts, and record evaluation feedback.' 
              : 'Track your 14-week project milestones, prepare defense materials, and review faculty guidance notes.'}
          </p>
        </div>

        <div className="flex items-center space-x-3 self-start md:self-auto">
          {user?.role === 'student' && (
            <button
              onClick={() => onNavigate('wizard')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs rounded-xl shadow-sm transition-all active:scale-[0.98]"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          )}

          {user?.role === 'mentor' && (
            <button
              onClick={() => onNavigate('mentor-reviews')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs rounded-xl shadow-sm transition-all active:scale-[0.98]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Advisor Review Studio</span>
            </button>
          )}

          {user?.role === 'admin' && (
            <button
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-[#AF52DE] hover:bg-[#9E3ED1] text-white font-semibold text-xs rounded-xl shadow-sm transition-all active:scale-[0.98]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Institutional Console</span>
            </button>
          )}
        </div>
      </div>

      {/* Apple Stat Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Active Projects</span>
            <Layers className="w-4 h-4 text-[#0071E3]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {projects.length}
          </div>
          <div className="text-[11px] text-[#86868B]">
            Under academic evaluation
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Sprint Tasks</span>
            <Calendar className="w-4 h-4 text-[#5856D6]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {overallStats.total_tasks}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">
            {overallStats.done_tasks} completed
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Milestones</span>
            <CheckCircle2 className="w-4 h-4 text-[#34C759]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {overallStats.total_milestones || 4}
          </div>
          <div className="text-[11px] text-[#86868B]">
            Sequential 14-week path
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Overall Progress</span>
            <Clock className="w-4 h-4 text-[#FF9500]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {overallStats.progress_percent}%
          </div>
          {/* Apple Progress Bar */}
          <div className="w-full bg-[#F5F5F7] h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#0071E3] h-full rounded-full transition-all"
              style={{ width: `${overallStats.progress_percent || 35}%` }}
            />
          </div>
        </div>

      </div>

      {/* Projects List Card */}
      <div className="apple-card overflow-hidden">
        <div className="p-5 border-b border-black/[0.06] flex items-center justify-between">
          <h2 className="font-semibold text-sm text-[#1D1D1F]">Your Projects</h2>
          <span className="text-xs text-[#86868B]">{projects.length} Registered</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-[#86868B]">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <p className="text-sm text-[#86868B]">No projects in your workspace yet.</p>
            <button
              onClick={() => onNavigate('wizard')}
              className="px-4 py-2 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-xl transition-all"
            >
              Start Your First Project
            </button>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {projects.map((proj) => (
              <div 
                key={proj.id} 
                onClick={() => onNavigate('project', proj.id)}
                className="p-5 hover:bg-[#FAFAFC] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-base text-[#1D1D1F] hover:text-[#0071E3] transition-colors">
                      {proj.title}
                    </span>
                    <StatusBadge status={proj.status} />
                  </div>
                  <p className="text-xs text-[#86868B] line-clamp-1 max-w-3xl">
                    {proj.problem_statement || proj.description || 'Final year engineering capstone project.'}
                  </p>
                  <div className="flex items-center space-x-3 text-[11px] text-[#86868B]">
                    <span>Domain: <strong className="text-[#1D1D1F] font-medium">{proj.domain}</strong></span>
                    <span>•</span>
                    <span>Author: {proj.owner_name}</span>
                    {proj.mentor_name && (
                      <>
                        <span>•</span>
                        <span>Advisor: {proj.mentor_name}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs font-semibold text-[#0071E3] self-end sm:self-center">
                  <span>Open Workspace</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
