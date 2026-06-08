const express = require("express");
const {
  getPlans,
  getDashboard,
  createPlan,
  changeSubscription,
} = require("../controllers/billingController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/plans", getPlans);
router.get("/dashboard", protect, getDashboard);
router.post("/plans", protect, allowRoles("admin"), createPlan);
router.put("/subscription", protect, allowRoles("admin", "finance"), changeSubscription);

module.exports = router;
