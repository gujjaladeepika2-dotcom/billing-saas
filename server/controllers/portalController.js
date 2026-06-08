const portalData = {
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
    { title: "New seat request", detail: "Design team needs 3 more seats", amount: 150, status: "pending" },
    { title: "Cloud spend adjustment", detail: "Forecast change for Q3", amount: 890, status: "pending" },
    { title: "Renewal confirmation", detail: "Approve annual renewal pricing", amount: 990, status: "pending" },
  ],
  controls: [
    { label: "Tax verification", value: "Enabled", state: "good" },
    { label: "Card expiry", value: "90 days", state: "good" },
    { label: "Budget buffer", value: "12%", state: "warn" },
    { label: "Overage protection", value: "Active", state: "good" },
  ],
  audit: [
    { event: "Subscription change", actor: "Lina M.", time: "2 hours ago" },
    { event: "Invoice exported", actor: "Drew S.", time: "yesterday" },
    { event: "Role assignment", actor: "Mira S.", time: "4 days ago" },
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
    { label: "Invoice coverage", value: "98%", tone: "good" },
  ],
  plans: [
    { name: "Starter", price: 29, seats: 5, support: "Email support" },
    { name: "Growth", price: 99, seats: 25, support: "Priority support" },
    { name: "Enterprise", price: 299, seats: 100, support: "Dedicated success manager" },
  ],
  entitlements: [
    { name: "Spend approvals", status: "Enabled" },
    { name: "Card controls", status: "Enabled" },
    { name: "Invoice exports", status: "Enabled" },
    { name: "Budget alerts", status: "Review" },
  ],
  invoices: [
    { id: "INV-2026-0921", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12), amount: 990, status: "paid", owner: "Mira S." },
    { id: "INV-2026-1023", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 42), amount: 910, status: "paid", owner: "Alex C." },
    { id: "INV-2026-1124", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 72), amount: 770, status: "paid", owner: "Finance" },
  ],
  members: [
    { name: "Mira Shah", email: "mira@northstar.app", role: "Owner", status: "Active" },
    { name: "Samira Ortiz", email: "samira@northstar.app", role: "Finance", status: "Active" },
    { name: "Leo Parker", email: "leo@northstar.app", role: "Viewer", status: "Invited" },
  ],
  roles: {
    owner: { label: "Owner", permissions: ["Manage plan", "Update payment", "View invoices", "Invite users", "Approve spend", "View usage"] },
    finance: { label: "Finance", permissions: ["View plan", "Change subscription", "View invoices", "Approve spend"] },
    viewer: { label: "Viewer", permissions: ["View invoices", "View usage"] },
  },
};

const blockedActions = {
  viewer: ["change-plan", "update-payment", "invite-user", "approve-spend"],
  finance: ["invite-user"],
  owner: [],
};

const actionMessages = {
  "download-invoice": "Latest invoice is ready to download.",
  "export-csv": "Invoice CSV export is ready.",
  refresh: "Usage, budget, and renewal estimates refreshed.",
  "change-plan": "Subscription review is ready.",
  "approve-spend": "Spend request was approved.",
  "update-payment": "Payment details workflow launched.",
  "invite-user": "User invitation has been sent.",
};

function getPortal(req, res) {
  res.json(portalData);
}

function checkoutAction(req, res) {
  const { action, role } = req.body;
  if (!action) {
    return res.status(400).json({ message: "Action is required." });
  }

  const blocked = blockedActions[role] || [];
  if (blocked.includes(action)) {
    return res.status(403).json({ message: "Forbidden. Your role cannot perform this action." });
  }

  const message = actionMessages[action];
  if (!message) {
    return res.status(400).json({ message: "Unknown billing action." });
  }

  res.json({ message });
}

module.exports = { getPortal, checkoutAction };
