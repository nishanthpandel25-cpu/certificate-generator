import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { login } from "../services/authService";
import Spinner from "../components/Spinner";
import Notification from "../components/Notification";
import AnimatedCard from "../components/ui/AnimatedCard";
import AnimatedButton from "../components/ui/AnimatedButton";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginType, setLoginType] = useState("admin");
  const [form, setForm] = useState({ email: "", userId: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const from = location.state?.from?.pathname || "/admin";

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");

    if (adminToken && adminToken.split(".").length === 3) {
      navigate("/admin", { replace: true });
      return;
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("userToken");
      localStorage.removeItem("token");
      const payload =
        loginType === "admin"
          ? { loginType: "admin", email: form.email, password: form.password }
          : { loginType: "user", userId: form.userId, password: form.password };
      const response = await login(payload);
      localStorage.setItem("adminToken", response.token);
      localStorage.setItem("token", response.token);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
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
          {loginType === "admin" ? "Admin Login" : "User Access"}
        </motion.h1>
        <p className="mt-1 text-sm text-slate-500">
          {loginType === "admin"
            ? "Sign in to generate and manage certificates."
            : "Sign in with user ID and password."}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setLoginType("admin");
              setError("");
            }}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              loginType === "admin" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginType("user");
              setError("");
            }}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              loginType === "user" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            User
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {loginType === "admin" ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
              <label className="mb-1 block text-sm font-medium text-slate-600">Email</label>
              <input
                type="email"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:scale-[1.01] focus:border-teal-500"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
              <label className="mb-1 block text-sm font-medium text-slate-600">User ID</label>
              <input
                type="text"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:scale-[1.01] focus:border-teal-500"
                value={form.userId}
                onChange={(e) => setForm((prev) => ({ ...prev, userId: e.target.value }))}
              />
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <label className="mb-1 block text-sm font-medium text-slate-600">Password</label>
            <input
              type="password"
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:scale-[1.01] focus:border-teal-500"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            />
            {loginType === "admin" && (
              <div className="mt-2 text-right">
                <Link to="/forgot-password" className="text-sm font-medium text-teal-600 hover:text-teal-700">
                  Forgot password?
                </Link>
              </div>
            )}
          </motion.div>

          <Notification type="error" message={error} />

          <AnimatedButton
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-teal-600 py-2 font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? <Spinner size="sm" /> : loginType === "admin" ? "Login as Admin" : "Login as User"}
          </AnimatedButton>
        </form>
      </AnimatedCard>
    </div>
  );
}

export default LoginPage;
