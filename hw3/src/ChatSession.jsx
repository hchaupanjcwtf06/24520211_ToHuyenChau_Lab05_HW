import { useAuth } from '../../hw1/src/auth.jsx';
export default function ChatSession({ children }) {
  const session = useAuth();
  if (session.loading) return <p role="status">Checking your session…</p>;
  if (!session.user) return <section aria-label="Chat sign in">
    <p>Sign in with Google to read and send room messages.</p>
    <button type="button" onClick={session.login}>Sign in with Google</button>
    {session.error && <p role="alert">{String(session.error.message || session.error)}</p>}
  </section>;
  return <section><p>Signed in as {session.user.displayName || 'Community member'} <button type="button" onClick={session.logout}>Sign out</button></p>{children(session)}</section>;
}
