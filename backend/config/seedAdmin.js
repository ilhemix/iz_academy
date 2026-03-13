const User = require("../models/User");

const seedSingleAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const existingAdmins = await User.find({ role: "admin" }).select("_id");
  if (existingAdmins.length > 0) {
    // Ensure there is never more than one admin account.
    const allowedAdmin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (!allowedAdmin) {
      // eslint-disable-next-line no-console
      console.warn("An admin already exists with a different email. Keeping existing single admin.");
    }
    return;
  }

  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL.toLowerCase(),
    password: ADMIN_PASSWORD,
    role: "admin"
  });
  // eslint-disable-next-line no-console
  console.log("Default admin account created from environment variables.");
};

module.exports = seedSingleAdmin;

