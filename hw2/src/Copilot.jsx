import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../hw1/src/auth.jsx';
import { createCopilotApi } from './api.js';
import { readSchema } from './agent/schemas.js';
import { useCopilotTools } from './agent/useCopilotTools.js';
import './copilot.css';

function ApprovalDialog({ confirmation, finish }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    if (!element.open) element.showModal();
    return () => {
      queueMicrotask(() => { if (!element.isConnected) { confirmation.resolve(false); previous?.focus(); } });
    };
  }, [confirmation]);
  return <dialog ref={dialog} aria-labelledby="draft-confirm-title" onCancel={event => { event.preventDefault(); finish(false); }}>
    <h3 id="draft-confirm-title">Approve private draft staging?</h3>
    <p>Only a private review draft will be saved. Nothing will be published or sent.</p>
    <pre>{JSON.stringify(confirmation.payload, null, 2)}</pre>
    <button autoFocus onClick={() => finish(false)}>Cancel</button>
    <button onClick={() => finish(true)}>Approve staging</button>
  </dialog>;
}

export default function Copilot() {
  const { getToken, user } = useAuth();
  const api = useMemo(() => createCopilotApi(getToken), [getToken]);
  const [reelId, setReelId] = useState('');
  const [output, setOutput] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const confirming = useRef(false);
  const confirmHuman = useCallback(payload => {
    if (confirming.current) return Promise.resolve(false);
    confirming.current = true;
    return new Promise(resolve => setConfirmation({ payload, resolve: approved => { confirming.current = false; resolve(approved); } }));
  }, []);
  const capability = useCopilotTools(api, confirmHuman);
  async function run(action) {
    setError(''); setBusy(true);
    try {
      const { reelId: id } = readSchema.parse({ reelId });
      const data = await api[action](id);
      setOutput(data);
      if (action === 'telemetry') setTelemetry(data);
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  async function stage() {
    setError('');
    try {
      const t = telemetry;
      if (!t || t.reelId !== reelId || t.provenance?.status !== 'verified') throw new Error('Inspect a verified server record before drafting. Synthetic and unverified records cannot be staged.');
      const input = { reelId, verifiedData: { sourceUrl: t.provenance.sourceUrl, fps: t.fps, verticalRecoilDeg: t.verticalRecoilDeg, syncOffsetMs: t.syncOffsetMs } };
      if (await confirmHuman(input) !== true) return;
      setBusy(true);
      setOutput(await api.stage(input));
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <section className="copilot" aria-labelledby="copilot-title">
    <h2 id="copilot-title">Evidence &amp; Chat Copilot</h2>
    <p role="status">{capability}</p>
    <p>Read recorded metrics and source timestamps. Missing data stays unavailable. Drafts are private and never send chat messages.</p>
    <label htmlFor="copilot-reel">Reel ID (24 hexadecimal characters)</label>
    <input id="copilot-reel" disabled={busy || Boolean(confirmation)} value={reelId} onChange={event => { setReelId(event.target.value); setTelemetry(null); }} maxLength={24} autoComplete="off" />
    <div className="copilot-actions">
      <button disabled={busy || Boolean(confirmation)} onClick={() => run('telemetry')}>Inspect telemetry</button>
      <button disabled={busy || Boolean(confirmation)} onClick={() => run('timeline')}>Compare timeline</button>
      <button disabled={busy || Boolean(confirmation) || !user} onClick={stage}>Preview private appeal draft</button>
    </div>
    {!user && <p>Sign in to stage private drafts.</p>}
    {busy && <p role="status">Loading…</p>}
    {error && <p role="alert">{error}</p>}
    {output && <pre tabIndex={0} aria-label="Copilot result">{JSON.stringify(output, null, 2)}</pre>}
    {confirmation && <ApprovalDialog confirmation={confirmation} finish={approved => { confirmation.resolve(approved); setConfirmation(null); }} />}
  </section>;
}
