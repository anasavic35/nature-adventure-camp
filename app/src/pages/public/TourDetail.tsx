import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import {
  Calendar,
  Tag,
  MapPin,
  CheckCircle,
  XCircle,
  Backpack,
  Sneaker,
  TShirt,
  Drop,
  Sun,
  Heart,
  Compass,
  ArrowLeft,
} from "@phosphor-icons/react";
import { useLanguage } from "../../contexts/LanguageContext";
import { supabase } from "../../lib/supabaseClient";
import Logo from "../../components/atoms/Logo/Logo";
import LanguageToggle from "../../components/atoms/LanguageToggle/LanguageToggle";
import Tags from "../../components/atoms/Tags/Tags";
import BookingModal from "../../components/organisms/BookingModal/BookingModal";
import "./TourDetail.css";
import "./PublicAdventures.css";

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
  start_date?: string;
  end_date?: string;
  location?: string;
  location_sr?: string;
  location_bs?: string;
  location_de?: string;
  location_en?: string;
  price?: string;
}

interface TourDetailProps {
  type: "tour" | "activity";
}

const TourDetail: React.FC<TourDetailProps> = ({ type }) => {
  const { tourId, activityId } = useParams<{
    tourId?: string;
    activityId?: string;
  }>();
  const navigate = useNavigate();
  const { currentLanguage, t } = useLanguage();
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState("details");
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Get localized tag name
  const getLocalizedTagName = (tag: Tag): string => {
    const localizedField = `name_${currentLanguage}` as keyof Tag;
    const localizedValue = tag[localizedField] as string;

    // Fallback chain: current language → Serbian → Bosnian → old field → empty
    return String(
      localizedValue || tag.name_sr || tag.name_bs || tag.name || ""
    );
  };

  // Scroll spy - track active section based on scroll position
  useEffect(() => {
    if (!tour) return; // Wait for tour data to load

    const sections = ["details", "included", "tips"];
    const sectionElements = sections
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: "-120px 0px -60% 0px", // Trigger when section is in top 40% of viewport
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    // Observe all sections
    sectionElements.forEach((el) => observer.observe(el));

    // Cleanup
    return () => observer.disconnect();
  }, [tour]); // Re-run when tour loads

  // Get the appropriate ID based on type
  const itemId = type === "tour" ? tourId : activityId;

  // ScrollToTop component in PublicApp will handle this automatically

  // Fetch data from Supabase
  useEffect(() => {
    const fetchData = async () => {
      if (!itemId) return;

      try {
        setLoading(true);
        setError(null);

        // Determine table and relation names based on type
        const tableName = type === "tour" ? "tours" : "activities";
        const tagRelation = type === "tour" ? "tour_tags" : "activity_tags";

        const { data, error } = await supabase
          .from(tableName)
          .select(
            `
            *,
            ${tagRelation}(
              tags(
                id,
                name,
                name_sr,
                name_bs,
                name_de,
                name_en
              )
            )
          `
          )
          .eq("id", itemId)
          .single();

        if (error) {
          throw error;
        }

        if (data) {
          // Transform the data to extract tags from the nested structure
          const transformedData: Tour = {
            ...data,
            tags:
              data[tagRelation]?.map((tt: any) => tt.tags).filter(Boolean) ||
              [],
          };

          setTour(transformedData);
        } else {
          setError(
            type === "tour" ? "Tura nije pronađena" : "Aktivnost nije pronađena"
          );
        }
      } catch (err) {
        console.error(`Error fetching ${type}:`, err);
        setError(
          type === "tour"
            ? "Greška pri učitavanju ture"
            : "Greška pri učitavanju aktivnosti"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [itemId, type]);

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
    if (!tour) return "";
    if (currentLanguage === "en" && tour.name_en) return tour.name_en;
    if (currentLanguage === "de" && tour.name_de) return tour.name_de;
    if (currentLanguage === "bs" && tour.name_bs) return tour.name_bs;
    return tour.name_sr || tour.name;
  };

  // Get localized description
  const getDescription = () => {
    if (!tour) return "";
    if (currentLanguage === "en" && tour.description_en)
      return tour.description_en;
    if (currentLanguage === "de" && tour.description_de)
      return tour.description_de;
    if (currentLanguage === "bs" && tour.description_bs)
      return tour.description_bs;
    return tour.description_sr || tour.description;
  };

  // Format description - group sentences into paragraphs
  const formatDescription = (text: string): string[] => {
    if (!text) return [""];

    // Split by existing line breaks first
    const paragraphs = text.split("\n").filter((p) => p.trim());

    // If no line breaks, group sentences into paragraphs of 2-3 sentences each
    if (paragraphs.length === 1) {
      const sentences = text.split(/[.!?]+/).filter((s) => s.trim());
      const groupedParagraphs: string[] = [];

      for (let i = 0; i < sentences.length; i += 2) {
        const paragraph = sentences
          .slice(i, i + 2)
          .join(". ")
          .trim();
        if (paragraph) {
          groupedParagraphs.push(paragraph + ".");
        }
      }

      return groupedParagraphs;
    }

    return paragraphs;
  };

  // Get localized location
  const getLocation = () => {
    if (!tour) return "";
    if (currentLanguage === "en" && tour.location_en) return tour.location_en;
    if (currentLanguage === "de" && tour.location_de) return tour.location_de;
    if (currentLanguage === "bs" && tour.location_bs) return tour.location_bs;
    return tour.location_sr || tour.location;
  };

  // Scroll to section
  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Booking modal handlers
  const handleBookingSubmit = (formData: any) => {
    // Here you would typically send the data to your backend
    // Success message is now handled by the BookingModal component
  };

  const openBookingModal = () => {
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
  };

  // Handle booking
  const handleBooking = () => {
    openBookingModal();
  };

  if (loading) {
    return (
      <div className="tour-detail-page">
        <div className="adventures-top-bar">
          <div className="adventures-top-bar-container">
            <Link
              to="/"
              className="adventures-logo"
              aria-label={t("backToHome") || "Back to home"}
            >
              <Logo color="#404823" />
            </Link>
            <div className="adventures-language-toggle">
              <LanguageToggle />
            </div>
          </div>
        </div>
        <div className="tour-detail-content">
          <div
            className="tour-detail-loading"
            role="status"
            aria-live="polite"
            aria-busy="true"
          >
            <p>{t("loading") || "Učitavanje..."}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tour-detail-page">
        <div className="adventures-top-bar">
          <div className="adventures-top-bar-container">
            <Link
              to="/"
              className="adventures-logo"
              aria-label={t("backToHome") || "Back to home"}
            >
              <Logo color="#404823" />
            </Link>
            <div className="adventures-language-toggle">
              <LanguageToggle />
            </div>
          </div>
        </div>
        <div className="tour-detail-content">
          <div className="tour-detail-error" role="alert" aria-live="assertive">
            <p>{error}</p>
            <button
              onClick={() => navigate(-1)}
              aria-label="Go back to previous page"
            >
              {t("back") || "Nazad"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!tour) {
    return null;
  }

  return (
    <div className="tour-detail">
      {/* Sticky Top Bar */}
      <header className="adventures-top-bar" role="banner">
        <div className="adventures-top-bar-container">
          <Link
            to="/"
            className="adventures-logo"
            aria-label={t("backToHome") || "Back to home"}
          >
            <Logo color="#404823" />
          </Link>

          <div className="adventures-language-toggle">
            <LanguageToggle />
          </div>
        </div>
      </header>

      {/* Back Navigation */}
      <nav className="tour-detail-back-nav" aria-label="Breadcrumb navigation">
        <button
          className="tour-detail-back-button"
          onClick={() => navigate(-1)}
          aria-label={t("back") || "Go back to previous page"}
        >
          <ArrowLeft size={24} weight="regular" aria-hidden="true" />
          <span className="tour-detail-back-title">{getName()}</span>
        </button>
      </nav>

      {/* Main Image */}
      <div
        className="tour-detail-image"
        role="img"
        aria-label={`${getName()} - ${
          type === "tour" ? "tour" : "activity"
        } image`}
      >
        <img
          src={tour.image_url}
          alt={`${getName()} - ${getLocation() || ""}`}
          loading="lazy"
        />
      </div>

      {/* Content */}
      <section
        className="tour-detail-content"
        role="region"
        aria-labelledby="tour-title"
      >
        {/* Tags */}
        <div className="tour-detail-tags">
          {tour.tags.map((tag) => (
            <Tags key={tag.id} text={getLocalizedTagName(tag)} />
          ))}
        </div>

        {/* Title */}
        <h1 className="tour-detail-title">{getName()}</h1>

        {/* Key Information */}
        <div
          className="tour-detail-info"
          role="list"
          aria-label="Tour information"
        >
          {tour.start_date && type === "tour" && (
            <div className="tour-detail-info-item" role="listitem">
              <Calendar size={20} weight="regular" aria-hidden="true" />
              <span>{formatDateRange(tour.start_date, tour.end_date)}</span>
            </div>
          )}
          {tour.price && (
            <div className="tour-detail-info-item" role="listitem">
              <Tag size={20} weight="regular" aria-hidden="true" />
              <span>
                {currentLanguage === "en"
                  ? "from"
                  : currentLanguage === "de"
                  ? "ab"
                  : "od"}{" "}
                {tour.price} €
              </span>
            </div>
          )}
          {tour.location && (
            <div className="tour-detail-info-item" role="listitem">
              <MapPin size={20} weight="regular" aria-hidden="true" />
              <span>{getLocation()}</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav
          className="tour-detail-nav"
          aria-label="Section navigation"
          role="navigation"
        >
          <div className="tour-detail-nav-items">
            <button
              className={`tour-detail-nav-item ${
                activeSection === "details" ? "active" : ""
              }`}
              onClick={() => scrollToSection("details")}
              aria-label={`Navigate to ${
                currentLanguage === "en"
                  ? "tour details"
                  : currentLanguage === "de"
                  ? "tour-details"
                  : "detalji ture"
              } section`}
              aria-current={activeSection === "details" ? "true" : "false"}
            >
              {currentLanguage === "en"
                ? "Tour Details"
                : currentLanguage === "de"
                ? "Tour-Details"
                : "Detalji ture"}
            </button>
            <button
              className={`tour-detail-nav-item ${
                activeSection === "included" ? "active" : ""
              }`}
              onClick={() => scrollToSection("included")}
              aria-label={`Navigate to ${
                currentLanguage === "en"
                  ? "what's included"
                  : currentLanguage === "de"
                  ? "was enthalten ist"
                  : "šta je uključeno"
              } section`}
              aria-current={activeSection === "included" ? "true" : "false"}
            >
              {currentLanguage === "en"
                ? "What's Included"
                : currentLanguage === "de"
                ? "Was enthalten ist"
                : "Šta je uključeno"}
            </button>
            <button
              className={`tour-detail-nav-item ${
                activeSection === "tips" ? "active" : ""
              }`}
              onClick={() => scrollToSection("tips")}
              aria-label={`Navigate to ${
                currentLanguage === "en"
                  ? "tips"
                  : currentLanguage === "de"
                  ? "tipps"
                  : "saveti"
              } section`}
              aria-current={activeSection === "tips" ? "true" : "false"}
            >
              {currentLanguage === "en"
                ? "Tips"
                : currentLanguage === "de"
                ? "Tipps"
                : "Saveti"}
            </button>
          </div>

          <div className="tour-detail-nav-booking">
            <button
              className="tour-detail-nav-booking-button"
              onClick={handleBooking}
              aria-label={`Book ${getName()} ${
                type === "tour" ? "tour" : "activity"
              }`}
            >
              <span>
                {currentLanguage === "en"
                  ? "Book"
                  : currentLanguage === "de"
                  ? "Buchen"
                  : "Rezerviši"}
              </span>
              <Compass size={20} weight="regular" aria-hidden="true" />
            </button>
          </div>
        </nav>

        {/* Details Section */}
        <section
          id="details"
          className="tour-detail-section"
          aria-labelledby="details-title"
        >
          <h2 id="details-title" className="tour-detail-section-title">
            {currentLanguage === "en"
              ? "Tour Details"
              : currentLanguage === "de"
              ? "Tour-Details"
              : "Detalji ture"}
          </h2>
          <div className="tour-detail-section-content">
            {formatDescription(getDescription()).map(
              (paragraph: string, index: number) => (
                <p key={index}>{paragraph}</p>
              )
            )}
          </div>
        </section>

        {/* Included Section */}
        <section
          id="included"
          className="tour-detail-section"
          aria-labelledby="included-title"
        >
          <h2 id="included-title" className="tour-detail-section-title">
            {currentLanguage === "en"
              ? "What's Included"
              : currentLanguage === "de"
              ? "Was enthalten ist"
              : "Šta je uključeno"}
          </h2>
          <div className="tour-detail-section-content">
            <ul
              className="tour-detail-list included"
              aria-label="Included items list"
            >
              <li>
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Guide: licensed and experienced guides throughout the tour"
                    : currentLanguage === "de"
                    ? "Führer: lizenzierte und erfahrene Führer während der gesamten Tour"
                    : "Vodič: licencirani i iskusni vodiči tokom cele ture"}
                </span>
              </li>
              <li>
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Equipment: complete necessary technical equipment"
                    : currentLanguage === "de"
                    ? "Ausrüstung: komplette notwendige technische Ausrüstung"
                    : "Oprema: komplet potrebne tehničke opreme"}
                </span>
              </li>
              <li>
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Tourist tax and organization"
                    : currentLanguage === "de"
                    ? "Touristensteuer und Organisation"
                    : "Boravišna taksa i organizacija"}
                </span>
              </li>
              <li>
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Transport: local transfers to and from the activity starting point"
                    : currentLanguage === "de"
                    ? "Transport: lokale Transfers zum und vom Aktivitätsstartpunkt"
                    : "Prevoz: lokalni transferi do i od polazne tačke aktivnosti"}
                </span>
              </li>
            </ul>
          </div>

          {/* Not Included subsection */}
          <div className="tour-detail-subsection">
            <h3 className="tour-detail-subsection-title">
              {currentLanguage === "en"
                ? "Not Included"
                : currentLanguage === "de"
                ? "Nicht enthalten"
                : "Nije uključeno"}
            </h3>
            <ul
              className="tour-detail-list excluded"
              aria-label="Not included items list"
            >
              <li>
                <XCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Drinks and meals"
                    : currentLanguage === "de"
                    ? "Getränke und Mahlzeiten"
                    : "Piće i obroci"}
                </span>
              </li>
              <li>
                <XCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Personal equipment (footwear, clothing, gloves, etc.)"
                    : currentLanguage === "de"
                    ? "Persönliche Ausrüstung (Schuhe, Kleidung, Handschuhe usw.)"
                    : "Lična oprema (obuća, garderoba, rukavice itd.)"}
                </span>
              </li>
              <li>
                <XCircle size={20} weight="fill" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Insurance: travel and sports insurance during the tour"
                    : currentLanguage === "de"
                    ? "Versicherung: Reise- und Sportversicherung während der Tour"
                    : "Osiguranje: putno i sportsko osiguranje tokom ture"}
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Tips Section */}
        <section
          id="tips"
          className="tour-detail-section"
          aria-labelledby="tips-title"
        >
          <h2 id="tips-title" className="tour-detail-section-title">
            {currentLanguage === "en"
              ? "Tips"
              : currentLanguage === "de"
              ? "Tipps"
              : "Saveti"}
          </h2>
          <div className="tour-detail-section-content">
            <ul
              className="tour-detail-list tips"
              aria-label="Helpful tips list"
            >
              <li>
                <Backpack size={20} weight="regular" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Small backpack (20–30 L) for water, snacks, and an extra layer of clothing"
                    : currentLanguage === "de"
                    ? "Kleiner Rucksack (20–30 L) für Wasser, Snacks und eine zusätzliche Kleidungsschicht"
                    : "Ruksak (20–30 L) — dovoljno za vodu, užinu i dodatnu odeću."}
                </span>
              </li>
              <li>
                <Sneaker size={20} weight="regular" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Comfortable sneakers or hiking boots with good soles. Avoid sandals or flip-flops unless it's a water-only tour"
                    : currentLanguage === "de"
                    ? "Bequeme Sneaker oder Wanderschuhe mit guten Sohlen. Vermeiden Sie Sandalen oder Flip-Flops, es sei denn, es ist eine reine Wassertour"
                    : "Obuća — patike ili planinarske čizme s dobrim đonom. Izbegavaj sandale i japanke osim ako je tura samo po vodi."}
                </span>
              </li>
              <li>
                <TShirt size={20} weight="regular" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Layered clothing: short-sleeved shirt, long-sleeved shirt for sun protection, and a thin jacket for wind or evening hours"
                    : currentLanguage === "de"
                    ? "Geschichtete Kleidung: kurzärmeliges Hemd, langärmeliges Hemd zum Sonnenschutz und eine dünne Jacke für Wind oder Abendstunden"
                    : "Slojevita odeća — kratka i duga majica za zaštitu od sunca + tanka jakna za vetar ili večernje sate."}
                </span>
              </li>
              <li>
                <Drop size={20} weight="regular" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Always carry at least 1 L of water and something light for energy (energy bar, dried fruit)"
                    : currentLanguage === "de"
                    ? "Tragen Sie immer mindestens 1 L Wasser und etwas Leichtes für Energie (Energieriegel, getrocknete Früchte)"
                    : "Hidratacija i energija — ponesi bar 1 L vode i nešto lagano (pločica, suvo voće)."}
                </span>
              </li>
              <li>
                <Sun size={20} weight="regular" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Hat or cap, sunscreen with UV factor, and sunglasses"
                    : currentLanguage === "de"
                    ? "Hut oder Kappe, Sonnenschutz mit UV-Faktor und Sonnenbrille"
                    : "Zaštita od sunca — kapa ili šešir, UV krema i naočare."}
                </span>
              </li>
              <li>
                <Heart size={20} weight="regular" aria-hidden="true" />
                <span>
                  {currentLanguage === "en"
                    ? "Don't forget good will and an adventurous spirit!"
                    : currentLanguage === "de"
                    ? "Vergessen Sie nicht den guten Willen und den abenteuerlichen Geist!"
                    : "Najvažnije — dobra volja i avanturistički duh!"}
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Booking Button */}
        <div className="tour-detail-booking">
          <button
            className="tour-detail-booking-button"
            onClick={handleBooking}
            aria-label={`Book ${getName()} ${
              type === "tour" ? "tour" : "activity"
            }`}
          >
            <span>
              {currentLanguage === "en"
                ? "Book"
                : currentLanguage === "de"
                ? "Buchen"
                : "Rezerviši"}
            </span>
            <Compass size={20} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={closeBookingModal}
        tourName={getName()}
        onSubmit={handleBookingSubmit}
      />
    </div>
  );
};

export default TourDetail;
