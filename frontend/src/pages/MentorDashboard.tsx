import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Project } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { GraduationCap, ChevronRight, CheckCircle2 } from 'lucide-react';

export const MentorDashboard: React.FC<{ onNavigate: (page: string, projectId?: string) => void }> = ({ onNavigate }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getProjects();
        setProjects(res.projects || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="apple-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#1D1D1F] tracking-tight">Advisor Review Studio</h1>
        <p className="text-xs text-[#86868B] mt-1">Evaluate student milestone submissions, inspect SRS revisions, and issue feedback.</p>
      </div>

      <div className="apple-card overflow-hidden">
        <div className="p-5 border-b border-black/[0.06] text-xs font-semibold text-[#86868B] uppercase tracking-wider flex items-center justify-between">
          <span>Assigned Student Projects ({projects.length})</span>
          <span className="text-[11px] font-normal text-[#86868B]">Official Academic Roster</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-[#86868B]">Loading assigned projects...</div>
        ) : projects.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#86868B]">No projects currently assigned.</div>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {projects.map(p => (
              <div key={p.id} className="p-5 hover:bg-[#FAFAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-semibold text-base text-[#1D1D1F]">{p.title}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="text-xs text-[#86868B] flex items-center space-x-3">
                    <span>Author: <strong className="text-[#1D1D1F] font-medium">{p.owner_name}</strong></span>
                    <span>•</span>
                    <span>Domain: {p.domain}</span>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('project', p.id)}
                  className="inline-flex items-center space-x-1 px-4 py-2 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-xl shadow-sm transition-all self-start sm:self-auto"
                >
                  <span>Evaluate Submission</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
