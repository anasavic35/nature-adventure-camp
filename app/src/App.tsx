import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import PublicApp from "./apps/PublicApp";
import AdminApp from "./apps/AdminApp";
import LoadingScreen from "./components/organisms/LoadingScreen/LoadingScreen";
import { useDocumentLang } from "./hooks/useDocumentLang";
import { ScrollToTop } from "./components/utilities/ScrollToTop";

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes - for regular users */}
      <Route path="/*" element={<PublicApp />} />
      
      {/* Admin routes - for clients */}
      <Route path="/admin/*" element={<AdminApp />} />
    </Routes>
  );
}

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  
  // Update document lang attribute when language changes (AAA compliance)
  useDocumentLang();

  useEffect(() => {
    // Skraćeno vreme loading-a za bolji performance
    const timer = setTimeout(() => {
      setFadeOut(true);
      // Remove loading screen after fade out animation
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    }, 800); // Smanjeno sa 2s na 800ms

    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      {isLoading && <LoadingScreen className={fadeOut ? 'fade-out' : ''} />}
      <ScrollToTop />
      <AppRoutes />
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
