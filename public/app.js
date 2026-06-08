const state = {
  role: "owner",
  data: null,
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const roleSelect = document.querySelector("#roleSelect");
const roleSummary = document.querySelector("#roleSummary");
const toast = document.querySelector("#toast");

const fallbackPortalData = {
  account: {
    company: "Northstar Analytics",
    workspace: "northstar.app",
    plan: "Growth",
    paymentMethod: "Visa ending 4242",
    taxRegion: "US",
    status: "Active",
    renewalDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 28),
    renewalAmount: 990,
    billingEmail: "finance@northstar.app",
    purchaseOrder: "PO-2026-0418",
  },
  usage: [
    { label: "API requests", unit: "requests", used: 341700, limit: 450000, owner: "Dev team" },
    { label: "Seats", unit: "seats", used: 12, limit: 25, owner: "People ops" },
    { label: "Storage", unit: "GB", used: 820, limit: 1200, owner: "Finance" },
    { label: "Reports", unit: "reports", used: 74, limit: 120, owner: "Analytics" },
  ],
  approvals: [
    { title: "New seat request", detail: "Design team needs 3 more seats", amount: 150 },
    { title: "Cloud spend adjustment", detail: "Forecast change for Q3", amount: 890 },
  ],
  controls: [
    { label: "Tax verification", value: "Enabled", state: "good" },
    { label: "Card expiry", value: "90 days", state: "good" },
    { label: "Budget buffer", value: "12%", state: "warn" },
  ],
  audit: [
    { event: "Subscription change", actor: "Lina M.", time: "2 hours ago" },
    { event: "Invoice exported", actor: "Drew S.", time: "yesterday" },
  ],
  spendTrend: [
    { month: "Jan", amount: 720 },
    { month: "Feb", amount: 810 },
    { month: "Mar", amount: 770 },
    { month: "Apr", amount: 910 },
    { month: "May", amount: 960 },
    { month: "Jun", amount: 990 },
  ],
  insights: [
    { label: "Renewal risk", value: "Low", tone: "good" },
    { label: "Approval backlog", value: "3 items", tone: "warn" },
  ],
  plans: [
    { name: "Starter", price: 29, seats: 5, support: "Email support" },
    { name: "Growth", price: 99, seats: 25, support: "Priority support" },
    { name: "Enterprise", price: 299, seats: 100, support: "Dedicated success manager" },
  ],
  entitlements: [
    { name: "Spend approvals", status: "Enabled" },
    { name: "Card controls", status: "Enabled" },
  ],
  invoices: [
    { id: "INV-2026-0921", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12), amount: 990, status: "paid", owner: "Mira S." },
    { id: "INV-2026-1023", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 42), amount: 910, status: "paid", owner: "Alex C." },
  ],
  members: [
    { name: "Mira Shah", email: "mira@northstar.app", role: "Owner", status: "Active" },
    { name: "Leo Parker", email: "leo@northstar.app", role: "Viewer", status: "Invited" },
  ],
  roles: {
    owner: { label: "Owner", permissions: ["Manage plan", "Update payment", "View invoices", "Invite users", "Approve spend", "View usage"] },
    finance: { label: "Finance", permissions: ["View plan", "Change subscription", "View invoices", "Approve spend"] },
    viewer: { label: "Viewer", permissions: ["View invoices", "View usage"] },
  },
};

async function loadPortal() {
  try {
    const response = await fetch("/api/portal");
    if (!response.ok) {
      throw new Error("Portal API unavailable");
    }

    state.data = await response.json();
    renderAll();
  } catch (error) {
    state.data = fallbackPortalData;
    renderAll();
    showToast("Demo portal loaded. Connect the backend for live data.");
  }
}

function renderAll() {
  renderRoles();
  renderAccount();
  renderMetrics();
  renderUsage();
  renderApprovals();
  renderControls();
  renderAudit();
  renderTrend();
  renderInsights();
  renderPlans();
  renderEntitlements();
  renderInvoices();
  renderMembers();
  renderPermissions();
  applyRoleAccess();
}

function renderRoles() {
  roleSelect.innerHTML = Object.entries(state.data.roles)
    .map(([key, role]) => `<option value="${key}">${role.label}</option>`)
    .join("");
  roleSelect.value = state.role;
  updateRoleSummary();
}

