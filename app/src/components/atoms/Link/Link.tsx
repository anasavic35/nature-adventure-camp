import React from "react";

interface LinkProps {
  linkName: string;
  href: string;
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
  className?: string;
  ariaLabel?: string;
}

function Link({ 
  linkName, 
  href, 
  target = "_self", 
  rel, 
  className, 
  ariaLabel 
}: LinkProps) {
  // Automatically add security attributes for external links
  const computedRel = target === "_blank" 
    ? rel || "noopener noreferrer" 
    : rel;

  return (
    <a 
      href={href}
      target={target}
      rel={computedRel}
      className={className}
      aria-label={ariaLabel}
      style={{
        color: "var(--color-primary)",
        textDecoration: "none",
        transition: "all var(--transition-normal)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.textDecoration = "underline";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.textDecoration = "none";
      }}
    >
      {linkName}
    </a>
  );
}

export default Link;
