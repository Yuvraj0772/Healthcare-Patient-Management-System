
const express = require("express");

const {
  patientsPerCondition,
  mostPrescribedMedications,
  averageAgePerDepartment,
  visitsPerMonth
} = require("../controllers/analyticsController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Only doctors and admins can access hospital analytics
router.get(
  "/conditions",
  protect,
  authorizeRoles("doctor", "admin"),
  patientsPerCondition
);

router.get(
  "/medications",
  protect,
  authorizeRoles("doctor", "admin"),
  mostPrescribedMedications
);

router.get(
  "/department-age",
  protect,
  authorizeRoles("doctor", "admin"),
  averageAgePerDepartment
);

router.get(
  "/monthly-visits",
  protect,
  authorizeRoles("doctor", "admin"),
  visitsPerMonth
);

module.exports = router;
