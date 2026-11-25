import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Shield, Users, Database, Activity, Check } from 'lucide-react';

export const AdminConsole: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [uRes, logRes, mRes] = await Promise.all([
        api.getAdminUsers(),
        api.getAdminAuditLogs(),
        api.getAdminMetrics()
      ]);
      setUsers(uRes.users || []);
      setAuditLogs(logRes.logs || []);
      setMetrics(mRes.metrics || null);
    } catch (err) {
      console.error(err);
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
      console.error(err);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="apple-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#1D1D1F] tracking-tight">Institutional Administration</h1>
        <p className="text-xs text-[#86868B] mt-1">Role permissions, platform metrics, and immutable academic audit log.</p>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="apple-card p-5 space-y-1">
            <span className="text-[11px] font-semibold text-[#86868B] uppercase">Registered Users</span>
            <div className="text-2xl font-bold text-[#1D1D1F]">{metrics.total_users}</div>
          </div>
          <div className="apple-card p-5 space-y-1">
            <span className="text-[11px] font-semibold text-[#86868B] uppercase">Active Projects</span>
            <div className="text-2xl font-bold text-[#0071E3]">{metrics.total_projects}</div>
          </div>
          <div className="apple-card p-5 space-y-1">
            <span className="text-[11px] font-semibold text-[#86868B] uppercase">Tasks Logged</span>
            <div className="text-2xl font-bold text-[#34C759]">{metrics.total_tasks}</div>
          </div>
          <div className="apple-card p-5 space-y-1">
            <span className="text-[11px] font-semibold text-[#86868B] uppercase">Audit Records</span>
            <div className="text-2xl font-bold text-[#5856D6]">{metrics.total_audit_events}</div>
          </div>
        </div>
      )}

      {/* User Directory */}
      <div className="apple-card overflow-hidden">
        <div className="p-5 border-b border-black/[0.06] flex items-center justify-between">
          <h2 className="font-semibold text-sm text-[#1D1D1F]">Institutional User Directory</h2>
          <span className="text-xs text-[#86868B]">{users.length} Active Accounts</span>
        </div>

        <div className="divide-y divide-black/[0.06]">
          {users.map(u => (
            <div key={u.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFC] transition-colors">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-[#E5E5EA] text-[#1D1D1F] flex items-center justify-center font-semibold text-xs">
                  {u.name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#1D1D1F]">{u.name}</div>
                  <div className="text-[11px] text-[#86868B]">{u.email} • {u.department || 'General'}</div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                  className="text-xs border border-[#D1D1D6] rounded-lg px-2.5 py-1 bg-white font-medium text-[#1D1D1F]"
                >
                  <option value="student">Student</option>
                  <option value="mentor">Advisor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log */}
      <div className="apple-card overflow-hidden">
        <div className="p-5 border-b border-black/[0.06]">
          <h2 className="font-semibold text-sm text-[#1D1D1F]">Immutable Audit Event Log</h2>
        </div>

        <div className="divide-y divide-black/[0.06] max-h-80 overflow-y-auto">
          {auditLogs.map(l => (
            <div key={l.id} className="p-4 text-xs flex items-center justify-between hover:bg-[#FAFAFC]">
              <div className="space-y-0.5">
                <div className="font-semibold text-[#1D1D1F]">{l.action}</div>
                <div className="text-[#86868B] text-[11px]">{l.details}</div>
              </div>
              <div className="text-[11px] text-[#86868B]">
                {new Date(l.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
