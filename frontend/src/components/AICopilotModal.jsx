import React, { useState } from 'react';
import { useWorkflowStore } from '../store/useWorkflowStore';
import { useExecutionStore } from '../store/useExecutionStore';
import {
  Sparkles,
  Zap,
  Play,
  X,
  Loader2,
  Cpu,
  FileText,
  Mail,
  Layers,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const PRESETS = [
  {
    icon: <Zap className="w-4 h-4 text-amber-400" />,
    title: 'API Summarizer',
    prompt: 'Fetch latest posts from https://jsonplaceholder.typicode.com/posts/1, summarize key points with local AI, and save the result as a text file.'
  },
  {
    icon: <FileText className="w-4 h-4 text-brand-400" />,
    title: 'Document Vector RAG',
    prompt: 'Ingest PDF document, generate vector embeddings, retrieve relevant chunks for questions, and synthesize answers with local AI.'
  },
  {
    icon: <Mail className="w-4 h-4 text-emerald-400" />,
    title: 'Conditional Alert Pipeline',
    prompt: 'Check API response status from health endpoint. If status equals 200, send confirmation email alert, otherwise wait 5 seconds and retry.'
  },
  {
    icon: <Cpu className="w-4 h-4 text-purple-400" />,
    title: 'Autonomous AI Writer',
    prompt: 'Synthesize a comprehensive technical report on next-generation agentic workflows using local AI and download the formatted analysis.'
  }
];

export function AICopilotModal({ isOpen, onClose, onWorkflowReady }) {
  const [prompt, setPrompt] = useState('');
  const { generateWorkflowFromPrompt, isGeneratingWorkflow, generationError } = useWorkflowStore();
  const { runCurrentWorkflow } = useExecutionStore();

  if (!isOpen) return null;

  const handleGenerate = async (autoRun = false) => {
    if (!prompt.trim() || isGeneratingWorkflow) return;

    const result = await generateWorkflowFromPrompt(prompt, autoRun);
    if (result.success) {
      if (autoRun) {
        // Auto-Run execution immediately
        await runCurrentWorkflow({
          name: result.workflow.name,
          nodes: result.workflow.nodes,
          edges: result.workflow.edges
        });
      }
      if (onWorkflowReady) {
        onWorkflowReady(result.workflow, autoRun);
      }
      onClose();
    }
  };

  const handleSelectPreset = (presetPrompt) => {
    setPrompt(presetPrompt);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-2xl bg-[#0D0D12] border border-white/[0.14] text-white overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="h-[2px] w-full"
          style={{
            background:
              'linear-gradient(135deg, #6366F1 0%, #38BDF8 28%, #FACC15 55%, #F97316 78%, #EC4899 100%)',
          }}
        />

        <div className="p-6 md:p-8 space-y-6">
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.085] pb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 border border-white/[0.15] bg-white/[0.03] text-white">
                <Sparkles className="w-5 h-5 text-[#38BDF8]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg md:text-xl font-medium tracking-tight text-white">
                    FlowForge AI Copilot
                  </h2>
                  <span className="px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/30">
                    1-Click Autonomous
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Describe your objective in natural language. FlowForge assembles the Kahn DAG and wires all node parameters automatically.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 border border-white/[0.1] text-zinc-400 hover:text-white hover:border-white/30 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Prompt Input Area */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              PROMPT OBJECTIVE
            </div>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Fetch user data from an API, summarize their interests with local AI, and if positive, send an email report, else download as file..."
              className="w-full bg-[#0B0B10] border border-white/[0.14] focus:border-[#38BDF8] p-4 text-sm text-white placeholder-zinc-600 focus:outline-none resize-none transition-colors"
              disabled={isGeneratingWorkflow}
            />

            {generationError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/35 text-rose-300 text-xs flex items-center gap-2">
                <span className="font-mono uppercase text-[10px] font-bold">Error:</span> {generationError}
              </div>
            )}
          </div>

          {/* Quick-Start Presets */}
          <div className="space-y-2.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
              Quick-Start Presets
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/[0.085] border border-white/[0.085]">
              {PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(preset.prompt)}
                  className="text-left p-3.5 bg-[#0D0D12] hover:bg-white/[0.03] transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    {preset.icon}
                    <span className="text-xs font-medium text-zinc-100 group-hover:text-[#38BDF8] transition-colors">
                      {preset.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    {preset.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Security & Free-tier Note */}
          <div className="flex items-center gap-2 text-[11px] text-zinc-400 bg-white/[0.02] p-3 border border-white/[0.085]">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-zinc-200">100% Local &amp; Safe:</strong> Includes SSRF protection, Kahn DAG cycle validation, and local Qwen fallback.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-white/[0.085]">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 hover:text-white border border-white/[0.1] hover:border-white/25 transition-colors"
              disabled={isGeneratingWorkflow}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => handleGenerate(false)}
              disabled={!prompt.trim() || isGeneratingWorkflow}
              className="w-full sm:w-auto px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] bg-white/[0.03] hover:bg-white/[0.08] text-white border border-white/[0.18] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isGeneratingWorkflow ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#38BDF8]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
              )}
              Generate Workflow
            </button>

            <button
              type="button"
              onClick={() => handleGenerate(true)}
              disabled={!prompt.trim() || isGeneratingWorkflow}
              className="w-full sm:w-auto px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/60 text-emerald-300 hover:text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isGeneratingWorkflow ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              Generate &amp; Auto-Run
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
