import React, { useEffect, useRef, useState } from 'react';
import { useCopilotStore } from '../store/useCopilotStore';
import { useWorkflowStore, isStarterCanvas } from '../store/useWorkflowStore';
import { useExecutionStore } from '../store/useExecutionStore';
import {
  Bot,
  X,
  Send,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  User,
  RefreshCw,
  BookmarkPlus,
  Check,
  Play,
  Copy,
  Square,
  Sparkles
} from 'lucide-react';

const SUGGESTIONS = [
  'Summarize a PDF and email me the summary',
  'Fetch a post from https://jsonplaceholder.typicode.com/posts/1 and summarize it',
  'Answer questions about an uploaded PDF document using RAG',
  'Monitor my API and alert me if status is not 200',
  'How do I keep API keys and SMTP passwords safe?'
];

function StatusBadge({ status }) {
  if (!status) return <span className="text-[10px] text-slate-500">checking…</span>;
  const ready = status.online && status.modelInstalled;
  return (
    <span className={`flex items-center gap-1 text-[10px] font-mono ${ready ? 'text-emerald-400' : 'text-amber-400'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ready ? 'bg-emerald-400' : 'bg-amber-400'}`} />
      {ready ? status.model : status.online ? 'model missing' : 'offline'}
    </span>
  );
}

function SetupHint({ status, onRetry, isChecking }) {
  if (!status || (status.online && status.modelInstalled)) return null;
  const model = status.model || 'qwen3:1.7b';
  return (
    <div className="mx-3 mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 space-y-1.5">
      <div className="font-semibold flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          {status.online ? `Model ${model} is not installed` : 'Ollama is not running'}
        </span>
        <button
          onClick={onRetry}
          disabled={isChecking}
          className="px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-[10px] font-semibold flex items-center gap-1 disabled:opacity-50"
          title="Recheck Ollama status"
        >
          <RefreshCw className={`w-3 h-3 ${isChecking ? 'animate-spin' : ''}`} />
          Retry
        </button>
      </div>
      {!status.online && <p>Install Ollama from <span className="font-mono">ollama.com</span> and start it.</p>}
      <p>Then run in a terminal:</p>
      <code className="block font-mono bg-dark-950 text-teal-300 px-2 py-1 rounded">ollama pull {model}</code>
    </div>
  );
}

