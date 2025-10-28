import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Compass, Calendar, MapPinSimple, Wallet } from "@phosphor-icons/react";
import { useLanguage } from "../../contexts/LanguageContext";
import { supabase } from "../../lib/supabaseClient";
import Logo from "../../components/atoms/Logo/Logo";
import LanguageToggle from "../../components/atoms/LanguageToggle/LanguageToggle";
import Tags from "../../components/atoms/Tags/Tags";
import "./PublicAdventures.css";

interface Tag {
  id: string;
  name?: string; // Old field for backward compatibility
  name_sr?: string;
  name_bs?: string;
  name_de?: string;
  name_en?: string;
}

interface Adventure {
  id: string;
  name: string;
  name_en?: string;
  name_de?: string;
  name_bs?: string;
  description: string;
  description_en?: string;
  description_de?: string;
  description_bs?: string;
  image_url: string;
  tags: Tag[];
  start_date?: string;
  end_date?: string;
  date?: string; // For activities
  location?: string;
  location_en?: string;
  location_de?: string;
  location_bs?: string;
  price?: string;
  type: "tour" | "activity";
}

const PublicAdventures = () => {
  const { currentLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<"tours" | "activities">(() => {
    const tabParam = searchParams.get("tab");
    return tabParam === "tours" || tabParam === "activities"
      ? tabParam
      : "tours";
  });
  const [tours, setTours] = useState<Adventure[]>([]);
  const [activities, setActivities] = useState<Adventure[]>([]);

  // Get localized tag name
  const getLocalizedTagName = (tag: Tag): string => {
    const localizedField = `name_${currentLanguage}` as keyof Tag;
    const localizedValue = tag[localizedField] as string;

    // Fallback chain: current language → Serbian → Bosnian → old field → empty
    return String(
      localizedValue || tag.name_sr || tag.name_bs || tag.name || ""
    );
  };
  const [loading, setLoading] = useState(true);

  // Handle URL query parameters for tab selection
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "tours" || tabParam === "activities") {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Focus management for tabs
  useEffect(() => {
    const activeTabElement = document.getElementById(`${activeTab}-tab`);
    if (activeTabElement) {
      activeTabElement.focus();
    }
  }, [activeTab]);

  useEffect(() => {
    const fetchAdventures = async () => {
      try {
        setLoading(true);

        // Fetch tours
        const { data: toursData, error: toursError } = await supabase
          .from("tours")
          .select(
            `
            *,
            tour_tags(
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
          .order("created_at", { ascending: false });

        if (toursError) throw toursError;

        // Fetch activities (assuming there's an activities table)
        const { data: activitiesData, error: activitiesError } = await supabase
          .from("activities")
          .select(
            `
            *,
            activity_tags(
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
          .order("created_at", { ascending: false });

        if (activitiesError) throw activitiesError;

        // Transform tours data
        const transformedTours = (toursData || []).map((tour: any) => ({
          ...tour,
          tags: tour.tour_tags?.map((tt: any) => tt.tags).filter(Boolean) || [],
          type: "tour" as const,
        }));

        // Transform activities data
        const transformedActivities = (activitiesData || []).map(
          (activity: any) => ({
            ...activity,
            tags:
              activity.activity_tags
                ?.map((at: any) => at.tags)
                .filter(Boolean) || [],
            type: "activity" as const,
          })
        );

        setTours(transformedTours);
        setActivities(transformedActivities);
      } catch (err) {
        console.error("Error fetching adventures:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdventures();
  }, []);

  // Format date range based on language (for tours with start_date and end_date)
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

  // Format single date for activities
  const formatDate = (dateString: string) => {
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

    const date = new Date(dateString);
    const day = date.getDate();

    let months = monthsSr;
    if (currentLanguage === "en") months = monthsEn;
    else if (currentLanguage === "de") months = monthsDe;
    else if (currentLanguage === "bs") months = monthsBs;

    const month = months[date.getMonth()];
    return `${day}. ${month}`;
  };

  // Get localized name
  const getName = (adventure: Adventure) => {
    if (currentLanguage === "en" && adventure.name_en) return adventure.name_en;
    if (currentLanguage === "de" && adventure.name_de) return adventure.name_de;
    if (currentLanguage === "bs" && adventure.name_bs) return adventure.name_bs;
    return adventure.name;
  };

  // Get localized location
  const getLocation = (adventure: Adventure) => {
    if (currentLanguage === "en" && adventure.location_en)
      return adventure.location_en;
    if (currentLanguage === "de" && adventure.location_de)
      return adventure.location_de;
    if (currentLanguage === "bs" && adventure.location_bs)
      return adventure.location_bs;
    return adventure.location;
  };

  const handleAdventureClick = (adventure: Adventure) => {
    const path =
      adventure.type === "tour"
        ? `/tour/${adventure.id}`
        : `/activity/${adventure.id}`;
    navigate(path);
  };

  const getTabLabels = () => {
    if (currentLanguage === "en") {
      return { tours: "Next Tours", activities: "Top Activities" };
    } else if (currentLanguage === "de") {
      return { tours: "Nächste Touren", activities: "Top Aktivitäten" };
    } else {
      return { tours: "Sledeće ture", activities: "Top aktivnosti" };
    }
  };

  const getPageContent = () => {
    if (currentLanguage === "en") {
      return {
        title: "Our Adventures",
        description:
          "Here you can find and book some of our upcoming tours or activities.",
      };
    } else if (currentLanguage === "de") {
      return {
        title: "Unsere Abenteuer",
        description:
          "Hier können Sie einige unserer kommenden Touren oder Aktivitäten finden und buchen.",
      };
    } else {
      return {
        title: "Naše avanture",
        description:
          "Ovde možeš pronaći i rezervisati neku od naših narednih tura ili aktivnosti.",
      };
    }
  };

  const currentData = activeTab === "tours" ? tours : activities;
  const { title, description } = getPageContent();
  const { tours: toursLabel, activities: activitiesLabel } = getTabLabels();

  return (
    <div className="adventures-page">
      {/* Sticky Top Bar - same as TourDetail */}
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

      {/* Main Content */}
      <div className="adventures-content">
        {/* Title and Description */}
        <div className="adventures-intro">
          <h1 className="adventures-page-title">{title}</h1>
          <p className="adventures-page-description">{description}</p>
        </div>

        {/* Tabs */}
        <div className="adventures-tabs">
          <div
            className="adventures-tab-list"
            role="tablist"
            aria-label={t("adventuresTabList")}
          >
            <button
              className={`adventures-tab ${
                activeTab === "tours" ? "active" : ""
              }`}
              role="tab"
              aria-selected={activeTab === "tours"}
              aria-controls="tours-panel"
              id="tours-tab"
              tabIndex={activeTab === "tours" ? 0 : -1}
              onClick={() => {
                setActiveTab("tours");
                setSearchParams({ tab: "tours" });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveTab("tours");
                  setSearchParams({ tab: "tours" });
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  document.getElementById("activities-tab")?.focus();
                }
              }}
            >
              {toursLabel}
            </button>
            <button
              className={`adventures-tab ${
                activeTab === "activities" ? "active" : ""
              }`}
              role="tab"
              aria-selected={activeTab === "activities"}
              aria-controls="activities-panel"
              id="activities-tab"
              tabIndex={activeTab === "activities" ? 0 : -1}
              onClick={() => {
                setActiveTab("activities");
                setSearchParams({ tab: "activities" });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveTab("activities");
                  setSearchParams({ tab: "activities" });
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  document.getElementById("tours-tab")?.focus();
                }
              }}
            >
              {activitiesLabel}
            </button>
          </div>
        </div>

        {/* Adventures List */}
        <div
          className="adventures-list"
          role="tabpanel"
          id={`${activeTab}-panel`}
          aria-labelledby={`${activeTab}-tab`}
          tabIndex={0}
        >
          {loading ? (
            <div className="adventures-loading-skeleton">
              {[1, 2, 3].map((index) => (
                <div key={index} className="adventures-skeleton-card">
                  <div className="adventures-skeleton-image"></div>
                  <div className="adventures-skeleton-content">
                    <div className="adventures-skeleton-title"></div>
                    <div className="adventures-skeleton-details"></div>
                    <div
                      className="adventures-skeleton-details"
                      style={{ width: "60%" }}
                    ></div>
                    <div className="adventures-skeleton-button"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : currentData.length === 0 ? (
            <div className="adventures-empty" role="status" aria-live="polite">
              {t("noAdventuresAvailable")}
            </div>
          ) : (
            currentData.map((adventure) => (
              <article key={adventure.id} className="adventures-page-card">
                <div className="adventures-page-card-image">
                  <img
                    src={adventure.image_url || "/placeholder.jpg"}
                    alt={getName(adventure)}
                  />
                  <div
                    className="adventures-page-card-overlay"
                    aria-hidden="true"
                  ></div>
                  {/* Tags */}
                  {adventure.tags && adventure.tags.length > 0 && (
                    <div className="adventures-page-card-tags">
                      {adventure.tags.slice(0, 3).map((tag) => (
                        <Tags key={tag.id} text={getLocalizedTagName(tag)} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="adventures-page-card-content">
                  <h3 className="adventures-page-card-title">
                    {getName(adventure)}
                  </h3>

                  <div className="adventures-page-card-details">
                    <div className="adventures-page-detail-row">
                      {(adventure.start_date || adventure.date) && (
                        <div className="adventures-page-detail-item">
                          <Calendar
                            size={20}
                            weight="regular"
                            aria-hidden="true"
                          />
                          <span>
                            {adventure.start_date
                              ? formatDateRange(
                                  adventure.start_date,
                                  adventure.end_date
                                )
                              : formatDate(adventure.date!)}
                          </span>
                        </div>
                      )}
                      {adventure.price && (
                        <div className="adventures-page-detail-item">
                          <Wallet
                            size={20}
                            weight="regular"
                            aria-hidden="true"
                          />
                          <span>
                            {currentLanguage === "en"
                              ? "from"
                              : currentLanguage === "de"
                              ? "ab"
                              : "od"}{" "}
                            {adventure.price} €
                          </span>
                        </div>
                      )}
                      {adventure.location && (
                        <div className="adventures-page-detail-item">
                          <MapPinSimple
                            size={20}
                            weight="regular"
                            aria-hidden="true"
                          />
                          <span>{getLocation(adventure)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    className="adventures-page-card-button"
                    onClick={() => handleAdventureClick(adventure)}
                    aria-label={`${t("findOutMore")} ${getName(adventure)}`}
                  >
                    <span>
                      {currentLanguage === "en"
                        ? "Find out more"
                        : currentLanguage === "de"
                        ? "Mehr erfahren"
                        : "Saznaj više"}
                    </span>
                    <Compass size={24} weight="regular" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicAdventures;
