const express = require("express");
const { getPortal, checkoutAction } = require("../controllers/portalController");

const router = express.Router();

router.get("/portal", getPortal);
router.post("/checkout", checkoutAction);

module.exports = router;
