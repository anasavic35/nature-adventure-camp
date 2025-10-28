import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import BottomNavigation from "../components/molecules/BottomNavigation/BottomNavigation";
import TopNavigation from "../components/molecules/TopNavigation/TopNavigation";
import LanguageToggle from "../components/atoms/LanguageToggle/LanguageToggle";
import Footer from "../components/organisms/Footer/Footer";
import PublicHome from "../pages/public/PublicHome";
import PublicAdventures from "../pages/public/PublicAdventures";
import PublicAbout from "../pages/public/PublicAbout";
import TourDetail from "../pages/public/TourDetail";
import { useLanguage } from "../contexts/LanguageContext";
import "../styles/skip-link.css";
import "./PublicApp.css";

// ScrollToTop component to reset scroll position on route changes
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Force scroll to top immediately
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Also try after a small delay to ensure it sticks
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 10);
  }, [pathname]);

  return null;
}

function PublicApp() {
  const [activeTab, setActiveTab] = useState<"home" | "adventures" | "about">(
    "home"
  );
  const location = useLocation();
  const { t } = useLanguage();

  // Update active tab based on current location
  React.useEffect(() => {
    switch (location.pathname) {
      case "/":
        setActiveTab("home");
        break;
      case "/adventures":
        setActiveTab("adventures");
        break;
      case "/about":
        setActiveTab("about");
        break;
      default:
        setActiveTab("home");
    }
  }, [location.pathname]);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        transition: "all var(--transition-normal)",
      }}
    >
      {/* ScrollToTop component */}
      <ScrollToTop />

      {/* Skip link for screen readers - AAA requirement */}
      <a href="#main-content" className="skip-link">
        {t("skipToMainContent")}
      </a>

      {/* Language Toggle - only show on non-home pages (except adventures, about and tour/activity detail pages which have their own) */}
      {/* Top Navigation - Tablet & Desktop */}
      <TopNavigation activeTab={activeTab} />

      {/* Language Toggle - only show on mobile and non-main pages */}
      {location.pathname !== "/" &&
        location.pathname !== "/adventures" &&
        location.pathname !== "/about" &&
        !location.pathname.startsWith("/tour/") &&
        !location.pathname.startsWith("/activity/") && (
          <div
            className="mobile-language-toggle"
            style={{
              position: "fixed",
              top: "16px",
              right: "16px",
              zIndex: 9999,
              pointerEvents: "auto",
            }}
          >
            <LanguageToggle />
          </div>
        )}

      {/* Main content area */}
      <main id="main-content" role="main">
        <Routes>
          <Route path="/" element={<PublicHome />} />
          <Route path="adventures" element={<PublicAdventures />} />
          <Route path="about" element={<PublicAbout />} />
          <Route path="tour/:tourId" element={<TourDetail type="tour" />} />
          <Route
            path="activity/:activityId"
            element={<TourDetail type="activity" />}
          />
        </Routes>
      </main>

      {/* Footer - hide on tour/activity detail pages */}
      {!location.pathname.startsWith("/tour/") &&
        !location.pathname.startsWith("/activity/") && (
          <Footer activeTab={activeTab} />
        )}

      {/* Bottom Navigation - hide on tour/activity detail pages */}
      {!location.pathname.startsWith("/tour/") &&
        !location.pathname.startsWith("/activity/") && (
          <BottomNavigation activeTab={activeTab} />
        )}
    </div>
  );
}

export default PublicApp;