function renderAccount() {
  const { account } = state.data;
  document.querySelector("#companyName").textContent = account.company;
  document.querySelector("#accountStatus").textContent = account.status;
  document.querySelector("#accountMeta").textContent = `${account.workspace} | ${account.plan} plan | ${account.paymentMethod} | Tax ${account.taxRegion}`;
  document.querySelector("#renewalDate").textContent = dateFormatter.format(new Date(account.renewalDate));
  document.querySelector("#renewalAmount").textContent = `${currency.format(account.renewalAmount)} estimated renewal`;
  document.querySelector("#billingEmail").textContent = account.billingEmail;
  document.querySelector("#purchaseOrder").textContent = account.purchaseOrder;
  document.querySelector("#workspaceName").textContent = account.workspace;
}

function renderMetrics() {
  const { account, invoices, approvals } = state.data;
  const currentSpend = invoices[0].amount;
  const variance = ((currentSpend - account.budget) / account.budget) * 100;
  document.querySelector("#monthlySpend").textContent = currency.format(currentSpend);
  document.querySelector("#forecastVariance").textContent = `${variance >= 0 ? "+" : ""}${variance.toFixed(1)}%`;
  document.querySelector("#approvalCount").textContent = approvals.length;
}

function renderUsage() {
  document.querySelector("#usageList").innerHTML = state.data.usage
    .map((item) => {
      const percent = Math.round((item.used / item.limit) * 100);
      return `
        <div class="usage-row">
          <div class="usage-name">
            <strong>${item.label}</strong>
            <small>${item.owner}</small>
          </div>
          <div class="bar" aria-label="${item.label} usage ${percent}%">
            <span style="width: ${Math.min(percent, 100)}%"></span>
          </div>
          <div class="usage-percent">${percent}%</div>
          <small class="quiet">${numberFormat.format(item.used)} of ${numberFormat.format(item.limit)} ${item.unit}</small>
        </div>
      `;
    })
    .join("");
}

function renderApprovals() {
  document.querySelector("#approvalList").innerHTML = state.data.approvals
    .map(
      (approval) => `
        <button class="approval" data-action="approve-spend">
          <span>
            <strong>${approval.title}</strong>
            <small>${approval.detail}</small>
          </span>
          <strong>${currency.format(approval.amount)}/mo</strong>
        </button>
      `,
    )
    .join("");
}

function renderControls() {
  document.querySelector("#controlList").innerHTML = state.data.controls
    .map(
      (control) => `
        <div class="control-row">
          <span>${control.label}</span>
          <strong class="${control.state === "warn" ? "text-warning" : "text-good"}">${control.value}</strong>
        </div>
      `,
    )
    .join("");
}

function renderAudit() {
  document.querySelector("#auditList").innerHTML = state.data.audit
    .map(
      (item) => `
        <div class="audit-item">
          <span></span>
          <div>
            <strong>${item.event}</strong>
            <small>${item.actor} | ${item.time}</small>
          </div>
        </div>
      `,
    )
    .join("");
}

function renderTrend() {
  const max = Math.max(...state.data.spendTrend.map((item) => item.amount));
  document.querySelector("#trendChart").innerHTML = state.data.spendTrend
    .map((item, index) => {
      const height = Math.round((item.amount / max) * 100);
      const projected = index === state.data.spendTrend.length - 1;
      return `
        <div class="trend-column">
          <div class="trend-value">${currency.format(item.amount)}</div>
          <div class="trend-track">
            <span class="${projected ? "projected" : ""}" style="height: ${height}%"></span>
          </div>
          <strong>${item.month}</strong>
        </div>
      `;
    })
    .join("");
}

function renderInsights() {
  document.querySelector("#insightList").innerHTML = state.data.insights
    .map(
      (item) => `
        <div class="insight ${item.tone}">
          <span>${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `,
    )
    .join("");
}

function renderPlans() {
  document.querySelector("#planGrid").innerHTML = state.data.plans
    .map((plan) => {
      const current = plan.name === state.data.account.plan;
      return `
        <article class="plan-card ${current ? "current" : ""}">
          <div class="plan-top">
            <h3>${plan.name}</h3>
            ${current ? '<span class="badge">Active</span>' : '<span class="badge neutral">Available</span>'}
          </div>
          <div class="price">${currency.format(plan.price)}<span class="quiet">/mo</span></div>
          <ul>
            <li>${plan.seats} included seats</li>
            <li>Spend controls and invoice audit trail</li>
            <li>${plan.support}</li>
          </ul>
          <button class="${current ? "secondary-button" : "primary-button"}" ${current ? "disabled title=\"Current plan\"" : "data-action=\"change-plan\""}>
            ${current ? "Current plan" : "Choose plan"}
          </button>
        </article>
      `;
    })
    .join("");
}

