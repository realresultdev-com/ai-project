import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Layers, Lock, Mail, ArrowRight, User } from 'lucide-react';
import { api } from '../api/client';

export const Login: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'mentor' | 'admin'>('student');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await api.register({ name, email, password, role, department });
        await login(email, password);
      } else {
        await login(email, password);
      }
      
      const saved = localStorage.getItem('project_mentor_user');
      const u = saved ? JSON.parse(saved) : null;
      if (u?.role === 'mentor') {
        onNavigate('mentor-reviews');
      } else if (u?.role === 'admin') {
        onNavigate('admin');
      } else {
        onNavigate('dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F5F5F7]">
      <div className="max-w-md w-full space-y-6">
        
        {/* Apple ID Style Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#1D1D1F] text-white flex items-center justify-center mx-auto shadow-apple-card mb-2">
            <Layers className="w-6 h-6 text-[#0071E3]" />
          </div>
          <h2 className="text-2xl font-bold text-[#1D1D1F] tracking-tight">
            {isRegister ? 'Create Account' : 'Sign In with Capstone ID'}
          </h2>
          <p className="text-xs text-[#86868B]">
            Unified Project & Research Platform
          </p>
        </div>

        {/* Credentials Form Card */}
        <div className="apple-card p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#FF3B30] text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#86868B] absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs border border-[#D1D1D6] rounded-xl bg-white"
                    >
                      <option value="student">Student</option>
                      <option value="mentor">Faculty Advisor</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#D1D1D6] rounded-xl"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] mb-1">University Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#86868B] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#86868B] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs rounded-xl shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center space-x-1.5"
            >
              <span>{loading ? 'Authenticating...' : isRegister ? 'Register' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Switch mode */}
          <div className="pt-2 text-center text-xs text-[#86868B]">
            {isRegister ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(false)}
                  className="text-[#0071E3] font-semibold hover:underline"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className="text-[#0071E3] font-semibold hover:underline"
                >
                  Create one
                </button>
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
