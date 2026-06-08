import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const demoPlans = [
  {
    name: "Starter",
    price: 29,
    seats: 5,
    features: ["Basic invoices", "Usage dashboard", "Email support"],
  },
  {
    name: "Growth",
    price: 99,
    seats: 25,
    isPopular: true,
    features: ["Role-based billing", "Spend approvals", "Priority support"],
  },
  {
    name: "Enterprise",
    price: 299,
    seats: 100,
    features: ["Custom roles", "Audit exports", "Dedicated success manager"],
  },
];

const roleCapabilities = {
  admin: ["Create plans", "Change subscription", "View invoices", "Manage users"],
  finance: ["Change subscription", "View invoices", "Approve spend"],
  user: ["View dashboard", "View plans"],
};

const demoDashboard = {
  account: {
    company: "Northstar Analytics",
    role: "admin",
    billingEmail: "mira@northstar.app",
    status: "active",
    renewalDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    paymentMethod: "Visa ending 4242",
  },
  metrics: {
    monthlySpend: 99,
    seatsUsed: 18,
    seatsLimit: 25,
    openInvoices: 1,
  },
  invoices: [
    { invoiceNumber: "INV-DEMO-001", amount: 99, status: "paid" },
    { invoiceNumber: "INV-DEMO-002", amount: 129, status: "open" },
  ],
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("billing-token") || "");
  const [user, setUser] = useState(null);
  const [plans, setPlans] = useState(demoPlans);
  const [dashboard, setDashboard] = useState(null);
  const [loadingAction, setLoadingAction] = useState("");
  const [now, setNow] = useState(new Date());
  const [form, setForm] = useState({
    name: "Mira Shah",
    email: "mira@northstar.app",
    password: "password123",
    role: "admin",
  });
  const [newPlan, setNewPlan] = useState({
    name: "",
    price: 0,
    seats: 1,
    interval: "month",
    features: "",
    isPopular: false,
  });
  const [message, setMessage] = useState("");

  const api = useMemo(() => {
    return axios.create({
      baseURL: API_URL,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      timeout: 8000,
    });
  }, [token]);

  useEffect(() => {
    api.get("/billing/plans").then((response) => setPlans(response.data.plans)).catch(() => {});
  }, [api]);

  async function fetchDashboard() {
    try {
      const response = await api.get("/billing/dashboard");
      setDashboard(response.data);
    } catch (error) {
      setMessage("Connect MongoDB and sign in to load live billing data.");
    }
  }

  useEffect(() => {
    if (!token || token === "demo-token") return;

    api.get("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => {
        localStorage.removeItem("billing-token");
        setToken("");
        setMessage("Session could not be restored. Please log in again.");
      });
  }, [api, token]);

  useEffect(() => {
    if (!token || token === "demo-token") return;
    fetchDashboard();
  }, [api, token]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function createClickRipple(event) {
      const button = event.target.closest("button");
      if (!button || button.disabled) return;

      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height);

      ripple.className = "click-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 650);
    }

    document.addEventListener("click", createClickRipple);
    return () => document.removeEventListener("click", createClickRipple);
  }, []);

  async function submitAuth(mode) {
    setLoadingAction(mode);
    setMessage(`${mode === "login" ? "Signing in" : "Creating account"}...`);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload = mode === "login" ? { email: form.email, password: form.password } : form;
      const response = await api.post(endpoint, payload);
      localStorage.setItem("billing-token", response.data.token);
      setToken(response.data.token);
      setUser(response.data.user);
      setMessage(`${mode === "login" ? "Signed in" : "Account created"} as ${response.data.user.role}.`);
      await fetchDashboard();
    } catch (error) {
      setMessage(error.response?.data?.message || "Auth request failed. Check the API server and MongoDB connection.");
    } finally {
      setLoadingAction("");
    }
  }

  function startDemo(role = "admin") {
    const demoUser = {
      id: "demo-user",
      name: "Mira Shah",
      email: "mira@northstar.app",
      role,
      company: "Northstar Analytics",
    };

    localStorage.setItem("billing-token", "demo-token");
    setToken("demo-token");
    setUser(demoUser);
    setDashboard(demoDashboard);
    setMessage(`Demo mode active as ${role}. Interactive billing controls are unlocked.`);
  }

  async function changePlan(plan) {
    if (!token) {
      setMessage("Sign in as admin or finance before changing a subscription.");
      return;
    }

    if (!["admin", "finance"].includes(user?.role)) {
      setMessage("Your role can view plans, but cannot change billing.");
      return;
    }

    if (!plan._id) {
      setDashboard({
        ...demoDashboard,
        account: { ...demoDashboard.account, status: "active" },
        metrics: { ...demoDashboard.metrics, monthlySpend: plan.price, seatsLimit: plan.seats },
      });
      setMessage(`Demo subscription switched to ${plan.name}. Connect MongoDB to persist this change.`);
      return;
    }

    setLoadingAction(`plan-${plan.name}`);
    setMessage(`Changing subscription to ${plan.name}...`);
    try {
      await api.put("/billing/subscription", { planId: plan._id });
      const response = await api.get("/billing/dashboard");
      setDashboard(response.data);
      setMessage(`Subscription moved to ${plan.name}.`);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not change subscription.");
    } finally {
      setLoadingAction("");
    }
  }

  async function createPlan() {
    if (!token) {
      setMessage("Sign in as admin before creating a new plan.");
      return;
    }

    if (user?.role !== "admin") {
      setMessage("Only admin users can create plans.");
      return;
    }

    if (!newPlan.name || !newPlan.price || !newPlan.seats) {
      setMessage("Plan name, price, and seats are required.");
      return;
    }

    const payload = {
      name: newPlan.name,
      price: Number(newPlan.price),
      seats: Number(newPlan.seats),
      interval: newPlan.interval,
      features: newPlan.features.split(",").map((feature) => feature.trim()).filter(Boolean),
      isPopular: newPlan.isPopular,
    };

    if (token === "demo-token") {
      setPlans([...plans, payload]);
      setMessage(`Demo plan ${newPlan.name} created locally.`);
      setNewPlan({ name: "", price: 0, seats: 1, interval: "month", features: "", isPopular: false });
      return;
    }

    setLoadingAction("create-plan");
    setMessage("Creating plan...");

    try {
      const response = await api.post("/billing/plans", payload);
      setPlans((currentPlans) => [...currentPlans, response.data.plan]);
      setNewPlan({ name: "", price: 0, seats: 1, interval: "month", features: "", isPopular: false });
      setMessage(`Plan ${response.data.plan.name} created successfully.`);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not create plan.");
    } finally {
      setLoadingAction("");
    }
  }

  const metrics = dashboard?.metrics || {
    monthlySpend: 99,
    seatsUsed: 18,
    seatsLimit: 25,
    openInvoices: 1,
  };

  return (
    <main className="min-h-screen overflow-hidden bg-slate-100 text-slate-950">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/4 top-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute bottom-10 right-8 h-96 w-96 rounded-full bg-cyan-300/20 blur-3xl" />
      </div>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-2xl border border-white/50 bg-slate-950 p-5 text-white shadow-glass">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 font-black">B</div>
            <div>
              <p className="font-bold">BillOps MERN</p>
              <p className="text-sm text-slate-400">Role-based billing</p>
            </div>
          </div>

          <nav className="grid gap-2 text-sm font-semibold text-slate-300">
            {["Dashboard", "Plans", "Invoices", "Roles"].map((item) => (
              <a className="rounded-xl px-3 py-3 hover:bg-white/10" href={`#${item.toLowerCase()}`} key={item}>
                {item}
              </a>
            ))}
          </nav>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase text-slate-400">Signed in role</p>
            <p className="mt-2 text-2xl font-black">{user?.role || "Guest"}</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {(roleCapabilities[user?.role] || ["Register or login to unlock billing actions."]).join(" | ")}
            </p>
          </div>
        </aside>

        <section className="space-y-6">
          <header className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-glass backdrop-blur-2xl">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-blue-600">SaaS billing command center</p>
                <h1 className="mt-2 text-4xl font-black tracking-tight md:text-6xl">Role-based SaaS Billing Portal</h1>
                <p className="mt-4 max-w-3xl text-slate-600">
                  JWT authentication, protected billing APIs, MongoDB models, pricing plans, invoices, subscription controls, and admin/finance/user access.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-950 p-5 text-white">
                <p className="text-sm text-slate-400">Current spend</p>
                <p className="mt-2 text-4xl font-black">${metrics.monthlySpend}</p>
                <p className="mt-2 text-sm text-emerald-300">Active subscription health: 98%</p>
              </div>
            </div>
          </header>

          <section className="grid gap-4 md:grid-cols-4" id="dashboard">
            <Metric label="Seats used" value={`${metrics.seatsUsed}/${metrics.seatsLimit}`} />
            <Metric label="Open invoices" value={metrics.openInvoices} />
            <Metric label="Billing owner" value={dashboard?.account?.billingEmail || form.email} />
            <Metric label="Status" value={dashboard?.account?.status || "trialing"} />
          </section>

          <ClockPanel now={now} renewalDate={dashboard?.account?.renewalDate || demoDashboard.account.renewalDate} />

          <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <AuthPanel form={form} loadingAction={loadingAction} setForm={setForm} startDemo={startDemo} submitAuth={submitAuth} user={user} />
            <section className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-glass backdrop-blur-2xl" id="plans">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black">Pricing plans</h2>
                  <p className="text-slate-600">Admin and finance roles can change subscriptions.</p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-700">MERN API</span>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {plans.map((plan) => (
                  <PlanCard key={plan.name} loading={loadingAction === `plan-${plan.name}`} plan={plan} onChoose={() => changePlan(plan)} />
                ))}
              </div>

              {user?.role === "admin" && (
                <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div>
                      <h3 className="text-xl font-black">Create new plan</h3>
                      <p className="text-slate-600">Admin users can define new pricing tiers for the portal.</p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-700">Admin only</span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <input
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-400"
                      placeholder="Plan name"
                      value={newPlan.name}
                      onChange={(event) => setNewPlan({ ...newPlan, name: event.target.value })}
                    />
                    <input
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-400"
                      placeholder="Price"
                      type="number"
                      min="0"
                      value={newPlan.price}
                      onChange={(event) => setNewPlan({ ...newPlan, price: event.target.value })}
                    />
                    <input
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-400"
                      placeholder="Seats"
                      type="number"
                      min="1"
                      value={newPlan.seats}
                      onChange={(event) => setNewPlan({ ...newPlan, seats: event.target.value })}
                    />
                    <select
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-400"
                      value={newPlan.interval}
                      onChange={(event) => setNewPlan({ ...newPlan, interval: event.target.value })}
                    >
                      <option value="month">Monthly</option>
                      <option value="year">Yearly</option>
                    </select>
                    <input
                      className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-400 md:col-span-2"
                      placeholder="Features (comma separated)"
                      value={newPlan.features}
                      onChange={(event) => setNewPlan({ ...newPlan, features: event.target.value })}
                    />
                    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                      <input
                        type="checkbox"
                        checked={newPlan.isPopular}
                        onChange={(event) => setNewPlan({ ...newPlan, isPopular: event.target.checked })}
                      />
                      <span className="text-sm font-semibold">Mark as popular</span>
                    </label>
                  </div>
                  <button
                    className="mt-5 rounded-xl bg-slate-950 px-4 py-3 font-black text-white disabled:opacity-60"
                    disabled={loadingAction === "create-plan"}
                    onClick={createPlan}
                  >
                    {loadingAction === "create-plan" ? "Creating plan..." : "Create plan"}
                  </button>
                </div>
              )}
            </section>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <InvoicePanel invoices={dashboard?.invoices || []} />
            <RoleMatrix />
          </section>

          {message && <div className="sticky bottom-4 z-20 rounded-2xl bg-slate-950 px-5 py-4 font-semibold text-white shadow-glass">{message}</div>}
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <article className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-glass backdrop-blur-2xl">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-2 truncate text-2xl font-black">{value}</p>
    </article>
  );
}

