import { motion } from "framer-motion";

function StatusBadge({ status }) {
  const isValid = status === "VALID";
  const classes = isValid
    ? "bg-emerald-600/90 text-white shadow-emerald-300"
    : "bg-rose-600/90 text-white shadow-rose-300";

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 280, damping: 14 }}
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold shadow-lg ${classes}`}
    >
      {status}
    </motion.span>
  );
}

export default StatusBadge;
