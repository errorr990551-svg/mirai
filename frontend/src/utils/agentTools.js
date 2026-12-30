// WebMCP: offers an AI assistant in the visitor's browser the read-only product search that AI apps use
// at /mcp (public/mcp.php). Browsers without this interface skip it, and nothing is sent until an
// assistant uses a tool.
import { tools } from '../data/agentTools.json';

async function callTool(name, input) {
  const response = await fetch('/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: input || {} } }),
  });
  const { result, error } = await response.json();
  if (error) throw new Error(error.message);
  return result;
}

async function register(context, tool) {
  try {
    await context.registerTool({ ...tool, execute: (input) => callTool(tool.name, input) });
  } catch (error) {
    console.warn(`WebMCP tool ${tool.name} was not registered:`, error);
  }
}

export function registerAgentTools() {
  // The interface has moved from navigator to document; a browser may have either
  const contexts = new Set([document.modelContext, navigator.modelContext].filter(Boolean));
  contexts.forEach((context) => tools.forEach((tool) => register(context, tool)));
}
