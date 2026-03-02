import { AnimatePresence, motion } from "framer-motion";
import { FiExternalLink, FiX } from "react-icons/fi";

function CertificatePreviewModal({ isOpen, onClose, certificate }) {
  return (
    <AnimatePresence>
      {isOpen && certificate && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            className="w-full max-w-4xl rounded-2xl bg-white p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Certificate Preview</h3>
              <button onClick={onClose} className="rounded-md p-2 text-slate-500 hover:bg-slate-100">
                <FiX />
              </button>
            </div>

            <iframe
              title="Certificate Preview"
              src={certificate.pdfUrl}
              className="h-[70vh] w-full rounded-lg border border-slate-200"
            />

            <a
              href={certificate.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white"
            >
              Open PDF
              <FiExternalLink size={14} />
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CertificatePreviewModal;
