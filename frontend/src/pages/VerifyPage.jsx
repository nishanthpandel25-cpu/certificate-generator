import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Spinner from "../components/Spinner";
import Notification from "../components/Notification";
import { verifyCertificate } from "../services/certificateService";
import StatusBadge from "../components/ui/StatusBadge";
import AnimatedButton from "../components/ui/AnimatedButton";
import AnimatedCard from "../components/ui/AnimatedCard";

function VerifyPage() {
  const { certificateId: routeCertificateId } = useParams();
  const navigate = useNavigate();

  const [certificateId, setCertificateId] = useState(routeCertificateId || "");
  const [certificate, setCertificate] = useState(null);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runVerification = async (id) => {
    if (!id) return;

    setLoading(true);
    setError("");
    setCertificate(null);

    try {
      const data = await verifyCertificate(id);
      setCertificate(data.certificate);
      setStatus(data.status);
    } catch (err) {
      setStatus("INVALID");
      setError(err.response?.data?.message || "Certificate not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (routeCertificateId) {
      setCertificateId(routeCertificateId);
      runVerification(routeCertificateId);
    }
  }, [routeCertificateId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (certificateId !== routeCertificateId) {
      navigate(`/verify/${certificateId}`);
      return;
    }
    runVerification(certificateId);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <AnimatedCard className="w-full max-w-2xl rounded-2xl border border-white/60 bg-white/65 p-8 shadow-card backdrop-blur-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Certificate Verification</h1>
            <p className="text-sm text-slate-500">Enter certificate ID or use QR from certificate PDF.</p>
          </div>
          <Link className="text-sm font-medium text-teal-600 hover:text-teal-700" to="/login">
            Admin Login
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Enter certificate ID"
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none transition focus:scale-[1.01] focus:border-teal-500"
            required
          />
          <AnimatedButton className="rounded-lg bg-teal-600 px-5 py-2 font-medium text-white transition hover:bg-teal-700">
            Verify
          </AnimatedButton>
        </form>

        {loading && (
          <div className="mt-6 flex justify-center">
            <Spinner />
          </div>
        )}

        {!loading && status === "VALID" && certificate && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5"
          >
            <div className="mb-3"><StatusBadge status="VALID" /></div>
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Name:</span> {certificate.name}
            </p>
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Event:</span> {certificate.event}
            </p>
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Date:</span>{" "}
              {new Date(certificate.issueDate).toLocaleDateString()}
            </p>
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Certificate ID:</span> {certificate.certificateId}
            </p>
            <Link to="/login" className="mt-4 inline-block text-sm font-medium text-teal-700 hover:text-teal-800">
              Back to Login
            </Link>
          </motion.div>
        )}

        {!loading && status === "INVALID" && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <Notification type="error" message={error || "Certificate is invalid"} />
            <div className="mt-3"><StatusBadge status="INVALID" /></div>
            <Link to="/login" className="mt-4 inline-block text-sm font-medium text-teal-700 hover:text-teal-800">
              Back to Login
            </Link>
          </motion.div>
        )}
      </AnimatedCard>
    </div>
  );
}

export default VerifyPage;
