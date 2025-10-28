import React from "react";
import { Heart } from "@phosphor-icons/react";
import "./HeartValueIcon.css";

interface HeartValueIconProps {
  size?: number;
  className?: string;
}

const HeartValueIcon: React.FC<HeartValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`heart-value-icon ${className}`}>
      <Heart size={size} weight="duotone" />
    </div>
  );
};

export default HeartValueIcon;
