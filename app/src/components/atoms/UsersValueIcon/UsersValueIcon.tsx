import React from "react";
import { UsersThree } from "@phosphor-icons/react";
import "./UsersValueIcon.css";

interface UsersValueIconProps {
  size?: number;
  className?: string;
}

const UsersValueIcon: React.FC<UsersValueIconProps> = ({
  size = 80,
  className = "",
}) => {
  return (
    <div className={`users-value-icon ${className}`}>
      <UsersThree size={size} weight="duotone" />
    </div>
  );
};

export default UsersValueIcon;

