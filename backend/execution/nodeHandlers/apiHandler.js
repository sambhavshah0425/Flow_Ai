import axios from 'axios';
import { resolveVariables, findUnresolved } from '../utils/variableResolver.js';

const BLOCKED_METADATA_HOSTS = [
  /^169\.254\.\d+\.\d+$/,
  /^metadata\.google\.internal$/i
];

function parseHeaders(rawHeaders, context) {
  if (!rawHeaders) return undefined;

  let headerObj = rawHeaders;
  if (typeof rawHeaders === 'string') {
    const trimmed = rawHeaders.trim();
    if (!trimmed) return undefined;
    const resolvedStr = resolveVariables(trimmed, context);
    try {
      headerObj = JSON.parse(resolvedStr);
    } catch {
      throw new Error('API node: Headers must be a valid JSON object (e.g. {"Authorization": "Bearer {{secrets.API_KEY}}"}).');
    }
  }

  if (!headerObj || typeof headerObj !== 'object' || Array.isArray(headerObj)) {
    return undefined;
  }

  const resolvedHeaders = {};
  for (const [k, v] of Object.entries(headerObj)) {
    const resolvedVal = resolveVariables(String(v ?? ''), context);
    const unresolved = findUnresolved(resolvedVal);
    if (unresolved.length > 0) {
      throw new Error(`API node: unresolved secret/variable in header "${k}" — ${unresolved.join(', ')}.`);
    }
    resolvedHeaders[k] = resolvedVal;
  }
  return Object.keys(resolvedHeaders).length > 0 ? resolvedHeaders : undefined;
}

export async function apiHandler(node, context) {
  const nodeData = node.data || {};
  const rawUrl = nodeData.url || 'https://jsonplaceholder.typicode.com/posts/1';
  const method = (nodeData.method || 'GET').toUpperCase();
  const rawBody = nodeData.body ? (typeof nodeData.body === 'string' ? nodeData.body : JSON.stringify(nodeData.body)) : '';

  const url = resolveVariables(rawUrl, context).trim();
  const unresolvedUrl = findUnresolved(url);
  if (unresolvedUrl.length > 0) {
    throw new Error(`API node: unresolved reference in URL — ${unresolvedUrl.join(', ')}.`);
  }

  // Runtime guard against cloud metadata SSRF
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      throw new Error(`API node: unsupported protocol "${parsedUrl.protocol}". Only http/https allowed.`);
    }
    if (BLOCKED_METADATA_HOSTS.some((re) => re.test(parsedUrl.hostname))) {
      throw new Error(`API node: access to metadata host "${parsedUrl.hostname}" is blocked.`);
    }
  } catch (err) {
    if (err.message.startsWith('API node:')) throw err;
    throw new Error(`API node: invalid URL "${url}".`);
  }

  const resolvedBodyStr = resolveVariables(rawBody, context);
  const customHeaders = parseHeaders(nodeData.headers, context);

  const hasBodyMethod = method === 'POST' || method === 'PUT' || method === 'PATCH';
  let dataPayload;
  if (resolvedBodyStr && hasBodyMethod) {
    try {
      dataPayload = JSON.parse(resolvedBodyStr);
    } catch {
      dataPayload = resolvedBodyStr;
    }
  }

  const defaultHeaders = dataPayload !== undefined ? { 'Content-Type': 'application/json' } : {};
  const headers = customHeaders ? { ...defaultHeaders, ...customHeaders } : defaultHeaders;
  const parsedTimeout = parseInt(nodeData.timeoutMs, 10);
  const timeout = Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? Math.min(parsedTimeout, 30000) : 10000;

  const startTime = Date.now();
  try {
    const response = await axios({
      method,
      url,
      ...(dataPayload !== undefined ? { data: dataPayload } : {}),
      headers,
      timeout
    });

    return {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
      durationMs: Date.now() - startTime
    };
  } catch (err) {
    if (err.response) {
      const snippet = typeof err.response.data === 'string'
        ? err.response.data.slice(0, 160)
        : JSON.stringify(err.response.data || {}).slice(0, 160);
      throw new Error(`API ${method} ${url} failed with HTTP ${err.response.status}: ${snippet}`);
    }
    throw new Error(`API ${method} ${url} failed: ${err.message}`);
  }
}
