
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Staff = require("./models/Staff");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const existingAdmin = await Staff.findOne({ role: "admin" });

    if (existingAdmin) {
      console.log("An Admin account already exists.");
      return;
    }

    const name = "System Admin";
    const email = "admin@healthcare.com";
    const password = "Admin@12345";

    const hashedPassword = await bcrypt.hash(password, 10);

    await Staff.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
