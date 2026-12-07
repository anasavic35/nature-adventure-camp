import React, { useRef } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { publicAsset } from "../../../data/publicAsset";
import "./OurCampSection.css";

const galleryImages = [
  {
    src: publicAsset("/camp1.webp"),
    alt: "Nature Adventure Camp scenery 1",
  },
  {
    src: publicAsset("/camp2.webp"),
    alt: "Nature Adventure Camp scenery 2",
  },
  {
    src: publicAsset("/camp3.webp"),
    alt: "Nature Adventure Camp scenery 3",
  },
];

const OurCampSection: React.FC = () => {
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    const container = carouselRef.current;
    if (!container) return;

    const slideWidth =
      container.querySelector<HTMLElement>(".ourcamp-slide")?.offsetWidth ??
      container.clientWidth;

    const offset = direction === "left" ? -slideWidth : slideWidth;
    container.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section
      className="ourcamp-section"
      aria-labelledby="ourcamp-section-title"
    >
      <div className="ourcamp-container">
        <h2 id="ourcamp-section-title" className="ourcamp-title">
          Naš kamp
        </h2>
        <p className="ourcamp-text">
          Naš kamp je mesto gde se priroda i zajedništvo susreću. U miru
          planina, uz zvuke vatre i prve jutarnje zrake, stvaraju se priče koje
          ostaju. Ovde se vraća energija, stvaraju prijateljstva i rađa nova
          želja za avanturom.
        </p>

        <div className="ourcamp-carousel-wrapper">
          <div className="ourcamp-carousel" ref={carouselRef}>
            <div className="ourcamp-track">
              {galleryImages.map((image, index) => (
                <div className="ourcamp-slide" key={`slide-${index}`}>
                  <img src={image.src} alt={image.alt} />
                </div>
              ))}
            </div>
          </div>

          <div className="ourcamp-carousel-nav" aria-hidden="true">
            <button
              type="button"
              className="ourcamp-carousel-btn"
              aria-label="Prethodna fotografija"
              onClick={() => handleScroll("left")}
            >
              <ArrowLeft size={22} weight="bold" />
            </button>
            <button
              type="button"
              className="ourcamp-carousel-btn"
              aria-label="Sledeća fotografija"
              onClick={() => handleScroll("right")}
            >
              <ArrowRight size={22} weight="bold" />
            </button>
          </div>
        </div>

        <div className="ourcamp-gallery">
          {galleryImages.map((image, index) => (
            <div className="ourcamp-gallery-card" key={`desktop-${index}`}>
              <img src={image.src} alt={image.alt} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurCampSection;
