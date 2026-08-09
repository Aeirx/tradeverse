import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Lock, Mail, AlertCircle } from "lucide-react";
import { apiClient } from "../api/client";
import { useAuth } from "../context/useAuth";
import Logo from "../components/ui/Logo";
import ThemeToggle from "../components/ui/ThemeToggle";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { markAuthenticated } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await apiClient.post("/api/v1/users/login", { email, password });
      // Capture the display name for the dashboard greeting (cosmetic only).
      const user = res.data?.data?.user;
      if (user) {
        localStorage.setItem("tv_display_name", user.fullName || user.username || "");
      }
      markAuthenticated();
      navigate("/dashboard");
    } catch (err) {
      console.error("❌ Login Failed:", err);
      setError(err.response?.data?.message || "Something went wrong connecting to the server.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full pl-11 pr-4 py-3 bg-subtle border border-line rounded-xl text-ink text-sm placeholder:text-faint focus:outline-none focus:border-accent transition-colors duration-200";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 bg-page font-sans text-ink transition-colors duration-500">
      <div className="w-full max-w-[420px] flex justify-between items-center mb-7">
        <Logo />
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[420px] bg-card border border-line rounded-[18px] p-8 anim-rise transition-colors duration-500">
        <div className="mb-7">
          <div className="text-[11px] font-medium tracking-[0.18em] uppercase text-faint mb-3">
            Secure sign-in
          </div>
          <h1 className="text-[32px] font-normal leading-[1.05] tracking-[-0.035em] m-0">
            Welcome back, <span className="text-accent">trader.</span>
          </h1>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 bg-soft-down text-down border border-soft-down-line px-4 py-3 rounded-xl text-[13px] flex items-center gap-2.5"
          >
            <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-[11px] font-medium tracking-[0.14em] uppercase text-muted mb-2"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-faint pointer-events-none"
              />
              <input
                id="login-email"
                type="email"
                required
                className={inputCls}
                placeholder="investor@tradeverse.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-[11px] font-medium tracking-[0.14em] uppercase text-muted mb-2"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-faint pointer-events-none"
              />
              <input
                id="login-password"
                type="password"
                required
                className={inputCls}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[50px] mt-1 border-0 cursor-pointer rounded-full bg-ink text-card text-[11.5px] font-bold tracking-[0.14em] uppercase transition-[background-color,color,box-shadow,transform,opacity] duration-200 hover:bg-accent hover:text-white hover:shadow-[0_10px_26px_var(--tv-accent-soft)] active:scale-[0.97] disabled:opacity-60 disabled:cursor-wait disabled:hover:bg-ink disabled:hover:text-card disabled:hover:shadow-none"
          >
            {loading ? "Connecting…" : "Enter the terminal"}
          </button>
        </form>

        <p className="text-center text-[13px] text-faint mt-6 mb-0">
          No account yet?{" "}
          <Link to="/register" className="text-accent font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>

      <p className="max-w-[420px] w-full text-center font-mono text-[11px] text-faint mt-6">
        paper trading only — no real money moves
      </p>
    </div>
  );
}
