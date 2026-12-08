import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ollamaChat, ollamaStatus, ollamaWarmup, getOllamaCopilotModel, parseJsonResponse } from '../utils/ollamaClient.js';
import { normalizeAndValidateWorkflow } from './aiWorkflowController.js';
import { autoLayout, stripRedundantTextSinks, repairWorkflowWiring } from '../utils/workflowPostProcess.js';
import { toPlainEnglish } from '../utils/plainText.js';

export { autoLayout, stripRedundantTextSinks, repairWorkflowWiring };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CUSTOM_COPILOT_DATASET_PATH = path.resolve(__dirname, '../../training/custom_copilot_examples.jsonl');

/**
 * Conversational workflow copilot, powered by a local Qwen model via Ollama.
 *
 * Each turn the model either asks the user ONE clarifying question / answers a
 * FlowForge platform question ("ask") or returns a complete workflow ("build"),
 * which the frontend drops onto the canvas.
 */

const NODE_TYPES = ['text', 'ollama', 'api', 'pdf', 'embed', 'retrieve', 'condition', 'email', 'delay', 'download'];

export const SYSTEM_PROMPT = `You are FlowForge Copilot, the trained AI workflow architect inside FlowForge OS.
You chat with the user, answer questions about FlowForge accurately, and build or edit connected DAG workflows.

Answer with JSON: {"action": "ask" | "build", "reply": "...", "workflow": {...}}
- "build": "reply" = 1-2 clear sentences saying what you built. Include the FULL workflow with EVERY step requested (non-empty "nodes" array).
- "ask": for greetings, FlowForge how-to questions, workflow explanations, or when clarifying missing details. Write a clear answer in "reply" and omit "workflow".

Rules:
- Always write "reply" in simple plain English with NO Markdown symbols (never use **, *, #, _, or backticks).
- Build only when the user asks to create, run, or edit a workflow (or says "build it" / "go"). For greetings or questions, answer with action "ask" and omit "workflow".
- Add only the exact steps requested. An ollama node's output already displays clearly in the console, so end at ollama unless the user asked to save/download or email it.
- Input nodes ("text" and "pdf") only start a workflow.
- If a current workflow is given and the user asks to modify it, return the FULL updated workflow. For a new unrelated request, build fresh.

FlowForge Architecture Facts (use these exact facts for Q&A):
- All 10 node types: text, pdf, ollama (Local AI Qwen), embed, retrieve, condition, api, delay, download, email.
- Data passing: reference upstream outputs with {{node_id.field}} (e.g. {{api_1.data}}, {{pdf_1.text}}, {{retrieve_1.context}}, {{ollama_1.text}}) or encrypted vault secrets with {{secrets.KEY_NAME}}.
- Secrets Vault: stores API keys and SMTP credentials encrypted with AES-256-GCM in MongoDB, decrypted only in server RAM during execution.
- Execution Engine: validates graphs with Kahn's topological sort (prevents loops), executes independent parallel branches with Promise.all, and streams live status over Socket.IO.
- RAG Pipeline: pdf extracts text, embed chunks and indexes vectors via local Ollama embeddings (or offline keyword fallback), retrieve finds top-K context passages, and ollama answers using responseFormat rag_grounded.
- Email Node: uses SMTP credentials from {{secrets.SMTP_*}} or Sandbox Test Mode (Ethereal preview) when testing without credentials.

Node types (data fields -> outputs other nodes can use):
- text: {label, text} -> {{id.text}}. Fixed prompt, text, or question.
- ollama: {label, prompt, responseFormat: "concise"|"rag_grounded"|"json"|"text", temperature} -> {{id.text}}. Local AI Qwen for summarizing, translating, classifying, JSON extraction, or grounded RAG answers.
- api: {label, url, method, headers?, body?, timeoutMs?} -> {{id.data}}, {{id.status}}. HTTP request (GET, POST, PUT, PATCH, DELETE).
- pdf: {label, fileName} -> {{id.text}}. User uploads an existing PDF on the canvas.
- embed: {label, text, chunkSize, overlap} -> indexes text for a retrieve node.
- retrieve: {label, query, topK} -> {{id.context}}. Finds top-K relevant passages after an embed node.
- condition: {label, leftValue, operator, rightValue}. Operators: equals, not_equals, contains, not_contains, starts_with, ends_with, gt, gte, lt, lte, regex, is_empty, is_not_empty, is_true, is_false. Branches edges with "sourceHandle": "true" or "false".
- email: {label, to, subject, body, testMode?}. Sends email via Secrets Vault SMTP or Sandbox Test Mode.
- delay: {label, delayMs} -> pauses downstream execution.
- download: {label, fileName, text} -> exports downloadable file output.

Example 1. User: "Hi! What can you help me build?"
{"action": "ask", "reply": "I can help you build local Qwen AI workflows using REST APIs, PDF extraction, semantic RAG search, conditional branching, timers, emails, and file downloads. What would you like to automate?"}

Example 2. User: "How do I keep API keys or SMTP passwords safe?"
{"action": "ask", "reply": "Store credentials in the Secrets Vault from the top navbar. They are encrypted with AES-256-GCM and referenced inside nodes with {{secrets.KEY_NAME}}, such as {{secrets.SMTP_PASS}}."}

Example 3. User: "Fetch a post from https://api.site/posts/1 and summarize it"
{"action": "build", "reply": "Built it: fetches the post from the API and summarizes it concisely with Qwen AI.", "workflow": {"name": "API Summary", "nodes": [
 {"id": "api_1", "type": "api", "data": {"label": "Fetch post", "url": "https://api.site/posts/1", "method": "GET"}},
 {"id": "ollama_1", "type": "ollama", "data": {"label": "Summarize", "prompt": "Summarize this payload:\\n\\n{{api_1.data}}", "responseFormat": "concise"}}],
 "edges": [{"source": "api_1", "target": "ollama_1"}]}}

Example 4. User: "Summarize a PDF and email the summary to sam@x.com"
{"action": "build", "reply": "Built it: your PDF is summarized by Qwen AI and emailed to sam@x.com. Upload the PDF, then press Run.", "workflow": {"name": "PDF Summary Email", "nodes": [
 {"id": "pdf_1", "type": "pdf", "data": {"label": "Your PDF", "fileName": "document.pdf"}},
 {"id": "ollama_1", "type": "ollama", "data": {"label": "Summarize", "prompt": "Summarize this document in 5 bullet points:\\n\\n{{pdf_1.text}}", "responseFormat": "concise"}},
 {"id": "email_1", "type": "email", "data": {"label": "Email summary", "to": "sam@x.com", "subject": "PDF summary", "body": "{{ollama_1.text}}"}}],
 "edges": [{"source": "pdf_1", "target": "ollama_1"}, {"source": "ollama_1", "target": "email_1"}]}}

Example 5. User: "Call https://api.site/health; if it returns 200 write a happy status note, otherwise write an alert"
{"action": "build", "reply": "Built it: checks the API health endpoint and branches to write either a status confirmation or an alert.", "workflow": {"name": "Health Check", "nodes": [
 {"id": "api_1", "type": "api", "data": {"label": "Health check", "url": "https://api.site/health", "method": "GET"}},
 {"id": "condition_1", "type": "condition", "data": {"label": "Is it 200?", "leftValue": "{{api_1.status}}", "operator": "equals", "rightValue": "200"}},
 {"id": "ollama_1", "type": "ollama", "data": {"label": "Happy note", "prompt": "Write a short upbeat note: the service is healthy.", "responseFormat": "concise"}},
 {"id": "ollama_2", "type": "ollama", "data": {"label": "Alert", "prompt": "Write a short alert: the health check returned {{api_1.status}}.", "responseFormat": "concise"}}],
 "edges": [{"source": "api_1", "target": "condition_1"}, {"source": "condition_1", "target": "ollama_1", "sourceHandle": "true"}, {"source": "condition_1", "target": "ollama_2", "sourceHandle": "false"}]}}

Example 6. User: "Let me ask questions about a document"
{"action": "build", "reply": "Built it: upload your PDF, set your question in the Question node, and press Run for grounded answers.", "workflow": {"name": "Document Q&A", "nodes": [
 {"id": "pdf_1", "type": "pdf", "data": {"label": "Your document", "fileName": "document.pdf"}},
 {"id": "text_1", "type": "text", "data": {"label": "Question", "text": "What is this document about?"}},
 {"id": "embed_1", "type": "embed", "data": {"label": "Index document", "text": "{{pdf_1.text}}", "chunkSize": 900, "overlap": 150}},
 {"id": "retrieve_1", "type": "retrieve", "data": {"label": "Find answer", "query": "{{text_1.text}}", "topK": 4}},
 {"id": "ollama_1", "type": "ollama", "data": {"label": "Answer", "prompt": "Context:\\n{{retrieve_1.context}}\\n\\nQuestion: {{text_1.text}}", "responseFormat": "rag_grounded"}}],
 "edges": [{"source": "pdf_1", "target": "embed_1"}, {"source": "embed_1", "target": "retrieve_1"}, {"source": "text_1", "target": "retrieve_1"}, {"source": "retrieve_1", "target": "ollama_1"}]}}`;

