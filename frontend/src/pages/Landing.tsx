import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  Layers,
  Compass,
  FileCheck2,
  Calendar,
  Sparkles,
  ShieldCheck,
  Cpu,
  GraduationCap,
  CheckCircle2
} from 'lucide-react';

export const Landing: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">



        {/* Apple Keynote Style Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold text-[#1D1D1F] tracking-tight leading-[1.08] max-w-4xl mx-auto">
          From First Concept <br />
          <span className="bg-gradient-to-r from-[#0071E3] via-[#5856D6] to-[#AF52DE] bg-clip-text text-transparent">
            to Final Defense.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-[#86868B] max-w-2xl mx-auto leading-relaxed font-normal">
          A unified, high-performance workspace for engineering students and university faculty.
          Automate problem formulation, 14-week milestone tracking, system architectures, and IEEE-standard documentation.
        </p>

        {/* Primary Call to Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onNavigate(user ? 'dashboard' : 'login')}
            className="px-6 py-3 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-sm rounded-full shadow-sm transition-all active:scale-[0.98] flex items-center space-x-2"
          >
            <span>{user ? 'Open Workspace' : 'Get Started'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!user && (
            <button
              onClick={() => onNavigate('login')}
              className="px-6 py-3 bg-white hover:bg-[#FAFAFC] text-[#1D1D1F] font-semibold text-sm rounded-full border border-black/[0.1] shadow-apple-sm transition-all active:scale-[0.98]"
            >
              Sign In
            </button>
          )}
        </div>

        {/* Stages Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-5xl mx-auto">

          <div className="apple-card p-8 space-y-2.5 relative transition-all hover:border-black/[0.12]">
            <span className="text-xs font-mono font-medium text-[#86868B] tracking-wider uppercase">01 / Concept</span>
            <h3 className="font-semibold text-base text-[#1D1D1F]">Formulation & Feasibility</h3>
            <p className="text-xs text-[#86868B] leading-relaxed">
              Transform project ideas into structured, defendable problem statements with clear technical scope.
            </p>
          </div>

          <div className="apple-card p-8 space-y-2.5 relative transition-all hover:border-black/[0.12]">
            <span className="text-xs font-mono font-medium text-[#86868B] tracking-wider uppercase">02 / Planning</span>
            <h3 className="font-semibold text-base text-[#1D1D1F]">Milestones & Task Boards</h3>
            <p className="text-xs text-[#86868B] leading-relaxed">
              Structure 14-week sprint roadmaps and track engineering tasks on a clear, focused board.
            </p>
          </div>

          <div className="apple-card p-8 space-y-2.5 relative transition-all hover:border-black/[0.12]">
            <span className="text-xs font-mono font-medium text-[#86868B] tracking-wider uppercase">03 / Delivery</span>
            <h3 className="font-semibold text-base text-[#1D1D1F]">Documentation & Reviews</h3>
            <p className="text-xs text-[#86868B] leading-relaxed">
              Draft clean SRS chapters, export to standard Markdown/HTML, and coordinate faculty reviews.
            </p>
          </div>

        </div>

      </section>

      {/* Clean Apple Footer */}
      <footer className="border-t border-black/[0.06] bg-white py-8 text-center text-xs text-[#86868B]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Capstone Academic Platform. All rights reserved.</p>
          <div className="flex items-center space-x-6 text-[11px]">
            <span>Privacy Policy</span>
            <span>Academic Guidelines</span>
            <span>Documentation</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