function renderEntitlements() {
  document.querySelector("#entitlementGrid").innerHTML = state.data.entitlements
    .map((item) => {
      const warning = item.status === "Review";
      return `
        <div class="entitlement">
          <strong>${item.name}</strong>
          <span class="badge ${warning ? "warning" : ""}">${item.status}</span>
        </div>
      `;
    })
    .join("");
}

function renderInvoices() {
  document.querySelector("#invoiceTable").innerHTML = state.data.invoices
    .map(
      (invoice) => `
        <tr>
          <td><strong>${invoice.id}</strong></td>
          <td>${dateFormatter.format(new Date(invoice.date))}</td>
          <td>${currency.format(invoice.amount)}</td>
          <td><span class="badge">${invoice.status}</span></td>
          <td>${invoice.owner}</td>
          <td class="invoice-action"><button class="secondary-button small" data-action="download-invoice">Download</button></td>
        </tr>
      `,
    )
    .join("");
}

function renderMembers() {
  document.querySelector("#memberList").innerHTML = state.data.members
    .map(
      (member) => `
        <div class="member">
          <div>
            <strong>${member.name}</strong>
            <small>${member.email}</small>
          </div>
          <span class="badge ${member.status === "Invited" ? "warning" : ""}">${member.role} | ${member.status}</span>
        </div>
      `,
    )
    .join("");
}

function renderPermissions() {
  const permissionNames = ["Manage plan", "Update payment", "View invoices", "Invite users", "Approve spend", "View usage"];
  document.querySelector("#permissionGrid").innerHTML = `
    <div class="permission-row permission-heading">
      <strong>Role</strong>
      ${permissionNames.map((permission) => `<strong>${permission}</strong>`).join("")}
    </div>
    ${Object.values(state.data.roles)
      .map(
        (role) => `
          <div class="permission-row">
            <strong>${role.label}</strong>
            ${permissionNames
              .map((permission) => `<span class="${role.permissions.includes(permission) ? "allowed" : "blocked"}">${role.permissions.includes(permission) ? "Yes" : "No"}</span>`)
              .join("")}
          </div>
        `,
      )
      .join("")}
  `;
}

function updateRoleSummary() {
  const role = state.data.roles[state.role];
  roleSummary.textContent = role.permissions.join(" | ");
  document.querySelector("#sessionRole").textContent = role.label;
  applyRoleAccess();
}

function applyRoleAccess() {
  if (!state.data) {
    return;
  }

  const blocked = {
    viewer: ["change-plan", "update-payment", "invite-user", "approve-spend"],
    finance: ["invite-user"],
    owner: [],
  };

  document.querySelectorAll("[data-action]").forEach((button) => {
    const locked = blocked[state.role]?.includes(button.dataset.action);
    button.disabled = Boolean(locked);
    button.classList.toggle("locked", Boolean(locked));
    if (locked) {
      button.title = `${state.data.roles[state.role].label} role cannot perform this action`;
    } else {
      button.removeAttribute("title");
    }
  });
}

function showToast(message, type = "ok") {
  toast.textContent = message;
  toast.classList.toggle("error", type === "error");
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

async function runAction(action) {
  const instantMessages = {
    "download-invoice": "Latest invoice is ready to download.",
    "export-csv": "Invoice CSV export is ready.",
    refresh: "Usage, budget, and renewal estimates refreshed.",
  };

  if (instantMessages[action]) {
    showToast(instantMessages[action]);
    return;
  }

  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, role: state.role }),
    });

    const result = await response.json();
    showToast(result.message, response.ok ? "ok" : "error");
  } catch (error) {
    showToast("Billing action service unavailable. Try again later.", "error");
  }
}

document.addEventListener("click", (event) => {
  const navButton = event.target.closest(".nav-item");
  const actionButton = event.target.closest("[data-action]");

  if (navButton) {
    document.querySelectorAll(".nav-item").forEach((button) => button.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    navButton.classList.add("active");
    document.querySelector(`#${navButton.dataset.view}`).classList.add("active");
    document.querySelector("#pageTitle").textContent = navButton.dataset.view === "overview" ? "Billing Command Center" : navButton.textContent.replace(/^\d+\s/, "");
  }

  if (actionButton) {
    runAction(actionButton.dataset.action);
  }
});

roleSelect.addEventListener("change", (event) => {
  state.role = event.target.value;
  updateRoleSummary();
  showToast(`Viewing portal as ${state.data.roles[state.role].label}.`);
});

loadPortal().catch(() => {
  showToast("Could not load billing portal data. Start the server with npm.cmd start.", "error");
});
