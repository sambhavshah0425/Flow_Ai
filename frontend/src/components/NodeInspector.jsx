import React, { useState, useEffect } from 'react';
import { useWorkflowStore } from '../store/useWorkflowStore';
import { api } from '../services/api';
import { Settings, Trash2, RefreshCw, Upload, FileText, X, Check } from 'lucide-react';

const MAX_PDF_MB = 8;

const OUTPUT_HINTS = {
  text: ['text', 'charCount'],
  pdf: ['text', 'fileName', 'pageCount'],
  ollama: ['text', 'model', 'tokensUsed'],
  gemini: ['text', 'model', 'tokensUsed'],
  api: ['data', 'status', 'statusText'],
  condition: ['branch', 'result'],
  embed: ['chunks', 'model', 'indexedChars'],
  retrieve: ['context', 'matches', 'count'],
  email: ['messageId', 'accepted', 'previewUrl'],
  delay: ['delayedMs', 'completedAt'],
  download: ['fileName', 'content', 'sizeBytes']
};

export function NodeInspector() {
  const { nodes, selectedNodeId, setSelectedNodeId, updateNodeData, deleteNode } = useWorkflowStore();

  const [pdfUploading, setPdfUploading] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  const handleClose = () => {
    setSelectedNodeId(null);
  };

  useEffect(() => {
    if (!selectedNode) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedNodeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNode, setSelectedNodeId]);

  if (!selectedNode) {
    return null;
  }

  const { id, type, data } = selectedNode;
  const outputFields = OUTPUT_HINTS[type] || ['text'];

  const handleChange = (key, val) => {
    updateNodeData(id, { [key]: val });
  };

  const handlePdfFile = async (file) => {
    if (!file) return;
    setPdfError('');

    if (file.type && file.type !== 'application/pdf') {
      setPdfError('Please choose a PDF file.');
      return;
    }
    if (file.size > MAX_PDF_MB * 1024 * 1024) {
      setPdfError(`File too large (max ${MAX_PDF_MB}MB).`);
      return;
    }

    setPdfUploading(true);
    try {
      // Read the file as a data URL, then let the backend extract real text
      const dataBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });

      const res = await api.post('/upload/pdf', { fileName: file.name, dataBase64 });
      const { text, pageCount, charCount, fileName } = res.data;

      updateNodeData(id, {
        text,
        fileName,
        pageCount,
        extractedChars: charCount
      });
    } catch (err) {
      setPdfError(err.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setPdfUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Node Configuration"
    >
      <div
        className="w-full max-w-xl max-h-[86vh] bg-[#0D0D12] border border-white/[0.15] flex flex-col shadow-2xl text-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="h-[2px] w-full shrink-0"
          style={{
            background:
              'linear-gradient(135deg, #6366F1 0%, #38BDF8 28%, #FACC15 55%, #F97316 78%, #EC4899 100%)',
          }}
        />

        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/[0.085] shrink-0">
          <div className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-[#38BDF8]" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="lp-mono font-medium text-xs text-white uppercase tracking-[0.18em]">
                  Node Configuration
                </h3>
                <span className="lp-mono text-[10px] uppercase px-2 py-0.5 border border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#38BDF8]">
                  {type}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                deleteNode(id);
                handleClose();
              }}
              className="p-1.5 border border-white/[0.1] hover:border-red-400/40 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Delete Node"
              aria-label="Delete Node"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleClose}
              className="p-1.5 border border-white/[0.1] hover:border-white/30 text-zinc-400 hover:text-white transition-colors"
              title="Close (Esc)"
              aria-label="Close Node Configuration"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Config Body */}
        <div className="p-6 flex flex-col gap-5 overflow-y-auto flex-1">
          {/* Basic Meta */}
      <div className="space-y-3">
        <div>
          <label className="block lp-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-1">Node Identifier</label>
          <input
            type="text"
            value={id}
            disabled
            className="w-full bg-[#0B0B10] border border-white/[0.1] px-2.5 py-1.5 text-xs text-zinc-400 font-mono"
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {outputFields.map((field) => (
              <span
                key={field}
                className="text-[10px] font-mono bg-[#0B0B10] text-[#38BDF8] border border-white/[0.12] px-1.5 py-0.5 select-all"
                title="Copy/reference this output in downstream nodes"
              >
                {`{{${id}.${field}}}`}
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block lp-mono text-[10px] uppercase tracking-[0.16em] text-zinc-300 mb-1">Display Title / Label</label>
          <input
            type="text"
            value={data.label || ''}
            onChange={(e) => handleChange('label', e.target.value)}
            className="w-full bg-[#0B0B10] border border-white/[0.14] px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#38BDF8] font-medium"
          />
        </div>
      </div>

      {/* Type Specific Fields */}
      <div className="space-y-4 pt-2 border-t border-white/[0.085]">
        {type === 'text' && (
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span>Text / Prompt Input</span>
              <span className="text-[10px] text-brand-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
            </label>
            <textarea
              rows={5}
              value={data.text || ''}
              onChange={(e) => handleChange('text', e.target.value)}
              className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-brand-500 font-mono"
              placeholder="Enter text or variables like {{pdf_1.text}}"
            />
          </div>
        )}

        {type === 'pdf' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Upload PDF File</label>
              <label
                className={`flex items-center justify-center gap-2 w-full bg-dark-900 border border-dashed rounded-lg px-2.5 py-3 text-xs transition-colors ${
                  pdfUploading
                    ? 'border-brand-500 text-brand-400 cursor-wait'
                    : 'border-dark-600 text-slate-300 hover:border-brand-500 hover:text-brand-400 cursor-pointer'
                }`}
              >
                {pdfUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {pdfUploading ? 'Extracting text…' : 'Choose a PDF to extract'}
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={pdfUploading}
                  onChange={(e) => { handlePdfFile(e.target.files?.[0]); e.target.value = ''; }}
                  className="hidden"
                />
              </label>
              {pdfError && <p className="text-[10px] text-red-400 mt-1">{pdfError}</p>}
            </div>

            {data.fileName && (
              <div className="bg-dark-900/60 border border-dark-700 rounded-lg px-2.5 py-2 space-y-0.5 text-[10px]">
                <div className="text-emerald-400 font-mono flex items-center gap-1.5 truncate">
                  <FileText className="w-3 h-3 shrink-0" /> {data.fileName}
                </div>
                <div className="text-slate-400">
                  {(data.pageCount || 0)} page{data.pageCount === 1 ? '' : 's'} ·{' '}
                  {(data.extractedChars ?? data.text?.length ?? 0).toLocaleString()} chars extracted
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Extracted Text (editable)</label>
              <textarea
                rows={5}
                value={data.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2 text-xs text-white font-mono"
                placeholder="Upload a PDF above, or paste/edit text manually…"
              />
            </div>
          </div>
        )}

        {(type === 'ollama' || type === 'gemini') && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Local Model (Ollama)</label>
              <select
                value={data.model && !/^gemini/i.test(data.model) ? data.model : 'qwen3:1.7b'}
                onChange={(e) => handleChange('model', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
              >
                <option value="qwen3:1.7b">qwen3:1.7b (Fast, 8GB RAM friendly)</option>
                <option value="flowforge-qwen">flowforge-qwen (Custom Trained / Modelfile)</option>
                <option value="qwen2.5:3b">qwen2.5:3b (Balanced 3B Qwen2.5)</option>
                <option value="qwen3:4b">qwen3:4b (Higher accuracy, slower)</option>
                <option value="qwen3:8b">qwen3:8b (Heavy, needs 16GB RAM)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1">
                {data.model === 'flowforge-qwen'
                  ? <>Create with <span className="font-mono text-teal-400">ollama create flowforge-qwen -f training/Modelfile</span></>
                  : <>Pull it once with <span className="font-mono text-teal-400">ollama pull {data.model && !/^gemini/i.test(data.model) ? data.model : 'qwen3:1.7b'}</span></>}
              </p>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Answer Format</label>
              <select
                value={data.responseFormat || 'text'}
                onChange={(e) => handleChange('responseFormat', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white"
              >
                <option value="concise">Concise &amp; Precise (Recommended)</option>
                <option value="rag_grounded">Strict RAG Grounded (No Guessing)</option>
                <option value="json">Strict JSON Output</option>
                <option value="text">Standard Freeform Text</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Prompt</span>
                <span className="text-[10px] text-teal-400 font-mono">&#123;&#123;node.output&#125;&#125;</span>
              </label>
              <textarea
                rows={4}
                value={data.prompt || ''}
                onChange={(e) => handleChange('prompt', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-teal-500"
                placeholder="Summarize {{text_1.text}} into bullet points"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">System Instructions (optional)</label>
              <textarea
                rows={2}
                value={data.system || ''}
                onChange={(e) => handleChange('system', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-teal-500"
                placeholder="Role, rules, or output fields..."
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Temperature ({data.temperature !== undefined ? data.temperature : 0.2})
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={data.temperature !== undefined ? data.temperature : 0.2}
                  onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Max Tokens</label>
                <select
                  value={data.maxTokens !== undefined ? String(data.maxTokens) : '384'}
                  onChange={(e) => handleChange('maxTokens', parseInt(e.target.value, 10))}
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2 py-1 text-xs text-white font-mono"
                >
                  <option value="256">256 (Ultra Fast)</option>
                  <option value="384">384 (Fast Default)</option>
                  <option value="512">512 (Balanced)</option>
                  <option value="768">768 (Detailed)</option>
                  <option value="1536">1536 (Long)</option>
                  <option value="0">Unlimited</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {type === 'api' && (() => {
          const method = (data.method || 'GET').toUpperCase();
          const hasBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
          const headersValue = typeof data.headers === 'object' && data.headers !== null
            ? JSON.stringify(data.headers, null, 2)
            : (data.headers || '');
          const bodyValue = typeof data.body === 'object' && data.body !== null
            ? JSON.stringify(data.body, null, 2)
            : (data.body || '');

          return (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">HTTP Method</label>
                <select
                  value={method}
                  onChange={(e) => handleChange('method', e.target.value)}
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                  <span>Request Endpoint URL</span>
                  <span className="text-[10px] text-emerald-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
                </label>
                <input
                  type="text"
                  value={data.url || ''}
                  onChange={(e) => handleChange('url', e.target.value)}
                  placeholder="https://jsonplaceholder.typicode.com/posts/1"
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                  <span>Headers (JSON, optional)</span>
                  <span className="text-[10px] text-emerald-400 font-mono">&#123;&#123;secrets.*&#125;&#125;</span>
                </label>
                <textarea
                  rows={2}
                  value={headersValue}
                  onChange={(e) => handleChange('headers', e.target.value)}
                  placeholder='{"Authorization": "Bearer {{secrets.API_KEY}}"}'
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              {hasBody && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                    <span>Request Body (JSON or Text)</span>
                    <span className="text-[10px] text-emerald-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
                  </label>
                  <textarea
                    rows={3}
                    value={bodyValue}
                    onChange={(e) => handleChange('body', e.target.value)}
                    placeholder='{"title": "{{text_1.text}}"}'
                    className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Request Timeout (ms)</label>
                <input
                  type="number"
                  min="500"
                  max="30000"
                  value={data.timeoutMs || 10000}
                  onChange={(e) => handleChange('timeoutMs', parseInt(e.target.value, 10) || 10000)}
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
            </div>
          );
        })()}

        {type === 'email' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">To</label>
              <input
                type="text"
                value={data.to || ''}
                onChange={(e) => handleChange('to', e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Subject</label>
              <input
                type="text"
                value={data.subject || ''}
                onChange={(e) => handleChange('subject', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Body</span>
                <span className="text-[10px] text-sky-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
              </label>
              <textarea
                rows={4}
                value={data.body || ''}
                onChange={(e) => handleChange('body', e.target.value)}
                placeholder="{{ollama_1.text}}"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
              />
            </div>
            <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={data.isHtml === true}
                onChange={(e) => handleChange('isHtml', e.target.checked)}
                className="accent-sky-500"
              />
              Send body as HTML
            </label>

            <label className="flex items-start gap-2 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={data.testMode === true}
                onChange={(e) => handleChange('testMode', e.target.checked)}
                className="accent-amber-500 mt-0.5"
              />
              <span>Sandbox Test Mode (uses Ethereal preview if Vault SMTP secrets aren&apos;t set; sends real email once Vault keys exist)</span>
            </label>

            <div className="pt-3 border-t border-dark-700/60 space-y-3">
              <h4 className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">SMTP connection</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Keep credentials in the <span className="text-brand-400">Secrets Vault</span> and reference them here (e.g.{' '}
                <span className="font-mono">&#123;&#123;secrets.SMTP_PASS&#125;&#125;</span>). For Gmail, use an{' '}
                <span className="text-slate-300">App Password</span>, host <span className="font-mono">smtp.gmail.com</span>, port <span className="font-mono">465</span>.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] text-slate-400 mb-1">Host</label>
                  <input type="text" value={data.smtpHost || ''} onChange={(e) => handleChange('smtpHost', e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 rounded-lg px-2 py-1 text-xs text-white font-mono" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Port</label>
                  <input type="number" value={data.smtpPort || 587} onChange={(e) => handleChange('smtpPort', parseInt(e.target.value, 10) || 587)}
                    className="w-full bg-dark-900 border border-dark-700 rounded-lg px-2 py-1 text-xs text-white font-mono" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">User</label>
                  <input type="text" value={data.smtpUser || ''} onChange={(e) => handleChange('smtpUser', e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 rounded-lg px-2 py-1 text-xs text-white font-mono" />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] text-slate-400 mb-1">Password</label>
                  <input type="text" value={data.smtpPass || ''} onChange={(e) => handleChange('smtpPass', e.target.value)}
                    className="w-full bg-dark-900 border border-dark-700 rounded-lg px-2 py-1 text-xs text-white font-mono" />
                </div>
              </div>
            </div>
          </div>
        )}

        {type === 'embed' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Text to index</span>
                <span className="text-[10px] text-violet-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
              </label>
              <textarea
                rows={4}
                value={data.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                placeholder="{{pdf.text}}"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Chunk size (chars)</label>
                <input
                  type="number"
                  min="100"
                  value={data.chunkSize || 900}
                  onChange={(e) => handleChange('chunkSize', parseInt(e.target.value, 10) || 900)}
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Overlap (chars)</label>
                <input
                  type="number"
                  min="0"
                  value={data.overlap ?? 150}
                  onChange={(e) => handleChange('overlap', parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Splits the text into chunks and embeds each one (local Ollama embeddings or offline fallback). Wire a <span className="text-cyan-400">Retrieve</span> node after this to search them.
            </p>
          </div>
        )}

        {type === 'retrieve' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Query</span>
                <span className="text-[10px] text-cyan-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
              </label>
              <textarea
                rows={3}
                value={data.query || ''}
                onChange={(e) => handleChange('query', e.target.value)}
                placeholder="What are the payment terms?"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Top K chunks</label>
              <input
                type="number"
                min="1"
                max="20"
                value={data.topK || 4}
                onChange={(e) => handleChange('topK', parseInt(e.target.value, 10) || 4)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Returns the most relevant chunks as <span className="font-mono text-cyan-400">{`{{${id}.context}}`}</span> — feed that into a Local AI node’s prompt to answer from your document.
            </p>
          </div>
        )}

        {type === 'condition' && (() => {
          const UNARY = ['is_empty', 'is_not_empty', 'is_true', 'is_false'];
          const op = data.operator || 'contains';
          const showRight = !UNARY.includes(op);
          return (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                  <span>Left value</span>
                  <span className="text-[10px] text-brand-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
                </label>
                <input
                  type="text"
                  value={data.leftValue || ''}
                  onChange={(e) => handleChange('leftValue', e.target.value)}
                  placeholder="{{ollama_1.text}}"
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Operator</label>
                <select
                  value={op}
                  onChange={(e) => handleChange('operator', e.target.value)}
                  className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                >
                  <option value="equals">equals</option>
                  <option value="not_equals">not equals</option>
                  <option value="contains">contains</option>
                  <option value="not_contains">not contains</option>
                  <option value="starts_with">starts with</option>
                  <option value="ends_with">ends with</option>
                  <option value="gt">greater than (&gt;)</option>
                  <option value="gte">greater or equal (&ge;)</option>
                  <option value="lt">less than (&lt;)</option>
                  <option value="lte">less or equal (&le;)</option>
                  <option value="regex">matches regex</option>
                  <option value="is_empty">is empty</option>
                  <option value="is_not_empty">is not empty</option>
                  <option value="is_true">is true</option>
                  <option value="is_false">is false</option>
                </select>
              </div>
              {showRight && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                    <span>Right value</span>
                    <span className="text-[10px] text-brand-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
                  </label>
                  <input
                    type="text"
                    value={data.rightValue || ''}
                    onChange={(e) => handleChange('rightValue', e.target.value)}
                    placeholder="yes"
                    className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
              <p className="text-[10px] text-slate-500 leading-relaxed">
                On <span className="text-emerald-400 font-medium">True</span> the green branch runs; on{' '}
                <span className="text-rose-400 font-medium">False</span> the red branch runs. The other branch is skipped.
              </p>
            </div>
          );
        })()}

        {type === 'delay' && (
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Delay Duration (milliseconds)</label>
            <input
              type="number"
              min="10"
              max="25000"
              value={data.delayMs || 1000}
              onChange={(e) => handleChange('delayMs', parseInt(e.target.value, 10) || 1000)}
              className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
            />
          </div>
        )}

        {type === 'download' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Download File Name</label>
              <input
                type="text"
                value={data.fileName || 'output.txt'}
                onChange={(e) => handleChange('fileName', e.target.value)}
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Content Input Template</span>
                <span className="text-[10px] text-cyan-400 font-mono">&#123;&#123;var&#125;&#125; supported</span>
              </label>
              <textarea
                rows={3}
                value={data.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                placeholder="{{ollama_1.text}}"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg p-2 text-xs text-white font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Retry Policy Configuration */}
      <div className="pt-3 border-t border-white/[0.085] space-y-3">
        <h4 className="lp-mono text-[10px] font-medium text-amber-300 flex items-center gap-1.5 uppercase tracking-[0.16em]">
          <RefreshCw className="w-3.5 h-3.5" /> Exponential Retry Backoff
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block lp-mono text-[10px] text-zinc-400 mb-1">Max Retries</label>
            <input
              type="number"
              min="1"
              max="5"
              value={data.maxRetries || 1}
              onChange={(e) => handleChange('maxRetries', parseInt(e.target.value, 10) || 1)}
              className="w-full bg-[#0B0B10] border border-white/[0.14] px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#38BDF8]"
            />
          </div>
          <div>
            <label className="block lp-mono text-[10px] text-zinc-400 mb-1">Delay (ms)</label>
            <input
              type="number"
              min="100"
              value={data.retryDelayMs || 1000}
              onChange={(e) => handleChange('retryDelayMs', parseInt(e.target.value, 10) || 1000)}
              className="w-full bg-[#0B0B10] border border-white/[0.14] px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#38BDF8]"
            />
          </div>
        </div>
      </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-white/[0.085] bg-[#0B0B10] flex items-center justify-between gap-4 shrink-0">
          <span className="lp-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            Changes sync live // Press ESC to close
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 lp-mono text-[11px] uppercase tracking-[0.16em] bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/60 text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
