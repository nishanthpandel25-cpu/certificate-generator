import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import AnimatedCard from "../components/ui/AnimatedCard";
import AnimatedButton from "../components/ui/AnimatedButton";
import Spinner from "../components/Spinner";
import Notification from "../components/Notification";
import { resetPassword } from "../services/authService";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => (searchParams.get("token") || "").trim(), [searchParams]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState({ type: "success", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice({ type: "success", message: "" });

    if (!token) {
      setNotice({ type: "error", message: "Reset token is missing from URL" });
      return;
    }

    if (password !== confirmPassword) {
      setNotice({ type: "error", message: "Passwords do not match" });
      return;
    }

    if (password.length < 6) {
      setNotice({ type: "error", message: "Password must be at least 6 characters" });
      return;
    }

    setLoading(true);
    try {
      const data = await resetPassword({ token, password });
      setNotice({ type: "success", message: data.message || "Password reset successful" });
      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      setNotice({
        type: "error",
        message: err.response?.data?.message || "Failed to reset password",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <AnimatedCard className="w-full max-w-md rounded-2xl border border-white/80 bg-white/90 p-8 shadow-card backdrop-blur">
        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-2xl font-bold text-transparent"
        >
          Reset Password
        </motion.h1>
        <p className="mt-1 text-sm text-slate-500">Set a new password for your admin account.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">New Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-teal-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:border-teal-500"
            />
          </div>

          <Notification type={notice.type} message={notice.message} />

          <AnimatedButton
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700 disabled:opacity-70"
          >
            {loading ? <Spinner size="sm" /> : "Reset Password"}
          </AnimatedButton>
        </form>

        <Link to="/login" className="mt-4 inline-block text-sm font-medium text-teal-600 hover:text-teal-700">
          Back to Login
        </Link>
      </AnimatedCard>
    </div>
  );
}

export default ResetPasswordPage;
