import React from "react";
import { Mountains } from "@phosphor-icons/react";
import "./MountainsValueIcon.css";

interface MountainsValueIconProps {
  size?: number;
  className?: string;
}

const MountainsValueIcon: React.FC<MountainsValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`mountains-value-icon ${className}`}>
      <Mountains size={size} weight="duotone" />
    </div>
  );
};

export default MountainsValueIcon;

