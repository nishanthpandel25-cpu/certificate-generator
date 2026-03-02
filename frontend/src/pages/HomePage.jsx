import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowRight, FiShield } from "react-icons/fi";

import AnimatedCard from "../components/ui/AnimatedCard";
import AnimatedButton from "../components/ui/AnimatedButton";

function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl bg-gradient-to-r from-sky-600 to-teal-600 p-10 text-white shadow-xl"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-sm uppercase tracking-[0.2em] text-white/80"
        >
          Certificate Platform
        </motion.p>
        <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Generate, Verify, and Share Certificates Instantly</h1>
        <p className="mt-4 max-w-2xl text-sm text-white/90 sm:text-base">
          Professional certificate workflow with admin controls, PDF generation, QR verification, and email delivery.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/verify">
            <AnimatedButton className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900">
              Verify Certificate
              <FiArrowRight />
            </AnimatedButton>
          </Link>
          <Link to="/login">
            <AnimatedButton className="rounded-xl border border-white/70 px-5 py-3 text-sm font-semibold text-white">
              Admin Login
            </AnimatedButton>
          </Link>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className="mt-8 grid gap-4 md:grid-cols-3"
      >
        <AnimatedCard className="rounded-2xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur">
          <FiShield className="text-teal-600" size={18} />
          <h3 className="mt-2 text-base font-semibold">Secure Admin Access</h3>
          <p className="mt-1 text-sm text-slate-600">JWT-protected dashboard and certificate operations.</p>
        </AnimatedCard>
        <AnimatedCard className="rounded-2xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur" delay={0.05}>
          <h3 className="text-base font-semibold">Instant PDF Generation</h3>
          <p className="mt-1 text-sm text-slate-600">Bulk upload participants and generate unique certificate PDFs.</p>
        </AnimatedCard>
        <AnimatedCard className="rounded-2xl border border-white/70 bg-white/80 p-5 shadow-card backdrop-blur" delay={0.1}>
          <h3 className="text-base font-semibold">Public Verification</h3>
          <p className="mt-1 text-sm text-slate-600">Verify by certificate ID or QR link with real-time status.</p>
        </AnimatedCard>
      </motion.section>
    </div>
  );
}

export default HomePage;
