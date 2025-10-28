import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { House, Mountains, Tent } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import Logo from "../../atoms/Logo/Logo";
import LanguageToggle from "../../atoms/LanguageToggle/LanguageToggle";
import "./TopNavigation.css";

interface TopNavigationProps {
  activeTab: "home" | "adventures" | "about";
}

function TopNavigation({ activeTab }: TopNavigationProps) {
  const { t } = useLanguage();
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnimated(true);
    }, 2000); // 2 seconds delay

    return () => clearTimeout(timer);
  }, []);

  const navItems = [
    { to: "/", label: t("home"), tab: "home" as const },
    { to: "/adventures", label: t("adventures"), tab: "adventures" as const },
    { to: "/about", label: t("about"), tab: "about" as const },
  ];

  const handleNavClick = () => {
    // Scroll to top when navigation item is clicked
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <nav
      className={`top-nav-container ${isAnimated ? "animate-in" : ""}`}
      role="navigation"
      aria-label={t("mainNavigation") || "Glavna navigacija"}
    >
      <div className="top-nav-inner">
        {/* Logo */}
        <Link
          to="/"
          className="top-nav-logo"
          onClick={handleNavClick}
          aria-label={t("home") || "Početna"}
        >
          <Logo />
        </Link>

        {/* Navigation Links */}
        <div className="top-nav-links">
          {navItems.map((item) => (
            <Link
              key={item.tab}
              to={item.to}
              className={`top-nav-link ${
                activeTab === item.tab ? "active" : ""
              }`}
              onClick={handleNavClick}
              aria-current={activeTab === item.tab ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Language Toggle */}
        <div className="top-nav-language-toggle">
          <LanguageToggle />
        </div>
      </div>
    </nav>
  );
}

export default TopNavigation;
