import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { FiHome, FiSearch, FiUser } from "react-icons/fi";

function Navbar() {
  const location = useLocation();

  const links = [
    { to: "/", label: "Home", icon: FiHome },
    { to: "/verify", label: "Verify Certificate", icon: FiSearch },
    { to: "/login", label: "Admin Login", icon: FiUser },
  ];

  return (
    <motion.nav
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="sticky top-0 z-40 border-b border-white/60 bg-white/70 backdrop-blur-lg"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-lg font-bold text-transparent">
          CertifyPro
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.to || location.pathname.startsWith(`${link.to}/`);
            return (
              <motion.div key={link.to} whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to={link.to}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm transition ${
                    active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={14} />
                  <span className="hidden sm:inline">{link.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}

export default Navbar;
