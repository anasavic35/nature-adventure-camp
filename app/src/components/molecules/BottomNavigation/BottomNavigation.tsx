import React from "react";
import NavigationItem from "../../atoms/NavigationItem/NavigationItem";
import { House, Mountains, Tent } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import "./BottomNavigation.css";

interface BottomNavigationProps {
  activeTab: 'home' | 'adventures' | 'about';
}

function BottomNavigation({ activeTab }: BottomNavigationProps) {
  const { t } = useLanguage();
  
  const navItems = [
    { to: '/', icon: <House size={24} weight="regular" />, label: t('home'), tab: 'home' as const },
    { to: '/adventures', icon: <Mountains size={24} weight="regular" />, label: t('adventures'), tab: 'adventures' as const },
    { to: '/about', icon: <Tent size={24} weight="regular" />, label: t('about'), tab: 'about' as const }
  ];
  
  const handleNavClick = () => {
    // Scroll to top when navigation item is clicked
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  
  return (
    <nav 
      className="bottom-nav-container"
      role="navigation"
      aria-label={t('mainNavigation') || 'Glavna navigacija'}
    >
        <div className="bottom-nav-inner">
        {navItems.map((item) => (
          <NavigationItem
            key={item.tab}
            icon={item.icon}
            label={item.label}
            isActive={activeTab === item.tab}
            to={item.to}
            onClick={handleNavClick}
          />
        ))}
        </div>
    </nav>
  );
}

export default BottomNavigation;
