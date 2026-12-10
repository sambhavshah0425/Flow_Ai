import React, { useState, useEffect, useRef } from 'react';
import { useExecutionStore } from '../store/useExecutionStore';
import {
  Terminal,
  Activity,
  CheckCircle,
  ChevronUp,
  ChevronDown,
  Clock,
  Zap,
  Code2,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2
} from 'lucide-react';

// Saves content to the user's disk via a temporary object URL. Using a Blob
// (rather than the node's data: URL) is more reliable for large content and is
// triggered by a real click, so browsers won't block it.
function triggerDownload(fileName, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content ?? ''], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'output.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Strip Markdown markers to clean, readable plain text (for .txt downloads & display)
function markdownToPlainText(md) {
  return String(md)
    .replace(/\r\n/g, '\n')
    .replace(/^#{1,6}\s+/gm, '')                 // headings
    .replace(/\*\*(.+?)\*\*/g, '$1')             // bold
    .replace(/__(.+?)__/g, '$1')
    .replace(/`([^`]+?)`/g, '$1')                // inline code
    .replace(/^\s*[-*+]\s+/gm, '• ')             // bullets
    .replace(/^\s*(\d+)\.\s+/gm, '$1. ')         // ordered items
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1 ($2)')   // links
    .replace(/(^|[^*])\*(?!\*)(.+?)\*(?!\*)/g, '$1$2') // italic *x*
    .replace(/(^|[^_])_(?!_)(.+?)_(?!_)/g, '$1$2')     // italic _x_
    .trim();
}

// Inline Markdown -> HTML (bold, italic, code, links)
function inlineMd(s) {
  let out = escapeHtml(s);
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/__(.+?)__/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*(?!\*)(.+?)\*(?!\*)/g, '$1<em>$2</em>');
  out = out.replace(/`([^`]+?)`/g, '<code>$1</code>');
  out = out.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
  return out;
}

// Block-level Markdown -> HTML (headings, bullet/ordered lists, paragraphs)
function markdownToHtml(md) {
  const lines = String(md).replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let inList = false;
  const closeList = () => { if (inList) { html += '</ul>'; inList = false; } };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) { closeList(); continue; }

    let m;
    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      closeList();
      const lvl = m[1].length;
      html += `<h${lvl}>${inlineMd(m[2])}</h${lvl}>`;
    } else if ((m = line.match(/^\s*(?:[-*+]|\d+\.)\s+(.*)$/))) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${inlineMd(m[1])}</li>`;
    } else {
      closeList();
      html += `<p>${inlineMd(line)}</p>`;
    }
  }
  closeList();
  return html;
}

function buildHtmlDoc(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    max-width: 760px; margin: 48px auto; padding: 0 24px; line-height: 1.65; color: #1a1a1a; }
  h1,h2,h3,h4 { line-height: 1.25; margin: 1.4em 0 0.5em; }
  h1 { font-size: 1.8em; } h2 { font-size: 1.4em; } h3 { font-size: 1.15em; }
  ul { padding-left: 1.4em; } li { margin: 0.25em 0; }
  code { background: #f2f2f2; padding: 1px 6px; border-radius: 4px; font-family: ui-monospace, monospace; font-size: 0.9em; }
  a { color: #2563eb; }
  @media (prefers-color-scheme: dark) {
    body { background: #0f172a; color: #e2e8f0; } code { background: #1e293b; } a { color: #60a5fa; }
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

// Convert any node payload into clear, human-readable text + optional structured details
function formatNodeOutput(type, value) {
  if (value == null) return { summary: '', meta: [] };
  if (typeof value !== 'object') return { summary: String(value), meta: [] };

  switch (type) {
    case 'ollama':
    case 'gemini':
      return {
        summary: markdownToPlainText(value.text || ''),
        meta: [
          value.model && `Model: ${value.model}`,
          value.tokensUsed !== undefined && `${value.tokensUsed} tokens`
        ].filter(Boolean)
      };

    case 'text':
      return {
        summary: String(value.text ?? ''),
        meta: [value.charCount !== undefined && `${value.charCount} chars`].filter(Boolean)
      };

    case 'pdf':
      return {
        summary: String(value.text ?? ''),
        meta: [
          value.fileName,
          value.pageCount && `${value.pageCount} page${value.pageCount === 1 ? '' : 's'}`,
          value.charCount !== undefined && `${value.charCount.toLocaleString()} chars`
        ].filter(Boolean)
      };

    case 'download':
      return {
        summary: markdownToPlainText(value.content ?? ''),
        meta: [
          value.fileName,
          value.sizeBytes !== undefined && `${value.sizeBytes.toLocaleString()} bytes`
        ].filter(Boolean)
      };

    case 'api': {
      const payload = value.data;
      let formatted = '';
      if (typeof payload === 'string') {
        formatted = payload;
      } else if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        // Turn flat keys into clean "Key: Value" lines when simple, else indented JSON
        const entries = Object.entries(payload);
        const allPrimitive = entries.every(([, v]) => v == null || typeof v !== 'object');
        formatted = allPrimitive
          ? entries.map(([k, v]) => `${k}: ${v}`).join('\n')
          : JSON.stringify(payload, null, 2);
      } else {
        formatted = JSON.stringify(payload, null, 2);
      }
      return {
        summary: formatted,
        meta: [
          `HTTP ${value.status} ${value.statusText || ''}`.trim(),
          value.durationMs !== undefined && `${value.durationMs}ms`
        ].filter(Boolean)
      };
    }

    case 'embed':
      return {
        summary: value.note
          ? value.note
          : `Indexed ${value.chunks} text chunk${value.chunks === 1 ? '' : 's'} (${(value.indexedChars || 0).toLocaleString()} characters) ready for semantic search.`,
        meta: [
          value.model && `Embedding: ${value.model}`,
          value.isLocal ? 'Offline keyword mode' : 'Neural embeddings'
        ].filter(Boolean)
      };

    case 'retrieve': {
      const matches = Array.isArray(value.matches) ? value.matches : [];
      const lines = value.note
        ? value.note
        : matches.length > 0
          ? matches.map((m, i) => `${i + 1}. (${Math.round((m.score || 0) * 100)}% match) ${m.preview}...`).join('\n')
          : String(value.context || 'No matching passages found.');
      return {
        summary: `Query: "${value.query || ''}"\n\n${lines}`,
        meta: [
          `${value.count || 0} match${value.count === 1 ? '' : 'es'}`,
          value.fromChunks !== undefined && `from ${value.fromChunks} chunks`
        ].filter(Boolean)
      };
    }

    case 'condition':
      return {
        summary: `Decision: ${value.result ? 'TRUE' : 'FALSE'} — routed to the ${value.branch === 'true' ? 'True (green)' : 'False (red)'} branch.\nRule checked: "${value.left}" ${value.operator} "${value.right}"`,
        meta: [value.result ? 'Branch: True' : 'Branch: False']
      };

    case 'delay':
      return {
        summary: `Paused workflow branch for ${value.delayedMs}ms.`,
        meta: [value.completedAt && `Resumed at ${new Date(value.completedAt).toLocaleTimeString()}`].filter(Boolean)
      };

    case 'email':
      return {
        summary: `${value.simulated ? 'Simulated local delivery' : value.testMode ? 'Sent via Ethereal Sandbox' : 'Delivered via SMTP'} to ${value.to}\nSubject: ${value.subject}${value.bodyPreview ? `\nPreview: ${value.bodyPreview}` : ''}`,
        meta: [
          value.accepted?.length ? `Accepted: ${value.accepted.join(', ')}` : null,
          value.testMode ? 'Sandbox Mode' : 'SMTP'
        ].filter(Boolean)
      };

    default:
      if (typeof value.text === 'string') return { summary: markdownToPlainText(value.text), meta: [] };
      if (typeof value.content === 'string') return { summary: markdownToPlainText(value.content), meta: [] };
      return { summary: JSON.stringify(value, null, 2), meta: [] };
  }
}

const PREVIEW_CHARS = 320;
const AI_TYPES = new Set(['ollama', 'gemini']);

// Results first: the AI answer and the workflow's final steps are what the user
// ran it for; inputs such as the extracted PDF text go last.
function outputRank(node, sinkIds) {
  if (AI_TYPES.has(node?.type)) return 0;
  if (sinkIds.has(node?.id)) return 1;
  if (node?.type === 'pdf' || node?.type === 'text') return 3;
  return 2;
}

function OutputCard({ node, value }) {
  const [showRaw, setShowRaw] = useState(false);
  const { summary, meta } = formatNodeOutput(node?.type, value);
  // AI answers & sink outputs open in full; long inputs (e.g. PDF text) start collapsed.
  const [expanded, setExpanded] = useState(AI_TYPES.has(node?.type) || !['pdf'].includes(node?.type));
  const isLong = summary.length > PREVIEW_CHARS;
  const display = isLong && !expanded ? summary.slice(0, PREVIEW_CHARS) + '…' : summary;

  // Download nodes carry a downloadUrl + content; show real save-to-disk buttons
  const isDownloadable =
    value && typeof value === 'object' && value.fileName && (value.content != null || value.downloadUrl);
  const downloadContent = isDownloadable ? (value.content ?? summary) : '';
  const downloadBase = isDownloadable ? value.fileName.replace(/\.[^.]+$/, '') : 'output';
  const emailPreviewUrl = value && typeof value === 'object' ? value.previewUrl : null;

  return (
    <div className="bg-[#0D0D12] p-4 border border-white/[0.1] space-y-2.5 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#38BDF8] font-medium text-xs">{node?.label || node?.id}</span>
          {node?.type && (
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-400 bg-white/[0.03] px-1.5 py-0.5 border border-white/[0.1]">
              {node.type}
            </span>
          )}
          {meta.map((tag, i) => (
            <span key={i} className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {emailPreviewUrl && (
            <a
              href={emailPreviewUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:text-sky-300"
            >
              <ExternalLink className="w-3 h-3" /> Open Email Preview
            </a>
          )}
          {isDownloadable && (
            <>
              <button
                onClick={() => triggerDownload(value.fileName, downloadContent)}
                className="flex items-center gap-1 text-[11px] font-semibold text-brand-400 hover:text-brand-300"
                title={`Download ${value.fileName}`}
              >
                <Download className="w-3 h-3" /> {value.fileName}
              </button>
              <button
                onClick={() => triggerDownload(`${downloadBase}.txt`, markdownToPlainText(downloadContent))}
                className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                title={`Download ${downloadBase}.txt (clean text)`}
              >
                <Download className="w-3 h-3" /> TXT
              </button>
              <button
                onClick={() =>
                  triggerDownload(
                    `${downloadBase}.html`,
                    buildHtmlDoc(downloadBase, markdownToHtml(downloadContent)),
                    'text/html;charset=utf-8'
                  )
                }
                className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
                title={`Download ${downloadBase}.html (formatted)`}
              >
                <Download className="w-3 h-3" /> HTML
              </button>
            </>
          )}
          <button
            onClick={() => setShowRaw(!showRaw)}
            className="flex items-center gap-1 text-[10px] font-mono text-slate-500 hover:text-slate-300"
          >
            <Code2 className="w-3 h-3" /> {showRaw ? 'Hide raw JSON' : 'Raw JSON'}
          </button>
        </div>
      </div>

      <div className="text-zinc-100 text-[13px] leading-relaxed whitespace-pre-wrap bg-[#0B0B10] border border-white/[0.085] p-3">
        {display || <span className="italic text-zinc-500">(no output)</span>}
      </div>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#38BDF8] hover:text-white"
        >
          {expanded ? 'Show less' : `Show full output (${summary.length.toLocaleString()} chars)`}
        </button>
      )}

      {showRaw && (
        <pre className="font-mono text-emerald-300 text-[11px] whitespace-pre-wrap overflow-x-auto bg-[#09090D] p-3 border border-white/[0.085]">
          {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
        </pre>
      )}
    </div>
  );
}

export function ExecutionConsole({ nodes = [], edges = [] }) {
  const [isOpen, setIsOpen] = useState(true);
  const [isExpandedHeight, setIsExpandedHeight] = useState(false);
  const [activeTab, setActiveTab] = useState('logs'); // 'logs' | 'outputs' | 'metrics'

  const { logs, metrics, nodeOutputs, isExecuting } = useExecutionStore();
  const prevExecutingRef = useRef(isExecuting);

  // Only show one card per REAL node (matched by actual node.id), skipping the
  // label/type alias keys the backend also stores for {{...}} template lookups.
  const realNodeIds = new Set(nodes.map((n) => n.id));
  const nodesById = Object.fromEntries(nodes.map((n) => [n.id, { id: n.id, label: n.data?.label, type: n.type }]));
  const sourceIds = new Set(edges.map((e) => e.source));
  const sinkIds = new Set(nodes.filter((n) => !sourceIds.has(n.id)).map((n) => n.id));
  const dedupedOutputs = Object.entries(nodeOutputs)
    .filter(([key]) => realNodeIds.has(key))
    .sort(([a], [b]) => outputRank(nodesById[a], sinkIds) - outputRank(nodesById[b], sinkIds));

  // Switch to Logs when a run starts, then automatically reveal the clear Outputs tab when a run finishes cleanly
  useEffect(() => {
    if (!prevExecutingRef.current && isExecuting) {
      setIsOpen(true);
      setActiveTab('logs');
    } else if (prevExecutingRef.current && !isExecuting && metrics && dedupedOutputs.length > 0) {
      setIsOpen(true);
      setActiveTab('outputs');
    }
    prevExecutingRef.current = isExecuting;
  }, [isExecuting, metrics, dedupedOutputs.length]);

  return (
    <div className="bg-[#0B0B10]/96 border-t border-white/[0.085] backdrop-blur-xl transition-all duration-300 z-30 text-white">
      {/* Header Bar */}
      <div className="h-10 px-4 bg-[#0D0D12] border-b border-white/[0.085] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 lp-mono text-[11px] uppercase tracking-[0.18em] text-zinc-200 hover:text-white"
          >
            <Terminal className="w-3.5 h-3.5 text-[#38BDF8]" />
            Execution Console
            {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>

          {/* Status Pills */}
          {isExecuting && (
            <span className="flex items-center gap-1.5 text-[10px] text-[#38BDF8] font-mono uppercase px-2 py-0.5 bg-[#38BDF8]/10 border border-[#38BDF8]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-ping" /> Executing DAG Pipeline...
            </span>
          )}

          {metrics && !isExecuting && (
            <span className="flex items-center gap-1.5 text-[10px] text-emerald-300 font-mono uppercase px-2 py-0.5 bg-emerald-500/10 border border-emerald-400/30">
              <CheckCircle className="w-3 h-3" /> Execution Complete ({metrics.totalDurationMs}ms)
            </span>
          )}
        </div>

        {/* Tab Buttons & Resize */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setIsOpen(true); setActiveTab('logs'); }}
            className={`px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
              activeTab === 'logs'
                ? 'bg-white/[0.08] border-white/25 text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Logs ({logs.length})
          </button>
          <button
            onClick={() => { setIsOpen(true); setActiveTab('outputs'); }}
            className={`px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
              activeTab === 'outputs'
                ? 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/40'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Outputs ({dedupedOutputs.length})
          </button>
          <button
            onClick={() => { setIsOpen(true); setActiveTab('metrics'); }}
            className={`px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors ${
              activeTab === 'metrics'
                ? 'bg-white/[0.08] border-white/25 text-white'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Metrics
          </button>
          {isOpen && (
            <button
              onClick={() => setIsExpandedHeight(!isExpandedHeight)}
              className="ml-2 p-1 border border-transparent hover:border-white/[0.12] text-zinc-400 hover:text-white transition-colors"
              title={isExpandedHeight ? 'Compact Console' : 'Expand Console'}
            >
              {isExpandedHeight ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Console Drawer Content */}
      {isOpen && (
        <div className={`${isExpandedHeight ? 'h-80' : 'h-56'} overflow-y-auto p-4 text-xs text-zinc-300 space-y-1 transition-all`}>
          {activeTab === 'logs' && (
            <div className="font-mono">
              {logs.length === 0 ? (
                <div className="text-zinc-500 italic py-4 text-center">No execution logs yet. Click "Run Workflow" above to execute.</div>
              ) : (
                logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-3 py-1.5 border-b border-white/[0.06] font-mono text-[11px]">
                    <span className="text-zinc-500 select-none">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className={`uppercase font-bold text-[10px] px-1.5 border ${
                      log.level === 'error' ? 'bg-red-500/15 border-red-400/30 text-red-400' :
                      log.level === 'warn' ? 'bg-amber-500/15 border-amber-400/30 text-amber-300' : 'bg-[#38BDF8]/15 border-[#38BDF8]/30 text-[#38BDF8]'
                    }`}>
                      {log.level}
                    </span>
                    <span className="text-zinc-400">[{log.nodeId}]</span>
                    <span className="text-zinc-200 flex-1">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'outputs' && (
            <div className="space-y-3">
              {dedupedOutputs.length === 0 ? (
                <div className="text-zinc-500 italic py-4 text-center font-sans">No node outputs captured yet. Run a workflow to inspect results here.</div>
              ) : (
                dedupedOutputs.map(([key, value]) => (
                  <OutputCard key={key} node={nodesById[key] || { id: key }} value={value} />
                ))
              )}
            </div>
          )}

          {activeTab === 'metrics' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.085] border border-white/[0.085] font-mono">
              <div className="bg-[#0D0D12] p-4">
                <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 flex items-center gap-1.5"><Clock className="w-3 h-3 text-[#38BDF8]" /> Total Duration</div>
                <div className="text-base font-medium text-white mt-1.5">{metrics?.totalDurationMs || 0} ms</div>
              </div>
              <div className="bg-[#0D0D12] p-4">
                <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 flex items-center gap-1.5"><Zap className="w-3 h-3 text-[#EC4899]" /> AI Tokens Used</div>
                <div className="text-base font-medium text-[#EC4899] mt-1.5">{metrics?.tokensUsed || 0} Tokens</div>
              </div>
              <div className="bg-[#0D0D12] p-4">
                <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 flex items-center gap-1.5"><Activity className="w-3 h-3 text-emerald-400" /> Nodes Executed</div>
                <div className="text-base font-medium text-emerald-400 mt-1.5">{metrics?.nodesExecuted || 0} Nodes</div>
              </div>
              <div className="bg-[#0D0D12] p-4">
                <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 flex items-center gap-1.5"><Code2 className="w-3 h-3 text-amber-300" /> Retries Triggered</div>
                <div className="text-base font-medium text-amber-300 mt-1.5">{metrics?.retryCount || 0}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
