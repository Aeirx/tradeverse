import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { apiClient } from "../api/client";

const FIELDS = [
  { name: "fullName", label: "Full name", type: "text", placeholder: "Ada Lovelace" },
  { name: "username", label: "Username", type: "text", placeholder: "ada" },
  { name: "email", label: "Email address", type: "email", placeholder: "ada@tradeverse.ai" },
  { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
];

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // State for the text inputs
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });

  // State specifically for the avatar file
  const [avatar, setAvatar] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setAvatar(e.target.files[0]);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Because we have a file, we MUST use FormData, not standard JSON!
      const data = new FormData();
      data.append("fullName", formData.fullName);
      data.append("username", formData.username);
      data.append("email", formData.email);
      data.append("password", formData.password);
      if (avatar) {
        data.append("avatar", avatar); // Attach the file
      }

      await apiClient.post("/api/v1/users/register", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // If successful, send them to the login page!
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-fg text-sm placeholder:text-dim focus:outline-none focus:border-amber/50 focus:bg-white/[0.06] transition-all";

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f] font-sans"
      style={{
        backgroundImage:
          "radial-gradient(900px 480px at 70% -10%, rgba(242,169,59,.08), transparent 60%), radial-gradient(700px 420px at 10% 110%, rgba(91,141,239,.06), transparent 60%)",
      }}
    >
      <div className="w-full max-w-md backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)] anim-rise">
        <div className="text-center mb-8">
          <div className="font-display italic font-[420] text-[30px] text-fg">
            Join Trade
            <b className="not-italic font-[560] text-amber">verse</b>
          </div>
          <p className="text-[13px] text-mut mt-2">
            Create your <b className="font-mono text-up font-medium">$100,000</b> virtual
            trading account.
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-down/10 text-down border border-down/30 p-3 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          {FIELDS.map((f) => (
            <div key={f.name}>
              <label className="block text-[11px] font-medium tracking-[0.12em] uppercase text-mut mb-1.5">
                {f.label}
              </label>
              <input
                type={f.type}
                name={f.name}
                required
                placeholder={f.placeholder}
                onChange={handleChange}
                className={inputCls}
              />
            </div>
          ))}

          <div>
            <label className="block text-[11px] font-medium tracking-[0.12em] uppercase text-mut mb-1.5">
              Profile avatar
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-sm text-dim bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber/15 file:text-amber hover:file:bg-amber/25 file:cursor-pointer file:transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 mt-2 rounded-xl border-0 bg-gradient-to-r from-amber to-amber2 text-[#1a1206] font-semibold text-sm tracking-[0.04em] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_40px_-10px_rgba(242,169,59,0.6)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-wait cursor-pointer"
          >
            {loading ? "Creating vault…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-[13px] text-dim mt-6">
          Already have an account?{" "}
          <Link to="/" className="text-amber font-medium hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
