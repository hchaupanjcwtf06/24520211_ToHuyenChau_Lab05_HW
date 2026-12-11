import { useEffect, useState } from 'react';
import { nativeContext, registerTools } from './lifecycle.js';
import { readTools, draftTool } from './webmcpRegistry.js';
export function useCopilotTools(api, confirmHuman) {
  const [status, setStatus] = useState('Checking native WebMCP capability');
  useEffect(() => {
    const controller = new AbortController();
    const context = nativeContext();
    const tools = [...readTools(api), draftTool(api, confirmHuman)];
    registerTools(context, tools, controller.signal).then(ready => {
      if (!controller.signal.aborted) setStatus(ready ? 'Native tools registered; draft requires supported interaction API.' : 'WebMCP unavailable. Human controls remain available.');
    }).catch(() => { if (!controller.signal.aborted) setStatus('Native registration failed. Human controls remain available.'); });
    return () => controller.abort();
  }, [api, confirmHuman]);
  return status;
}
