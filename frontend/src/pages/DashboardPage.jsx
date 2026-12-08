import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore, WORKFLOW_TEMPLATES } from '../store/useWorkflowStore';
import { useExecutionStore } from '../store/useExecutionStore';
import { AICopilotModal } from '../components/AICopilotModal';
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

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-brand-900/40 via-dark-800 to-dark-800 p-6 rounded-2xl border border-brand-500/20 relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2 text-brand-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            Agentic Orchestration Platform
          </div>
          <h1 className="text-2xl font-bold text-white">Workflow Automation Dashboard</h1>
          <p className="text-sm text-slate-400">Design, execute, and monitor DAG-based AI workflows visually or generate them autonomously with 1 prompt.</p>
        </div>
        <div className="flex items-center gap-3 z-10 self-start md:self-auto">
          <button
            onClick={() => setIsCopilotOpen(true)}
            className="bg-gradient-to-r from-purple-600 via-brand-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-purple-500/25 border border-purple-400/30 transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            AI Prompt Automator
          </button>
          <button
            onClick={handleCreateNew}
            className="bg-dark-700 hover:bg-dark-600 text-slate-200 hover:text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 border border-dark-600 transition-all"
          >
            <Plus className="w-4 h-4" />
            Manual Builder
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
            <WorkflowIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{workflows.length}</div>
            <div className="text-xs text-slate-400">Saved Workflows</div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{totalExecs}</div>
            <div className="text-xs text-slate-400">Total Executions</div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{reliabilityPct}</div>
            <div className="text-xs text-slate-400">Execution Reliability</div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">10</div>
            <div className="text-xs text-slate-400">Node Handlers</div>
          </div>
        </div>
      </div>

      {/* Quick-Start Templates */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-400" />
          Ready-to-Run Templates
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {WORKFLOW_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => handleLoadTemplate(tpl)}
              className="glass-card p-5 rounded-2xl space-y-3 cursor-pointer group hover:border-purple-500/40 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-100 group-hover:text-purple-300 transition-colors">
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tpl.description}</p>
                </div>
                <div className="p-2 rounded-xl bg-dark-900/60 text-slate-400 group-hover:text-purple-300 group-hover:bg-purple-500/10 transition-all shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="pt-2 border-t border-dark-700/60 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>{tpl.nodes.length} Nodes</span>
                <span className="text-purple-400 group-hover:underline">Open in Studio</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Workflows Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-brand-400" />
            Your Workflows ({workflows.length})
          </h2>
        </div>

        {loadingWorkflows ? (
          <div className="text-slate-400 text-sm py-8 text-center">Loading workflows...</div>
        ) : workflows.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center space-y-3">
            <p className="text-slate-400 text-sm">No saved workflows found. Start by creating your first workflow or opening a template above!</p>
            <button
              onClick={handleCreateNew}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-medium text-xs rounded-xl inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Build Demo Workflow
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {workflows.map((wf) => {
              const wfId = wf._id || wf.id;
              return (
                <div
                  key={wfId}
                  onClick={() => handleOpenWorkflow(wf)}
                  className="glass-card p-5 rounded-2xl space-y-4 cursor-pointer group relative hover:border-brand-500/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-bold text-slate-100 group-hover:text-brand-400 transition-colors truncate">
                        {wf.name}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{wf.description || 'Custom AI node orchestration pipeline'}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => handleDeleteWorkflow(e, wfId)}
                        className="p-2 rounded-xl bg-dark-900/60 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete Workflow"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="p-2 rounded-xl bg-dark-900/60 text-slate-400 group-hover:text-brand-400 group-hover:bg-brand-500/10 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-dark-700/60 text-xs text-slate-400 font-mono">
                    <span>{wf.nodes?.length || 0} Nodes</span>
                    <span>Updated {new Date(wf.updatedAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Executions */}
      {executionHistory.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            Recent Executions ({Math.min(executionHistory.length, 6)})
          </h2>
          <div className="glass-panel rounded-2xl overflow-hidden divide-y divide-dark-700/60">
            {executionHistory.slice(0, 6).map((ex) => {
              const exId = ex._id || ex.id;
              const isOk = ex.status === 'completed';
              const wfName = ex.workflowId?.name || 'Canvas Workflow';
              return (
                <div key={exId} className="px-5 py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    {isOk ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <span className="font-semibold text-slate-200 truncate">{wfName}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                      isOk ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {ex.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-slate-400 font-mono shrink-0">
                    {ex.metrics?.nodesExecuted !== undefined && <span>{ex.metrics.nodesExecuted} nodes</span>}
                    {ex.durationMs !== undefined && <span>{ex.durationMs}ms</span>}
                    <span>{new Date(ex.startedAt || ex.createdAt || Date.now()).toLocaleTimeString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Copilot Prompt Modal */}
      <AICopilotModal
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        onWorkflowReady={handleWorkflowReady}
      />
    </div>
  );
}
