import { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import FloatingBackground from "./components/layout/FloatingBackground";
import PageTransition from "./components/animations/PageTransition";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import DashboardPage from "./pages/DashboardPage";
import VerifyPage from "./pages/VerifyPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const location = useLocation();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("certifypro.settings");
      const parsed = raw ? JSON.parse(raw) : {};
      const theme = parsed?.theme === "dark" ? "dark" : "light";
      const root = document.documentElement;
      if (theme === "dark") {
        root.classList.add("theme-dark");
        root.setAttribute("data-theme", "dark");
      } else {
        root.classList.remove("theme-dark");
        root.setAttribute("data-theme", "light");
      }
    } catch (_error) {
      document.documentElement.classList.remove("theme-dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  return (
    <>
      <FloatingBackground />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
          <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
          <Route path="/reset-password" element={<PageTransition><ResetPasswordPage /></PageTransition>} />
          <Route
            path="/admin"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route path="/verify" element={<PageTransition><VerifyPage /></PageTransition>} />
          <Route path="/verify/:certificateId" element={<PageTransition><VerifyPage /></PageTransition>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default App;
