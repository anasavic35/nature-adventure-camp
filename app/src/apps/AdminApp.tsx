import React from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Login from "../pages/admin/Login";
import Dashboard from "../pages/admin/Dashboard";
import Activities from "../pages/admin/Activities";
import FAQ from "../pages/admin/FAQ";
import Tags from "../pages/admin/Tags";
import Team from "../pages/admin/Team";
import Tours from "../pages/admin/Tours";
import Values from "../pages/admin/Values";

function AdminApp() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Manual navigation logic - must be called before any early returns
  React.useEffect(() => {
    if (!loading) {
      if (user && location.pathname === "/admin/login") {
        navigate("/admin/dashboard", { replace: true });
      } else if (!user && location.pathname === "/admin/dashboard") {
        navigate("/admin/login", { replace: true });
      } else if (!user && location.pathname === "/admin") {
        navigate("/admin/login", { replace: true });
      } else if (user && location.pathname === "/admin") {
        navigate("/admin/dashboard", { replace: true });
      }
    }
  }, [user, loading, location.pathname, navigate]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "18px",
        }}
      >
        Učitavanje...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="activities" element={<Activities />} />
      <Route path="faq" element={<FAQ />} />
      <Route path="tags" element={<Tags />} />
      <Route path="team" element={<Team />} />
      <Route path="tours" element={<Tours />} />
      <Route path="values" element={<Values />} />
      <Route path="" element={<div>Redirecting...</div>} />
    </Routes>
  );
}

export default AdminApp;
