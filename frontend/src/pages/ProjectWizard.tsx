import React, { useState } from 'react';
import { api } from '../api/client';
import { 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles,
  ShieldCheck,
  Cpu,
  Layers
} from 'lucide-react';

interface WizardProps {
  onNavigate: (page: string, projectId?: string) => void;
}

export const ProjectWizard: React.FC<WizardProps> = ({ onNavigate }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Basics
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState('Computer Vision & Edge AI');
  const [description, setDescription] = useState('');

  // Created project id
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null);

  // Step 2: Refinement
  const [problemStatement, setProblemStatement] = useState('');
  const [objectives, setObjectives] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [scope, setScope] = useState('');
  const [clarifyingQuestions, setClarifyingQuestions] = useState<string[]>([]);

  // Step 3: Feasibility
  const [feasibility, setFeasibility] = useState<any>(null);

  // Step 4: Tech Stack
  const [techStack, setTechStack] = useState<any>(null);

  const handleProceedToRefine = async () => {
    if (!title.trim()) {
      setError('Please provide a working project title');
      return;
    }
    setError('');
    setLoading(true);

    try {
      let pId = createdProjectId;
      if (!pId) {
        const res = await api.createProject({
          title,
          domain,
          description
        });
        pId = res.project.id;
        setCreatedProjectId(pId);
      }

      if (!pId) throw new Error('Could not initialize project ID');

      const refRes = await api.refineIdea(pId);
      const ref = refRes.refinement;
      setProblemStatement(ref.problem_statement || '');
      setObjectives(ref.objectives?.join('\n') || '');
      setTargetUsers(ref.target_users || '');
      setScope(ref.scope || '');
      setClarifyingQuestions(ref.clarifying_questions || []);

      setStep(2);
    } catch (err: any) {
      setError(err.message || 'Failed to refine project idea');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToFeasibility = async () => {
    if (!createdProjectId) return;
    setError('');
    setLoading(true);

    try {
      await api.updateProject(createdProjectId, {
        problem_statement: problemStatement,
        objectives,
        target_users: targetUsers,
        scope
      });

      const feasRes = await api.getFeasibility(createdProjectId);
      setFeasibility(feasRes.feasibility);
      setStep(3);
    } catch (err: any) {
      setError(err.message || 'Failed to evaluate feasibility');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToStack = async () => {
    if (!createdProjectId) return;
    setError('');
    setLoading(true);

    try {
      const stackRes = await api.recommendTech(createdProjectId);
      setTechStack(stackRes.recommendations);
      setStep(4);
    } catch (err: any) {
      setError(err.message || 'Failed to generate stack recommendation');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async () => {
    if (!createdProjectId) return;
    setLoading(true);
    try {
      const planRes = await api.generatePlan(createdProjectId);
      if (planRes.plan?.milestones) {
        await api.applyPlan(createdProjectId, planRes.plan.milestones);
      }
      onNavigate('project', createdProjectId);
    } catch (err) {
      console.error(err);
      onNavigate('project', createdProjectId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 sm:p-8 space-y-6">
      
      {/* Apple Wizard Stepper Header */}
      <div className="apple-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1D1D1F] tracking-tight">
              New Project Setup
            </h1>
            <p className="text-xs text-[#86868B] mt-1">
              Formulate your concept, evaluate feasibility, and baseline your 14-week architecture.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-[#0071E3]/10 text-[#0071E3] rounded-full">
            Step {step} of 4
          </span>
        </div>

        {/* Stepper Capsules */}
        <div className="grid grid-cols-4 gap-2 text-xs">
          {[
            '1. Concept',
            '2. Formulation',
            '3. Feasibility',
            '4. Architecture'
          ].map((sTitle, i) => (
            <div 
              key={i} 
              className={`p-2.5 rounded-xl text-center transition-all ${
                step === i + 1 
                  ? 'bg-[#0071E3] text-white font-semibold shadow-sm' 
                  : step > i + 1 
                    ? 'bg-emerald-500/10 text-emerald-700 font-medium border border-emerald-500/20' 
                    : 'bg-[#F5F5F7] text-[#86868B]'
              }`}
            >
              {sTitle}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#FF3B30] text-xs font-medium">
          {error}
        </div>
      )}

      {/* STEP 1: BASICS */}
      {step === 1 && (
        <div className="apple-card p-6 sm:p-8 space-y-5">
          <h2 className="font-semibold text-lg text-[#1D1D1F]">Research Concept & Domain</h2>
          
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] mb-1">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 text-sm border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] mb-1">
                Domain / Field *
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 bg-white"
              >
                <option value="Computer Vision & Edge AI">Computer Vision & Edge AI</option>
                <option value="Natural Language Processing">Natural Language Processing (NLP)</option>
                <option value="Distributed Cloud & Edge Systems">Distributed Cloud & Edge Systems</option>
                <option value="Cybersecurity & Cryptography">Cybersecurity & Cryptography</option>
                <option value="Healthcare & Bio-Informatics">Healthcare & Bio-Informatics</option>
                <option value="Internet of Things & Embedded">Internet of Things (IoT)</option>
                <option value="FinTech & Decentralized Data">FinTech & Decentralized Data</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] mb-1">
              Core Concept & Motivation
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 text-xs sm:text-sm border border-[#D1D1D6] rounded-xl focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/20 leading-relaxed"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleProceedToRefine}
              disabled={loading || !title.trim()}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs rounded-xl shadow-sm transition-all disabled:opacity-50 active:scale-[0.98]"
            >
              <span>{loading ? 'Analyzing with AI...' : 'Generate Academic Formulation'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: REFINED PROBLEM STATEMENT */}
      {step === 2 && (
        <div className="apple-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-lg text-[#1D1D1F]">Problem Formulation & Scope</h2>
              <p className="text-xs text-[#86868B]">Fine-tune any field below to align with your university requirements.</p>
            </div>
            <span className="text-xs font-semibold bg-emerald-500/10 text-emerald-700 px-3 py-1 rounded-full border border-emerald-500/20">
              Formulation Ready
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Formal Problem Statement</label>
            <textarea
              rows={3}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="w-full p-3.5 text-xs sm:text-sm border border-[#D1D1D6] rounded-xl text-[#1D1D1F] leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Specific Measurable Objectives</label>
            <textarea
              rows={4}
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              className="w-full p-3.5 text-xs font-mono text-[#1D1D1F] border border-[#D1D1D6] rounded-xl leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Target End Users</label>
              <input
                type="text"
                value={targetUsers}
                onChange={(e) => setTargetUsers(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#D1D1D6] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] mb-1">Scope & Exclusions</label>
              <input
                type="text"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#D1D1D6] rounded-xl"
              />
            </div>
          </div>

          {clarifyingQuestions.length > 0 && (
            <div className="bg-[#F5F5F7] p-5 rounded-2xl border border-black/[0.04] text-xs space-y-2">
              <div className="font-semibold flex items-center space-x-2 text-[#1D1D1F]">
                <ShieldCheck className="w-4 h-4 text-[#0071E3]" />
                <span>Advisor Viva Questions to Consider:</span>
              </div>
              <ul className="text-xs text-[#86868B] space-y-1.5 list-disc pl-4">
                {clarifyingQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center space-x-1 px-4 py-2 text-[#86868B] hover:text-[#1D1D1F] text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              onClick={handleProceedToFeasibility}
              disabled={loading}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
            >
              <span>{loading ? 'Evaluating...' : 'Evaluate Feasibility'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: FEASIBILITY */}
      {step === 3 && feasibility && (
        <div className="apple-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-lg text-[#1D1D1F]">14-Week Academic Feasibility Check</h2>
              <p className="text-xs text-[#86868B]">Evaluated against undergraduate constraints, dataset sizes, and timeline.</p>
            </div>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-500/20">
              Score: {feasibility.overall_score_out_of_10}/10 ({feasibility.technical_feasibility})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.04]">
              <span className="text-[11px] font-semibold text-[#86868B] uppercase">Semester Timeline</span>
              <div className="text-2xl font-bold text-[#1D1D1F] mt-1">{feasibility.timeframe_weeks_required} Weeks</div>
              <span className="text-xs text-emerald-600 font-medium">Within academic schedule</span>
            </div>
            <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.04]">
              <span className="text-[11px] font-semibold text-[#86868B] uppercase">Deployment Model</span>
              <div className="text-2xl font-bold text-[#0071E3] mt-1">Edge Serverless</div>
              <span className="text-xs text-[#86868B]">Cloudflare Workers & D1</span>
            </div>
            <div className="p-4 bg-[#F5F5F7] rounded-xl border border-black/[0.04]">
              <span className="text-[11px] font-semibold text-[#86868B] uppercase">Evaluation Metric</span>
              <div className="text-2xl font-bold text-[#5856D6] mt-1">Empirical F1</div>
              <span className="text-xs text-[#86868B]">Standardized Dataset</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#1D1D1F] uppercase tracking-wider mb-2">
              Identified Risks & Mitigations:
            </h3>
            <div className="space-y-2">
              {feasibility.key_risks?.map((r: any, idx: number) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#F5F5F7] border border-black/[0.04] text-xs">
                  <div className="flex items-center space-x-1.5 font-semibold text-[#FF3B30] mb-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#FF3B30]" />
                    <span>Risk: {r.risk}</span>
                  </div>
                  <div className="text-[#86868B] pl-5">
                    <strong className="text-[#1D1D1F]">Mitigation:</strong> {r.mitigation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center space-x-1 px-4 py-2 text-[#86868B] hover:text-[#1D1D1F] text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              onClick={handleProceedToStack}
              disabled={loading}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
            >
              <span>{loading ? 'Analyzing...' : 'Recommend System Architecture'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: TECH STACK */}
      {step === 4 && techStack && (
        <div className="apple-card p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-semibold text-lg text-[#1D1D1F]">Recommended System Architecture</h2>
            <p className="text-xs text-[#86868B]">Architecture blueprint calibrated for low-latency, modular scalability, and reliability.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-black/[0.04] bg-[#F5F5F7]">
              <span className="text-[11px] font-semibold text-[#0071E3] uppercase">Frontend</span>
              <div className="font-bold text-sm text-[#1D1D1F] mt-1">{techStack.frontend?.name}</div>
              <p className="text-xs text-[#86868B] mt-1 leading-relaxed">{techStack.frontend?.rationale}</p>
            </div>

            <div className="p-4 rounded-xl border border-black/[0.04] bg-[#F5F5F7]">
              <span className="text-[11px] font-semibold text-[#0071E3] uppercase">Backend API</span>
              <div className="font-bold text-sm text-[#1D1D1F] mt-1">{techStack.backend?.name}</div>
              <p className="text-xs text-[#86868B] mt-1 leading-relaxed">{techStack.backend?.rationale}</p>
            </div>

            <div className="p-4 rounded-xl border border-black/[0.04] bg-[#F5F5F7]">
              <span className="text-[11px] font-semibold text-[#0071E3] uppercase">Database</span>
              <div className="font-bold text-sm text-[#1D1D1F] mt-1">{techStack.database?.name}</div>
              <p className="text-xs text-[#86868B] mt-1 leading-relaxed">{techStack.database?.rationale}</p>
            </div>

            <div className="p-4 rounded-xl border border-black/[0.04] bg-[#F5F5F7]">
              <span className="text-[11px] font-semibold text-[#0071E3] uppercase">AI Model</span>
              <div className="font-bold text-sm text-[#1D1D1F] mt-1">{techStack.ai_or_ml?.name}</div>
              <p className="text-xs text-[#86868B] mt-1 leading-relaxed">{techStack.ai_or_ml?.rationale}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center space-x-1 px-4 py-2 text-[#86868B] hover:text-[#1D1D1F] text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              onClick={handleFinish}
              disabled={loading}
              className="inline-flex items-center space-x-2 px-6 py-2.5 bg-[#34C759] hover:bg-[#2EB04F] text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Initializing Workspace...' : 'Launch Project'}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
