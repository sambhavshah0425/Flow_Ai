import { create } from 'zustand';
import { api } from '../services/api';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';

export const DEFAULT_NODES = [
  {
    id: 'text_1',
    type: 'text',
    position: { x: 100, y: 150 },
    data: { label: 'Input Prompt', text: 'Summarize key insights regarding AI workflow automation.' }
  },
  {
    id: 'ollama_1',
    type: 'ollama',
    position: { x: 450, y: 150 },
    data: {
      label: 'Local AI (Qwen)',
      prompt: '{{text_1.text}}',
      model: 'qwen3:1.7b',
      temperature: 0.2,
      responseFormat: 'concise',
      maxTokens: 768
    }
  },
  {
    id: 'download_1',
    type: 'download',
    position: { x: 800, y: 150 },
    data: { label: 'Download Summary', text: '{{ollama_1.text}}', fileName: 'ai_summary.txt' }
  }
];

const DEFAULT_EDGES = [
  { id: 'e1', source: 'text_1', target: 'ollama_1', type: 'smoothstep', animated: true },
  { id: 'e2', source: 'ollama_1', target: 'download_1', type: 'smoothstep', animated: true }
];

export const WORKFLOW_TEMPLATES = [
  {
    id: 'all_10_showcase',
    name: 'All 10 Nodes Showcase',
    description: 'End-to-end pipeline exercising Text, PDF, API, Embed, Retrieve, Condition, Delay, Qwen AI, Download & Email (Sandbox).',
    nodes: [
      { id: 'text_1', type: 'text', position: { x: 60, y: 80 }, data: { label: 'User Query', text: 'What is the target revenue and SLA?' } },
      { id: 'pdf_1', type: 'pdf', position: { x: 60, y: 270 }, data: { label: 'Contract PDF', fileName: 'q3_contract.pdf', pageCount: 2, text: 'Q3 Enterprise Contract: Target revenue growth is 24% YoY. Uptime SLA guarantee is 99.95% with 15-minute incident response.' } },
      { id: 'api_1', type: 'api', position: { x: 60, y: 470 }, data: { label: 'Fetch Live Data', url: 'https://jsonplaceholder.typicode.com/posts/1', method: 'GET', timeoutMs: 10000 } },
      { id: 'embed_1', type: 'embed', position: { x: 390, y: 270 }, data: { label: 'Embed & Index', text: '{{pdf_1.text}}', chunkSize: 500, overlap: 100 } },
      { id: 'retrieve_1', type: 'retrieve', position: { x: 720, y: 170 }, data: { label: 'Retrieve Context', query: '{{text_1.text}}', topK: 2 } },
      { id: 'condition_1', type: 'condition', position: { x: 1050, y: 170 }, data: { label: 'Context Found?', leftValue: '{{retrieve_1.context}}', operator: 'is_not_empty', rightValue: '' } },
      { id: 'delay_1', type: 'delay', position: { x: 1380, y: 80 }, data: { label: 'Rate Limit Pause', delayMs: 300 } },
      { id: 'ollama_1', type: 'ollama', position: { x: 1700, y: 80 }, data: { label: 'Qwen Grounded AI', prompt: 'Context:\n{{retrieve_1.context}}\n\nAPI Reference:\n{{api_1.data}}\n\nQuestion: {{text_1.text}}', model: 'qwen3:1.7b', temperature: 0.2, responseFormat: 'rag_grounded', maxTokens: 512 } },
      { id: 'download_1', type: 'download', position: { x: 2040, y: 20 }, data: { label: 'Export Report', fileName: 'contract_brief.txt', text: '{{ollama_1.text}}' } },
      { id: 'email_1', type: 'email', position: { x: 2040, y: 190 }, data: { label: 'Notify Team (Sandbox)', to: 'team@flowforge.local', subject: 'Contract Brief Ready', body: '{{ollama_1.text}}', testMode: true, smtpHost: '{{secrets.SMTP_HOST}}', smtpPort: 587, smtpUser: '{{secrets.SMTP_USER}}', smtpPass: '{{secrets.SMTP_PASS}}' } },
      { id: 'text_2', type: 'text', position: { x: 1380, y: 310 }, data: { label: 'Missing Context Fallback', text: 'No matching document context found.' } }
    ],
    edges: [
      { id: 'e_pdf_embed', source: 'pdf_1', target: 'embed_1', type: 'smoothstep', animated: true },
      { id: 'e_text_ret', source: 'text_1', target: 'retrieve_1', type: 'smoothstep', animated: true },
      { id: 'e_embed_ret', source: 'embed_1', target: 'retrieve_1', type: 'smoothstep', animated: true },
      { id: 'e_ret_cond', source: 'retrieve_1', target: 'condition_1', type: 'smoothstep', animated: true },
      { id: 'e_cond_true', source: 'condition_1', target: 'delay_1', sourceHandle: 'true', type: 'smoothstep', animated: true, style: { stroke: '#34d399', strokeWidth: 2 } },
      { id: 'e_cond_false', source: 'condition_1', target: 'text_2', sourceHandle: 'false', type: 'smoothstep', animated: true, style: { stroke: '#f43f5e', strokeWidth: 2 } },
      { id: 'e_api_ai', source: 'api_1', target: 'ollama_1', type: 'smoothstep', animated: true },
      { id: 'e_delay_ai', source: 'delay_1', target: 'ollama_1', type: 'smoothstep', animated: true },
      { id: 'e_ai_dl', source: 'ollama_1', target: 'download_1', type: 'smoothstep', animated: true },
      { id: 'e_ai_email', source: 'ollama_1', target: 'email_1', type: 'smoothstep', animated: true }
    ]
  },
  {
    id: 'pdf_rag',
    name: 'PDF Vector RAG Q&A',
    description: 'Index an uploaded PDF document and answer questions grounded strictly in its content.',
    nodes: [
      { id: 'pdf_1', type: 'pdf', position: { x: 80, y: 120 }, data: { label: 'Upload PDF', fileName: 'policy.pdf', pageCount: 1, text: 'Refund Policy: Customers may request a full refund within 30 days of purchase if usage is under 100 API calls.' } },
      { id: 'text_1', type: 'text', position: { x: 80, y: 310 }, data: { label: 'Question', text: 'Within how many days can a customer get a refund?' } },
      { id: 'embed_1', type: 'embed', position: { x: 420, y: 120 }, data: { label: 'Embed & Index', text: '{{pdf_1.text}}', chunkSize: 900, overlap: 150 } },
      { id: 'retrieve_1', type: 'retrieve', position: { x: 760, y: 200 }, data: { label: 'Retrieve Context', query: '{{text_1.text}}', topK: 4 } },
      { id: 'ollama_1', type: 'ollama', position: { x: 1100, y: 200 }, data: { label: 'Local AI Answer', prompt: 'Context:\n{{retrieve_1.context}}\n\nQuestion: {{text_1.text}}', model: 'qwen3:1.7b', temperature: 0.1, responseFormat: 'rag_grounded', maxTokens: 512 } }
    ],
    edges: [
      { id: 'e1', source: 'pdf_1', target: 'embed_1', type: 'smoothstep', animated: true },
      { id: 'e2', source: 'embed_1', target: 'retrieve_1', type: 'smoothstep', animated: true },
      { id: 'e3', source: 'text_1', target: 'retrieve_1', type: 'smoothstep', animated: true },
      { id: 'e4', source: 'retrieve_1', target: 'ollama_1', type: 'smoothstep', animated: true }
    ]
  },
  {
    id: 'api_branch',
    name: 'API Health Router',
    description: 'Check an HTTP endpoint, branch on HTTP 200 status, and summarize or alert.',
    nodes: [
      { id: 'api_1', type: 'api', position: { x: 100, y: 200 }, data: { label: 'HTTP Check', url: 'https://jsonplaceholder.typicode.com/posts/1', method: 'GET', timeoutMs: 10000 } },
      { id: 'condition_1', type: 'condition', position: { x: 440, y: 200 }, data: { label: 'Status == 200?', leftValue: '{{api_1.status}}', operator: 'equals', rightValue: '200' } },
      { id: 'ollama_1', type: 'ollama', position: { x: 780, y: 100 }, data: { label: 'Summarize Payload', prompt: 'Summarize this API JSON in 2 sentences:\n{{api_1.data}}', model: 'qwen3:1.7b', temperature: 0.2, responseFormat: 'concise', maxTokens: 512 } },
      { id: 'email_1', type: 'email', position: { x: 780, y: 310 }, data: { label: 'Failure Alert', to: 'ops@flowforge.local', subject: 'API Check Failed', body: 'Status returned {{api_1.status}}', testMode: true, smtpHost: '{{secrets.SMTP_HOST}}', smtpPort: 587, smtpUser: '{{secrets.SMTP_USER}}', smtpPass: '{{secrets.SMTP_PASS}}' } }
    ],
    edges: [
      { id: 'e1', source: 'api_1', target: 'condition_1', type: 'smoothstep', animated: true },
      { id: 'e2', source: 'condition_1', target: 'ollama_1', sourceHandle: 'true', type: 'smoothstep', animated: true, style: { stroke: '#34d399', strokeWidth: 2 } },
      { id: 'e3', source: 'condition_1', target: 'email_1', sourceHandle: 'false', type: 'smoothstep', animated: true, style: { stroke: '#f43f5e', strokeWidth: 2 } }
    ]
  }
];