function ClockPanel({ now, renewalDate }) {
  const renewal = new Date(renewalDate);
  const daysToRenewal = Math.max(0, Math.ceil((renewal.getTime() - now.getTime()) / 86400000));
  const invoiceDue = new Date(now);
  invoiceDue.setDate(invoiceDue.getDate() + 7);
  const slaHours = String(23 - now.getHours()).padStart(2, "0");
  const slaMinutes = String(59 - now.getMinutes()).padStart(2, "0");

  return (
    <section className="grid gap-4 md:grid-cols-4">
      <ClockCard
        eyebrow="Live finance time"
        label={now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        detail={now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
      />
      <ClockCard
        eyebrow="Renewal countdown"
        label={`${daysToRenewal} days`}
        detail={renewal.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
      />
      <ClockCard
        eyebrow="Invoice due window"
        label="7 days"
        detail={`Due ${invoiceDue.toLocaleDateString([], { month: "short", day: "numeric" })}`}
      />
      <ClockCard
        eyebrow="Approval SLA"
        label={`${slaHours}:${slaMinutes}`}
        detail="Time left today"
      />
    </section>
  );
}

function ClockCard({ detail, eyebrow, label }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/70 bg-slate-950 p-5 text-white shadow-glass">
      <div className="absolute -right-10 -top-12 h-28 w-28 rounded-full bg-blue-400/30 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-300" />
      <p className="relative text-xs font-black uppercase tracking-wide text-cyan-200">{eyebrow}</p>
      <p className="relative mt-3 font-mono text-3xl font-black tracking-tight">{label}</p>
      <p className="relative mt-2 text-sm font-semibold text-slate-300">{detail}</p>
    </article>
  );
}

function AuthPanel({ form, loadingAction, setForm, startDemo, submitAuth, user }) {
  return (
    <section className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-glass backdrop-blur-2xl">
      <h2 className="text-2xl font-black">JWT authentication</h2>
      <p className="mt-1 text-slate-600">Create a user or login, then call protected billing APIs.</p>
      <div className="mt-5 grid gap-3">
        {["name", "email", "password"].map((field) => (
          <input
            className="rounded-xl border border-slate-200 bg-white/80 px-4 py-3 outline-none focus:border-blue-400"
            key={field}
            onChange={(event) => setForm({ ...form, [field]: event.target.value })}
            placeholder={field}
            type={field === "password" ? "password" : "text"}
            value={form[field]}
          />
        ))}
        <select
          className="rounded-xl border border-slate-200 bg-white/80 px-4 py-3 outline-none focus:border-blue-400"
          onChange={(event) => setForm({ ...form, role: event.target.value })}
          value={form.role}
        >
          <option value="admin">Admin</option>
          <option value="finance">Finance</option>
          <option value="user">User</option>
        </select>
        <div className="grid gap-3 sm:grid-cols-2">
          <button className="rounded-xl bg-blue-600 px-4 py-3 font-black text-white disabled:opacity-60" disabled={Boolean(loadingAction)} onClick={() => submitAuth("register")}>
            {loadingAction === "register" ? "Registering..." : "Register"}
          </button>
          <button className="rounded-xl bg-slate-950 px-4 py-3 font-black text-white disabled:opacity-60" disabled={Boolean(loadingAction)} onClick={() => submitAuth("login")}>
            {loadingAction === "login" ? "Logging in..." : "Login"}
          </button>
        </div>
        <button className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 font-black text-blue-700" onClick={() => startDemo("admin")}>
          Try demo as Admin
        </button>
      </div>
      {user && <p className="mt-4 rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-700">Authenticated as {user.name}</p>}
    </section>
  );
}

function PlanCard({ loading, plan, onChoose }) {
  return (
    <article className={`rounded-2xl border p-5 ${plan.isPopular ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white/80"}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black">{plan.name}</h3>
        {plan.isPopular && <span className="rounded-full bg-blue-600 px-2 py-1 text-xs font-black text-white">Popular</span>}
      </div>
      <p className="mt-4 text-4xl font-black">${plan.price}<span className="text-base text-slate-500">/mo</span></p>
      <p className="mt-2 text-sm font-semibold text-slate-500">{plan.seats} seats included</p>
      <ul className="mt-4 grid gap-2 text-sm text-slate-600">
        {plan.features.map((feature) => <li key={feature}>- {feature}</li>)}
      </ul>
      <button className="mt-5 w-full rounded-xl bg-slate-950 px-4 py-3 font-black text-white disabled:opacity-60" disabled={loading} onClick={onChoose}>
        {loading ? "Changing..." : "Choose plan"}
      </button>
    </article>
  );
}

function InvoicePanel({ invoices }) {
  return (
    <section className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-glass backdrop-blur-2xl" id="invoices">
      <h2 className="text-2xl font-black">Invoices</h2>
      <div className="mt-5 grid gap-3">
        {(invoices.length ? invoices : [
          { invoiceNumber: "INV-DEMO-001", amount: 99, status: "paid" },
          { invoiceNumber: "INV-DEMO-002", amount: 129, status: "open" },
        ]).map((invoice) => (
          <div className="flex items-center justify-between rounded-2xl bg-white/80 p-4" key={invoice.invoiceNumber}>
            <strong>{invoice.invoiceNumber}</strong>
            <span className="font-black">${invoice.amount}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">{invoice.status}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function RoleMatrix() {
  return (
    <section className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-glass backdrop-blur-2xl" id="roles">
      <h2 className="text-2xl font-black">Role permissions</h2>
      <div className="mt-5 grid gap-3">
        {Object.entries(roleCapabilities).map(([role, permissions]) => (
          <div className="rounded-2xl bg-white/80 p-4" key={role}>
            <strong className="capitalize">{role}</strong>
            <p className="mt-2 text-sm text-slate-600">{permissions.join(" | ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
