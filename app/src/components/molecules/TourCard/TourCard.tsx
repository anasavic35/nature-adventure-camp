import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Calendar,
  MapPinSimple,
  Tag,
} from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import Tags from "../../atoms/Tags/Tags";
import "./TourCard.css";

interface Tag {
  id: string;
  name?: string; // Old field for backward compatibility
  name_sr?: string;
  name_bs?: string;
  name_de?: string;
  name_en?: string;
}

interface Tour {
  id: string;
  name: string;
  name_sr?: string;
  name_bs?: string;
  name_de?: string;
  name_en?: string;
  description: string;
  description_sr?: string;
  description_bs?: string;
  description_de?: string;
  description_en?: string;
  image_url: string;
  tags: Tag[];
  join_text?: string;
  start_date?: string;
  end_date?: string;
  location?: string;
  location_sr?: string;
  location_bs?: string;
  location_de?: string;
  location_en?: string;
  price?: string;
}

interface TourCardProps {
  tour: Tour;
  className?: string;
  type?: "tour" | "activity";
}

const TourCard: React.FC<TourCardProps> = ({
  tour,
  className = "",
  type = "tour",
}) => {
  const { currentLanguage, t } = useLanguage();
  const navigate = useNavigate();

  // Get localized tag name
  const getLocalizedTagName = (tag: Tag): string => {
    const localizedField = `name_${currentLanguage}` as keyof Tag;
    const localizedValue = tag[localizedField] as string;

    // Fallback chain: current language → Serbian → Bosnian → old field → empty
    return String(
      localizedValue || tag.name_sr || tag.name_bs || tag.name || ""
    );
  };

  // Handle click with quick animation for mobile
  const handleClick = (e: React.MouseEvent) => {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      e.preventDefault();

      // Add active class for animation
      const target = e.currentTarget as HTMLElement;
      target.classList.add("tour-card-clicked");

      // Navigate after animation
      setTimeout(() => {
        const path =
          type === "tour" ? `/tour/${tour.id}` : `/activity/${tour.id}`;
        navigate(path);

        // Force scroll to top after navigation
        setTimeout(() => {
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }, 50);
      }, 200); // Slower animation - more visible scale effect
    }
  };

  // Format date range based on language
  const formatDateRange = (startDateString: string, endDateString?: string) => {
    const monthsSr = [
      "januar",
      "februar",
      "mart",
      "april",
      "maj",
      "jun",
      "jul",
      "avgust",
      "septembar",
      "oktobar",
      "novembar",
      "decembar",
    ];

    const monthsEn = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const monthsDe = [
      "Januar",
      "Februar",
      "März",
      "April",
      "Mai",
      "Juni",
      "Juli",
      "August",
      "September",
      "Oktober",
      "November",
      "Dezember",
    ];

    const monthsBs = [
      "januar",
      "februar",
      "mart",
      "april",
      "maj",
      "jun",
      "jul",
      "august",
      "septembar",
      "oktobar",
      "novembar",
      "decembar",
    ];

    let months = monthsSr;
    if (currentLanguage === "en") months = monthsEn;
    else if (currentLanguage === "de") months = monthsDe;
    else if (currentLanguage === "bs") months = monthsBs;

    const startDate = new Date(startDateString);
    const startDay = startDate.getDate();
    const startMonth = months[startDate.getMonth()];

    // If no end date, return only start date
    if (!endDateString) {
      return `${startDay}. ${startMonth}`;
    }

    const endDate = new Date(endDateString);
    const endDay = endDate.getDate();
    const endMonth = months[endDate.getMonth()];

    // If same month, show "10.-11. oktobar"
    if (startDate.getMonth() === endDate.getMonth()) {
      return `${startDay}.-${endDay}. ${startMonth}`;
    }

    // If different months, show "30. jun-2. jul"
    return `${startDay}. ${startMonth}-${endDay}. ${endMonth}`;
  };

  // Get localized name
  const getName = () => {
    if (currentLanguage === "en" && tour.name_en) return tour.name_en;
    if (currentLanguage === "de" && tour.name_de) return tour.name_de;
    if (currentLanguage === "bs" && tour.name_bs) return tour.name_bs;
    return tour.name_sr || tour.name;
  };

  // Get localized location
  const getLocation = () => {
    if (currentLanguage === "en" && tour.location_en) return tour.location_en;
    if (currentLanguage === "de" && tour.location_de) return tour.location_de;
    if (currentLanguage === "bs" && tour.location_bs) return tour.location_bs;
    return tour.location_sr || tour.location;
  };

  return (
    <Link
      to={type === "tour" ? `/tour/${tour.id}` : `/activity/${tour.id}`}
      className={`tour-card ${className}`}
      style={{ backgroundImage: `url(${tour.image_url})` }}
      aria-label={`${getName()} - ${t("viewTourDetails")}`}
      onClick={handleClick}
    >
      {/* Overlay */}
      <div className="tour-card__overlay"></div>

      {/* Content */}
      <div className="tour-card__content">
        {/* Tags */}
        <div className="tour-card__tags">
          {tour.tags && tour.tags.length > 0 ? (
            tour.tags.map((tag) => (
              <Tags key={tag.id} text={getLocalizedTagName(tag)} />
            ))
          ) : (
            <Tags key="test" text="Test Tag" />
          )}
        </div>

        {/* Tour Details - Only visible on hover */}
        <div className="tour-card__details">
          {tour.start_date && (
            <div className="tour-card__detail-item">
              <Calendar
                size={24}
                weight="regular"
                color="var(--color-card-detail-text)"
              />
              <span className="tour-card__detail-text">
                {formatDateRange(tour.start_date, tour.end_date)}
              </span>
            </div>
          )}
          {tour.location && (
            <div className="tour-card__detail-item">
              <MapPinSimple
                size={24}
                weight="regular"
                color="var(--color-card-detail-text)"
              />
              <span className="tour-card__detail-text">{getLocation()}</span>
            </div>
          )}
          {tour.price && (
            <div className="tour-card__detail-item">
              <Tag
                size={24}
                weight="regular"
                color="var(--color-card-detail-text)"
              />
              <span className="tour-card__detail-text">
                {currentLanguage === "en"
                  ? "from"
                  : currentLanguage === "de"
                  ? "ab"
                  : "od"}{" "}
                {tour.price} €
              </span>
            </div>
          )}
        </div>

        {/* Main Text Block */}
        <div className="tour-card__text-block">
          <h3 className="tour-card__title">{getName()}</h3>
        </div>

        {/* Bottom Section */}
        <div className="tour-card__bottom">
          <span className="tour-card__join-text">
            {tour.join_text || t("joinTour")}
          </span>
          <div className="tour-card__arrow">
            <ArrowUpRight size={64} weight="bold" color="#EE6B17" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TourCard;
