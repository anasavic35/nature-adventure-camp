import React from "react";
import { Target } from "@phosphor-icons/react";
import "./TargetValueIcon.css";

interface TargetValueIconProps {
  size?: number;
  className?: string;
}

const TargetValueIcon: React.FC<TargetValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`target-value-icon ${className}`}>
      <Target size={size} weight="duotone" />
    </div>
  );
};

export default TargetValueIcon;

