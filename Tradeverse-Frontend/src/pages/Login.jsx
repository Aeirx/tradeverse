import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Lock, Mail, AlertCircle } from "lucide-react";
import { apiClient } from "../api/client";
import { useAuth } from "../context/useAuth";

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
      setError(
        err.response?.data?.message || "Something went wrong connecting to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full pl-10 pr-3 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-fg text-sm placeholder:text-dim focus:outline-none focus:border-amber/50 focus:bg-white/[0.06] transition-all";

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f] font-sans"
      style={{
        backgroundImage:
          "radial-gradient(900px 480px at 70% -10%, rgba(242,169,59,.08), transparent 60%), radial-gradient(700px 420px at 10% 110%, rgba(91,141,239,.06), transparent 60%)",
      }}
    >
      <div className="w-full max-w-[400px] backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)] anim-rise">
        <div className="text-center mb-8">
          <div className="font-display italic font-[420] text-[30px] text-fg">
            Trade
            <b className="not-italic font-[560] text-amber">verse</b>
          </div>
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-dim mt-2">
            secure quant terminal
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-down/10 text-down border border-down/30 p-3 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.12em] uppercase text-mut mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-dim pointer-events-none" />
              <input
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
            <label className="block text-[11px] font-medium tracking-[0.12em] uppercase text-mut mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-dim pointer-events-none" />
              <input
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
            className="w-full h-11 rounded-xl border-0 bg-gradient-to-r from-amber to-amber2 text-[#1a1206] font-semibold text-sm tracking-[0.04em] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_40px_-10px_rgba(242,169,59,0.6)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-wait cursor-pointer"
          >
            {loading ? "Connecting…" : "Enter the terminal →"}
          </button>
        </form>

        <p className="text-center text-[13px] text-dim mt-6">
          No account yet?{" "}
          <Link to="/register" className="text-amber font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
