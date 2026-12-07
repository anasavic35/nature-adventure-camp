import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { instagramImages } from "../../../data/content";
import "./InstagramGallery.css";

const InstagramGallery: React.FC = () => {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const galleryRef = useRef<HTMLElement>(null);

  // Fade the section in when it scrolls into view
  useEffect(() => {
    const node = galleryRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={galleryRef}
      className={`instagram-gallery ${isVisible ? "fade-in" : ""}`}
      aria-label="Instagram Gallery"
    >
      <div className="instagram-gallery__content">
        <div className="instagram-gallery__header">
          <h2 className="instagram-gallery__title">
            {t("followUsOnInstagram")}
          </h2>
          <a
            href="https://instagram.com/nature_adventure_camp"
            target="_blank"
            rel="noopener noreferrer"
            className="instagram-gallery__handle"
            aria-label="Follow us on Instagram"
          >
            {t("instagramHandle")}
          </a>
        </div>
        {instagramImages.length > 0 && (
          <div className="instagram-gallery__slider">
            <div className="instagram-gallery__track">
              {/* Two identical sets so the -50% scroll loops without a seam */}
              {[0, 1].map((setIndex) =>
                instagramImages.map((image, imageIndex) => (
                  <div
                    key={`set${setIndex}-${image.name}`}
                    className="instagram-gallery__slide"
                    aria-hidden={setIndex === 1 ? true : undefined}
                  >
                    <img
                      src={image.url}
                      alt={
                        setIndex === 0
                          ? `Nature Adventure Camp ${imageIndex + 1}`
                          : ""
                      }
                      className="instagram-gallery__image"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="instagram-gallery__overlay"></div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default InstagramGallery;
