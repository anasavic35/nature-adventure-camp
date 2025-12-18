import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { apiClient } from "../../../lib/apiClient";
import TourCard from "../../molecules/TourCard/TourCard";
import "./ActivitiesSection.css";

interface Tag {
  id: string;
  name: string;
}

interface Activity {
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
  join_text?: string;
  created_at?: string;
  date?: string;
  location?: string;
  location_en?: string;
  location_de?: string;
  location_bs?: string;
  price?: string;
}

const ActivitiesSection: React.FC = () => {
  const { t } = useLanguage();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);

        const data = await apiClient.getActivities();

        if (data && data.length > 0) {
          setActivities(data);
        } else {
          setActivities([]);
        }
      } catch (err) {
        console.error("Error fetching activities:", err);
        setError("Greška pri učitavanju aktivnosti");
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    const currentElement = sectionRef.current;

    if (currentElement) {
      observer.observe(currentElement);
    }

    return () => {
      if (currentElement) {
        observer.unobserve(currentElement);
      }
    };
  }, []);

  if (loading) {
    return (
      <section
        className={`activities-section ${isVisible ? "fade-in" : ""}`}
        ref={sectionRef}
      >
        <div className="activities-container">
          <div className="activities-header">
            <h2 className="activities-title">{t("popularActivities")}</h2>
            <Link
              to="/adventures?tab=activities"
              className="activities-view-all"
            >
              {t("viewAll")}
              <ArrowRight size={20} weight="bold" />
            </Link>
          </div>
          <div className="activities-loading">{t("loading")}</div>
        </div>
      </section>
    );
  }

  if (error && activities.length === 0) {
    return (
      <section
        className={`activities-section ${isVisible ? "fade-in" : ""}`}
        ref={sectionRef}
      >
        <div className="activities-container">
          <div className="activities-header">
            <h2 className="activities-title">{t("popularActivities")}</h2>
            <Link
              to="/adventures?tab=activities"
              className="activities-view-all"
            >
              {t("viewAll")}
              <ArrowRight size={20} weight="bold" />
            </Link>
          </div>
          <div className="activities-error">{error}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`activities-section ${isVisible ? "fade-in" : ""}`}
      ref={sectionRef}
    >
      <div className="activities-container">
        <div className="activities-header">
          <h2 className="activities-title">{t("popularActivities")}</h2>
          <Link to="/adventures?tab=activities" className="activities-view-all">
            <span className="activities-view-all-text">
              <span className="activities-view-all-text-front">
                {t("viewAll")}
              </span>
              <span className="activities-view-all-text-back">
                {t("viewAll")}
              </span>
            </span>
            <ArrowRight size={20} weight="bold" />
          </Link>
        </div>
        <div className="activities-grid">
          {activities.map((activity) => (
            <TourCard key={activity.id} tour={activity} type="activity" />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ActivitiesSection;
