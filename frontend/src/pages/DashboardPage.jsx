import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiCheckCircle,
  FiEye,
  FiGrid,
  FiHome,
  FiLogOut,
  FiMail,
  FiSearch,
  FiSettings,
  FiShield,
} from "react-icons/fi";

import Spinner from "../components/Spinner";
import Notification from "../components/Notification";
import AnimatedCard from "../components/ui/AnimatedCard";
import AnimatedButton from "../components/ui/AnimatedButton";
import EmailModal from "../components/modals/EmailModal";
import CertificatePreviewModal from "../components/modals/CertificatePreviewModal";
import {
  fetchCertificates,
  generateCertificates,
  sendCertificateEmail,
  verifyCertificate,
} from "../services/certificateService";

const sections = [
  { id: "home", label: "Home", icon: FiHome, subtitle: "Overview and quick actions" },
  { id: "certificates", label: "Certificates", icon: FiGrid, subtitle: "Generate, search and share PDFs" },
  { id: "verify", label: "Verify", icon: FiSearch, subtitle: "Validate certificate IDs" },
  { id: "total-certificates", label: "Total Certificates", icon: FiShield, subtitle: "Issued certificate count" },
  { id: "total-verified", label: "Total Verified", icon: FiCheckCircle, subtitle: "Verification activity" },
  { id: "settings", label: "Settings", icon: FiSettings, subtitle: "Admin and environment details" },
];

const settingsStorageKey = "certifypro.settings";

const defaultSettings = {
  organizationName: "",
  supportEmail: "",
  theme: "light",
  language: "en",
  timeZone: "Asia/Kolkata",
  dateFormat: "DD/MM/YYYY",
  sessionTimeout: "30",
  emailAlerts: true,
  loginNotifications: true,
};

const templateStorageKey = "certifypro.selectedTemplate";
const templateOptions = [
  {
    id: "classic",
    name: "Classic",
    description: "Formal border with traditional typography.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Clean layout with contemporary styling.",
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple and elegant design for all events.",
    gradient: "from-slate-500 to-slate-700",
  },
  {
    id: "premium",
    name: "Premium",
    description: "Rich accent style for special recognition.",
    gradient: "from-emerald-500 to-teal-600",
  },
];

const sectionMotion = {
  initial: { opacity: 0, y: 14, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.995 },
  transition: { duration: 0.25, ease: "easeOut" },
};

const getEmailFromToken = () => {
  try {
    const token = localStorage.getItem("adminToken");
    if (!token) return "admin";
    const payload = token.split(".")[1];
    if (!payload) return "admin";
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(window.atob(normalized));
    return parsed?.email || parsed?.userId || "admin";
  } catch (_error) {
    return "admin";
  }
};

const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("theme-dark");
    root.setAttribute("data-theme", "dark");
  } else {
    root.classList.remove("theme-dark");
    root.setAttribute("data-theme", "light");
  }
};

