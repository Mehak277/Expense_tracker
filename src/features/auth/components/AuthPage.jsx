import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: "📊",
    title: "Visual Analytics",
    desc: "Beautiful charts to see exactly where your money goes",
  },
  {
    icon: "🤖",
    title: "AI-Powered Tips",
    desc: "Get personalised financial advice based on your habits",
  },
  {
    icon: "🎯",
    title: "Smart Categories",
    desc: "Auto-organised expenses across 6 life categories",
  },
];

export default function AuthPage() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (mode === "signup" && !form.name.trim())
      return setError("Please enter your full name.");
    if (!form.email.trim() || !form.password)
      return setError("Please fill in all fields.");
    if (form.password.length < 6)
      return setError("Password must be at least 6 characters.");

    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const result =
      mode === "signup"
        ? signup(form.name, form.email, form.password)
        : login(form.email, form.password);
    setLoading(false);
    if (result.error) setError(result.error);
  };

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setForm({ name: "", email: "", password: "" });
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#080714" }}>

      {/* ── Left Brand Panel ───────────────────────── */}
      <div
        className="hidden lg:flex lg:w-[46%] flex-col justify-between p-12 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(145deg, #312e81 0%, #4c1d95 40%, #5b21b6 70%, #6d28d9 100%)",
        }}
      >
        {/* Background blobs */}
        <div
          className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-20 pointer-events-none"
          style={{
            background: "radial-gradient(circle, #a78bfa, transparent)",
            transform: "translate(30%, -30%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-56 h-56 rounded-full opacity-15 pointer-events-none"
          style={{
            background: "radial-gradient(circle, #c4b5fd, transparent)",
            transform: "translate(-30%, 30%)",
          }}
        />
        <div
          className="absolute top-1/2 right-0 w-40 h-40 rounded-full opacity-10 pointer-events-none"
          style={{
            background: "radial-gradient(circle, #fff, transparent)",
            transform: "translateY(-50%)",
          }}
        />

        {/* Brand header */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl"
              style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)" }}
            >
              💰
            </div>
            <div>
              <p className="text-white font-black text-xl leading-tight tracking-tight">
                SmartExpense
              </p>
              <p className="text-purple-300 text-xs">Your money, simplified</p>
            </div>
          </div>

          <h2 className="text-4xl font-black text-white leading-snug mb-4">
            Take control
            <br />
            <span style={{ color: "#c4b5fd" }}>of your money</span>
          </h2>
          <p className="text-purple-200 text-base leading-relaxed max-w-sm">
            Track every rupee, spot patterns, and make smarter financial
            decisions — all in a beautiful, private app.
          </p>
        </div>

        {/* Feature cards */}
        <div className="relative z-10 space-y-3">
          {FEATURES.map((f, i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-2xl p-4"
              style={{
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: "rgba(255,255,255,0.15)" }}
              >
                {f.icon}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{f.title}</p>
                <p className="text-purple-200 text-xs mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quote */}
        <div className="relative z-10">
          <p className="text-purple-200 text-sm italic leading-relaxed">
            "A budget is telling your money where to go instead of wondering
            where it went."
          </p>
          <p className="text-purple-400 text-xs mt-1">— Dave Ramsey</p>
        </div>
      </div>

      {/* ── Right Form Panel ───────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        {/* Subtle background glow */}
        <div
          className="absolute top-0 left-0 w-96 h-96 rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, #6366f108, transparent)",
            transform: "translate(-30%, -30%)",
          }}
        />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              }}
            >
              💰
            </div>
            <span className="text-white font-black text-lg">SmartExpense</span>
          </div>

          <h1 className="text-3xl font-black text-white mb-1.5">
            {mode === "login" ? "Welcome back 👋" : "Get started ✨"}
          </h1>
          <p className="text-slate-400 text-sm mb-8">
            {mode === "login"
              ? "Sign in to view your expenses and insights."
              : "Create your free account — no credit card needed."}
          </p>

          {/* Mode toggle */}
          <div
            className="flex rounded-2xl p-1 mb-8"
            style={{ background: "#12112a" }}
          >
            {["login", "signup"].map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
                style={
                  mode === m
                    ? {
                        background:
                          "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        color: "#fff",
                        boxShadow: "0 4px 20px #6366f133",
                      }
                    : { color: "#475569" }
                }
              >
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="auth-field">
                <label className="block text-slate-300 text-xs font-semibold mb-2 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Rahul Kumar"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className="auth-input"
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: "14px",
                    background: "#12112a",
                    border: "1.5px solid #1e1b4b",
                    color: "#fff",
                    fontSize: "14px",
                    outline: "none",
                    transition: "border-color 0.2s",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                  onBlur={(e) => (e.target.style.borderColor = "#1e1b4b")}
                />
              </div>
            )}

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-2 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                placeholder="rahul@example.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: "14px",
                  background: "#12112a",
                  border: "1.5px solid #1e1b4b",
                  color: "#fff",
                  fontSize: "14px",
                  outline: "none",
                  transition: "border-color 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                onBlur={(e) => (e.target.style.borderColor = "#1e1b4b")}
              />
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-2 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "14px 44px 14px 16px",
                    borderRadius: "14px",
                    background: "#12112a",
                    border: "1.5px solid #1e1b4b",
                    color: "#fff",
                    fontSize: "14px",
                    outline: "none",
                    transition: "border-color 0.2s",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                  onBlur={(e) => (e.target.style.borderColor = "#1e1b4b")}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-sm transition-colors"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                className="flex items-start gap-2 text-sm rounded-xl px-4 py-3"
                style={{
                  background: "#450a0a44",
                  border: "1px solid #ef444433",
                  color: "#fca5a5",
                }}
              >
                <span className="flex-shrink-0 mt-0.5">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl text-white font-black text-sm tracking-wide transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 mt-2"
              style={{
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                boxShadow: "0 8px 30px #6366f140",
                letterSpacing: "0.05em",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Please wait…
                </span>
              ) : mode === "login" ? (
                "Sign In →"
              ) : (
                "Create Account →"
              )}
            </button>
          </form>

          <p className="text-center text-slate-600 text-xs mt-8 leading-relaxed">
            Your data is stored locally on your device only.
            <br />
            No servers. No tracking. 100% private.
          </p>
        </div>
      </div>
    </div>
  );
}
