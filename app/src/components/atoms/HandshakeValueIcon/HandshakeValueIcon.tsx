import React from "react";
import { Handshake } from "@phosphor-icons/react";
import "./HandshakeValueIcon.css";

interface HandshakeValueIconProps {
  size?: number;
  className?: string;
}

const HandshakeValueIcon: React.FC<HandshakeValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`handshake-value-icon ${className}`}>
      <Handshake size={size} weight="duotone" />
    </div>
  );
};

export default HandshakeValueIcon;

