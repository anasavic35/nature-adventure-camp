import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { supabase } from "../../../lib/supabaseClient";
import ValueCard from "../../molecules/ValueCard/ValueCard";
import HeartValueIcon from "../../atoms/HeartValueIcon/HeartValueIcon";
import UsersValueIcon from "../../atoms/UsersValueIcon/UsersValueIcon";
import LeafValueIcon from "../../atoms/LeafValueIcon/LeafValueIcon";
import ShieldValueIcon from "../../atoms/ShieldValueIcon/ShieldValueIcon";
import TargetValueIcon from "../../atoms/TargetValueIcon/TargetValueIcon";
import HandshakeValueIcon from "../../atoms/HandshakeValueIcon/HandshakeValueIcon";
import FireValueIcon from "../../atoms/FireValueIcon/FireValueIcon";
import MountainsValueIcon from "../../atoms/MountainsValueIcon/MountainsValueIcon";
import "./ValuesSection.css";

interface Value {
  id: string;
  value: string;
  description?: string;
  description_en?: string;
  description_bs?: string;
  description_de?: string;
  value_en?: string;
  value_bs?: string;
  value_de?: string;
}

const ValuesSection: React.FC = () => {
  const { currentLanguage } = useLanguage();
  const [values, setValues] = useState<Value[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchValues = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("values")
          .select("*")
          .order("id", { ascending: true });

        if (error) {
          throw error;
        }

        setValues(data || []);
      } catch (err) {
        console.error("Error fetching values:", err);
        setError("Failed to load values");
      } finally {
        setLoading(false);
      }
    };

    fetchValues();
  }, []);

  // Scroll to center card initially
  useEffect(() => {
    const container = cardsContainerRef.current;
    if (container && values.length > 0) {
      setTimeout(() => {
        const cards = container.querySelectorAll(".value-card");
        const centerIndex = Math.floor(values.length / 2);
        if (cards[centerIndex]) {
          const card = cards[centerIndex] as HTMLElement;
          const containerRect = container.getBoundingClientRect();
          const scrollLeft =
            card.offsetLeft - containerRect.width / 2 + card.offsetWidth / 2;

          container.scrollTo({
            left: scrollLeft,
            behavior: "auto",
          });
        }
      }, 100);
    }
  }, [values]);

  const getTitle = () => {
    if (currentLanguage === "en") {
      return "Our Values";
    } else if (currentLanguage === "de") {
      return "Unsere Werte";
    }
    return "Naše vrednosti";
  };

  const getLocalizedValue = (valueItem: Value): string => {
    if (currentLanguage === "en" && valueItem.value_en) {
      return valueItem.value_en;
    } else if (currentLanguage === "de" && valueItem.value_de) {
      return valueItem.value_de;
    } else if (currentLanguage === "bs" && valueItem.value_bs) {
      return valueItem.value_bs;
    }
    return valueItem.value || "";
  };

  const getLocalizedDescription = (valueItem: Value): string => {
    if (currentLanguage === "en" && valueItem.description_en) {
      return valueItem.description_en;
    } else if (currentLanguage === "de" && valueItem.description_de) {
      return valueItem.description_de;
    } else if (currentLanguage === "bs" && valueItem.description_bs) {
      return valueItem.description_bs;
    }
    return valueItem.description || "";
  };

  const getIconForValue = (valueItem: Value): React.ReactNode => {
    const valueName = (
      valueItem.value ||
      valueItem.value_en ||
      ""
    ).toLowerCase();

    // Map icons based on value meaning
    if (
      valueName.includes("ljubav") ||
      valueName.includes("love") ||
      valueName.includes("strast") ||
      valueName.includes("passion")
    ) {
      return <HeartValueIcon size={80} />;
    } else if (
      valueName.includes("zajednica") ||
      valueName.includes("community") ||
      valueName.includes("tim") ||
      valueName.includes("team")
    ) {
      return <UsersValueIcon size={80} />;
    } else if (
      valueName.includes("priroda") ||
      valueName.includes("nature") ||
      valueName.includes("održiv") ||
      valueName.includes("sustain") ||
      valueName.includes("eko")
    ) {
      return <LeafValueIcon size={80} />;
    } else if (
      valueName.includes("sigur") ||
      valueName.includes("safety") ||
      valueName.includes("safe") ||
      valueName.includes("bezbed")
    ) {
      return <ShieldValueIcon size={80} />;
    } else if (
      valueName.includes("cilj") ||
      valueName.includes("goal") ||
      valueName.includes("target") ||
      valueName.includes("fokus") ||
      valueName.includes("focus")
    ) {
      return <TargetValueIcon size={80} />;
    } else if (
      valueName.includes("partner") ||
      valueName.includes("pover") ||
      valueName.includes("trust") ||
      valueName.includes("sarad") ||
      valueName.includes("cooperat")
    ) {
      return <HandshakeValueIcon size={80} />;
    } else if (
      valueName.includes("energ") ||
      valueName.includes("akcij") ||
      valueName.includes("action") ||
      valueName.includes("vatra") ||
      valueName.includes("fire")
    ) {
      return <FireValueIcon size={80} />;
    } else if (
      valueName.includes("avantur") ||
      valueName.includes("adventure") ||
      valueName.includes("plan") ||
      valueName.includes("mountain")
    ) {
      return <MountainsValueIcon size={80} />;
    }

    // Default icon
    return <HeartValueIcon size={80} />;
  };

  const handleCardClick = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  if (loading) {
    return (
      <section
        className="values-section"
        aria-labelledby="values-section-title"
      >
        <div className="values-container">
          <div className="values-loading" role="status" aria-live="polite">
            Loading values...
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="values-section"
        aria-labelledby="values-section-title"
      >
        <div className="values-container">
          <div className="values-error" role="alert">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (values.length === 0) {
    return (
      <section
        className="values-section"
        aria-labelledby="values-section-title"
      >
        <div className="values-container">
          <h2 id="values-section-title" className="values-title">
            {getTitle()}
          </h2>
          <div className="values-content">
            <p
              style={{
                textAlign: "center",
                color: "var(--color-text-dark)",
                fontFamily: "var(--font-family-primary)",
              }}
            >
              Nema dostupnih vrednosti trenutno.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="values-section" aria-labelledby="values-section-title">
      <div className="values-container">
        <h2 id="values-section-title" className="values-title">
          {getTitle()}
        </h2>
        <div
          ref={cardsContainerRef}
          className="values-content"
          role="list"
          aria-label="Our values"
        >
          {values.map((valueItem, index) => (
            <ValueCard
              key={valueItem.id}
              value={{
                ...valueItem,
                value: getLocalizedValue(valueItem),
                description: getLocalizedDescription(valueItem),
              }}
              icon={getIconForValue(valueItem)}
              isActive={activeIndex === index}
              onHover={() => {}}
              onLeave={() => {}}
              onClick={() => handleCardClick(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValuesSection;
