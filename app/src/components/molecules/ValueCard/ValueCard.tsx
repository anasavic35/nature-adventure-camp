import React, { useEffect, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import "./ValueCard.css";

interface Value {
  id: string;
  value: string;
  description?: string;
}

interface ValueCardProps {
  value: Value;
  icon: React.ReactNode;
  className?: string;
  isActive?: boolean;
  onHover?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
}

const ValueCard: React.FC<ValueCardProps> = ({
  value,
  icon,
  className = "",
  isActive = false,
  onHover,
  onLeave,
  onClick,
}) => {
  const { t } = useLanguage();

  const [highlightedCount, setHighlightedCount] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setHighlightedCount(0);
      return;
    }
    const descriptionWords = value.description
      ? value.description.split(" ")
      : [];
    if (highlightedCount >= descriptionWords.length) return;

    const interval = 100; // ritam bojenja reč po reč
    const id = window.setTimeout(() => {
      setHighlightedCount((c) => Math.min(c + 1, descriptionWords.length));
    }, interval);
    return () => window.clearTimeout(id);
  }, [isActive, highlightedCount, value.description]);

  return (
    <div
      className={`value-card ${className} ${isActive ? "active" : ""}`}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
      role="listitem"
      tabIndex={0}
      aria-expanded={isActive}
      aria-label={`${value.value}${
        isActive && value.description ? `: ${value.description}` : ""
      }`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Icon */}
      <div className="value-card-icon" aria-hidden="true">
        {icon}
      </div>

      {/* Bottom section with text and arrow */}
      <div className="value-card-bottom">
        {/* Text section */}
        <div className="value-card-text">
          <h3 className="value-card-title">{value.value}</h3>
          <p className="value-card-description">
            {isActive && value.description
              ? value.description.split(" ").map((word, index) => (
                  <span
                    key={index}
                    className={`word ${
                      index === highlightedCount - 1
                        ? "on"
                        : index < highlightedCount - 1
                        ? "active"
                        : ""
                    }`}
                  >
                    <span className="word-base">{word}</span>
                    <span className="word-highlight" aria-hidden="true">
                      {word}
                    </span>{" "}
                  </span>
                ))
              : t("learnMore")}
          </p>
        </div>

        {/* Arrow */}
        <div className="value-card-arrow" aria-hidden="true">
          <ArrowUpRight size={24} weight="bold" />
        </div>
      </div>
    </div>
  );
};

export default ValueCard;
