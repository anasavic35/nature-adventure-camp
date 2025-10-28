import React from "react";
import { Fire } from "@phosphor-icons/react";
import "./FireValueIcon.css";

interface FireValueIconProps {
  size?: number;
  className?: string;
}

const FireValueIcon: React.FC<FireValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`fire-value-icon ${className}`}>
      <Fire size={size} weight="duotone" />
    </div>
  );
};

export default FireValueIcon;

