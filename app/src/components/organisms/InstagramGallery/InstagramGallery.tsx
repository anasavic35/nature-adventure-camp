import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { supabase } from "../../../lib/supabaseClient";
import "./InstagramGallery.css";

interface InstagramImage {
  name: string;
  url: string;
}

const InstagramGallery: React.FC = () => {
  const { t } = useLanguage();
  const [images, setImages] = useState<InstagramImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [animationPaused, setAnimationPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);

  // Detect mobile device and handle animation issues
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    // Force animation restart on mobile after a delay
    if (isMobile) {
      const timer = setTimeout(() => {
        const track = document.querySelector(
          ".instagram-gallery__track"
        ) as HTMLElement;
        if (track) {
          // Check if user prefers reduced motion (AAA compliance)
          const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

          if (!prefersReducedMotion) {
            track.style.animation = "none";
            void track.offsetHeight; // Trigger reflow
            track.style.animation = "scroll 15s linear infinite";
          } else {
            track.style.animation = "none";
          }
        }
      }, 1000);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("resize", checkMobile);
      };
    }

    return () => window.removeEventListener("resize", checkMobile);
  }, [isMobile]);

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

    if (galleryRef.current) {
      observer.observe(galleryRef.current);
    }

    return () => {
      if (galleryRef.current) {
        observer.unobserve(galleryRef.current);
      }
    };
  }, []);

  // Restart animation on touch for mobile devices
  const handleTouchStart = () => {
    if (isMobile) {
      const track = document.querySelector(
        ".instagram-gallery__track"
      ) as HTMLElement;
      if (track) {
        // Check if user prefers reduced motion (AAA compliance)
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (!prefersReducedMotion) {
          track.style.animation = "none";
          void track.offsetHeight; // Trigger reflow
          track.style.animation = "scroll 15s linear infinite";
        }
      }
    }
  };

  const tryCommonImageNames = async () => {
    const commonNames = [
      "ig1.jpg",
      "ig2.jpg",
      "ig3.jpg",
      "image1.jpg",
      "image2.jpg",
      "image3.jpg",
      "photo1.jpg",
      "photo2.jpg",
      "photo3.jpg",
    ];
    const foundImages: InstagramImage[] = [];

    for (const name of commonNames) {
      try {
        const { data: urlData } = supabase.storage
          .from("instagram_gallery")
          .getPublicUrl(name);

        // Test if the image actually exists by trying to load it
        const img = new Image();
        img.onload = () => {
          foundImages.push({ name, url: urlData.publicUrl });
          if (foundImages.length >= 3) {
            setImages(foundImages);
          }
        };
        img.onerror = () => {
          // Image not found, skip it
        };
        img.src = urlData.publicUrl;
      } catch (err) {
        // Error checking image, skip it
      }
    }

    // If no images found, use placeholders
    setTimeout(() => {
      if (foundImages.length === 0) {
        const placeholderImages = [
          {
            name: "placeholder1.jpg",
            url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+1",
          },
          {
            name: "placeholder2.jpg",
            url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+2",
          },
          {
            name: "placeholder3.jpg",
            url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+3",
          },
        ];
        setImages(placeholderImages);
      }
    }, 2000);
  };

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);

        // Try direct URL approach first
        const directUrls = [
          `https://cwgekznovigxggktjtxr.supabase.co/storage/v1/object/public/instagram_gallery/ig1.webp`,
          `https://cwgekznovigxggktjtxr.supabase.co/storage/v1/object/public/instagram_gallery/ig2.webp`,
          `https://cwgekznovigxggktjtxr.supabase.co/storage/v1/object/public/instagram_gallery/ig3.webp`,
        ];

        // Test direct URLs
        const validImages: InstagramImage[] = [];
        for (let i = 0; i < directUrls.length; i++) {
          try {
            const response = await fetch(directUrls[i], { method: "HEAD" });

            if (response.ok) {
              validImages.push({
                name: `ig${i + 1}.webp`,
                url: directUrls[i],
              });
            }
          } catch (err) {
            // URL not accessible, skip it
          }
        }

        if (validImages.length > 0) {
          setImages(validImages);
          setLoading(false);
          return;
        } else {
          // Use placeholder images immediately
          const placeholderImages = [
            {
              name: "placeholder1.webp",
              url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=ig1.webp",
            },
            {
              name: "placeholder2.webp",
              url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=ig2.webp",
            },
            {
              name: "placeholder3.webp",
              url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=ig3.webp",
            },
          ];
          setImages(placeholderImages);
          setLoading(false);
          return;
        }

        // If direct URLs don't work, try listing files
        const { data, error } = await supabase.storage
          .from("instagram_gallery")
          .list("", {
            limit: 100,
            offset: 0,
          });

        if (error) {
          console.error("Supabase error:", error);
          throw error;
        }

        if (data && data!.length > 0) {
          // Filter only image files
          const imageFiles = data!.filter((file) =>
            file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/)
          );

          if (imageFiles.length > 0) {
            const imageUrls = await Promise.all(
              imageFiles.map(async (file) => {
                const { data: urlData } = supabase.storage
                  .from("instagram_gallery")
                  .getPublicUrl(file.name);
                return {
                  name: file.name,
                  url: urlData.publicUrl,
                };
              })
            );
            setImages(imageUrls);
          } else {
            // Try with common image names
            await tryCommonImageNames();
          }
        } else {
          // Fallback to placeholder images for testing
          const placeholderImages = [
            {
              name: "placeholder1.webp",
              url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+1",
            },
            {
              name: "placeholder2.webp",
              url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+2",
            },
            {
              name: "placeholder3.webp",
              url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+3",
            },
          ];
          setImages(placeholderImages);
        }
      } catch (err) {
        console.error("Error fetching images:", err);
        // Use placeholder images if there's an error (e.g., bucket doesn't exist)
        const placeholderImages = [
          {
            name: "placeholder1.webp",
            url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+1",
          },
          {
            name: "placeholder2.webp",
            url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+2",
          },
          {
            name: "placeholder3.webp",
            url: "https://via.placeholder.com/300x200/8a8a8a/ffffff?text=Image+3",
          },
        ];
        setImages(placeholderImages);
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, []);

  if (loading) {
    return (
      <section
        ref={galleryRef}
        className={`instagram-gallery ${isVisible ? "fade-in" : ""}`}
        aria-label="Instagram Gallery"
      >
        <div className="instagram-gallery__header">
          <h2 className="instagram-gallery__title">
            {t("followUsOnInstagram")}
          </h2>
          <p className="instagram-gallery__handle">{t("instagramHandle")}</p>
        </div>
        <div className="instagram-gallery__slider">
          <div className="instagram-gallery__loading">Loading...</div>
        </div>
      </section>
    );
  }

  if (error || images.length === 0) {
    return (
      <section
        ref={galleryRef}
        className={`instagram-gallery ${isVisible ? "fade-in" : ""}`}
        aria-label="Instagram Gallery"
      >
        <div className="instagram-gallery__header">
          <h2 className="instagram-gallery__title">
            {t("followUsOnInstagram")}
          </h2>
          <p className="instagram-gallery__handle">{t("instagramHandle")}</p>
        </div>
        <div className="instagram-gallery__slider">
          <div className="instagram-gallery__error">No images available</div>
        </div>
      </section>
    );
  }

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
        <div
          className="instagram-gallery__slider"
          onTouchStart={handleTouchStart}
        >
          <div className="instagram-gallery__track">
            {/* Create 2 sets for seamless infinite scrolling */}
            {[...Array(2)].map((_, setIndex) => (
              <React.Fragment key={`set-${setIndex}`}>
                {images.map((image, imageIndex) => (
                  <div
                    key={`set${setIndex}-${image.name}-${imageIndex}`}
                    className="instagram-gallery__slide"
                  >
                    <img
                      src={image.url}
                      alt={`Instagram post ${(imageIndex % images.length) + 1}`}
                      className="instagram-gallery__image"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="instagram-gallery__overlay"></div>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstagramGallery;