function DashboardPage() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("home");
  const [file, setFile] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [recentlyGenerated, setRecentlyGenerated] = useState([]);
  const [search, setSearch] = useState("");
  const [eventSearch, setEventSearch] = useState("");
  const [eventCertificates, setEventCertificates] = useState([]);
  const [eventLoading, setEventLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [emailSending, setEmailSending] = useState(false);
  const [notice, setNotice] = useState({ type: "success", message: "" });
  const [verifyInput, setVerifyInput] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(() => {
    const savedTemplate = localStorage.getItem(templateStorageKey);
    return templateOptions.some((template) => template.id === savedTemplate) ? savedTemplate : "classic";
  });
  const [adminEmail] = useState(getEmailFromToken());
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsForm, setSettingsForm] = useState(() => {
    try {
      const saved = localStorage.getItem(settingsStorageKey);
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch (_error) {
      return defaultSettings;
    }
  });

  const certificateCount = useMemo(() => certificates.length, [certificates]);
  const activeSectionData = useMemo(
    () => sections.find((section) => section.id === activeSection) || sections[0],
    [activeSection]
  );

  const loadCertificates = async (searchText = "") => {
    setLoading(true);
    try {
      const data = await fetchCertificates(searchText);
      setCertificates(data.certificates || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        navigate("/login");
      } else {
        setNotice({ type: "error", message: "Failed to fetch certificates" });
      }
    } finally {
      setLoading(false);
    }
  };

  const loadEventCertificates = async (eventText = "") => {
    const eventName = eventText.trim();
    if (!eventName) {
      setEventCertificates([]);
      return;
    }

    setEventLoading(true);
    try {
      const data = await fetchCertificates({ event: eventName });
      setEventCertificates(data.certificates || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        navigate("/login");
      } else {
        setNotice({ type: "error", message: "Failed to search certificates by event" });
      }
    } finally {
      setEventLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  useEffect(() => {
    setSettingsForm((prev) => ({
      ...prev,
      supportEmail: prev.supportEmail || adminEmail,
    }));
  }, [adminEmail]);

  useEffect(() => {
    applyTheme(settingsForm.theme);
  }, [settingsForm.theme]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("userToken");
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
    window.location.reload();
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setNotice({ type: "error", message: "Please choose a CSV file" });
      return;
    }

    setUploading(true);
    setNotice({ type: "success", message: "" });

    try {
      const data = await generateCertificates(file, selectedTemplate);
      setNotice({ type: "success", message: data.message || "Certificates generated" });
      setRecentlyGenerated(data.certificates || []);
      setFile(null);
      e.target.reset();
      await loadCertificates(search);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Generation failed" });
    } finally {
      setUploading(false);
    }
  };

  const handleSendEmail = async ({ certificateId, recipientEmail }) => {
    try {
      setEmailSending(true);
      const data = await sendCertificateEmail({ certificateId, recipientEmail });
      setNotice({ type: "success", message: data.message || "Email sent successfully" });
      setEmailModalOpen(false);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Email sending failed" });
    } finally {
      setEmailSending(false);
    }
  };

  const runVerification = async (e) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;

    setVerifyLoading(true);
    setVerifyResult(null);
    try {
      const data = await verifyCertificate(verifyInput.trim());
      setVerifyResult({
        ok: true,
        status: data.status,
        certificate: data.certificate,
      });
      setVerifiedCount((prev) => prev + 1);
    } catch (err) {
      setVerifyResult({
        ok: false,
        message: err.response?.data?.message || "Certificate not found",
      });
    } finally {
      setVerifyLoading(false);
    }
  };

  const updateSettingValue = (key, value) => {
    setSettingsForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      localStorage.setItem(settingsStorageKey, JSON.stringify(settingsForm));
      setNotice({ type: "success", message: "Settings saved successfully" });
    } catch (_error) {
      setNotice({ type: "error", message: "Unable to save settings in this browser" });
    } finally {
      setSettingsSaving(false);
    }
  };

  const selectTemplate = (templateId) => {
    setSelectedTemplate(templateId);
    localStorage.setItem(templateStorageKey, templateId);
    setNotice({ type: "success", message: "Template updated successfully" });
  };

  const renderHomeSection = () => (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
      >
        <p className="text-xs uppercase tracking-[0.2em] text-teal-600">Certificate Suite</p>
        <h3
          className="mt-2 text-4xl font-semibold text-slate-900 md:text-5xl"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          Welcome to Your Certificate Command Center
        </h3>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          {
            title: "Total Certificates",
            value: certificateCount,
            colors: "from-sky-500 to-cyan-500",
          },
          {
            title: "Total Verified",
            value: verifiedCount,
            colors: "from-emerald-500 to-teal-500",
          },
        ].map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className={`rounded-2xl bg-gradient-to-br ${item.colors} p-[1px] shadow-card`}
          >
            <div className="h-full rounded-2xl bg-white/95 p-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">{item.title}</p>
              <p className="mt-2 break-all text-3xl font-bold text-slate-900">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatedCard className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <p className="text-base text-slate-700">
          Use the left menu to generate certificates, send PDF emails, verify certificate IDs, and manage settings.
        </p>
      </AnimatedCard>

      <AnimatedCard className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-col gap-4">
          <div>
            <h4 className="text-lg font-semibold text-slate-900">Certificate Template</h4>
            <p className="mt-1 text-sm text-slate-500">Choose the design style you want to use.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {templateOptions.map((template) => {
              const active = selectedTemplate === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => selectTemplate(template.id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    active
                      ? "border-teal-500 bg-teal-50 ring-1 ring-teal-400"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className={`h-2 w-full rounded-full bg-gradient-to-r ${template.gradient}`} />
                  <p className="mt-3 font-semibold text-slate-900">{template.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{template.description}</p>
                  {active && <p className="mt-2 text-xs font-medium text-teal-700">Selected</p>}
                </button>
              );
            })}
          </div>
        </div>
      </AnimatedCard>
    </div>
  );

  const renderCertificatesTable = (items, emptyMessage = "No certificates found.") => (
    <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-5 py-3 text-left font-semibold text-slate-700">Name</th>
            <th className="px-5 py-3 text-left font-semibold text-slate-700">Event</th>
            <th className="px-5 py-3 text-left font-semibold text-slate-700">Issue Date</th>
            <th className="px-5 py-3 text-left font-semibold text-slate-700">Certificate ID</th>
            <th className="px-5 py-3 text-left font-semibold text-slate-700">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((certificate, idx) => (
            <motion.tr
              key={certificate._id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.02 }}
              className="transition hover:bg-slate-50"
            >
              <td className="px-5 py-3 text-slate-800">{certificate.name}</td>
              <td className="px-5 py-3 text-slate-600">{certificate.event}</td>
              <td className="px-5 py-3 text-slate-600">{new Date(certificate.issueDate).toLocaleDateString()}</td>
              <td className="px-5 py-3 text-xs text-slate-500">{certificate.certificateId}</td>
              <td className="px-5 py-3">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={certificate.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white"
                  >
                    Download
                  </a>
                  <AnimatedButton
                    onClick={() => {
                      setSelectedCertificate(certificate);
                      setPreviewModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-700"
                  >
                    <FiEye size={13} />
                    Preview
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => {
                      setSelectedCertificate(certificate);
                      setEmailModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-xs text-teal-700"
                  >
                    <FiMail size={13} />
                    Send via Email
                  </AnimatedButton>
                </div>
              </td>
            </motion.tr>
          ))}
          {!items.length && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderCertificatesSection = () => (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-600 p-7 text-white shadow-card"
      >
        <h3 className="text-xl font-semibold">Generate Certificates from CSV</h3>
        <p className="mt-1 text-sm text-white/90">CSV columns: name, event, date, email (optional)</p>

        <form className="mt-5 flex flex-col gap-3 xl:flex-row" onSubmit={handleUpload}>
          <input
            type="file"
            accept=".csv"
            className="block w-full rounded-xl border border-white/30 bg-white/95 px-3 py-2.5 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <AnimatedButton
            type="submit"
            disabled={uploading}
            className="flex min-w-44 items-center justify-center rounded-xl bg-slate-900 px-6 py-2.5 font-medium text-white transition hover:bg-slate-800 disabled:opacity-70"
          >
            {uploading ? <Spinner size="sm" /> : "Upload & Generate"}
          </AnimatedButton>
        </form>
      </motion.div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h4 className="text-base font-semibold text-slate-900">Recently Generated Certificates</h4>
        <p className="mt-1 text-xs text-slate-500">Latest batch generated from the most recent CSV upload.</p>
        {renderCertificatesTable(recentlyGenerated, "No newly generated certificates yet.")}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h4 className="text-base font-semibold text-slate-900">Search Certificates by Event Name</h4>
        <div className="mt-3 flex flex-col gap-3 xl:flex-row xl:items-center">
          <input
            type="text"
            placeholder="Enter event name"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
            value={eventSearch}
            onChange={(e) => setEventSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") loadEventCertificates(e.currentTarget.value);
            }}
          />
          <AnimatedButton
            onClick={() => loadEventCertificates(eventSearch)}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            Search Event
          </AnimatedButton>
        </div>

        {eventLoading ? (
          <div className="mt-8 flex justify-center">
            <Spinner />
          </div>
        ) : (
          renderCertificatesTable(eventCertificates, "No certificates found for this event.")
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h4 className="text-base font-semibold text-slate-900">All Certificates</h4>
        <div className="mt-3 flex flex-col gap-3 xl:flex-row xl:items-center">
          <input
            type="text"
            placeholder="Search by name or certificate ID"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") loadCertificates(e.currentTarget.value);
            }}
          />
          <AnimatedButton
            onClick={() => loadCertificates(search)}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            Search
          </AnimatedButton>
        </div>

        {loading ? (
          <div className="mt-8 flex justify-center">
            <Spinner />
          </div>
        ) : (
          renderCertificatesTable(certificates)
        )}
      </div>
    </div>
  );

  const renderVerifySection = () => (
    <div className="space-y-5">
      <AnimatedCard className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <form className="flex flex-col gap-3 xl:flex-row" onSubmit={runVerification}>
          <input
            type="text"
            placeholder="Enter certificate ID"
            value={verifyInput}
            onChange={(e) => setVerifyInput(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none focus:border-teal-500"
            required
          />
          <AnimatedButton className="rounded-xl bg-teal-600 px-6 py-2.5 text-white hover:bg-teal-700">
            {verifyLoading ? "Verifying..." : "Verify"}
          </AnimatedButton>
        </form>

        {verifyResult?.ok && verifyResult.certificate && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-slate-700"
          >
            <p className="font-semibold text-emerald-700">VALID</p>
            <p className="mt-1">Name: {verifyResult.certificate.name}</p>
            <p>Event: {verifyResult.certificate.event}</p>
            <p>Certificate ID: {verifyResult.certificate.certificateId}</p>
          </motion.div>
        )}

        {verifyResult && !verifyResult.ok && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700"
          >
            INVALID: {verifyResult.message}
          </motion.div>
        )}
      </AnimatedCard>
    </div>
  );

  const renderTotalCertificatesSection = () => (
    <div className="space-y-4">
      <AnimatedCard className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <p className="text-sm uppercase tracking-wider text-slate-500">Current Total</p>
        <p className="mt-3 text-6xl font-bold text-slate-900">{certificateCount}</p>
      </AnimatedCard>
    </div>
  );

  const renderTotalVerifiedSection = () => (
    <div className="space-y-4">
      <AnimatedCard className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <p className="text-sm uppercase tracking-wider text-slate-500">Verified in Current Session</p>
        <p className="mt-3 text-6xl font-bold text-emerald-700">{verifiedCount}</p>
      </AnimatedCard>
    </div>
  );

  const renderSettingsSection = () => (
    <div className="space-y-4">
      <AnimatedCard className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <form className="space-y-5 text-sm text-slate-700" onSubmit={saveSettings}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="block font-semibold">Organization Name *</span>
              <input
                type="text"
                required
                placeholder="Your organization"
                value={settingsForm.organizationName}
                onChange={(e) => updateSettingValue("organizationName", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-teal-500"
              />
            </label>

            <label className="space-y-1">
              <span className="block font-semibold">Support Email *</span>
              <input
                type="email"
                required
                value={settingsForm.supportEmail}
                onChange={(e) => updateSettingValue("supportEmail", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-teal-500"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="space-y-1">
              <span className="block font-semibold">Theme *</span>
              <select
                required
                value={settingsForm.theme}
                onChange={(e) => updateSettingValue("theme", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="block font-semibold">Language *</span>
              <select
                required
                value={settingsForm.language}
                onChange={(e) => updateSettingValue("language", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="block font-semibold">Time Zone *</span>
              <select
                required
                value={settingsForm.timeZone}
                onChange={(e) => updateSettingValue("timeZone", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
              >
                <option value="Asia/Kolkata">Asia/Kolkata</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="block font-semibold">Date Format *</span>
              <select
                required
                value={settingsForm.dateFormat}
                onChange={(e) => updateSettingValue("dateFormat", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="block font-semibold">Session Timeout (minutes) *</span>
              <select
                required
                value={settingsForm.sessionTimeout}
                onChange={(e) => updateSettingValue("sessionTimeout", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
              >
                <option value="15">15</option>
                <option value="30">30</option>
                <option value="60">60</option>
              </select>
            </label>

            <div className="space-y-3 rounded-lg border border-slate-200 p-3">
              <p className="font-semibold">Notifications</p>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settingsForm.emailAlerts}
                  onChange={(e) => updateSettingValue("emailAlerts", e.target.checked)}
                />
                <span>Email alerts</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settingsForm.loginNotifications}
                  onChange={(e) => updateSettingValue("loginNotifications", e.target.checked)}
                />
                <span>Login notifications</span>
              </label>
            </div>
          </div>

          <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <p>
              <span className="font-semibold">Logged in as:</span> {adminEmail}
            </p>
            <p>
              <span className="font-semibold">API:</span> {import.meta.env.VITE_API_BASE_URL || "Not configured"}
            </p>
          </div>

          <AnimatedButton
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 font-medium text-white hover:bg-slate-800"
            disabled={settingsSaving}
          >
            {settingsSaving ? "Saving..." : "Save Settings"}
          </AnimatedButton>
        </form>
      </AnimatedCard>
    </div>
  );

  const renderSection = () => {
    if (activeSection === "home") return renderHomeSection();
    if (activeSection === "certificates") return renderCertificatesSection();
    if (activeSection === "verify") return renderVerifySection();
    if (activeSection === "total-certificates") return renderTotalCertificatesSection();
    if (activeSection === "total-verified") return renderTotalVerifiedSection();
    return renderSettingsSection();
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-4 md:p-6 xl:p-8">
      <motion.div
        className="pointer-events-none absolute -left-20 top-16 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -25, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-teal-300/20 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 22, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto grid max-w-[1600px] gap-6 xl:grid-cols-[300px_1fr]">
        <aside className="rounded-3xl border border-white/50 bg-white/85 p-5 shadow-card backdrop-blur xl:sticky xl:top-6 xl:h-[calc(100vh-48px)]">
          <div className="mb-5 border-b border-slate-200 pb-4">
            <h1 className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-2xl font-bold text-transparent">
              CertifyPro
            </h1>
            <p className="text-sm text-slate-500">Admin Dashboard</p>
          </div>

          <nav className="space-y-2">
            {sections.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    active ? "text-white" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="active-nav-pill"
                      className="absolute inset-0 rounded-xl bg-slate-900"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <Icon size={15} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2.5 text-sm text-rose-700 transition hover:bg-rose-50"
          >
            <FiLogOut size={15} />
            Logout
          </button>
        </aside>

        <main className="rounded-3xl border border-white/50 bg-white/85 p-6 shadow-card backdrop-blur md:p-8">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">{activeSectionData.label}</h2>
              <p className="text-sm text-slate-500">{activeSectionData.subtitle}</p>
            </div>
          </div>

          <Notification type={notice.type} message={notice.message} />

          <div className="mt-4">
            <AnimatePresence mode="wait">
              <motion.div key={activeSection} {...sectionMotion}>
                {renderSection()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <EmailModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        onSend={handleSendEmail}
        certificate={selectedCertificate}
        loading={emailSending}
      />
      <CertificatePreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        certificate={selectedCertificate}
      />
    </div>
  );
}

export default DashboardPage;