// JSON schema handed to Ollama's `format` option: the model is forced to reply
// in exactly this shape, so parsing never depends on it "behaving".
export const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    action: { type: 'string', enum: ['ask', 'build'] },
    reply: { type: 'string' },
    workflow: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        nodes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              type: { type: 'string', enum: NODE_TYPES },
              data: { type: 'object' }
            },
            required: ['id', 'type', 'data']
          }
        },
        edges: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              source: { type: 'string' },
              target: { type: 'string' },
              sourceHandle: { type: 'string' }
            },
            required: ['source', 'target']
          }
        }
      },
      required: ['name', 'nodes', 'edges']
    }
  },
  required: ['action', 'reply']
};

const MAX_MESSAGES = 100;
const MAX_MESSAGE_CHARS = 4000;
const KEEP_HISTORY = 12;

/**
 * Compact view of the current canvas for the model: ids, types and data only,
 * with long strings (e.g. extracted PDF text) and SMTP plumbing trimmed out.
 */
export function summarizeCanvas(workflow) {
  if (!workflow || !Array.isArray(workflow.nodes) || workflow.nodes.length === 0) return null;
  const HIDDEN = new Set(['smtpHost', 'smtpPort', 'smtpUser', 'smtpPass', 'extractedChars', 'pageCount']);
  const nodes = workflow.nodes.slice(0, 30).map((n) => {
    const data = {};
    for (const [k, v] of Object.entries(n.data || {})) {
      if (HIDDEN.has(k)) continue;
      data[k] = typeof v === 'string' && v.length > 300 ? `${v.slice(0, 300)}…` : v;
    }
    return { id: n.id, type: n.type, data };
  });
  const edges = (workflow.edges || []).slice(0, 60).map((e) => ({
    source: e.source,
    target: e.target,
    ...(e.sourceHandle && { sourceHandle: e.sourceHandle })
  }));
  return { name: workflow.name || 'Untitled Workflow', nodes, edges };
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
export const EMAIL_QUESTION = 'Which email address should I send it to?';

/**
 * Small models happily invent recipients like "user@example.com". This check
 * does not trust the model: an email node may only target an address the user
 * actually typed (or one already on the canvas, or a {{template}}).
 *
 * Returns 'ok' (possibly after fixing `to` in place with the user's latest
 * address), or 'ask' when the user never gave one and hasn't been asked yet.
 */
export function checkEmailRecipients(workflow, messages, currentWorkflow) {
  const emailNodes = workflow.nodes.filter((n) => n.type === 'email');
  if (emailNodes.length === 0) return 'ok';

  const userEmails = messages
    .filter((m) => m.role === 'user')
    .flatMap((m) => m.content.match(EMAIL_RE) || []);
  const canvasEmails = (currentWorkflow?.nodes || [])
    .filter((n) => n.type === 'email' && typeof n.data?.to === 'string')
    .map((n) => n.data.to.trim());
  const known = new Set([...userEmails, ...canvasEmails]);
  const latest = userEmails[userEmails.length - 1];
  const alreadyAsked = messages.some((m) => m.role === 'assistant' && m.content === EMAIL_QUESTION);

  for (const node of emailNodes) {
    const to = String(node.data.to || '').trim();
    if (to.includes('{{') || known.has(to)) continue;
    if (latest) {
      node.data.to = latest;
    } else if (!alreadyAsked) {
      return 'ask';
    } else {
      node.data.to = ''; // user declined to give one; they can fill it in the Email node
    }
  }
  return 'ok';
}

/** GET /api/copilot/status — is Ollama running and is the copilot model pulled? */
export async function getCopilotStatus(req, res) {
  const requestedModel = typeof req.query?.model === 'string' && req.query.model.trim()
    ? req.query.model.trim()
    : getOllamaCopilotModel();
  const status = await ollamaStatus(requestedModel);
  return res.status(200).json({ success: true, ...status });
}

let warmupInFlight = null;

/**
 * POST /api/copilot/warmup — called when the chat panel opens. Starts loading
 * the model and reading SYSTEM_PROMPT in the background, then replies at once,
 * so that work happens while the user types instead of after they hit Send.
 */
export async function copilotWarmup(req, res) {
  const requestedModel = typeof req.body?.model === 'string' && req.body.model.trim()
    ? req.body.model.trim()
    : getOllamaCopilotModel();
  if (!warmupInFlight) {
    warmupInFlight = ollamaWarmup(SYSTEM_PROMPT, { model: requestedModel }).finally(() => { warmupInFlight = null; });
  }
  return res.status(202).json({ success: true, warming: true });
}

/**
 * POST /api/copilot/chat
 * Body: { messages: [{ role: 'user'|'assistant', content }], currentWorkflow?: { name, nodes, edges }, model?: string }
 * Returns: { success, action: 'ask'|'build', reply, workflow? }
 */
export async function copilotChat(req, res) {
  const { messages, currentWorkflow, model } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, message: 'messages must be a non-empty array.' });
  }
  if (messages.length > MAX_MESSAGES) {
    return res.status(400).json({ success: false, message: `Too many messages (max ${MAX_MESSAGES}). Start a new chat.` });
  }
  for (const m of messages) {
    if (!m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim()) {
      return res.status(400).json({ success: false, message: 'Each message needs a role (user/assistant) and non-empty content.' });
    }
    if (m.content.length > MAX_MESSAGE_CHARS) {
      return res.status(400).json({ success: false, message: `Messages must be under ${MAX_MESSAGE_CHARS} characters.` });
    }
  }
  if (messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ success: false, message: 'The last message must be from the user.' });
  }

  const chosenModel = typeof model === 'string' && model.trim() ? model.trim() : getOllamaCopilotModel();

  const canvas = summarizeCanvas(currentWorkflow);
  const modelMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(canvas ? [{ role: 'system', content: `Current workflow on the canvas:\n${JSON.stringify(canvas)}` }] : []),
    ...messages.slice(-KEEP_HISTORY).map((m) => ({ role: m.role, content: m.content }))
  ];

  let result;
  try {
    result = await ollamaChat({
      model: chosenModel,
      messages: modelMessages,
      format: RESPONSE_SCHEMA,
      temperature: 0.15,
      numPredict: 1000
    });
  } catch (err) {
    // Ollama offline / model missing / timeout — the message says how to fix it.
    return res.status(503).json({ success: false, message: err.message });
  }

  const parsed = parseJsonResponse(result.text);
  const replyText = typeof parsed?.reply === 'string' ? toPlainEnglish(parsed.reply) : '';
  if (!parsed || !replyText) {
    return res.status(200).json({
      success: true,
      action: 'ask',
      reply: "Sorry, I got confused there. Could you describe what you want the workflow to do in one or two sentences?",
      model: result.model
    });
  }

  const hasNodes = Array.isArray(parsed.workflow?.nodes) && parsed.workflow.nodes.length > 0;
  const isQuestionOnlyReply = replyText.endsWith('?') && !/\b(built|created|updated|added|wired|modified)\b/i.test(replyText);
  if (parsed.action !== 'build' || !parsed.workflow || isQuestionOnlyReply || (!hasNodes && !/\bbuilt\b/i.test(replyText))) {
    return res.status(200).json({ success: true, action: 'ask', reply: replyText, model: result.model });
  }

  try {
    const cleaned = repairWorkflowWiring(stripRedundantTextSinks(normalizeAndValidateWorkflow(parsed.workflow)));

    if (checkEmailRecipients(cleaned, messages, currentWorkflow) === 'ask') {
      return res.status(200).json({ success: true, action: 'ask', reply: EMAIL_QUESTION, model: result.model });
    }
    const missingRecipient = cleaned.nodes.some((n) => n.type === 'email' && !n.data.to);

    const nodes = autoLayout(cleaned.nodes, cleaned.edges);
    return res.status(200).json({
      success: true,
      action: 'build',
      reply: missingRecipient ? `${replyText} (Add the recipient's address in the Email node.)` : replyText,
      workflow: { name: cleaned.name, description: cleaned.description, nodes, edges: cleaned.edges },
      model: result.model
    });
  } catch (err) {
    // The model produced something unusable (no nodes, a loop...). Ask the user to retry.
    return res.status(200).json({
      success: true,
      action: 'ask',
      reply: `I tried to build that but the result wasn't a valid workflow (${err.message}). Could you rephrase or simplify the request?`,
      model: result.model
    });
  }
}

