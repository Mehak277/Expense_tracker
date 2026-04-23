// ============================================================
// 📁 src/features/expenses/components/ExpenseDashboard.jsx
// Smart Expense Tracker — Beautiful full redesign
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../auth/context/AuthContext";

// ─── Storage Hook (user-scoped) ──────────────────────────────────────
const useExpenses = (userId) => {
  const KEY = `smart_expenses_${userId}`;
  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? []; }
    catch { return []; }
  };
  const [expenses, setExpenses] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(expenses));
  }, [expenses, KEY]);

  const addExpense = useCallback(
    (exp) =>
      setExpenses((p) => [
        { id: crypto.randomUUID(), createdAt: Date.now(), ...exp },
        ...p,
      ]),
    []
  );
  const deleteExpense = useCallback(
    (id) => setExpenses((p) => p.filter((e) => e.id !== id)),
    []
  );
  const updateExpense = useCallback(
    (id, updates) =>
      setExpenses((p) => p.map((e) => (e.id === id ? { ...e, ...updates } : e))),
    []
  );

  return { expenses, addExpense, deleteExpense, updateExpense };
};

// ─── Insights ────────────────────────────────────────────────────────
const generateInsights = (expenses = []) => {
  if (!expenses.length)
    return { categoryTotals: {}, monthlySpend: {}, insight: "Add your first expense to see insights here." };

  const categoryTotals = {};
  const monthlySpend = {};

  expenses.forEach(({ category, amount, date }) => {
    categoryTotals[category] = (categoryTotals[category] ?? 0) + Number(amount);
    const month = date?.slice(0, 7) ?? "unknown";
    monthlySpend[month] = (monthlySpend[month] ?? 0) + Number(amount);
  });

  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const currentMonth = new Date().toISOString().slice(0, 7);
  const thisMonthTotal = monthlySpend[currentMonth] ?? 0;

  const insight = topCategory
    ? `You're spending most on ${topCategory[0]} — ₹${topCategory[1].toFixed(0)} total. This month's spend: ₹${thisMonthTotal.toFixed(0)}.`
    : "Not enough data to generate insights yet.";

  return { categoryTotals, monthlySpend, insight };
};

// ─── Constants ───────────────────────────────────────────────────────
const CATEGORIES = ["Food", "Transport", "Shopping", "Health", "Bills", "Other"];

const CAT = {
  Food:      { color: "#f97316", glow: "#f9731640", emoji: "🍔", label: "Food" },
  Transport: { color: "#3b82f6", glow: "#3b82f640", emoji: "🚌", label: "Transport" },
  Shopping:  { color: "#ec4899", glow: "#ec489940", emoji: "🛍️", label: "Shopping" },
  Health:    { color: "#10b981", glow: "#10b98140", emoji: "💊", label: "Health" },
  Bills:     { color: "#f59e0b", glow: "#f59e0b40", emoji: "📄", label: "Bills" },
  Other:     { color: "#a78bfa", glow: "#a78bfa40", emoji: "📦", label: "Other" },
};

