export function nativeContext(environment = globalThis) {
  return environment.document?.modelContext ?? environment.navigator?.modelContext ?? null;
}
export async function registerTools(context, tools, signal) {
  if (!context || typeof context.registerTool !== 'function') return false;
  const registered = [];
  const lifetime = new AbortController();
  function cleanup() {
    lifetime.abort();
    for (const name of registered.splice(0)) context.unregisterTool?.(name);
  }
  signal.addEventListener('abort', cleanup, { once: true });
  try {
    for (const tool of tools) {
      if (signal.aborted) return false;
      await context.registerTool(tool, { signal: lifetime.signal });
      registered.push(tool.name);
      if (signal.aborted) { cleanup(); return false; }
    }
    return true;
  } catch (error) {
    cleanup();
    throw error;
  }
}
