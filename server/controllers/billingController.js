const Plan = require("../models/Plan");
const Subscription = require("../models/Subscription");
const Invoice = require("../models/Invoice");
const mongoose = require("mongoose");

const defaultPlans = [
  {
    name: "Starter",
    price: 29,
    seats: 5,
    features: ["Basic invoicing", "Usage dashboard", "Email support"],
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

async function getPlans(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.json({ plans: defaultPlans });
  }

  const plans = await Plan.find().sort({ price: 1 });
  res.json({ plans: plans.length ? plans : defaultPlans });
}

async function getDashboard(req, res) {
  const [subscription, invoices] = await Promise.all([
    Subscription.findOne({ user: req.user._id }).populate("plan"),
    Invoice.find({ user: req.user._id }).sort({ issuedAt: -1 }).limit(6),
  ]);

  res.json({
    account: {
      company: req.user.company,
      role: req.user.role,
      billingEmail: req.user.email,
      status: subscription?.status || "trialing",
      renewalDate: subscription?.renewalDate || new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
      paymentMethod: subscription?.paymentMethod || "No payment method",
    },
    metrics: {
      monthlySpend: subscription?.plan?.price || 0,
      seatsUsed: subscription?.seatsUsed || 1,
      seatsLimit: subscription?.plan?.seats || 5,
      openInvoices: invoices.filter((invoice) => invoice.status === "open").length,
    },
    subscription,
    invoices,
  });
}

async function createPlan(req, res) {
  const { name, price, seats, features = [], interval = "month", isPopular = false } = req.body;

  if (!name || price == null || seats == null) {
    return res.status(400).json({ message: "Plan name, price, and seats are required." });
  }

  const plan = await Plan.create({
    name,
    price,
    seats,
    features,
    interval,
    isPopular,
  });

  res.status(201).json({ plan });
}

async function changeSubscription(req, res) {
  const { planId } = req.body;
  const plan = await Plan.findById(planId);

  if (!plan) {
    return res.status(404).json({ message: "Plan not found." });
  }

  const subscription = await Subscription.findOneAndUpdate(
    { user: req.user._id },
    {
      user: req.user._id,
      plan: plan._id,
      status: "active",
      renewalDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      paymentMethod: "Visa ending 4242",
    },
    { new: true, upsert: true },
  ).populate("plan");

  res.json({ subscription });
}

module.exports = { getPlans, getDashboard, createPlan, changeSubscription };
