import React from "react";
import "./OurCampSection.css";

const OurCampSection: React.FC = () => {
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

        {/* <div className="ourcamp-carousel">
          <div className="ourcamp-track">
            <div className="ourcamp-slide">
              <img src="/hero-image.webp" alt="Nature Adventure Camp" />
            </div>
            <div className="ourcamp-slide">
              <img src="/hero-image.webp" alt="Nature Adventure Camp" />
            </div>
            <div className="ourcamp-slide">
              <img src="/hero-image.webp" alt="Nature Adventure Camp" />
            </div>
            <div className="ourcamp-slide">
              <img src="/hero-image.webp" alt="Nature Adventure Camp" />
            </div>
          </div>
        </div> */}
      </div>
    </section>
  );
};

export default OurCampSection;
