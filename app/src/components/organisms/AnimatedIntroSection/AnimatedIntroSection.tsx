import React, { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { publicAsset } from "../../../data/publicAsset";
import "./AnimatedIntroSection.css";

const WORD_DELAY_MS = 120;

const splitIntoWords = (text: string): string[] => {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w) => w + " "); // keep spacing visually consistent
};

const AnimatedIntroSection: React.FC = () => {
  const { t } = useLanguage();
  const line1 = t("aboutIntroLine1");
  const line2 = t("aboutIntroLine2");

  const words1 = useMemo(() => splitIntoWords(line1 || ""), [line1]);
  const words2 = useMemo(() => splitIntoWords(line2 || ""), [line2]);

  const totalWords = words1.length + words2.length;
  const totalAnimationMs = totalWords * WORD_DELAY_MS + 800;

  const [showImages, setShowImages] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setShowImages(true),
      totalAnimationMs
    );
    return () => window.clearTimeout(timer);
  }, [totalAnimationMs]);

  return (
    <section
      className="intro-section"
      aria-label={t("aboutCamp") || "About the camp"}
    >
      <div className="intro-text">
        <p className="intro-line">
          {words1.map((word, index) => (
            <span
              className="intro-word"
              style={{ ["--i" as any]: index } as React.CSSProperties}
              data-text={word}
              key={`l1-${index}`}
            >
              {word}
            </span>
          ))}
        </p>
        <p className="intro-line">
          {words2.map((word, index) => (
            <span
              className="intro-word"
              style={
                { ["--i" as any]: words1.length + index } as React.CSSProperties
              }
              data-text={word}
              key={`l2-${index}`}
            >
              {word}
            </span>
          ))}
        </p>
      </div>

      <div className={`intro-images ${showImages ? "is-visible" : ""}`}>
        <img
          src={publicAsset("/hero-image.webp")}
          alt="Nature scene 1"
          className="intro-image img-a"
          loading="lazy"
          width={320}
          height={220}
        />
        <img
          src={publicAsset("/hero-image.webp")}
          alt="Nature scene 2"
          className="intro-image img-b"
          loading="lazy"
          width={320}
          height={220}
        />
        <img
          src={publicAsset("/hero-image.webp")}
          alt="Nature scene 3"
          className="intro-image img-c"
          loading="lazy"
          width={220}
          height={300}
        />
      </div>
    </section>
  );
};

export default AnimatedIntroSection;
