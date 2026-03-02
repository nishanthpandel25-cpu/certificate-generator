import { AnimatePresence, motion } from "framer-motion";

function Notification({ type = "success", message }) {
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    error: "border-rose-200 bg-rose-50 text-rose-700",
  };

  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className={`rounded-xl border px-4 py-3 text-sm ${styles[type]}`}
        >
          {message}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default Notification;
