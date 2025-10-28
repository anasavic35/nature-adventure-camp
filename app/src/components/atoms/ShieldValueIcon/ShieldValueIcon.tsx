import React from "react";
import { ShieldCheck } from "@phosphor-icons/react";
import "./ShieldValueIcon.css";

interface ShieldValueIconProps {
  size?: number;
  className?: string;
}

const ShieldValueIcon: React.FC<ShieldValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`shield-value-icon ${className}`}>
      <ShieldCheck size={size} weight="duotone" />
    </div>
  );
};

export default ShieldValueIcon;
