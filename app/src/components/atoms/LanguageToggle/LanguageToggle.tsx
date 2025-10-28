import React, { useState, useRef } from "react";
import { Globe } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import LanguageSelector from "../../molecules/LanguageSelector/LanguageSelector";
import "./LanguageToggle.css";

interface LanguageToggleProps {
  className?: string;
}

function LanguageToggle({ className = "" }: LanguageToggleProps) {
  const { getCurrentLanguageInfo, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const currentLanguage = getCurrentLanguageInfo();

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div className={`language-toggle-container ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        className="language-toggle-button"
        aria-label={t("chooseLanguage")}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Globe
          size={18}
          weight="regular"
          className="language-toggle-button__icon"
        />
        <span className="language-toggle-button__text">
          {currentLanguage.code.toUpperCase()}
        </span>
      </button>

      <LanguageSelector
        isOpen={isOpen}
        onClose={handleClose}
        triggerRef={triggerRef}
      />
    </div>
  );
}

export default LanguageToggle;
