
const express = require("express");

const router = express.Router();

const {
  addPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  searchPatients,
  getMyPatientRecord, // add this
} = require("../controllers/patientController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");


// Patient accesses their own medical record
router.get(
  "/my-record",
  protect,
  authorizeRoles("patient"),
  getMyPatientRecord
);
// Search patients
router.get(
  "/search",
  protect,
  authorizeRoles("doctor", "staff", "admin"),
  searchPatients
);

// Add patient
router.post(
  "/",
  protect,
  authorizeRoles("doctor", "staff", "admin"),
  addPatient
);

// Get all patients
router.get(
  "/",
  protect,
  authorizeRoles("doctor", "staff", "admin"),
  getPatients
);

// Get patient by ID
router.get(
  "/:id",
  protect,
  authorizeRoles("doctor", "staff", "admin"),
  getPatientById
);

// Update patient
router.patch(
  "/:id",
  protect,
  authorizeRoles("doctor", "staff", "admin"),
  updatePatient
);

// Delete patient (admin only)
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deletePatient
);

module.exports = router;
