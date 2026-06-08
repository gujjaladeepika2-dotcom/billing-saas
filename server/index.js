const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const billingRoutes = require("./routes/billingRoutes");
const portalRoutes = require("./routes/portalRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "saas-billing-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api", portalRoutes);
app.use("/demo", express.static(path.join(__dirname, "..", "public")));

const clientDist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(clientDist));

app.use((req, res) => {
  res.sendFile(path.join(clientDist, "index.html"), (error) => {
    if (error) {
      res.status(404).json({ message: "Client build not found. Run npm --prefix client run build." });
    }
  });
});

app.listen(PORT, () => {
  console.log(`MERN billing API running at http://localhost:${PORT}`);
});
