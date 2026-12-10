import React from 'react';
import { useWorkflowStore } from '../store/useWorkflowStore';
import { Type, FileText, Globe, Clock, Download, GitBranch, Database, Search, Mail, Plus, Bot } from 'lucide-react';

const NODE_PALETTE = [
  { type: 'text', label: 'Text Input', icon: Type, color: 'text-sky-400 bg-sky-500/10 border-sky-500/25', desc: 'Raw text or prompt variable' },
  { type: 'pdf', label: 'PDF Reader', icon: FileText, color: 'text-rose-400 bg-rose-500/10 border-rose-500/25', desc: 'Extract text from PDF file' },
  { type: 'ollama', label: 'Local AI (Qwen)', icon: Bot, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25', desc: 'Free local AI via Ollama' },
  { type: 'embed', label: 'Embed & Index', icon: Database, color: 'text-violet-400 bg-violet-500/10 border-violet-500/25', desc: 'Chunk & embed text for RAG' },
  { type: 'retrieve', label: 'Retrieve', icon: Search, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25', desc: 'Semantic search over indexed text' },
  { type: 'condition', label: 'Condition', icon: GitBranch, color: 'text-amber-300 bg-amber-500/10 border-amber-500/25', desc: 'Branch on a true/false test' },
  { type: 'api', label: 'REST API', icon: Globe, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25', desc: 'HTTP GET/POST client' },
  { type: 'delay', label: 'Delay Timer', icon: Clock, color: 'text-amber-300 bg-amber-500/10 border-amber-500/25', desc: 'Async execution pause' },
  { type: 'download', label: 'Download File', icon: Download, color: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/25', desc: 'Export output result file' },
  { type: 'email', label: 'Send Email', icon: Mail, color: 'text-pink-400 bg-pink-500/10 border-pink-500/25', desc: 'Send an email via SMTP' }
];

export function NodeSidebar() {
  const addNode = useWorkflowStore((s) => s.addNode);

  return (
    <div className="w-64 bg-[#0D0D12]/95 border-r border-white/[0.085] flex flex-col backdrop-blur-md">
      <div className="px-4 py-3.5 border-b border-white/[0.085]">
        <div className="lp-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 mb-1">
          MODULE // PALETTE
        </div>
        <h3 className="text-xs font-medium text-white tracking-tight">Node Registry (10)</h3>
        <p className="text-[11px] text-zinc-400 mt-0.5">Click a node to insert on canvas</p>
      </div>

      <div className="overflow-y-auto flex-1 divide-y divide-white/[0.085]">
        {NODE_PALETTE.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.type}
              onClick={() => addNode(item.type)}
              className="px-3.5 py-3 cursor-pointer hover:bg-white/[0.03] transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2 border ${item.color} shrink-0`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-zinc-200 group-hover:text-[#38BDF8] transition-colors truncate">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-zinc-500 truncate">{item.desc}</div>
                </div>
              </div>
              <Plus className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors shrink-0" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
