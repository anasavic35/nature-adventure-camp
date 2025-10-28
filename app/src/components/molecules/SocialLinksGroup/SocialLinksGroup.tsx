import React from "react";
import SocialLink from "../../atoms/SocialLink/SocialLink";
import { useLanguage } from "../../../contexts/LanguageContext";
import "./SocialLinksGroup.css";

interface SocialLinksGroupProps {
  links: {
    platform: "instagram" | "facebook" | "gmail" | "whatsapp";
    href: string;
  }[];
  size?: number;
  className?: string;
  orientation?: "horizontal" | "vertical";
}

function SocialLinksGroup({ 
  links, 
  size = 14, 
  className, 
  orientation = "horizontal" 
}: SocialLinksGroupProps) {
  const { t } = useLanguage();

  return (
    <div 
      className={`social-links-group social-links-group--${orientation} ${className || ''}`}
      role="group"
      aria-label={t("socialMediaLinks")}
    >
      {links.map((link, index) => (
        <SocialLink
          key={`${link.platform}-${index}`}
          platform={link.platform}
          href={link.href}
          size={size}
        />
      ))}
    </div>
  );
}

export default SocialLinksGroup;