function Message({ m, isSaving, isSaved, onSaveExample, onRunWorkflow, isExecuting }) {
  const [copied, setCopied] = useState(false);
  const isUser = m.role === 'user';
  const canSave = !isUser && !m.local && !m.error;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`w-6 h-6 border shrink-0 flex items-center justify-center ${
          isUser
            ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#38BDF8]'
            : m.error
              ? 'bg-red-500/15 border-red-400/40 text-red-400'
              : 'bg-white/[0.04] border-white/[0.15] text-zinc-200'
        }`}
      >
        {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
      </div>
      <div className="max-w-[82%] space-y-1.5">
        <div
          className={`px-3 py-2.5 text-xs leading-relaxed whitespace-pre-wrap border ${
            isUser
              ? 'bg-[#38BDF8]/12 border-[#38BDF8]/40 text-white'
              : m.error
                ? 'bg-red-500/10 border-red-500/35 text-red-200'
                : 'bg-[#0B0B10] border-white/[0.1] text-zinc-100'
          }`}
        >
          {m.content}
        </div>

        {m.built && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-500/10 border border-emerald-400/35 px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Loaded "{m.built.name}" ({m.built.nodeCount} nodes)</span>
            </div>
            {m.built.workflow && (
              <button
                onClick={() => onRunWorkflow(m.built.workflow)}
                disabled={isExecuting}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 font-mono uppercase text-[10px] transition-colors disabled:opacity-50"
              >
                <Play className="w-2.5 h-2.5 fill-current" />
                Run Now
              </button>
            )}
          </div>
        )}

        {!isUser && !m.error && !m.local && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 border border-white/[0.12] bg-white/[0.02] text-zinc-400 hover:text-white transition-colors"
              title="Copy reply"
            >
              {copied ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            {canSave && (
              <button
                onClick={() => onSaveExample(m.id)}
                disabled={isSaving || isSaved}
                title="Save this conversation & workflow to training/custom_copilot_examples.jsonl"
                className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 border transition-colors ${
                  isSaved
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/[0.12] bg-white/[0.02] text-zinc-400 hover:text-[#38BDF8] hover:border-[#38BDF8]/50'
                }`}
              >
                {isSaved ? <Check className="w-2.5 h-2.5" /> : <BookmarkPlus className="w-2.5 h-2.5" />}
                {isSaved ? 'Saved for training' : isSaving ? 'Saving…' : 'Save to train'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function CopilotChatPanel() {
  const {
    isOpen,
    close,
    messages,
    isSending,
    isCheckingStatus,
    status,
    selectedModel,
    setSelectedModel,
    savingMsgId,
    savedMsgIds,
    totalSavedExamples,
    sendMessage,
    cancelSending,
    resetChat,
    recheckConnection,
    saveExampleForMessage
  } = useCopilotStore();

  const nodes = useWorkflowStore((s) => s.nodes);
  const { runCurrentWorkflow, isExecuting } = useExecutionStore();

  const [input, setInput] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isSending]);

  // Live elapsed timer while Qwen is thinking
  useEffect(() => {
    if (!isSending) {
      setElapsedSec(0);
      return undefined;
    }
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isSending]);

  // Automatically poll every 5s only while the panel is open and Qwen isn't ready yet.
  useEffect(() => {
    if (!isOpen || (status?.online && status?.modelInstalled)) return undefined;
    const timer = setInterval(() => {
      recheckConnection();
    }, 5000);
    return () => clearInterval(timer);
  }, [isOpen, status?.online, status?.modelInstalled, recheckConnection]);

  if (!isOpen) return null;

  const submit = (text) => {
    if (!text.trim() || isSending) return;
    sendMessage(text);
    setInput('');
  };

  const onKeyDown = (e) => {
    // Enter sends, Shift+Enter makes a new line
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit(input);
    }
  };

  const chatModels = (status?.models || []).filter((m) => !/embed/i.test(m));
  const canvasAware = !isStarterCanvas(nodes);

  return (
    <div className="absolute top-0 right-0 bottom-0 w-96 max-w-full bg-[#0D0D12]/96 border-l border-white/[0.1] backdrop-blur-xl z-40 flex flex-col shadow-2xl text-white">
      <div
        className="h-[2px] w-full shrink-0"
        style={{
          background:
            'linear-gradient(135deg, #6366F1 0%, #38BDF8 28%, #FACC15 55%, #F97316 78%, #EC4899 100%)',
        }}
      />
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/[0.085] flex items-center justify-between shrink-0 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 border border-[#38BDF8]/35 bg-[#38BDF8]/10 shrink-0">
            <Bot className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-white leading-tight flex items-center gap-1.5">
              <span>Qwen Copilot</span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/30">
                Trained
              </span>
            </div>
            <StatusBadge status={status} />
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {chatModels.length > 1 && (
            <select
              value={selectedModel || status?.model || ''}
              onChange={(e) => setSelectedModel(e.target.value)}
              title="Switch local Qwen Copilot model"
              className="bg-[#0B0B10] border border-white/[0.14] px-1.5 py-1 text-[10px] font-mono text-zinc-200 max-w-[115px] focus:outline-none focus:border-[#38BDF8]"
            >
              {chatModels.map((m) => (
                <option key={m} value={m}>
                  {m.replace(':latest', '')}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={recheckConnection}
            disabled={isCheckingStatus}
            title="Refresh Qwen connection"
            className="p-1.5 border border-transparent hover:border-white/[0.12] text-zinc-400 hover:text-white hover:bg-white/[0.04] disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={resetChat}
            title="New chat"
            className="p-1.5 border border-transparent hover:border-white/[0.12] text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={close}
            title="Close"
            className="p-1.5 border border-transparent hover:border-white/[0.12] text-zinc-400 hover:text-white hover:bg-white/[0.04]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Context Bar */}
      <div className="px-3.5 py-2 bg-[#0B0B10] border-b border-white/[0.085] flex items-center justify-between text-[10px] text-zinc-400 font-mono uppercase tracking-[0.14em]">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-[#38BDF8]" />
          {canvasAware ? `Canvas-aware (${nodes.length} nodes)` : 'Fresh workflow builder'}
        </span>
        <span>100% LOCAL AI</span>
      </div>

      <SetupHint status={status} onRetry={recheckConnection} isChecking={isCheckingStatus} />

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {messages.map((m) => (
          <Message
            key={m.id}
            m={m}
            isSaving={savingMsgId === m.id}
            isSaved={Boolean(savedMsgIds[m.id])}
            onSaveExample={saveExampleForMessage}
            onRunWorkflow={(wf) => runCurrentWorkflow(wf)}
            isExecuting={isExecuting}
          />
        ))}
        {totalSavedExamples !== null && (
          <div className="text-[10px] text-center text-[#38BDF8]/80 font-mono">
            {totalSavedExamples} custom Copilot example{totalSavedExamples === 1 ? '' : 's'} queued for training
          </div>
        )}

        {messages.length === 1 && !isSending && (
          <div className="pt-1 space-y-1.5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-mono px-1">
              Try asking or building:
            </div>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => submit(s)}
                className="w-full text-left text-[11px] text-zinc-300 px-3 py-2.5 bg-[#0B0B10] border border-white/[0.085] hover:border-[#38BDF8]/50 hover:text-white transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {isSending && (
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#38BDF8] bg-[#38BDF8]/10 border border-[#38BDF8]/30 px-3 py-2">
            <span className="flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Qwen is thinking… ({elapsedSec}s)
            </span>
            <button
              onClick={cancelSending}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0D0D12] hover:bg-white/[0.08] text-zinc-300 hover:text-white text-[10px] border border-white/[0.14]"
              title="Stop generating"
            >
              <Square className="w-2.5 h-2.5 fill-current" /> Stop
            </button>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/[0.085] bg-[#0B0B10] shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={isSending}
            placeholder="Ask a question or describe a workflow… (Enter to send)"
            className="flex-1 resize-none bg-[#0D0D12] border border-white/[0.14] focus:border-[#38BDF8] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none disabled:opacity-60"
          />
          <button
            onClick={() => submit(input)}
            disabled={!input.trim() || isSending}
            className="p-2.5 bg-[#38BDF8]/15 hover:bg-[#38BDF8]/30 border border-[#38BDF8]/60 text-[#38BDF8] hover:text-white disabled:opacity-40 transition-colors"
            title="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
