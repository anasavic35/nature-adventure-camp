import React from "react";
import HeroSection from "../../components/organisms/HeroSection/HeroSection";
import InstagramGallery from "../../components/organisms/InstagramGallery/InstagramGallery";
import AdventuresSection from "../../components/organisms/AdventuresSection/AdventuresSection";
import ToursSection from "../../components/organisms/ToursSection/ToursSection";
import ActivitiesSection from "../../components/organisms/ActivitiesSection/ActivitiesSection";

const PublicHome = () => {
  return (
    <>
      <HeroSection />
      <ToursSection />
      <ActivitiesSection />
      <AdventuresSection />
      <InstagramGallery />
    </>
  );
};

export default PublicHome;