// True when the canvas still holds the untouched starter template (positions and
// selection may have changed, but no node was added, removed or edited).
export function isStarterCanvas(nodes) {
  return (
    nodes.length === DEFAULT_NODES.length &&
    nodes.every((n, i) => n.id === DEFAULT_NODES[i].id && JSON.stringify(n.data) === JSON.stringify(DEFAULT_NODES[i].data))
  );
}

export const useWorkflowStore = create((set, get) => ({
  workflows: [],
  currentWorkflowId: null,
  workflowName: 'Untitled Workflow',
  nodes: DEFAULT_NODES,
  edges: DEFAULT_EDGES,
  selectedNodeId: null,
  isSaving: false,
  isGeneratingWorkflow: false,
  generationError: null,
  loadingWorkflows: false,
  error: null,

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  generateWorkflowFromPrompt: async (prompt, autoRun = false) => {
    set({ isGeneratingWorkflow: true, generationError: null });
    try {
      const res = await api.post('/workflows/generate-from-prompt', { prompt, autoRun });
      const wf = res.data.workflow;

      set({
        currentWorkflowId: null,
        workflowName: wf.name || 'AI Generated Workflow',
        nodes: wf.nodes && wf.nodes.length > 0 ? wf.nodes : DEFAULT_NODES,
        edges: wf.edges && wf.edges.length > 0 ? wf.edges : DEFAULT_EDGES,
        selectedNodeId: null,
        isGeneratingWorkflow: false,
        generationError: null
      });

      return { success: true, workflow: wf, autoRun };
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      set({ isGeneratingWorkflow: false, generationError: msg });
      return { success: false, error: msg };
    }
  },

  onNodesChange: (changes) => {
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes)
    }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges)
    }));
  },

  setSelectedNodeId: (nodeId) => set({ selectedNodeId: nodeId }),

  updateNodeData: (nodeId, dataUpdate) => {
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...dataUpdate } } : n
      )
    }));
  },

  addNode: (nodeType, position) => {
    const existingCount = get().nodes.length;
    const defaultPos = position || {
      x: 140 + (existingCount % 4) * 280,
      y: 120 + Math.floor(existingCount / 4) * 180
    };
    const id = `${nodeType}_${Date.now().toString().slice(-4)}`;
    const newNode = {
      id,
      type: nodeType,
      position: defaultPos,
      data: {
        label: `${nodeType.toUpperCase()} Node`,
        ...(nodeType === 'text' && { text: 'Sample text' }),
        ...(nodeType === 'ollama' && {
          prompt: 'Summarize: {{text_1.text}}',
          model: 'qwen3:1.7b',
          temperature: 0.2,
          responseFormat: 'concise',
          maxTokens: 768
        }),
        ...(nodeType === 'api' && {
          url: 'https://jsonplaceholder.typicode.com/posts/1',
          method: 'GET',
          headers: '',
          body: '',
          timeoutMs: 10000
        }),
        ...(nodeType === 'condition' && { leftValue: '{{text_1.text}}', operator: 'contains', rightValue: 'yes' }),
        ...(nodeType === 'embed' && { text: '{{pdf.text}}', chunkSize: 900, overlap: 150 }),
        ...(nodeType === 'retrieve' && { query: 'What is this document about?', topK: 4 }),
        ...(nodeType === 'email' && {
          to: '',
          subject: 'FlowForge notification',
          body: '{{ollama.text}}',
          testMode: false,
          smtpHost: '{{secrets.SMTP_HOST}}',
          smtpPort: 587,
          smtpUser: '{{secrets.SMTP_USER}}',
          smtpPass: '{{secrets.SMTP_PASS}}'
        }),
        ...(nodeType === 'delay' && { delayMs: 1000 }),
        ...(nodeType === 'download' && { fileName: 'output.txt', text: '{{ollama.text}}' }),
        ...(nodeType === 'pdf' && { fileName: 'document.pdf', text: 'Sample PDF document text. Upload a real PDF in the Inspector.' })
      }
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      selectedNodeId: id
    }));
  },

  deleteNode: (nodeId) => {
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId
    }));
  },

  fetchWorkflows: async () => {
    set({ loadingWorkflows: true });
    try {
      const res = await api.get('/workflows');
      set({ workflows: res.data.workflows || [], loadingWorkflows: false });
    } catch (err) {
      set({ error: err.message, loadingWorkflows: false });
    }
  },

  deleteWorkflow: async (workflowId) => {
    try {
      await api.delete(`/workflows/${workflowId}`);
      set((state) => ({
        workflows: state.workflows.filter((w) => (w._id || w.id) !== workflowId),
        ...(state.currentWorkflowId === workflowId ? { currentWorkflowId: null } : {})
      }));
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message });
      return false;
    }
  },

  loadWorkflow: (workflow) => {
    set({
      currentWorkflowId: workflow._id || workflow.id || null,
      workflowName: workflow.name,
      nodes: workflow.nodes && workflow.nodes.length > 0 ? workflow.nodes : DEFAULT_NODES,
      edges: workflow.edges && workflow.edges.length > 0 ? workflow.edges : DEFAULT_EDGES,
      selectedNodeId: null
    });
  },

  loadTemplateWorkflow: (template) => {
    set({
      currentWorkflowId: null,
      workflowName: template.name,
      nodes: template.nodes.map((n) => ({ ...n, data: { ...n.data }, position: { ...n.position } })),
      edges: template.edges.map((e) => ({ ...e })),
      selectedNodeId: null
    });
  },

  saveWorkflow: async () => {
    const { currentWorkflowId, workflowName, nodes, edges } = get();
    set({ isSaving: true, error: null });
    try {
      let res;
      if (currentWorkflowId) {
        res = await api.put(`/workflows/${currentWorkflowId}`, {
          name: workflowName,
          nodes,
          edges
        });
      } else {
        res = await api.post('/workflows', {
          name: workflowName,
          nodes,
          edges
        });
      }
      const saved = res.data.workflow;
      set({ currentWorkflowId: saved._id || saved.id, isSaving: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, isSaving: false });
      return false;
    }
  },

  // Drops a workflow produced by the chat copilot onto the canvas. It is left
  // unsaved (currentWorkflowId null) so "Save" creates a new workflow.
  applyGeneratedWorkflow: (workflow) => {
    set({
      currentWorkflowId: null,
      workflowName: workflow.name || 'AI Generated Workflow',
      nodes: workflow.nodes || [],
      edges: workflow.edges || [],
      selectedNodeId: null
    });
  },

  resetCanvas: () => {
    set({
      currentWorkflowId: null,
      workflowName: 'New Workflow',
      nodes: DEFAULT_NODES,
      edges: DEFAULT_EDGES,
      selectedNodeId: null
    });
  }
}));
