import React from "react";
import { InstagramLogo, FacebookLogo, Envelope, WhatsappLogo } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import "./SocialLink.css";

interface SocialLinkProps {
  platform: "instagram" | "facebook" | "gmail" | "whatsapp";
  href: string;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

function SocialLink({ 
  platform, 
  href, 
  size = 14, 
  className, 
  ariaLabel 
}: SocialLinkProps) {
  const { t } = useLanguage();

  const getIcon = () => {
    switch (platform) {
      case "instagram":
        return <InstagramLogo size={size} weight="regular" />;
      case "facebook":
        return <FacebookLogo size={size} weight="regular" />;
      case "gmail":
        return <Envelope size={size} weight="regular" />;
      case "whatsapp":
        return <WhatsappLogo size={size} weight="regular" />;
      default:
        return <InstagramLogo size={size} weight="regular" />;
    }
  };

  const getDefaultAriaLabel = () => {
    switch (platform) {
      case "instagram":
        return t("followUsOnInstagram");
      case "facebook":
        return t("followUsOnFacebook");
      case "gmail":
        return t("sendUsEmail");
      case "whatsapp":
        return t("contactUsOnWhatsApp");
      default:
        return t("contact");
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`social-link social-link--${platform} ${className || ''}`}
      aria-label={ariaLabel || getDefaultAriaLabel()}
    >
      {getIcon()}
    </a>
  );
}

export default SocialLink;
