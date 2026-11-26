import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Project, Artefact } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Users, 
  FileText, 
  Send, 
  Award, 
  BookOpen,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

interface MentorDashboardProps {
  onNavigate: (page: string, projectId?: string) => void;
}

export const MentorDashboard: React.FC<MentorDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [artefactsByProject, setArtefactsByProject] = useState<Record<string, Artefact[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'submissions' | 'cohort' | 'rubrics'>('submissions');

  // Fast Grading Modal State
  const [selectedArtefact, setSelectedArtefact] = useState<Artefact | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [decision, setDecision] = useState<'approved' | 'changes_requested' | 'reviewed'>('approved');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getProjects();
      const projectList = res.projects || [];
      setProjects(projectList);

      // Load artefacts for each project to identify pending submissions
      const artsMap: Record<string, Artefact[]> = {};
      for (const p of projectList) {
        try {
          const artRes = await api.getArtefacts(p.id);
          artsMap[p.id] = artRes.artefacts || [];
        } catch {
          artsMap[p.id] = [];
        }
      }
      setArtefactsByProject(artsMap);
    } catch (err) {
      console.error('Failed to load mentor projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute metrics
  const totalSupervised = projects.length;
  const allArtefacts = Object.values(artefactsByProject).flat();
  const pendingReviewsCount = allArtefacts.filter(a => a.status === 'under_review').length;
  const approvedCount = allArtefacts.filter(a => a.status === 'approved').length;
  const changesRequestedCount = allArtefacts.filter(a => a.status === 'changes_requested').length;

  const handleOpenReview = (p: Project, a: Artefact) => {
    setSelectedProject(p);
    setSelectedArtefact(a);
    setDecision('approved');
    setFeedbackNote('');
    setReviewSuccess(false);
  };

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArtefact || !feedbackNote.trim()) return;

    setSubmittingReview(true);
    try {
      await api.postReviewDecision(selectedArtefact.id, {
        comment: feedbackNote.trim(),
        decision
      });
      setReviewSuccess(true);
      setTimeout(() => {
        setSelectedArtefact(null);
        loadData();
      }, 1000);
    } catch (err) {
      console.error('Review failed:', err);
      alert('Failed to submit evaluation.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Advisor Header Card */}
      <div className="apple-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 bg-gradient-to-r from-white via-white to-blue-50/30">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-[11px] font-semibold text-[#0071E3] uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            <span>Faculty Office • {user?.department || 'Department of Software Systems'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">
            Advisor Review Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#86868B] max-w-2xl leading-relaxed">
            Evaluate student milestone deliverables, provide feedback on SRS documents, and certify technical readiness for committee defense.
          </p>
        </div>

        <div className="flex items-center space-x-3 self-start md:self-auto">
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50 flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Advisory Mode Active</span>
          </span>
        </div>
      </div>

      {/* Advisor KPI Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Pending Evaluations</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {pendingReviewsCount}
          </div>
          <div className="text-[11px] text-amber-600 font-medium">
            Requires advisor sign-off
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Supervised Advisees</span>
            <Users className="w-4 h-4 text-[#0071E3]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {totalSupervised}
          </div>
          <div className="text-[11px] text-[#86868B]">
            Active student projects
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Approved Deliverables</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {approvedCount}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">
            Cleared for next milestone
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Revisions Advised</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {changesRequestedCount}
          </div>
          <div className="text-[11px] text-[#86868B]">
            Returned for student rework
          </div>
        </div>

      </div>

      {/* Studio Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-black/[0.08] pb-1">
        <button
          onClick={() => setActiveTab('submissions')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 ${
            activeTab === 'submissions'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Evaluation Queue ({pendingReviewsCount})</span>
        </button>

        <button
          onClick={() => setActiveTab('cohort')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 ${
            activeTab === 'cohort'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Supervised Student Cohort ({totalSupervised})</span>
        </button>

        <button
          onClick={() => setActiveTab('rubrics')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 ${
            activeTab === 'rubrics'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Academic Rubrics & Standards</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: EVALUATION QUEUE
         ======================================================== */}
      {activeTab === 'submissions' && (
        <div className="apple-card overflow-hidden">
          <div className="p-5 border-b border-black/[0.06] text-xs font-semibold text-[#86868B] uppercase tracking-wider flex items-center justify-between">
            <span>Student Deliverables Awaiting Evaluation</span>
            <span className="text-[11px] font-normal text-[#86868B]">Formal Academic Review Workflow</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-[#86868B]">Loading evaluation queue...</div>
          ) : projects.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#86868B]">No projects assigned to your supervision.</div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {projects.map(p => {
                const projectArtefacts = artefactsByProject[p.id] || [];
                return (
                  <div key={p.id} className="p-6 hover:bg-[#FAFAFC] transition-colors space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-3">
                          <span className="font-bold text-base text-[#1D1D1F]">{p.title}</span>
                          <StatusBadge status={p.status} />
                        </div>
                        <div className="text-xs text-[#86868B] mt-1 flex items-center space-x-3">
                          <span>Student: <strong className="text-[#1D1D1F] font-semibold">{p.owner_name}</strong></span>
                          <span>•</span>
                          <span>Domain: {p.domain}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onNavigate('project', p.id)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-black/[0.05] hover:bg-black/[0.08] text-[#1D1D1F] text-xs font-semibold rounded-lg transition-colors self-start sm:self-auto"
                      >
                        <span>Open Workspace</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#86868B]" />
                      </button>
                    </div>

                    {/* Artefacts list for this project */}
                    <div className="bg-[#F5F5F7] rounded-xl p-4 space-y-3">
                      <div className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">
                        Submitted Milestones & Documentation
                      </div>

                      {projectArtefacts.length === 0 ? (
                        <div className="text-xs text-[#86868B]">No artefacts submitted yet.</div>
                      ) : (
                        <div className="space-y-2">
                          {projectArtefacts.map(art => (
                            <div key={art.id} className="bg-white p-4 rounded-xl border border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <FileText className="w-4 h-4 text-[#0071E3]" />
                                  <span className="font-semibold text-xs text-[#1D1D1F]">{art.title}</span>
                                  <span className="text-[10px] text-[#86868B] bg-black/[0.04] px-1.5 py-0.5 rounded">v{art.current_version}</span>
                                  <StatusBadge status={art.status} />
                                </div>
                                <div className="text-[11px] text-[#86868B]">
                                  Deliverable Type: <span className="uppercase font-medium text-[#1D1D1F]">{art.type}</span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleOpenReview(p, art)}
                                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-lg shadow-sm transition-all self-start sm:self-auto"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Record Evaluation</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 2: SUPERVISED STUDENT COHORT
         ======================================================== */}
      {activeTab === 'cohort' && (
        <div className="apple-card overflow-hidden">
          <div className="p-5 border-b border-black/[0.06] flex items-center justify-between">
            <h2 className="font-semibold text-sm text-[#1D1D1F]">Supervised Student Roster (Academic Cohort)</h2>
            <span className="text-xs text-[#86868B]">{projects.length} Registered Students</span>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {projects.map((p, idx) => (
              <div key={p.id} className="p-5 hover:bg-[#FAFAFC] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-[#0071E3] flex items-center justify-center font-bold text-sm shrink-0">
                    {p.owner_name?.charAt(0) || 'S'}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-[#1D1D1F]">{p.owner_name}</span>
                      <span className="text-[10px] bg-black/[0.05] text-[#86868B] px-2 py-0.5 rounded-full font-medium">Candidate #{idx + 1}</span>
                    </div>
                    <div className="text-xs text-[#86868B]">{p.title}</div>
                    <div className="text-[11px] text-[#86868B]">Domain: {p.domain}</div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 self-start md:self-auto">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-semibold text-[#1D1D1F]">Supervised Status</div>
                    <div className="text-[11px] text-emerald-600 font-medium">In Good Standing</div>
                  </div>

                  <button
                    onClick={() => onNavigate('project', p.id)}
                    className="inline-flex items-center space-x-1 px-4 py-2 bg-[#1D1D1F] hover:bg-black text-white text-xs font-semibold rounded-xl transition-all shadow-sm"
                  >
                    <span>Inspect Project</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: ACADEMIC RUBRICS & STANDARDS
         ======================================================== */}
      {activeTab === 'rubrics' && (
        <div className="apple-card p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-bold text-lg text-[#1D1D1F]">University Capstone Evaluation Rubrics</h2>
            <p className="text-xs text-[#86868B] mt-0.5">Standardized assessment criteria aligned with ABET and university requirements.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#F5F5F7] border border-black/[0.04] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1D1D1F]">Criterion 1: Formulation & Feasibility</span>
                <span className="text-xs font-semibold text-[#0071E3] bg-[#0071E3]/10 px-2 py-0.5 rounded-full">20% Weight</span>
              </div>
              <p className="text-xs text-[#86868B] leading-relaxed">
                Clarity of research question, relevance to field, rigorous literature review baseline, dataset availability, and scope feasibility.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F7] border border-black/[0.04] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1D1D1F]">Criterion 2: Technical Architecture & SRS</span>
                <span className="text-xs font-semibold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">30% Weight</span>
              </div>
              <p className="text-xs text-[#86868B] leading-relaxed">
                Precision of functional & non-functional requirements, edge/cloud architecture, data schemas, security, and exception handling.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F7] border border-black/[0.04] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1D1D1F]">Criterion 3: Implementation & Empirical Benchmarks</span>
                <span className="text-xs font-semibold text-[#5856D6] bg-[#5856D6]/10 px-2 py-0.5 rounded-full">30% Weight</span>
              </div>
              <p className="text-xs text-[#86868B] leading-relaxed">
                Code quality, reproducibility, quantitative benchmarking (e.g. latency, F1-score, memory footprint), and deployment pipeline.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F5F7] border border-black/[0.04] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1D1D1F]">Criterion 4: Documentation & Committee Defense</span>
                <span className="text-xs font-semibold text-[#FF9500] bg-[#FF9500]/10 px-2 py-0.5 rounded-full">20% Weight</span>
              </div>
              <p className="text-xs text-[#86868B] leading-relaxed">
                Completeness of final thesis manuscript, citations, defense oral presentation, and ability to defend architectural trade-offs.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          FAST EVALUATION MODAL / DRAWER
         ======================================================== */}
      {selectedArtefact && selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-black/[0.06] animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#0071E3] uppercase tracking-wider">Faculty Evaluation</span>
                <h3 className="text-lg font-bold text-[#1D1D1F] mt-0.5">{selectedArtefact.title}</h3>
                <p className="text-xs text-[#86868B]">Author: {selectedProject.owner_name} • {selectedProject.title}</p>
              </div>

              <button
                onClick={() => setSelectedArtefact(null)}
                className="text-[#86868B] hover:text-[#1D1D1F] text-xs font-bold p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {reviewSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-sm text-emerald-900">Evaluation Recorded</h4>
                <p className="text-xs text-emerald-700">Official feedback and status update have been dispatched to the candidate.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitEvaluation} className="space-y-4">
                
                {/* Decision Radio Selector */}
                <div>
                  <label className="block text-xs font-bold text-[#1D1D1F] mb-2">Advisory Decision</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDecision('approved')}
                      className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                        decision === 'approved'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                          : 'border-black/[0.08] hover:bg-black/[0.02] text-[#1D1D1F]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                      <span>Approved</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision('changes_requested')}
                      className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                        decision === 'changes_requested'
                          ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-500/20'
                          : 'border-black/[0.08] hover:bg-black/[0.02] text-[#1D1D1F]'
                      }`}
                    >
                      <AlertCircle className="w-4 h-4 mx-auto mb-1 text-amber-600" />
                      <span>Revisions</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecision('reviewed')}
                      className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                        decision === 'reviewed'
                          ? 'border-blue-500 bg-blue-50 text-blue-800 ring-2 ring-blue-500/20'
                          : 'border-black/[0.08] hover:bg-black/[0.02] text-[#1D1D1F]'
                      }`}
                    >
                      <FileText className="w-4 h-4 mx-auto mb-1 text-blue-600" />
                      <span>Advisory Notes</span>
                    </button>
                  </div>
                </div>

                {/* Faculty Feedback Notes */}
                <div>
                  <label className="block text-xs font-bold text-[#1D1D1F] mb-1">
                    Formal Review Comments & Recommendations
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    className="w-full p-3 text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 resize-none"
                  />
                </div>

                <div className="flex items-center justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedArtefact(null)}
                    className="px-4 py-2 text-xs font-semibold text-[#86868B] hover:text-[#1D1D1F] rounded-xl"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Post Official Evaluation'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
