import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

export const ensureAdminFromEnv = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn("ADMIN_EMAIL or ADMIN_PASSWORD missing in .env; admin auto-sync skipped.");
    return;
  }

  const normalizedEmail = email.toLowerCase();
  const hashedPassword = await bcrypt.hash(password, 10);

  await Admin.findOneAndUpdate(
    { email: normalizedEmail },
    { email: normalizedEmail, password: hashedPassword },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Admin ensured for ${normalizedEmail}`);
};
