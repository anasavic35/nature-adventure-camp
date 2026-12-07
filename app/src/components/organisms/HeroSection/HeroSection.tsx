import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext";
import { publicAsset } from "../../../data/publicAsset";
import LanguageToggle from "../../atoms/LanguageToggle/LanguageToggle";
import Logo from "../../atoms/Logo/Logo";
import "./HeroSection.css";

interface HeroSectionProps {
  titleKey?: string;
  descriptionKey?: string;
  imageSrc?: string;
  imageAlt?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  titleKey = "heroTitle",
  descriptionKey = "heroDescription",
  imageSrc = publicAsset("/hero-image.webp"),
  imageAlt = "Nature Adventure Camp - Planinske avanture i rafting na Tari",
}) => {
  const { t } = useLanguage();

  return (
    <section
      className="hero-section-wrapper"
      role="region"
      aria-labelledby="hero-heading"
    >
      {/* Top Navigation Bar */}
      <div className="hero-top-bar">
        {/* Logo */}
        <Link
          to="/"
          className="hero-logo"
          aria-label={t("backToHome") || "Back to home"}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <Logo />
        </Link>

        {/* Language Toggle */}
        <div
          className="hero-language-toggle-outer"
          aria-label="Change language"
        >
          <LanguageToggle />
        </div>
      </div>

      <div className="hero-section">
        {/* Hero Image - za LCP */}
        <img
          src={imageSrc}
          alt={imageAlt}
          className="hero-image"
          width={840}
          height={560}
          fetchPriority="high"
          loading="eager"
        />

        <div className="hero-container">
          {/* Hero Content */}
          <div className="hero-content">
            <div className="hero-text-container">
              <h1 id="hero-heading" className="hero-title">
                {t(titleKey)}
              </h1>
              <p className="hero-description">{t(descriptionKey)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
