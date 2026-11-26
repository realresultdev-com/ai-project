import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { 
  Shield, 
  Users, 
  Activity, 
  Check, 
  GraduationCap, 
  Layers, 
  Database, 
  Search, 
  Filter, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export const AdminConsole: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'allocations' | 'audit'>('analytics');

  // Search & Filters
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [auditFilter, setAuditFilter] = useState<string>('all');
  const [assigningProjectId, setAssigningProjectId] = useState<string | null>(null);
  const [selectedMentorForAssign, setSelectedMentorForAssign] = useState<string>('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [uRes, logRes, mRes, pRes, mentorsRes] = await Promise.all([
        api.getAdminUsers(),
        api.getAdminAuditLogs(),
        api.getAdminMetrics(),
        api.getProjects(),
        api.getMentors()
      ]);
      setUsers(uRes.users || []);
      setAuditLogs(logRes.logs || []);
      setMetrics(mRes.metrics || null);
      setProjects(pRes.projects || []);
      setMentors(mentorsRes.mentors || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.updateAdminUser(userId, { role: newRole });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error('Failed to change role:', err);
      alert('Could not update user role.');
    }
  };

  const handleAssignMentor = async (projectId: string) => {
    if (!selectedMentorForAssign) return;
    try {
      await api.submitForReview(projectId, { mentor_id: selectedMentorForAssign });
      setAssigningProjectId(null);
      setSelectedMentorForAssign('');
      loadData();
    } catch (err) {
      console.error('Failed to assign mentor:', err);
      alert('Could not assign advisor.');
    }
  };

  // Safe metrics extraction
  const totalUsers = metrics?.users?.total_users ?? metrics?.total_users ?? users.length;
  const studentCount = metrics?.users?.students ?? users.filter(u => u.role === 'student').length;
  const mentorCount = metrics?.users?.mentors ?? users.filter(u => u.role === 'mentor').length;
  const adminCount = metrics?.users?.admins ?? users.filter(u => u.role === 'admin').length;

  const totalProjects = metrics?.projects?.total_projects ?? metrics?.total_projects ?? projects.length;
  const totalTasks = metrics?.activity?.total_tasks ?? metrics?.total_tasks ?? 6;
  const totalAuditEvents = metrics?.activity?.total_audit_events ?? auditLogs.length;

  // Filtered Users
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                          (u.department && u.department.toLowerCase().includes(userSearch.toLowerCase()));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Filtered Audits
  const filteredAudits = auditLogs.filter(a => {
    if (auditFilter === 'all') return true;
    return a.action.toLowerCase().includes(auditFilter.toLowerCase());
  });

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="apple-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 bg-gradient-to-r from-white via-white to-purple-50/20">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-[11px] font-semibold text-[#AF52DE] uppercase tracking-wider">
            <Shield className="w-4 h-4" />
            <span>Academic Dean's Office • Institutional Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">
            Capstone Institutional Administration
          </h1>
          <p className="text-xs sm:text-sm text-[#86868B] max-w-2xl leading-relaxed">
            Monitor institutional thesis progress, manage academic roles, balance faculty mentorship workloads, and verify system audit compliance.
          </p>
        </div>

        <div className="flex items-center space-x-3 self-start md:self-auto">
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/50 flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <span>Dean Clearance Granted</span>
          </span>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Scholars & Faculty</span>
            <Users className="w-4 h-4 text-[#AF52DE]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {totalUsers}
          </div>
          <div className="text-[11px] text-[#86868B]">
            {studentCount} Students • {mentorCount} Advisors
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Active Capstones</span>
            <Layers className="w-4 h-4 text-[#0071E3]" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {totalProjects}
          </div>
          <div className="text-[11px] text-[#0071E3] font-medium">
            Formulation to Defense
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Milestones Logged</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {totalTasks}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium">
            Sprint deliverables
          </div>
        </div>

        <div className="apple-card p-5 space-y-2">
          <div className="flex items-center justify-between text-[#86868B]">
            <span className="text-xs font-medium">Immutable Audits</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-[#1D1D1F] tracking-tight">
            {totalAuditEvents}
          </div>
          <div className="text-[11px] text-[#86868B]">
            Tamper-evident logs
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center space-x-2 border-b border-black/[0.08] pb-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Academic Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Directory & Roles ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('allocations')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'allocations'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Faculty Allocations ({projects.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 whitespace-nowrap ${
            activeTab === 'audit'
              ? 'bg-[#1D1D1F] text-white shadow-sm'
              : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Audit Log ({auditLogs.length})</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: ACADEMIC ANALYTICS
         ======================================================== */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Cohort Progression */}
            <div className="apple-card p-6 md:col-span-2 space-y-4">
              <h2 className="font-bold text-sm text-[#1D1D1F]">14-Week Capstone Pipeline Progression</h2>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-[#1D1D1F]">Phase 1: Formulation & Feasibility Study</span>
                    <span className="text-[#0071E3] font-semibold">100% Cleared</span>
                  </div>
                  <div className="w-full h-2 bg-black/[0.05] rounded-full overflow-hidden">
                    <div className="h-full bg-[#0071E3] rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-[#1D1D1F]">Phase 2: Architectural Design & SRS Document</span>
                    <span className="text-amber-600 font-semibold">Under Evaluation</span>
                  </div>
                  <div className="w-full h-2 bg-black/[0.05] rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: '65%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-[#1D1D1F]">Phase 3: Edge Implementation & Quantized Models</span>
                    <span className="text-[#86868B]">In Progress (Sprint 2)</span>
                  </div>
                  <div className="w-full h-2 bg-black/[0.05] rounded-full overflow-hidden">
                    <div className="h-full bg-[#34C759] rounded-full" style={{ width: '35%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-[#1D1D1F]">Phase 4: Committee Defense & Thesis Submission</span>
                    <span className="text-[#86868B]">Scheduled (Week 14)</span>
                  </div>
                  <div className="w-full h-2 bg-black/[0.05] rounded-full overflow-hidden">
                    <div className="h-full bg-black/[0.15] rounded-full" style={{ width: '10%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Infrastructure Health */}
            <div className="apple-card p-6 space-y-4">
              <h2 className="font-bold text-sm text-[#1D1D1F]">Institutional Stack Health</h2>
              
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F5F7]">
                  <span className="text-[#86868B]">Edge Compute</span>
                  <span className="font-semibold text-emerald-700 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Workers Edge (Global)</span>
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F5F7]">
                  <span className="text-[#86868B]">Database</span>
                  <span className="font-semibold text-emerald-700 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Cloudflare D1 (SQLite)</span>
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F5F7]">
                  <span className="text-[#86868B]">AI Copilot Engine</span>
                  <span className="font-semibold text-purple-700 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span>Llama 3.1 8B Instruct</span>
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F5F7]">
                  <span className="text-[#86868B]">Academic Standard</span>
                  <span className="font-semibold text-[#1D1D1F]">ABET / IEEE Compliant</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: USER DIRECTORY & ROLES
         ======================================================== */}
      {activeTab === 'users' && (
        <div className="apple-card overflow-hidden">
          
          {/* Controls Bar */}
          <div className="p-4 sm:p-5 border-b border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#86868B] absolute left-3 top-2.5" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name, email, department..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-1 focus:ring-[#0071E3]"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-[#86868B]">Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-xs border border-[#D1D1D6] rounded-lg px-2.5 py-1.5 bg-white font-medium text-[#1D1D1F]"
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="mentor">Faculty Advisors</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="divide-y divide-black/[0.06]">
            {filteredUsers.map(u => (
              <div key={u.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFC] transition-colors">
                <div className="flex items-center space-x-3.5">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${
                    u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                    u.role === 'mentor' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-blue-100 text-[#0071E3]'
                  }`}>
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#1D1D1F] flex items-center space-x-2">
                      <span>{u.name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        u.role === 'admin' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                        u.role === 'mentor' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {u.role === 'admin' ? 'Academic Dean' : u.role === 'mentor' ? 'Faculty Advisor' : 'Student Author'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#86868B]">
                      {u.email} • {u.department || 'Department of Computer Science'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-start sm:self-auto">
                  <span className="text-[11px] text-[#86868B]">Elevate / Reassign:</span>
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="text-xs border border-[#D1D1D6] rounded-lg px-2.5 py-1 bg-white font-medium text-[#1D1D1F]"
                  >
                    <option value="student">Student</option>
                    <option value="mentor">Faculty Advisor</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: FACULTY-STUDENT ALLOCATIONS
         ======================================================== */}
      {activeTab === 'allocations' && (
        <div className="apple-card overflow-hidden">
          <div className="p-5 border-b border-black/[0.06] flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-sm text-[#1D1D1F]">Student-Faculty Mentorship Allocations</h2>
              <p className="text-xs text-[#86868B]">Assign and balance advisee workloads across university departments.</p>
            </div>
            <span className="text-xs text-[#86868B]">{mentors.length} Certified Advisors</span>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {projects.map(p => (
              <div key={p.id} className="p-5 hover:bg-[#FAFAFC] transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-[#1D1D1F]">{p.title}</span>
                      <span className="text-[10px] text-[#86868B] bg-black/[0.04] px-2 py-0.5 rounded-full">{p.domain}</span>
                    </div>
                    <div className="text-xs text-[#86868B] mt-0.5">
                      Candidate: <strong className="text-[#1D1D1F] font-semibold">{p.owner_name}</strong> ({p.owner_email})
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-[11px] text-[#86868B]">Assigned Advisor</div>
                      <div className="text-xs font-semibold text-[#1D1D1F]">
                        {p.mentor_name || 'Unassigned'}
                      </div>
                    </div>

                    <button
                      onClick={() => setAssigningProjectId(p.id)}
                      className="px-3 py-1.5 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
                    >
                      <span>Reassign Advisor</span>
                    </button>
                  </div>
                </div>

                {assigningProjectId === p.id && (
                  <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.06] flex items-center space-x-3">
                    <select
                      value={selectedMentorForAssign}
                      onChange={(e) => setSelectedMentorForAssign(e.target.value)}
                      className="text-xs border border-[#D1D1D6] rounded-xl px-3 py-2 bg-white flex-1"
                    >
                      <option value="">Select Faculty Advisor...</option>
                      {mentors.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.department || 'Faculty Guide'})
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleAssignMentor(p.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl"
                    >
                      Confirm Assignment
                    </button>

                    <button
                      onClick={() => setAssigningProjectId(null)}
                      className="px-3 py-2 text-xs text-[#86868B] hover:text-[#1D1D1F]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: IMMUTABLE AUDIT TRAIL
         ======================================================== */}
      {activeTab === 'audit' && (
        <div className="apple-card overflow-hidden">
          <div className="p-5 border-b border-black/[0.06] flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-sm text-[#1D1D1F]">Immutable Academic Audit Log</h2>
              <p className="text-xs text-[#86868B]">Cryptographic record of role changes, milestone approvals, and security events.</p>
            </div>
            <span className="text-xs text-[#86868B]">{auditLogs.length} Logged Events</span>
          </div>

          <div className="divide-y divide-black/[0.06] max-h-96 overflow-y-auto">
            {filteredAudits.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#86868B]">No audit events found.</div>
            ) : (
              filteredAudits.map(l => (
                <div key={l.id} className="p-4 text-xs flex items-center justify-between hover:bg-[#FAFAFC] transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-[#1D1D1F]">{l.action}</span>
                      <span className="text-[10px] bg-black/[0.04] text-[#86868B] px-1.5 py-0.5 rounded uppercase font-medium">
                        {l.resource_type || 'system'}
                      </span>
                    </div>
                    <div className="text-[#86868B] text-[11px]">
                      Actor: <strong className="text-[#1D1D1F]">{l.actor_name || 'System Admin'}</strong> • {l.metadata || l.details}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#86868B] whitespace-nowrap">
                    {new Date(l.created_at).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
};
