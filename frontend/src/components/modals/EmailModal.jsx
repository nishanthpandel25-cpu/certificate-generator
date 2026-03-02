import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiMail, FiX } from "react-icons/fi";

import AnimatedButton from "../ui/AnimatedButton";

function EmailModal({ isOpen, onClose, onSend, certificate, loading }) {
  const [recipientEmail, setRecipientEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSend({
      certificateId: certificate?.certificateId,
      recipientEmail,
    });
    setRecipientEmail("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Send Certificate via Email</h3>
              <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <FiX />
              </button>
            </div>

            <p className="mb-2 text-sm text-slate-600">
              Certificate: <span className="font-medium">{certificate?.certificateId}</span>
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Recipient Email</label>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-teal-500"
                  placeholder="recipient@gmail.com"
                />
              </div>

              <div className="flex justify-end gap-2">
                <AnimatedButton
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </AnimatedButton>
                <AnimatedButton
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
                >
                  <FiMail />
                  {loading ? "Sending..." : "Send"}
                </AnimatedButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default EmailModal;
