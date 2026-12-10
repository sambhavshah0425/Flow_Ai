import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore, WORKFLOW_TEMPLATES } from '../store/useWorkflowStore';
import { useExecutionStore } from '../store/useExecutionStore';
import { AICopilotModal } from '../components/AICopilotModal';
import { CornerBracketBox } from '../landing/components/MotionPrimitives';
import '../landing/landing.css';
import {
  Plus,
  Workflow as WorkflowIcon,
  Zap,
  Clock,
  Sparkles,
  FolderOpen,
  ArrowUpRight,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Layers
} from 'lucide-react';

export function DashboardPage() {
  const navigate = useNavigate();
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const {
    workflows,
    fetchWorkflows,
    loadWorkflow,
    loadTemplateWorkflow,
    deleteWorkflow,
    resetCanvas,
    loadingWorkflows
  } = useWorkflowStore();
  const { executionHistory, fetchExecutionHistory } = useExecutionStore();

  useEffect(() => {
    fetchWorkflows();
    fetchExecutionHistory();
  }, []);

  const handleCreateNew = () => {
    resetCanvas();
    navigate('/builder');
  };

  const handleOpenWorkflow = (wf) => {
    loadWorkflow(wf);
    navigate('/builder');
  };

  const handleLoadTemplate = (template) => {
    loadTemplateWorkflow(template);
    navigate('/builder');
  };

  const handleDeleteWorkflow = async (e, wfId) => {
    e.stopPropagation();
    await deleteWorkflow(wfId);
  };

  const handleWorkflowReady = () => {
    navigate('/builder');
  };

  const totalExecs = executionHistory.length;
  const completedExecs = executionHistory.filter((ex) => ex.status === 'completed').length;
  const reliabilityPct = totalExecs > 0 ? `${((completedExecs / totalExecs) * 100).toFixed(1)}%` : '100%';

  const metrics = [
    {
      index: '01',
      label: 'Saved Workflows',
      value: workflows.length,
      dotColor: 'bg-[#38BDF8]',
      icon: WorkflowIcon,
    },
    {
      index: '02',
      label: 'Total Executions',
      value: totalExecs,
      dotColor: 'bg-emerald-400',
      icon: Zap,
    },
    {
      index: '03',
      label: 'Execution Reliability',
      value: reliabilityPct,
      dotColor: 'bg-amber-300',
      icon: Clock,
    },
    {
      index: '04',
      label: 'Node Handlers',
      value: 10,
      dotColor: 'bg-[#EC4899]',
      icon: Sparkles,
    },
  ];

  return (
    <div className="lp-root min-h-screen bg-[#0D0D12] text-white relative">
      {/* Subtle architectural 1px backdrop grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-10">
        {/* Welcome Command Banner */}
        <section className="border border-white/[0.085] bg-[#0D0D12]/90 backdrop-blur-sm">
          <div className="cgpt-rainbow-border p-0 h-[2px] w-full" aria-hidden="true" />
          <CornerBracketBox active className="p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 lp-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                  <span className="w-1.5 h-1.5 bg-[#00F0FF]" />
                  <span>Agentic Orchestration // Workspace Console</span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-white leading-tight">
                  Workflow{' '}
                  <span className="cgpt-chamfer-box align-middle">
                    <span className="cgpt-chamfer-box-inner text-white">Automation</span>
                  </span>{' '}
                  Dashboard
                </h1>

                <p className="text-sm text-zinc-400 max-w-2xl font-light leading-relaxed">
                  Design, execute, and monitor Kahn DAG pipelines visually—or synthesize complete
                  local Qwen 1.7B workflows autonomously from a single prompt.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  onClick={() => setIsCopilotOpen(true)}
                  className="cgpt-cta-btn px-5 py-3 lp-mono text-[11px] uppercase tracking-[0.18em] text-white inline-flex items-center gap-2.5"
                >
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>AI Prompt Automator</span>
                </button>

                <button
                  onClick={handleCreateNew}
                  className="px-5 py-3 border border-white/[0.14] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/30 text-zinc-200 hover:text-white lp-mono text-[11px] uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Manual Builder</span>
                </button>
              </div>
            </div>
          </CornerBracketBox>
        </section>

        {/* Architectural Metrics Matrix */}
        <section aria-label="Workspace metrics">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.085] border border-white/[0.085]">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.index} className="bg-[#0D0D12]">
                  <CornerBracketBox className="p-5 sm:p-6 h-full flex flex-col justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center justify-between lp-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      <span className="inline-flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 ${m.dotColor}`} />
                        {m.index}
                      </span>
                      <Icon className="w-4 h-4 text-zinc-400" />
                    </div>
                    <div>
                      <div className="text-3xl font-medium tracking-tight text-white lp-mono">
                        {m.value}
                      </div>
                      <div className="mt-1 lp-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                        {m.label}
                      </div>
                    </div>
                  </CornerBracketBox>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ready-to-Run Templates */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-white/[0.085] pb-4">
            <div className="flex items-center gap-3">
              <Layers className="w-4 h-4 text-[#38BDF8]" />
              <h2 className="lp-mono text-xs uppercase tracking-[0.22em] text-white">
                Module 01 // Ready-to-Run Templates
              </h2>
            </div>
            <span className="lp-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 hidden sm:inline">
              ONE-CLICK DAG PRESETS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/[0.085] border border-white/[0.085]">
            {WORKFLOW_TEMPLATES.map((tpl, idx) => (
              <div
                key={tpl.id}
                onClick={() => handleLoadTemplate(tpl)}
                className="bg-[#0D0D12] cursor-pointer group hover:bg-white/[0.02] transition-colors"
              >
                <CornerBracketBox className="p-6 h-full flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="lp-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                        TPL // 0{idx + 1}
                      </div>
                      <h3 className="text-base font-medium text-white group-hover:text-[#38BDF8] transition-colors tracking-tight">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed font-light">
                        {tpl.description}
                      </p>
                    </div>
                    <div className="w-8 h-8 border border-white/[0.12] flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:border-white/35 transition-colors shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/[0.06] lp-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 flex items-center justify-between">
                    <span>{tpl.nodes.length} NODES</span>
                    <span className="text-[#38BDF8] group-hover:underline">OPEN IN STUDIO →</span>
                  </div>
                </CornerBracketBox>
              </div>
            ))}
          </div>
        </section>

        {/* Your Workflows */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-white/[0.085] pb-4">
            <div className="flex items-center gap-3">
              <FolderOpen className="w-4 h-4 text-[#EC4899]" />
              <h2 className="lp-mono text-xs uppercase tracking-[0.22em] text-white">
                Module 02 // Your Workflows ({workflows.length})
              </h2>
            </div>
            <button
              onClick={handleCreateNew}
              className="lp-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400 hover:text-white transition-colors"
            >
              + NEW PIPELINE
            </button>
          </div>

          {loadingWorkflows ? (
            <div className="border border-white/[0.085] bg-[#0D0D12] py-12 text-center lp-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
              Loading saved workflows...
            </div>
          ) : workflows.length === 0 ? (
            <div className="border border-white/[0.085] bg-[#0D0D12]">
              <CornerBracketBox active className="p-10 text-center space-y-4">
                <p className="text-zinc-400 text-sm max-w-md mx-auto font-light">
                  No saved workflows found. Start by building a custom pipeline or loading one of
                  the preset DAG templates above.
                </p>
                <button
                  onClick={handleCreateNew}
                  className="cgpt-cta-btn px-5 py-2.5 lp-mono text-[11px] uppercase tracking-[0.18em] text-white inline-flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Build Demo Workflow
                </button>
              </CornerBracketBox>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.085] border border-white/[0.085]">
              {workflows.map((wf, idx) => {
                const wfId = wf._id || wf.id;
                return (
                  <div
                    key={wfId}
                    onClick={() => handleOpenWorkflow(wf)}
                    className="bg-[#0D0D12] cursor-pointer group hover:bg-white/[0.02] transition-colors"
                  >
                    <CornerBracketBox className="p-6 h-full flex flex-col justify-between gap-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-2 min-w-0">
                          <div className="lp-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                            DAG // {String(idx + 1).padStart(2, '0')}
                          </div>
                          <h3 className="text-base font-medium text-white group-hover:text-[#38BDF8] transition-colors truncate tracking-tight">
                            {wf.name}
                          </h3>
                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed font-light">
                            {wf.description || 'Custom AI node orchestration pipeline'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={(e) => handleDeleteWorkflow(e, wfId)}
                            className="w-8 h-8 border border-white/[0.1] flex items-center justify-center text-zinc-500 hover:text-red-400 hover:border-red-400/40 hover:bg-red-500/10 transition-colors"
                            title="Delete Workflow"
                            aria-label="Delete Workflow"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <div className="w-8 h-8 border border-white/[0.12] flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:border-white/35 transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-white/[0.06] text-[11px] text-zinc-400 lp-mono uppercase tracking-[0.14em]">
                        <span>{wf.nodes?.length || 0} Nodes</span>
                        <span>Updated {new Date(wf.updatedAt || Date.now()).toLocaleDateString()}</span>
                      </div>
                    </CornerBracketBox>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Executions */}
        {executionHistory.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.085] pb-4">
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-emerald-400" />
                <h2 className="lp-mono text-xs uppercase tracking-[0.22em] text-white">
                  Module 03 // Recent Executions ({Math.min(executionHistory.length, 6)})
                </h2>
              </div>
              <span className="lp-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                RUNTIME TELEMETRY
              </span>
            </div>

            <div className="border border-white/[0.085] bg-[#0D0D12] divide-y divide-white/[0.085]">
              {executionHistory.slice(0, 6).map((ex) => {
                const exId = ex._id || ex.id;
                const isOk = ex.status === 'completed';
                const wfName = ex.workflowId?.name || 'Canvas Workflow';
                return (
                  <div
                    key={exId}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isOk ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <span className="font-medium text-white truncate">{wfName}</span>
                      <span
                        className={`px-2 py-0.5 border text-[10px] lp-mono uppercase tracking-[0.14em] ${
                          isOk
                            ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                            : 'border-red-400/35 bg-red-500/10 text-red-300'
                        }`}
                      >
                        {ex.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-5 text-zinc-400 lp-mono text-[11px] shrink-0">
                      {ex.metrics?.nodesExecuted !== undefined && (
                        <span>{ex.metrics.nodesExecuted} NODES</span>
                      )}
                      {ex.durationMs !== undefined && <span>{ex.durationMs}ms</span>}
                      <span>{new Date(ex.startedAt || ex.createdAt || Date.now()).toLocaleTimeString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* AI Copilot Prompt Modal */}
        <AICopilotModal
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
          onWorkflowReady={handleWorkflowReady}
        />
      </div>
    </div>
  );
}
