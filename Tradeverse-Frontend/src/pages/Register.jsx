import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { apiClient } from "../api/client";
import Logo from "../components/ui/Logo";
import ThemeToggle from "../components/ui/ThemeToggle";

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
    "w-full px-4 py-3 bg-subtle border border-line rounded-xl text-ink text-sm placeholder:text-faint focus:outline-none focus:border-accent transition-colors duration-200";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 bg-page font-sans text-ink transition-colors duration-500">
      <div className="w-full max-w-[440px] flex justify-between items-center mb-7">
        <Logo />
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[440px] bg-card border border-line rounded-[18px] p-8 anim-rise transition-colors duration-500">
        <div className="mb-7">
          <div className="text-[11px] font-medium tracking-[0.18em] uppercase text-faint mb-3">
            Open a paper account
          </div>
          <h1 className="text-[32px] font-normal leading-[1.05] tracking-[-0.035em] m-0">
            Start with <span className="text-accent">$100,000.</span>
          </h1>
          <p className="text-[13px] text-muted mt-3 mb-0">
            Virtual capital, real market data. Nothing here touches a real broker.
          </p>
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

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          {FIELDS.map((f) => (
            <div key={f.name}>
              <label
                htmlFor={`reg-${f.name}`}
                className="block text-[11px] font-medium tracking-[0.14em] uppercase text-muted mb-2"
              >
                {f.label}
              </label>
              <input
                id={`reg-${f.name}`}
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
            <label
              htmlFor="reg-avatar"
              className="block text-[11px] font-medium tracking-[0.14em] uppercase text-muted mb-2"
            >
              Profile avatar
            </label>
            <input
              id="reg-avatar"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-[13px] text-faint bg-subtle border border-line rounded-xl px-4 py-3 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[11px] file:font-bold file:tracking-[0.1em] file:uppercase file:bg-stone file:text-ink hover:file:bg-hover file:cursor-pointer file:transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[50px] mt-2 border-0 cursor-pointer rounded-full bg-ink text-card text-[11.5px] font-bold tracking-[0.14em] uppercase transition-[background-color,color,box-shadow,transform,opacity] duration-200 hover:bg-accent hover:text-white hover:shadow-[0_10px_26px_var(--tv-accent-soft)] active:scale-[0.97] disabled:opacity-60 disabled:cursor-wait disabled:hover:bg-ink disabled:hover:text-card disabled:hover:shadow-none"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-[13px] text-faint mt-6 mb-0">
          Already have an account?{" "}
          <Link to="/" className="text-accent font-medium hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
