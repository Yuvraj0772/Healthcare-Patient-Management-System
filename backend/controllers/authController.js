
const Staff = require("../models/Staff");
const Patient = require("../models/Patient");
const PatientAccount = require("../models/PatientAccount");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Public Patient Registration
const registerPatient = async (req, res) => {
  try {
    const { name, email, password, patientId } = req.body;

    if (!name || !email || !password || !patientId) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and patient ID are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAccount = await PatientAccount.findOne({
      email: normalizedEmail,
    });

    if (existingAccount) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const patient = await Patient.findOne({
      patientId: patientId.trim(),
      "contact.email": normalizedEmail,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient ID and email do not match an existing patient record",
      });
    }

    const existingLinkedAccount = await PatientAccount.findOne({
      patient: patient._id,
    });

    if (existingLinkedAccount) {
      return res.status(409).json({
        success: false,
        message: "This patient record already has an account",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const account = await PatientAccount.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      patient: patient._id,
      role: "patient",
    });

    res.status(201).json({
      success: true,
      message: "Patient account registered successfully",
      account: {
        id: account._id,
        name: account.name,
        email: account.email,
        role: account.role,
        patientId: patient.patientId,
      },
    });
  } catch (error) {
    console.error("Patient Registration Error:", error);

    res.status(500).json({
      success: false,
      message: "Patient registration failed",
    });
  }
};

// Staff / Doctor / Admin Login
const loginStaff = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const staff = await Staff.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!staff || !(await bcrypt.compare(password, staff.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: staff._id,
        role: staff.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
      },
    });
  } catch (error) {
    console.error("Staff Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// Patient Login
const loginPatient = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const account = await PatientAccount.findOne({
      email: email.trim().toLowerCase(),
    }).populate("patient");

    if (!account || !(await bcrypt.compare(password, account.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!account.patient) {
      return res.status(403).json({
        success: false,
        message: "Patient record is not linked to this account",
      });
    }

    const token = jwt.sign(
      {
        id: account._id,
        patientId: account.patient._id,
        role: "patient",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: account._id,
        name: account.name,
        email: account.email,
        role: "patient",
        patientId: account.patient.patientId,
      },
    });
  } catch (error) {
    console.error("Patient Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Patient login failed",
    });
  }
};


// Create Staff / Doctor Account (Protected)
const createStaffAccount = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const requestedRole = role || "staff";

    if (!["staff", "doctor"].includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account role",
      });
    }

    // Doctors can create staff accounts only
    if (req.user.role === "doctor" && requestedRole !== "staff") {
      return res.status(403).json({
        success: false,
        message: "Doctors can only create staff accounts",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingStaff = await Staff.findOne({
      email: normalizedEmail,
    });

    if (existingStaff) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const existingPatient = await PatientAccount.findOne({
      email: normalizedEmail,
    });

    if (existingPatient) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered as a patient",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStaff = await Staff.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: requestedRole,
    });

    res.status(201).json({
      success: true,
      message: `${requestedRole} account created successfully`,
      user: {
        id: newStaff._id,
        name: newStaff.name,
        email: newStaff.email,
        role: newStaff.role,
      },
    });
  } catch (error) {
    console.error("Account Creation Error:", error);

    res.status(500).json({
      success: false,
      message: "Account creation failed",
    });
  }
};


module.exports = {
  registerPatient,
  loginStaff,
  loginPatient,
  createStaffAccount,
};
