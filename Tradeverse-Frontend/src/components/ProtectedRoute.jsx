import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

/**
 * Read-only auth gate. The actual probe happens once in AuthProvider on app
 * mount; navigation between protected routes consumes the cached state and
 * fires no extra network calls.
 */
export default function ProtectedRoute({ children }) {
  const { isChecking, isAuthenticated } = useAuth();

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink text-fg">
        <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-dim flex items-center gap-2.5">
          <span className="inline-block w-[7px] h-[7px] rounded-full bg-amber anim-pulse-soft" />
          checking session…
        </span>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/" replace />;

  return children;
}
