
const mongoose = require("mongoose");

const patientAccountSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    patient: {
       type: mongoose.Schema.Types.ObjectId,
       ref: "Patient",
       required: true,
       unique: true,
    },

    role: {
      type: String,
      enum: ["patient"],
      default: "patient",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "PatientAccount",
  patientAccountSchema
);
