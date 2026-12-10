import React, { useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore, WORKFLOW_TEMPLATES } from '../store/useWorkflowStore';
import { useExecutionStore } from '../store/useExecutionStore';

import { nodeTypes } from '../nodes/nodeTypes';
import { NodeSidebar } from '../components/NodeSidebar';
import { NodeInspector } from '../components/NodeInspector';
import { ExecutionConsole } from '../components/ExecutionConsole';
import { AICopilotModal } from '../components/AICopilotModal';
import { CopilotChatPanel } from '../components/CopilotChatPanel';
import { useCopilotStore } from '../store/useCopilotStore';
import { Relay3DCanvas } from '../landing/components/Relay3DCanvas';
import '../landing/landing.css';

import { Play, Save, Check, Loader2, ArrowLeft, Sparkles, Layers, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function WorkflowBuilderPage() {
  const navigate = useNavigate();
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const {
    currentWorkflowId,
    nodes,
    edges,
    workflowName,
    onNodesChange,
    onEdgesChange,
    setEdges: setStoreEdges,
    setSelectedNodeId,
    saveWorkflow,
    loadTemplateWorkflow,
    isSaving,
    error: saveError
  } = useWorkflowStore();

  const { runCurrentWorkflow, isExecuting, subscribeToSocketEvents, resetExecution } = useExecutionStore();
  const { isOpen: isChatOpen, open: openChat, close: closeChat, recheckConnection, status } = useCopilotStore();

  useEffect(() => {
    subscribeToSocketEvents();
    // Pre-warm Qwen Copilot cache while the user works in the Studio
    recheckConnection();
  }, []);

  const onConnect = useCallback((params) => {
    // Color-code branch edges leaving a Condition node's true/false handles
    const branchColor = params.sourceHandle === 'true' ? '#34d399' : params.sourceHandle === 'false' ? '#f43f5e' : undefined;
    const edge = {
      ...params,
      animated: true,
      type: 'smoothstep',
      ...(branchColor && { style: { stroke: branchColor, strokeWidth: 2 } })
    };
    const newEdges = addEdge(edge, edges);
    setStoreEdges(newEdges);
  }, [edges, setStoreEdges]);

  const onNodeClick = useCallback((_, node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setTemplatesOpen(false);
  }, [setSelectedNodeId]);

  const handleRunWorkflow = async () => {
    const workflowData = {
      name: workflowName,
      nodes,
      edges
    };

    await runCurrentWorkflow(workflowData, currentWorkflowId);
  };

  const handleSaveWorkflow = async () => {
    const ok = await saveWorkflow();
    if (ok) {
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
    }
  };

  const handleSelectTemplate = (tpl) => {
    resetExecution();
    loadTemplateWorkflow(tpl);
    setTemplatesOpen(false);
  };

  return (
    <div className="lp-root h-[calc(100vh-3.5rem)] flex flex-col bg-[#0D0D12] text-white overflow-hidden relative">
      {/* Builder Top Bar */}
      <div className="h-14 bg-[#0D0D12]/95 border-b border-white/[0.085] px-4 flex items-center justify-between backdrop-blur-md z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 border border-white/[0.12] bg-white/[0.02] text-zinc-400 hover:text-white hover:border-white/30 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex flex-col">
            <span className="lp-mono text-[9px] uppercase tracking-[0.2em] text-zinc-500 leading-none mb-1">
              DAG // WORKFLOW CANVAS
            </span>
            <input
              type="text"
              value={workflowName}
              onChange={(e) => useWorkflowStore.setState({ workflowName: e.target.value })}
              className="bg-transparent text-sm font-medium text-white focus:outline-none focus:bg-white/[0.04] px-1.5 py-0.5 border border-transparent focus:border-white/20"
            />
          </div>

          {/* Quick Templates Menu */}
          <div className="relative">
            <button
              onClick={() => setTemplatesOpen(!templatesOpen)}
              className="px-3 py-1.5 lp-mono text-[11px] uppercase tracking-[0.14em] bg-white/[0.02] hover:bg-white/[0.06] text-zinc-300 hover:text-white border border-white/[0.12] flex items-center gap-1.5 transition-colors"
              title="Load a ready-to-run workflow template"
            >
              <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="hidden sm:inline">Templates</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {templatesOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-[#0D0D12] border border-white/[0.15] shadow-2xl p-1.5 z-50 space-y-1">
                {WORKFLOW_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => handleSelectTemplate(tpl)}
                    className="w-full text-left px-3 py-2 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.1] transition-colors"
                  >
                    <div className="text-xs font-medium text-white">{tpl.name}</div>
                    <div className="text-[10px] text-zinc-400 line-clamp-1">{tpl.description}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {saveError && (
            <span className="text-[11px] text-rose-400 mr-1 max-w-[180px] truncate" title={saveError}>
              {saveError}
            </span>
          )}

          <button
            onClick={() => setIsCopilotOpen(true)}
            className="cgpt-cta-btn px-3.5 py-2 lp-mono text-[11px] uppercase tracking-[0.14em] text-white flex items-center gap-1.5 group"
            title="Prompt-to-DAG Autonomous Generator"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Copilot</span>
          </button>

          <button
            onClick={handleSaveWorkflow}
            disabled={isSaving}
            className={`px-3 py-2 lp-mono text-[11px] uppercase tracking-[0.14em] border flex items-center gap-1.5 transition-all ${
              justSaved
                ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300'
                : 'bg-white/[0.02] hover:bg-white/[0.06] text-zinc-200 hover:text-white border-white/[0.14]'
            }`}
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : justSaved ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {isSaving ? 'Saving...' : justSaved ? 'Saved!' : 'Save'}
          </button>

          <button
            onClick={handleRunWorkflow}
            disabled={isExecuting}
            className="px-4 py-2 lp-mono text-[11px] uppercase tracking-[0.16em] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/60 text-emerald-300 hover:text-white flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isExecuting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {isExecuting ? 'Executing...' : 'Run Workflow'}
          </button>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Node Sidebar */}
        <NodeSidebar />

        {/* Center ReactFlow Canvas */}
        <div className="flex-1 h-full relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-[#0D0D12]"
          >
            <Background color="rgba(255,255,255,0.09)" gap={24} size={1} />
            <Controls position="top-left" />
            <MiniMap
              position="bottom-left"
              bgColor="#0B0B10"
              maskColor="rgba(13, 13, 18, 0.72)"
              nodeColor="#38BDF8"
            />
          </ReactFlow>

          {/* Bottom-Right Frameless Floating Waving 3D Robot Launcher for Chat with Qwen */}
          <div className="absolute bottom-3 right-4 z-30">
            <button
              type="button"
              onClick={() => (isChatOpen ? closeChat() : openChat())}
              aria-label="Toggle Chat with Qwen Copilot"
              aria-pressed={isChatOpen}
              className="group relative flex flex-col items-end bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
            >
              {/* Floating speech bubble prompt above robot */}
              <div
                className={`mb-[-10px] mr-4 relative px-3 py-1.5 border backdrop-blur-md transition-all duration-200 ${
                  isChatOpen
                    ? 'bg-[#0D0D12]/95 border-[#38BDF8] text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)]'
                    : 'bg-[#0D0D12]/90 border-white/[0.18] text-zinc-100 group-hover:border-[#38BDF8]/80 group-hover:-translate-y-0.5 shadow-lg'
                }`}
              >
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      status?.online && status?.modelInstalled
                        ? 'bg-emerald-400'
                        : 'bg-[#38BDF8] animate-pulse'
                    }`}
                  />
                  <span className="lp-mono text-[10px] uppercase tracking-[0.16em] text-white">
                    {isChatOpen ? 'Hide Qwen Chat' : 'Chat with Qwen'}
                  </span>
                </div>
                <span
                  className={`absolute -bottom-[5px] right-6 w-2 h-2 rotate-45 border-r border-b ${
                    isChatOpen
                      ? 'bg-[#0D0D12] border-[#38BDF8]'
                      : 'bg-[#0D0D12] border-white/[0.18] group-hover:border-[#38BDF8]/80'
                  }`}
                  aria-hidden="true"
                />
              </div>

              {/* Frameless interactive 3D waving robot */}
              <div className="w-40 h-40 pointer-events-none transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]">
                <Relay3DCanvas embedded waving />
              </div>
            </button>
          </div>
        </div>

        {/* Right Node Inspector */}
        <NodeInspector />

        {/* Qwen chat copilot (slides over the inspector when open) */}
        <CopilotChatPanel />
      </div>

      {/* Bottom Execution Console Drawer */}
      <ExecutionConsole nodes={nodes} edges={edges} />

      {/* AI Copilot Prompt Modal */}
      <AICopilotModal
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
      />
    </div>
  );
}