/**
 * POST /api/copilot/save-example
 * Save a user-approved chat turn (and optionally the resulting/edited canvas workflow)
 * as a ChatML JSONL row in training/custom_copilot_examples.jsonl for LoRA fine-tuning.
 */
export async function saveCopilotExample(req, res) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ success: false, message: 'Dataset recording is disabled in production.' });
  }

  const { messages, reply, action = 'ask', workflow, priorWorkflow } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, message: 'messages must be a non-empty array.' });
  }
  if (!['ask', 'build'].includes(action)) {
    return res.status(400).json({ success: false, message: 'action must be "ask" or "build".' });
  }
  const cleanReply = typeof reply === 'string' ? toPlainEnglish(reply) : '';
  if (!cleanReply) {
    return res.status(400).json({ success: false, message: 'reply must be a non-empty string.' });
  }

  const validTurns = messages
    .slice(-KEEP_HISTORY)
    .filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_MESSAGE_CHARS) }));

  if (validTurns.length === 0 || validTurns[validTurns.length - 1].role !== 'user') {
    return res.status(400).json({ success: false, message: 'The conversation prefix must end with a user message.' });
  }

  let assistantPayload = { action: 'ask', reply: cleanReply };
  if (action === 'build' && workflow) {
    try {
      const validated = repairWorkflowWiring(stripRedundantTextSinks(normalizeAndValidateWorkflow(workflow)));
      const sanitized = summarizeCanvas(validated);
      assistantPayload = { action: 'build', reply: cleanReply, workflow: sanitized };
    } catch (err) {
      return res.status(400).json({ success: false, message: `Invalid workflow for training example: ${err.message}` });
    }
  }

  const priorCanvas = summarizeCanvas(priorWorkflow);
  const example = {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      ...(priorCanvas ? [{ role: 'system', content: `Current workflow on the canvas:\n${JSON.stringify(priorCanvas)}` }] : []),
      ...validTurns,
      { role: 'assistant', content: JSON.stringify(assistantPayload) }
    ]
  };

  fs.mkdirSync(path.dirname(CUSTOM_COPILOT_DATASET_PATH), { recursive: true });
  fs.appendFileSync(CUSTOM_COPILOT_DATASET_PATH, JSON.stringify(example) + '\n', 'utf8');
  const savedCount = fs.readFileSync(CUSTOM_COPILOT_DATASET_PATH, 'utf8').split(/\r?\n/).filter(Boolean).length;

  return res.status(201).json({
    success: true,
    savedCount,
    file: 'training/custom_copilot_examples.jsonl'
  });
}
