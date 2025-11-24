import { useState } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import "./MemberCard.css";
import { useLanguage } from "../../../contexts/LanguageContext";

interface Member {
  id: string;
  nameSurname: string;
  description?: string;
  description_sr?: string;
  description_bs?: string;
  description_de?: string;
  description_en?: string;
  image_url?: string;
}

interface MemberCardProps {
  member: Member;
}

export default function MemberCard({ member }: MemberCardProps) {
  const [isActive, setIsActive] = useState(false);
  const { currentLanguage } = useLanguage();
  const hasImage = Boolean(member.image_url);

  const toggleActiveState = () => {
    if (!hasImage) return;
    setIsActive((prev) => !prev);
  };

  const localizedDescription =
    (member[`description_${currentLanguage}` as keyof Member] as string) ||
    member.description ||
    "";

  return (
    <button
      type="button"
      onClick={toggleActiveState}
      className={`member-card ${isActive ? "member-card--active" : ""}`}
      aria-pressed={isActive}
    >
      <div
        className={`member-card__text ${
          isActive ? "member-card__text--hidden" : ""
        }`}
      >
        <div className="member-card__text-content">
          <h3 className="member-card__name">{member.nameSurname}</h3>
          <p className="member-card__description">{localizedDescription}</p>
        </div>
      </div>
      <div className="member-card__arrow-container">
        <ArrowUpRightIcon
          size={32}
          weight="bold"
          className={`member-card__arrow-icon ${
            isActive ? "member-card__arrow-icon--active" : ""
          }`}
        />
      </div>
      {hasImage && (
        <div
          className={`member-card__media ${
            isActive ? "member-card__media--visible" : ""
          }`}
        >
          <img
            src={member.image_url}
            alt={member.nameSurname}
            loading="lazy"
            className="member-card__image"
          />
          <div
            className={`member-card__image-overlay ${
              isActive ? "member-card__image-overlay--visible" : ""
            }`}
            aria-hidden="true"
          />
        </div>
      )}
    </button>
  );
}
