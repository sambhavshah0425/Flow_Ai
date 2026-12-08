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

import { Play, Save, Check, Loader2, ArrowLeft, Sparkles, Bot, Layers, ChevronDown } from 'lucide-react';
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
  const { isOpen: isChatOpen, open: openChat, close: closeChat, recheckConnection } = useCopilotStore();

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
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-dark-900 overflow-hidden relative">
      {/* Builder Top Bar */}
      <div className="h-14 bg-dark-800/90 border-b border-dark-700/80 px-4 flex items-center justify-between backdrop-blur-md z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-dark-700 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={workflowName}
            onChange={(e) => useWorkflowStore.setState({ workflowName: e.target.value })}
            className="bg-transparent text-sm font-bold text-white focus:outline-none focus:bg-dark-900/60 px-2 py-1 rounded border border-transparent focus:border-dark-700 font-sans"
          />

          {/* Quick Templates Menu */}
          <div className="relative">
            <button
              onClick={() => setTemplatesOpen(!templatesOpen)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-dark-700/60 hover:bg-dark-700 text-slate-300 hover:text-white border border-dark-600 flex items-center gap-1.5 transition-colors"
              title="Load a ready-to-run workflow template"
            >
              <Layers className="w-3.5 h-3.5 text-brand-400" />
              <span className="hidden sm:inline">Templates</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {templatesOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-dark-800 border border-dark-600 rounded-xl shadow-2xl p-1.5 z-50 space-y-1">
                {WORKFLOW_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => handleSelectTemplate(tpl)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-dark-700/80 transition-colors"
                  >
                    <div className="text-xs font-semibold text-white">{tpl.name}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1">{tpl.description}</div>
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
            onClick={() => (isChatOpen ? closeChat() : openChat())}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${isChatOpen
                ? 'bg-teal-500 text-slate-950 border-teal-400'
                : 'bg-teal-500/10 text-teal-300 border-teal-500/30 hover:bg-teal-500/20'
              }`}
            title="Chat with the local Qwen AI to build this workflow"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Chat with Qwen</span>
          </button>

          <button
            onClick={() => setIsCopilotOpen(true)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-600 to-brand-600 hover:from-purple-500 hover:to-brand-500 text-white flex items-center gap-1.5 shadow-lg shadow-purple-500/20 border border-purple-400/30 transition-all group"
            title="Prompt-to-DAG Autonomous Generator"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>AI Copilot</span>
          </button>

          <button
            onClick={handleSaveWorkflow}
            disabled={isSaving}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all ${justSaved
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-dark-700 hover:bg-dark-600 text-slate-200 hover:text-white border-dark-600'
              }`}
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : justSaved ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {isSaving ? 'Saving...' : justSaved ? 'Saved!' : 'Save Workflow'}
          </button>

          <button
            onClick={handleRunWorkflow}
            disabled={isExecuting}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition-all"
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
            className="bg-dark-900"
          >
            <Background color="#374151" gap={20} size={1} />
            <Controls className="!bg-dark-800 !border-dark-700 !fill-slate-200" />
            <MiniMap className="!bg-dark-800/80 !border-dark-700" nodeColor="#3b82f6" />
          </ReactFlow>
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
