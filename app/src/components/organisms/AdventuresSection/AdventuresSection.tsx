import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { ArrowUpRight } from "@phosphor-icons/react";
import FootprintsIcon from "../../atoms/FootprintsIcon/FootprintsIcon";
import MountainSunIcon from "../../atoms/MountainSunIcon/MountainSunIcon";
import TentIcon from "../../atoms/TentIcon/TentIcon";
import WavesIcon from "../../atoms/WavesIcon/WavesIcon";
import ThermometerIcon from "../../atoms/ThermometerIcon/ThermometerIcon";
import CompassIcon from "../../atoms/CompassIcon/CompassIcon";
import "./AdventuresSection.css";

interface AdventureCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const AdventuresSection: React.FC = () => {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(1); // Start with second card (Hiking)
  const [isVisible, setIsVisible] = useState(false);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  const baseAdventures: AdventureCategory[] = [
    {
      id: "mountains",
      title: t("adventureCategories.mountains.title"),
      description: t("adventureCategories.mountains.description"),
      icon: <MountainSunIcon size={100} />,
    },
    {
      id: "camping",
      title: t("adventureCategories.camping.title"),
      description: t("adventureCategories.camping.description"),
      icon: <TentIcon size={100} />,
    },
    {
      id: "hiking",
      title: t("adventureCategories.hiking.title"),
      description: t("adventureCategories.hiking.description"),
      icon: <FootprintsIcon size={100} className="footprints-icon" />,
    },
    {
      id: "explore",
      title: t("adventureCategories.explore.title"),
      description: t("adventureCategories.explore.description"),
      icon: <CompassIcon size={100} />,
    },
    {
      id: "rafting",
      title: t("adventureCategories.rafting.title"),
      description: t("adventureCategories.rafting.description"),
      icon: <WavesIcon size={100} />,
    },
    {
      id: "weather",
      title: t("adventureCategories.weather.title"),
      description: t("adventureCategories.weather.description"),
      icon: <ThermometerIcon size={100} />,
    },
  ];

  // Create infinite scroll by duplicating cards
  const adventures = [...baseAdventures, ...baseAdventures, ...baseAdventures];

  // Scroll to initial card (second card in middle set - Hiking)
  useEffect(() => {
    const container = cardsContainerRef.current;
    if (container) {
      const cards = container.querySelectorAll(".adventure-card");
      // Start at the middle set, second card (baseAdventures.length + 1)
      const targetIndex = baseAdventures.length + 1;
      if (cards[targetIndex]) {
        const card = cards[targetIndex] as HTMLElement;
        const containerRect = container.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const scrollLeft =
          card.offsetLeft - containerRect.width / 2 + cardRect.width / 2;

        container.scrollTo({
          left: scrollLeft,
          behavior: "auto", // instant scroll on mount
        });
        setActiveIndex(targetIndex);
      }
    }
  }, [baseAdventures.length]);

  // Intersection Observer for fade-in effect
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

  // Handle scroll-based animation with throttling
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (cardsContainerRef.current) {
            const container = cardsContainerRef.current;
            const containerRect = container.getBoundingClientRect();
            const containerCenter =
              containerRect.left + containerRect.width / 2;
            const scrollLeft = container.scrollLeft;
            const scrollWidth = container.scrollWidth;
            const clientWidth = container.clientWidth;

            const cards = container.querySelectorAll(".adventure-card");
            let closestCardIndex = 0;
            let minDistance = Infinity;

            // Check if we're at the beginning or end of scroll
            const isAtStart = scrollLeft <= 10;
            const isAtEnd = scrollLeft >= scrollWidth - clientWidth - 10;

            cards.forEach((card, index) => {
              const cardRect = card.getBoundingClientRect();
              const cardCenter = cardRect.left + cardRect.width / 2;
              const distance = Math.abs(cardCenter - containerCenter);

              if (distance < minDistance) {
                minDistance = distance;
                closestCardIndex = index;
              }
            });

            // If at start, prioritize first card
            if (isAtStart) {
              closestCardIndex = 0;
            }
            // If at end, prioritize last card
            else if (isAtEnd) {
              closestCardIndex = cards.length - 1;
            }

            // Always update to ensure proper animation
            setActiveIndex(closestCardIndex);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    const container = cardsContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      // Initial check
      handleScroll();
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
    };
  }, [activeIndex]);

  return (
    <section
      ref={sectionRef}
      className={`adventures-section ${isVisible ? "fade-in" : ""}`}
      aria-label="Explore Adventures"
    >
      <div className="adventures-container">
        <div className="adventures-title-wrapper">
          <h2 className="adventures-title">{t("browsePlaces")}</h2>
        </div>

        <div ref={cardsContainerRef} className="adventures-cards">
          {adventures.map((adventure, index) => (
            <div
              key={`${adventure.id}-${index}`}
              className={`adventure-card ${
                index === activeIndex ? "active" : ""
              }`}
            >
              <div className="adventure-icon-container">{adventure.icon}</div>
              <div className="adventure-content">
                <div className="adventure-text">
                  <h3 className="adventure-title">{adventure.title}</h3>
                  <p className="adventure-description">
                    {adventure.description}
                  </p>
                </div>
                <div className="adventure-arrow">
                  <ArrowUpRight size={24} weight="bold" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="adventures-tagline">{t("adventuresTagline")}</p>
      </div>
    </section>
  );
};

export default AdventuresSection;
