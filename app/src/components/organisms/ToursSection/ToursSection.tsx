import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { supabase } from "../../../lib/supabaseClient";
import TourCard from "../../molecules/TourCard/TourCard";
import "./ToursSection.css";

interface Tag {
  id: string;
  name: string;
}

interface Tour {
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
  start_date?: string;
  end_date?: string;
  location?: string;
  location_en?: string;
  location_de?: string;
  location_bs?: string;
  price?: string;
}

const ToursSection: React.FC = () => {
  const { t } = useLanguage();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTours = async () => {
      try {
        setLoading(true);

        const { data, error } = await supabase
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

        if (error) {
          throw error;
        }

        if (data && data.length > 0) {
          // Transform the data to extract tags from the nested structure
          const transformedTours = data.map((tour: any) => ({
            ...tour,
            tags:
              tour.tour_tags?.map((tt: any) => tt.tags).filter(Boolean) || [],
          }));

          setTours(transformedTours);
        } else {
          setTours([]);
        }
      } catch (err) {
        console.error("Error fetching tours:", err);
        setError("Greška pri učitavanju tura");
        setTours([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTours();
  }, []);

  if (loading) {
    return (
      <section className="tours-section">
        <div className="tours-container">
          <div className="tours-header">
            <h2 className="tours-title">{t("upcomingTours")}</h2>
            <Link to="/adventures?tab=tours" className="tours-view-all">
              <span className="tours-view-all-text">
                <span className="tours-view-all-text-front">
                  {t("viewAll")}
                </span>
                <span className="tours-view-all-text-back">{t("viewAll")}</span>
              </span>
              <ArrowRight size={20} weight="bold" />
            </Link>
          </div>
          <div className="tours-loading">{t("loading")}</div>
        </div>
      </section>
    );
  }

  if (error && tours.length === 0) {
    return (
      <section className="tours-section">
        <div className="tours-container">
          <div className="tours-header">
            <h2 className="tours-title">{t("upcomingTours")}</h2>
            <Link to="/adventures?tab=tours" className="tours-view-all">
              <span className="tours-view-all-text">
                <span className="tours-view-all-text-front">
                  {t("viewAll")}
                </span>
                <span className="tours-view-all-text-back">{t("viewAll")}</span>
              </span>
              <ArrowRight size={20} weight="bold" />
            </Link>
          </div>
          <div className="tours-error">{error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="tours-section">
      <div className="tours-container">
        <div className="tours-header">
          <h2 className="tours-title">{t("upcomingTours")}</h2>
          <Link to="/adventures?tab=tours" className="tours-view-all">
            <span className="tours-view-all-text">
              <span className="tours-view-all-text-front">{t("viewAll")}</span>
              <span className="tours-view-all-text-back">{t("viewAll")}</span>
            </span>
            <ArrowRight size={20} weight="bold" />
          </Link>
        </div>
        <div className="tours-grid">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToursSection;
