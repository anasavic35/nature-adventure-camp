import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext";
import SocialLinksGroup from "../../molecules/SocialLinksGroup/SocialLinksGroup";
import FootprintsIcon from "../../atoms/FootprintsIcon/FootprintsIcon";
import "./Footer.css";

interface FooterProps {
  activeTab?: "home" | "adventures" | "about";
}

const Footer: React.FC<FooterProps> = ({ activeTab }) => {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    const currentElement = footerRef.current;

    if (currentElement) {
      observer.observe(currentElement);
    }

    return () => {
      if (currentElement) {
        observer.unobserve(currentElement);
      }
    };
  }, []);

  const socialLinks = [
    {
      platform: "instagram" as const,
      href: "https://instagram.com/nature_adventure_camp",
    },
    {
      platform: "facebook" as const,
      href: "https://facebook.com/natureadventurecamp",
    },
    { platform: "gmail" as const, href: "mailto:info@natureadventurecamp.com" },
    { platform: "whatsapp" as const, href: "https://wa.me/381652044199" },
  ];

  const navLinks = [
    { to: "/", label: t("home"), tab: "home" as const },
    { to: "/adventures", label: t("adventures"), tab: "adventures" as const },
    { to: "/about", label: t("about"), tab: "about" as const },
  ];

  return (
    <footer
      ref={footerRef}
      className={`footer ${isVisible ? "fade-in" : ""}`}
      role="contentinfo"
    >
      <div className="footer-container">
        {/* Header */}
        <div className="footer-header">
          <h2 className="footer-title">{t("contactUs")}</h2>
          <FootprintsIcon size={24} className="footer-footprints" />
        </div>

        {/* Separator */}
        <hr className="footer-separator" aria-hidden="true" />

        {/* Navigation and Social */}
        <div className="footer-content">
          {/* Navigation */}
          <nav
            className="footer-nav"
            role="navigation"
            aria-label={t("mainNavigation")}
          >
            {navLinks.map((link) => (
              <Link
                key={link.tab}
                to={link.to}
                className={`footer-nav-link ${
                  activeTab === link.tab ? "footer-nav-link--active" : ""
                }`}
                aria-current={activeTab === link.tab ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Social Links */}
          <div className="footer-social">
            <SocialLinksGroup
              links={socialLinks}
              size={24}
              orientation="horizontal"
            />
          </div>
        </div>

        {/* Separator */}
        <hr className="footer-separator" aria-hidden="true" />

        {/* Copyright */}
        <div className="footer-bottom">
          <span className="footer-copyright">
            © 2025 Nature Adventure Camp. {t("allRightsReserved")}
          </span>
          <a
            href="https://www.linkedin.com/in/ana-savic-375618176/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-design"
            aria-label="LinkedIn profile of Ana Savic, designer"
          >
            {t("designBy")} Ana &lt;3
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
