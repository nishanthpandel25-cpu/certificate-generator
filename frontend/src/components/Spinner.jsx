import { motion } from "framer-motion";

function Spinner({ size = "md" }) {
  const classes = {
    sm: "h-5 w-5 border-2",
    md: "h-8 w-8 border-4",
    lg: "h-12 w-12 border-4",
  };

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
      className={`${classes[size]} rounded-full border-slate-200 border-t-teal-600`}
      role="status"
      aria-label="Loading"
    />
  );
}

export default Spinner;
