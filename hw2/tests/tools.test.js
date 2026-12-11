import { describe, it, expect, vi } from 'vitest';
import { readTools, draftTool } from '../src/agent/webmcpRegistry.js';
import { nativeContext, registerTools } from '../src/agent/lifecycle.js';
const input = { reelId: 'a'.repeat(24), verifiedData: { sourceUrl: 'https://example.org/data', fps: 60, verticalRecoilDeg: 2, syncOffsetMs: 0 } };
describe('consent', () => {
  it('keeps writes at zero during pending approval, then stages exactly once', async () => {
    const stage = vi.fn().mockResolvedValue({ status: 'staged' });
    let approve;
    const tool = draftTool({ stage }, () => new Promise(resolve => { approve = resolve; }));
    const pending = tool.execute(input, { requestUserInteraction: callback => callback() });
    expect(stage).not.toHaveBeenCalled();
    approve(true); await pending;
    expect(stage).toHaveBeenCalledExactlyOnceWith(input);
  });
  it('fails closed on absent, denied, dismissed and failed interaction', async () => {
    const stage = vi.fn();
    for (const client of [undefined, {}, { requestUserInteraction: async () => false }, { requestUserInteraction: async () => { throw new Error('denied'); } }, { requestUserInteraction: cb => cb() }]) {
      await expect(draftTool({ stage }, async () => false).execute(input, client)).rejects.toThrow();
    }
    expect(stage).not.toHaveBeenCalled();
  });
  it('validates before interaction and rejects injected authority fields', async () => {
    const client = { requestUserInteraction: vi.fn() };
    await expect(draftTool({}, vi.fn()).execute({ ...input, approved: true }, client)).rejects.toThrow();
    expect(client.requestUserInteraction).not.toHaveBeenCalled();
  });
  it('read tools only invoke designated reads', async () => {
    const api = { telemetry: vi.fn().mockResolvedValue({ samples: [] }), timeline: vi.fn().mockResolvedValue({ available: false }), stage: vi.fn() };
    const tools = readTools(api);
    await tools[0].execute({ reelId: input.reelId }); await tools[1].execute({ reelId: input.reelId });
    expect(tools.every(tool => tool.annotations.readOnlyHint)).toBe(true);
    expect(api.stage).not.toHaveBeenCalled();
  });
});
describe('native lifecycle (mocked, not native proof)', () => {
  it('handles unsupported environments', async () => {
    expect(nativeContext({})).toBeNull();
    expect(await registerTools(null, [], new AbortController().signal)).toBe(false);
  });
  it('unregisters every mounted tool on teardown/remount', async () => {
    const context = { registerTool: vi.fn(), unregisterTool: vi.fn() };
    for (let i = 0; i < 2; i++) {
      const controller = new AbortController();
      await registerTools(context, [{ name: 'a' }, { name: 'b' }], controller.signal); controller.abort();
    }
    expect(context.registerTool).toHaveBeenCalledTimes(4); expect(context.unregisterTool).toHaveBeenCalledTimes(4);
  });
  it('aborts native signal and cleans partial registration on failure', async () => {
    const context = { registerTool: vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('duplicate')), unregisterTool: vi.fn() };
    await expect(registerTools(context, [{ name: 'a' }, { name: 'b' }], new AbortController().signal)).rejects.toThrow();
    expect(context.unregisterTool).toHaveBeenCalledWith('a');
    expect(context.registerTool.mock.calls[0][1].signal.aborted).toBe(true);
  });
});
