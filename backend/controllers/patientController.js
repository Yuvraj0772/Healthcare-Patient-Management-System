
const Patient = require("../models/Patient");

// Shared filters and sorting
const buildPatientQuery = (req) => {
  const query = {};
  const { gender, minAge, maxAge } = req.query;

  if (gender && gender.toLowerCase() !== "all") {
    query.gender = { $regex: `^${gender}$`, $options: "i" };
  }

  if (minAge !== undefined || maxAge !== undefined) {
    query.age = {};

    if (minAge !== undefined && minAge !== "") {
      query.age.$gte = Number(minAge);
    }

    if (maxAge !== undefined && maxAge !== "") {
      query.age.$lte = Number(maxAge);
    }
  }

  return query;
};

const getSortOrder = (sortBy) => {
  return sortBy === "oldest" ? 1 : -1;
};

// Add new patient

const addPatient = async (req, res) => {
  try {
    const role = req.user.role;

    let patientData;

    if (role === "staff") {
      // Staff can add only basic patient information
      const {
        patientId,
        name,
        age,
        gender,
        contact,
      } = req.body;

      patientData = {
        patientId,
        name,
        age,
        gender,
        contact,
      };
    } else if (["doctor", "admin"].includes(role)) {
      // Doctor and Admin can add complete patient records
      patientData = req.body;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to add patients",
      });
    }

    const patient = await Patient.create(patientData);

    res.status(201).json({
      success: true,
      message: "Patient added successfully",
      data: patient,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// Get all patients
const getPatients = async (req, res) => {
  try {
    const pageNumber = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 5)
    );

    const skip = (pageNumber - 1) * pageSize;
    const query = buildPatientQuery(req);
    const sortOrder = getSortOrder(req.query.sortBy);

    const [patients, total] = await Promise.all([
      Patient.find(query)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(pageSize),

      Patient.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: patients.length,
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get patient by ID
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Search patients
const searchPatients = async (req, res) => {
  try {
    const {
      keyword,
      condition,
      conditions,
      visitDate,
      page = 1,
      limit = 5
    } = req.query;

    const query = buildPatientQuery(req);

    // Search by name, patient ID, condition or diagnosis
    if (keyword) {
      query.$or = [
        { patientId: { $regex: keyword, $options: "i" } },
        { name: { $regex: keyword, $options: "i" } },
        {
          "medicalHistory.condition": {
            $regex: keyword,
            $options: "i"
          }
        },
        {
          "visits.diagnosis": {
            $regex: keyword,
            $options: "i"
          }
        }
      ];
    }

    // Search by a single medical condition
    if (condition) {
      query["medicalHistory.condition"] = {
        $regex: condition,
        $options: "i"
      };
    }

    // Search by multiple medical conditions
    if (conditions) {
      const conditionList = conditions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (conditionList.length > 0) {
        query["medicalHistory.condition"] = {
          $in: conditionList
        };
      }
    }

    // Search by visit date
    if (visitDate) {
      const start = new Date(visitDate);

      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid visit date"
        });
      }

      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      query["visits.visitDate"] = {
        $gte: start,
        $lt: end
      };
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number(limit) || 5)
    );

    const skip = (pageNumber - 1) * pageSize;
    const sortOrder = getSortOrder(req.query.sortBy);

    const [patients, total] = await Promise.all([
      Patient.find(query)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(pageSize),

      Patient.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  try {
    const {
      set,
      addMedicalHistory,
      addPrescription,
      addVisit,
      addAllergy,
      addDoctorNote,
      removeAllergy
    } = req.body;

    const role = req.user.role;
    const isDoctorOrAdmin = ["doctor", "admin"].includes(role);

    // Staff cannot modify clinical data
    const clinicalUpdatesRequested =
      addMedicalHistory ||
      addPrescription ||
      addVisit ||
      addAllergy ||
      addDoctorNote ||
      removeAllergy ||
      (set &&
        ["allergies", "medicalHistory"].some((field =>
          Object.hasOwn(set, field)
        )));

    if (role === "staff" && clinicalUpdatesRequested) {
      return res.status(403).json({
        success: false,
        message: "Staff cannot modify clinical records"
      });
    }

    const update = {};

    // Update basic / permitted fields
    const allowedFields = isDoctorOrAdmin
      ? ["name", "age", "gender", "contact", "allergies", "medicalHistory"]
      : ["name", "age", "gender", "contact"];

    if (set) {
      const safeFields = {};

      for (const field of allowedFields) {
        if (Object.hasOwn(set, field)) {
          safeFields[field] = set[field];
        }
      }

      if (Object.keys(safeFields).length) {
        update.$set = safeFields;
      }
    }

    // Clinical updates: doctor/admin only
    if (isDoctorOrAdmin) {
      if (addMedicalHistory) {
        update.$push = {
          ...update.$push,
          medicalHistory: addMedicalHistory
        };
      }

      if (addPrescription) {
        update.$push = {
          ...update.$push,
          prescriptions: addPrescription
        };
      }

      if (addVisit) {
        update.$push = {
          ...update.$push,
          visits: addVisit
        };
      }

      if (addAllergy) {
        update.$addToSet = {
          allergies: addAllergy
        };
      }

      if (addDoctorNote) {
        update.$push = {
          ...update.$push,
          doctorNotes: addDoctorNote
        };
      }

      if (removeAllergy) {
        update.$pull = {
          allergies: removeAllergy
        };
      }
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided"
      });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      update,
      {
        new: true,
        runValidators: true
      }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      data: patient
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


// Delete patient
const deletePatient = async (req, res) => {
  try {
    const { confirm } = req.body;

    if (confirm !== true) {
      return res.status(400).json({
        success: false,
        message: "Please confirm patient deletion"
      });
    }

    const patient = await Patient.findByIdAndDelete(
      req.params.id
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get logged-in patient's own record
const getMyPatientRecord = async (req, res) => {
  try {
    const patientId = req.user.patientId;

    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: "Patient ID not found in token",
      });
    }

    const patient = await Patient.findById(patientId);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch patient record",
    });
  }
};

module.exports = {
  addPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  searchPatients,
  getMyPatientRecord,
};



