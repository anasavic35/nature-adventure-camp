import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import { publicAsset } from "../../data/publicAsset";
import HeroSection from "../../components/organisms/HeroSection/HeroSection";
import OurCampSection from "../../components/organisms/OurCampSection/OurCampSection";
import ValuesSection from "../../components/organisms/ValuesSection/ValuesSection";
import TeamSection from "../../components/organisms/TeamSection/TeamSection";
import FAQSection from "../../components/organisms/FAQSection/FAQSection";
import Footer from "../../components/organisms/Footer/Footer";
import "./PublicAbout.css";

const PublicAbout = () => {
  const { t, currentLanguage } = useLanguage();

  return (
    <>
      <HeroSection
        titleKey="aboutHeroTitle"
        descriptionKey="aboutHeroDescription"
        imageSrc={publicAsset("/hero-image-camp.JPG")}
        imageAlt="Nature Adventure Camp - Pogled na kamp"
      />

      {/* Our Camp - intro text and visuals */}
      <OurCampSection />

      {/* Values Section */}
      <ValuesSection />

      {/* Team Section with Main Title */}
      <section
        className="team-section-wrapper"
        style={{
          backgroundColor: "var(--color-background)",
          marginBottom: "40px",
        }}
      >
        <TeamSection />
      </section>

      {/* FAQ Section */}
      <FAQSection />
    </>
  );
};

export default PublicAbout;
