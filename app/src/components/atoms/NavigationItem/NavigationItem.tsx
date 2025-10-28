import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext";
import "./NavigationItem.css";

interface NavigationItemProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  to: string;
  onClick?: () => void;
}

function NavigationItem({ icon, label, isActive = false, to, onClick }: NavigationItemProps) {
  const { t } = useLanguage();

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`navigation-item ${isActive ? 'navigation-item--active' : 'navigation-item--inactive'}`}
      aria-label={`${label} ${isActive ? t('activePage') : t('inactivePage')}`}
      aria-current={isActive ? "page" : undefined}
    >
      <span 
        className="navigation-item__icon"
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="navigation-item__label">
        {label}
      </span>
    </Link>
  );
}

export default NavigationItem;
