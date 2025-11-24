import React, { useState } from "react";
import { ArrowUpRight, ArrowLeft } from "@phosphor-icons/react";
import "./TeamCard.css";
import { useLanguage } from "../../../contexts/LanguageContext";

interface TeamMember {
  id: string;
  nameSurname: string;
  description?: string; // Old field for backward compatibility
  description_sr?: string;
  description_bs?: string;
  description_de?: string;
  description_en?: string;
  image_url?: string;
}

interface TeamCardProps {
  member: TeamMember;
  className?: string;
}

const TeamCard: React.FC<TeamCardProps> = ({ member, className = "" }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const { currentLanguage } = useLanguage();

  const handleArrowClick = () => {
    setIsFlipped(!isFlipped);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleArrowClick();
    }
  };

  // Get localized description
  const getLocalizedDescription = (): string => {
    const localizedField = `description_${currentLanguage}` as keyof TeamMember;
    const localizedValue = member[localizedField] as string;

    // Fallback chain: current language → Serbian → Bosnian → old field → empty
    return String(
      localizedValue ||
        member.description_sr ||
        member.description_bs ||
        member.description ||
        ""
    );
  };

  return (
    <div
      className={`team-card ${className} ${isFlipped ? "flipped" : ""}`}
      role="listitem"
    >
      {/* Front side - Original content */}
      <div className="team-card-front">
        {/* Header with name */}
        <div className="team-card-header">
          <h3 className="team-card-name">{member.nameSurname}</h3>
        </div>

        {/* Description */}
        <div className="team-card-description-container">
          <p className="team-card-description">{getLocalizedDescription()}</p>
        </div>

        {/* Arrow icon */}
        <button
          className="team-card-arrow-container"
          onClick={handleArrowClick}
          onKeyDown={handleKeyDown}
          aria-label={`View photo of ${member.nameSurname}`}
          type="button"
        >
          <div className="team-card-arrow">
            <ArrowUpRight
              size={32}
              weight="bold"
              className="team-card-arrow-icon"
              aria-hidden="true"
            />
          </div>
        </button>
      </div>

      {/* Back side - Image */}
      <div className="team-card-back">
        {member.image_url ? (
          <>
            <img
              src={member.image_url}
              alt={member.nameSurname}
              className="team-card-image"
            />
            <div className="team-card-image-overlay"></div>
          </>
        ) : (
          <div className="team-card-no-image">
            <p>No image available</p>
          </div>
        )}

        {/* Arrow icon on back side */}
        <button
          className="team-card-arrow-container team-card-back-arrow-container"
          onClick={handleArrowClick}
          onKeyDown={handleKeyDown}
          aria-label={`Back to ${member.nameSurname} information`}
          type="button"
        >
          <div className="team-card-arrow team-card-back-arrow">
            <ArrowLeft
              size={32}
              weight="bold"
              className="team-card-arrow-icon team-card-back-arrow-icon"
              aria-hidden="true"
            />
          </div>
        </button>
      </div>
    </div>
  );
};

export default TeamCard;
