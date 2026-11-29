
const express = require("express");

const {
  registerPatient,
  loginStaff,
  loginPatient,
  createStaffAccount,
} = require("../controllers/authController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public patient registration
router.post("/register", registerPatient);

// Staff / Doctor / Admin login
router.post("/login", loginStaff);

// Patient login
router.post("/patient-login", loginPatient);

// Protected staff / doctor account creation
router.post(
  "/create-account",
  protect,
  authorizeRoles("doctor", "admin"),
  createStaffAccount
);

module.exports = router;



