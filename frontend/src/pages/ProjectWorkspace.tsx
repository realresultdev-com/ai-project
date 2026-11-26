import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Project, Task, Artefact, Message } from '../types';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Send, 
  FileText, 
  Download, 
  Layers, 
  Calendar, 
  ShieldCheck, 
  Bot, 
  Check, 
  Cpu, 
  UserCheck,
  ChevronRight,
  BookOpen,
  GraduationCap
} from 'lucide-react';

interface ProjectWorkspaceProps {
  projectId: string;
  onNavigate: (page: string) => void;
}

export const ProjectWorkspace: React.FC<ProjectWorkspaceProps> = ({ projectId, onNavigate }) => {
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [artefacts, setArtefacts] = useState<Artefact[]>([]);
  const [selectedArtefact, setSelectedArtefact] = useState<Artefact | null>(null);
  const [artefactContent, setArtefactContent] = useState<string>('');
  const [isEditingArtefact, setIsEditingArtefact] = useState(false);
  const [changeNote, setChangeNote] = useState('');

  // Active Workspace Tab (iOS Segmented Control)
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'mentor' | 'tech' | 'docs' | 'chat' | 'reviews'>('overview');

  // Chat State
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('');

  // Tasks Modal
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [newTaskMilestone, setNewTaskMilestone] = useState('');

  // Mentor Review State
  const [reviewNote, setReviewNote] = useState('');
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [mentorsList, setMentorsList] = useState<any[]>([]);
  const [mentorComment, setMentorComment] = useState('');
  const [mentorDecision, setMentorDecision] = useState<'approved' | 'changes_requested' | 'reviewed'>('approved');

  const [loading, setLoading] = useState(true);

  const loadProjectData = async () => {
    try {
      const [projRes, tasksRes, mileRes, artRes, convRes] = await Promise.all([
        api.getProject(projectId),
        api.getTasks(projectId),
        api.getMilestones(projectId),
        api.getArtefacts(projectId),
        api.getConversations(projectId)
      ]);

      setProject(projRes.project);
      setTasks(tasksRes.tasks || []);
      setMilestones(mileRes.milestones || []);
      setArtefacts(artRes.artefacts || []);
      setConversations(convRes.conversations || []);

      if (convRes.conversations && convRes.conversations.length > 0) {
        setActiveConvId(convRes.conversations[0].id);
        const msgRes = await api.getMessages(convRes.conversations[0].id);
        setChatMessages(msgRes.messages || []);
      }

      if (artRes.artefacts && artRes.artefacts.length > 0) {
        setSelectedArtefact(artRes.artefacts[0]);
        setArtefactContent((artRes.artefacts[0] as any).latest_content || '');
      }

      const mentorsRes = await api.getMentors();
      setMentorsList(mentorsRes.mentors || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  const handleSendMessage = async () => {
    if (!inputMsg.trim() || chatLoading) return;
    const text = inputMsg.trim();
    setInputMsg('');
    setChatLoading(true);

    try {
      let convId = activeConvId;
      if (!convId) {
        const newConv = await api.createConversation(projectId, text.slice(0, 30));
        convId = newConv.conversation.id;
        setActiveConvId(convId);
        setConversations(prev => [newConv.conversation, ...prev]);
      }

      if (!convId) return;

      const tempUserMsg: Message = {
        id: `temp_${Date.now()}`,
        conversation_id: convId,
        role: 'user',
        content: text,
        created_at: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, tempUserMsg]);

      const res = await api.sendMessage(convId, text);
      setChatMessages(prev => [...prev.filter(m => m.id !== tempUserMsg.id), res.user_message, res.assistant_message]);
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await api.createTask(projectId, {
        title: newTaskTitle,
        description: newTaskDesc,
        priority: newTaskPriority,
        milestone_id: newTaskMilestone || undefined
      });
      setShowNewTaskModal(false);
      setNewTaskTitle('');
      setNewTaskDesc('');
      const updated = await api.getTasks(projectId);
      setTasks(updated.tasks || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: any) => {
    try {
      await api.updateTask(taskId, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveArtefact = async () => {
    if (!selectedArtefact) return;
    try {
      const res = await api.updateArtefact(selectedArtefact.id, {
        content: artefactContent,
        change_note: changeNote || 'Updated content from studio editor'
      });
      setIsEditingArtefact(false);
      setChangeNote('');
      setSelectedArtefact(res.artefact);
      loadProjectData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateArtefact = async (type: string) => {
    const titles: Record<string, string> = {
      proposal: 'Formal Capstone Research Proposal',
      srs: 'Software Requirements Specification (SRS)',
      architecture: 'System Architecture Specification',
      test_plan: 'Verification & Empirical Benchmarking Plan',
      report_outline: 'Final Dissertation / Thesis Outline'
    };
    try {
      const res = await api.createArtefact(projectId, {
        title: titles[type] || 'New Academic Artefact',
        type: type as any,
        custom_content: `# ${titles[type]}\n\n## 1. Abstract & Scope\nDrafted for academic evaluation.`
      });
      setArtefacts(prev => [res.artefact, ...prev]);
      setSelectedArtefact(res.artefact);
      setArtefactContent((res.artefact as any).latest_content || '');
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = async (format: 'markdown' | 'html') => {
    if (!selectedArtefact) return;
    try {
      const exported = await api.exportArtefact(selectedArtefact.id, format);
      const blob = new Blob([exported], { type: format === 'html' ? 'text/html' : 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedArtefact.title.replace(/[^a-zA-Z0-9]/g, '_')}.${format === 'html' ? 'html' : 'md'}`;
      a.click();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReview = async () => {
    try {
      await api.submitForReview(projectId, {
        mentor_id: selectedMentorId || project?.mentor_id,
        artefact_id: selectedArtefact?.id,
        note: reviewNote
      });
      alert('Deliverables successfully submitted to your faculty advisor.');
      loadProjectData();
    } catch (err: any) {
      alert(err.message || 'Submission failed');
    }
  };

  const handlePostMentorFeedback = async () => {
    if (!selectedArtefact || !mentorComment.trim()) return;
    try {
      await api.postReviewDecision(selectedArtefact.id, {
        comment: mentorComment,
        decision: mentorDecision
      });
      setMentorComment('');
      alert(`Academic evaluation recorded: ${mentorDecision.replace('_', ' ').toUpperCase()}`);
      loadProjectData();
    } catch (err: any) {
      alert(err.message || 'Evaluation recording failed');
    }
  };

  if (loading || !project) {
    return (
      <div className="p-16 text-center text-xs text-[#86868B] font-medium">
        Loading project workspace...
      </div>
    );
  }

  const parsedStack = project.recommended_stack ? JSON.parse(project.recommended_stack) : null;
  const parsedFeasibility = project.feasibility_data ? JSON.parse(project.feasibility_data) : null;

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Faculty Advisor Evaluation Mode Banner */}
      {(user?.role === 'mentor' || user?.role === 'admin') && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-[#0071E3]/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#0071E3] text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#1D1D1F] flex items-center space-x-2">
                <span>Faculty Evaluation Mode</span>
                <span className="text-[10px] bg-[#0071E3] text-white px-2 py-0.5 rounded-full font-semibold">Supervising Guide</span>
              </div>
              <p className="text-[11px] text-[#86868B] mt-0.5">
                Evaluating candidate deliverable submitted by <strong className="text-[#1D1D1F] font-semibold">{project.owner_name}</strong>. Inspect SRS drafts and record formal milestone decisions.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-auto">
            <button
              onClick={() => setActiveTab('reviews')}
              className="px-4 py-2 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Record Decision</span>
            </button>
          </div>
        </div>
      )}

      {/* Apple Studio Header Card */}
      <div className="apple-card p-6 sm:p-8 space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => {
                  if (user?.role === 'mentor') onNavigate('mentor-reviews');
                  else if (user?.role === 'admin') onNavigate('admin');
                  else onNavigate('dashboard');
                }}
                className="p-1.5 rounded-lg hover:bg-black/[0.04] text-[#86868B] hover:text-[#1D1D1F] transition-colors"
                title="Return"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">
                {project.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#86868B] pl-8">
              <span>Domain: <strong className="text-[#1D1D1F] font-semibold">{project.domain}</strong></span>
              <span>•</span>
              <span>Lead Author: <strong className="text-[#1D1D1F] font-semibold">{project.owner_name}</strong></span>
              {project.mentor_name && (
                <>
                  <span>•</span>
                  <span>Advisor: <strong className="text-[#0071E3] font-semibold">{project.mentor_name}</strong></span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-center">
            <button
              onClick={() => setActiveTab('reviews')}
              className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] text-xs font-semibold border border-black/[0.04] transition-all active:scale-[0.98]"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#0071E3]" />
              <span>Advisor Reviews</span>
            </button>
          </div>
        </div>

        {/* Apple Segmented Control Tab Navigation */}
        <div className="bg-[#767680]/10 p-1 rounded-xl flex flex-wrap items-center gap-1 border border-black/[0.04]">
          {[
            { id: 'overview', label: 'Overview', icon: FileText },
            { id: 'tasks', label: `Milestones & Tasks (${tasks.length})`, icon: Calendar },
            { id: 'mentor', label: 'Feasibility Analysis', icon: ShieldCheck },
            { id: 'tech', label: 'Architecture & Stack', icon: Cpu },
            { id: 'docs', label: `Documentation & SRS (${artefacts.length})`, icon: BookOpen },
            { id: 'chat', label: 'AI Advisor', icon: Bot },
            { id: 'reviews', label: 'Faculty Reviews', icon: UserCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                  active 
                    ? 'bg-white text-[#1D1D1F] font-semibold shadow-apple-segmented' 
                    : 'text-[#86868B] hover:text-[#1D1D1F] font-medium'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#0071E3]' : 'text-[#86868B]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW & OBJECTIVES */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Problem Statement Card */}
            <div className="apple-card p-6 sm:p-7 space-y-3">
              <div>
                <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">
                  Academic Problem Formulation
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#1D1D1F] leading-relaxed whitespace-pre-line">
                {project.problem_statement || project.description || 'No formal problem statement entered yet.'}
              </p>
            </div>

            {/* Objectives Card */}
            <div className="apple-card p-6 sm:p-7 space-y-3">
              <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">
                Research & Engineering Objectives
              </span>
              <div className="text-sm text-[#1D1D1F] space-y-2 whitespace-pre-line bg-[#F5F5F7] p-5 rounded-xl border border-black/[0.04] leading-relaxed">
                {project.objectives || '1. Develop working edge-ready prototype.\n2. Execute empirical benchmarking against published baselines.'}
              </div>
            </div>

            {/* Scope & Exclusions */}
            <div className="apple-card p-6 sm:p-7 space-y-3">
              <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">
                Scope & Operational Boundaries
              </span>
              <p className="text-xs sm:text-sm text-[#86868B] leading-relaxed">
                {project.scope || 'Bounded to final year academic evaluation criteria.'}
              </p>
            </div>

          </div>

          {/* Right Column: Metadata & Advisor Notes */}
          <div className="space-y-6">
            
            <div className="apple-card p-6 space-y-4">
              <h3 className="font-semibold text-sm text-[#1D1D1F] tracking-tight">Project Metadata</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[#86868B] block text-[11px]">Target Stakeholders</span>
                  <p className="font-medium text-[#1D1D1F] mt-0.5">{project.target_users || 'Students & Researchers'}</p>
                </div>
                <div>
                  <span className="text-[#86868B] block text-[11px]">Architecture Bounds</span>
                  <p className="font-medium text-[#1D1D1F] mt-0.5">{project.constraints || 'Serverless Edge Architecture, 14-week lifecycle'}</p>
                </div>
                <div>
                  <span className="text-[#86868B] block text-[11px]">Academic State</span>
                  <div className="mt-1"><StatusBadge status={project.status} /></div>
                </div>
              </div>
            </div>

            {/* Apple Advisor Callout Card */}
            <div className="bg-[#F5F5F7] p-5 rounded-2xl border border-black/[0.06] text-xs space-y-2">
              <div className="font-semibold flex items-center space-x-2 text-[#1D1D1F]">
                <ShieldCheck className="w-4 h-4 text-[#0071E3]" />
                <span>Advisor Defense Guidance</span>
              </div>
              <p className="text-xs text-[#86868B] leading-relaxed">
                "When defending your methodology, clearly delineate your train/validation/test split (e.g. 80/20 stratified). Evaluation committees look for empirical validation and ablation benchmarks."
              </p>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: MILESTONES & KANBAN TASKS */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 apple-card p-5">
            <div>
              <h2 className="font-semibold text-base text-[#1D1D1F]">Capstone Milestone & Task Board</h2>
              <p className="text-xs text-[#86868B]">Track weekly progress and drag tasks through the delivery lifecycle.</p>
            </div>
            <button
              onClick={() => setShowNewTaskModal(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-xl shadow-sm transition-all active:scale-[0.98] self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {/* 4 Apple Columns */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(['todo', 'in_progress', 'blocked', 'done'] as const).map((colStatus) => {
              const colTasks = tasks.filter(t => t.status === colStatus);
              const colConfig: Record<string, { label: string; dot: string }> = {
                todo: { label: 'To Do', dot: 'bg-[#86868B]' },
                in_progress: { label: 'In Progress', dot: 'bg-[#0071E3]' },
                blocked: { label: 'Blocked', dot: 'bg-[#FF3B30]' },
                done: { label: 'Completed', dot: 'bg-[#34C759]' }
              };

              return (
                <div key={colStatus} className="bg-[#F5F5F7] p-3.5 rounded-2xl border border-black/[0.04] flex flex-col space-y-3 min-h-[420px]">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${colConfig[colStatus].dot}`} />
                      <span className="font-semibold text-xs text-[#1D1D1F]">
                        {colConfig[colStatus].label}
                      </span>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white text-[#86868B] shadow-apple-sm">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1 overflow-y-auto">
                    {colTasks.map((t) => (
                      <div
                        key={t.id}
                        className="bg-white p-4 rounded-xl border border-black/[0.06] shadow-apple-sm space-y-2.5 hover:shadow-apple-card transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-xs text-[#1D1D1F] leading-snug">
                            {t.title}
                          </span>
                          <PriorityBadge priority={t.priority} />
                        </div>

                        {t.description && (
                          <p className="text-[11px] text-[#86868B] line-clamp-2 leading-relaxed">
                            {t.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-[11px] text-[#86868B] pt-2 border-t border-black/[0.04]">
                          {t.due_date ? (
                            <span className="flex items-center space-x-1">
                              <Clock className="w-3 h-3 text-[#86868B]" />
                              <span>{t.due_date}</span>
                            </span>
                          ) : <span />}

                          {/* Quick move dropdown */}
                          <select
                            value={t.status}
                            onChange={(e) => handleUpdateTaskStatus(t.id, e.target.value)}
                            className="text-[11px] bg-[#F5F5F7] border border-black/[0.08] rounded-md px-1.5 py-0.5 font-medium text-[#1D1D1F]"
                          >
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="blocked">Blocked</option>
                            <option value="done">Done</option>
                          </select>
                        </div>
                      </div>
                    ))}

                    {colTasks.length === 0 && (
                      <div className="h-28 border border-dashed border-black/[0.1] rounded-xl flex items-center justify-center text-xs text-[#AEAEB2] font-medium">
                        No tasks in lane
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* New Task Modal */}
          {showNewTaskModal && (
            <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-apple-float border border-black/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-base text-[#1D1D1F]">Create Task</h3>
                  <button onClick={() => setShowNewTaskModal(false)} className="text-[#86868B] hover:text-[#1D1D1F] text-sm">✕</button>
                </div>

                <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-medium text-[#1D1D1F] mb-1">Task Title *</label>
                    <input
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#1D1D1F] mb-1">Description & Acceptance Criteria</label>
                    <textarea
                      rows={2}
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-[#1D1D1F] mb-1">Priority</label>
                      <select
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value as any)}
                        className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl bg-white"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-medium text-[#1D1D1F] mb-1">Milestone</label>
                      <select
                        value={newTaskMilestone}
                        onChange={(e) => setNewTaskMilestone(e.target.value)}
                        className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl bg-white"
                      >
                        <option value="">(None)</option>
                        {milestones.map(m => (
                          <option key={m.id} value={m.id}>{m.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewTaskModal(false)}
                      className="px-3.5 py-1.5 text-xs text-[#86868B] hover:text-[#1D1D1F] rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-xl shadow-sm"
                    >
                      Save Task
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FEASIBILITY & DEFENSE CHECKLIST */}
      {activeTab === 'mentor' && (
        <div className="space-y-6">
          <div className="apple-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-lg text-[#1D1D1F]">Academic Feasibility Matrix</h2>
                <p className="text-xs text-[#86868B]">Evaluated against 14-week timeline and undergraduate project criteria.</p>
              </div>
              <span className="text-xs text-[#86868B] font-medium self-start sm:self-auto">
                Score: {parsedFeasibility?.overall_score_out_of_10 || 9}/10
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.04]">
                <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">Estimated Timeline</span>
                <div className="text-2xl font-bold text-[#1D1D1F] mt-1">14 Weeks</div>
                <span className="text-xs text-emerald-600 font-medium">Fits semester schedule</span>
              </div>
              <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.04]">
                <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">Deployment Model</span>
                <div className="text-2xl font-bold text-[#0071E3] mt-1">Edge Serverless</div>
                <span className="text-xs text-[#86868B]">Cloudflare Workers & D1</span>
              </div>
              <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.04]">
                <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">Evaluation Metric</span>
                <div className="text-2xl font-bold text-[#5856D6] mt-1">Macro F1 Score</div>
                <span className="text-xs text-[#86868B]">PlantVillage dataset</span>
              </div>
            </div>
          </div>

          {parsedFeasibility && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="apple-card p-6 space-y-3">
                <span className="text-xs font-semibold text-[#86868B] uppercase tracking-wider block">
                  Prerequisites & Libraries
                </span>
                <ul className="space-y-2 text-xs text-[#1D1D1F]">
                  {parsedFeasibility.skill_prerequisites?.map((s: string, i: number) => (
                    <li key={i} className="flex items-start space-x-2.5">
                      <Check className="w-4 h-4 text-[#34C759] mt-0.5 flex-shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="apple-card p-6 space-y-3">
                <span className="text-xs font-semibold text-[#86868B] uppercase tracking-wider block">
                  Defense Checklist Items
                </span>
                <ul className="space-y-2 text-xs text-[#1D1D1F]">
                  {parsedFeasibility.supervisor_checklist?.map((c: string, i: number) => (
                    <li key={i} className="flex items-start space-x-2.5">
                      <Check className="w-4 h-4 text-[#0071E3] mt-0.5 flex-shrink-0" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          )}
        </div>
      )}

      {/* TAB 4: SYSTEM ARCHITECTURE & TECH STACK */}
      {activeTab === 'tech' && (
        <div className="space-y-6">
          <div className="apple-card p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-semibold text-lg text-[#1D1D1F]">System Architecture & Technology Stack</h2>
              <p className="text-xs text-[#86868B]">Architecture blueprint and component justifications.</p>
            </div>

            {parsedStack && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(parsedStack).map(([layer, info]: any) => {
                  if (typeof info !== 'object' || !info?.name) return null;
                  return (
                    <div key={layer} className="p-4 rounded-xl border border-black/[0.06] bg-[#F5F5F7] space-y-1.5">
                      <div>
                        <span className="font-semibold text-xs uppercase tracking-wider text-[#0071E3]">{layer}</span>
                      </div>
                      <div className="font-semibold text-sm text-[#1D1D1F]">{info.name}</div>
                      <p className="text-xs text-[#86868B] leading-relaxed">{info.rationale}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: DOCUMENTATION & SRS STUDIO */}
      {activeTab === 'docs' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Document List Column */}
          <div className="apple-card p-5 space-y-3">
            <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider block">
              Project Artefacts
            </span>

            <div className="space-y-1.5">
              {artefacts.map((art) => (
                <button
                  key={art.id}
                  onClick={() => {
                    setSelectedArtefact(art);
                    setArtefactContent((art as any).latest_content || '');
                    setIsEditingArtefact(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl text-xs transition-all ${
                    selectedArtefact?.id === art.id
                      ? 'bg-[#0071E3] text-white font-semibold shadow-sm'
                      : 'hover:bg-black/[0.04] text-[#1D1D1F]'
                  }`}
                >
                  <div className="font-medium truncate">{art.title}</div>
                  <div className={`flex items-center justify-between text-[11px] mt-1 ${selectedArtefact?.id === art.id ? 'text-white/80' : 'text-[#86868B]'}`}>
                    <span>v{art.current_version}</span>
                    <span className="capitalize">{art.status}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-black/[0.06] space-y-2">
              <span className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider block">
                Generate Section:
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button onClick={() => handleCreateArtefact('proposal')} className="p-2 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium border border-black/[0.04] transition-colors">
                  + Proposal
                </button>
                <button onClick={() => handleCreateArtefact('srs')} className="p-2 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium border border-black/[0.04] transition-colors">
                  + SRS
                </button>
                <button onClick={() => handleCreateArtefact('architecture')} className="p-2 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium border border-black/[0.04] transition-colors">
                  + Architecture
                </button>
                <button onClick={() => handleCreateArtefact('test_plan')} className="p-2 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-medium border border-black/[0.04] transition-colors">
                  + Test Plan
                </button>
              </div>
            </div>
          </div>

          {/* Document Editor / Viewer */}
          <div className="lg:col-span-3 apple-card p-6 sm:p-7 space-y-5">
            {selectedArtefact ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06]">
                  <div>
                    <h2 className="font-bold text-lg text-[#1D1D1F]">{selectedArtefact.title}</h2>
                    <div className="flex items-center space-x-2 text-xs text-[#86868B] mt-0.5">
                      <span>Revision {selectedArtefact.current_version}</span>
                      <span>•</span>
                      <StatusBadge status={selectedArtefact.status} />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleExport('markdown')}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-black/[0.08] hover:bg-[#F5F5F7] text-[#1D1D1F] text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0071E3]" />
                      <span>Markdown</span>
                    </button>
                    <button
                      onClick={() => handleExport('html')}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-black/[0.08] hover:bg-[#F5F5F7] text-[#1D1D1F] text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0071E3]" />
                      <span>Print / HTML</span>
                    </button>
                    {isEditingArtefact ? (
                      <button
                        onClick={handleSaveArtefact}
                        className="px-3.5 py-1.5 rounded-lg bg-[#34C759] hover:bg-[#2EB04F] text-white text-xs font-semibold shadow-sm transition-all"
                      >
                        Save Revision
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsEditingArtefact(true)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold shadow-sm transition-all"
                      >
                        Edit Document
                      </button>
                    )}
                  </div>
                </div>

                {isEditingArtefact ? (
                  <div className="space-y-3">
                    <textarea
                      rows={18}
                      value={artefactContent}
                      onChange={(e) => setArtefactContent(e.target.value)}
                      className="w-full p-4 font-mono text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 bg-[#F5F5F7] leading-relaxed"
                    />
                    <input
                      type="text"
                      value={changeNote}
                      onChange={(e) => setChangeNote(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#D1D1D6] rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-[#F5F5F7] border border-black/[0.04] max-h-[550px] overflow-y-auto">
                    <pre className="font-sans text-xs sm:text-sm text-[#1D1D1F] whitespace-pre-wrap leading-relaxed">
                      {artefactContent}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <div className="p-16 text-center text-xs text-[#86868B] font-medium">
                Select an artefact from the left column to review or edit.
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 6: AI ADVISOR (iOS-style Chat) */}
      {activeTab === 'chat' && (
        <div className="apple-card overflow-hidden flex flex-col h-[620px]">
          
          <div className="p-4 border-b border-black/[0.06] bg-[#F5F5F7] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0071E3] text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-[#1D1D1F]">AI Research Advisor</h3>
                <p className="text-[11px] text-[#86868B]">Grounded in your project's objectives, dataset, and system architecture</p>
              </div>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-sm text-[#1D1D1F]">What would you like to discuss today?</h4>
                <div className="flex flex-wrap gap-2 max-w-lg justify-center pt-2">
                  {[
                    'Simulate tough viva defense questions about my dataset',
                    'How do I justify SQLite / Cloudflare D1 against PostgreSQL?',
                    'Explain MobileNetV3 inverted residuals concisely',
                    'How should I structure the Literature Review chapter?'
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInputMsg(chip)}
                      className="px-3 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] text-xs transition-colors border border-black/[0.04]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0071E3] text-white rounded-br-xs'
                        : 'bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.04] rounded-bl-xs'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-black/[0.06] text-[10px] text-[#86868B]">
                        Reference: {msg.sources.join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-[#F5F5F7] rounded-2xl px-4 py-2.5 text-xs text-[#86868B] border border-black/[0.04]">
                  Advisor is analyzing your project context...
                </div>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="p-3.5 border-t border-black/[0.06] bg-white flex items-center space-x-2">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
            />
            <button
              onClick={handleSendMessage}
              disabled={chatLoading || !inputMsg.trim()}
              className="p-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-xl disabled:opacity-40 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

      {/* TAB 7: FACULTY REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Submit for Review Box */}
          <div className="apple-card p-6 sm:p-7 space-y-4">
            <div className="flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-[#0071E3]" />
              <h2 className="font-semibold text-base text-[#1D1D1F]">Submit Deliverables for Review</h2>
            </div>
            <p className="text-xs text-[#86868B]">
              Submit code checkpoints and SRS drafts to your assigned advisor for formal evaluation.
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#1D1D1F] mb-1">Select Advisor</label>
                <select
                  value={selectedMentorId || project.mentor_id || ''}
                  onChange={(e) => setSelectedMentorId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl bg-white"
                >
                  <option value="">Choose an Advisor...</option>
                  {mentorsList.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.department || 'Faculty'})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#1D1D1F] mb-1">Submission Notes</label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl"
                />
              </div>

              <button
                onClick={handleSubmitReview}
                className="w-full py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold rounded-xl transition-all shadow-sm active:scale-[0.98]"
              >
                Submit Project Deliverables
              </button>
            </div>
          </div>

          {/* Mentor Evaluation & Decision Box */}
          <div className="apple-card p-6 sm:p-7 space-y-4">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-[#34C759]" />
              <h2 className="font-semibold text-base text-[#1D1D1F]">Supervisor Evaluation & Decision</h2>
            </div>
            <p className="text-xs text-[#86868B]">
              {user?.role === 'mentor' || user?.role === 'admin' 
                ? 'Review student progress and record formal academic feedback.' 
                : 'Advisor feedback and formal evaluation records appear here.'}
            </p>

            {user?.role === 'mentor' || user?.role === 'admin' ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-[#1D1D1F] mb-1">Decision</label>
                  <select
                    value={mentorDecision}
                    onChange={(e) => setMentorDecision(e.target.value as any)}
                    className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl bg-white"
                  >
                    <option value="approved">Approved for Next Phase</option>
                    <option value="changes_requested">Revisions Advised</option>
                    <option value="reviewed">General Review Notes</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[#1D1D1F] mb-1">Faculty Feedback & Notes</label>
                  <textarea
                    rows={3}
                    value={mentorComment}
                    onChange={(e) => setMentorComment(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D1D1D6] rounded-xl"
                  />
                </div>

                <button
                  onClick={handlePostMentorFeedback}
                  className="w-full py-2.5 bg-[#34C759] hover:bg-[#2EB04F] text-white font-semibold rounded-xl transition-all shadow-sm active:scale-[0.98]"
                >
                  Record Evaluation Decision
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F5F5F7] border border-black/[0.04] text-xs text-[#1D1D1F] space-y-2">
                <div>Current Academic Status: <StatusBadge status={project.status} /></div>
                <p className="text-[#86868B]">
                  Formal evaluation decisions and rubric ratings recorded by your supervisor will appear directly in this section.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
