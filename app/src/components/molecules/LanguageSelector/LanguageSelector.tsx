import React, { useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "@phosphor-icons/react";
import {
  useLanguage,
  Language,
  languages,
} from "../../../contexts/LanguageContext";
import "./LanguageSelector.css";

interface LanguageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

function LanguageSelector({
  isOpen,
  onClose,
  triggerRef,
}: LanguageSelectorProps) {
  const { currentLanguage, setLanguage, t } = useLanguage();
  const popupRef = useRef<HTMLDivElement>(null);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });

  // Calculate position based on trigger button
  useEffect(() => {
    if (isOpen && triggerRef?.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [isOpen, triggerRef]);

  // Close popup when clicking outside and handle scroll
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node) &&
        triggerRef?.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleScroll = () => {
      // Close popup when user scrolls
      onClose();
    };

    const handleResize = () => {
      // Close popup when window is resized
      onClose();
    };

    if (isOpen) {
      // Don't prevent body scroll - let user scroll normally
      // document.body.style.overflow = 'hidden';

      document.addEventListener("mousedown", handleClickOutside);
      // Remove scroll listener that was causing issues
      // document.addEventListener('scroll', handleScroll, true);
      window.addEventListener("resize", handleResize);

      return () => {
        // document.body.style.overflow = 'unset';
        document.removeEventListener("mousedown", handleClickOutside);
        // document.removeEventListener('scroll', handleScroll, true);
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [isOpen, onClose, triggerRef]);

  // Handle keyboard navigation
  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsAnimatingOut(false);
      onClose();
    }, 200);
  };

  const handleKeyDown = (event: React.KeyboardEvent, language: Language) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setLanguage(language);
      handleClose();
    }
  };

  if (!isOpen) return null;

  const popupContent = (
    <>
      {/* Backdrop */}
      <div
        className="language-selector-backdrop"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Popup */}
      <div
        ref={popupRef}
        className={`language-selector-popup ${
          isAnimatingOut ? "language-selector-popup--closing" : ""
        }`}
        style={{
          position: "fixed",
          top: `${position.top}px`,
          right: `${position.right}px`,
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-selector-title"
      >
        {/* Header */}
        <div className="language-selector-header">
          <h3 id="language-selector-title" className="language-selector-title">
            {t("chooseLanguage")}
          </h3>
          <button
            onClick={handleClose}
            className="language-selector-close"
            aria-label={t("close")}
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        {/* Language options */}
        <ul className="language-selector-options" role="listbox">
          {languages.map((language) => (
            <li key={language.code}>
              <button
                onClick={() => {
                  setLanguage(language.code);
                  handleClose();
                }}
                onKeyDown={(e) => handleKeyDown(e, language.code)}
                className={`language-option ${
                  currentLanguage === language.code
                    ? "language-option--selected"
                    : ""
                }`}
                aria-label={`${t("selectLanguage")} ${language.name}`}
                role="option"
                aria-selected={currentLanguage === language.code}
              >
                <div className="language-option-content">
                  <span className="language-option-name">{language.name}</span>
                  <span className="language-option-country">
                    {language.country}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  return createPortal(popupContent, document.body);
}

export default LanguageSelector;