const TODAY = new Date().toISOString().slice(0, 10);
const BUDGET = 20000;

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const formatDate = (d) => {
  if (!d) return "";
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const fmtAmt = (n) =>
  n >= 100000
    ? `₹${(n / 100000).toFixed(1)}L`
    : n >= 1000
    ? `₹${(n / 1000).toFixed(1)}k`
    : `₹${Number(n).toFixed(0)}`;

// ─── Donut Chart ─────────────────────────────────────────────────────
function DonutChart({ categoryTotals, total }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  const entries = Object.entries(categoryTotals).filter(([, v]) => v > 0);
  let offset = 0;
  const segments = entries.map(([cat, amt]) => {
    const len = total > 0 ? (amt / total) * C : 0;
    const seg = { cat, amt, len, offset, color: CAT[cat]?.color ?? "#64748b" };
    offset += len;
    return seg;
  });

  return (
    <div style={{ position: "relative", width: 128, height: 128, flexShrink: 0 }}>
      <svg width="128" height="128" viewBox="0 0 128 128">
        {/* Track */}
        <circle cx="64" cy="64" r={R} fill="none" stroke="#1a1950" strokeWidth="14" />
        <g style={{ transformOrigin: "64px 64px", transform: "rotate(-90deg)" }}>
          {segments.length > 0 ? (
            segments.map((s) => (
              <circle
                key={s.cat}
                cx="64" cy="64" r={R}
                fill="none"
                stroke={s.color}
                strokeWidth="14"
                strokeDasharray={`${s.len} ${C - s.len}`}
                strokeDashoffset={-s.offset}
                strokeLinecap="butt"
                style={{ transition: "stroke-dasharray 0.6s ease" }}
              />
            ))
          ) : (
            <circle cx="64" cy="64" r={R} fill="none" stroke="#1e1b4b" strokeWidth="14"
              strokeDasharray="20 300" />
          )}
        </g>
      </svg>
      {/* Center */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#fff", fontWeight: 900, fontSize: 13, lineHeight: 1 }}>
          {fmtAmt(total)}
        </p>
        <p style={{ color: "#475569", fontSize: 9, marginTop: 2 }}>spent</p>
      </div>
    </div>
  );
}

// ─── Legend Row ───────────────────────────────────────────────────────
function LegendRow({ cat, amt, total }) {
  const cfg = CAT[cat] ?? { color: "#64748b", emoji: "📦" };
  const pct = total > 0 ? ((amt / total) * 100).toFixed(0) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
      <div style={{ width: 8, height: 8, borderRadius: 99, background: cfg.color, flexShrink: 0 }} />
      <span style={{ color: "#94a3b8", fontSize: 12, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {cfg.emoji} {cat}
      </span>
      <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>
        ₹{Number(amt).toLocaleString("en-IN")}
      </span>
      <span style={{ color: "#334155", fontSize: 10, width: 28, textAlign: "right" }}>
        {pct}%
      </span>
    </div>
  );
}

// ─── Expense Item ─────────────────────────────────────────────────────
function ExpenseItem({ expense, onEdit, onDelete }) {
  const { title, amount, category, date } = expense;
  const cfg = CAT[category] ?? { color: "#64748b", emoji: "📦" };
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        borderRadius: 18,
        marginBottom: 8,
        background: hovered ? "#16153a" : "#100f27",
        border: `1px solid ${hovered ? "#2d2b5e" : "#1a1950"}`,
        transition: "all 0.18s ease",
        cursor: "default",
      }}
    >
      {/* Icon */}
      <div style={{
        width: 42, height: 42, borderRadius: 13,
        background: cfg.color + "22",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 20, flexShrink: 0,
        border: `1px solid ${cfg.color}33`,
      }}>
        {cfg.emoji}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ color: "#f1f5f9", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 3 }}>
          {title}
        </p>
        <p style={{ fontSize: 11, color: "#475569" }}>
          <span style={{ color: cfg.color, fontWeight: 600 }}>{category}</span>
          {" · "}
          {formatDate(date)}
        </p>
      </div>

      {/* Amount + actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <span style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>
          ₹{Number(amount).toLocaleString("en-IN")}
        </span>
        <div style={{ display: "flex", gap: 4, opacity: hovered ? 1 : 0, transition: "opacity 0.15s" }}>
          <button
            onClick={() => onEdit(expense)}
            title="Edit"
            style={{
              width: 30, height: 30, borderRadius: 10, background: "#6366f122",
              border: "1px solid #6366f133", color: "#818cf8",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, cursor: "pointer", transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#6366f133"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#6366f122"; }}
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(expense.id)}
            title="Delete"
            style={{
              width: 30, height: 30, borderRadius: 10, background: "#ef444422",
              border: "1px solid #ef444433", color: "#f87171",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, cursor: "pointer", transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#ef444433"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#ef444422"; }}
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Add / Edit Modal ─────────────────────────────────────────────────
function ExpenseModal({ open, onClose, onSubmit, editData }) {
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", date: TODAY });
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open) {
      setErr("");
      setForm(
        editData
          ? { title: editData.title, amount: editData.amount, category: editData.category, date: editData.date }
          : { title: "", amount: "", category: "Food", date: TODAY }
      );
    }
  }, [open, editData]);

  if (!open) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setErr("Please enter a title.");
    if (!form.amount || Number(form.amount) <= 0) return setErr("Enter a valid amount.");
    setErr("");
    onSubmit(form);
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed", inset: 0, zIndex: 50,
        display: "flex", alignItems: "flex-end", justifyContent: "center",
        padding: "16px",
        background: "rgba(4,3,20,0.85)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        className="animate-slideUp"
        style={{
          width: "100%", maxWidth: 460,
          borderRadius: 28,
          padding: "28px 24px",
          background: "#0e0d24",
          border: "1px solid #1e1b4b",
          boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px #6366f115",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <p style={{ color: "#fff", fontWeight: 800, fontSize: 17 }}>
              {editData ? "✏️ Edit Expense" : "➕ New Expense"}
            </p>
            <p style={{ color: "#475569", fontSize: 12, marginTop: 2 }}>
              {editData ? "Update the details below" : "Fill in the details to track"}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 34, height: 34, borderRadius: 10,
              background: "#1a1950", border: "1px solid #2d2b5e",
              color: "#64748b", fontSize: 16, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "#64748b"; }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Title */}
          <div>
            <label style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: 8 }}>
              Description
            </label>
            <input
              autoFocus
              placeholder="e.g. Lunch at Dominos"
              value={form.title}
              onChange={e => set("title", e.target.value)}
              style={inputStyle}
              onFocus={e => { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 3px #6366f115"; }}
              onBlur={e => { e.target.style.borderColor = "#1e1b4b"; e.target.style.boxShadow = "none"; }}
            />
          </div>

          {/* Amount + Category */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Amount (₹)</label>
              <input
                type="number"
                placeholder="0"
                value={form.amount}
                onChange={e => set("amount", e.target.value)}
                style={inputStyle}
                onFocus={e => { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 3px #6366f115"; }}
                onBlur={e => { e.target.style.borderColor = "#1e1b4b"; e.target.style.boxShadow = "none"; }}
              />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <select
                value={form.category}
                onChange={e => set("category", e.target.value)}
                style={{ ...inputStyle, cursor: "pointer" }}
                onFocus={e => { e.target.style.borderColor = "#6366f1"; }}
                onBlur={e => { e.target.style.borderColor = "#1e1b4b"; }}
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c} style={{ background: "#0e0d24" }}>
                    {CAT[c]?.emoji} {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div>
            <label style={labelStyle}>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => set("date", e.target.value)}
              style={inputStyle}
              onFocus={e => { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 3px #6366f115"; }}
              onBlur={e => { e.target.style.borderColor = "#1e1b4b"; e.target.style.boxShadow = "none"; }}
            />
          </div>

          {/* Category preview pill */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 12, background: (CAT[form.category]?.color ?? "#64748b") + "15", border: `1px solid ${(CAT[form.category]?.color ?? "#64748b")}33` }}>
            <span style={{ fontSize: 18 }}>{CAT[form.category]?.emoji}</span>
            <span style={{ color: CAT[form.category]?.color ?? "#64748b", fontSize: 13, fontWeight: 600 }}>{form.category}</span>
            {form.amount && <span style={{ color: "#94a3b8", fontSize: 13, marginLeft: "auto" }}>₹{Number(form.amount).toLocaleString("en-IN")}</span>}
          </div>

          {err && (
            <div style={{ background: "#450a0a33", border: "1px solid #ef444433", borderRadius: 12, padding: "10px 14px", color: "#fca5a5", fontSize: 13, display: "flex", gap: 6 }}>
              <span>⚠️</span> {err}
            </div>
          )}

          <button
            type="submit"
            style={{
              padding: "15px",
              borderRadius: 16,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "#fff",
              fontWeight: 800,
              fontSize: 14,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 6px 24px #6366f140",
              transition: "all 0.2s",
              letterSpacing: "0.03em",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 10px 30px #6366f150"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 6px 24px #6366f140"; }}
          >
            {editData ? "Save Changes ✓" : "Add Expense →"}
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "13px 16px",
  borderRadius: 14,
  background: "#080715",
  border: "1.5px solid #1e1b4b",
  color: "#f1f5f9",
  fontSize: 14,
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const labelStyle = {
  color: "#94a3b8",
  fontSize: 11,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  display: "block",
  marginBottom: 8,
};

// ─── AI Insight fetch ─────────────────────────────────────────────────
const fetchAIInsight = async (categoryTotals) => {
  const summary = Object.entries(categoryTotals)
    .map(([c, a]) => `${c}: ₹${a.toFixed(0)}`)
    .join(", ");
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 80,
        messages: [
          {
            role: "user",
            content: `My monthly expenses: ${summary}. Give one short financial tip in max 2 lines.`,
          },
        ],
      }),
    });
    const data = await res.json();
    return data.content?.[0]?.text?.trim() ?? "No insight available.";
  } catch {
    return "Could not fetch AI insight right now.";
  }
};

// ─── Main Dashboard ───────────────────────────────────────────────────
export default function ExpenseDashboard() {
  const { user, logout } = useAuth();
  const { expenses, addExpense, deleteExpense, updateExpense } = useExpenses(user?.id ?? "guest");

  const [modalOpen, setModalOpen] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [filterCat, setFilterCat] = useState("All");
  const [aiInsight, setAiInsight] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const { categoryTotals, insight } = generateInsights(expenses);
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const topCat = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const currentMonth = new Date().toISOString().slice(0, 7);
  const thisMonthTotal = expenses
    .filter((e) => e.date?.startsWith(currentMonth))
    .reduce((s, e) => s + Number(e.amount), 0);

  const filtered =
    filterCat === "All" ? expenses : expenses.filter((e) => e.category === filterCat);

  const budgetPct = Math.min((thisMonthTotal / BUDGET) * 100, 100);
  const budgetColor =
    budgetPct < 60 ? "#10b981" : budgetPct < 85 ? "#f59e0b" : "#ef4444";

  const initials = user?.name
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "U";

  const handleModalSubmit = (form) => {
    if (editExpense) {
      updateExpense(editExpense.id, form);
      setEditExpense(null);
    } else {
      addExpense(form);
    }
    setModalOpen(false);
  };

  const handleEdit = (expense) => {
    setEditExpense(expense);
    setModalOpen(true);
  };

  const handleAI = async () => {
    if (!Object.keys(categoryTotals).length) return;
    setAiLoading(true);
    const result = await fetchAIInsight(categoryTotals);
    setAiInsight(result);
    setAiLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#080714", paddingBottom: 96 }}>
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px 0" }}>

        {/* ── HEADER ──────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 12,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, boxShadow: "0 4px 14px #6366f140",
            }}>
              💰
            </div>
            <div>
              <p style={{ color: "#fff", fontWeight: 800, fontSize: 15, lineHeight: 1 }}>SmartExpense</p>
              <p style={{ color: "#4b5563", fontSize: 10, marginTop: 2 }}>Personal finance tracker</p>
            </div>
          </div>

          {/* User avatar */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowUserMenu((v) => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "6px 10px 6px 6px",
                borderRadius: 14,
                background: "#100f27",
                border: "1px solid #1e1b4b",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#6366f155"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e1b4b"; }}
            >
              <div style={{
                width: 30, height: 30, borderRadius: 10,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 800, color: "#fff",
              }}>
                {initials}
              </div>
              <span style={{ color: "#cbd5e1", fontSize: 13, fontWeight: 500 }}>
                {user?.name?.split(" ")[0]}
              </span>
              <span style={{ color: "#334155", fontSize: 10 }}>▾</span>
            </button>

            {showUserMenu && (
              <div
                className="animate-scaleIn"
                style={{
                  position: "absolute", right: 0, top: "calc(100% + 8px)",
                  width: 200, borderRadius: 18, padding: 8, zIndex: 40,
                  background: "#0e0d24",
                  border: "1px solid #1e1b4b",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
                }}
              >
                <div style={{ padding: "10px 12px", borderBottom: "1px solid #1e1b4b", marginBottom: 6 }}>
                  <p style={{ color: "#f1f5f9", fontSize: 13, fontWeight: 700 }}>{user?.name}</p>
                  <p style={{ color: "#475569", fontSize: 11, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email}</p>
                </div>
                <div style={{ padding: "2px 4px" }}>
                  <div style={{ padding: "6px 10px", borderRadius: 10 }}>
                    <p style={{ color: "#64748b", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Account</p>
                    <p style={{ color: "#94a3b8", fontSize: 11 }}>
                      {expenses.length} expenses · ₹{total.toLocaleString("en-IN")} total
                    </p>
                  </div>
                  <button
                    onClick={() => { setShowUserMenu(false); logout(); }}
                    style={{
                      width: "100%", textAlign: "left",
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "10px 12px", borderRadius: 12,
                      color: "#f87171", fontSize: 13, fontWeight: 600,
                      background: "transparent", border: "none", cursor: "pointer",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#ef444415"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                  >
                    🚪 Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── HERO CARD ────────────────────────────────────── */}
        <div
          style={{
            borderRadius: 28,
            padding: "24px 22px",
            marginBottom: 18,
            position: "relative",
            overflow: "hidden",
            background: "linear-gradient(145deg, #3730a3 0%, #4f46e5 40%, #7c3aed 75%, #9333ea 100%)",
          }}
        >
          {/* Decorative orbs */}
          <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.18), transparent)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -50, left: 40, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.1), transparent)", pointerEvents: "none" }} />

          <div style={{ position: "relative" }}>
            <p style={{ color: "#c4b5fd", fontSize: 13, fontWeight: 500, marginBottom: 2 }}>
              {getGreeting()}, {user?.name?.split(" ")[0]} 👋
            </p>
            <p style={{ color: "#a5b4fc", fontSize: 11, marginBottom: 16, fontWeight: 500 }}>
              This month's spending
            </p>
            <p style={{ color: "#fff", fontWeight: 900, fontSize: 38, lineHeight: 1, marginBottom: 20, letterSpacing: "-0.02em" }}>
              ₹{thisMonthTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>

            {/* Budget bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <p style={{ color: "#c4b5fd", fontSize: 11, fontWeight: 500 }}>Monthly Budget</p>
                <p style={{ color: "#c4b5fd", fontSize: 11, fontWeight: 500 }}>₹{BUDGET.toLocaleString("en-IN")}</p>
              </div>
              <div style={{ height: 7, borderRadius: 99, background: "rgba(255,255,255,0.2)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${budgetPct}%`, borderRadius: 99, background: budgetColor, transition: "width 0.8s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <p style={{ color: "#a5b4fc", fontSize: 10 }}>{budgetPct.toFixed(0)}% used</p>
                <p style={{ color: "#a5b4fc", fontSize: 10 }}>₹{(BUDGET - thisMonthTotal).toLocaleString("en-IN")} left</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── MINI STATS ───────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 18 }}>
          {[
            { label: "Transactions", value: expenses.length.toString(), icon: "📋" },
            {
              label: "Top Category",
              value: topCat !== "—" ? `${CAT[topCat]?.emoji ?? ""} ${topCat}` : "—",
              icon: null,
            },
            {
              label: "Avg / expense",
              value: expenses.length ? fmtAmt(total / expenses.length) : "—",
              icon: "📊",
            },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                borderRadius: 18,
                padding: "14px 10px",
                textAlign: "center",
                background: "#100f27",
                border: "1px solid #1a1950",
              }}
            >
              <p style={{ color: "#fff", fontWeight: 800, fontSize: 13, lineHeight: 1.2, wordBreak: "break-word" }}>
                {s.value}
              </p>
              <p style={{ color: "#4b5563", fontSize: 10, marginTop: 5, lineHeight: 1.3 }}>
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* ── SPENDING CHART ───────────────────────────────── */}
        {Object.keys(categoryTotals).length > 0 && (
          <div
            style={{
              borderRadius: 24,
              padding: "20px",
              marginBottom: 18,
              background: "#100f27",
              border: "1px solid #1a1950",
            }}
          >
            <p style={{ color: "#fff", fontWeight: 700, fontSize: 13, marginBottom: 18 }}>
              💹 Spending Breakdown
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <DonutChart categoryTotals={categoryTotals} total={total} />
              <div style={{ flex: 1, minWidth: 0 }}>
                {Object.entries(categoryTotals)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, amt]) => (
                    <LegendRow key={cat} cat={cat} amt={amt} total={total} />
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── AI INSIGHT CARD ──────────────────────────────── */}
        <div
          style={{
            borderRadius: 24,
            padding: "18px 20px",
            marginBottom: 18,
            background: "#100f27",
            border: "1px solid #1a1950",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 10,
                background: "#f59e0b22",
                border: "1px solid #f59e0b33",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 15,
              }}>
                🤖
              </div>
              <div>
                <p style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>AI Financial Tip</p>
                <p style={{ color: "#475569", fontSize: 10 }}>Powered by Claude</p>
              </div>
            </div>
            <button
              onClick={handleAI}
              disabled={aiLoading || !expenses.length}
              style={{
                padding: "7px 14px",
                borderRadius: 12,
                background: "#f59e0b22",
                border: "1px solid #f59e0b44",
                color: "#fbbf24",
                fontSize: 12,
                fontWeight: 700,
                cursor: expenses.length ? "pointer" : "not-allowed",
                opacity: aiLoading || !expenses.length ? 0.5 : 1,
                transition: "all 0.2s",
              }}
              onMouseEnter={e => { if (expenses.length && !aiLoading) e.currentTarget.style.background = "#f59e0b33"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#f59e0b22"; }}
            >
              {aiLoading ? "Thinking…" : "Ask AI ✨"}
            </button>
          </div>
          <p style={{ color: aiInsight ? "#cbd5e1" : "#334155", fontSize: 13, lineHeight: 1.7 }}>
            {aiInsight || insight}
          </p>
        </div>

        {/* ── CATEGORY FILTER ──────────────────────────────── */}
        <div
          style={{
            display: "flex",
            gap: 8,
            overflowX: "auto",
            paddingBottom: 8,
            marginBottom: 16,
            scrollbarWidth: "none",
          }}
        >
          {["All", ...CATEGORIES].map((cat) => {
            const cfg = CAT[cat];
            const active = filterCat === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "8px 14px",
                  borderRadius: 50,
                  border: `1.5px solid ${active ? (cfg?.color ?? "#6366f1") + "88" : "#1a1950"}`,
                  background: active ? (cfg?.color ?? "#6366f1") + "20" : "#100f27",
                  color: active ? (cfg?.color ?? "#a78bfa") : "#475569",
                  fontSize: 12,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                  flexShrink: 0,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.borderColor = "#2d2b5e"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.borderColor = "#1a1950"; }}
              >
                {cfg?.emoji} {cat}
              </button>
            );
          })}
        </div>

        {/* ── EXPENSE LIST ─────────────────────────────────── */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <p style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>
              {filterCat === "All" ? "All Expenses" : `${CAT[filterCat]?.emoji} ${filterCat}`}
            </p>
            <span style={{
              padding: "3px 10px", borderRadius: 99,
              background: "#1a1950", color: "#64748b", fontSize: 11, fontWeight: 600,
            }}>
              {filtered.length} {filtered.length === 1 ? "item" : "items"}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "56px 0" }}>
              <p style={{ fontSize: 48, marginBottom: 12 }}>
                {expenses.length ? "🔍" : "🌱"}
              </p>
              <p style={{ color: "#64748b", fontSize: 14, fontWeight: 500 }}>
                {expenses.length ? "No expenses in this category." : "No expenses yet."}
              </p>
              <p style={{ color: "#334155", fontSize: 12, marginTop: 6 }}>
                {expenses.length ? "Try a different filter." : "Tap the + button to add your first one!"}
              </p>
            </div>
          ) : (
            filtered.map((e) => (
              <ExpenseItem key={e.id} expense={e} onEdit={handleEdit} onDelete={deleteExpense} />
            ))
          )}
        </div>

      </div>

      {/* ── FLOATING ADD BUTTON ──────────────────────────── */}
      <button
        onClick={() => { setEditExpense(null); setModalOpen(true); }}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          width: 58,
          height: 58,
          borderRadius: 20,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          border: "none",
          boxShadow: "0 8px 32px #6366f155, 0 0 0 1px #6366f130",
          color: "#fff",
          fontSize: 26,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 30,
          transition: "all 0.2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1) translateY(-2px)"; e.currentTarget.style.boxShadow = "0 14px 40px #6366f170"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "scale(1) translateY(0)"; e.currentTarget.style.boxShadow = "0 8px 32px #6366f155"; }}
        title="Add Expense"
      >
        +
      </button>

      {/* ── MODAL ────────────────────────────────────────── */}
      <ExpenseModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditExpense(null); }}
        onSubmit={handleModalSubmit}
        editData={editExpense}
      />

      {/* Overlay to close user menu */}
      {showUserMenu && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 30 }}
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </div>
  );
}
